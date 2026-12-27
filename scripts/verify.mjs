import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium, firefox, webkit } from 'playwright'
import { runtimePage } from './runtime-page.mjs'
import { lessons, phases } from '../curriculum/full-stack-web-dev/index.ts'

process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
const range = process.argv[2]
const [start, end] = range ? range.split('-').map(Number) : [1, 90]
const selected = range ? lessons.filter((l) => l.day >= start && l.day <= (end || start)) : lessons
const expected = range ? (end || start) - start + 1 : 90
const ids = new Set(['layout', 'git', 'dom', 'loop', 'react', 'http', 'mongo'])
const runtimeIds = new Set([
  'html',
  'css',
  'tailwind',
  'node',
  'express',
  'mongo',
  'js',
  'dom',
  'react',
  'auth',
  'git',
  'yaml',
  'docker',
  'mern',
])
function validate(l) {
  const tag = 'Day ' + l.day
  const valid = (s, n = 8) =>
    assert(
      typeof s === 'string' &&
        s.trim().length >= n &&
        !/\b(todo|placeholder|lorem ipsum|tbd|coming soon)\b/i.test(s),
      tag + ' invalid content: ' + s,
    )
  for (const field of ['brief', 'title', 'goal', 'experiment']) valid(l[field])
  assert(l.brief.split(/(?<=[.?!])\s+(?=[A-Z])/).length <= 3, tag + ' brief exceeds three sentences')
  assert(l.under.length === 3 && l.hints.length === 3, tag + ' teaching sections')
  assert(new Set([...l.under, ...l.hints]).size === 6, tag + ' duplicated teaching copy')
  for (const s of [...l.under, ...l.hints]) valid(s, 24)
  assert(
    l.predict.length === 5 && [0, 1].includes(l.predict[3]) && l.predict[1] !== l.predict[2],
    tag + ' prediction',
  )
  for (const i of [0, 1, 2, 4]) valid(l.predict[i], 1)
  assert(
    ids.has(l.xray) && l.preset && runtimeIds.has(l.runner) && l.file,
    tag + ' unsupported model, file or runner',
  )
  assert(
    ['Incident', 'Build from spec', 'Refactor', 'Attack & patch', 'Boss lab', 'Integration'].includes(
      l.style,
    ),
    tag + ' style',
  )
  if ([15, 32, 51, 68, 76].includes(l.day) || l.day >= 77) valid(l.offRails, 30)
  if (l.day >= 77) assert(l.project?.pr === ((l.day - 77) % 7) + 1, tag + ' project milestone')
  assert(
    l.starter.trim() && l.solution.trim() && l.starter.trim() !== l.solution.trim(),
    tag + ' needs two versions',
  )
  const checks = [...l.checks, ...(l.git?.checks || [])]
  assert(
    checks.length >= 3 && new Set(checks.map((c) => c.name)).size === checks.length,
    tag + ' needs at least 3 distinct checks',
  )
  for (const t of checks) {
    valid(t.name)
    assert(t.run.length > 8)
  }
}
// This similarity check only audits the authored corpus. No learner source
// reaches it. Runtime outcomes are the sole inputs to the grading adapter.
function fingerprint(text) {
  const list = text.replace(/^\s*\/\/.*$/gm, '').match(/[a-zA-Z_$][\w$]*|\d+|\S/g) || []
  const symbols = new Map()
  const words = new Set(
    'export default function async await if else return let var const true false null new try catch throw from import'.split(
      ' ',
    ),
  )
  const structural = list.map((t) => {
    if (words.has(t)) return t
    if (/^[0-9]/.test(t)) return 'N'
    if (!/^[\w$]/.test(t)) return t
    if (!symbols.has(t)) symbols.set(t, 'v' + symbols.size)
    return symbols.get(t)
  })
  const shingles = new Set(structural.map((_, i) => structural.slice(i, i + 7).join(' ')))
  return { shingles, source: list.join(' ') }
}
function similarity(a, b) {
  if (a.source === b.source) return 1
  let count = 0
  for (const gram of a.shingles) if (b.shingles.has(gram)) count++
  return (2 * count) / (a.shingles.size + b.shingles.size)
}
assert.equal(selected.length, expected, 'Missing lessons in requested range')
const seen = []
for (const [i, l] of selected.entries()) {
  assert.equal(l.day, start + i, 'Missing day or wrong order')
  validate(l)
  const a = fingerprint(l.starter),
    b = fingerprint(l.solution)
  for (const row of seen) {
    assert(row.title !== l.title, 'Repeated title ' + l.title)
    assert(
      row.a.source !== a.source && row.b.source !== b.source,
      'Duplicate starter or solution on ' + l.day + ' and ' + row.day,
    )
    assert(
      Math.min(similarity(row.a, a), similarity(row.b, b)) < 0.92,
      'Near clones on ' + l.day + ' and ' + row.day,
    )
  }
  seen.push({ a, b, day: l.day, title: l.title })
}
if (!range) {
  assert.equal(phases.length, 6, 'The track needs six phases')
  assert.deepEqual(
    phases.flatMap((p) => Array.from({ length: p.end - p.start + 1 }, (_, i) => p.start + i)),
    lessons.map((l) => l.day),
    'Phases must cover each day exactly once',
  )
  for (const field of ['brief', 'experiment', 'goal'])
    assert.equal(new Set(lessons.map((l) => l[field])).size, expected, 'Reused ' + field)
  for (const field of ['predict', 'hints', 'under'])
    assert.equal(new Set(lessons.map((l) => l[field][0])).size, expected, 'Repeated opening in ' + field)
  for (const style of ['Incident', 'Build from spec', 'Refactor', 'Attack & patch', 'Boss lab'])
    assert(lessons.slice(29).filter((l) => l.style === style).length >= 3, 'Challenge variety: ' + style)
  for (const slug of ['pulseboard', 'beaconwatch'])
    assert(lessons.filter((l) => l.project?.slug === slug && l.project.pr <= 6).length === 6)
}
console.log(
  'Validated ' + expected + ' lesson records, prediction keys, hints, tickets and pair similarity.',
)
const browserName = process.env.TECHGREP_BROWSER || 'chromium'
const engine = { chromium, firefox, webkit }[browserName]
if (!engine) throw Error('Choose chromium, firefox or webkit for TECHGREP_BROWSER')
const browser = await engine.launch()
console.log('Testing in ' + browserName + ' ' + browser.version())
const results = []
const pageErrors = []
const queue = [...selected]
async function verify() {
  const page = await runtimePage(browser, pageErrors)
  while (queue.length) {
    const l = queue.shift()
    const entry = await page.evaluate(async (lesson) => {
      const { run, passed } = await import('/adapter.js')
      const attempts = []
      for (const variant of ['starter', 'solution']) {
        const req = {
          lesson,
          code: lesson[variant],
          gitCode: lesson.git?.[variant],
          mode: 'test',
          container: document.body,
        }
        const report = await run(req)
        const total = lesson.checks.length + (lesson.git?.checks.length || 0)
        const complete = report.results.length === total && !report.error
        attempts.push({
          ok: complete && passed(report, req) === (variant === 'solution'),
          variant,
          passed: report.results.filter((x) => x.pass).length,
          total,
          error: report.error,
          failed: report.results.filter((x) => !x.pass),
        })
      }
      return { day: lesson.day, title: lesson.title, ok: attempts.every((a) => a.ok), attempts }
    }, l)
    results.push(entry)
    console.log(
      (entry.ok ? 'PASS' : 'FAIL') +
        ' ' +
        String(l.day).padStart(2, '0') +
        ' ' +
        l.title +
        ' · ' +
        entry.attempts.map((a) => a.variant + ' ' + a.passed + '/' + a.total).join(' · '),
    )
    if (!entry.ok) console.log(JSON.stringify(entry.attempts.filter((a) => !a.ok)))
  }
  await page.close()
}
try {
  await Promise.all(
    Array.from({ length: Math.min(selected.length, browserName === 'webkit' ? 1 : 3) }, verify),
  )
  const count = results.filter((r) => r.ok).length
  mkdirSync('artifacts', { recursive: true })
  writeFileSync(
    'artifacts/curriculum' +
      (browserName === 'chromium' ? '' : '-' + browserName) +
      (range ? '-' + range : '') +
      '.json',
    JSON.stringify(
      results.sort((a, b) => a.day - b.day),
      null,
      2,
    ),
  )
  const attempts = results.flatMap((r) => r.attempts)
  const solved = attempts.filter((a) => a.variant === 'solution').reduce((sum, a) => sum + a.passed, 0)
  const total = attempts.filter((a) => a.variant === 'solution').reduce((sum, a) => sum + a.total, 0)
  console.log(attempts.length + ' executions · ' + solved + '/' + total + ' solution assertions passed.')
  console.log('Curriculum verification: ' + count + '/' + expected + ' · starters fail, solutions pass.')
  assert.deepEqual(pageErrors, [], 'Unexpected browser errors')
  if (count !== expected) process.exitCode = 1
} finally {
  await browser.close()
}

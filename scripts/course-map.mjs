// Link the public syllabus to the actual lesson definitions, including their checks.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { format, resolveConfig } from 'prettier'
import { lessons, phases } from '../curriculum/full-stack-web-dev/index.ts'

const folder = 'curriculum/full-stack-web-dev'
const destination = 'docs/COURSE.md'
const sources = new Map()
for (const name of readdirSync(folder).filter((path) => path.endsWith('.ts'))) {
  const file = folder + '/' + name
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .forEach((line, i) => {
      const match = line.match(/^\s*day:\s*(\d+),/)
      if (!match) return
      const day = Number(match[1])
      assert(!sources.has(day), 'Duplicate lesson definition for day ' + day)
      sources.set(day, '../' + file + '#L' + (i + 1))
    })
}

const count = (lesson) => lesson.checks.length + (lesson.git?.checks.length ?? 0)
const total = lessons.reduce((sum, lesson) => sum + count(lesson), 0)
const names = {
  dom: 'DOM Event Radar',
  layout: 'Layout Physics',
  git: 'Git & GitHub Graph',
  loop: 'Event Loop Machine',
  react: 'Render Flasher',
  http: 'HTTP & Middleware Tracer',
  mongo: 'Aggregation Conveyor',
}
const rows = [
  '# Full-Stack Web Development in 90 Days',
  '',
  '[Back to Techgrep](../README.md) · [Start the app](../README.md#quick-start) · [Author a lesson](../CONTRIBUTING.md)',
  '',
  '**' + lessons.length + ' lessons · ' + phases.length + ' phases · ' + total + ' behavioral checks**',
  '',
  'Choose a day in the roadmap or use **Ctrl/⌘ + K** in Techgrep to search by title. Each day number below links to the lesson source on GitHub, including its reference answer. Try the exercise in the app first if you want to avoid spoilers.',
  '',
  phases.map((phase, i) => '[' + phase.name + '](#phase-' + (i + 1) + ')').join(' · '),
  '',
]
let next = 1
for (const [i, phase] of phases.entries()) {
  rows.push('## Phase ' + (i + 1), '', '**' + phase.name + '** · ' + phase.topics, '')
  for (const lesson of lessons.slice(phase.start - 1, phase.end)) {
    const { day, title, style, xray, project } = lesson
    assert.equal(day, next++)
    assert(sources.has(day) && names[xray], 'Missing lesson source or X-Ray for day ' + day)
    if (project?.pr === 1) {
      rows.push(
        '### ' + project.name,
        '',
        'Complete six graded pull request milestones and a release review. [Local project guide](../kits/' +
          project.slug +
          '/README.md)',
        '',
      )
    }
    if (day === phase.start || project?.pr === 1) {
      rows.push('| Day | Lab | Challenge | X-Ray | Checks |', '| --- | --- | --- | --- | ---: |')
    }
    const label = !project
      ? style
      : project.pr === 7
        ? 'Release review'
        : 'PR ' + project.pr + ' · ' + style
    rows.push(
      '| [' +
        String(day).padStart(2, '0') +
        '](' +
        sources.get(day) +
        ') | ' +
        title +
        ' | ' +
        label +
        ' | ' +
        names[xray] +
        ' | ' +
        count(lesson) +
        ' |',
    )
    if (project?.pr === 7) rows.push('')
  }
  rows.push('', '[Back to the course overview](#full-stack-web-development-in-90-days)', '')
}
assert.equal(next - 1, lessons.length)
assert.equal(sources.size, lessons.length)
rows.push('<!-- Generated from the curriculum with npm run docs:course. -->')
const document = await format(rows.join('\n'), {
  ...(await resolveConfig(destination)),
  parser: 'markdown',
})
if (process.argv.includes('--check')) {
  assert(
    readFileSync(destination, 'utf8').replaceAll('\r\n', '\n') === document,
    'Course guide is stale. Run npm run docs:course.',
  )
  console.log('Verified course guide · ' + lessons.length + ' lesson links · ' + total + ' checks')
} else {
  mkdirSync('docs', { recursive: true })
  writeFileSync(destination, document)
  console.log('Wrote ' + destination)
}

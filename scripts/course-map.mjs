// Generate docs/COURSE.md directly from the 90-day tutorial curriculum.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { format, resolveConfig } from 'prettier'
import { lessons, phases } from '../curriculum/full-stack-web-dev/index.ts'

const folder = 'curriculum/full-stack-web-dev'
const destination = 'docs/COURSE.md'
const sources = new Map()
for (const name of readdirSync(folder).filter((path) => /^days\d+to\d+\.ts$/.test(path))) {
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

const totalQuestions = lessons.reduce((sum, lesson) => sum + lesson.questions.length, 0)
const totalTasks = lessons.reduce((sum, lesson) => sum + lesson.tasks.length, 0)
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
  '[Back to Techgrep](../README.md) · [Start the app](../README.md#quick-start) · [Development guide](DEVELOPMENT.md)',
  '',
  `**${lessons.length} daily tutorials · ${phases.length} phases · ${totalTasks} practical tasks · ${totalQuestions} knowledge-check questions**`,
  '',
  'Choose any day from the roadmap in Techgrep or press **Ctrl/⌘ + K** to search by day number, title, or topic. Every lesson teaches its assigned topics from scratch before moving into a worked example, common mistakes, recap, practical task, and knowledge check.',
  '',
  phases.map((phase, i) => '[' + phase.name + '](#phase-' + (i + 1) + ')').join(' · '),
  '',
]

let next = 1
for (const [i, phase] of phases.entries()) {
  rows.push('## Phase ' + (i + 1), '', '**' + phase.name + '** · ' + phase.topics, '')
  for (const lesson of lessons.slice(phase.start - 1, phase.end)) {
    const { day, title, topics, kind, minutes, xray, project } = lesson
    assert.equal(day, next++)
    assert(sources.has(day), 'Missing lesson source for day ' + day)
    if (project?.pr === 1) {
      rows.push(
        '### ' + project.name,
        '',
        'Six guided milestone tutorials and a release review. [Local project guide](../kits/' +
          project.slug +
          '/README.md)',
        '',
      )
    }
    if (day === phase.start || project?.pr === 1) {
      rows.push('| Day | Lesson | Topics | Type | Time | Optional X-Ray |', '| --- | --- | --- | --- | ---: | --- |')
    }
    const label = !project
      ? kind
      : project.pr === 7
        ? 'Release review'
        : 'Milestone ' + project.pr
    rows.push(
      `| [${String(day).padStart(2, '0')}](${sources.get(day)}) | ${title} | ${topics.slice(0, 3).join(', ')} | ${label} | ~${minutes}m | ${xray ? names[xray] : '—'} |`,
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
  console.log(`Verified course guide · ${lessons.length} lessons · ${totalTasks} tasks · ${totalQuestions} questions`)
} else {
  mkdirSync('docs', { recursive: true })
  writeFileSync(destination, document)
  console.log('Wrote ' + destination)
}

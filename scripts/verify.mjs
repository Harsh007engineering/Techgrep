import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { lessons, phases } from '../curriculum/full-stack-web-dev/index.ts'

const validXrays = new Set(['layout', 'git', 'dom', 'loop', 'react', 'http', 'mongo'])
const validKinds = new Set(['Foundation', 'Concept', 'Walkthrough', 'Integration', 'Capstone'])
const validLangs = new Set(['html', 'css', 'js', 'jsx', 'bash', 'yaml', 'json', 'text'])
const forbidden = /\b(todo|tbd|lorem ipsum|coming soon|insert here|fixme)\b|\[placeholder\]/i

function countWords(value) {
  if (typeof value === 'string') return value.trim().split(/\s+/).filter(Boolean).length
  if (Array.isArray(value)) return value.reduce((sum, item) => sum + countWords(item), 0)
  if (value && typeof value === 'object')
    return Object.values(value).reduce((sum, item) => sum + countWords(item), 0)
  return 0
}

function checkText(text, label, minLen = 10) {
  assert(typeof text === 'string' && text.trim().length >= minLen, label + ' is missing or too short')
  assert(!forbidden.test(text), label + ' contains placeholder text: ' + text.slice(0, 80))
}

function checkLang(lang, label) {
  assert(validLangs.has(lang), label + ' has invalid language: ' + lang)
}

assert.equal(lessons.length, 90, 'Expected exactly 90 lessons')
assert.equal(phases.length, 6, 'Expected exactly 6 phases')
assert.deepEqual(
  phases.flatMap((p) => Array.from({ length: p.end - p.start + 1 }, (_, i) => p.start + i)),
  lessons.map((l) => l.day),
  'Phases must cover days 1–90 in order exactly once',
)

const seenTitles = new Set()
const seenOverviews = new Set()
const seenExamples = new Set()
const seenQuestions = new Set()
const stats = []

for (let i = 0; i < lessons.length; i++) {
  const l = lessons[i]
  const tag = 'Day ' + String(l.day).padStart(2, '0')
  assert.equal(l.day, i + 1, tag + ' out of sequence')
  assert(validKinds.has(l.kind), tag + ' invalid kind: ' + l.kind)
  checkText(l.title, tag + ' title', 6)
  checkText(l.overview, tag + ' overview', 40)
  assert(!seenTitles.has(l.title), tag + ' duplicate title: ' + l.title)
  assert(!seenOverviews.has(l.overview), tag + ' duplicate overview')
  seenTitles.add(l.title)
  seenOverviews.add(l.overview)

  assert(Array.isArray(l.topics) && l.topics.length >= 2, tag + ' needs at least 2 topics')
  for (const t of l.topics) checkText(t, tag + ' topic', 2)

  assert(Number.isInteger(l.minutes) && l.minutes >= 8 && l.minutes <= 60, tag + ' invalid minutes')
  assert(Array.isArray(l.objectives) && l.objectives.length >= 2, tag + ' needs at least 2 objectives')
  for (const o of l.objectives) checkText(o, tag + ' objective', 15)

  if (l.xray !== undefined) assert(validXrays.has(l.xray), tag + ' invalid xray id: ' + l.xray)
  if (l.day >= 77 && l.day <= 83) {
    assert.equal(l.project?.slug, 'pulseboard', tag + ' must belong to pulseboard')
    assert.equal(l.project?.pr, l.day - 76, tag + ' wrong pulseboard milestone')
  } else if (l.day >= 84 && l.day <= 90) {
    assert.equal(l.project?.slug, 'beaconwatch', tag + ' must belong to beaconwatch')
    assert.equal(l.project?.pr, l.day - 83, tag + ' wrong beaconwatch milestone')
  }

  assert(Array.isArray(l.sections) && l.sections.length >= 3, tag + ' needs at least 3 sections')
  for (const [si, sec] of l.sections.entries()) {
    const sTag = tag + ' section ' + (si + 1)
    checkText(sec.heading, sTag + ' heading', 4)
    assert(Array.isArray(sec.body) && sec.body.length >= 1, sTag + ' needs body paragraphs')
    for (const p of sec.body) checkText(p, sTag + ' body paragraph', 30)
    if (sec.points) {
      assert(sec.points.length >= 2, sTag + ' points should have at least 2 items')
      for (const pt of sec.points) checkText(pt, sTag + ' point', 8)
    }
    if (sec.table) {
      assert(sec.table.columns.length >= 2 && sec.table.rows.length >= 2, sTag + ' table too small')
      for (const row of sec.table.rows) {
        assert.equal(row.length, sec.table.columns.length, sTag + ' table row width mismatch')
      }
    }
    if (sec.code) {
      checkText(sec.code.label, sTag + ' code label', 2)
      checkLang(sec.code.language, sTag + ' code')
      checkText(sec.code.source, sTag + ' code source', 5)
    }
  }

  const ex = l.workedExample
  assert(ex && typeof ex === 'object', tag + ' missing workedExample')
  checkText(ex.title, tag + ' workedExample title', 6)
  assert(!seenExamples.has(ex.title), tag + ' duplicate workedExample title: ' + ex.title)
  seenExamples.add(ex.title)
  checkText(ex.scenario, tag + ' workedExample scenario', 25)
  assert(Array.isArray(ex.steps) && ex.steps.length >= 2, tag + ' workedExample needs >= 2 steps')
  for (const [si, st] of ex.steps.entries()) {
    checkText(st.label, tag + ' step ' + (si + 1) + ' label', 4)
    checkText(st.detail, tag + ' step ' + (si + 1) + ' detail', 18)
    if (st.language) checkLang(st.language, tag + ' step ' + (si + 1))
  }
  checkText(ex.solution.label, tag + ' workedExample solution label', 2)
  checkLang(ex.solution.language, tag + ' workedExample solution')
  checkText(ex.solution.source, tag + ' workedExample solution source', 10)
  checkText(ex.result, tag + ' workedExample result', 25)

  assert(Array.isArray(l.mistakes) && l.mistakes.length >= 2, tag + ' needs at least 2 mistakes')
  for (const [mi, m] of l.mistakes.entries()) {
    const mTag = tag + ' mistake ' + (mi + 1)
    checkText(m.title, mTag + ' title', 6)
    checkText(m.why, mTag + ' why', 20)
    checkText(m.fix, mTag + ' fix', 15)
    if (m.language) checkLang(m.language, mTag)
    if (m.wrong !== undefined || m.right !== undefined) {
      assert(m.wrong && m.right, mTag + ' must include both wrong and right snippets')
      assert(m.wrong.trim() !== m.right.trim(), mTag + ' wrong and right snippets match')
    }
  }

  assert(Array.isArray(l.recap) && l.recap.length >= 3, tag + ' needs at least 3 recap bullets')
  for (const r of l.recap) checkText(r, tag + ' recap', 12)

  assert(Array.isArray(l.tasks) && l.tasks.length >= 1, tag + ' needs at least 1 practical task')
  for (const [ti, t] of l.tasks.entries()) {
    const tTag = tag + ' task ' + (ti + 1)
    checkText(t.title, tTag + ' title', 6)
    checkText(t.prompt, tTag + ' prompt', 20)
    assert(Array.isArray(t.steps) && t.steps.length >= 2, tTag + ' needs at least 2 steps')
    for (const s of t.steps) checkText(s, tTag + ' step', 10)
    checkText(t.expected, tTag + ' expected', 15)
    if (t.reference) {
      checkText(t.reference.label, tTag + ' reference label', 2)
      checkLang(t.reference.language, tTag + ' reference')
      checkText(t.reference.source, tTag + ' reference source', 8)
      checkText(t.reference.note, tTag + ' reference note', 10)
    }
  }

  assert(Array.isArray(l.questions) && l.questions.length >= 2, tag + ' needs at least 2 questions')
  for (const [qi, q] of l.questions.entries()) {
    const qTag = tag + ' question ' + (qi + 1)
    checkText(q.question, qTag + ' text', 12)
    assert(!seenQuestions.has(q.question), qTag + ' duplicate question')
    seenQuestions.add(q.question)
    assert(
      Array.isArray(q.options) && q.options.length >= 3 && q.options.length <= 4,
      qTag + ' needs 3–4 options',
    )
    assert(new Set(q.options).size === q.options.length, qTag + ' has duplicate options')
    assert(
      Number.isInteger(q.correct) && q.correct >= 0 && q.correct < q.options.length,
      qTag + ' invalid correct index',
    )
    checkText(q.explanation, qTag + ' explanation', 20)
  }

  const words = countWords({
    overview: l.overview,
    objectives: l.objectives,
    sections: l.sections,
    workedExample: l.workedExample,
    mistakes: l.mistakes,
    recap: l.recap,
    tasks: l.tasks,
    questions: l.questions,
  })
  assert(words >= 450, tag + ' tutorial is too brief (' + words + ' words, expected >= 450)')
  stats.push({ day: l.day, title: l.title, words, sections: l.sections.length, questions: l.questions.length })
}

const totalWords = stats.reduce((sum, s) => sum + s.words, 0)
const minWords = Math.min(...stats.map((s) => s.words))
const maxWords = Math.max(...stats.map((s) => s.words))
const totalQuestions = stats.reduce((sum, s) => sum + s.questions, 0)
mkdirSync('artifacts', { recursive: true })
writeFileSync('artifacts/curriculum.json', JSON.stringify({ totalWords, minWords, maxWords, totalQuestions, stats }, null, 2))
console.log(
  `PASS curriculum audit · 90 days · 6 phases · ${totalWords.toLocaleString()} total words (min ${minWords}, avg ${Math.round(totalWords / 90)}, max ${maxWords}) · ${totalQuestions} comprehension questions`,
)

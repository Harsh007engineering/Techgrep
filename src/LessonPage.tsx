import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Download,
  Flag,
  GitPullRequest,
  ListTree,
  RotateCcw,
  ScanLine,
} from 'lucide-react'
import { route, two, type Lesson, type Track } from './types'
import { storageWarning, update, useProgress } from './progress'
import { VisualizerRegistry } from './xray'
import { progressPath } from './tracks'
import { CodeBlock, renderInline } from './CodeBlock'
import { ReadingScaleControl } from './ui'
import { chaptersForDay, topicUrl } from './handbook/content'
import './lesson.css'
import './handbook/handbook.css'

export default function LessonPage({ track, lesson }: { track: Track; lesson: Lesson }) {
  const day = lesson.day
  const { p } = useProgress(track)
  const state = p.days[day] || {}
  const answers = state.answers || {}
  const taskChecks = state.tasks || {}
  const [scrollPct, setScrollPct] = useState(0)

  const phaseIndex = track.phases!.findIndex((f) => f.start <= day && day <= f.end)
  const phase = track.phases![phaseIndex]
  const phaseLessons = track.lessons!.filter((l) => l.day >= phase.start && l.day <= phase.end)
  const phaseDone = phaseLessons.filter((l) => p.days[l.day]?.completed).length
  const prevLesson = day > 1 ? track.lessons!.find((l) => l.day === day - 1) : undefined
  const nextLesson = track.lessons!.find((l) => l.day === day + 1)
  const nextHref = nextLesson ? route(track.slug, nextLesson.day) : progressPath(track.slug)

  const answeredCount = lesson.questions.filter((_, i) => answers[i] !== undefined).length
  const correctCount = lesson.questions.filter((q, i) => answers[i] === q.correct).length
  const totalChecks = lesson.tasks.reduce((sum, t) => sum + t.steps.length, 0)
  const checkedCount = lesson.tasks.reduce(
    (sum, t, ti) => sum + t.steps.filter((_, si) => taskChecks[`${ti}-${si}`]).length,
    0,
  )

  useEffect(() => {
    if (!state.opened) update(track, day, { opened: true })
    else update(track, day, {})
  }, [track.slug, day])

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (el.scrollTop / max) * 100)) : 100)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [day])

  const record = (patch: Parameters<typeof update>[2]) => update(track, day, patch)

  function toggleTask(ti: number, si: number) {
    const k = `${ti}-${si}`
    record({ tasks: { ...taskChecks, [k]: !taskChecks[k] } })
  }

  function answerQuestion(qi: number, oi: number) {
    if (answers[qi] !== undefined) return
    record({ answers: { ...answers, [qi]: oi } })
  }

  function resetQuiz() {
    record({ answers: {} })
  }

  function toggleComplete() {
    if (state.completed) {
      record({ completed: false, completedAt: undefined })
    } else {
      record({ completed: true, opened: true, completedAt: new Date().toISOString() })
    }
  }

  const tocLinks = (
    <nav className="toc-links" aria-label="Lesson contents">
      <a href="#overview">
        <span className="toc-num">•</span>Overview &amp; goals
      </a>
      {lesson.sections.map((sec, i) => (
        <a key={sec.heading} href={`#section-${i + 1}`}>
          <span className="toc-num">{i + 1}</span>
          <span>{renderInline(sec.heading)}</span>
        </a>
      ))}
      <div className="toc-divider" />
      <a href="#worked-example">
        <span className="toc-num">→</span>Worked example
      </a>
      <a href="#common-mistakes">
        <span className="toc-num">!</span>Common mistakes
      </a>
      <a href="#recap">
        <span className="toc-num">✓</span>Key recap
      </a>
      <div className="toc-divider" />
      <a href="#practice">
        <span className="toc-num">P</span>Practical task
      </a>
      <a href="#check">
        <span className="toc-num">Q</span>Knowledge check ({answeredCount}/{lesson.questions.length})
      </a>
    </nav>
  )

  const xrayInfo =
    lesson.xray && Object.hasOwn(VisualizerRegistry, lesson.xray)
      ? VisualizerRegistry[lesson.xray]
      : undefined
  const relatedHandbook = chaptersForDay(day)

  return (
    <div className="lesson-shell">
      <div className="day-bar">
        <Link className="crumb" to={route(track.slug)}>
          <ChevronLeft />
          Roadmap
        </Link>
        <span className="phase-crumb">/ &nbsp; Phase {two(phaseIndex + 1)}</span>
        <span>/</span>
        <strong>Day {two(day)}</strong>
        {state.completed && (
          <span className="success solved">
            <CircleCheck size={15} />
            Completed
          </span>
        )}
        <div className="bar-spacer" />
        <ReadingScaleControl compact />
        <button
          type="button"
          aria-pressed={!!state.flagged}
          className={'flag-btn ' + (state.flagged ? 'marked' : '')}
          aria-label="Flag for review"
          onClick={() => record({ flagged: !state.flagged })}
        >
          <Bookmark size={16} fill={state.flagged ? 'currentColor' : 'none'} />
          <span>{state.flagged ? 'Flagged' : 'Flag for review'}</span>
        </button>
        {prevLesson && (
          <Link className="icon-btn" to={route(track.slug, prevLesson.day)} aria-label="Previous day">
            <ChevronLeft />
          </Link>
        )}
        <Link className="icon-btn" to={nextHref} aria-label={nextLesson ? 'Next day' : 'View progress'}>
          <ChevronRight />
        </Link>
        <div className="reading-track" aria-hidden="true">
          <div className="reading-fill" style={{ width: scrollPct + '%' }} />
        </div>
      </div>

      {storageWarning && (
        <div className="storage-banner" role="alert">
          Browser storage is unavailable. Export your progress from the profile menu before leaving.
        </div>
      )}

      <div className="lesson-grid">
        <aside className="lesson-toc">
          <div className="toc-card">
            <div className="toc-phase">
              <span>Phase {two(phaseIndex + 1)}</span>
              <span>
                Day {two(day)} / {track.lessons!.length}
              </span>
            </div>
            <div className="toc-phase-name">{phase.name}</div>
            <div
              className="toc-progress"
              role="progressbar"
              aria-label={`Phase ${phaseIndex + 1} progress`}
              aria-valuenow={phaseDone}
              aria-valuemin={0}
              aria-valuemax={phaseLessons.length}
            >
              <i style={{ width: `${Math.round((phaseDone / phaseLessons.length) * 100)}%` }} />
            </div>
            <div className="toc-progress-meta">
              {phaseDone} of {phaseLessons.length} days complete in this phase
            </div>
            <div className="toc-label">On this page</div>
            {tocLinks}
            <button
              type="button"
              className={'btn toc-complete ' + (state.completed ? '' : 'primary')}
              onClick={toggleComplete}
            >
              {state.completed ? (
                <>
                  <CircleCheck size={16} />
                  Completed
                </>
              ) : (
                <>
                  <Check size={16} />
                  Mark day complete
                </>
              )}
            </button>
          </div>
        </aside>

        <main className="lesson-article">
          <details className="toc-mobile">
            <summary>
              <span className="row" style={{ gap: 8 }}>
                <ListTree size={16} />
                Lesson outline · Day {two(day)}
              </span>
              <ChevronDown size={16} />
            </summary>
            {tocLinks}
          </details>

          <header className="lesson-hero" id="overview">
            {lesson.project && (
              <div className="capstone-bar">
                <div className="capstone-bar-head">
                  <GitPullRequest size={14} />
                  {lesson.project.name} ·{' '}
                  {lesson.project.pr <= 6 ? `Milestone ${lesson.project.pr} of 6` : 'Release review'}
                </div>
                <nav aria-label={lesson.project.name + ' milestones'} className="pr-steps">
                  {track
                    .lessons!.filter((l) => l.project?.slug === lesson.project?.slug)
                    .map((l) => {
                      const n = l.project!.pr
                      const done = !!p.days[l.day]?.completed
                      const label =
                        (n <= 6 ? `Milestone ${n}` : 'Release review') +
                        ' · ' +
                        l.title +
                        (done ? ' · Completed' : '')
                      return (
                        <Link
                          key={l.day}
                          title={label}
                          aria-label={label}
                          aria-current={day === l.day ? 'step' : undefined}
                          className={done ? 'completed' : ''}
                          to={route(track.slug, l.day)}
                        >
                          {done ? <Check size={14} /> : n <= 6 ? n : <Flag size={13} />}
                        </Link>
                      )
                    })}
                </nav>
              </div>
            )}

            <div className="lesson-meta-row">
              <span className="eyebrow">
                Day {two(day)} · {lesson.kind}
              </span>
              <span className="lesson-readtime">
                <Clock3 size={14} />~{lesson.minutes} min read &amp; practice
              </span>
            </div>

            <h1>{renderInline(lesson.title)}</h1>
            <p className="lesson-overview">{renderInline(lesson.overview)}</p>

            <div className="topic-chips" aria-label="Topics covered">
              {lesson.topics.map((topic) => (
                <span className="topic-chip" key={topic}>
                  {topic}
                </span>
              ))}
            </div>

            <div className="objectives-card">
              <h2>What you will learn today</h2>
              <ul>
                {lesson.objectives.map((obj) => (
                  <li key={obj}>{renderInline(obj)}</li>
                ))}
              </ul>
              {lesson.prerequisites && (
                <p className="prereq-note">
                  <strong>Builds on:</strong>
                  <span>{renderInline(lesson.prerequisites)}</span>
                </p>
              )}
            </div>

            <div className="flow-strip">
              <div className="flow-steps">
                <span>
                  <b>1</b> Read the tutorial
                </span>
                <ArrowRight size={14} />
                <span>
                  <b>2</b> Study the worked example
                </span>
                <ArrowRight size={14} />
                <span>
                  <b>3</b> Practice &amp; self-check
                </span>
              </div>
              <a className="text-link" href="#practice">
                Skip to practice
                <ArrowRight size={14} />
              </a>
            </div>
          </header>

          {relatedHandbook.length > 0 && (
            <div className="hb-lesson-strip" aria-label="Handbook topics for this day">
              <span className="hb-lesson-strip-head">
                <BookOpen size={15} />
                Handbook &amp; live runner:
              </span>
              <div className="hb-lesson-strip-links">
                {relatedHandbook.map((ch) => (
                  <Link key={ch.slug} to={topicUrl(ch.slug)} className="hb-day-pill">
                    Topic {two(ch.order)} · {ch.title.replace(/`/g, '')}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="part-header">
            <span className="part-badge">Part 1 · Learn</span>
            <p>Core concepts explained step by step from scratch</p>
          </div>

          {lesson.sections.map((sec, i) => (
            <section className="tutorial-section" id={`section-${i + 1}`} key={sec.heading}>
              <h2>
                <span className="sec-num">{two(i + 1)}</span>
                <span>{renderInline(sec.heading)}</span>
              </h2>
              <div className="prose">
                {sec.body.map((para, pi) => (
                  <p key={pi}>{renderInline(para)}</p>
                ))}
              </div>
              {sec.points && (
                <ul className="prose-list">
                  {sec.points.map((pt, pi) => (
                    <li key={pi}>{renderInline(pt)}</li>
                  ))}
                </ul>
              )}
              {sec.table && (
                <div
                  className="lesson-table-wrap"
                  tabIndex={0}
                  role="region"
                  aria-label={`${sec.heading} table`}
                >
                  <table className="lesson-table">
                    <thead>
                      <tr>
                        {sec.table.columns.map((col) => (
                          <th key={col}>{renderInline(col)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td key={ci}>{renderInline(cell)}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {sec.code && (
                <CodeBlock
                  label={sec.code.label}
                  language={sec.code.language}
                  source={sec.code.source}
                  output={sec.code.output}
                  explanation={sec.code.explanation}
                />
              )}
            </section>
          ))}

          <div className="part-header">
            <span className="part-badge">Part 2 · Walkthrough</span>
            <p>Apply today&apos;s concepts in one complete, realistic example</p>
          </div>

          <section className="example-card" id="worked-example">
            <h2>{renderInline(lesson.workedExample.title)}</h2>
            <p className="example-scenario">{renderInline(lesson.workedExample.scenario)}</p>
            <ol className="walk-steps">
              {lesson.workedExample.steps.map((step, i) => (
                <li className="walk-step" key={step.label}>
                  <span className="walk-index">{i + 1}</span>
                  <div>
                    <h3>{renderInline(step.label)}</h3>
                    <p>{renderInline(step.detail)}</p>
                    {step.code && (
                      <CodeBlock
                        language={step.language || lesson.workedExample.solution.language}
                        source={step.code}
                      />
                    )}
                  </div>
                </li>
              ))}
            </ol>
            <CodeBlock
              label={lesson.workedExample.solution.label}
              language={lesson.workedExample.solution.language}
              source={lesson.workedExample.solution.source}
            />
            <div className="example-result">
              <strong>Expected result &amp; why it works</strong>
              {renderInline(lesson.workedExample.result)}
            </div>
          </section>

          <section className="mistakes-wrap" id="common-mistakes">
            <h2>Common mistakes to watch out for</h2>
            <div className="mistake-grid">
              {lesson.mistakes.map((m) => (
                <article className="mistake-card" key={m.title}>
                  <h3>{renderInline(m.title)}</h3>
                  <p>{renderInline(m.why)}</p>
                  {m.wrong && m.right && (
                    <div className="mistake-pair">
                      <CodeBlock
                        label="Avoid"
                        language={m.language || 'text'}
                        source={m.wrong}
                        tone="wrong"
                      />
                      <CodeBlock
                        label="Prefer"
                        language={m.language || 'text'}
                        source={m.right}
                        tone="right"
                      />
                    </div>
                  )}
                  <p className="mistake-fix">
                    <strong>How to fix it:</strong> {renderInline(m.fix)}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="recap-card" id="recap">
            <h2>Day {two(day)} recap</h2>
            <ul className="recap-list">
              {lesson.recap.map((item) => (
                <li key={item}>
                  <CircleCheck size={16} />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          </section>

          <div className="part-header" id="practice">
            <span className="part-badge">Part 3 · Practice</span>
            <p>Reinforce what you just read with a small task and quick check</p>
          </div>

          <section className="practice-head">
            <h2>Small practical task</h2>
            <p>
              Try this directly in your own editor, browser console, or terminal. Check off each step as
              you go—your checklist stays saved locally.
            </p>
          </section>

          <div className="task-stack">
            {lesson.tasks.map((task, ti) => (
              <article className="task-card" key={task.title}>
                <h3>{renderInline(task.title)}</h3>
                <p className="task-prompt">{renderInline(task.prompt)}</p>
                <ol className="task-steps">
                  {task.steps.map((step, si) => {
                    const k = `${ti}-${si}`
                    const isChecked = !!taskChecks[k]
                    return (
                      <li key={k}>
                        <label className={'task-check ' + (isChecked ? 'checked' : '')}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleTask(ti, si)}
                          />
                          <span>{renderInline(step)}</span>
                        </label>
                      </li>
                    )
                  })}
                </ol>
                <div className="task-expected">
                  <strong>How to verify your result:</strong> {renderInline(task.expected)}
                </div>
                {task.reference && (
                  <details className="ref-disclosure">
                    <summary>
                      <span>Compare with a reference solution</span>
                      <ChevronDown size={16} />
                    </summary>
                    <div className="ref-body">
                      <p>{renderInline(task.reference.note)}</p>
                      <CodeBlock
                        label={task.reference.label}
                        language={task.reference.language}
                        source={task.reference.source}
                      />
                    </div>
                  </details>
                )}
              </article>
            ))}
          </div>

          <section className="quiz-section" id="check">
            <div className="quiz-top">
              <h2>Knowledge check</h2>
              <div className="quiz-meta">
                <span>
                  {answeredCount}/{lesson.questions.length} answered
                  {answeredCount > 0 ? ` · ${correctCount} correct` : ''}
                </span>
                {answeredCount > 0 && (
                  <button type="button" className="text-link" onClick={resetQuiz}>
                    <RotateCcw size={14} />
                    Reset answers
                  </button>
                )}
              </div>
            </div>
            <div className="quiz-stack">
              {lesson.questions.map((q, qi) => {
                const chosen = answers[qi]
                const revealed = chosen !== undefined
                return (
                  <article className="quiz-card" key={q.question}>
                    <p className="quiz-q">
                      <span>Q{qi + 1}</span>
                      {renderInline(q.question)}
                    </p>
                    <div className="quiz-options">
                      {q.options.map((opt, oi) => {
                        const isRight = revealed && oi === q.correct
                        const isWrong = revealed && oi === chosen && oi !== q.correct
                        return (
                          <button
                            type="button"
                            key={opt}
                            disabled={revealed}
                            className={
                              'quiz-option ' + (isRight ? 'right' : isWrong ? 'wrong' : '')
                            }
                            onClick={() => answerQuestion(qi, oi)}
                          >
                            <span>{renderInline(opt)}</span>
                            {isRight && <Check size={16} />}
                          </button>
                        )
                      })}
                    </div>
                    {revealed && (
                      <p className="quiz-explain">
                        <strong>{chosen === q.correct ? 'Correct. ' : 'Not quite. '}</strong>
                        {renderInline(q.explanation)}
                      </p>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          <section className="complete-card">
            <div className="complete-top">
              <div>
                <h2>{state.completed ? `Day ${two(day)} complete` : `Finish Day ${two(day)}`}</h2>
                <p className="complete-status">
                  Checklist {checkedCount}/{totalChecks} · Quiz {answeredCount}/{lesson.questions.length}
                  {answeredCount > 0 ? ` (${correctCount} correct)` : ''}
                </p>
              </div>
              <button
                type="button"
                className={'btn big ' + (state.completed ? '' : 'primary')}
                onClick={toggleComplete}
              >
                {state.completed ? (
                  <>
                    <CircleCheck size={18} />
                    Completed · Undo
                  </>
                ) : (
                  <>
                    <Check size={18} />
                    Mark day {two(day)} complete
                  </>
                )}
              </button>
            </div>
            {lesson.nextPreview && nextLesson && (
              <p className="next-preview">
                <strong>Up next — Day {two(nextLesson.day)}:</strong> {renderInline(lesson.nextPreview)}
              </p>
            )}
            <div className="complete-nav">
              {prevLesson ? (
                <Link className="btn" to={route(track.slug, prevLesson.day)}>
                  <ArrowLeft size={16} />
                  Day {two(prevLesson.day)} · {prevLesson.title}
                </Link>
              ) : (
                <Link className="btn" to={route(track.slug)}>
                  <ArrowLeft size={16} />
                  Back to roadmap
                </Link>
              )}
              <Link className="btn primary" to={nextHref}>
                {nextLesson ? `Day ${two(nextLesson.day)} · ${nextLesson.title}` : 'View course progress'}
                <ArrowRight size={16} />
              </Link>
            </div>
          </section>

          {(xrayInfo || lesson.project) && (
            <div className="resources-grid">
              {xrayInfo && lesson.xray && (
                <div className="resource-card">
                  <ScanLine size={20} />
                  <div className="resource-body">
                    <h3>Optional visual explorer: {xrayInfo.name}</h3>
                    <p>{renderInline(lesson.xrayNote || xrayInfo.description)}</p>
                  </div>
                  <Link className="btn" to={'/x-ray/' + lesson.xray}>
                    Open X-Ray
                    <ArrowRight size={15} />
                  </Link>
                </div>
              )}
              {lesson.project && (
                <div className="resource-card">
                  <Download size={20} />
                  <div className="resource-body">
                    <h3>Local MERN project kit: {lesson.project.name}</h3>
                    <p>
                      Download the full runnable project with React, Express, MongoDB, tests, and Docker
                      Compose to explore alongside Days{' '}
                      {lesson.project.slug === 'pulseboard' ? '77–83' : '84–90'}.
                    </p>
                    <div className="kit-links">
                      <a download href={'/kits/' + lesson.project.slug + '/docker-compose.yml'}>
                        docker-compose.yml
                      </a>
                      <a download href={'/kits/' + lesson.project.slug + '/README.md'}>
                        README.md
                      </a>
                    </div>
                  </div>
                  <a className="btn" download href={'/kits/' + lesson.project.slug + '.zip'}>
                    <Download size={15} />
                    Download ZIP
                  </a>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

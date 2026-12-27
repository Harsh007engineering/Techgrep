import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { diffLines } from 'diff'
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Bookmark,
  Play,
  Lightbulb,
  RotateCcw,
  Check,
  CircleCheck,
  ScanLine,
  CodeXml,
  BookOpen,
  FlaskConical,
  FileCode2,
  Clipboard,
  Expand,
  Download,
  ChevronDown,
  GitPullRequest,
  Flag,
} from 'lucide-react'
import { two, route, type Track, type Lesson, type Report } from './types'
import { update, read, useProgress, storageWarning, type RecordDay } from './progress'
import { run, passed, RunnerRegistry } from './runtime/adapter'
import { Visualizer, VisualizerRegistry } from './xray'
import { progressPath } from './tracks'
import { Modal } from './ui'
import Editor from './Editor'
import { Output } from './Output'
import { Split } from './Split'
import './studio.css'

function Diff({ a, b }: { a: string; b: string }) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')
  async function copy() {
    try {
      await navigator.clipboard.writeText(b)
      setStatus('copied')
    } catch {
      setStatus('manual')
    }
  }
  return (
    <div className="diff">
      <button
        className="icon-btn"
        aria-label={status === 'copied' ? 'Reference copied' : 'Copy reference'}
        title="Copy reference"
        onClick={copy}
      >
        {status === 'copied' ? <Check size={15} /> : <Clipboard size={15} />}
      </button>
      {status === 'manual' && (
        <label className="copy-manual">
          Select and copy the reference
          <textarea autoFocus readOnly onFocus={(e) => e.target.select()} rows={5} value={b} />
        </label>
      )}
      {diffLines(a + '\n', b + '\n').map((part, i) => (
        <pre key={i} className={part.added ? 'added' : part.removed ? 'removed' : ''}>
          {part.value
            .trimEnd()
            .split('\n')
            .map((l) => (part.added ? '+ ' : part.removed ? '− ' : '  ') + l)
            .join('\n')}
        </pre>
      ))}
    </div>
  )
}
function Hints({
  lesson,
  level,
  set,
  close,
}: {
  lesson: Lesson
  level: number
  set: (n: number) => void
  close: () => void
}) {
  const [active, select] = useState(level)
  return (
    <Modal title="Teaching hints" onClose={close} wide>
      <div className="hints">
        {['Conceptual nudge', 'Where to look & why', 'Annotated reference diff'].map((title, i) => (
          <div key={title}>
            <button
              disabled={i > level}
              onClick={() => {
                select(i + 1)
                if (i + 1 > level) set(i + 1)
              }}
            >
              <span>{i + 1}</span>
              {title}
              <ChevronDown size={16} />
            </button>
            {active === i + 1 && (
              <>
                <p>{lesson.hints[i]}</p>
                {i === 2 && (
                  <>
                    <Diff a={lesson.starter} b={lesson.solution} />
                    {lesson.git && <Diff a={lesson.git.starter} b={lesson.git.solution} />}
                  </>
                )}
              </>
            )}
          </div>
        ))}
        <small>Revealing a hint before your first pass records this day as solved with hints.</small>
      </div>
    </Modal>
  )
}
export default function Studio({ track, lesson, dark }: { track: Track; lesson: Lesson; dark: boolean }) {
  const day = lesson.day
  const { p } = useProgress(track)
  const state = p.days[day] || {}
  const code = state.code ?? lesson.starter
  const commands = state.commands ?? lesson.git?.starter
  const unlocked = state.prediction !== undefined
  const [workspace, open] = useState(unlocked)
  const [modal, setModal] = useState('')
  const [report, setReport] = useState<Report>()
  const [showTests, setShowTests] = useState(false)
  const [busy, setBusy] = useState(false)
  const [modelKey, resetModel] = useState(0)
  const [zoom, expand] = useState(false)
  const tests = useRef<HTMLDivElement>(null)
  const play = useRef<HTMLDivElement>(null)
  const predict = useRef<HTMLDivElement>(null)
  const current = useRef<AbortController | null>(null)
  const record = (patch: Partial<RecordDay>) => update(track, day, patch)
  const close = () => setModal('')
  const phase = track.phases!.findIndex((f) => f.start <= day && day <= f.end) + 1
  const next = day < track.lessons!.length ? route(track.slug, day + 1) : progressPath(track.slug)
  const hint = state.hint || 0
  const [question, a, b, answer, why] = lesson.predict
  const git = lesson.runner === 'git'
  const hasGit = git || !!lesson.git
  const visualProps = {
    id: lesson.xray,
    preset: lesson.preset,
    onPlay: () => {
      if (!read(track).days[day]?.played) record({ played: true })
    },
    ...(hasGit ? { commands: git ? code : commands, setCommands: (s: string) => edit(s, !git) } : {}),
  }
  useEffect(() => {
    record({})
    return () => current.current?.abort()
  }, [lesson])
  // A backup import or another tab can replace this draft without going
  // through the editor. Keep the result and prediction gate in sync.
  useEffect(() => {
    current.current?.abort()
    setBusy(false)
    setReport(undefined)
  }, [code, commands])
  useEffect(() => {
    open(unlocked)
  }, [unlocked])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return
      if (e.shiftKey && e.key.toLowerCase() === 'h') {
        e.preventDefault()
        e.stopPropagation()
        if (!document.querySelector('dialog') || modal === 'hints') setModal(modal ? '' : 'hints')
      }
      if (e.key === 'Enter' && !document.querySelector('dialog')) {
        e.preventDefault()
        e.stopPropagation()
        if (unlocked && !busy) void verify()
        else predict.current?.scrollIntoView({ block: 'nearest' })
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  })
  function edit(value: string, gitTab = false) {
    current.current?.abort()
    setBusy(false)
    setReport(undefined)
    record(gitTab ? { commands: value } : { code: value })
  }
  function focusWorkspace(studio: boolean) {
    open(studio)
    if (window.innerWidth < 801)
      requestAnimationFrame(() => play.current?.scrollIntoView({ block: 'start' }))
  }
  async function verify() {
    if (!unlocked || busy) return
    const controller = (current.current = new AbortController())
    focusWorkspace(true)
    setShowTests(true)
    setReport(undefined)
    setBusy(true)
    if (window.innerWidth < 1150)
      setTimeout(() => document.querySelector('.output')?.scrollIntoView({ block: 'nearest' }), 40)
    try {
      const result = await run({
        lesson,
        code,
        gitCode: commands,
        container: tests.current!,
        mode: 'test',
        signal: controller.signal,
      })
      if (controller.signal.aborted) return
      setReport(result)
      if (passed(result, { lesson }) && !read(track).days[day]?.solved)
        record({
          solved: read(track).days[day]?.hint ? 'assisted' : 'clean',
          solvedAt: new Date().toISOString(),
        })
    } catch (e) {
      if (!controller.signal.aborted) setReport({ results: [], logs: [], error: String(e) })
    } finally {
      if (!controller.signal.aborted) setBusy(false)
    }
  }
  return (
    <main className={'studio ' + (zoom ? 'zoom' : '')}>
      <div className="day-bar">
        <Link className="crumb" to={route(track.slug)}>
          <ChevronLeft />
          Roadmap
        </Link>
        <span className="phase-crumb">/ &nbsp; Phase {two(phase)}</span>
        <span>/</span>
        <strong>Day {two(day)}</strong>
        {state.solved && (
          <span className="success solved">
            <CircleCheck size={15} />
            Solved {state.solved === 'assisted' ? 'with hints' : 'cleanly'}
          </span>
        )}
        <div className="bar-spacer" />
        <button
          aria-pressed={!!state.flagged}
          className={'flag-btn ' + (state.flagged ? 'marked' : '')}
          aria-label="Flag for review"
          onClick={() => record({ flagged: !state.flagged })}
        >
          <Bookmark size={16} fill={state.flagged ? 'currentColor' : 'none'} />
          <span>{state.flagged ? 'Flagged' : 'Flag for review'}</span>
        </button>
        {day > 1 && (
          <Link className="icon-btn" to={route(track.slug, day - 1)} aria-label="Previous day">
            <ChevronLeft />
          </Link>
        )}
        <Link className="icon-btn" to={next} aria-label="Next day">
          <ChevronRight />
        </Link>
      </div>
      {storageWarning && (
        <div role="alert">Browser storage unavailable. Export your progress before leaving.</div>
      )}
      <Split id="lesson" initial={31} min={23} max={48}>
        <aside className="mission pane">
          <div className="row">
            <span className="eyebrow">{lesson.style}</span>
            <span className="tech-tag">{RunnerRegistry[lesson.runner].label}</span>
          </div>
          {lesson.project && (
            <>
              <div className="project-name">
                <GitPullRequest size={14} />
                {lesson.project.name} ·{' '}
                {lesson.project.pr <= 6 ? 'PR ' + lesson.project.pr + ' / 6' : 'Release review'}
              </div>
              <nav aria-label={lesson.project.name + ' milestones'} className="pr-steps">
                {track
                  .lessons!.filter((l) => l.project?.slug === lesson.project?.slug)
                  .map((l) => {
                    const n = l.project!.pr,
                      done = p.days[l.day]?.solved
                    const name =
                      (n <= 6 ? 'PR ' + n : 'Release review') + ' · ' + l.title + (done ? ' · Passed' : '')
                    return (
                      <Link
                        key={l.day}
                        title={name}
                        aria-label={name}
                        aria-current={day === l.day ? 'step' : undefined}
                        className={done ? 'completed' : ''}
                        to={route(track.slug, l.day)}
                      >
                        {done ? <Check size={14} /> : n <= 6 ? n : <Flag size={13} />}
                      </Link>
                    )
                  })}
              </nav>
            </>
          )}
          <h1>{lesson.title}</h1>
          <p>{lesson.brief}</p>
          <div className="ticket">
            <strong>Engineering ticket</strong>
            {lesson.goal}
          </div>
          <div className="step">
            <h3>
              <span>{state.played ? <Check /> : '1'}</span>Play
            </h3>
            <p>{lesson.experiment}</p>
            <button className="text-link" onClick={() => focusWorkspace(false)}>
              <ScanLine />
              {VisualizerRegistry[lesson.xray].name}
              <ArrowRight />
            </button>
          </div>
          <div ref={predict} className="step">
            <h3>
              <span>{unlocked ? <Check /> : '2'}</span>Predict
            </h3>
            <p>{question}</p>
            {[a, b].map((opt, i) => (
              <button
                key={opt}
                disabled={!state.played || unlocked}
                className={
                  'prediction ' +
                  (unlocked && i === answer ? 'right' : unlocked && i === state.prediction ? 'wrong' : '')
                }
                onClick={() => {
                  record({ prediction: i })
                  open(true)
                }}
              >
                {opt}
                {unlocked && i === answer && <Check size={15} />}
              </button>
            ))}
            {!state.played && <small>Try the X-Ray to unlock this prediction.</small>}
            {unlocked && (
              <p className="explain">
                <b>{state.prediction === answer ? 'Correct. ' : 'Here’s what happens. '}</b>
                {why}
              </p>
            )}
            {unlocked && (
              <button
                className="text-link"
                onClick={() => {
                  record({ prediction: undefined })
                  open(false)
                }}
              >
                Try prediction again
              </button>
            )}
          </div>
          {unlocked && (
            <>
              <div className="step">
                <h3>
                  <span>3</span>Fix or build
                </h3>
                <button className="text-link" onClick={() => focusWorkspace(true)}>
                  Open {lesson.file}
                  <ArrowRight />
                </button>
                {lesson.fixture && (
                  <details>
                    <summary>Page fixture</summary>
                    <pre>{lesson.fixture}</pre>
                  </details>
                )}
                {lesson.example && (
                  <details>
                    <summary>Console example</summary>
                    <pre>{lesson.example}</pre>
                  </details>
                )}
                {lesson.git && (
                  <p>
                    Use the X-Ray terminal for the Git part of this ticket. Your command history and code
                    are graded together.
                  </p>
                )}
              </div>
              <div className="step">
                <h3>
                  <span>{state.solved ? <Check /> : '4'}</span>Verify
                </h3>
                <button
                  className="text-link"
                  onClick={() => {
                    focusWorkspace(true)
                    setShowTests(true)
                  }}
                >
                  View acceptance checks
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
          <details className="hood">
            <summary>
              <BookOpen size={16} />
              Under the hood
              <ChevronDown size={16} />
            </summary>
            {[
              'The mental model',
              'Common traps & how to debug them',
              'Real-world / interview takeaway',
            ].map((title, i) => (
              <div key={title}>
                <b>{title}</b>
                <p>{lesson.under[i]}</p>
              </div>
            ))}
          </details>
          {lesson.offRails && (
            <details className="hood">
              <summary>
                <FlaskConical size={16} />
                Take it off-rails
                <ChevronDown size={16} />
              </summary>
              <p>{lesson.offRails}</p>
            </details>
          )}
          {lesson.project && (
            <div className="kit">
              <a className="btn" download href={'/kits/' + lesson.project.slug + '.zip'}>
                <Download />
                Download local Docker kit
              </a>
              <p>
                The ZIP includes the full {lesson.project.name} app and setup guide. You can also save the
                individual files.
              </p>
              <div>
                <a download href={'/kits/' + lesson.project.slug + '/docker-compose.yml'}>
                  docker-compose.yml
                </a>
                <a download href={'/kits/' + lesson.project.slug + '/README.md'}>
                  README.md
                </a>
              </div>
            </div>
          )}
        </aside>
        <div className="work" ref={play}>
          <div className="work-tools tabs">
            <button className={!workspace ? 'active' : ''} onClick={() => open(false)}>
              <ScanLine />
              X-Ray
            </button>
            <button disabled={!unlocked} className={workspace ? 'active' : ''} onClick={() => open(true)}>
              <CodeXml />
              Studio
            </button>
            <div className="bar-spacer" />
            <button onClick={() => setModal('hints')} aria-label="Hints">
              <Lightbulb />
              <span>Hints</span>
            </button>
            <button
              className="btn primary run"
              title="Ctrl / ⌘ Enter"
              onClick={verify}
              disabled={busy || !unlocked}
            >
              <Play size={14} fill="currentColor" />
              {busy ? 'Running…' : 'Run tests'}
            </button>
            <button
              className="icon-btn fullscreen"
              onClick={() => expand(!zoom)}
              title={zoom ? 'Show mission' : 'Expand workspace'}
            >
              <Expand />
            </button>
          </div>
          {!workspace || !unlocked ? (
            <section className="model-panel pane">
              <div className="prompt">
                <span className="eyebrow">Experiment</span>
                <p>{lesson.experiment}</p>
              </div>
              <Visualizer {...visualProps} key={modelKey} />
              <button
                className="btn primary"
                disabled={!state.played}
                onClick={() => {
                  if (unlocked) open(true)
                  else {
                    expand(false)
                    requestAnimationFrame(() => predict.current?.scrollIntoView({ block: 'center' }))
                  }
                }}
              >
                {unlocked ? 'Back to studio' : 'Make a prediction'}
                <ArrowRight />
              </button>
            </section>
          ) : (
            <Split id="coding" initial={56} min={30} max={72}>
              <section className="pane editor-pane">
                <div className="subbar">
                  <FileCode2 size={15} />
                  {lesson.file}
                  <span className="bar-spacer" />
                  <button
                    className="icon-btn"
                    aria-label="Reset code"
                    title="Reset code"
                    onClick={() => setModal('reset')}
                  >
                    <RotateCcw size={15} />
                  </button>
                </div>
                <Editor dark={dark} value={code} file={lesson.file} onChange={(s) => edit(s)} />
                <div className="editor-foot">
                  <span>
                    {storageWarning
                      ? 'In memory only'
                      : git
                        ? 'One simulated command per line'
                        : 'Saved locally'}
                  </span>
                  <span>
                    {code.split('\n').length} {code.includes('\n') ? 'lines' : 'line'}
                  </span>
                </div>
              </section>
              <Output
                lesson={lesson}
                code={code}
                commands={commands}
                busy={busy}
                report={report}
                showTests={showTests}
                setShowTests={setShowTests}
                next={next}
              />
            </Split>
          )}
        </div>
      </Split>
      <div ref={tests} />
      {modal === 'hints' && (
        <Hints lesson={lesson} level={hint} set={(n) => record({ hint: n })} close={close} />
      )}
      {modal === 'reset' && (
        <Modal title="Reset this draft?" onClose={close}>
          <div className="profile">
            <p>
              This restores the starter and clears this day’s terminal history. Bookmarks, hints and
              completed checks stay in your progress.
            </p>
            <div className="row">
              <button className="btn" onClick={close}>
                Keep editing
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  edit(lesson.starter)
                  record({ commands: lesson.git?.starter })
                  resetModel((n) => n + 1)
                  close()
                }}
              >
                Restore starter
              </button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  )
}

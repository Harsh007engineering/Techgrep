import { useRef, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  RefreshCw,
  ArrowRight,
  CheckCircle2,
  XCircle,
  CircleDashed,
  Send,
  LoaderCircle,
} from 'lucide-react'
import { RunnerRegistry, run, passed } from './runtime/adapter'
import { type Lesson, type Report, type HttpInput } from './types'

function Request({
  initial,
  onSend,
  loading,
}: {
  initial: HttpInput
  loading: boolean
  onSend: (r: HttpInput) => void
}) {
  const [method, setMethod] = useState(initial.method)
  const [path, setPath] = useState(initial.path)
  const [body, setBody] = useState(JSON.stringify(initial.body) || '')
  const [headers, setHeaders] = useState(JSON.stringify(initial.headers || {}))
  const [error, setError] = useState('')
  return (
    <form
      className="client"
      onSubmit={(e) => {
        e.preventDefault()
        try {
          const data = body.trim() ? JSON.parse(body) : undefined
          const meta = JSON.parse(headers || '{}')
          if (!meta || typeof meta !== 'object' || Array.isArray(meta)) throw Error()
          setError('')
          onSend({ method, path, body: data, headers: meta })
        } catch {
          setError('Use valid JSON in the headers and body.')
        }
      }}
    >
      <div className="request-line">
        <select aria-label="Method" value={method} onChange={(e) => setMethod(e.target.value)}>
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD'].map((m) => (
            <option key={m}>{m}</option>
          ))}
        </select>
        <input aria-label="Request path" required value={path} onChange={(e) => setPath(e.target.value)} />
        <button className="icon-btn" aria-label="Send request" title="Send request" disabled={loading}>
          <Send size={16} />
        </button>
      </div>
      <details>
        <summary>Headers & body</summary>
        <label>
          Headers
          <input value={headers} onChange={(e) => setHeaders(e.target.value)} />
        </label>
        <label>
          JSON body
          <textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} />
        </label>
      </details>
      <small>In-memory session · edits and refresh reset data.</small>
      {error && <p className="failure">{error}</p>}
    </form>
  )
}
export function Output({
  lesson,
  code,
  report,
  busy,
  showTests,
  setShowTests,
  next,
  commands,
}: {
  lesson: Lesson
  code: string
  report?: Report
  busy: boolean
  showTests: boolean
  setShowTests: (s: boolean) => void
  next: string
  commands?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [logs, write] = useState<string[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [version, refresh] = useState(0)
  const [req, request] = useState(lesson.request)
  const session = useRef<((r: HttpInput) => void) | undefined>(undefined)
  const timeout = useRef<number | undefined>(undefined)
  function send(data: HttpInput) {
    if (!session.current) {
      request(data)
      return
    }
    setError('')
    setLoading(true)
    write([])
    timeout.current = window.setTimeout(() => {
      setError('Response timed out. Refresh to restart the session.')
      setLoading(false)
      session.current = undefined
    }, 6500)
    session.current(data)
  }
  const kind = RunnerRegistry[lesson.runner].preview
  const title = { page: 'Preview', console: 'Console', http: 'API client', graph: 'Repository' }[kind]
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    const node = ref.current!
    if (req) setLoading(true)
    const timer = setTimeout(
      async () => {
        setLoading(true)
        setError('')
        write([])
        const result = await run({
          lesson,
          code,
          gitCode: commands,
          mode: 'preview',
          request: req,
          container: node,
          signal,
          onClient: (send) => {
            if (!signal.aborted) session.current = send
          },
          onResponse: (err) => {
            clearTimeout(timeout.current)
            if (!signal.aborted) {
              setLoading(false)
              setError(err || '')
            }
          },
          onLog: (line) => {
            if (!signal.aborted) write((l) => [...l, line])
          },
        })
        if (!signal.aborted) {
          setLoading(false)
          setError(result.error || '')
        }
      },
      kind === 'http' ? 500 : 270,
    )
    return () => {
      clearTimeout(timer)
      clearTimeout(timeout.current)
      session.current = undefined
      controller.abort()
    }
  }, [code, lesson, version, req, commands, kind])
  const good = report && passed(report, { lesson })
  const checks = [...lesson.checks, ...(lesson.git?.checks || [])]
  return (
    <section className="output pane">
      <div className="subbar tabs">
        <button className={!showTests ? 'active' : ''} onClick={() => setShowTests(false)}>
          {title}
        </button>
        <button className={showTests ? 'active' : ''} onClick={() => setShowTests(true)}>
          Tests {report ? report.results.filter((r) => r.pass).length + '/' : ''}
          {checks.length}
        </button>
        {!showTests && (
          <button className="icon-btn" aria-label="Rerun preview" onClick={() => refresh((v) => v + 1)}>
            <RefreshCw size={15} />
          </button>
        )}
      </div>
      <div className="preview" hidden={showTests}>
        {req && <Request initial={lesson.request!} onSend={send} loading={loading} />}
        {loading && (
          <span className="runtime-status">
            <LoaderCircle size={14} />
            Running {RunnerRegistry[lesson.runner].label}…
          </span>
        )}
        <div className={kind === 'page' ? 'frame-area' : 'frame-holder'} ref={ref} />
        {error && <pre className="console failure">{error}</pre>}
        {(logs.length > 0 || (kind !== 'page' && !loading && !error)) && (
          <div className={'console ' + (kind === 'page' ? 'compact' : '')}>
            {logs.length
              ? logs.map((l, i) => <pre key={i}>{l}</pre>)
              : 'Ready. Add console.log() to inspect a value.'}
          </div>
        )}
      </div>
      {showTests && (
        <div className="test-body" aria-live="polite">
          {lesson.project && (
            <div className="pr-verdict">
              {lesson.project.name} · {lesson.project.pr <= 6 ? 'PR ' + lesson.project.pr : 'Release'}
              {report && !busy ? (good ? ' · Approved' : ' · Changes requested') : ' · Review checks'}
            </div>
          )}
          <div className={'test-title ' + (good ? 'success' : '')}>
            {busy
              ? 'Checking behavior…'
              : good
                ? 'All checks passed'
                : report
                  ? 'Try another change'
                  : 'Acceptance checks'}
          </div>
          {report?.error && <pre className="failure">{report.error}</pre>}
          {checks.map(({ name, width }) => {
            const r = report?.results.find((row) => row.name === name)
            return (
              <div className={'assertion ' + (r ? (r.pass ? 'success' : 'failure') : '')} key={name}>
                {r ? r.pass ? <CheckCircle2 /> : <XCircle /> : <CircleDashed />}
                <div>
                  {name}
                  {width && <small> at {width}px</small>}
                  {r?.detail && <pre>{r.detail}</pre>}
                </div>
              </div>
            )
          })}
          {report?.logs.length ? (
            <details>
              <summary>Test console</summary>
              <pre>{report.logs.join('\n')}</pre>
            </details>
          ) : null}
          {good && (
            <Link className="btn primary" to={next}>
              {next.includes('day-') ? 'Next lesson' : 'View progress'} <ArrowRight />
            </Link>
          )}
        </div>
      )}
    </section>
  )
}

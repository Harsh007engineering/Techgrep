import { useEffect, useState, useRef, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import './app.css'

const readOnly = new URLSearchParams(location.search).get('view') === 'public'
async function request(path, method = 'GET', body) {
  const res = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (res.status === 204) return
  const data = await res.json()
  if (!res.ok) throw Error(data.error)
  return data
}
function Chart({ row }) {
  const peak = Math.max(1, ...row.recent.map((s) => s.ms || 0))
  return (
    <>
      <svg
        className="mt-3 block w-full"
        role="img"
        aria-label={row.name + ' · recent latency and health'}
        viewBox="0 0 400 84"
      >
        {Array.from({ length: 20 }, (_, i) => (
          <rect key={i} x={i * 20} width="15" height="80" rx="4" fill="#f1f4f9" />
        ))}
        {row.recent.map((item, i) => {
          const h = Math.max(5, ((item.ms ?? peak) / peak) * 80)
          return (
            <rect
              key={item.seq}
              x={i * 20}
              y={80 - h}
              width="15"
              height={h}
              rx="4"
              fill={item.ok ? '#00856a' : '#c33e30'}
            >
              <title>
                {'#' +
                  item.seq +
                  ' · ' +
                  (item.ok ? 'Pass' : 'Fail') +
                  ' · ' +
                  (item.ms === null ? 'Timeout' : item.ms + ' ms')}
              </title>
            </rect>
          )
        })}
      </svg>
      <p className="caption flex justify-between gap-2">
        <span>
          {row.checks} {row.checks === 1 ? 'check' : 'checks'}
        </span>
        <span>p95 {row.p95 === null ? '—' : row.p95 + ' ms'}</span>
      </p>
    </>
  )
}
function Monitor({ row, reload, warn }) {
  const [confirm, ask] = useState(false)
  const [saving, busy] = useState(false)
  const root = '/api/monitors/' + row.id
  async function send(path, method, data) {
    if (saving) return
    warn('')
    busy(true)
    try {
      await request(root + path, method, data)
      await reload()
      ask(false)
    } catch (e) {
      warn(e.message)
    } finally {
      busy(false)
    }
  }
  return (
    <article className="panel" data-checks={row.checks}>
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 className="[overflow-wrap:anywhere]">{row.name}</h2>
        <span
          role="status"
          className={
            'rounded-full px-2 py-1 text-xs font-semibold ' +
            (!row.enabled
              ? 'bg-slate-100 text-slate-600'
              : row.status === 'Incident'
                ? 'bg-red-100 text-red-800'
                : 'bg-emerald-100 text-emerald-800')
          }
        >
          {!row.enabled ? 'Paused' : row.checks ? row.status : 'Awaiting checks'}
        </span>
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
        {row.uptime === null ? '—' : row.uptime.toFixed(1) + '%'}{' '}
        <span className="caption font-normal">uptime</span>
      </p>
      <Chart row={row} />
      {!readOnly && (
        <div className="mt-4 grid grid-cols-2 gap-2 border-t sm:flex sm:flex-wrap border-rule pt-4">
          <button
            className="secondary"
            disabled={!row.enabled || saving}
            onClick={() => send('/check', 'POST', { ok: false })}
          >
            Fail check
          </button>
          <button
            className="secondary"
            disabled={!row.enabled || saving}
            onClick={() => send('/check', 'POST', { ok: true })}
          >
            Pass check
          </button>
          <button
            className="secondary"
            disabled={saving}
            onClick={() => send('', 'PATCH', { enabled: !row.enabled })}
          >
            {row.enabled ? 'Pause' : 'Resume'}
          </button>
          <button
            className="px-1 text-sm font-medium text-red-700"
            disabled={saving}
            onClick={() => (confirm ? send('', 'DELETE') : ask(true))}
          >
            {confirm ? 'Confirm removal' : 'Remove'}
          </button>
          {confirm && (
            <button className="text-sm" onClick={() => ask(false)}>
              Cancel
            </button>
          )}
        </div>
      )}
    </article>
  )
}

function App() {
  const [rows, set] = useState([])
  const [error, warn] = useState('')
  const [connected, online] = useState(false)
  const [name, edit] = useState('')
  const [target, pick] = useState('api')
  const [busy, saving] = useState(false)
  const ticket = useRef(0)
  const reload = useCallback(async () => {
    const id = ++ticket.current
    try {
      const report = await request('/api/status')
      if (id === ticket.current) set(report)
    } catch (e) {
      warn(e.message)
    }
  }, [])
  useEffect(() => {
    reload()
    const source = new EventSource('/api/events')
    source.onopen = () => {
      online(true)
      reload()
    }
    source.onerror = () => online(false)
    source.onmessage = reload
    return () => source.close()
  }, [reload])
  async function create(e) {
    e.preventDefault()
    saving(true)
    try {
      await request('/api/monitors', 'POST', { name, target, interval: 60 })
      await reload()
      edit('')
      warn('')
    } catch (e) {
      warn(e.message)
    } finally {
      saving(false)
    }
  }
  const history = rows
    .flatMap((row) => row.history.map((event) => ({ ...event, name: row.name })))
    .sort((a, b) => b.at - a.at)
  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <nav className="mb-9 flex flex-wrap items-center gap-3 border-b border-rule pb-5">
        <b className="mr-auto flex items-center gap-2 text-lg tracking-tight">
          <img width="28" src="/mark.svg" alt="" />
          BeaconWatch
        </b>
        <span className="caption">{connected ? '● Live' : 'Connecting…'}</span>
        {!readOnly && (
          <a className="secondary" href="?view=public">
            Public status
          </a>
        )}
      </nav>
      <p className="kicker">Status · Last 96 checks per service</p>
      <h1 className="my-2">{readOnly ? 'Service status' : 'Monitor console'}</h1>
      <p className="caption mb-5">
        Recent bars show latency relative to each service’s peak. Red indicates a failed check.
      </p>
      {!readOnly && (
        <form onSubmit={create} className="panel mb-5 flex flex-wrap items-end gap-3">
          <label className="min-w-0 basis-full sm:flex-1">
            Monitor name
            <input
              value={name}
              onChange={(e) => edit(e.target.value)}
              maxLength={64}
              placeholder="Docs EU"
              required
            />
          </label>
          <label>
            Target
            <select value={target} onChange={(e) => pick(e.target.value)}>
              {['api', 'search', 'docs'].map((key) => (
                <option key={key}>{key}</option>
              ))}
            </select>
          </label>
          <button className="primary" disabled={!name.trim() || busy}>
            Add monitor
          </button>
        </form>
      )}
      {error && (
        <p className="mb-3 text-red-700" role="alert">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((row) => (
          <Monitor key={row.id} row={row} warn={warn} reload={reload} />
        ))}
      </div>
      {!rows.length && <p className="caption">No monitors yet.</p>}
      <section className="panel mt-5">
        <h2>Incident history</h2>
        {!history.length && <p className="caption mt-2">No incidents recorded.</p>}
        <ol>
          {history.map((item) => (
            <li
              key={item.id}
              className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 text-sm"
            >
              <b>
                {item.name} · Incident {item.action}
              </b>
              <time className="caption" dateTime={new Date(item.at).toISOString()}>
                {new Date(item.at).toLocaleString()}
              </time>
            </li>
          ))}
        </ol>
      </section>
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)

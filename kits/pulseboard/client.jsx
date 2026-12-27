import { useState, useRef, useEffect, useCallback } from 'react'
import { createRoot } from 'react-dom/client'
import './app.css'

const lanes = { open: 'Open', active: 'In progress', done: 'Done' }
const colors = { open: 'bg-slate-400', active: 'bg-blue-600', done: 'bg-emerald-600' }
async function request(path, method = 'GET', body) {
  const res = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw Error(data.error)
  return data
}

function Board({ edge }) {
  const base = '/api/' + edge.user + '/spaces/' + edge.space
  const editable = edge.role !== 'reader'
  const [rows, show] = useState([])
  const [title, edit] = useState('')
  const [moves, pending] = useState({})
  const [error, warn] = useState('')
  const [busy, mark] = useState(false)
  const [live, connect] = useState(true)
  const [connected, online] = useState(false)
  const [pages, limit] = useState(1)
  const [more, setMore] = useState(false)
  const latest = useRef(0)
  const load = useCallback(async () => {
    const token = ++latest.current
    try {
      const records = []
      let cursor = ''
      for (let page = 0; page < pages; page++) {
        const { items, next } = await request(base + '/issues?limit=9&after=' + cursor)
        records.push(...items)
        cursor = next
        if (!cursor) break
      }
      if (token !== latest.current) return
      show(records)
      setMore(!!cursor)
    } catch (err) {
      if (token === latest.current) warn(err.message)
    }
  }, [base, pages])
  useEffect(() => {
    load()
    return () => {
      latest.current++
    }
  }, [load])
  useEffect(() => {
    if (!live) {
      online(false)
      return
    }
    const feed = new EventSource(base + '/events')
    feed.onopen = () => {
      online(true)
      load()
    }
    feed.onerror = () => online(false)
    feed.onmessage = load
    return () => feed.close()
  }, [live, load, base])
  async function add(event) {
    event.preventDefault()
    if (busy || !title.trim()) return
    mark(true)
    warn('')
    try {
      await request(base + '/issues', 'POST', { title })
      edit('')
      await load()
    } catch (err) {
      warn(err.message)
    } finally {
      mark(false)
    }
  }
  async function move(id, lane) {
    const row = rows.find((r) => r._id === id)
    if (!editable || moves[id] || !row || row.lane === lane) return
    pending((prev) => ({ ...prev, [id]: lane }))
    warn('')
    try {
      const saved = await request(base + '/issues/' + id, 'PATCH', { lane, version: row.version })
      show((prev) => prev.map((r) => (r._id === id && r.version <= saved.version ? saved : r)))
    } catch (err) {
      warn(err.message)
      await load()
    } finally {
      pending((prev) => {
        const next = { ...prev }
        delete next[id]
        return next
      })
    }
  }
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="kicker">Sprint 07 · {edge.role}</p>
          <h1>{edge.name}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="caption" role="status">
            {connected ? '● Live' : live ? 'Connecting…' : 'Sync paused'}
          </span>
          <button className="secondary" onClick={() => connect(!live)}>
            {live ? 'Pause live sync' : 'Resume live sync'}
          </button>
        </div>
      </div>
      {editable ? (
        <form className="mb-5 flex gap-2" onSubmit={add}>
          <input
            aria-label="Issue title"
            className="flex-1"
            value={title}
            onChange={(e) => edit(e.target.value)}
            maxLength={100}
            required
            placeholder="What needs doing?"
          />
          <button className="primary" disabled={busy || !title.trim()}>
            Add issue
          </button>
        </form>
      ) : (
        <p className="caption mb-5">You can read this workspace. Switch demo member to edit.</p>
      )}
      {error && (
        <p role="alert" className="mb-3 rounded-lg bg-amber-100 p-3 text-sm text-amber-900">
          {error}
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        {Object.entries(lanes).map(([id, name]) => {
          const cards = rows.filter((row) => (moves[row._id] || row.lane) === id)
          return (
            <section
              data-lane={id}
              key={id}
              className="min-h-44 rounded-2xl bg-slate-200/65 p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                move(e.dataTransfer.getData('text/plain'), id)
              }}
            >
              <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold">
                <span className={'size-2 rounded-full ' + colors[id]} />
                {name}
                <span className="ml-auto rounded-full bg-white px-2 font-mono text-xs">{cards.length}</span>
              </h2>
              {cards.map((r) => (
                <article
                  key={r._id}
                  data-id={r._id}
                  draggable={editable && !moves[r._id]}
                  className="panel mb-2 p-4 last:mb-0 aria-busy:opacity-70"
                  aria-busy={!!moves[r._id]}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', r._id)}
                >
                  <p className="mb-2 font-mono text-xs text-slate-500">
                    PB-
                    {r._id.startsWith('seed-')
                      ? String(Number(r._id.slice(5)) + 1).padStart(3, '0')
                      : r._id.slice(-5).toUpperCase()}{' '}
                    · v{r.version}
                  </p>
                  <h3 className="font-semibold [overflow-wrap:anywhere]">{r.title}</h3>
                  {editable && (
                    <select
                      aria-label={'Move ' + r.title}
                      value={id}
                      className="mt-4 max-w-full bg-slate-50 py-1 text-xs"
                      disabled={!!moves[r._id]}
                      onChange={(e) => move(r._id, e.target.value)}
                    >
                      {Object.entries(lanes).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}
                </article>
              ))}
              {!cards.length && (
                <p className="rounded-xl border border-dashed border-slate-300 px-2 py-5 text-center text-sm text-slate-500">
                  No issues
                </p>
              )}
            </section>
          )
        })}
      </div>
      {more && (
        <button className="secondary mt-4" onClick={() => limit((n) => n + 1)}>
          Load older issues
        </button>
      )}
    </>
  )
}

function App() {
  const [user, choose] = useState('ada')
  const [space, switchTo] = useState('sky')
  const [spaces, set] = useState([])
  const [error, warn] = useState('')
  useEffect(() => {
    let current = true
    request('/api/' + user + '/spaces')
      .then((data) => {
        if (current) {
          set(data)
          warn('')
        }
      })
      .catch((err) => {
        if (current) warn(err.message)
      })
    return () => {
      current = false
    }
  }, [user])
  const available = spaces.filter((e) => e.user === user)
  const edge = available.find((e) => e.space === space) || available[0]
  return (
    <main className="mx-auto max-w-6xl px-5 py-7">
      <nav className="mb-10 flex flex-wrap items-center gap-4 border-b border-rule pb-5">
        <b className="mr-auto flex basis-full items-center gap-2 text-lg tracking-tight sm:basis-auto">
          <img src="/mark.svg" width="28" alt="" />
          PulseBoard
        </b>
        <label>
          Demo member
          <select value={user} onChange={(e) => choose(e.target.value)}>
            <option value="ada">Ada</option>
            <option value="lee">Lee</option>
            <option value="kim">Kim</option>
          </select>
        </label>
        <label>
          Workspace
          <select value={edge?.space || ''} onChange={(e) => switchTo(e.target.value)}>
            {available.map((e) => (
              <option key={e.space} value={e.space}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
      </nav>
      {error ? (
        <p role="alert">{error}</p>
      ) : edge ? (
        <Board key={edge.user + edge.space} edge={edge} />
      ) : (
        <p>Loading workspaces…</p>
      )}
    </main>
  )
}
createRoot(document.getElementById('root')).render(<App />)

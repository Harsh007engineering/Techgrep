import { useEffect, useState } from 'react'
import { ArrowRight, Play, SkipForward, RotateCcw } from 'lucide-react'
import type { VisualProps } from '.'

type Hop = { name: string; note: string; status?: number; payload?: unknown }
type Mode = {
  method: string
  path: string
  body: string
  auth: string
  origin: string
  stop: boolean
  failure: boolean
  credentials: boolean
}
function trace(input: Mode) {
  const { method, path, body, auth, origin, stop, failure, credentials } = input
  const preflight = method === 'OPTIONS'
  const steps: Hop[] = [{ name: 'Client', note: method + ' ' + path + ' · Origin ' + origin }]
  const add = (name: string, note: string, status?: number, payload?: unknown) => {
    steps.push({ name, note, status, payload })
    return steps
  }
  if (origin !== 'https://studio.local')
    return add('cors', 'Origin missing from allowlist. The server rejects this origin.', 403, {
      error: 'Origin denied',
    })
  add('cors', 'Access-Control-Allow-Origin: ' + origin + ' · Access-Control-Allow-Credentials: true')
  if (preflight)
    return add(
      'Preflight',
      'OPTIONS exits before authentication. Allowed methods are GET and POST.',
      204,
      null,
    )
  if (stop)
    return add(
      'json',
      'The parser returned without calling next() or sending a response. The request is stalled.',
      0,
    )
  let data
  try {
    data = body.trim() ? JSON.parse(body) : {}
  } catch {
    return (
      add('json', 'Malformed JSON takes the error path.') &&
      add('errorHandler', 'Invalid request body.', 400, { error: 'Invalid JSON' })
    )
  }
  add('json', 'The parsed request is available on req.body.')
  if (auth === 'guest' || (auth === 'cookie' && !credentials))
    return add('auth', 'No usable credential reached the server.', 401, { error: 'Sign in' })
  if (auth === 'expired')
    return add('auth', 'The access token has expired. Refresh or sign in again.', 401, { error: 'Expired' })
  add(
    'auth',
    auth === 'cookie'
      ? 'The browser included the secure session cookie.'
      : 'Verified a ' + auth + ' identity.',
  )
  if (method === 'POST' && auth === 'reader')
    return add('authorize', 'Reader cannot create entries.', 403, { error: 'Forbidden' })
  if (path !== '/notes') return add('router', 'No matching route.', 404, { error: 'Route not found' })
  if (method === 'POST' && !(typeof data?.title === 'string' && data.title.trim()))
    return add('validate', 'The title field must be a nonempty string.', 422, { error: 'Title required' })
  add('validate', 'Request satisfies the route contract.')
  if (failure) {
    add('controller', 'The async handler rejected. Express 5 forwards the error.')
    return add('errorHandler', 'Return a safe envelope and record internal details separately.', 500, {
      error: 'Unexpected failure',
    })
  }
  return add(
    'controller',
    method === 'POST' ? 'Created a note.' : 'Returned the matching collection.',
    method === 'POST' ? 201 : 200,
    method === 'POST' ? { id: 2, title: data.title } : [{ id: 1, title: 'Read logs' }],
  )
}
const access = ['editor', 'reader', 'guest', 'expired', 'cookie']
export default function Tracer({ preset, onPlay }: VisualProps) {
  const [input, save] = useState<Mode>({
    method: String(preset.method || 'POST'),
    path: '/notes',
    body: '{"title":"Ship release"}',
    auth: String(preset.auth || 'editor'),
    origin: 'https://studio.local',
    stop: !!preset.stop,
    failure: !!preset.failure,
    credentials: true,
  })
  const [i, seek] = useState(0)
  const [playing, play] = useState(false)
  const [view, handshake] = useState(Boolean(preset.handshake))
  const chain = trace(input)
  const hop = chain[i] || chain[0]
  function patch(changes: Partial<Mode>) {
    save({ ...input, ...changes })
    seek(0)
    play(false)
    onPlay()
  }
  useEffect(() => {
    if (!playing) return
    if (i >= chain.length - 1) {
      play(false)
      return
    }
    const t = setTimeout(() => seek((n) => n + 1), 420)
    return () => clearTimeout(t)
  }, [i, playing, chain.length])
  return (
    <div className="xray-body http-lab">
      <div className="x-controls">
        <label>
          Method
          <select
            value={input.method}
            aria-label="Trace method"
            onChange={(e) => patch({ method: e.target.value })}
          >
            {['GET', 'POST', 'OPTIONS'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <input
          aria-label="Trace URL"
          value={input.path}
          onChange={(e) => patch({ path: e.target.value })}
        />
        <button
          className="go"
          onClick={() => {
            seek(0)
            play(true)
            onPlay()
          }}
        >
          <Play />
          Send
        </button>
        <button
          onClick={() => {
            play(false)
            seek(Math.min(i + 1, chain.length - 1))
            onPlay()
          }}
        >
          <SkipForward />
          Step
        </button>
        <button aria-label="Restart trace" onClick={() => patch({})}>
          <RotateCcw />
        </button>
      </div>
      <div className="x-controls">
        <label>
          Body
          <input
            aria-label="Trace body"
            value={input.body}
            onChange={(e) => patch({ body: e.target.value })}
          />
        </label>
        <label>
          Identity
          <select
            aria-label="Identity"
            value={input.auth}
            onChange={(e) => patch({ auth: e.target.value })}
          >
            {access.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          <input type="checkbox" checked={input.stop} onChange={(e) => patch({ stop: e.target.checked })} />
          Forget next()
        </label>
        <label>
          <input
            type="checkbox"
            checked={input.failure}
            onChange={(e) => patch({ failure: e.target.checked })}
          />
          Reject promise
        </label>
      </div>
      <div className="trace-line">
        {['Client', 'cors', 'json', 'auth', 'validate', 'controller', 'errorHandler'].map((name, j) => {
          const at = chain.findIndex((s) => s.name === name)
          return (
            <div key={name}>
              {j > 0 && <ArrowRight size={13} />}
              <span className={hop.name === name ? 'here' : at !== -1 && at < i ? 'through' : ''}>
                {name}
              </span>
            </div>
          )
        })}
      </div>
      <div className="response">
        <div className="x-sub">
          <b>{hop.name}</b>
          <output className={hop.status === 0 || (hop.status || 0) >= 400 ? 'failure' : 'success'}>
            {hop.status === 0 ? 'Stalled' : hop.status || 'In flight'}
          </output>
        </div>
        <p>{hop.note}</p>
        {hop.payload != null && <pre>{JSON.stringify(hop.payload, null, 2)}</pre>}
      </div>
      <details open={view} className="x-help" onToggle={(e) => handshake(e.currentTarget.open)}>
        <summary>Auth & CORS handshake</summary>
        <div className="x-controls">
          <label>
            Origin
            <select
              aria-label="Origin"
              value={input.origin}
              onChange={(e) => patch({ origin: e.target.value })}
            >
              <option>https://studio.local</option>
              <option>https://other.local</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={input.credentials}
              onChange={(e) => patch({ credentials: e.target.checked })}
            />
            Include cookies
          </label>
          <button
            onClick={() => {
              patch({ method: 'OPTIONS' })
              play(true)
            }}
          >
            Preflight
          </button>
        </div>
        <div className="handshake">
          <span>Browser</span>
          <div>
            <code>OPTIONS →</code>
            <code>
              {input.origin.endsWith('studio.local') ? '← 204 · exact origin' : '← 403 · origin denied'}
            </code>
            {input.origin.endsWith('studio.local') && (
              <code>POST {input.credentials ? 'with cookies' : 'without cookies'} →</code>
            )}
          </div>
          <span>API</span>
        </div>
        <p>
          Preflight checks browser permission. Switch to POST with a cookie identity to test the separate
          session and role checks.
        </p>
      </details>
    </div>
  )
}

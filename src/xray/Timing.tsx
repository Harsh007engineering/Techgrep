import { useState } from 'react'
import type { VisualProps } from '.'

type Play = Pick<VisualProps, 'onPlay'>

function Burst({ start, onPlay }: Play & { start: string }) {
  const [gap, adjust] = useState(16)
  const [strategy, select] = useState(start)
  const times = [0, 4, 8, 16, 27, 32, 60, 68]
  let ready = -Infinity
  const leading = times.filter((t) => {
    if (t < ready) return false
    ready = t + gap
    return true
  })
  // The next event at the exact deadline arrives after the expired timer.
  const trailing = times.filter((t, i) => !times[i + 1] || times[i + 1] - t >= gap).map((t) => t + gap)
  const rows: [string, number[]][] = [
    ['Input', times],
    ['Output', strategy === 'debounce' ? trailing : leading],
  ]
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          Policy
          <select
            aria-label="Policy"
            value={strategy}
            onChange={(e) => {
              select(e.target.value)
              onPlay()
            }}
          >
            <option value="debounce">Trailing debounce</option>
            <option value="throttle">Leading throttle</option>
          </select>
        </label>
        <label>
          Wait
          <input
            type="range"
            min="2"
            max="32"
            step="2"
            aria-label="Wait interval"
            value={gap}
            onChange={(e) => {
              adjust(+e.target.value)
              onPlay()
            }}
          />
          {gap} ms
        </label>
      </div>
      {rows.map(([label, points]) => (
        <div className="timing-line" key={label}>
          <b>{label}</b>
          <div aria-hidden="true">
            {points.map((p) => (
              <i key={p} style={{ left: p + '%' }} />
            ))}
          </div>
          <code>{points.join(', ')} ms</code>
        </div>
      ))}
      <output>
        {strategy === 'debounce'
          ? 'Each new input replaces the pending timer.'
          : 'Each output starts a new waiting period.'}
      </output>
    </div>
  )
}
function Responses({ onPlay }: Play) {
  const [later, set] = useState(50)
  const [guard, protect] = useState(false)
  const ordered = later > 20 ? ['new', 'old'] : ['old', 'new']
  const accepted = guard ? ['new'] : ordered
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          First request
          <input
            type="range"
            min="5"
            max="95"
            step="5"
            aria-label="First request duration"
            value={later}
            onChange={(e) => {
              set(+e.target.value)
              onPlay()
            }}
          />
          {later} ms
        </label>
        <label>
          <input
            type="checkbox"
            checked={guard}
            onChange={(e) => {
              protect(e.target.checked)
              onPlay()
            }}
          />
          Only accept the latest request
        </label>
      </div>
      {(
        [
          ['old', later],
          ['new', 20],
        ] as const
      ).map(([name, ms]) => (
        <div className="timing-line" key={name}>
          <b>{name}</b>
          <div aria-hidden="true">
            <span style={{ width: ms + '%', opacity: name === 'old' && guard ? 0.35 : 1 }} />
          </div>
          <code>{ms} ms</code>
        </div>
      ))}
      <output>
        Finishes · {ordered.join(' → ')} &nbsp; Display · {accepted.join(' → ')}
      </output>
      <span className="x-note">
        Both start in the same turn. The first registration wins a tie in this simulation.
      </span>
    </div>
  )
}
function Pressure({ onPlay }: Play) {
  const [respect, toggle] = useState(false)
  const [queue, push] = useState<number[]>([])
  const [finished, release] = useState(0)
  const full = queue.length >= 3
  const [backpressured, wait] = useState(false)
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <button
          disabled={(respect && backpressured) || queue.length >= 12}
          onClick={() => {
            onPlay()
            if (queue.length >= 2) wait(true)
            push([...queue, finished + queue.length + 1])
          }}
        >
          Write chunk
        </button>
        <button
          disabled={!queue.length}
          onClick={() => {
            onPlay()
            if (queue.length === 1) wait(false)
            push(queue.slice(1))
            release(finished + 1)
          }}
        >
          Consume one
        </button>
        <label>
          <input
            type="checkbox"
            checked={respect}
            onChange={(e) => {
              toggle(e.target.checked)
              onPlay()
            }}
          />
          Wait for drain
        </label>
      </div>
      <div className="buffer-strip" aria-label="Queued chunks">
        {Array.from({ length: Math.max(3, queue.length) }, (_, i) => (
          <b className={queue[i] ? (i >= 3 ? 'extra' : 'filled') : ''} key={i}>
            {queue[i] || '·'}
          </b>
        ))}
      </div>
      <output>
        {queue.length} buffered · {finished} delivered ·{' '}
        {backpressured
          ? full
            ? 'write() returned false'
            : 'waiting for drain'
          : !queue.length && finished
            ? 'drain · ready'
            : 'room below highWaterMark'}
      </output>
      <span className="x-note">
        The threshold is three objects. A false return still means the chunk was accepted. Pause until the
        queue empties and the drain event fires.
      </span>
    </div>
  )
}
function Decode({ onPlay }: Play) {
  const [cut, move] = useState(3)
  const [streaming, enable] = useState(false)
  const text = 'A🌿B'
  const bytes = new TextEncoder().encode(text)
  const decoder = new TextDecoder()
  const parts = [bytes.slice(0, cut), bytes.slice(cut)]
  const decoded = parts.map((v, i) => decoder.decode(v, { stream: !i && streaming }))
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          Split after byte
          <input
            aria-label="Byte split"
            type="range"
            min="1"
            max={bytes.length - 1}
            value={cut}
            onChange={(e) => {
              move(+e.target.value)
              onPlay()
            }}
          />
          {cut}
        </label>
        <label>
          <input
            type="checkbox"
            checked={streaming}
            onChange={(e) => {
              enable(e.target.checked)
              onPlay()
            }}
          />
          Keep decoder state
        </label>
      </div>
      {parts.map((v, i) => (
        <div className="timing-line bytes" key={i}>
          <b>Chunk {i + 1}</b>
          <code>{Array.from(v, (b) => b.toString(16).padStart(2, '0')).join(' ')}</code>
          <code>{JSON.stringify(decoded[i])}</code>
        </div>
      ))}
      <output>Decoded · {decoded.join('')}</output>
      <span className="x-note">
        The leaf needs four bytes. A streaming TextDecoder waits for the remaining bytes before emitting a
        character.
      </span>
    </div>
  )
}
export function Timing({ preset, onPlay }: VisualProps) {
  switch (preset.clock) {
    case 'debounce':
    case 'throttle':
      return <Burst start={preset.clock} onPlay={onPlay} />
    case 'requests':
      return <Responses onPlay={onPlay} />
    case 'pressure':
      return <Pressure onPlay={onPlay} />
    case 'bytes':
      return <Decode onPlay={onPlay} />
    default:
      return null
  }
}

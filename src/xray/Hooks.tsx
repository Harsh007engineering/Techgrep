import {
  createContext,
  memo,
  useContext,
  useEffect,
  useOptimistic,
  useState,
  useSyncExternalStore,
  useTransition,
} from 'react'
import type { VisualProps } from '.'

type Play = Pick<VisualProps, 'onPlay'>

function Subscriptions({ onPlay }: Play) {
  const [room, choose] = useState('Design')
  const [clean, toggle] = useState(false)
  const [rooms, update] = useState<string[]>([])
  useEffect(() => {
    update((prev) => [...prev, room].slice(-20))
    if (clean) return () => update((prev) => prev.filter((name) => name !== room))
  }, [room, clean])
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          Room
          <select
            value={room}
            aria-label="Room"
            onChange={(e) => {
              choose(e.target.value)
              onPlay()
            }}
          >
            <option>Design</option>
            <option>Support</option>
            <option>Product</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={clean}
            onChange={(e) => {
              toggle(e.target.checked)
              update([])
              onPlay()
            }}
          />
          Restart with cleanup
        </label>
      </div>
      <output>Active subscriptions · {rooms.length}</output>
      <span className="x-note">{rooms.join(' · ')}</span>
      <span className="x-note">
        {clean
          ? 'Cleanup releases the previous room before the next effect subscribes.'
          : 'Each effect adds a room. With no cleanup, old subscriptions stay active. Showing the latest 20.'}
      </span>
    </div>
  )
}
function createFeed() {
  let count = 0
  const listeners = new Set<() => void>()
  return {
    get: () => count,
    notify() {
      count++
      for (const fn of listeners) fn()
    },
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => {
        listeners.delete(fn)
      }
    },
  }
}
function Feed({ onPlay }: Play) {
  const [feed] = useState(createFeed)
  const [watch, enabled] = useState(true)
  const [count, setCount] = useState(0)
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <button
          onClick={() => {
            onPlay()
            feed.notify()
            setCount(feed.get())
          }}
        >
          Publish update
        </button>
        <label>
          <input
            type="checkbox"
            checked={watch}
            onChange={(e) => {
              enabled(e.target.checked)
              onPlay()
            }}
          />
          Subscribe to changes
        </label>
      </div>
      <output>
        Store · {count} &nbsp; <Reader feed={feed} watch={watch} />
      </output>
      <span className="x-note">
        The memoized reader receives the same store object every time. Its subscription signals a new
        snapshot.
      </span>
    </div>
  )
}
const ignore = () => () => {}
const Reader = memo(function Reader({
  feed,
  watch,
}: {
  feed: ReturnType<typeof createFeed>
  watch: boolean
}) {
  const value = useSyncExternalStore(watch ? feed.subscribe : ignore, feed.get)
  return <>Reader · {value}</>
})
const Locale = createContext('English')
const Consumer = memo(function Consumer() {
  return <strong>{useContext(Locale)}</strong>
})
function Scope({ onPlay }: Play) {
  const [local, change] = useState('French')
  const [nested, setNested] = useState(true)
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          Preference
          <select
            aria-label="Preference"
            value={local}
            onChange={(e) => {
              change(e.target.value)
              onPlay()
            }}
          >
            <option>French</option>
            <option>Spanish</option>
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={nested}
            onChange={(e) => {
              setNested(e.target.checked)
              onPlay()
            }}
          />
          Nested provider
        </label>
      </div>
      <output>
        Outer · <Consumer /> &nbsp; Inner ·{' '}
        {nested ? (
          <Locale value={local}>
            <Consumer />
          </Locale>
        ) : (
          <Consumer />
        )}
      </output>
      <span className="x-note">
        Both readers use the same Context. The nearest provider supplies the inner value.
      </span>
    </div>
  )
}
function Optimistic({ onPlay, initial }: Play & { initial: boolean }) {
  const [value, commit] = useState(2)
  const [pending, start] = useTransition()
  const [optimistic, enqueue] = useOptimistic(value, (n: number, delta: number) => n + delta)
  const [show, display] = useState(initial)
  const [reject, fail] = useState(true)
  const [message, write] = useState('Send a change and watch the displayed count before the reply.')
  function send() {
    onPlay()
    start(async () => {
      if (show) enqueue(1)
      await new Promise((resolve) => setTimeout(resolve, 1600))
      start(() => {
        if (!reject) commit((v) => v + 1)
        write(
          reject
            ? show
              ? 'Rejected. React discarded the temporary increment.'
              : 'Rejected. The committed count is unchanged.'
            : 'Accepted. The new committed count is the display baseline.',
        )
      })
    })
  }
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <button disabled={pending} onClick={send}>
          Send +1
        </button>
        <label>
          <input
            type="checkbox"
            disabled={pending}
            checked={show}
            onChange={(e) => {
              display(e.target.checked)
              onPlay()
            }}
          />
          Optimistic display
        </label>
        <label>
          <input
            type="checkbox"
            disabled={pending}
            checked={reject}
            onChange={(e) => {
              fail(e.target.checked)
              onPlay()
            }}
          />
          Reject change
        </label>
      </div>
      <output>
        Committed · {value} &nbsp; Display · {optimistic}
      </output>
      <span className="x-note">{pending ? 'Pending · the server has yet to reply.' : message}</span>
    </div>
  )
}
export function Hooks({ onPlay, preset }: VisualProps) {
  switch (preset.inspect) {
    case 'effects':
      return <Subscriptions onPlay={onPlay} />
    case 'feed':
      return <Feed onPlay={onPlay} />
    case 'context':
      return <Scope onPlay={onPlay} />
    case 'pending':
    case 'optimistic':
      return <Optimistic onPlay={onPlay} initial={preset.inspect === 'optimistic'} />
    default:
      return null
  }
}

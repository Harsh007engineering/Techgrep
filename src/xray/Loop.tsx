import { useEffect, useState } from 'react'
import { Play, Pause, SkipForward, RotateCcw, StepBack } from 'lucide-react'
import { Timing } from './Timing'
import type { VisualProps } from '.'

type Task = { label: string; kind: 'log' | 'micro' | 'timer'; children?: Task[] }
const log = (label: string): Task => ({ label, kind: 'log' })
const micro = (...children: Task[]): Task => ({ kind: 'micro', label: children[0].label, children })
const timer = (...children: Task[]): Task => ({ kind: 'timer', label: children[0].label, children })
const cases: Record<string, { src: string; tasks: Task[]; why: string }> = {
  'Timer vs promise': {
    src: `log('open')
setTimeout(() => log('timer'), 0)
Promise.resolve().then(() => log('then'))
log('close')`,
    tasks: [log('open'), timer(log('timer')), micro(log('then')), log('close')],
    why: 'The current script runs to completion. Promise reactions then drain before the next timer task can start.',
  },
  'Nested jobs': {
    src: `setTimeout(() => {
  log('A')
  queueMicrotask(() => log('A1'))
}, 0)
setTimeout(() => log('B'), 0)
log('ready')`,
    tasks: [timer(log('A'), micro(log('A1'))), timer(log('B')), log('ready')],
    why: 'A microtask checkpoint follows each task, including the first timer. A1 runs before timer B.',
  },
  'Await a value': {
    src: `async function save() {
  log('start')
  await 1
  log('saved')
}
save()
log('outside')`,
    tasks: [log('start'), micro(log('saved')), log('outside')],
    why: 'Even an already available value resumes await on a later microtask. The caller keeps running.',
  },
  'Shared closure': {
    src: `let page = 1
setTimeout(() => log(page), 0)
page = 2
log('scheduled')`,
    tasks: [timer(log('2')), log('scheduled')],
    why: 'A closure holds a binding. Reading page inside the callback observes its value when the timer runs.',
  },
  'Stale response': {
    src: `// A slow request finishes after a fast one
setTimeout(() => log('old'), 50)
setTimeout(() => log('new'), 5)
log('pending')`,
    tasks: [timer(log('old')), timer(log('new')), log('pending')],
    why: 'Completion order follows readiness. A late response can overwrite a newer result unless the caller checks which request is current.',
  },
  'Microtask drain': {
    src: `queueMicrotask(() => {
  log('one')
  queueMicrotask(() => log('three'))
})
queueMicrotask(() => log('two'))
setTimeout(() => log('four'), 0)`,
    tasks: [micro(log('one'), micro(log('three'))), micro(log('two')), timer(log('four'))],
    why: 'New jobs join the end of the microtask queue. The event loop drains the queue, including newly added jobs, before another task.',
  },
}
function timeline(name: string) {
  const stack = ['script'],
    apis: Task[] = [],
    microtasks: Task[] = [],
    tasks: Task[] = [],
    output: string[] = []
  const frame = (note: string, lane: number) => ({
    note,
    lane,
    output: [...output],
    lanes: [[...stack], ...[apis, microtasks, tasks].map((list) => list.map((t) => t.label))],
  })
  const frames = [frame('The browser begins the script as one task.', 0)]
  function call(task: Task) {
    const { kind, label } = task
    if (kind === 'log') {
      stack.push('log(' + label + ')')
      output.push(label)
      frames.push(frame('Synchronous call writes ' + label + '.', 0))
      stack.pop()
    } else if (kind === 'timer') {
      apis.push(task)
      frames.push(frame('Register timer ' + label + '. Its callback waits outside the stack.', 1))
    } else {
      microtasks.push(task)
      frames.push(frame('Enqueue ' + label + ' as a promise reaction or microtask.', 2))
    }
  }
  cases[name].tasks.forEach(call)
  stack.pop()
  frames.push(frame('The script returned. Check microtasks before another task.', 0))
  if (name === 'Stale response') apis.reverse()
  while (microtasks.length || apis.length || tasks.length) {
    if (apis.length) {
      const task = apis.shift()!
      tasks.push(task)
      frames.push(frame('Timer ' + task.label + ' is ready. Its callback joins the task queue.', 3))
      continue
    }
    const next = microtasks.length ? microtasks.shift()! : tasks.shift()!
    stack.push(next.label + ' callback')
    frames.push(frame('Run ' + next.label + ' on the empty stack.', 0))
    next.children!.forEach(call)
    stack.pop()
    frames.push(frame('Callback returns. Check the microtask queue again.', 2))
  }
  frames.push(frame(cases[name].why, -1))
  return frames
}
export default function Loop({ preset, onPlay }: VisualProps) {
  const [name, choose] = useState(Object.keys(cases)[Number(preset.scene) || 0])
  const [i, seek] = useState(0)
  const [running, play] = useState(false)
  const [slow, speed] = useState(true)
  const [guess, predict] = useState('')
  const frames = timeline(name)
  const frame = frames[i]
  const max = frames.length - 1
  useEffect(() => {
    if (!running) return
    if (i === max) {
      play(false)
      return
    }
    const t = setTimeout(() => seek(i + 1), slow ? 1050 : 380)
    return () => clearTimeout(t)
  }, [i, max, running, slow])
  const move = (n: number) => {
    play(false)
    seek(n)
    onPlay()
  }
  const result = frames[max].output.join(' → ')
  return (
    <div className="xray-body">
      <Timing preset={preset} onPlay={onPlay} />
      <div className="x-controls">
        <label>
          Program
          <select
            value={name}
            aria-label="Program"
            onChange={(e) => {
              choose(e.target.value)
              move(0)
              predict('')
            }}
          >
            {Object.keys(cases).map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={slow}
            onChange={() => {
              speed(!slow)
              onPlay()
            }}
          />
          Slow motion
        </label>
      </div>
      <div className="program">
        <pre>{cases[name].src}</pre>
        <div>
          <strong>Predict the output</strong>
          {[result, [...frames[max].output].reverse().join(' → ')].sort().map((opt) => (
            <button
              key={opt}
              onClick={() => {
                predict(opt)
                onPlay()
              }}
              className={guess === opt ? 'picked' : ''}
            >
              {opt}
            </button>
          ))}
          {guess && (
            <p className="x-note">
              {guess === result ? 'Correct. ' : 'The actual order is ' + result + '. '}
              {cases[name].why}
            </p>
          )}
        </div>
      </div>
      <div className="machine">
        {['Call stack', 'Web APIs', 'Microtask queue', 'Macrotask queue'].map((l, j) => (
          <div key={l} className={frame.lane === j ? 'hot' : ''}>
            <b>{l}</b>
            {frame.lanes[j].length ? (
              frame.lanes[j].map((name, k) => <span key={name + k}>{name}</span>)
            ) : (
              <small>Empty</small>
            )}
          </div>
        ))}
      </div>
      <div className="console-line">
        <span>Console</span>
        <output>{frame.output.join(' → ') || '—'}</output>
      </div>
      <div className="x-controls playback">
        <button aria-label="Restart" onClick={() => move(0)}>
          <RotateCcw />
        </button>
        <button disabled={!i} onClick={() => move(i - 1)} aria-label="Back one step">
          <StepBack />
        </button>
        <button
          className="go"
          onClick={() => {
            if (i === max) seek(0)
            play(!running)
            onPlay()
          }}
        >
          {running ? <Pause /> : <Play />}
          {running ? 'Pause' : 'Play'}
        </button>
        <button onClick={() => move(i + 1)} disabled={i === max}>
          <SkipForward />
          Step
        </button>
        <input
          aria-label="Time step"
          type="range"
          value={i}
          min={0}
          max={max}
          onChange={(e) => move(+e.target.value)}
        />
        <small>
          {i} / {max}
        </small>
      </div>
      <p className="trace-note" aria-live="polite">
        {frame.note}
      </p>
    </div>
  )
}

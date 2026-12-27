import { useEffect, useId, useState } from 'react'
import type { VisualProps } from '.'

function LabelExperiment({ onPlay }: Pick<VisualProps, 'onPlay'>) {
  const id = useId()
  const [linked, connect] = useState(false)
  const [focused, setFocus] = useState(false)
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          <input
            type="checkbox"
            checked={linked}
            onChange={(e) => {
              connect(e.target.checked)
              onPlay()
            }}
          />
          Connect the label
        </label>
        <code>for="{linked ? 'email' : 'contact'}" → id="email"</code>
      </div>
      <div className="x-controls">
        <label className="example-label" htmlFor={linked ? id : id + '-missing'} onClick={onPlay}>
          Email address
        </label>
        <input
          id={id}
          type="email"
          aria-label={linked ? undefined : 'Demo input'}
          readOnly
          placeholder="reader@example.test"
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
        />
      </div>
      <output>
        {focused
          ? 'Input focused.'
          : linked
            ? 'Matching values. Click the label to focus the input.'
            : 'No matching input. The label has no control to focus.'}
      </output>
    </div>
  )
}
function TextExperiment({ onPlay }: Pick<VisualProps, 'onPlay'>) {
  const [asText, change] = useState(false)
  const [tag, target] = useState('')
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          <input
            type="checkbox"
            checked={asText}
            onChange={(e) => {
              change(e.target.checked)
              onPlay()
              target('')
            }}
          />
          Use textContent
        </label>
        <code>{asText ? 'textContent' : 'innerHTML'} = "&lt;em&gt;Trail&lt;/em&gt;"</code>
      </div>
      <div className="x-controls">
        <button
          onClick={(e) => {
            onPlay()
            target((e.target as Element).tagName.toLowerCase())
          }}
        >
          {asText ? '<em>Trail</em>' : <em>Trail</em>}
        </button>
        <output>{tag ? 'Click target · <' + tag + '>' : 'Click the word Trail'}</output>
      </div>
    </div>
  )
}
function StorageExperiment({ onPlay }: Pick<VisualProps, 'onPlay'>) {
  const [saved, change] = useState('{"zoom":12}')
  const [message, show] = useState('Reload to read the stored string.')
  function reload() {
    onPlay()
    try {
      const { zoom } = JSON.parse(saved)
      const valid = Number.isInteger(zoom) && zoom >= 1 && zoom <= 18
      show(valid ? 'Valid zoom · ' + zoom : 'JSON parsed, zoom rejected · fallback to 8')
    } catch {
      show('Cannot parse JSON · fallback to 8')
    }
  }
  return (
    <div className="experiment-box">
      <div className="x-controls">
        <label>
          map:v2
          <select
            aria-label="Saved map value"
            value={saved}
            onChange={(e) => {
              change(e.target.value)
              show('Reload to read the stored string.')
            }}
          >
            {['{"zoom":12}', '{"zoom":22}', '{"zoom":"4"}', '{broken'].map((opt) => (
              <option key={opt}>{opt}</option>
            ))}
          </select>
        </label>
        <button onClick={reload}>Reload map</button>
      </div>
      <output>{message}</output>
    </div>
  )
}
export default function Radar({ preset, onPlay }: VisualProps) {
  const [delegate, setDelegate] = useState(Boolean(preset.delegate))
  const [stop, setStop] = useState(Boolean(preset.stop))
  const [target, setTarget] = useState(-1)
  const [step, setStep] = useState(-1)
  const mode = preset.inspect
  const [generic, change] = useState(false)
  const [prevent, block] = useState(false)
  const [lastAction, record] = useState('Click the sample to toggle its value.')
  const nodes = generic ? ['div (outer)', 'div (inner)', 'button'] : ['main', 'article', 'button']
  const path = target < 0 ? [] : nodes.slice(0, target)
  const waves =
    target < 0
      ? []
      : [
          ...path.map((n) => [n, 'capture']),
          [nodes[target], 'target'],
          ...(stop ? [] : [...path].reverse().map((n) => [n, 'bubble'])),
        ]
  useEffect(() => {
    if (step < 0 || step >= waves.length - 1) return
    const t = setTimeout(() => setStep((s) => s + 1), 380)
    return () => clearTimeout(t)
  }, [step, waves.length])
  function fire(i: number) {
    onPlay()
    setTarget(i)
    setStep(0)
  }
  const done = step >= waves.length - 1
  const box = (i: number): React.ReactNode => (
    <div
      className={'event-box ' + (waves[step]?.[0] === nodes[i] ? 'lit' : '')}
      onClick={(e) => {
        e.stopPropagation()
        fire(i)
      }}
    >
      <button
        onClick={(e) => {
          e.stopPropagation()
          fire(i)
        }}
      >
        {i < 2 ? '<' + nodes[i] + '>' : 'Click button'}
      </button>
      {i < 2 && box(i + 1)}
    </div>
  )
  return (
    <div className="xray-body">
      {mode === 'landmarks' && (
        <div className="experiment-box">
          <div className="x-controls">
            <label>
              <input
                type="checkbox"
                checked={generic}
                onChange={(e) => {
                  change(e.target.checked)
                  fire(2)
                }}
              />
              Use generic divs
            </label>
            <code>{generic ? '<div> → <div>' : '<main> → <article>'}</code>
          </div>
          <output>Landmarks · {generic ? 'none' : 'main'}</output>
          <span className="x-note">
            {generic
              ? 'The tree still has two wrappers.'
              : 'An article describes a self-contained story. It is outside the landmark list.'}
          </span>
        </div>
      )}
      {mode === 'label' && <LabelExperiment onPlay={onPlay} />}
      {mode === 'text' && <TextExperiment onPlay={onPlay} />}
      {mode === 'storage' && <StorageExperiment onPlay={onPlay} />}
      {mode === 'default' && (
        <div className="experiment-box">
          <div className="x-controls">
            <label>
              <input
                type="checkbox"
                checked={prevent}
                onChange={(e) => {
                  block(e.target.checked)
                  onPlay()
                }}
              />
              Prevent default action
            </label>
            <label>
              <input
                type="checkbox"
                onClick={(e) => {
                  if (stop) e.stopPropagation()
                  if (prevent) e.preventDefault()
                  fire(2)
                  record(
                    prevent
                      ? 'Canceled. The checked state stays the same.'
                      : 'Default allowed. The checked state flips.',
                  )
                }}
              />
              Sample checkbox
            </label>
          </div>
          <output>{lastAction}</output>
        </div>
      )}
      <div className="x-controls">
        <label>
          <input
            type="checkbox"
            checked={stop}
            onChange={(e) => {
              setStop(e.target.checked)
              fire(2)
            }}
          />{' '}
          Stop at target
        </label>
        <label>
          <input
            type="checkbox"
            checked={delegate}
            onChange={(e) => {
              setDelegate(e.target.checked)
              fire(2)
            }}
          />{' '}
          Delegate to {generic ? 'outer div' : 'main'}
        </label>
      </div>
      {box(0)}
      <div className="wave-trace" aria-live="polite">
        {target < 0
          ? 'Click any element to trace a click.'
          : waves.slice(0, step + 1).map(([n, phase], i) => (
              <span key={i} className={i === step ? 'active' : ''}>
                {n} · {phase}
              </span>
            ))}
      </div>
      {target >= 0 && done && (
        <p className="x-note">
          {stop ? 'stopPropagation() cut the return trip. ' : 'The event reached the end of its path. '}
          {delegate
            ? target === 2 && !stop
              ? nodes[0] + ' handled the click because event.target matched button.'
              : nodes[0] + ' did not handle a delegated button click.'
            : 'Each listener sees the same target — ' + nodes[target] + '.'}
        </p>
      )}
    </div>
  )
}

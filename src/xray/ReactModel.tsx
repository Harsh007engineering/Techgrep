import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Hooks } from './Hooks'
import type { VisualProps } from '.'

function Card({ name, votes }: { name: string; votes: number }) {
  const [draft, edit] = useState(name + ' note')
  const el = useRef<HTMLDivElement>(null)
  const last = useRef({ name, votes, draft, n: 0 })
  useLayoutEffect(() => {
    const p = last.current
    const why = !p.n
      ? 'mount'
      : p.draft !== draft
        ? 'state · draft'
        : p.name !== name
          ? 'prop · name'
          : p.votes !== votes
            ? 'prop · votes'
            : 'parent'
    const node = el.current!
    node.querySelector('output')!.textContent = 'Render ' + (p.n + 1) + ' · ' + why
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      node.animate(
        [
          { boxShadow: 'inset 0 0 0 3px var(--accent)', background: 'var(--selected)' },
          { boxShadow: 'inset 0 0 0 0px transparent', background: 'var(--surface)' },
        ],
        { duration: 850 },
      )
    last.current = { name, votes, draft, n: p.n + 1 }
  })
  return (
    <div className="render-card" ref={el}>
      <div>
        <b>{name}</b>
        <span>
          {votes} {votes === 1 ? 'vote' : 'votes'}
        </span>
      </div>
      <input aria-label={name + ' draft'} value={draft} onChange={(e) => edit(e.target.value)} />
      <output />
    </div>
  )
}
const MemoCard = memo(Card)
export default function ReactModel({ preset, onPlay }: VisualProps) {
  const [memoized, toggle] = useState(!!preset.memo)
  const [byIndex, keys] = useState(!!preset.index)
  const [swap, reverse] = useState(false)
  const [tick, parent] = useState(0)
  const [votes, vote] = useState(1)
  const [pending, schedule] = useState(false)
  const [functional, update] = useState(!!preset.functional)
  const [trace, setTrace] = useState(
    'Edit a draft to trigger local state. Change the parent to compare children.',
  )
  const ref = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(ref.current), [])
  const View = memoized ? MemoCard : Card
  function delayed() {
    schedule(true)
    setTrace('The timer captured ' + votes + '. Add a vote before it fires.')
    ref.current = window.setTimeout(() => {
      if (functional) vote((n) => n + 1)
      else vote(votes + 1)
      schedule(false)
      setTrace(
        functional
          ? 'The updater received the latest committed count.'
          : 'The callback wrote ' + (votes + 1) + ' using the earlier snapshot.',
      )
    }, 1900)
  }
  return (
    <div
      className="xray-body render-lab"
      onClick={(e) => {
        if ((e.target as Element).closest('button')) onPlay()
      }}
      onChange={onPlay}
    >
      <Hooks onPlay={onPlay} preset={preset} />
      <div className="x-controls">
        <label>
          <input
            type="checkbox"
            checked={memoized}
            onChange={(e) => {
              toggle(e.target.checked)
              setTrace('Changing the component type remounts the cards. Try rendering the parent now.')
            }}
          />
          React.memo
        </label>
        <label>
          <input
            type="checkbox"
            checked={byIndex}
            onChange={(e) => {
              keys(e.target.checked)
              setTrace('Keys changed. Edit a note, then reverse the list.')
            }}
          />
          Index keys
        </label>
        <label>
          <input type="checkbox" checked={functional} onChange={(e) => update(e.target.checked)} />
          Functional updater
        </label>
      </div>
      <div className="render-stage">
        <div className="x-sub">
          <strong>Board · parent</strong>
          <code>tick = {tick}</code>
        </div>
        <div className="x-controls chips">
          <button
            onClick={() => {
              parent((t) => t + 1)
              setTrace(
                memoized
                  ? 'Memoized children can skip work when props stay equal.'
                  : 'Both children ran again because their parent rendered.',
              )
            }}
          >
            Render parent
          </button>
          <button
            onClick={() => {
              vote((n) => n + 1)
              setTrace('Only Map receives a new votes prop. Look at the render reasons.')
            }}
          >
            Vote for Map
          </button>
          <button
            onClick={() => {
              reverse(!swap)
              setTrace(
                byIndex
                  ? 'Index keys pin the input state to a position. The notes now describe the wrong cards.'
                  : 'Stable names move the state with each card.',
              )
            }}
          >
            Reverse list
          </button>
          <button disabled={pending} onClick={delayed}>
            {pending ? 'Waiting…' : 'Queue vote +1'}
          </button>
        </div>
        <div className="render-tree">
          {(swap ? ['Chart', 'Map'] : ['Map', 'Chart']).map((name, i) => (
            <View key={byIndex ? i : name} name={name} votes={name === 'Map' ? votes : 3} />
          ))}
        </div>
      </div>
      <p className="trace-note">{trace}</p>
      <pre className="readout">
        {`&lt;Card key={${byIndex ? 'index' : 'item.name'}} votes={item.votes} /&gt;\nsetVotes(${functional ? 'n => n + 1' : 'votes + 1'})`
          .replace('&lt;', '<')
          .replace('&gt;', '>')}
      </pre>
    </div>
  )
}

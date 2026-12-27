import { aggregate } from 'mingo'
import { useMemo, useState } from 'react'
import { ArrowRight, ChevronUp, ChevronDown, Trash2, Plus } from 'lucide-react'
import type { VisualProps } from '.'
const orders = [
  {
    id: 1,
    shop: 'Bay',
    paid: true,
    items: [
      { sku: 'tea', qty: 2 },
      { sku: 'lime', qty: 1 },
    ],
  },
  { id: 2, shop: 'Hill', paid: false, items: [{ sku: 'tea', qty: 4 }] },
  { id: 3, shop: 'Bay', paid: true, items: [{ sku: 'tea', qty: 3 }] },
  {
    id: 4,
    shop: 'Hill',
    paid: true,
    items: [
      { sku: 'lime', qty: 3 },
      { sku: 'cake', qty: 2 },
    ],
  },
]
const templates: Record<string, unknown> = {
  $match: { paid: true },
  $unwind: '$items',
  $group: { _id: '$items.sku', units: { $sum: '$items.qty' } },
  $sort: { units: -1, _id: 1 },
  $project: { _id: 0, product: '$_id', units: 1 },
}
const types = Object.keys(templates)
const stage = (name: string) => ({ name, body: JSON.stringify(templates[name], null, 2) })
const docs = Array.from({ length: 120 }, (_, i) => ({
  shop: i % 3 === 0 ? 'Bay' : 'Hill',
  paid: i % 4 !== 0,
  id: i + 1,
}))
const byShop = new Map<string, typeof docs>()
for (const doc of docs) {
  const key = doc.shop + '-' + doc.paid
  byShop.set(key, [...(byShop.get(key) || []), doc])
}
export default function Mongo({ preset, onPlay }: VisualProps) {
  const [steps, arrange] = useState(types.map(stage))
  const [i, select] = useState(Number(preset.stage ?? 0))
  const [name, choose] = useState('$match')
  const [indexed, toggle] = useState(!!preset.index)
  const [shop, store] = useState('Bay')
  const [paid, change] = useState(true)
  const frames = useMemo(() => {
    let rows: unknown[] = structuredClone(orders)
    let error = ''
    return steps.map((s) => {
      const before = rows
      if (!error)
        try {
          const body = JSON.parse(s.body)
          if (s.name === '$unwind' && rows.length > 2000)
            throw Error('Reduce the input before unwinding again.')
          rows = aggregate(rows, [{ [s.name]: body }], { scriptEnabled: false })
          if (rows.length > 3000) throw Error('This sandbox limits output to 3,000 rows.')
        } catch (e) {
          error = (e as Error).message
        }
      return { before, rows, error }
    })
  }, [steps])
  const current = frames[i]
  function shift(d: number) {
    const copy = [...steps]
    copy.splice(i + d, 0, ...copy.splice(i, 1))
    select(i + d)
    arrange(copy)
    onPlay()
  }
  const examined = indexed ? byShop.get(shop + '-' + paid) || [] : docs
  const result = examined.filter((d) => d.shop === shop && d.paid === paid)
  return (
    <div className="xray-body pipeline">
      <div className="belt">
        {steps.map((s, j) => (
          <button
            key={j}
            onClick={() => {
              select(j)
              onPlay()
            }}
            className={j === i ? 'picked' : ''}
          >
            <b>{s.name}</b>
            <span>
              {frames[j].before.length}
              <ArrowRight size={13} />
              {frames[j].error ? '!' : frames[j].rows.length}
            </span>
          </button>
        ))}
      </div>
      <div className="x-controls">
        <select aria-label="New stage" value={name} onChange={(e) => choose(e.target.value)}>
          {types.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <button
          disabled={steps.length >= 9}
          onClick={() => {
            arrange([...steps, stage(name)])
            select(steps.length)
            onPlay()
          }}
        >
          <Plus />
          Add stage
        </button>
        <button disabled={!i} aria-label="Move earlier" onClick={() => shift(-1)}>
          <ChevronUp />
        </button>
        <button disabled={i === steps.length - 1} aria-label="Move later" onClick={() => shift(1)}>
          <ChevronDown />
        </button>
        <button
          disabled={steps.length === 1}
          aria-label="Remove stage"
          onClick={() => {
            arrange(steps.filter((_, j) => j !== i))
            select(Math.max(0, i - 1))
            onPlay()
          }}
        >
          <Trash2 />
        </button>
      </div>
      <div className="document-line">
        <div>
          <strong>Input · {current.before.length}</strong>
          <pre tabIndex={0} aria-label="Input documents">
            {JSON.stringify(current.before, null, 2)}
          </pre>
        </div>
        <div>
          <strong>{steps[i].name} · edit JSON</strong>
          <textarea
            aria-label="Stage JSON"
            spellCheck={false}
            maxLength={800}
            value={steps[i].body}
            onChange={(e) => {
              arrange(steps.map((s, j) => (j === i ? { ...s, body: e.target.value } : s)))
              onPlay()
            }}
          />
        </div>
        <div>
          <strong>Output · {current.error ? 'error' : current.rows.length}</strong>
          <pre tabIndex={0} aria-label="Output documents" className={current.error ? 'failure' : ''}>
            {current.error || JSON.stringify(current.rows, null, 2)}
          </pre>
        </div>
      </div>
      <div className="index-scan">
        <strong>Query plan · 120 orders</strong>
        <div className="x-controls">
          <label>
            Shop
            <select
              value={shop}
              onChange={(e) => {
                store(e.target.value)
                onPlay()
              }}
            >
              <option>Bay</option>
              <option>Hill</option>
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={paid}
              onChange={(e) => {
                change(e.target.checked)
                onPlay()
              }}
            />
            Paid
          </label>
          <label>
            <input
              type="checkbox"
              checked={indexed}
              onChange={(e) => {
                toggle(e.target.checked)
                onPlay()
              }}
            />
            Use compound index
          </label>
        </div>
        <div className="index-grid">
          {docs.map((d) => (
            <i
              key={d.id}
              className={result.includes(d) ? 'matched' : examined.includes(d) ? 'scanned' : ''}
            />
          ))}
        </div>
        <p className="x-note">
          <b>{indexed ? 'IXSCAN' : 'COLLSCAN'}</b> · {examined.length} examined · {result.length} returned
        </p>
        <p className="x-note">
          Green cells match. Blue cells were examined and rejected. This equality model groups rows by shop
          and paid, approximating a compound index.
        </p>
      </div>
    </div>
  )
}

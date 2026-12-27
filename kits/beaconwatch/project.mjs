import { randomUUID } from 'node:crypto'
import { setTimeout as wait } from 'node:timers/promises'
import { z } from 'zod'

const targets = z.enum(['api', 'search', 'docs'])
const create = z.strictObject({
  name: z.string().trim().min(1).max(64),
  target: targets,
  interval: z.number().int().min(15).max(3600),
})
const controls = z.strictObject({ enabled: z.boolean() })
const check = z.strictObject({ ok: z.boolean().optional() })

export function transition({ up, run }, ok) {
  const count = up === ok ? 0 : run + 1
  if (count < (up ? 3 : 2)) return { up, run: count }
  return { up: !up, run: 0, action: up ? 'opened' : 'resolved' }
}
export async function deliver(send, event, sleep = wait) {
  for (let n = 0; n < 3; n++) {
    let code
    try {
      code = await send(event, event.id)
    } catch {
      code = 503
    }
    if (code >= 200 && code < 300) return true
    if (code !== 429 && code < 500) return false
    if (n < 2) await sleep(100 * 2 ** n)
  }
  return false
}

// All traffic stays on this process's loopback port. The target key is
// checked again at execution time, even if the data in MongoDB is edited.
async function probe(origin, key) {
  const target = targets.parse(key)
  const start = performance.now()
  try {
    const res = await fetch(origin + '/fixtures/' + target, {
      redirect: 'error',
      signal: AbortSignal.timeout(2000),
    })
    await res.text()
    return { ok: res.ok, ms: Math.round(performance.now() - start) }
  } catch {
    return { ok: false, ms: null }
  }
}
function newRow(name, target, interval) {
  return {
    name,
    target,
    interval,
    enabled: true,
    up: true,
    run: 0,
    seq: 0,
    due: 0,
    samples: [],
    history: [],
    outbox: [],
  }
}
export async function register({ app, db, publish, subscribe, tests }) {
  const monitors = db.collection('monitors')
  const receipts = db.collection('webhooks')
  await monitors.createIndex({ enabled: 1, due: 1 })
  // A separate marker prevents deleted examples returning after restart.
  const seed = await db
    .collection('settings')
    .updateOne({ _id: 'demo' }, { $setOnInsert: { ready: true } }, { upsert: true })
  if (seed.upsertedCount) {
    await monitors.insertMany([
      { _id: 'api', ...newRow('Public API', 'api', 30) },
      { _id: 'search', ...newRow('Search', 'search', 60) },
    ])
  }
  let origin, timer
  const inFlight = new Set()
  const deliveries = new Set()
  app.get('/fixtures/:key', async (req, res) => {
    const key = targets.safeParse(req.params.key)
    if (!key.success) return res.sendStatus(404)
    await wait({ api: 35, search: 85, docs: 15 }[key.data])
    res.json({ ready: true })
  })
  app.post('/receiver', async (req, res) => {
    const id = req.get('Idempotency-Key')
    if (!id || id !== req.body?.id || typeof req.body?.action !== 'string') return res.sendStatus(422)
    await receipts.updateOne(
      { _id: id },
      { $setOnInsert: { action: req.body.action, received: Date.now() } },
      { upsert: true },
    )
    res.sendStatus(204)
  })
  async function flush(row) {
    for (const event of row.outbox) {
      if (deliveries.has(event.id)) continue
      deliveries.add(event.id)
      try {
        const ok = await deliver(async (body, key) => {
          const result = await fetch(origin + '/receiver', {
            method: 'POST',
            redirect: 'error',
            signal: AbortSignal.timeout(2000),
            headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
            body: JSON.stringify(body),
          })
          await result.text()
          return result.status
        }, event)
        if (ok) await monitors.updateOne({ _id: row._id }, { $pull: { outbox: { id: event.id } } })
      } finally {
        deliveries.delete(event.id)
      }
    }
  }
  async function sample(id, forced) {
    if (inFlight.has(id)) return false
    inFlight.add(id)
    try {
      const row = await monitors.findOne({ _id: id, enabled: true })
      if (!row) return false
      const at = Date.now()
      const { ok, ms } =
        forced === undefined ? await probe(origin, row.target) : { ok: forced, ms: forced ? 45 : 950 }
      const { up, run, action } = transition(row, ok)
      const seq = row.seq + 1
      const append = { samples: { $each: [{ seq, at, ok, ms }], $slice: -96 } }
      if (action) {
        const event = { id: id + ':' + seq, action, at }
        append.history = { $each: [event], $slice: -12 }
        append.outbox = event
      }
      const changed = await monitors.findOneAndUpdate(
        { _id: id, seq: row.seq, enabled: true },
        {
          $set: { up, run, seq, due: at + row.interval * 1000 },
          $push: append,
        },
        { returnDocument: 'after' },
      )
      if (!changed) return false
      publish('status')
      if (changed.outbox.length) await flush(changed)
      return true
    } finally {
      inFlight.delete(id)
    }
  }

  // The status endpoint exposes only data needed by the public view.
  app.get('/api/status', async (req, res) => {
    const data = await monitors
      .aggregate([
        { $set: { recent: { $slice: ['$samples', -20] } } },
        { $unwind: { path: '$samples', preserveNullAndEmptyArrays: true } },
        { $sort: { 'samples.ms': 1 } },
        {
          $group: {
            _id: '$_id',
            name: { $first: '$name' },
            up: { $first: '$up' },
            enabled: { $first: '$enabled' },
            checks: { $sum: { $cond: [{ $isNumber: '$samples.seq' }, 1, 0] } },
            passes: { $sum: { $cond: ['$samples.ok', 1, 0] } },
            recent: { $first: '$recent' },
            history: { $first: '$history' },
            raw: { $push: '$samples.ms' },
          },
        },
        { $set: { times: { $filter: { input: '$raw', as: 't', cond: { $isNumber: '$$t' } } } } },
        { $set: { n: { $size: '$times' } } },
        {
          $project: {
            _id: 0,
            id: '$_id',
            name: 1,
            enabled: 1,
            checks: 1,
            recent: 1,
            history: 1,
            status: { $cond: ['$up', 'Operational', 'Incident'] },
            uptime: {
              $cond: [
                { $gt: ['$checks', 0] },
                { $multiply: [100, { $divide: ['$passes', '$checks'] }] },
                null,
              ],
            },
            p95: {
              $cond: [
                { $gt: ['$n', 0] },
                { $arrayElemAt: ['$times', { $subtract: [{ $ceil: { $multiply: ['$n', 0.95] } }, 1] }] },
                null,
              ],
            },
          },
        },
        { $sort: { name: 1 } },
      ])
      .toArray()
    res.json(data)
  })
  app.get('/api/events', (req, res) => subscribe('status', res))
  app.post('/api/monitors', async (req, res) => {
    const parsed = create.safeParse(req.body)
    if (!parsed.success)
      return res.status(422).json({ error: 'Use an approved service, name and interval' })
    const { name, target, interval } = parsed.data
    const row = { _id: randomUUID(), ...newRow(name, target, interval) }
    await monitors.insertOne(row)
    publish('status')
    res
      .status(201)
      .location('/api/monitors/' + row._id)
      .json(row)
  })
  app.get('/api/monitors/:id', async (req, res) => {
    const row = await monitors.findOne({ _id: req.params.id })
    if (!row) return res.status(404).json({ error: 'Missing monitor' })
    res.json(row)
  })
  app.patch('/api/monitors/:id', async (req, res) => {
    const parsed = controls.safeParse(req.body)
    if (!parsed.success) return res.status(422).json({ error: 'Expected a boolean enabled field' })
    const row = await monitors.findOneAndUpdate(
      { _id: req.params.id },
      { $set: parsed.data },
      { returnDocument: 'after' },
    )
    if (!row) return res.status(404).json({ error: 'Missing monitor' })
    publish('status')
    res.json(row)
  })
  app.delete('/api/monitors/:id', async (req, res) => {
    const result = await monitors.deleteOne({ _id: req.params.id })
    if (!result.deletedCount) return res.status(404).json({ error: 'Missing monitor' })
    publish('status')
    res.sendStatus(204)
  })
  app.post('/api/monitors/:id/check', async (req, res) => {
    const parsed = check.safeParse(req.body)
    if (!parsed.success) return res.status(422).json({ error: 'Use a boolean to simulate a check' })
    const saved = await sample(req.params.id, parsed.data.ok)
    if (!saved) return res.status(409).json({ error: 'Monitor paused, removed or already checking' })
    res.status(201).json({ saved })
  })
  let previous
  async function run() {
    const due = await monitors
      .find({ enabled: true, due: { $lte: Date.now() } })
      .sort({ due: 1 })
      .limit(8)
      .toArray()
    await Promise.all(due.map((r) => sample(r._id)))
    const backlog = await monitors
      .find({ 'outbox.0': { $exists: true } })
      .limit(8)
      .toArray()
    for (const row of backlog) await flush(row)
  }
  app.once('kit-ready', (port) => {
    origin = 'http://127.0.0.1:' + port
    if (!tests)
      timer = setInterval(() => {
        if (!previous)
          previous = run()
            .catch((e) => console.error('Check failed', e.message))
            .finally(() => {
              previous = undefined
            })
      }, 1000)
  })
  return async () => {
    clearInterval(timer)
    await previous
  }
}

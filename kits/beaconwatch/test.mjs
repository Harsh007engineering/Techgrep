import { test } from 'node:test'
import assert from 'node:assert/strict'
import { transition, deliver } from './project.mjs'
import { integration } from './test-server.mjs'

test('A broken recovery streak cannot prematurely close an incident', () => {
  let state = { up: true, run: 0 }
  const events = []
  for (const value of [0, 0, 0, 1, 0, 1, 1]) {
    state = transition(state, !!value)
    if (state.action) events.push(state.action)
  }
  assert.deepEqual(events, ['opened', 'resolved'])
})
test('Delivery uses stable keys and bounded delays', async () => {
  const keys = [],
    delays = []
  const ok = await deliver(
    async (event, key) => {
      assert.equal(event.id, key)
      keys.push(key)
      return keys.length < 3 ? 503 : 204
    },
    { id: 'api:7' },
    async (ms) => delays.push(ms),
  )
  assert.equal(ok, true)
  assert.deepEqual(keys, ['api:7', 'api:7', 'api:7'])
  assert.deepEqual(delays, [100, 200])
})
integration('MongoDB, local HTTP probes, incident state and the webhook outbox', async (request, db) => {
  const check = (body) => request('POST', '/api/monitors/api/check', body)
  const report = async () => (await request('GET', '/api/status')).body.find((row) => row.id === 'api')
  assert.equal((await report()).uptime, null)
  assert.equal((await check({})).status, 201)
  assert.equal((await report()).uptime, 100)
  for (let n = 0; n < 3; n++) await check({ ok: false })
  const opened = await report()
  assert.equal(opened.uptime, 25)
  assert.equal(opened.status, 'Incident')
  assert.equal(opened.p95, 950)
  assert.equal(opened.outbox, undefined)
  for (let n = 0; n < 2; n++) await check({ ok: true })
  assert.equal((await report()).status, 'Operational')
  const duplicate = await db.collection('webhooks').findOne({ action: 'opened' })
  assert.equal(duplicate.action, 'opened')
  // Replaying an already accepted request uses exactly the same receiver key.
  const record = { id: duplicate._id, action: duplicate.action }
  await request('POST', '/receiver', record, { 'Idempotency-Key': record.id })
  assert.equal(await db.collection('webhooks').countDocuments(), 2)
  assert.deepEqual((await db.collection('monitors').findOne({ _id: 'api' })).outbox, [])
})
integration('An approved service supports create, pause and remove', async (request) => {
  const base = '/api/monitors'
  const valid = { name: 'Docs', target: 'docs', interval: 60 }
  assert.equal((await request('POST', base, { ...valid, target: 'unknown' })).status, 422)
  const r = await request('POST', base, valid)
  const path = r.headers.get('location')
  assert.equal(r.status, 201)
  assert.equal((await request('GET', path)).body.name, 'Docs')
  assert.equal((await request('PATCH', path, { enabled: false })).body.enabled, false)
  assert.equal((await request('POST', path + '/check', {})).status, 409)
  assert.equal((await request('DELETE', path)).status, 204)
  assert.equal((await request('GET', path)).status, 404)
})

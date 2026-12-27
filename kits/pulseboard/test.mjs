import { test } from 'node:test'
import assert from 'node:assert/strict'
import { range, encode } from './project.mjs'
import { integration } from './test-server.mjs'

test('A tied cursor bounds both sides of the query by tenant', () => {
  const key = encode({ created: 9, _id: 'C' })
  assert.deepEqual(range('sky', key), {
    space: 'sky',
    $or: [{ created: { $lt: 9 } }, { created: 9, _id: { $lt: 'C' } }],
  })
  assert.throws(() => range('sky', 'not-a-cursor'))
})
integration('Creation, membership, scoped pagination and simultaneous edits', async (request) => {
  const url = '/api/ada/spaces/sky/issues'
  assert.equal((await request('POST', '/api/ada/spaces/bay/issues', { title: 'No' })).status, 403)
  assert.equal((await request('GET', '/api/kim/spaces/sky/issues')).status, 403)
  assert.equal((await request('POST', url, { title: ' ' })).status, 422)
  const r = await request('POST', url, { title: '  Review API  ' })
  assert.equal(r.status, 201)
  assert.equal(r.body.title, 'Review API')
  const first = await request('GET', url + '?limit=1')
  assert.equal(first.body.items[0]._id, r.body._id)
  const second = await request('GET', url + '?after=' + first.body.next)
  assert.equal(second.body.items.length, 3)
  const u = url + '/' + r.body._id
  const editors = await Promise.all(
    ['active', 'done'].map((lane) => request('PATCH', u, { lane, version: 1 })),
  )
  assert.deepEqual(editors.map((r) => r.status).sort(), [200, 409])
  const saved = (await request('GET', url)).body.items[0]
  assert.equal(saved.version, 2)
  assert.equal(
    (await request('PATCH', '/api/lee/spaces/bay/issues/' + r.body._id, { lane: 'open', version: 2 }))
      .status,
    404,
  )
})

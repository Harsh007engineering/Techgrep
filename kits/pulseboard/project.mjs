import { randomUUID } from 'node:crypto'
import { z } from 'zod'

// Local fixture identities only. Replace this demo selector with a verified
// session before considering any shared or externally reachable environment.
const memberships = [
  { user: 'ada', space: 'sky', name: 'Skyline', role: 'owner' },
  { user: 'ada', space: 'bay', name: 'Bay Studio', role: 'reader' },
  { user: 'lee', space: 'sky', name: 'Skyline', role: 'editor' },
  { user: 'lee', space: 'bay', name: 'Bay Studio', role: 'owner' },
  { user: 'kim', space: 'bay', name: 'Bay Studio', role: 'reader' },
]
const change = z.strictObject({
  lane: z.enum(['open', 'active', 'done']),
  version: z.number().int().positive(),
})
const create = z.strictObject({ title: z.string().trim().min(1).max(100) })
const cursor = z.tuple([z.number().int().nonnegative(), z.string().min(1).max(100)])
export function range(space, after) {
  if (!after) return { space }
  const [created, id] = cursor.parse(JSON.parse(Buffer.from(after, 'base64url').toString('utf8')))
  return { space, $or: [{ created: { $lt: created } }, { created, _id: { $lt: id } }] }
}
export function encode(row) {
  return Buffer.from(JSON.stringify([row.created, row._id])).toString('base64url')
}

export async function register({ app, db, publish, subscribe }) {
  const issues = db.collection('issues')
  await issues.createIndex({ space: 1, created: -1, _id: -1 })
  const seed = [
    ['sky', 'Audit form labels', 'open'],
    ['sky', 'Review cursor pagination', 'active'],
    ['sky', 'Add keyboard controls', 'done'],
    ['bay', 'Publish design tokens', 'open'],
    ['bay', 'Review marketing copy', 'active'],
  ]
  for (const [i, [space, title, lane]] of seed.entries()) {
    await issues.updateOne(
      { _id: 'seed-' + i },
      { $setOnInsert: { space, title, lane, version: 1, created: i + 1 } },
      { upsert: true },
    )
  }
  app.use('/api/:user', (req, res, next) => {
    req.edges = memberships.filter((edge) => edge.user === req.params.user)
    if (!req.edges.length) return res.status(401).json({ error: 'Unknown demo member' })
    next()
  })
  app.get('/api/:user/spaces', (req, res) => res.json(req.edges))
  const root = '/api/:user/spaces/:space'
  app.use(root, (req, res, next) => {
    const edge = req.edges.find((e) => e.space === req.params.space)
    if (!edge) return res.status(403).json({ error: 'Not a member of this workspace' })
    if (!['GET', 'HEAD'].includes(req.method) && edge.role === 'reader')
      return res.status(403).json({ error: 'Read-only workspace' })
    req.space = edge.space
    next()
  })
  app.get(root + '/events', (req, res) => subscribe(req.space, res))
  app.get(root + '/issues', async (req, res) => {
    const { after, limit = '18' } = req.query
    const size = Number(limit)
    if (!Number.isInteger(size) || size < 1 || size > 100)
      return res.status(400).json({ error: 'Invalid page size' })
    let filter
    try {
      filter = range(req.space, after)
    } catch {
      return res.status(400).json({ error: 'Invalid cursor' })
    }
    const batch = await issues
      .find(filter)
      .sort({ created: -1, _id: -1 })
      .limit(size + 1)
      .toArray()
    const items = batch.slice(0, size)
    res.json({ items, next: batch.length > size ? encode(items.at(-1)) : null })
  })
  app.post(root + '/issues', async (req, res) => {
    const parsed = create.safeParse(req.body)
    if (!parsed.success) return res.status(422).json({ error: 'Use a title of 1 to 100 characters' })
    const row = {
      _id: randomUUID(),
      space: req.space,
      ...parsed.data,
      lane: 'open',
      version: 1,
      created: Date.now(),
    }
    await issues.insertOne(row)
    publish(req.space)
    res.status(201).json(row)
  })
  app.patch(root + '/issues/:id', async (req, res) => {
    const parsed = change.safeParse(req.body)
    if (!parsed.success) return res.status(422).json({ error: 'Provide a valid lane and version' })
    const { version, lane } = parsed.data
    const key = { space: req.space, _id: req.params.id }
    const item = await issues.findOneAndUpdate(
      { ...key, version },
      { $set: { lane }, $inc: { version: 1 } },
      { returnDocument: 'after' },
    )
    if (!item) {
      if (await issues.findOne(key))
        return res
          .status(409)
          .json({ error: 'A teammate changed this issue. The board has been refreshed.' })
      return res.status(404).json({ error: 'Issue not found' })
    }
    publish(req.space)
    res.json(item)
  })
}

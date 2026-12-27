import { MongoClient } from 'mongodb'
import express from 'express'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { register } from './project.mjs'

// Each kit has its own database and is intended for local study only.
export async function start({
  url = process.env.MONGO_URL,
  host = process.env.HOST || '127.0.0.1',
  port = Number(process.env.PORT || 3000),
  tests = false,
} = {}) {
  if (!url) throw Error('Set MONGO_URL or start the kit with Docker Compose.')
  const client = new MongoClient(url, { serverSelectionTimeoutMS: 8000 })
  await client.connect()
  const db = client.db()
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    res.set(
      'Content-Security-Policy',
      "default-src 'self'; style-src 'self' 'unsafe-inline'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'",
    )
    next()
  })
  app.use(express.json({ limit: '16kb' }))
  app.get('/health', async (req, res) => {
    await db.command({ ping: 1 })
    res.json({ ready: true })
  })
  const subscriptions = new Map()
  function subscribe(topic, res) {
    res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', 'X-Accel-Buffering': 'no' })
    res.flushHeaders()
    res.write(': connected\n\n')
    if (!subscriptions.has(topic)) subscriptions.set(topic, new Set())
    const set = subscriptions.get(topic)
    set.add(res)
    const pulse = setInterval(() => res.write(': ping\n\n'), 15000)
    res.once('close', () => {
      clearInterval(pulse)
      set.delete(res)
      if (!set.size) subscriptions.delete(topic)
    })
  }
  function publish(topic) {
    for (const res of subscriptions.get(topic) || []) res.write('data: changed\n\n')
  }
  let shutdown
  try {
    shutdown = await register({ app, db, publish, subscribe, tests })
    app.use(express.static(fileURLToPath(new URL('./dist', import.meta.url))))
    app.use((req, res) => res.status(404).json({ error: 'Not found' }))
    app.use((error, req, res, _next) => {
      if (res.headersSent) return res.end()
      if (error.status === 400) return res.status(400).json({ error: 'Invalid JSON' })
      console.error(error)
      res.status(500).json({ error: 'Something went wrong' })
    })
    const server = await new Promise((ok, fail) => {
      const s = app.listen(port, host, () => ok(s))
      s.on('error', fail)
    })
    app.emit('kit-ready', server.address().port)
    const close = async () => {
      for (const set of subscriptions.values()) for (const res of set) res.end()
      await new Promise((done) => server.close(done))
      await shutdown?.()
      await client.close()
    }
    return { server, close, db, origin: 'http://127.0.0.1:' + server.address().port }
  } catch (error) {
    await shutdown?.()
    await client.close()
    throw error
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { server, close } = await start()
  console.log('Listening on port ' + server.address().port)
  process.once('SIGTERM', close)
  process.once('SIGINT', close)
}

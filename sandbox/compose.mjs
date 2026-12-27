// Bounded classroom model of the two-service Compose blueprint. Never executes
// commands, creates containers or opens a real network socket.
export function compose(doc, { ready = true } = {}) {
  const web = doc?.services?.web ?? {},
    db = doc?.services?.mongo ?? {}
  const wait = web.depends_on?.mongo?.condition === 'service_healthy'
  const check = db.healthcheck?.test
  const probe = Array.isArray(check) && check.includes('mongosh') && check[0] === 'CMD'
  const dbUp = typeof db.image === 'string' && db.image.split(':')[0] === 'mongo'
  const healthy = ready && probe && dbUp
  const status = !web.build
    ? 'missing image'
    : wait && !probe
      ? 'invalid dependency'
      : wait && !healthy
        ? 'waiting'
        : 'running'
  let uri
  try {
    uri = new URL(web.environment?.MONGO_URL)
  } catch {}
  const connected =
    status === 'running' &&
    ready &&
    dbUp &&
    uri?.hostname === 'mongo' &&
    uri.protocol === 'mongodb:' &&
    Number(uri.port || 27017) === 27017
  const endpoints = []
  for (const [service, def] of Object.entries(doc?.services || {})) {
    for (const value of def.ports || []) {
      const [container, host, ip = '0.0.0.0'] = String(value).split(':').reverse()
      endpoints.push({ service, ip, host: Number(host), container: Number(container) })
    }
  }
  const disk = db.volumes?.map((v) => String(v).split(':')).find(([, dest]) => dest === '/data/db')?.[0]
  const durable = !!disk && Object.hasOwn(doc?.volumes || {}, disk)
  // Simulate replacing the database container with a fresh filesystem.
  const volumes = new Map()
  let filesystem = new Map()
  function open() {
    if (!durable) return filesystem
    if (!volumes.has(disk)) volumes.set(disk, new Map())
    return volumes.get(disk)
  }
  return {
    status,
    healthy,
    endpoints,
    connected,
    database: connected ? uri.pathname.slice(1) : null,
    insert(record) {
      if (!connected) throw Error('Cannot connect to mongo:27017')
      open().set(record.id, record)
    },
    recreate() {
      filesystem = new Map()
    },
    read(id) {
      return open().get(id)
    },
  }
}

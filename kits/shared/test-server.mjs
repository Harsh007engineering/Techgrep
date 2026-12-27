import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { start } from './server.mjs'

export function integration(name, run) {
  const mongo = process.env.MONGO_TEST_URL
  test(name, { skip: !mongo && 'Set MONGO_TEST_URL to run integration tests' }, async () => {
    const url = new URL(mongo)
    if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) throw Error('Tests use loopback only')
    const dbName = 'techgrep_test_' + randomUUID().replaceAll('-', '')
    url.pathname = '/' + dbName
    const instance = await start({ url: url.href, port: 0, host: '127.0.0.1', tests: true })
    const request = async (method, path, body, headers = {}) => {
      const res = await fetch(instance.origin + path, {
        method,
        body: JSON.stringify(body),
        headers: { 'content-type': 'application/json', ...headers },
      })
      const text = await res.text()
      return { status: res.status, body: text ? JSON.parse(text) : null, headers: res.headers }
    }
    try {
      await run(request, instance.db)
    } finally {
      try {
        if (instance.db.databaseName === dbName) await instance.db.dropDatabase()
      } finally {
        await instance.close()
      }
    }
  })
}

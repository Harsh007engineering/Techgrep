// Use the actual adapter in a browser, without relying on a second Vite
// process to deliver lesson assets. Production delivery is tested by npm test.
import { build } from 'esbuild'
import { basename } from 'node:path'
import assert from 'node:assert/strict'

const { outputFiles } = await build({
  entryPoints: ['src/runtime/adapter.ts'],
  bundle: true,
  write: false,
  outdir: 'memory',
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  loader: { '.txt': 'file' },
  publicPath: '/',
  assetNames: '[name]',
})
const files = new Map(outputFiles.map((file) => ['/' + basename(file.path), Buffer.from(file.contents)]))
for (const name of ['/adapter.js', '/page.txt', '/server.txt']) {
  assert(files.get(name)?.length > 0, 'Runtime asset unavailable: ' + name + '. Run npm run runtimes.')
}
const origin = 'http://127.0.0.1:4193'
export async function runtimePage(browser, issues) {
  const page = await browser.newPage()
  // Only route network URLs. WebKit also exposes the sandbox's blob:
  // worker requests to wildcard handlers, and those must load natively.
  await page.route(/^https?:\/\//, async (route) => {
    const { origin: site, pathname } = new URL(route.request().url())
    if (site !== origin) return route.abort('blockedbyclient')
    if (pathname === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"></head><body></body></html>',
      })
    if (!files.has(pathname)) return route.fulfill({ status: 404, body: 'Unknown runtime asset' })
    return route.fulfill({
      contentType: pathname.endsWith('.js')
        ? 'text/javascript; charset=utf-8'
        : 'text/plain; charset=utf-8',
      body: files.get(pathname),
    })
  })
  const report = (msg) => {
    issues.push(msg)
    console.error(msg)
  }
  page.on('requestfailed', (request) => {
    if (request.url().startsWith(origin))
      report('Runtime delivery failed for ' + request.url() + ' · ' + request.failure()?.errorText)
  })
  page.on('pageerror', (e) => report(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') report(m.text())
  })
  await page.goto(origin + '/')
  const registered = await page.evaluate(async () =>
    Object.keys((await import('/adapter.js')).RunnerRegistry),
  )
  assert(registered.length > 0, 'The grading adapter failed to register any runtimes')
  return page
}

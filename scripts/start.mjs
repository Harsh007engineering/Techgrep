// Launch the built app on a stable loopback origin. Keeping the same port
// between sessions is important for browser-local progress.
import { createServer } from 'node:http'
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, statSync, readdirSync, createReadStream } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { extname, resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { validateAssets } from './assets.mjs'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const temp = resolve('.cache/temp')
mkdirSync(temp, { recursive: true })
Object.assign(process.env, { TMPDIR: temp, TEMP: temp, TMP: temp, npm_config_cache: resolve('.cache/npm') })
const test = process.argv.includes('--smoke')
const host = '127.0.0.1'
const port = test ? 0 : Number(process.env.TECHGREP_PORT || 4173)
const windows = process.platform === 'win32'

function npm(cmd) {
  const command = windows ? process.env.ComSpec || 'cmd.exe' : 'npm'
  // Both commands are constants and never include shell input from the user.
  const args = windows ? ['/d', '/c', 'npm.cmd ' + cmd] : cmd.split(' ')
  const result = spawnSync(command, args, { stdio: 'inherit', windowsHide: true })
  if (result.error || result.status !== 0) throw result.error || Error('npm ' + cmd + ' failed')
}
function openBrowser(url) {
  if (test || process.env.TECHGREP_NO_OPEN === '1') return
  const [command, args] = windows
    ? ['rundll32.exe', ['url.dll,FileProtocolHandler', url]]
    : process.platform === 'darwin'
      ? ['open', [url]]
      : ['xdg-open', [url]]
  const browser = spawn(command, args, { detached: true, stdio: 'ignore', windowsHide: true })
  const fallback = () => console.warn('Open ' + url + ' in a browser.')
  browser.on('error', fallback)
  browser.on('exit', (code) => {
    if (code) fallback()
  })
  browser.unref()
}
function newer(file, time) {
  const meta = statSync(file)
  if (meta.isFile()) return meta.mtimeMs > time
  return readdirSync(file, { withFileTypes: true }).some(
    (item) =>
      !item.isSymbolicLink() &&
      !['node_modules', 'generated', '.cache', 'dist'].includes(item.name) &&
      newer(join(file, item.name), time),
  )
}
function prepare() {
  const entry = 'dist/index.html'
  const built = existsSync(entry) ? statSync(entry).mtimeMs : 0
  const inputs = [
    'src',
    'public',
    'index.html',
    'kits',
    'curriculum',
    'sandbox',
    'scripts/assets.mjs',
    'scripts/check-assets.mjs',
    'scripts/bundle.mjs',
    'scripts/kits.mjs',
    'package.json',
    'package-lock.json',
    'vite.config.ts',
  ]
  if (built && !inputs.some((file) => newer(file, built))) {
    try {
      validateAssets()
      return
    } catch (error) {
      console.warn('Rebuilding incomplete local assets.', error.message)
    }
  }
  if (!existsSync('node_modules/vite/bin/vite.js') || !existsSync('node_modules/.bin/tsc')) {
    console.log('Installing local dependencies…')
    npm('ci --no-audit --no-fund')
  }
  console.log('Building Techgrep…')
  npm('run build')
}

const types = {
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.yml': 'application/yaml',
  '.zip': 'application/zip',
  '.json': 'application/json',
}
const assets = new Map()
function catalog(folder, path = '') {
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    const file = join(folder, item.name)
    const route = path + '/' + item.name
    if (item.isDirectory()) catalog(file, route)
    if (item.isFile()) assets.set(route, file)
  }
}
const server = createServer((req, res) => {
  res.setHeader('X-Techgrep', 'local')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  if (req.headers.host !== host + ':' + server.address().port) {
    res.writeHead(403).end()
    return
  }
  if (!['GET', 'HEAD'].includes(req.method)) {
    res.writeHead(405).end()
    return
  }
  const path = req.url.split('?')[0]
  const file = assets.get(path) || (!extname(path) && assets.get('/index.html'))
  if (!file) {
    res.writeHead(404).end()
    return
  }
  res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
  if (req.method === 'HEAD') return res.end()
  createReadStream(file)
    .on('error', () => res.destroy())
    .pipe(res)
})
async function main() {
  const [major, minor] = process.versions.node.split('.').map(Number)
  if (major < 22 || (major === 22 && minor < 12))
    throw Error('Use Node.js 22.12 or newer. Node 24 is recommended.')
  if (!test && (!Number.isInteger(port) || port < 1 || port > 65535))
    throw Error('TECHGREP_PORT must be in the range 1–65535.')
  prepare()
  catalog('dist')
  try {
    server.listen(port, host)
    await once(server, 'listening')
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error
    const url = 'http://' + host + ':' + port + '/'
    const current = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(1500),
      redirect: 'error',
    }).catch(() => null)
    if (current?.headers.get('x-techgrep') === 'local') {
      console.log('Techgrep is already open at ' + url)
      openBrowser(url)
      return
    }
    throw Error('Port ' + port + ' is busy. Close the other local service or set TECHGREP_PORT.')
  }
  const base = 'http://' + host + ':' + server.address().port + '/'
  console.log('Techgrep is ready at ' + base)
  if (test) {
    try {
      for (const path of [
        '',
        'tracks',
        'tracks/full-stack-web-dev/day-90',
        'x-ray/git',
        'progress',
        'mark.svg',
        'kits/pulseboard.zip',
        'kits/beaconwatch.zip',
      ]) {
        const res = await fetch(base + path)
        assert.equal(res.status, 200, path)
        const bytes = await res.arrayBuffer()
        assert(bytes.byteLength > 50, path)
        if (!extname(path)) assert(new TextDecoder().decode(bytes).includes('<div id="root">'))
      }
      assert.equal((await fetch(base + 'package.json')).status, 404)
      console.log('PASS launcher smoke test · static assets, deep links and both kits')
    } finally {
      server.close()
    }
    return
  }
  console.log('Keep this window open while learning. Press Ctrl+C to stop.')
  openBrowser(base)
  process.once('SIGINT', () => server.close())
  process.once('SIGTERM', () => server.close())
}
main().catch((err) => {
  console.error(err.message)
  server.close()
  process.exitCode = 1
})

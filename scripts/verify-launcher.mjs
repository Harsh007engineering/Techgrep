import { spawn } from 'node:child_process'
import { createServer } from 'node:net'
import { once } from 'node:events'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'

const cache = resolve('.cache')
const temp = resolve(cache, 'temp')
mkdirSync(temp, { recursive: true })
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve(cache, 'pw')
Object.assign(process.env, { TMP: temp, TEMP: temp, TMPDIR: temp })
const pick = createServer()
pick.listen(0, '127.0.0.1')
await once(pick, 'listening')
const port = pick.address().port
pick.close()
await once(pick, 'close')
const base = 'http://127.0.0.1:' + port + '/'

function launch() {
  const child = spawn(process.execPath, ['scripts/start.mjs'], {
    windowsHide: true,
    env: { ...process.env, TECHGREP_PORT: String(port), TECHGREP_NO_OPEN: '1' },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  let logs = ''
  child.stdout.setEncoding('utf8')
  child.stdout.on('data', (text) => {
    logs += text
  })
  const ended = once(child, 'exit')
  return {
    started: async () => {
      const end = Date.now() + 180000
      while (!logs.includes('Techgrep is ready at ' + base)) {
        if (child.exitCode !== null || Date.now() > end) throw Error('Startup failed. ' + logs)
        await new Promise((resolve) => setTimeout(resolve, 200))
      }
    },
    reused: async () => {
      const [status] = await ended
      assert.equal(status, 0)
      assert(logs.includes('already open at ' + base), logs)
    },
    stop: async () => {
      if (child.exitCode === null) child.kill('SIGTERM')
      await ended
    },
  }
}

let app = launch()
let browser
try {
  await app.started()
  browser = await chromium.launch()
  const page = await browser.newPage()
  const issues = []
  page.on('pageerror', (e) => issues.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') issues.push(m.text())
  })
  const path = 'tracks/full-stack-web-dev/day-01'
  const res = await page.goto(base + path)
  assert.equal(res.headers()['x-techgrep'], 'local')
  await page.getByRole('button', { name: 'Click button' }).click()
  await page.locator('.prediction').last().click()
  await page.frameLocator('iframe[title="Live preview"]').locator('#story').waitFor()
  await page.getByLabel('Flag for review').click()
  await launch().reused()
  await app.stop()
  app = launch()
  await app.started()
  await page.reload()
  await page.frameLocator('iframe[title="Live preview"]').locator('#story').waitFor()
  assert.equal(await page.getByLabel('Flag for review').getAttribute('aria-pressed'), 'true')
  await page.goto(base + 'tracks/full-stack-web-dev/day-56')
  await page.getByRole('button', { name: 'Step', exact: true }).click()
  await page.locator('.prediction').first().click()
  await page.locator('.console').getByText('POST /labels', { exact: false }).first().waitFor()
  assert.deepEqual(issues, [])
  console.log(
    'PASS launcher · app in Chromium, same-port reuse, restart, saved state, HTML and API runtimes',
  )
} finally {
  await browser?.close()
  await app.stop()
}

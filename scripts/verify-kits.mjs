import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { pathToFileURL } from 'node:url'
import { unzipSync } from 'fflate'
import { parse } from 'yaml'
import { chromium } from 'playwright'
import { compose } from '../sandbox/compose.mjs'
import { workflow } from '../sandbox/workflow.mjs'

const cache = resolve('.cache')
for (const name of ['temp', 'mongodb', 'npm', 'kit-check'])
  mkdirSync(join(cache, name), { recursive: true })
mkdirSync('artifacts', { recursive: true })
Object.assign(process.env, {
  MONGOMS_DOWNLOAD_DIR: join(cache, 'mongodb'),
  MONGOMS_PREFER_GLOBAL_PATH: 'false',
  TMP: join(cache, 'temp'),
  TEMP: join(cache, 'temp'),
  TMPDIR: join(cache, 'temp'),
  npm_config_cache: join(cache, 'npm'),
})
process.env.PLAYWRIGHT_BROWSERS_PATH ||= join(cache, 'pw')
const { MongoMemoryServer } = await import('mongodb-memory-server-core')
const select = process.argv[2]
const all = ['pulseboard', 'beaconwatch'].filter((slug) => !select || slug === select)
assert(all.length > 0, 'Choose pulseboard or beaconwatch')
const mongo = await MongoMemoryServer.create({
  instance: { ip: '127.0.0.1', args: ['--wiredTigerCacheSizeGB', '0.25'] },
})
const npm = (cwd, args) =>
  new Promise((ok, fail) => {
    const child = spawn(process.execPath, [process.env.npm_execpath, ...args], {
      cwd,
      stdio: 'inherit',
      env: { ...process.env, MONGO_TEST_URL: mongo.getUri() },
      windowsHide: true,
    })
    child.on('error', fail)
    child.on('close', (code) =>
      code === 0 ? ok() : fail(Error('npm ' + args.join(' ') + ' exited ' + code)),
    )
  })
const issues = []
function observe(page) {
  page.on('pageerror', (error) => issues.push(error.message))
  page.on('console', (msg) => {
    // A rejected stale update is an expected part of the two-tab scenario.
    if (
      msg.type() === 'error' &&
      !(
        msg.text().startsWith('Failed to load resource:') &&
        msg.text().includes('409') &&
        msg.location().url.includes('/issues/')
      )
    )
      issues.push(msg.text())
  })
}
async function pulse(page, origin) {
  const second = await page.context().newPage()
  observe(second)
  await Promise.all(
    [page, second].map(async (p) => {
      await p.goto(origin)
      await p.getByText('● Live').waitFor()
    }),
  )
  await page.getByLabel('Issue title').fill('Coordinate the release')
  await page.getByText('Add issue', { exact: true }).click()
  const issue = (p, lane) =>
    p.locator('[data-lane=' + lane + '] article').filter({ hasText: 'Coordinate the release' })
  await issue(second, 'open').waitFor()
  await page.getByText('Pause live sync').click()
  await page.getByText('Sync paused').waitFor()
  await issue(second, 'open').dragTo(second.locator('[data-lane=active]'))
  await issue(second, 'active').getByText(/v2$/).waitFor()
  await issue(page, 'open').locator('select').selectOption('done')
  await page
    .getByRole('alert')
    .getByText(/teammate changed/)
    .waitFor()
  await issue(page, 'active').waitFor()
  await page.getByText('Resume live sync').click()
  await issue(page, 'active').locator('select').selectOption('done')
  await issue(second, 'done').getByText(/v3$/).waitFor()
  await page.screenshot({ path: 'artifacts/kit-pulseboard.png' })
  await page.getByLabel('Workspace').selectOption('bay')
  await page.getByText(/You can read this workspace/).waitFor()
  assert.equal(await page.locator('article select').count(), 0)
  await second.close()
}
async function beacon(page, origin) {
  await page.goto(origin)
  await page.getByText('● Live').waitFor()
  const api = page.locator('article').filter({ hasText: 'Public API' })
  await api.getByText('Operational').waitFor()
  const publicView = await page.context().newPage()
  observe(publicView)
  await publicView.goto(origin + '/?view=public')
  await publicView.getByText('● Live').waitFor()
  assert.equal(await publicView.getByRole('button').count(), 0)
  for (let n = 0; n < 3; n++) await api.getByText('Fail check').click()
  await api.getByText('Incident', { exact: true }).waitFor()
  await publicView.getByText('Incident', { exact: true }).waitFor()
  await page
    .getByText(/opened/)
    .first()
    .waitFor()
  await page.screenshot({ path: 'artifacts/kit-beaconwatch.png' })
  for (let n = 0; n < 2; n++) await api.getByText('Pass check').click()
  await api.getByText('Operational').waitFor()
  await page
    .getByText(/resolved/)
    .first()
    .waitFor()
  await publicView
    .getByText(/resolved/)
    .first()
    .waitFor()
  await publicView.close()
  await page.getByLabel('Monitor name').fill('Docs EU')
  await page.getByLabel('Target').selectOption('docs')
  await page.getByText('Add monitor').click()
  const docs = page.locator('article').filter({ hasText: 'Docs EU' })
  await docs.getByText('Pause').click()
  await docs.getByText('Resume').waitFor()
  await docs.getByText('Remove').click()
  await docs.getByText('Confirm removal').click()
  await docs.waitFor({ state: 'detached' })
}
let browser
try {
  browser = await chromium.launch()
  for (const slug of all) {
    const root = join(cache, 'kit-check')
    const cwd = join(root, slug)
    const files = unzipSync(readFileSync('public/kits/' + slug + '.zip'))
    for (const [path, data] of Object.entries(files)) {
      const dest = resolve(root, path)
      assert(dest.startsWith(cwd + sep))
      mkdirSync(dirname(dest), { recursive: true })
      writeFileSync(dest, data)
    }
    const blueprint = parse(readFileSync(join(cwd, 'docker-compose.yml'), 'utf8'))
    const cold = compose(blueprint, { ready: false }),
      warm = compose(blueprint)
    assert.equal(cold.status, 'waiting')
    assert.equal(warm.database, slug)
    assert.deepEqual(warm.endpoints, [
      { service: 'web', ip: '127.0.0.1', host: slug === 'pulseboard' ? 3080 : 3081, container: 3000 },
    ])
    warm.insert({ id: 1 })
    warm.recreate()
    assert.equal(warm.read(1).id, 1)
    const ci = workflow(parse(readFileSync(join(cwd, '.github/workflows/checks.yml'), 'utf8')))
    assert.equal(ci.status, 'passed')
    assert.deepEqual(
      ci.steps.map((s) => s.task),
      ['checkout', 'node', 'install', 'lint', 'test', 'build', 'image'],
    )
    await npm(cwd, ['ci', '--prefer-offline', '--no-audit', '--no-fund'])
    await npm(cwd, ['run', 'lint'])
    await npm(cwd, ['test'])
    await npm(cwd, ['run', 'build'])
    const { start } = await import(pathToFileURL(join(cwd, 'server.mjs')).href)
    const instance = await start({ url: mongo.getUri(slug), port: 0, host: '127.0.0.1', tests: false })
    const context = await browser.newContext({ viewport: { width: 1240, height: 860 } })
    try {
      const { origin } = instance
      assert.equal((await fetch(origin + '/health')).status, 200)
      const page = await context.newPage()
      page.setDefaultTimeout(7500)
      observe(page)
      await (slug === 'pulseboard' ? pulse : beacon)(page, origin)
      await page.setViewportSize({ width: 380, height: 820 })
      await page.screenshot({ path: 'artifacts/kit-' + slug + '-mobile.png', fullPage: true })
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      assert.deepEqual(issues, [])
      console.log('PASS ' + slug + ' · packaged app, database, lint, tests, build, API, UI & stream')
    } finally {
      await context.close()
      await instance.close()
    }
  }
} finally {
  await browser?.close()
  await mongo.stop()
}

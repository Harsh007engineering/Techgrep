import AxeBuilder from '@axe-core/playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
const { chromium } = await import('playwright')
const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const browser = await chromium.launch()
const failures = []
const names = [
  '',
  'handbook',
  'handbook/full-stack-web-dev',
  'handbook/full-stack-web-dev/intro-to-html',
  'handbook/full-stack-web-dev/flexbox-in-css',
  'handbook/full-stack-web-dev/asynchronous-javascript',
  'handbook/full-stack-web-dev/routing-in-expressjs',
  'handbook/full-stack-web-dev/mongodb-query-operators-filtering',
  'playground',
  'tracks',
  'tracks/full-stack-web-dev',
  'progress',
  'x-ray',
  ...['layout', 'dom', 'git', 'loop', 'react', 'http', 'mongo'].map((name) => 'x-ray/' + name),
  ...[1, 2, 12, 15, 24, 32, 33, 46, 51, 55, 65, 68, 70, 76, 80, 83, 89, 90].map(
    (n) => 'tracks/full-stack-web-dev/day-' + String(n).padStart(2, '0'),
  ),
]
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  async function check(label) {
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    for (const { id, nodes, help } of result.violations) {
      failures.push({
        label,
        id,
        help,
        count: nodes.length,
        nodes: nodes.map((n) => ({ target: n.target, summary: n.failureSummary })),
      })
      console.log('ISSUE', label, id, nodes.length, nodes[0].target, nodes[0].failureSummary?.slice(0, 200))
    }
  }
  for (const mode of ['light', 'dark', 'reading']) {
    await page.setViewportSize(
      mode === 'dark' ? { width: 390, height: 844 } : { width: 1400, height: 960 },
    )
    await page.goto(server.resolvedUrls.local[0])
    await page.evaluate((s) => {
      localStorage.clear()
      localStorage.setItem('techgrep:theme', s)
    }, mode)
    for (const path of names) {
      await page.goto(server.resolvedUrls.local[0] + path)
      await page.locator('main h1').waitFor()
      if (path.startsWith('x-ray/')) await page.locator('.xray-body').waitFor()
      await page.evaluate(() => document.fonts.ready)
      const label = mode + '/' + path
      await check(label)
      if (!path) {
        for (const name of ['Local profile and backups', 'Search Techgrep']) {
          await page.getByLabel(name, { exact: true }).click()
          await page.locator('dialog').waitFor()
          await check(label + name)
          await page.keyboard.press('Escape')
        }
      }
      if (path.endsWith('day-01')) {
        await page.locator('.quiz-option').first().click()
        await page.locator('.task-check input').first().check()
        await check(label + '/practiced')
      }
    }
  }
  mkdirSync('artifacts', { recursive: true })
  writeFileSync('artifacts/accessibility.json', JSON.stringify(failures, null, 2))
  console.log('Axe findings:', failures.length, 'across', 3 * (names.length + 3), 'page states')
  if (failures.length) process.exitCode = 1
} finally {
  await browser.close()
  await server.close()
}

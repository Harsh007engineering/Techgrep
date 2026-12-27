import AxeBuilder from '@axe-core/playwright'
import { preview } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { lessons } from '../curriculum/full-stack-web-dev/index.ts'
process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
const server = await preview({ preview: { host: '127.0.0.1', port: 4188, open: false } })
const browser = await chromium.launch()
const failures = []
const names = [
  '',
  'tracks',
  'tracks/full-stack-web-dev',
  'progress',
  'x-ray',
  ...['layout', 'dom', 'git', 'loop', 'react', 'http', 'mongo'].map((name) => 'x-ray/' + name),
  ...[1, 2, 21, 23, 28, 29, 30, 31, 37, 42, 43, 46, 47, 53, 54, 70, 83, 90].map(
    (n) => 'tracks/full-stack-web-dev/day-' + String(n).padStart(2, '0'),
  ),
]
try {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await context.newPage()
  async function check(label) {
    // Lessons intentionally contain broken examples. The host UI owns its
    // navigation and editor, while iframe content is graded in each lesson.
    const result = await new AxeBuilder({ page })
      .exclude('iframe')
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
  for (const mode of ['light', 'dark']) {
    await page.setViewportSize(
      mode === 'light' ? { width: 1400, height: 960 } : { width: 390, height: 844 },
    )
    await page.goto(server.resolvedUrls.local[0])
    await page.evaluate((s) => {
      localStorage.clear()
      localStorage.setItem('techgrep:theme', s)
    }, mode)
    for (const path of names) {
      await page.goto(server.resolvedUrls.local[0] + path)
      await page.locator('main h1').waitFor()
      if (path.startsWith('x-ray/') || path.includes('day-')) await page.locator('.xray-body').waitFor()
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
        await page.getByText('Click button').click()
        await page.locator('.prediction').nth(lessons[0].predict[3]).click()
        await page.frameLocator('.frame-area iframe').locator('#story').waitFor()
        await check(label + '/editor')
        await page.getByLabel('Hints', { exact: true }).click()
        await page.getByText('Conceptual nudge').click()
        await check(label + '/hints')
      }
    }
  }
  mkdirSync('artifacts', { recursive: true })
  writeFileSync('artifacts/accessibility.json', JSON.stringify(failures, null, 2))
  console.log('Axe findings:', failures.length, 'across', 2 * (names.length + 4), 'page states')
  if (failures.length) process.exitCode = 1
} finally {
  await browser.close()
  await server.close()
}

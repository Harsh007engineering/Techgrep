import { test, expect, type Page } from '@playwright/test'

const models = ['layout', 'git', 'loop', 'dom', 'react', 'http', 'mongo']
const landing = [
  '',
  'tracks',
  'tracks/full-stack-web-dev',
  'progress',
  'x-ray',
  ...models.map((m) => 'x-ray/' + m),
]
const sampleDays = [1, 10, 15, 24, 32, 33, 46, 51, 58, 65, 68, 70, 76, 80, 83, 89, 90]

function collectErrors(page: Page) {
  const issues: string[] = []
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text())
  })
  return issues
}

async function stable(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => {})))
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
}

async function checkLayout(page: Page, path: string) {
  await stable(page)
  const problems = await page.evaluate(() => {
    const out: string[] = []
    const top = document.documentElement
    if (top.scrollWidth > innerWidth + 1) out.push('Page overflow: ' + top.scrollWidth + ' > ' + innerWidth)
    for (const el of document.querySelectorAll<HTMLElement>(
      '.topbar,.day-bar,.lesson-hero,.example-card,.mistake-card,.task-card,.quiz-card,.complete-card,.track-card,.xray-body,.cells,.phase',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        out.push(el.className + ' overflow ' + el.scrollWidth + '/' + el.clientWidth)
    }
    return out
  })
  expect.soft(problems, path).toEqual([])
}

for (const [view, width, height] of [
  ['desktop', 1440, 960],
  ['tablet', 900, 1030],
  ['mobile', 390, 844],
] as const) {
  for (const mode of ['light', 'dark', 'reading']) {
    test(`Layout audit · ${view} · ${mode}`, async ({ page }) => {
      test.setTimeout(180000)
      const issues = collectErrors(page)
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((theme) => {
        if (window.top === window) localStorage.setItem('techgrep:theme', theme)
      }, mode)

      for (const path of landing) {
        await page.goto('/' + path)
        await expect(page.locator('main h1')).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
        await checkLayout(page, `${view}-${mode}-${path || 'home'}`)
      }
      for (const day of sampleDays) {
        const slug = String(day).padStart(2, '0')
        await page.goto('/tracks/full-stack-web-dev/day-' + slug)
        await expect(page.locator('main h1')).toBeVisible()
        await checkLayout(page, `${view}-${mode}-day-${slug}`)
      }
      expect(issues).toEqual([])
    })
  }
}

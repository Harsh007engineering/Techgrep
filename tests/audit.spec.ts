import { test, expect, type Page } from '@playwright/test'
import { errors, begin, replaceDraft } from './learner'
import { two } from '../src/types'
const models = ['layout', 'git', 'loop', 'dom', 'react', 'http', 'mongo']
const landing = [
  '',
  'tracks',
  'tracks/full-stack-web-dev',
  'progress',
  'x-ray',
  ...models.map((m) => 'x-ray/' + m),
]
const scenes = [1, 10, 13, 32, 51, 68, 70, 75, 80, 83, 89, 90]

async function stable(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(Array.from(document.images, (img) => img.decode().catch(() => {})))
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
  })
}

async function inspect(page: Page, path: string) {
  await stable(page)
  const broken = await page.evaluate(() => {
    const problems: string[] = []
    const top = document.documentElement
    if (top.scrollWidth > innerWidth + 1) problems.push('Page: ' + top.scrollWidth + ' > ' + innerWidth)
    for (const el of document.querySelectorAll<HTMLElement>(
      '.topbar,.day-bar,.subbar,.work-tools,.mission,.visualizer,.model-panel,.track-card,.xray-body,.test-body,.cells,.phase,.client,.palette-input',
    )) {
      if (el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        problems.push(el.className + ' scrolls ' + el.scrollWidth + '/' + el.clientWidth)
    }
    for (const sel of ['.cm-editor', '.output', '.frame-area iframe']) {
      const el = document.querySelector<HTMLElement>(sel)
      if (el && el.clientHeight < 130) problems.push(sel + ' height ' + el.clientHeight)
    }
    for (const sel of ['.work-tools', '.subbar.tabs', '.topbar']) {
      const el = document.querySelector(sel)
      if (!el) continue
      const controls = [...el.querySelectorAll('button,a')].filter((b) => b.clientWidth)
      for (let i = 0; i < controls.length; i++) {
        const a = controls[i].getBoundingClientRect()
        for (const item of controls.slice(i + 1)) {
          const b = item.getBoundingClientRect()
          if (
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2
          )
            problems.push(sel + ' control overlap ' + controls[i].textContent + ' / ' + item.textContent)
        }
      }
    }
    return problems
  })
  expect.soft(broken, path).toEqual([])
  if ((await page.locator('.output').count()) && page.viewportSize()!.width < 801) {
    await page.locator('.output').scrollIntoViewIfNeeded()
    await stable(page)
    await page.screenshot({ path: 'artifacts/audit/' + path + '-workspace.png', animations: 'disabled' })
  } else await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({
    path: 'artifacts/audit/' + path + '.png',
    fullPage: true,
    animations: 'disabled',
  })
}
for (const [view, width, height] of [
  ['desktop', 1440, 960],
  ['mobile', 390, 844],
  ['tablet', 900, 1030],
] as const) {
  for (const mode of ['light', 'dark'])
    test('Visual audit · ' + view + ' · ' + mode, async ({ page }) => {
      test.setTimeout(180000)
      const issues = errors(page)
      const prefix = view + '-' + mode + '-'
      await page.setViewportSize({ width, height })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.addInitScript((theme) => {
        if (window.top === window) localStorage.setItem('techgrep:theme', theme)
      }, mode)
      for (const path of landing) {
        await page.goto('/' + path)
        await expect(page.locator('main h1')).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', mode)
        if (!path || path === 'tracks') {
          await expect(page.locator('article.track-card .planned')).toHaveCount(3)
          await expect(page.locator('article.track-card a')).toHaveCount(0)
        }
        if (path === 'tracks/full-stack-web-dev') {
          await expect(page.locator('.phase')).toHaveCount(6)
          await expect(page.locator('.day-row')).toHaveCount(90)
          await page.locator('.phase summary').last().click()
          await expect(page.locator('.pr-head')).toHaveCount(2)
        }
        if (path.startsWith('x-ray/')) await expect(page.locator('.xray-body')).toBeVisible()
        await inspect(page, prefix + (path.replaceAll('/', '-') || 'home'))
      }
      for (const day of view === 'tablet' ? [1, 10, 13, 32, 51, 70, 83, 90] : scenes) {
        const l = await begin(page, day)
        await replaceDraft(page, l.solution)
        await expect(page.locator('.cm-editor')).toBeVisible()
        await page.waitForTimeout(580)
        await expect(page.locator('.runtime-status')).toHaveCount(0, { timeout: 12000 })
        await expect(page.locator('.console.failure')).toHaveCount(0)
        if (['react', 'mern', 'html', 'tailwind', 'dom'].includes(l.runner)) {
          await expect(page.frameLocator('.frame-area iframe').locator('#lab')).toBeVisible()
        } else await expect(page.locator('.output .console')).toBeVisible()
        await inspect(page, prefix + 'day-' + two(day))
      }
      expect(issues).toEqual([])
    })
}

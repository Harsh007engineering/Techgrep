import { test, expect, type Page } from '@playwright/test'
import { lessons } from '../curriculum/full-stack-web-dev'

export function errors(page: Page) {
  const list: string[] = []
  page.on('pageerror', (error) => list.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') list.push(msg.text())
  })
  return list
}

test('catalog to verified solution, preferences and bookmarks survive reload', async ({ page }) => {
  const issues = errors(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Full-Stack/ }).first()).toBeVisible()
  await page.getByText('View all tracks').click()
  await expect(page.locator('.track-card')).toHaveCount(4)
  await expect(page.locator('article.track-card .planned')).toHaveCount(3)
  await page.locator('.available').click()
  await page.getByRole('link', { name: 'Start learning' }).click()
  await expect(page.getByRole('button', { name: 'Run tests' })).toBeDisabled()
  await page.getByRole('button', { name: 'Click button' }).click()
  await page.getByText(lessons[0].predict[2], { exact: true }).click()
  const editor = page.locator('.cm-content')
  await expect(editor).toBeVisible()
  await page.getByRole('button', { name: 'Run tests' }).click()
  await expect(page.locator('.assertion.failure').first()).toBeVisible()
  await editor.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText(lessons[0].solution)
  await page.keyboard.press('Control+Enter')
  await expect(page.getByText('All checks passed')).toBeVisible()
  await page.getByRole('button', { name: 'Flag for review' }).click()
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.reload()
  await expect(page.getByText('Solved cleanly', { exact: true })).toBeAttached()
  await expect(page.getByRole('button', { name: 'Flag for review' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(editor).toContainText('<article')
  await expect(page.frameLocator('iframe[title="Live preview"]').locator('main article h1')).toHaveText(
    'Mountain light',
  )
  await page.keyboard.press('Control+k')
  await page.getByPlaceholder('Search tracks, days and X-Rays').fill('progress')
  await page.keyboard.press('Enter')
  await expect(page.locator('.cell.flag.clean')).toHaveCount(1)
  expect(issues).toEqual([])
})

for (const [name, width, height] of [
  ['desktop', 1440, 1000],
  ['phone', 390, 844],
] as const)
  test('landing and mission at ' + name, async ({ page }) => {
    const issues = errors(page)
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: 'artifacts/home-' + name + '.png', fullPage: true })
    await page.getByRole('link', { name: 'Start learning' }).click()
    await expect(page.locator('.visualizer')).toBeVisible()
    await page.screenshot({ path: 'artifacts/mission-' + name + '.png', fullPage: true })
    await page.getByRole('button', { name: 'Click button' }).click()
    await page.getByText(lessons[0].predict[2], { exact: true }).click()
    await expect(page.frameLocator('iframe').locator('#story')).toBeVisible()
    await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await page.screenshot({ path: 'artifacts/studio-' + name + '.png', fullPage: true })
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    expect(issues).toEqual([])
  })

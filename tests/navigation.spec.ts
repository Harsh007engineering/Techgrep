import { test, expect, type Page } from '@playwright/test'
import { lessons } from '../curriculum/full-stack-web-dev'

function collectErrors(page: Page) {
  const issues: string[] = []
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text())
  })
  return issues
}

test('Search palette finds planned tracks, topics, and day lessons', async ({ page }) => {
  const issues = collectErrors(page)
  await page.setViewportSize({ width: 375, height: 780 })
  await page.goto('/')
  await page.keyboard.press('Control+k')
  const search = page.getByPlaceholder('Search tracks, days and X-Rays')
  await search.fill('Python')
  await expect(page.locator('.palette .chosen small')).toHaveText('Planned')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/tracks#python$/)
  await expect(page.locator('article[data-selected=true]')).toBeFocused()
  await expect(page.locator('article[data-selected=true] a')).toHaveCount(0)

  await page.keyboard.press('Control+k')
  await search.fill('Day 05')
  await search.press('Enter')
  await expect(page.locator('main h1')).toHaveText(lessons[4].title)
  await expect(page).toHaveTitle('Day 05 · ' + lessons[4].title + ' · Techgrep')

  await page.getByRole('link', { name: 'Next day' }).click()
  await expect(page).toHaveTitle('Day 06 · ' + lessons[5].title + ' · Techgrep')

  await page.goto('/x-ray/unknown')
  await expect(page.locator('main h1')).toHaveText('Page unavailable')
  await page.getByText('Browse tracks').click()
  await expect(page.locator('.track-card')).toHaveCount(4)
  expect(issues).toEqual([])
})

test('Roadmap lists all 6 phases and 90 days and filters live by topic', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/tracks/full-stack-web-dev')
  await expect(page.locator('.phase')).toHaveCount(6)
  await expect(page.locator('.day-row')).toHaveCount(90)

  const filter = page.getByLabel('Filter lessons or topics')
  await filter.fill('AbortController')
  const count = await page.locator('.day-row').count()
  expect(count).toBeGreaterThanOrEqual(1)
  expect(count).toBeLessThan(90)
  await expect(page.locator('.day-row', { hasText: '32' })).toBeVisible()

  await filter.fill('nonexistent-xyz-topic')
  await expect(page.locator('.day-row')).toHaveCount(0)
  await expect(page.locator('.empty')).toContainText('No lessons matched')

  await filter.fill('')
  await expect(page.locator('.day-row')).toHaveCount(90)
  expect(issues).toEqual([])
})

test('Theme toggle persists between reloads', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByLabel('Switch to dark mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(issues).toEqual([])
})

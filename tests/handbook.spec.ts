import { test, expect, type Page } from '@playwright/test'

function collectErrors(page: Page) {
  const issues: string[] = []
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text())
  })
  return issues
}

test('Home highlights the Ultimate Web Development Handbook and links all 4 parts', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/')
  await expect(page.getByRole('link', { name: /Open Handbook/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /Live Playground/i })).toBeVisible()
  await expect(page.locator('.home-hb-card')).toHaveCount(4)
  expect(issues).toEqual([])
})

test('Handbook index lists all 81 chapters and filters by part and search', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/handbook')
  await expect(page.locator('main h1')).toHaveText('The Ultimate Web Development Handbook')
  await expect(page.locator('.hb-card')).toHaveCount(81)

  await page.getByRole('tab', { name: /HTML5/ }).click()
  await expect(page.locator('.hb-card')).toHaveCount(18)

  await page.getByRole('tab', { name: /Backend/ }).click()
  await expect(page.locator('.hb-card')).toHaveCount(15)

  await page.getByRole('tab', { name: /All/ }).click()
  await page.getByLabel('Search handbook chapters').fill('Flexbox')
  await expect(page.locator('.hb-card')).toHaveCount(1)
  await expect(page.locator('.hb-card')).toContainText('Flexbox in CSS')
  expect(issues).toEqual([])
})

test('HTML chapter renders sandboxed live preview and inline code runner drawer', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/handbook/intro-to-html')
  await expect(page.locator('main h1')).toHaveText('Introduction to HTML')
  const frame = page.locator('.runner-iframe').first()
  await expect(frame).toHaveAttribute('sandbox', 'allow-scripts')

  // Inline code card runner expands cleanly
  const runBtn = page.locator('.hb-run-btn').first()
  await runBtn.click()
  await expect(page.locator('.hb-run-wrapper.expanded .runner-card')).toBeVisible()

  // Progress toggle persists
  await page.getByRole('button', { name: /Mark chapter complete/i }).first().click()
  await expect(page.locator('.day-bar .solved')).toContainText('Completed')
  expect(issues).toEqual([])
})

test('JavaScript localStorage chapter executes live and populates storage inspector', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/handbook/working-with-localstorage')
  await expect(page.locator('.runner-console')).toContainText('storedUser.name: Harry')
  await page.getByRole('tab', { name: /localStorage/ }).click()
  await expect(page.locator('.mongo-col-panel')).toContainText('"username": "haris"')
  expect(issues).toEqual([])
})

test('Express routing chapter simulates HTTP requests and dynamic params/query', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/handbook/routing-in-expressjs')
  await expect(page.locator('.http-body')).toContainText('You searched for node')

  await page.getByRole('button', { name: 'GET /user/:id' }).click()
  await expect(page.locator('.http-status')).toContainText('HTTP 200')
  await expect(page.locator('.http-body')).toContainText('User ID is 42')
  expect(issues).toEqual([])
})

test('MongoDB chapter executes real mingo queries against pre-seeded school DB', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/handbook/mongodb-query-operators-filtering')
  await expect(page.locator('.runner-console')).toContainText('Fatima')
  await page.getByRole('tab', { name: /Collections/ }).click()
  await expect(page.locator('.mongo-col-panel')).toContainText('Ali')
  expect(issues).toEqual([])
})

test('Playground loads presets across modes and 90-day lessons link to Handbook', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/playground?preset=mongodb-create-and-read')
  await expect(page.locator('.runner-console')).toContainText('Priya')

  await page.locator('#pg-preset').selectOption('flexbox-in-css')
  await expect(page.locator('.runner-iframe')).toBeVisible()

  await page.goto('/tracks/full-stack-web-dev/day-01')
  await expect(page.locator('.hb-lesson-strip')).toContainText('Introduction to HTML')
  expect(issues).toEqual([])
})

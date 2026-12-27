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

test('Backup export, validation, restore, and legacy v1 migration work end to end', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/tracks/full-stack-web-dev/day-01')
  await page.locator('.quiz-card').first().locator('.quiz-option').nth(lessons[0].questions[0].correct).click()
  await page.getByRole('button', { name: /Mark day 01 complete/i }).click()
  await page.getByLabel('Flag for review').click()
  await page.getByRole('link', { name: 'Next day' }).click()
  await expect(page.locator('main h1')).toHaveText(lessons[1].title)

  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page.getByText('Resume day 02')).toBeVisible()

  const profile = page.getByLabel('Local profile and backups')
  await profile.click()
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByText('Export JSON').click()])
  const backupPath = await download.path()

  await page.evaluate(() => localStorage.clear())
  await page.goto('/progress')
  await expect(page.locator('.cell.clean')).toHaveCount(0)

  await profile.click()
  const input = page.locator('input[type=file]')
  for (const bad of [
    '{"track":"other","version":2,"days":{}}',
    '{"track":"full-stack-web-dev","version":9,"days":{}}',
    '{"track":"full-stack-web-dev","version":2,"days":{"91":{"completed":true}}}',
    '{"track":"full-stack-web-dev","version":2,"days":{"1":{"answers":{"0":99}}}}',
  ]) {
    await input.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(bad) })
    await expect(page.getByRole('status')).toContainText('Select a Techgrep backup export')
    await expect(page.getByText('Replace progress')).toHaveCount(0)
  }

  // Test v2 restore.
  await input.setInputFiles(backupPath!)
  await expect(page.getByText('Replace progress')).toBeVisible()
  await page.getByText('Replace progress').click()
  await expect(page.getByRole('status')).toHaveText('Backup restored.')
  await page.keyboard.press('Escape')
  await expect(page.locator('.cell.clean.flag')).toHaveCount(1)

  // Test graceful v1 migration.
  await profile.click()
  await input.setInputFiles({
    name: 'legacy.json',
    mimeType: 'application/json',
    buffer: Buffer.from(
      JSON.stringify({
        version: 1,
        track: 'full-stack-web-dev',
        last: 4,
        days: { 3: { solved: 'clean', flagged: true } },
      }),
    ),
  })
  await page.getByText('Replace progress').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.cell.clean.flag')).toHaveCount(1)
  expect(issues).toEqual([])
})

test('Completion and bookmarks sync across two open browser tabs', async ({ page, context }) => {
  const issues = collectErrors(page)
  await page.goto('/tracks/full-stack-web-dev/day-02')
  const other = await context.newPage()
  const otherIssues = collectErrors(other)
  await other.goto(page.url())
  await other.getByLabel('Flag for review').click()
  await other.getByRole('button', { name: /Mark day 02 complete/i }).click()
  await expect(page.getByLabel('Flag for review')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.day-bar .solved')).toHaveText(/Completed/)
  await other.close()
  expect([...issues, ...otherIssues]).toEqual([])
})

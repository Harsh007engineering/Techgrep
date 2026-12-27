import { test, expect } from '@playwright/test'
import { begin, errors, prove } from './learner'

test('A backup restored in an open lesson updates gating and clears a stale pass', async ({ page }) => {
  const issues = errors(page)
  await begin(page, 1)
  await prove(page, 1)
  await page.getByLabel('Local profile and backups').click()
  const data = (days: unknown) => ({
    name: 'progress.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ version: 1, track: 'full-stack-web-dev', days })),
  })
  const input = page.locator('input[type=file]')
  for (const invalid of [
    [],
    { 1: { prediction: null } },
    { 1: { prediction: 1, played: 'true' } },
    { 91: { played: true } },
    { '01': { played: true } },
    { 1: [] },
  ]) {
    await input.setInputFiles(data(invalid))
    await expect(page.getByRole('status')).toContainText('Select a Techgrep v1 export')
    await expect(page.getByText('Replace progress')).toHaveCount(0)
  }
  await input.setInputFiles(data({ 1: { flagged: true } }))
  await page.getByText('Replace progress').click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.cm-content')).toHaveCount(0)
  await expect(page.getByLabel('Flag for review')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: 'Run tests' })).toBeDisabled()
  await page.getByRole('button', { name: 'Click button' }).click()
  await page.locator('.prediction').first().click()
  await expect(page.locator('.cm-content')).toBeVisible()
  await expect(page.getByText('All checks passed')).toHaveCount(0)
  await expect(page.locator('.explain')).toContainText('Here’s what happens.')
  await expect(page.locator('.prediction.right')).toBeVisible()
  expect(issues).toEqual([])
})

test('Bookmarks and a reset in a second tab reach the first open Studio', async ({ page, context }) => {
  const issues = errors(page)
  await begin(page, 1)
  await prove(page, 1)
  const other = await context.newPage()
  const otherErrors = errors(other)
  await other.goto(page.url())
  await other.getByLabel('Flag for review').click()
  await expect(page.getByLabel('Flag for review')).toHaveAttribute('aria-pressed', 'true')
  await other.getByLabel('Reset code').click()
  await other.getByText('Restore starter').click()
  await expect(page.getByText('All checks passed')).toHaveCount(0)
  await expect(page.locator('.cm-content')).not.toContainText('<article')
  await expect(page.getByText('Solved cleanly', { exact: true })).toBeVisible()
  await other.close()
  expect([...issues, ...otherErrors]).toEqual([])
})

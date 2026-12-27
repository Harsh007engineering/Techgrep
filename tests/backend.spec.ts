import { expect, test } from '@playwright/test'
import { errors, begin, prove } from './learner'

for (const day of [53, 56, 64, 68, 70, 71, 74, 75, 76])
  test('Backend lesson through Studio · day ' + day, async ({ page }) => {
    const issues = errors(page)
    const lesson = await begin(page, day)
    const logs = page.locator('.output .console').first()
    await expect(logs).toBeVisible()
    if (lesson.request) await expect(logs).toContainText(lesson.request.method + ' ' + lesson.request.path)
    await prove(page, day)
    if (day === 56) {
      // Preview sessions persist their writes, isolated from the grading session.
      await page.getByRole('button', { name: 'API client' }).click()
      await expect(logs).toContainText('POST /labels → 201')
      await page.getByLabel('Method', { exact: true }).selectOption('GET')
      await page.getByLabel('Request path').fill('/labels/1')
      const send = page.getByLabel('Send request', { exact: true })
      await send.click()
      await expect(logs).toContainText('GET /labels/1 → 200')
      await expect(logs).toContainText('Urgent')
      await page.getByLabel('Method', { exact: true }).selectOption('DELETE')
      await send.click()
      await expect(logs).toContainText('DELETE /labels/1 → 204')
      await page.getByLabel('Method', { exact: true }).selectOption('GET')
      await send.click()
      await expect(logs).toContainText('GET /labels/1 → 404')
      await page.getByLabel('Rerun preview').click()
      await expect(logs).toContainText('POST /labels → 201')
    }
    if (day === 76) {
      await page.getByRole('button', { name: 'API client' }).click()
      await expect(logs).toContainText('event: update')
      await expect(logs).toContainText('Tests passed')
      await expect(logs).not.toContainText('Deploy finished')
    }
    expect(issues).toEqual([])
  })

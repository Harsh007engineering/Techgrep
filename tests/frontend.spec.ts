import { test, expect } from '@playwright/test'
import { errors, begin, prove } from './learner'

for (const day of [2, 10, 13, 15, 32, 39, 47, 51])
  test('Studio checks from the editor · day ' + day, async ({ page }) => {
    const issues = errors(page)
    const lesson = await begin(page, day)
    const run = page.getByRole('button', { name: 'Run tests' })
    await run.click()
    await expect(page.locator('.assertion.failure').first()).toBeVisible()
    if (day === 10) {
      await page.keyboard.press('Control+Shift+h')
      const dialog = page.getByRole('dialog')
      await dialog.getByText('Conceptual nudge').click()
      await dialog.getByText('Where to look & why').click()
      await dialog.getByText('Annotated reference diff').click()
      await expect(dialog.locator('.added').first()).toBeVisible()
      await page.keyboard.press('Escape')
    }
    if (lesson.git) {
      await page.getByRole('button', { name: 'X-Ray', exact: true }).click()
      const terminal = page.getByLabel('Git terminal')
      for (const [i, line] of lesson.git.solution.split('\n').entries()) {
        await terminal.fill(line)
        await terminal.press('Enter')
        if (i === 0) await expect(page.locator('.conflict')).toContainText('Resolve price.txt')
      }
      await expect(page.locator('.pr strong')).toContainText('merged')
      await page.getByRole('button', { name: 'Studio', exact: true }).click()
    }
    await prove(page, day)
    if (day === 39) {
      await page.getByRole('button', { name: 'Preview', exact: true }).click()
      const frame = page.frameLocator('.frame-area iframe')
      await frame.locator('#sand').click()
      await expect(frame.locator('textarea').last()).toBeFocused()
    }
    if (day === 10) await expect(page.getByText('Solved with hints', { exact: true })).toBeVisible()
    await page.getByLabel('Reset code').click()
    await page.getByText('Restore starter').click()
    await expect(page.getByText('All checks passed')).toHaveCount(0)
    expect(issues).toEqual([])
  })

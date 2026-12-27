import { test, expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { unzipSync } from 'fflate'
import { errors, begin, prove } from './learner'

for (const day of [77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90])
  test('Capstone Studio · day ' + day, async ({ page }) => {
    const issues = errors(page)
    const lesson = await begin(page, day)
    const project = lesson.project!
    const steps = page.getByRole('navigation', { name: project.name + ' milestones' })
    await expect(steps.getByRole('link')).toHaveCount(7)
    await expect(steps.locator('[aria-current]')).toHaveAttribute('href', new URL(page.url()).pathname)
    if (lesson.git) {
      await page.getByRole('button', { name: 'X-Ray', exact: true }).click()
      for (const command of lesson.git.solution.split('\n')) {
        const terminal = page.getByLabel('Git terminal')
        await terminal.fill(command)
        await terminal.press('Enter')
      }
      await page.getByRole('button', { name: 'Studio', exact: true }).click()
    }
    await prove(page, day)
    await expect(page.locator('.pr-verdict')).toContainText('Approved')
    await expect(steps.locator('[aria-current]')).toHaveClass(/completed/)
    if (day === 83 || day === 90) {
      await page.getByRole('button', { name: 'Preview', exact: true }).click()
      const frame = page.frameLocator('.frame-area iframe')
      if (day === 83) {
        await frame.locator('#other').click()
        await frame.locator('[data-id=A] button').click()
        await expect(frame.getByRole('alert')).toContainText('Changed in another tab')
      } else {
        for (let i = 0; i < 3; i++) await frame.locator('#fail').click()
        await expect(frame.locator('[data-service=API] [role=status]')).toHaveText('Incident')
      }
      const download = page.waitForEvent('download')
      await page.getByText('Download local Docker kit').click()
      const file = await download
      expect(file.suggestedFilename()).toBe(project.slug + '.zip')
      const extracted = unzipSync(readFileSync(await file.path()))
      for (const name of ['docker-compose.yml', 'README.md']) {
        const [d] = await Promise.all([
          page.waitForEvent('download'),
          page.getByText(name, { exact: true }).click(),
        ])
        expect(Buffer.compare(readFileSync(await d.path()), extracted[project.slug + '/' + name])).toBe(0)
      }
    }
    expect(issues).toEqual([])
  })

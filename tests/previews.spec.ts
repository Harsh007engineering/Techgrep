import { test, expect } from '@playwright/test'
import { lessons, phases } from '../curriculum/full-stack-web-dev'
import { route, two } from '../src/types'
import { errors } from './learner'

const slug = 'full-stack-web-dev'
for (const variant of ['starter', 'solution'] as const) {
  for (const [index, phase] of phases.entries()) {
    test('Production previews · ' + variant + ' · Phase ' + (index + 1), async ({ page }) => {
      test.setTimeout(110000)
      const issues = errors(page)
      const batch = lessons.filter((l) => l.day >= phase.start && l.day <= phase.end)
      const days = Object.fromEntries(
        batch.map((l) => [
          l.day,
          { played: true, prediction: l.predict[3], code: l[variant], commands: l.git?.[variant] },
        ]),
      )
      await page.addInitScript(
        ({ key, value }) => {
          if (window === window.top) localStorage.setItem(key, value)
        },
        { key: 'techgrep:v1:' + slug, value: JSON.stringify({ version: 1, track: slug, days }) },
      )
      await page.goto(route(slug, phase.start))
      for (const l of batch) {
        await test.step('Day ' + two(l.day) + ' · ' + l.title, async () => {
          await expect(page.locator('h1')).toHaveText(l.title)
          await expect(page.locator('.cm-content')).toBeVisible()
          await expect(page.locator('.runtime-status')).toHaveCount(0, { timeout: 14500 })
          const preview = page.locator('.preview')
          await expect(preview).toBeVisible()
          const failure = await preview.locator('.console.failure').allTextContents()
          const expectedDiagnostic =
            l.day === 57 && variant === 'starter'
              ? ['Request stalled. Did middleware send a response or call next()?']
              : []
          expect.soft(failure, 'Day ' + l.day + ' ' + variant + ' runtime').toEqual(expectedDiagnostic)
          if (failure.length) return
          if (['html', 'css', 'tailwind', 'dom', 'react', 'mern'].includes(l.runner)) {
            const lab = page.frameLocator('.frame-area iframe').locator('#lab')
            await expect.soft(lab, 'Day ' + l.day + ' live DOM').toBeAttached()
            expect
              .soft(await lab.evaluate((el) => el.childElementCount), 'Day ' + l.day + ' mounted preview')
              .toBeGreaterThan(0)
          } else {
            const log = await preview.locator('.console').innerText()
            expect.soft(log, 'Day ' + l.day + ' empty output').not.toContain('Ready. Add console.log()')
            if (l.day === 30)
              expect
                .soft(JSON.parse(log))
                .toEqual({
                  pointerTimes: [0, 4, 8, 16, 27, 32],
                  drawTimes: variant === 'starter' ? [] : [0, 16, 32],
                })
            if (l.request)
              expect
                .soft(log, 'Day ' + l.day + ' client response')
                .toContain(l.request.method + ' ' + l.request.path + ' → ')
          }
        })
        if (l.day < phase.end) await page.getByRole('link', { name: 'Next day' }).click()
      }
      expect(issues).toEqual([])
    })
  }
}

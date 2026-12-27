import { test, expect } from '@playwright/test'
import { begin, errors, replaceDraft } from './learner'
import { lessons } from '../curriculum/full-stack-web-dev'

test('Autocomplete fits inside the editor on a narrow phone', async ({ page }) => {
  const issues = errors(page)
  await page.setViewportSize({ width: 360, height: 740 })
  const lesson = await begin(page, 70)
  await replaceDraft(page, lesson.solution)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+Space')
  const menu = page.locator('.cm-tooltip-autocomplete')
  await expect(menu).toBeVisible()
  await expect
    .poll(async () =>
      menu.evaluate((node) => {
        const editor = node.closest('.cm-editor')!.getBoundingClientRect()
        const tip = node.getBoundingClientRect()
        return (
          tip.left >= editor.left &&
          tip.right <= editor.right &&
          tip.top >= editor.top &&
          tip.bottom <= editor.bottom
        )
      }),
    )
    .toBe(true)
  await page.screenshot({ path: 'artifacts/phone-autocomplete.png' })
  await page.keyboard.press('Escape')
  await expect(menu).toBeHidden()
  expect(issues).toEqual([])
})

test('Search includes planned tracks without creating empty lessons', async ({ page }) => {
  const issues = errors(page)
  await page.setViewportSize({ width: 375, height: 780 })
  await page.goto('/')
  const search = page.getByPlaceholder('Search tracks, days and X-Rays')
  await page.keyboard.press('Control+k')
  await search.fill('Python')
  await expect(page.locator('.palette .chosen small')).toHaveText('Planned')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/tracks#python$/)
  await expect(page.locator('article[data-selected=true]')).toBeInViewport()
  await expect(page.locator('article[data-selected=true]')).toHaveText(/Python/)
  await expect(page.locator('article[data-selected=true]')).toBeFocused()
  await expect(page.locator('article[data-selected=true] a')).toHaveCount(0)
  await page.keyboard.press('Control+k')
  await search.fill('Day 05')
  await search.press('Enter')
  await expect(page.locator('h1')).toHaveText(lessons[4].title)
  await expect(page).toHaveTitle('Day 05 · ' + lessons[4].title + ' · Techgrep')
  await page.getByRole('link', { name: 'Next day' }).click()
  await expect(page).toHaveTitle('Day 06 · ' + lessons[5].title + ' · Techgrep')
  await page.goto('/x-ray/unknown')
  await expect(page.locator('main h1')).toHaveText('Page unavailable')
  await page.getByText('Browse tracks').click()
  await expect(page.locator('.track-card')).toHaveCount(4)
  expect(issues).toEqual([])
})

test('The reference stays selectable without clipboard permission', async ({ page }) => {
  const issues = errors(page)
  await page.addInitScript(() => {
    if (window.top === window) Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  const lesson = await begin(page, 1)
  await page.getByLabel('Hints', { exact: true }).click()
  const dialog = page.getByRole('dialog')
  for (const name of ['Conceptual nudge', 'Where to look', 'Annotated reference diff'])
    await dialog.getByText(name, { exact: false }).click()
  await dialog.getByLabel('Copy reference').click()
  await expect(dialog.locator('textarea')).toHaveValue(lesson.solution)
  await expect(dialog.locator('textarea')).toBeFocused()
  expect(issues).toEqual([])
})

test('Collapsed panes stay usable at the narrow desktop breakpoint and when rotated', async ({ page }) => {
  const issues = errors(page)
  await page.setViewportSize({ width: 1150, height: 768 })
  await begin(page, 68)
  const separator = page.getByRole('separator', { name: 'Resize coding' })
  await page.getByRole('separator', { name: 'Resize lesson' }).press('End')
  for (const resize of ['Home', 'End']) {
    await separator.press(resize)
    for (const panel of ['.editor-pane', '.output']) {
      const node = page.locator(panel)
      await expect.poll(async () => node.evaluate((el) => el.clientWidth)).toBeGreaterThan(260)
      await expect
        .poll(async () => node.locator('.subbar').evaluate((el) => el.scrollWidth - el.clientWidth))
        .toBeLessThan(2)
    }
  }
  await page.getByTitle('Expand workspace').click()
  await expect(page.locator('.mission')).toBeHidden()
  await page.setViewportSize({ width: 375, height: 780 })
  await expect(page.locator('.mission')).toBeVisible()
  await expect(page.locator('.cm-content')).toBeVisible()
  expect(issues).toEqual([])
})

import { test, expect } from '@playwright/test'
import { begin, errors, replaceDraft, prove } from './learner'
import { lessons } from '../curriculum/full-stack-web-dev'

test('Both handles remain usable on a phone and Git opens on the first commit', async ({ page }) => {
  const issues = errors(page)
  await page.setViewportSize({ width: 360, height: 788 })
  await page.goto('/x-ray/layout')
  for (const label of ['viewport', 'container']) {
    const handle = page.getByLabel('Drag ' + label, { exact: true })
    await handle.scrollIntoViewIfNeeded()
    const box = (await handle.boundingBox())!
    expect(box.width).toBeGreaterThan(20)
    const before = await page.locator('.sliders').innerText()
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x - 18, y, { steps: 8 })
    await page.mouse.up()
    await expect(page.locator('.sliders')).not.toHaveText(before)
    await handle.press('ArrowRight')
  }
  await page.getByLabel('Layout', { exact: true }).selectOption('grid')
  await page.getByLabel('Grid columns').selectOption('2')
  const cards = page.locator('.sample>div')
  await expect
    .poll(
      async () =>
        await cards.evaluateAll((nodes) => new Set(nodes.map((n) => n.getBoundingClientRect().top)).size),
    )
    .toBe(2)
  await page.goto('/x-ray/git')
  const dot = page.locator('.dag g').first()
  await dot.scrollIntoViewIfNeeded()
  await expect(dot).toBeInViewport({ ratio: 0.7 })
  expect(issues).toEqual([])
})

test('Splitter positions, hint keyboard shortcut and draft changes', async ({ page }) => {
  const issues = errors(page)
  await page.setViewportSize({ width: 1400, height: 940 })
  const lesson = await begin(page, 1)
  const bar = page.getByRole('separator', { name: 'Resize coding' })
  const box = (await bar.boundingBox())!
  await page.mouse.move(box.x + 4, box.y + 35)
  await page.mouse.down()
  await page.mouse.move(box.x + 66, box.y + 45, { steps: 5 })
  await page.mouse.up()
  const width = Number(await bar.getAttribute('aria-valuenow'))
  expect(width).toBeGreaterThan(56)
  await bar.press('ArrowLeft')
  await page.reload()
  await expect(bar).toHaveAttribute('aria-valuenow', String(width - 2))
  await bar.dblclick()
  await expect(bar).toHaveAttribute('aria-valuenow', '56')
  await page.keyboard.press('Control+Shift+h')
  await page.getByRole('dialog').getByText('Conceptual nudge').click()
  await page.keyboard.press('Escape')
  await replaceDraft(page, lesson.solution)
  await page.keyboard.press('Control+Enter')
  await expect(page.getByText('All checks passed')).toBeVisible()
  await expect(page.getByText('Solved with hints', { exact: true })).toBeVisible()
  expect(issues).toEqual([])
})

test('A backup restores a clean pass, a draft and a bookmark after validation', async ({ page }) => {
  const issues = errors(page)
  await begin(page, 1)
  await prove(page, 1)
  await page.getByLabel('Flag for review').click()
  await page.getByRole('link', { name: 'Next day' }).click()
  await expect(page.locator('h1')).toHaveText(lessons[1].title)
  await page.getByRole('link', { name: 'Home', exact: true }).click()
  await expect(page.getByText('Resume day 02')).toBeVisible()
  const profile = page.getByLabel('Local profile and backups')
  await profile.click()
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByText('Export JSON').click()])
  const path = await file.path()
  await page.evaluate(() => localStorage.clear())
  await page.goto('/progress')
  await expect(page.locator('.cell.clean')).toHaveCount(0)
  await profile.click()
  const input = page.locator('input[type=file]')
  await input.setInputFiles({
    name: 'wrong.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"track":"other","version":1,"days":{}}'),
  })
  await expect(page.getByRole('status')).toContainText('Select a Techgrep v1 export')
  await input.setInputFiles(path)
  await expect(page.getByText('Replace progress')).toBeVisible()
  await expect(page.locator('.cell.clean')).toHaveCount(0)
  await page.getByText('Replace progress').click()
  await expect(page.getByRole('status')).toHaveText('Backup restored.')
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(page.locator('.cell.clean.flag')).toHaveCount(1)
  await page.locator('.cell.clean.flag').click()
  await expect(page.locator('.cm-content')).toContainText('<article')
  expect(issues).toEqual([])
})

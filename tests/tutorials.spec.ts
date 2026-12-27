import { test, expect, type Page } from '@playwright/test'
import { lessons } from '../curriculum/full-stack-web-dev'
import { two } from '../src/types'

function collectErrors(page: Page) {
  const issues: string[] = []
  page.on('pageerror', (err) => issues.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(msg.text())
  })
  return issues
}

test('Day 01 presents full tutorial before practice with no lock gates', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/tracks/full-stack-web-dev/day-01')
  await expect(page.locator('main h1')).toHaveText(lessons[0].title)
  await expect(page.locator('.lesson-overview')).toBeVisible()
  await expect(page.locator('.objectives-card')).toBeVisible()
  await expect(page.locator('.tutorial-section')).toHaveCount(lessons[0].sections.length)
  await expect(page.locator('#worked-example')).toBeVisible()
  await expect(page.locator('#common-mistakes')).toBeVisible()
  await expect(page.locator('#recap')).toBeVisible()
  await expect(page.locator('#practice')).toBeVisible()
  await expect(page.locator('#check')).toBeVisible()

  // Learning appears before practice in document order.
  const orderOk = await page.evaluate(() => {
    const learn = document.getElementById('section-1')!
    const example = document.getElementById('worked-example')!
    const practice = document.getElementById('practice')!
    return (
      !!(learn.compareDocumentPosition(example) & Node.DOCUMENT_POSITION_FOLLOWING) &&
      !!(example.compareDocumentPosition(practice) & Node.DOCUMENT_POSITION_FOLLOWING)
    )
  })
  expect(orderOk).toBe(true)

  // Check a task step, answer a quiz question, and mark day complete.
  const firstCheck = page.locator('.task-check input').first()
  await firstCheck.check()
  await expect(firstCheck).toBeChecked()

  const q0 = lessons[0].questions[0]
  await page.locator('.quiz-card').first().locator('.quiz-option').nth(q0.correct).click()
  await expect(page.locator('.quiz-card').first().locator('.quiz-explain')).toContainText('Correct.')

  await page.getByRole('button', { name: /Mark day 01 complete/i }).click()
  await expect(page.locator('.day-bar .solved')).toHaveText(/Completed/)

  await page.reload()
  await expect(page.locator('.day-bar .solved')).toHaveText(/Completed/)
  await expect(page.locator('.task-check input').first()).toBeChecked()
  await expect(page.locator('.quiz-card').first().locator('.quiz-option.right')).toBeVisible()
  expect(issues).toEqual([])
})

test('Copy button falls back cleanly when clipboard API is unavailable', async ({ page }) => {
  const issues = collectErrors(page)
  await page.addInitScript(() => {
    if (window.top === window) Object.defineProperty(navigator, 'clipboard', { value: undefined })
  })
  await page.goto('/tracks/full-stack-web-dev/day-03')
  await page.locator('.code-card .code-copy').first().click()
  const fallback = page.locator('.code-card textarea').first()
  await expect(fallback).toBeVisible()
  await expect(fallback).toBeFocused()
  expect(issues).toEqual([])
})

test('Reference solution discloses on demand and optional X-Ray opens cleanly', async ({ page }) => {
  const issues = collectErrors(page)
  await page.goto('/tracks/full-stack-web-dev/day-32')
  const details = page.locator('.ref-disclosure').first()
  await expect(details.locator('.code-card')).toBeHidden()
  await details.locator('summary').click()
  await expect(details.locator('.code-card')).toBeVisible()

  await page.getByRole('link', { name: /Open X-Ray/i }).click()
  await expect(page).toHaveURL(/\/x-ray\//)
  await expect(page.locator('.xray-body')).toBeVisible()
  expect(issues).toEqual([])
})

test('Every capstone lesson links to its project milestones and kit download', async ({ page }) => {
  const issues = collectErrors(page)
  for (const [day, slug] of [
    [77, 'pulseboard'],
    [83, 'pulseboard'],
    [84, 'beaconwatch'],
    [90, 'beaconwatch'],
  ] as const) {
    await page.goto('/tracks/full-stack-web-dev/day-' + two(day))
    await expect(page.locator('.pr-steps a')).toHaveCount(7)
    await expect(page.locator(`a[href="/kits/${slug}.zip"]`)).toBeVisible()
  }
  expect(issues).toEqual([])
})

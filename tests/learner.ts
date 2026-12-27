import { expect, type Page } from '@playwright/test'
import { lessons } from '../curriculum/full-stack-web-dev'
import { two } from '../src/types'

export function errors(page: Page) {
  const list: string[] = []
  page.on('pageerror', (error) => list.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') list.push(msg.text())
  })
  return list
}
export async function begin(page: Page, day: number) {
  const lesson = lessons[day - 1]
  await page.goto('/tracks/full-stack-web-dev/day-' + two(day))
  const panel = page.locator('.visualizer')
  await expect(panel.locator('.xray-body')).toBeVisible()
  const button = (name: string) => panel.getByRole('button', { name, exact: true })
  switch (lesson.xray) {
    case 'git': {
      const input = panel.getByLabel('Git terminal')
      await input.fill('help')
      await input.press('Enter')
      break
    }
    case 'layout':
      await panel.getByLabel('Content-box').click()
      break
    case 'dom':
      await button('Click button').click()
      break
    case 'loop':
    case 'http':
      await button('Step').click()
      break
    case 'react':
      await button('Render parent').click()
      break
    case 'mongo':
      await panel.locator('.belt button').last().click()
      break
  }
  await page.locator('.prediction').nth(lesson.predict[3]).click()
  await expect(page.locator('.cm-content')).toBeVisible()
  await expect(page.locator('.explain')).toContainText('Correct')
  return lesson
}
export async function replaceDraft(page: Page, code: string) {
  const editor = page.locator('.cm-content')
  await editor.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText(code)
  await expect
    .poll(() =>
      page.evaluate(() => {
        const day = Number(location.pathname.split('-').at(-1))
        return JSON.parse(localStorage.getItem('techgrep:v1:full-stack-web-dev')!).days[day].code
      }),
    )
    .toBe(code)
}
export async function prove(page: Page, day: number) {
  const l = lessons[day - 1]
  await replaceDraft(page, l.solution)
  await page.getByRole('button', { name: 'Run tests' }).click()
  await expect(page.getByText('All checks passed')).toBeVisible({ timeout: 12000 })
}

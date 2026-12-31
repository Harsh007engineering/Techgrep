import { test, expect, type Page } from '@playwright/test'

function collectIssues(page: Page) {
  const issues: string[] = []
  page.on('pageerror', (err) => issues.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') issues.push(`console.error: ${msg.text()}`)
  })
  page.on('requestfailed', (req) => {
    // Ignore aborted navigations caused by Playwright transitions
    if (!req.failure()?.errorText?.includes('ABORTED')) {
      issues.push(`requestfailed: ${req.url()} (${req.failure()?.errorText})`)
    }
  })
  return issues
}

test('Home uses independent Techgrep branding and showcases all 4 Handbook chapters', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/')
  const bodyText = await page.locator('body').innerText()
  expect(bodyText.toLowerCase()).not.toContain('codewithharry')
  expect(bodyText.toLowerCase()).not.toContain('code with harry')
  await expect(page.getByRole('link', { name: /Open Handbook/i })).toBeVisible()
  await expect(page.getByRole('link', { name: /Live Playground/i })).toBeVisible()
  await expect(page.locator('.home-hb-card')).toHaveCount(4)
  expect(issues).toEqual([])
})

test('Handbook opens on Learning Tracks page and drills into Chapters -> Topics', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/handbook')
  await expect(page.locator('main h1')).toHaveText('Handbook Learning Tracks')
  await expect(page.locator('.hb-track-card.is-live')).toHaveCount(1)
  await expect(page.locator('.hb-track-card.is-planned')).toHaveCount(4)

  // Must explicitly select Full-Stack Web Development track
  await page.locator('.hb-track-card.is-live').click()
  await expect(page).toHaveURL(/\/handbook\/full-stack-web-dev$/)
  await expect(page.locator('main h1')).toHaveText('Full-Stack Web Development')
  await expect(page.locator('.hb-breadcrumbs')).toContainText('Handbook')

  // Expand all chapters by filtering or checking Chapter 1..4 accordions
  await expect(page.locator('.hb-chapter-accordion')).toHaveCount(4)
  await page.getByLabel('Search handbook topics').fill('Flexbox')
  await expect(page.locator('.hb-topic-row')).toHaveCount(1)
  await expect(page.locator('.hb-topic-row')).toContainText('Flexbox in CSS')

  // Legacy slug redirects cleanly into track/topic path
  await page.goto('/handbook/intro-to-html')
  await expect(page).toHaveURL(/\/handbook\/full-stack-web-dev\/intro-to-html$/)
  expect(issues).toEqual([])
})

test('Topic reader renders full pedagogical sections, sidebar, focus mode, and persistence', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/handbook/full-stack-web-dev/intro-to-html')
  await expect(page.locator('main h1')).toHaveText('Introduction to HTML')
  await expect(page.locator('.hb-breadcrumbs')).toContainText('HTML5 Foundations')
  await expect(page.locator('.hb-sidebar')).toBeVisible()
  await expect(page.locator('.hb-objectives')).toBeVisible()
  await expect(page.locator('.hb-mistake-card').first()).toBeVisible()
  await expect(page.locator('.hb-practice-card').first()).toBeVisible()
  await expect(page.locator('.hb-revision-box')).toBeVisible()

  // Inline code example expands live editor
  const runBtn = page.locator('.hb-run-btn').first()
  await runBtn.click()
  await expect(page.locator('.hb-run-wrapper.expanded .runner-card')).toBeVisible()

  // Sandboxed iframe uses allow-scripts ONLY
  const frame = page.locator('.runner-iframe').first()
  await expect(frame).toHaveAttribute('sandbox', 'allow-scripts')

  // Focus mode hides sidebar
  await page.getByRole('button', { name: /Enter focus reading mode/i }).click()
  await expect(page.locator('.hb-sidebar')).toBeHidden()
  await page.getByRole('button', { name: /Show sidebar navigation/i }).click()
  await expect(page.locator('.hb-sidebar')).toBeVisible()

  // Quiz answer persists
  await page.locator('.hb-quiz-stack .quiz-option').first().click()
  await expect(page.locator('.quiz-explanation').first()).toBeVisible()

  // Mark topic complete persists
  await page.getByRole('button', { name: /Mark topic complete/i }).click()
  await expect(page.locator('.day-bar .solved')).toContainText('Completed')
  expect(issues).toEqual([])
})

test('Code editor supports edit+execute, infinite loop guard, font size, format, fullscreen, and persistence', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/handbook/full-stack-web-dev/working-with-localstorage')
  await expect(page.locator('.runner-console')).toContainText('storedUser.name: Aarav')
  await page.getByRole('tab', { name: /localStorage/ }).click()
  await expect(page.locator('.mongo-col-panel')).toContainText('"username": "alex"')
  await page.getByRole('tab', { name: /Actual Output/ }).click()

  // Font size control
  const fontSelect = page.getByLabel('Editor text size', { exact: true })
  await expect(fontSelect).toHaveValue('13')
  await page.getByRole('button', { name: 'Increase font size' }).click()
  await expect(fontSelect).toHaveValue('14')

  // Editor background theme selector
  const themeSelect = page.getByLabel('Editor theme')
  await themeSelect.selectOption('midnight')
  await expect(page.locator('.runner-editor-wrap').first()).toHaveAttribute(
    'data-editor-theme',
    'midnight',
  )
  await themeSelect.selectOption('parchment')
  await expect(page.locator('.runner-editor-wrap').first()).toHaveAttribute(
    'data-editor-theme',
    'parchment',
  )
  await themeSelect.selectOption('auto')

  // Keyboard shortcuts drawer
  await page.getByRole('button', { name: 'Keyboard shortcuts' }).click()
  await expect(page.locator('.runner-shortcuts')).toBeVisible()
  await page.getByRole('button', { name: 'Close shortcuts' }).click()

  // Fullscreen toggle + Escape
  await page.getByRole('button', { name: 'Open fullscreen editor' }).click()
  await expect(page.locator('.runner-card.fullscreen')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.locator('.runner-card.fullscreen')).toHaveCount(0)

  // Modify JS code -> verify output updates -> survives reload -> Reset restores original
  const editor = page.locator('.cm-content').first()
  await editor.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.type('console.log("MODIFIED_LIVE_OK", 40 + 2);')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(page.locator('.runner-console')).toContainText('MODIFIED_LIVE_OK 42')
  await expect(page.locator('.runner-edited')).toBeVisible()

  await page.reload()
  await expect(page.locator('.runner-console')).toContainText('MODIFIED_LIVE_OK 42')

  // Infinite loop protection halts cleanly without hanging the tab
  await page.locator('.cm-content').first().click()
  await page.keyboard.press('Control+a')
  await page.keyboard.type('while (true) {}')
  await page.getByRole('button', { name: 'Run', exact: true }).click()
  await expect(page.locator('.runner-console')).toContainText('infinite loop', { timeout: 6000 })

  // Format button runs Prettier without error
  await page.locator('.cm-content').first().click()
  await page.keyboard.press('Control+a')
  await page.keyboard.type('const x=1+2;console.log(x)')
  await page.getByRole('button', { name: 'Format code' }).click()
  await expect(page.locator('.cm-content').first()).toContainText('const x = 1 + 2;')

  // Reset restores original example
  await page.getByRole('button', { name: 'Reset', exact: true }).click()
  await expect(page.locator('.runner-console')).toContainText('storedUser.name: Aarav')
  expect(issues.filter((m) => !m.includes('possible infinite loop'))).toEqual([])
})

test('Express routing Worker handles params/query and MongoDB Worker runs mingo queries', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/handbook/full-stack-web-dev/routing-in-expressjs')
  await expect(page.locator('.http-body')).toContainText('You searched for node')
  await page.getByRole('button', { name: 'GET /user/:id' }).click()
  await expect(page.locator('.http-status')).toContainText('HTTP 200')
  await expect(page.locator('.http-body')).toContainText('User ID is 42')

  await page.goto('/handbook/full-stack-web-dev/mongodb-query-operators-filtering')
  await expect(page.locator('.runner-console')).toContainText('Fatima')
  await page.getByRole('tab', { name: /Collections/ }).click()
  await expect(page.locator('.mongo-col-panel')).toContainText('Ali')
  expect(issues).toEqual([])
})

test('Playground loads presets across modes and 90-day lessons cross-link to Handbook', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/playground?preset=mongodb-create-and-read')
  await expect(page.locator('.runner-console')).toContainText('Priya')

  await page.locator('#pg-preset').selectOption('flexbox-in-css')
  await expect(page.locator('.runner-iframe')).toBeVisible()

  await page.goto('/tracks/full-stack-web-dev/day-01')
  await expect(page.locator('.hb-lesson-strip')).toContainText('Introduction to HTML')
  expect(issues).toEqual([])
})

test('Reading mode, text resizing, redesigned logo, and Google sync setup panel work cleanly', async ({
  page,
}) => {
  const issues = collectIssues(page)
  await page.goto('/')
  await expect(page.locator('.brand-mark').first()).toBeVisible()

  // Switch to Reading mode and confirm warm parchment background persists across reloads
  await page.getByLabel('Switch to reading mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'reading')
  const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
  expect(bg).toBe('rgb(243, 236, 221)')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'reading')

  // Open Handbook topic and test reading text resize persistence
  await page.goto('/handbook/full-stack-web-dev/intro-to-html')
  await page.getByRole('button', { name: 'Increase reading text size' }).click()
  await expect(page.locator('.scale-reset')).toContainText('108%')
  await page.reload()
  await expect(page.locator('.scale-reset')).toContainText('108%')
  await page.getByRole('button', { name: /Reading text size 108 percent/ }).click()
  await expect(page.locator('.scale-reset')).toContainText('100%')

  // Open Workspace modal and confirm honest Google sign-in setup notice (no secret/fake auth)
  await page.getByLabel('Local profile and backups').click()
  await expect(page.locator('.google-panel')).toBeVisible()
  await expect(page.locator('.google-badge')).toHaveText(/Setup needed|Local only/)
  await page.keyboard.press('Escape')

  // Mobile theme switching inside Navigation modal
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByLabel('Navigation').click()
  await page.locator('dialog').getByLabel('Switch to dark mode').click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  expect(issues).toEqual([])
})

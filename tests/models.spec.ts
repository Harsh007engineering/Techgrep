import { test, expect } from '@playwright/test'
import { simulate } from '../src/runtime/git'

test('Git snapshots preserve index, branch and undo semantics', () => {
  const intro = simulate(
    'git init\nwrite .gitignore .env\ngit add .\nwrite index.html changed\ngit commit -m "first"',
    'intro',
  )
  expect(intro.tree['index.html']).toBe('changed')
  expect(intro.nodes[0].files['index.html']).not.toBe('changed')
  expect(intro.nodes[0].files).not.toHaveProperty(['.env'])
  const setup = 'git add .\ngit commit -m "grid"\n'
  const soft = simulate(setup + 'git reset --soft HEAD~1')
  expect(soft.refs.main).toBe('c1')
  expect(soft.index['home.css']).toBe('display: grid')
  const hard = simulate(setup + 'git reset --hard HEAD~1')
  expect(hard.tree['home.css']).toBeUndefined()
  const revert = simulate(setup + 'git revert HEAD')
  expect(revert.nodes.at(-1)?.parents).toEqual(['c2'])
  expect(revert.tree['home.css']).toBeUndefined()
  const rebased = simulate(
    setup +
      'git switch -c ui\nwrite title short\ngit add .\ngit commit -m "ui"\ngit switch main\nwrite footer copyright\ngit add .\ngit commit -m "footer"\ngit switch ui\ngit rebase main',
  )
  expect(rebased.nodes.at(-1)?.parents).toEqual(['c4'])
  expect(rebased.tree).toMatchObject({ title: 'short', footer: 'copyright' })
  expect(simulate('git stash\ngit stash pop').tree['home.css']).toBe('display: grid')
})

test('Switch carries safe work, blocks overlaps and preserves the index', () => {
  const carry = simulate('git add home.css\nwrite home.css draft\ngit switch -c feature')
  expect(carry.head).toBe('feature')
  expect(carry.index['home.css']).toBe('display: grid')
  expect(carry.tree['home.css']).toBe('draft')
  const overlap = simulate('write price.txt local\ngit switch pricing', 'conflict')
  expect(overlap.head).toBe('main')
  expect(overlap.tree['price.txt']).toBe('local')
  expect(overlap.transcript.at(-1)?.failed).toBe(true)
  const other = simulate('write note.md draft\ngit switch pricing', 'conflict')
  expect(other.tree).toMatchObject({ 'note.md': 'draft', 'price.txt': 'Basic $12' })
  const stored = simulate('git stash -u\ngit stash pop')
  expect(stored.tree['home.css']).toBe('display: grid')
  expect(stored.stash).toHaveLength(0)
  const untouched = simulate('git diff\ngit stash\ngit reset --hard HEAD')
  expect(untouched.transcript[0].out).toBe('No differences')
  expect(untouched.tree['home.css']).toBe('display: grid')
  expect(untouched.stash).toHaveLength(0)
})

test('Git divergent branches and protected PR', () => {
  const merged = simulate(
    'git merge pricing\nwrite price.txt "Starter $12"\ngit add price.txt\ngit commit -m "resolve"',
    'conflict',
  )
  expect(merged.nodes.at(-1)?.parents).toEqual(['c3', 'c2'])
  expect(merged.tree['price.txt']).toBe('Starter $12')
  const pr = simulate(
    'git pull origin main\ngit switch -c ui\nwrite docs.html Guide\ngit add .\ngit commit -m "docs"\ngit push origin ui\ngh pr create\ngh pr review --approve\ngh pr merge\ngit switch main\ngit pull origin main',
    'team',
  )
  expect(pr.pr?.status).toBe('merged')
  expect(pr.refs.main).toBe(pr.remote.main)
  expect(pr.tree['docs.html']).toBe('Guide')
})
for (const id of ['layout', 'git', 'loop', 'dom', 'react', 'http', 'mongo'])
  test('X-Ray interaction · ' + id, async ({ page }) => {
    const issues: string[] = []
    page.on('pageerror', (e) => issues.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') issues.push(m.text())
    })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/x-ray/' + id)
    const panel = page.locator('.visualizer')
    const button = (name: string) => panel.getByRole('button', { name, exact: true })
    await expect(panel.locator('.xray-body')).toBeVisible()
    switch (id) {
      case 'layout': {
        const input = panel.getByLabel('Viewport width')
        await input.focus()
        await input.press('Home')
        await expect(panel.locator('.sliders')).toContainText('300px')
        await panel.getByLabel('Layout', { exact: true }).selectOption('auto')
        await expect(panel.getByText(/1 column below/)).toBeVisible()
        await expect(panel.locator('.x-note').first()).toContainText('Fits the container')
        await panel.getByLabel('Tailwind utilities').fill('p-4 hover:bg-bay md:grid')
        await expect(panel.locator('.compiled')).toContainText('padding:')
        await expect(panel.locator('.compiled')).toContainText('md:grid · inactive')
        await panel.getByText('Hover / group hover').click()
        await expect(panel.locator('.compiled')).toContainText('hover:bg-bay · active')
        await button('Utility to CSS').click()
        await panel.getByLabel('CSS declaration').selectOption('display: grid')
        await expect(panel.locator('.reverse code')).toHaveText('→ grid')
        await panel.getByLabel('Custom CSS').fill('margin-top: 2rem')
        await expect(panel.locator('.reverse code')).toHaveText('→ mt-8')
        await expect(panel.locator('.reverse pre')).toContainText('margin-top:')
        await panel.getByLabel('Custom CSS').fill('letter-spacing: 0.08em')
        await expect(panel.locator('.reverse pre')).toContainText('letter-spacing: 0.08em')
        break
      }
      case 'git': {
        const terminal = panel.getByLabel('Git terminal')
        for (const cmd of [
          'git add .',
          'git commit -m "css"',
          'git switch -c feature',
          'write app.js hello',
          'git add .',
          'git commit -m "app"',
          'git push origin feature',
        ]) {
          await terminal.fill(cmd)
          await terminal.press('Enter')
        }
        await button('Open PR').click()
        await button('Request changes').click()
        await expect(panel.locator('.pr strong')).toContainText('changes requested')
        await button('Approve').click()
        await button('Merge PR').click()
        await expect(panel.locator('.pr strong')).toContainText('merged')
        await expect(panel.locator('.dag g')).toHaveCount(4)
        break
      }
      case 'loop': {
        await button('Step').click()
        await expect(panel.locator('.console-line output')).toHaveText('open')
        await panel.getByLabel('Time step').press('End')
        await expect(panel.locator('.console-line output')).toHaveText('open → close → then → timer')
        await panel.getByLabel('Program').selectOption('Await a value')
        await button('Play').click()
        await button('Pause').click()
        break
      }
      case 'dom': {
        await panel.getByText('Delegate to main').click()
        await expect(panel.locator('.wave-trace')).toContainText('main · bubble')
        await panel.getByText('Stop at target').click()
        await expect(panel.locator('.x-note')).toContainText('cut the return trip')
        await expect(panel.locator('.wave-trace')).not.toContainText('bubble')
        break
      }
      case 'react': {
        await panel.getByText('React.memo').click()
        const card = panel.locator('.render-card').last()
        await expect(card.locator('output')).toContainText('Render 1')
        await button('Vote for Map').click()
        await expect(card.locator('output')).toContainText('Render 1')
        await expect(panel.locator('.render-card output').first()).toContainText('prop · votes')
        await panel.getByLabel('Map draft').fill('edited')
        await button('Reverse list').click()
        await expect(panel.getByLabel('Map draft')).toHaveValue('edited')
        break
      }
      case 'http': {
        await panel.getByText('Forget next()').click()
        await button('Send').click()
        await expect(panel.locator('output')).toHaveText('Stalled')
        await panel.getByText('Forget next()').click()
        await button('Send').click()
        await expect(panel.locator('output')).toHaveText('201')
        await panel.getByText('Auth & CORS handshake').click()
        await panel.getByLabel('Origin', { exact: true }).selectOption('https://other.local')
        await button('Preflight').click()
        await expect(panel.locator('output')).toHaveText('403')
        break
      }
      case 'mongo': {
        await panel.locator('.belt button').last().click()
        await expect(panel.locator('.document-line pre').last()).toContainText('product')
        await panel.getByLabel('Stage JSON').fill('{')
        await expect(panel.locator('.document-line .failure')).toBeVisible()
        await panel.getByText('Use compound index').click()
        await expect(panel.locator('.index-scan')).toContainText('30 examined · 30 returned')
        await button('Remove stage').click()
        await expect(panel.locator('.belt button')).toHaveCount(4)
        break
      }
    }
    await page.screenshot({ path: 'artifacts/x-' + id + '.png', fullPage: true })
    await page.setViewportSize({ width: 375, height: 800 })
    await expect(panel).toBeVisible()
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(375)
    await button('Reset model').click()
    expect(issues).toEqual([])
  })

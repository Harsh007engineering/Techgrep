import { chromium } from 'playwright'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'

process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
const browser = await chromium.launch()
try {
  const page = await browser.newPage()
  await page.setContent('<iframe sandbox="allow-scripts" srcdoc="<p>Hello, Techgrep</p>"></iframe>')
  assert.equal(await page.frameLocator('iframe').locator('p').innerText(), 'Hello, Techgrep')
  const features = await page.evaluate(() => ({
    containers: CSS.supports('container-type', 'inline-size'),
    modernColors: CSS.supports('color', 'oklch(60% .1 80)'),
    worker: 'Worker' in window,
    channels: 'MessageChannel' in window,
  }))
  assert(Object.values(features).every(Boolean))
  console.log('Ready on', process.version, 'Chromium', browser.version(), features)
} finally {
  await browser.close()
}

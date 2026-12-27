import { defineConfig } from '@playwright/test'
import { resolve } from 'node:path'

process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
const port = Number(process.env.TECHGREP_TEST_PORT || 4178)
export default defineConfig({
  testDir: './tests',
  workers: 2,
  timeout: 45_000,
  expect: { timeout: 7000 },
  use: { baseURL: `http://127.0.0.1:${port}`, trace: 'retain-on-failure', headless: true },
  reporter: 'list',
  webServer: {
    command: `npm run preview -- --port ${port} --strictPort`,
    url: `http://127.0.0.1:${port}`,
    reuseExistingServer: false,
    timeout: 45_000,
  },
})

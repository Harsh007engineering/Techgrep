import { defineConfig } from '@playwright/test'
import { resolve } from 'node:path'

process.env.PLAYWRIGHT_BROWSERS_PATH ||= resolve('.cache/pw')
export default defineConfig({
  testDir: './tests',
  workers: 2,
  timeout: 45_000,
  expect: { timeout: 7000 },
  use: { baseURL: 'http://127.0.0.1:4178', trace: 'retain-on-failure', headless: true },
  reporter: 'list',
  webServer: {
    command: 'npm run preview -- --port 4178 --strictPort',
    url: 'http://127.0.0.1:4178',
    reuseExistingServer: false,
    timeout: 45_000,
  },
})

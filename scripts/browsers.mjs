import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const temp = resolve('.cache/temp')
mkdirSync(temp, { recursive: true })
const install = spawnSync(
  process.execPath,
  [
    resolve('node_modules/playwright/cli.js'),
    'install',
    ...(process.argv.includes('--all') ? ['chromium', 'firefox', 'webkit'] : ['chromium', '--only-shell']),
  ],
  {
    stdio: 'inherit',
    env: {
      ...process.env,
      PLAYWRIGHT_BROWSERS_PATH: resolve('.cache/pw'),
      TMP: temp,
      TEMP: temp,
      TMPDIR: temp,
    },
  },
)
process.exitCode = install.status ?? 1

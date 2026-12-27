import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  renameSync,
  statSync,
  unlinkSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

// Publish a completed file in a single rename so readers never see partial output.
export function writeAsset(target, bytes) {
  const body = Buffer.from(bytes)
  if (!body.length) throw Error('Empty asset: ' + target)
  if (existsSync(target) && readFileSync(target).equals(body)) return
  mkdirSync(dirname(target), { recursive: true })
  const tempDir = join('.cache', 'packaging')
  mkdirSync(tempDir, { recursive: true })
  const temp = join(tempDir, randomUUID() + '.tmp')
  try {
    writeFileSync(temp, body, { flag: 'wx' })
    renameSync(temp, target)
  } finally {
    if (existsSync(temp)) unlinkSync(temp)
  }
}

export function validateAssets(root = 'dist') {
  for (const project of ['pulseboard', 'beaconwatch']) {
    for (const file of [project + '.zip', project + '/README.md', project + '/docker-compose.yml']) {
      compare(join(root, 'kits', file), join('public', 'kits', file))
    }
  }
}

function compare(output, input) {
  if (statSync(output).size === 0) throw Error('Missing contents in ' + output)
  if (existsSync(input) && !readFileSync(output).equals(readFileSync(input)))
    throw Error('Incomplete copy of ' + input + ' in ' + output)
}

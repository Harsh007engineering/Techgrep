import {
  mkdirSync,
  existsSync,
  readFileSync,
  writeFileSync,
  readdirSync,
  renameSync,
  statSync,
  unlinkSync,
} from 'node:fs'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'

// A development server or a concurrently running verification may be
// reading these files. Publish a completed file in a single rename.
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
  const assets = join(root, 'assets')
  const names = readdirSync(assets)
  for (const name of ['page', 'server']) {
    const files = names.filter((f) => f.startsWith(name + '-') && f.endsWith('.txt'))
    if (files.length !== 1) throw Error('Expected one external ' + name + ' runtime, found ' + files.length)
    compare(join(assets, files[0]), join('src', 'generated', name + '.txt'))
  }
  for (const project of ['pulseboard', 'beaconwatch']) {
    for (const file of [project + '.zip', project + '/README.md', project + '/docker-compose.yml']) {
      compare(join(root, 'kits', file), join('public', 'kits', file))
    }
  }
}

function compare(output, input) {
  if (statSync(output).size === 0) throw Error('Missing contents in ' + output)
  if (existsSync(input) && !readFileSync(input).equals(readFileSync(output)))
    throw Error('Incomplete copy of ' + input + ' in ' + output)
}

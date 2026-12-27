import { zipSync } from 'fflate'
import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { writeAsset } from './assets.mjs'
import { join } from 'node:path'

const files = [
  'server.mjs',
  'test-server.mjs',
  'vite.config.mjs',
  'index.html',
  'eslint.config.mjs',
  'app.css',
  'Dockerfile',
  '.dockerignore',
  '.github/workflows/checks.yml',
  'public/mark.svg',
  'package.json',
  'package-lock.json',
]
const mtime = new Date(2026, 0, 1, 0, 0, 0)
for (const name of ['PulseBoard', 'BeaconWatch']) {
  const slug = name.toLowerCase()
  if (process.argv[2] && process.argv[2] !== slug) continue
  const output = join('public', 'kits', slug)
  const source = join('kits', slug)
  const zip = {}
  mkdirSync(output, { recursive: true })
  for (const f of files) {
    const data = readFileSync(join('kits', 'shared', f))
    zip[slug + '/' + f] =
      f === 'index.html' ? Buffer.from(data.toString().replace('PROJECT_NAME', name)) : data
  }
  for (const f of readdirSync(source).sort()) {
    if (!['project.mjs', 'client.jsx', 'docker-compose.yml', 'README.md', 'test.mjs'].includes(f)) continue
    const data = readFileSync(join(source, f))
    zip[slug + '/' + f] = data
    if (f === 'docker-compose.yml' || f === 'README.md') writeAsset(join(output, f), data)
  }
  zip[slug + '/.gitignore'] = Buffer.from('node_modules/\ndist/\n.env*\n*.log\n')
  for (const f of ['project.mjs', 'client.jsx', 'docker-compose.yml', 'README.md', 'test.mjs']) {
    if (!zip[slug + '/' + f]) throw Error('Incomplete ' + name + ' kit, missing ' + f)
  }
  writeAsset(output + '.zip', zipSync(zip, { level: 8, mtime }))
  console.log(name + ' · ' + Object.keys(zip).length + ' files packaged')
}

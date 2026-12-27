// Package the offline runtimes as self-contained scripts for opaque frames.
import { build } from 'esbuild'
import { writeAsset } from './assets.mjs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import stdlib from 'node-stdlib-browser'
import plugin from 'node-stdlib-browser/helpers/esbuild/plugin'

const require = createRequire(import.meta.url)
const http = resolve('sandbox/http.mjs')
const aliases = {
  ...stdlib,
  'node:diagnostics_channel': resolve('sandbox/diagnostics.mjs'),
  http,
  'node:http': http,
  stream: require.resolve('readable-stream/lib/ours/browser.js'),
  'node:stream': require.resolve('readable-stream/lib/ours/browser.js'),
}
for (const name of ['page', 'server']) {
  const { outputFiles } = await build({
    write: false,
    entryPoints: ['sandbox/' + name + '.mjs'],
    bundle: true,
    platform: 'browser',
    outfile: 'src/generated/' + name + '.txt',
    target: 'es2022',
    minify: true,
    loader: { '.css': 'text' },
    logLevel: 'warning',
    banner: name === 'server' ? { js: 'var window = globalThis;' } : {},
    define: { 'process.env.NODE_ENV': '"production"' },
    inject: [require.resolve('node-stdlib-browser/helpers/esbuild/shim')],
    plugins: [plugin(aliases)],
  })
  for (const file of outputFiles) {
    writeAsset(file.path, file.contents)
    console.log(name + ' runtime · ' + file.contents.length + ' bytes')
  }
}

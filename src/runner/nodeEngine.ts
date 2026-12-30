export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

export interface SimulatedResponse {
  status: number
  headers: Record<string, string>
  body: string
  matchedRoute?: string
}

export interface NodeServerHandle {
  port: number
  kind: 'express' | 'http'
  routes: { method: string; path: string }[]
  request: (method: HttpMethod, rawUrl: string, body?: string) => SimulatedResponse
}

export interface NodeRunResult {
  logs: { level: 'log' | 'error' | 'info'; text: string }[]
  server?: NodeServerHandle
}

type RouteEntry = {
  method: string
  path: string
  regex: RegExp
  paramNames: string[]
  handler: (req: SimReq, res: SimRes) => void
}

type SimReq = {
  method: string
  url: string
  path: string
  params: Record<string, string>
  query: Record<string, string>
  headers: Record<string, string>
  body: unknown
}

type SimRes = {
  statusCode: number
  setHeader: (k: string, v: string) => void
  status: (code: number) => SimRes
  send: (body: unknown) => void
  json: (body: unknown) => void
  end: (body?: unknown) => void
}

function compileRoute(pattern: string): { regex: RegExp; paramNames: string[] } {
  const paramNames: string[] = []
  const escaped = pattern
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/:([A-Za-z_]\w*)/g, (_m, name) => {
      paramNames.push(name)
      return '([^/]+)'
    })
  const final = escaped === '/' ? '^/$' : `^${escaped}/?$`
  return { regex: new RegExp(final), paramNames }
}

/** Tiny transform so simple ESM examples from the handbook (export/import) run cleanly in the browser simulator. */
function transformSimpleEsm(code: string): string {
  let out = code
  // import { a, b } from './math.mjs'
  out = out.replace(/import\s+\{([^}]+)\}\s+from\s+(['"])([^'"]+)\2\s*;?/g, (_m, names, _q, mod) => {
    return `const {${names}} = require('${mod}');`
  })
  // import foo from './mod'
  out = out.replace(/import\s+([A-Za-z_$][\w$]*)\s+from\s+(['"])([^'"]+)\2\s*;?/g, (_m, name, _q, mod) => {
    return `const __imp_${name} = require('${mod}'); const ${name} = __imp_${name}.default ?? __imp_${name};`
  })
  // export function foo(...)
  out = out.replace(/export\s+function\s+([A-Za-z_$][\w$]*)/g, (_m, name) => {
    return `exports.${name} = function ${name}`
  })
  // export const/let/var foo = ...
  out = out.replace(/export\s+(const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g, (_m, kw, name) => {
    return `${kw} ${name} = exports.${name} =`
  })
  // export default ...
  out = out.replace(/export\s+default\s+/g, 'module.exports = ')
  return out
}

function fmt(val: unknown): string {
  if (typeof val === 'string') return val
  if (val === undefined) return 'undefined'
  if (val === null) return 'null'
  if (val instanceof Error) return `${val.name}: ${val.message}`
  try {
    return JSON.stringify(val, null, 2)
  } catch {
    return String(val)
  }
}

export function runNodeSimulation(
  code: string,
  opts?: { entry?: string; files?: Record<string, string> },
): NodeRunResult {
  const logs: NodeRunResult['logs'] = []
  const entry = opts?.entry || 'app.js'
  const vfs: Record<string, string> = {
    'file.txt': 'Hello from virtual file.txt!\nThis file is provided by the in-browser Node.js simulator.',
    ...(opts?.files || {}),
    [entry]: code,
  }
  let server: NodeServerHandle | undefined

  const makeExpressApp = () => {
    const routes: RouteEntry[] = []
    const app = {
      use(..._args: unknown[]) {
        return app
      },
      get(path: string, handler: RouteEntry['handler']) {
        const { regex, paramNames } = compileRoute(path)
        routes.push({ method: 'GET', path, regex, paramNames, handler })
        return app
      },
      post(path: string, handler: RouteEntry['handler']) {
        const { regex, paramNames } = compileRoute(path)
        routes.push({ method: 'POST', path, regex, paramNames, handler })
        return app
      },
      put(path: string, handler: RouteEntry['handler']) {
        const { regex, paramNames } = compileRoute(path)
        routes.push({ method: 'PUT', path, regex, paramNames, handler })
        return app
      },
      delete(path: string, handler: RouteEntry['handler']) {
        const { regex, paramNames } = compileRoute(path)
        routes.push({ method: 'DELETE', path, regex, paramNames, handler })
        return app
      },
      listen(port = 3000, cb?: () => void) {
        server = {
          port: Number(port) || 3000,
          kind: 'express',
          routes: routes.map((r) => ({ method: r.method, path: r.path })),
          request(method, rawUrl, rawBody) {
            const url = new URL(rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl, `http://localhost:${port}`)
            const query: Record<string, string> = {}
            url.searchParams.forEach((v, k) => {
              query[k] = v
            })
            let parsedBody: unknown = rawBody
            if (rawBody) {
              try {
                parsedBody = JSON.parse(rawBody)
              } catch {}
            }
            for (const r of routes) {
              if (r.method !== method) continue
              const match = url.pathname.match(r.regex)
              if (match) {
                const params: Record<string, string> = {}
                r.paramNames.forEach((name, idx) => {
                  params[name] = decodeURIComponent(match[idx + 1] || '')
                })
                let status = 200
                const headers: Record<string, string> = { 'Content-Type': 'text/html; charset=utf-8' }
                let body = ''
                const req: SimReq = { method, url: rawUrl, path: url.pathname, params, query, headers: {}, body: parsedBody }
                const res: SimRes = {
                  statusCode: 200,
                  setHeader(k, v) {
                    headers[k] = v
                  },
                  status(c) {
                    status = c
                    this.statusCode = c
                    return this
                  },
                  send(data) {
                    if (typeof data === 'object' && data !== null) {
                      headers['Content-Type'] = 'application/json'
                      body = JSON.stringify(data, null, 2)
                    } else {
                      headers['Content-Type'] = 'text/plain; charset=utf-8'
                      body = String(data ?? '')
                    }
                  },
                  json(data) {
                    headers['Content-Type'] = 'application/json'
                    body = JSON.stringify(data, null, 2)
                  },
                  end(data) {
                    if (data !== undefined) body += String(data)
                  },
                }
                try {
                  r.handler(req, res)
                  status = res.statusCode !== 200 && status === 200 ? res.statusCode : status
                } catch (e) {
                  return {
                    status: 500,
                    headers: { 'Content-Type': 'text/plain' },
                    body: 'Handler Error: ' + (e as Error).message,
                    matchedRoute: `${r.method} ${r.path}`,
                  }
                }
                return { status, headers, body, matchedRoute: `${r.method} ${r.path}` }
              }
            }
            return {
              status: 404,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
              body: `Cannot ${method} ${url.pathname}`,
            }
          },
        }
        if (cb) cb()
        return server
      },
    }
    return app
  }

  const fakeExpress = Object.assign(() => makeExpressApp(), {
    json: () => () => {},
    static: () => () => {},
  })

  const fakeHttp = {
    createServer(handler: (req: SimReq, res: SimRes) => void) {
      return {
        listen(port = 3000, cb?: () => void) {
          server = {
            port: Number(port) || 3000,
            kind: 'http',
            routes: [{ method: 'ANY', path: '*' }],
            request(method, rawUrl, rawBody) {
              const url = new URL(rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl, `http://localhost:${port}`)
              const query: Record<string, string> = {}
              url.searchParams.forEach((v, k) => {
                query[k] = v
              })
              const headers: Record<string, string> = {}
              let body = ''
              const req: SimReq = { method, url: rawUrl, path: url.pathname, params: {}, query, headers: {}, body: rawBody }
              const res: SimRes = {
                statusCode: 200,
                setHeader(k, v) {
                  headers[k] = v
                },
                status(c) {
                  this.statusCode = c
                  return this
                },
                send(d) {
                  body = fmt(d)
                },
                json(d) {
                  headers['Content-Type'] = 'application/json'
                  body = JSON.stringify(d, null, 2)
                },
                end(d) {
                  if (d !== undefined) body += String(d)
                },
              }
              try {
                handler(req, res)
              } catch (e) {
                return { status: 500, headers: { 'Content-Type': 'text/plain' }, body: (e as Error).message }
              }
              return { status: res.statusCode, headers, body }
            },
          }
          if (cb) cb()
          return server
        },
      }
    },
  }

  const fakeFs = {
    readFileSync(filePath: string) {
      const clean = filePath.replace(/^\.\//, '')
      if (Object.prototype.hasOwnProperty.call(vfs, clean)) return vfs[clean]
      throw new Error(`ENOENT: no such file or directory, open '${filePath}'`)
    },
    writeFileSync(filePath: string, data: string) {
      const clean = filePath.replace(/^\.\//, '')
      vfs[clean] = String(data)
      logs.push({ level: 'info', text: `[fs] wrote ${clean} (${vfs[clean].length} bytes)` })
    },
    existsSync(filePath: string) {
      return Object.prototype.hasOwnProperty.call(vfs, filePath.replace(/^\.\//, ''))
    },
  }

  const fakePath = {
    join: (...parts: string[]) => parts.join('/').replace(/\/+/g, '/'),
    basename: (p: string) => p.split('/').pop() || p,
    dirname: (p: string) => p.split('/').slice(0, -1).join('/') || '/',
    extname: (p: string) => {
      const m = p.match(/\.[^./]+$/)
      return m ? m[0] : ''
    },
  }

  const loaded: Record<string, { exports: unknown }> = {}
  const fakeConsole = {
    log: (...args: unknown[]) => logs.push({ level: 'log', text: args.map(fmt).join(' ') }),
    info: (...args: unknown[]) => logs.push({ level: 'info', text: args.map(fmt).join(' ') }),
    warn: (...args: unknown[]) => logs.push({ level: 'info', text: args.map(fmt).join(' ') }),
    error: (...args: unknown[]) => logs.push({ level: 'error', text: args.map(fmt).join(' ') }),
  }

  function fakeRequire(spec: string): unknown {
    if (spec === 'express') return fakeExpress
    if (spec === 'http' || spec === 'node:http') return fakeHttp
    if (spec === 'fs' || spec === 'node:fs') return fakeFs
    if (spec === 'path' || spec === 'node:path') return fakePath
    const candidates = [
      spec.replace(/^\.\//, ''),
      spec.replace(/^\.\//, '') + '.js',
      spec.replace(/^\.\//, '') + '.mjs',
    ]
    const file = candidates.find((c) => Object.prototype.hasOwnProperty.call(vfs, c))
    if (file) {
      if (loaded[file]) return loaded[file].exports
      const mod = { exports: {} as unknown }
      loaded[file] = mod
      execFile(file, vfs[file], mod)
      return mod.exports
    }
    throw new Error(`Cannot find module '${spec}' in simulator.`)
  }

  function execFile(fileName: string, source: string, mod: { exports: unknown }) {
    const transformed = transformSimpleEsm(source)
    const dir = '/Users/learner/project'
    const full = `${dir}/${fileName}`
    const fn = new Function(
      'exports',
      'require',
      'module',
      '__filename',
      '__dirname',
      'console',
      transformed,
    )
    fn(mod.exports, fakeRequire, mod, full, dir, fakeConsole)
  }

  try {
    const mainMod = { exports: {} as unknown }
    loaded[entry] = mainMod
    execFile(entry, code, mainMod)
    if (!logs.length && !server) {
      logs.push({ level: 'info', text: 'Executed cleanly (no console output).' })
    }
  } catch (e) {
    logs.push({ level: 'error', text: `${(e as Error).name}: ${(e as Error).message}` })
  }

  return { logs, server }
}

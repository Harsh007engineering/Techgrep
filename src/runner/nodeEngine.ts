import { instrumentLoopGuard } from './loopGuard'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

export interface SimulatedResponse {
  status: number
  headers: Record<string, string>
  body: string
  matchedRoute?: string
  durationMs: number
}

export interface NodeServerInfo {
  port: number
  kind: 'express' | 'http'
  routes: { method: string; path: string }[]
}

export interface NodeServerHandle extends NodeServerInfo {
  request: (method: HttpMethod, rawUrl: string, body?: string) => SimulatedResponse
}

export interface NodeRunResult {
  logs: { level: 'log' | 'error' | 'info'; text: string }[]
  server?: NodeServerHandle
  durationMs: number
}

type SimReq = {
  method: string
  url: string
  originalUrl: string
  path: string
  params: Record<string, string>
  query: Record<string, string>
  headers: Record<string, string>
  body: unknown
}

type SimRes = {
  statusCode: number
  headersSent: boolean
  setHeader: (k: string, v: string) => void
  getHeader: (k: string) => string | undefined
  status: (code: number) => SimRes
  send: (body: unknown) => void
  json: (body: unknown) => void
  end: (body?: unknown) => void
}

type NextFn = (err?: unknown) => void

type MiddlewareEntry = {
  kind: 'mw' | 'route'
  method: string
  prefix?: string
  path?: string
  regex?: RegExp
  paramNames: string[]
  handler: (req: SimReq, res: SimRes, next: NextFn) => void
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

/** Transforms simple ESM syntax so handbook ESM examples run cleanly in the browser Worker. */
function transformSimpleEsm(code: string): string {
  let out = code
  out = out.replace(/import\s+\{([^}]+)\}\s+from\s+(['"])([^'"]+)\2\s*;?/g, (_m, names, _q, mod) => {
    return `const {${names}} = require('${mod}');`
  })
  out = out.replace(
    /import\s+([A-Za-z_$][\w$]*)\s+from\s+(['"])([^'"]+)\2\s*;?/g,
    (_m, name, _q, mod) => {
      return `const __imp_${name} = require('${mod}'); const ${name} = __imp_${name}.default ?? __imp_${name};`
    },
  )
  out = out.replace(/export\s+function\s+([A-Za-z_$][\w$]*)/g, (_m, name) => {
    return `exports.${name} = function ${name}`
  })
  out = out.replace(/export\s+(const|let|var)\s+([A-Za-z_$][\w$]*)\s*=/g, (_m, kw, name) => {
    return `${kw} ${name} = exports.${name} =`
  })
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

function extractLine(err: unknown): number | undefined {
  const stack = err instanceof Error && err.stack ? err.stack : ''
  const m = stack.match(/<anonymous>:(\d+):\d+/)
  if (!m) return undefined
  const n = parseInt(m[1], 10)
  return n > 2 ? n - 2 : 1
}

export function runNodeSimulation(
  code: string,
  opts?: { entry?: string; files?: Record<string, string> },
): NodeRunResult {
  const start = performance.now()
  const logs: NodeRunResult['logs'] = []
  const entry = opts?.entry || 'app.js'
  const vfs: Record<string, string> = {
    'file.txt':
      'Hello from virtual file.txt!\nThis file lives inside the isolated Node.js Worker filesystem.',
    ...(opts?.files || {}),
    [entry]: code,
  }
  let server: NodeServerHandle | undefined
  let loopTicks = 0
  let loopStart = Date.now()
  const tick = () => {
    loopTicks++
    if (loopTicks > 250000 || Date.now() - loopStart > 1500) {
      throw new Error('Execution halted: possible infinite loop (> 1.5s or 250k iterations).')
    }
  }

  class MiniEventEmitter {
    private map = new Map<string, ((...args: unknown[]) => void)[]>()
    on(event: string, fn: (...args: unknown[]) => void) {
      const list = this.map.get(event) || []
      list.push(fn)
      this.map.set(event, list)
      return this
    }
    once(event: string, fn: (...args: unknown[]) => void) {
      const wrapper = (...args: unknown[]) => {
        this.off(event, wrapper)
        fn(...args)
      }
      return this.on(event, wrapper)
    }
    off(event: string, fn: (...args: unknown[]) => void) {
      const list = this.map.get(event) || []
      this.map.set(
        event,
        list.filter((f) => f !== fn),
      )
      return this
    }
    emit(event: string, ...args: unknown[]) {
      const list = this.map.get(event) || []
      list.forEach((fn) => fn(...args))
      return list.length > 0
    }
  }

  const makeExpressApp = () => {
    const stack: MiddlewareEntry[] = []
    const routesMeta: { method: string; path: string }[] = []

    const addRoute = (method: string, path: string, handlers: MiddlewareEntry['handler'][]) => {
      const { regex, paramNames } = compileRoute(path)
      routesMeta.push({ method, path })
      for (const h of handlers) {
        stack.push({ kind: 'route', method, path, regex, paramNames, handler: h })
      }
    }

    const app = {
      use(...args: unknown[]) {
        if (typeof args[0] === 'string') {
          const prefix = args[0]
          for (const fn of args.slice(1)) {
            if (typeof fn === 'function') {
              stack.push({
                kind: 'mw',
                method: 'ANY',
                prefix,
                paramNames: [],
                handler: fn as MiddlewareEntry['handler'],
              })
            }
          }
        } else {
          for (const fn of args) {
            if (typeof fn === 'function') {
              stack.push({
                kind: 'mw',
                method: 'ANY',
                prefix: '/',
                paramNames: [],
                handler: fn as MiddlewareEntry['handler'],
              })
            }
          }
        }
        return app
      },
      get: (path: string, ...handlers: MiddlewareEntry['handler'][]) => {
        addRoute('GET', path, handlers)
        return app
      },
      post: (path: string, ...handlers: MiddlewareEntry['handler'][]) => {
        addRoute('POST', path, handlers)
        return app
      },
      put: (path: string, ...handlers: MiddlewareEntry['handler'][]) => {
        addRoute('PUT', path, handlers)
        return app
      },
      delete: (path: string, ...handlers: MiddlewareEntry['handler'][]) => {
        addRoute('DELETE', path, handlers)
        return app
      },
      patch: (path: string, ...handlers: MiddlewareEntry['handler'][]) => {
        addRoute('PATCH', path, handlers)
        return app
      },
      all: (path: string, ...handlers: MiddlewareEntry['handler'][]) => {
        addRoute('ANY', path, handlers)
        return app
      },
      listen(port = 3000, cb?: () => void) {
        server = {
          port: Number(port) || 3000,
          kind: 'express',
          routes: [...routesMeta],
          request(method, rawUrl, rawBody) {
            const reqStart = performance.now()
            loopTicks = 0
            loopStart = Date.now()
            const url = new URL(
              rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl,
              `http://localhost:${port}`,
            )
            const query: Record<string, string> = {}
            url.searchParams.forEach((v, k) => {
              query[k] = v
            })
            let parsedBody: unknown = rawBody
            const reqHeaders: Record<string, string> = {}
            if (rawBody) {
              reqHeaders['content-type'] = 'application/json'
              try {
                parsedBody = JSON.parse(rawBody)
              } catch {}
            }
            let status = 200
            const headers: Record<string, string> = { 'Content-Type': 'text/html; charset=utf-8' }
            let body = ''
            let finished = false
            let matchedRoute: string | undefined

            const req: SimReq = {
              method,
              url: rawUrl,
              originalUrl: rawUrl,
              path: url.pathname,
              params: {},
              query,
              headers: reqHeaders,
              body: parsedBody,
            }
            const res: SimRes = {
              statusCode: 200,
              headersSent: false,
              setHeader(k, v) {
                headers[k] = v
              },
              getHeader(k) {
                return headers[k]
              },
              status(c) {
                status = c
                this.statusCode = c
                return this
              },
              send(data) {
                finished = true
                this.headersSent = true
                if (typeof data === 'object' && data !== null) {
                  headers['Content-Type'] = 'application/json'
                  body = JSON.stringify(data, null, 2)
                } else {
                  headers['Content-Type'] =
                    typeof data === 'string' && /<[^>]+>/.test(data)
                      ? 'text/html; charset=utf-8'
                      : 'text/plain; charset=utf-8'
                  body = String(data ?? '')
                }
              },
              json(data) {
                finished = true
                this.headersSent = true
                headers['Content-Type'] = 'application/json'
                body = JSON.stringify(data, null, 2)
              },
              end(data) {
                finished = true
                this.headersSent = true
                if (data !== undefined) body += String(data)
              },
            }

            let idx = 0
            const next = (err?: unknown) => {
              if (err) {
                status = 500
                headers['Content-Type'] = 'text/plain; charset=utf-8'
                body = err instanceof Error ? err.message : String(err)
                finished = true
                return
              }
              while (idx < stack.length && !finished) {
                const layer = stack[idx++]
                if (layer.kind === 'mw') {
                  const prefix = layer.prefix || '/'
                  if (prefix === '/' || url.pathname === prefix || url.pathname.startsWith(prefix + '/')) {
                    let calledNext = false
                    try {
                      layer.handler(req, res, (e) => {
                        calledNext = true
                        next(e)
                      })
                    } catch (e) {
                      next(e)
                      return
                    }
                    if (!calledNext) return
                  }
                } else if (
                  (layer.method === 'ANY' || layer.method === method) &&
                  layer.regex
                ) {
                  const match = url.pathname.match(layer.regex)
                  if (match) {
                    const params: Record<string, string> = {}
                    layer.paramNames.forEach((name, i) => {
                      params[name] = decodeURIComponent(match[i + 1] || '')
                    })
                    req.params = params
                    matchedRoute = `${layer.method} ${layer.path}`
                    let calledNext = false
                    try {
                      layer.handler(req, res, (e) => {
                        calledNext = true
                        next(e)
                      })
                      status = res.statusCode !== 200 && status === 200 ? res.statusCode : status
                    } catch (e) {
                      return void (
                        (status = 500),
                        (headers['Content-Type'] = 'text/plain; charset=utf-8'),
                        (body = 'Handler Error: ' + (e as Error).message),
                        (finished = true)
                      )
                    }
                    if (!calledNext) return
                  }
                }
              }
            }
            next()

            if (!finished) {
              return {
                status: 404,
                headers: { 'Content-Type': 'text/plain; charset=utf-8' },
                body: `Cannot ${method} ${url.pathname}`,
                durationMs: Math.round(performance.now() - reqStart),
              }
            }
            return {
              status,
              headers,
              body,
              matchedRoute,
              durationMs: Math.round(performance.now() - reqStart),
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
    json: () => (req: SimReq, _res: SimRes, next: NextFn) => {
      if (typeof req.body === 'string' && req.body.trim()) {
        try {
          req.body = JSON.parse(req.body)
        } catch {}
      }
      next()
    },
    urlencoded: () => (_req: SimReq, _res: SimRes, next: NextFn) => next(),
    static: () => (_req: SimReq, _res: SimRes, next: NextFn) => next(),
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
              const reqStart = performance.now()
              loopTicks = 0
              loopStart = Date.now()
              const url = new URL(
                rawUrl.startsWith('/') ? rawUrl : '/' + rawUrl,
                `http://localhost:${port}`,
              )
              const query: Record<string, string> = {}
              url.searchParams.forEach((v, k) => {
                query[k] = v
              })
              const headers: Record<string, string> = {}
              let body = ''
              const req: SimReq = {
                method,
                url: rawUrl,
                originalUrl: rawUrl,
                path: url.pathname,
                params: {},
                query,
                headers: {},
                body: rawBody,
              }
              const res: SimRes = {
                statusCode: 200,
                headersSent: false,
                setHeader(k, v) {
                  headers[k] = v
                },
                getHeader(k) {
                  return headers[k]
                },
                status(c) {
                  this.statusCode = c
                  return this
                },
                send(d) {
                  this.headersSent = true
                  body = fmt(d)
                },
                json(d) {
                  this.headersSent = true
                  headers['Content-Type'] = 'application/json'
                  body = JSON.stringify(d, null, 2)
                },
                end(d) {
                  this.headersSent = true
                  if (d !== undefined) body += String(d)
                },
              }
              try {
                handler(req, res)
              } catch (e) {
                return {
                  status: 500,
                  headers: { 'Content-Type': 'text/plain' },
                  body: (e as Error).message,
                  durationMs: Math.round(performance.now() - reqStart),
                }
              }
              return {
                status: res.statusCode,
                headers,
                body,
                durationMs: Math.round(performance.now() - reqStart),
              }
            },
          }
          if (cb) cb()
          return server
        },
      }
    },
  }

  const normalizeVfs = (p: string) => p.replace(/^\.\//, '')
  const fakeFs = {
    readFileSync(filePath: string) {
      const clean = normalizeVfs(filePath)
      if (Object.prototype.hasOwnProperty.call(vfs, clean)) return vfs[clean]
      throw new Error(`ENOENT: no such file or directory, open '${filePath}'`)
    },
    readFile(filePath: string, _encOrCb: unknown, maybeCb?: (err: Error | null, data?: string) => void) {
      const cb = (typeof _encOrCb === 'function' ? _encOrCb : maybeCb) as
        | ((err: Error | null, data?: string) => void)
        | undefined
      try {
        const data = fakeFs.readFileSync(filePath)
        cb?.(null, data)
      } catch (e) {
        cb?.(e as Error)
      }
    },
    writeFileSync(filePath: string, data: string) {
      const clean = normalizeVfs(filePath)
      vfs[clean] = String(data)
      logs.push({ level: 'info', text: `[fs] wrote ${clean} (${vfs[clean].length} bytes)` })
    },
    writeFile(filePath: string, data: string, cb?: (err: Error | null) => void) {
      try {
        fakeFs.writeFileSync(filePath, data)
        cb?.(null)
      } catch (e) {
        cb?.(e as Error)
      }
    },
    appendFileSync(filePath: string, data: string) {
      const clean = normalizeVfs(filePath)
      vfs[clean] = (vfs[clean] || '') + String(data)
      logs.push({ level: 'info', text: `[fs] appended to ${clean} (${String(data).length} bytes)` })
    },
    unlinkSync(filePath: string) {
      const clean = normalizeVfs(filePath)
      if (!Object.prototype.hasOwnProperty.call(vfs, clean)) {
        throw new Error(`ENOENT: no such file or directory, unlink '${filePath}'`)
      }
      delete vfs[clean]
      logs.push({ level: 'info', text: `[fs] deleted ${clean}` })
    },
    readdirSync() {
      return Object.keys(vfs)
    },
    existsSync(filePath: string) {
      return Object.prototype.hasOwnProperty.call(vfs, normalizeVfs(filePath))
    },
  }

  const fakePath = {
    join: (...parts: string[]) => parts.join('/').replace(/\/+/g, '/'),
    resolve: (...parts: string[]) =>
      ('/workspace/' + parts.join('/')).replace(/\/+/g, '/'),
    basename: (p: string) => p.split('/').pop() || p,
    dirname: (p: string) => p.split('/').slice(0, -1).join('/') || '/',
    extname: (p: string) => {
      const m = p.match(/\.[^./]+$/)
      return m ? m[0] : ''
    },
  }

  const fakeUrl = {
    URL,
    URLSearchParams,
    parse: (raw: string) => new URL(raw, 'http://localhost'),
  }

  const fakeEvents = { EventEmitter: MiniEventEmitter }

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
    if (spec === 'url' || spec === 'node:url') return fakeUrl
    if (spec === 'events' || spec === 'node:events') return fakeEvents
    const clean = normalizeVfs(spec)
    const candidates = [clean, clean + '.js', clean + '.mjs']
    const file = candidates.find((c) => Object.prototype.hasOwnProperty.call(vfs, c))
    if (file) {
      if (loaded[file]) return loaded[file].exports
      const mod = { exports: {} as unknown }
      loaded[file] = mod
      execFile(file, vfs[file], mod)
      return mod.exports
    }
    throw new Error(`Cannot find module '${spec}' in browser Node.js Worker.`)
  }

  function execFile(fileName: string, source: string, mod: { exports: unknown }) {
    const transformed = instrumentLoopGuard(transformSimpleEsm(source), '__tgTick')
    const dir = '/workspace/project'
    const full = `${dir}/${fileName}`
    const fn = new Function(
      'exports',
      'require',
      'module',
      '__filename',
      '__dirname',
      'console',
      '__tgTick',
      'window',
      'document',
      'self',
      'globalThis',
      'fetch',
      'XMLHttpRequest',
      'WebSocket',
      'importScripts',
      'indexedDB',
      'localStorage',
      transformed,
    )
    fn(
      mod.exports,
      fakeRequire,
      mod,
      full,
      dir,
      fakeConsole,
      tick,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
    )
  }

  try {
    const mainMod = { exports: {} as unknown }
    loaded[entry] = mainMod
    execFile(entry, code, mainMod)
    if (!logs.length && !server) {
      logs.push({ level: 'info', text: 'Executed cleanly (no console output).' })
    }
  } catch (e) {
    const line = extractLine(e)
    const msg = `${(e as Error).name}: ${(e as Error).message}`
    logs.push({ level: 'error', text: line ? `Line ${line}: ${msg}` : msg })
  }

  return { logs, server, durationMs: Math.round(performance.now() - start) }
}

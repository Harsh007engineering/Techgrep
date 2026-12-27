import { transform } from 'sucrase'
import { parse } from 'acorn'
import { simple } from 'acorn-walk'

export const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
export const show = (value) => {
  if (typeof value === 'string') return value
  if (value instanceof Error) return value.message
  try {
    return JSON.stringify(value, null, 2) ?? String(value)
  } catch {
    return String(value)
  }
}
function normalized(value) {
  if (Array.isArray(value)) return value.map(normalized)
  if (value && Object.getPrototypeOf(value) === Object.prototype)
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, normalized(value[k])]),
    )
  return value
}
function eq(actual, expected) {
  const match =
    Object.is(actual, expected) ||
    (actual != null &&
      typeof actual === 'object' &&
      JSON.stringify(normalized(actual)) === JSON.stringify(normalized(expected)))
  if (!match)
    throw Error('Expected ' + show(expected).slice(0, 220) + ' · received ' + show(actual).slice(0, 220))
  return true
}
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor
// Instrument loop bodies, including a loop with a single unbraced statement.
// A worker timeout backs this up for server lessons.
export function budgeted(code, sourceType = 'script') {
  const ast = parse(code, {
    ecmaVersion: 'latest',
    sourceType,
    allowAwaitOutsideFunction: true,
    allowReturnOutsideFunction: true,
  })
  const edits = []
  function guard({ body }) {
    edits.push([body.start, '{__loopBudget();'], [body.end, '}'])
  }
  simple(ast, {
    WhileStatement: guard,
    DoWhileStatement: guard,
    ForStatement: guard,
    ForOfStatement: guard,
    ForInStatement: guard,
  })
  for (const [i, s] of edits.sort((a, b) => b[0] - a[0])) code = code.slice(0, i) + s + code.slice(i)
  return code
}

export async function execute(input, post, host) {
  let count = 0
  let error
  const log = (...args) => {
    if (count++ < 100) post({ log: args.map(show).join(' ').slice(0, 6000) })
  }
  for (const name of ['log', 'info', 'warn', 'error', 'debug', 'table']) console[name] = log
  function fail(e) {
    e.preventDefault()
    error = show(e.error || e.reason || e.message)
    log(error)
  }
  addEventListener('error', fail)
  addEventListener('unhandledrejection', fail)
  const results = []
  try {
    const { code, checks, mode, runner, example } = input
    const modules = host.modules || {}
    const mod = { exports: {} }
    const env = {
      delay,
      eq,
      ...host.globals,
      require(id) {
        if (Object.hasOwn(modules, id)) return modules[id]
        throw Error(
          'Module "' +
            id +
            '" is unavailable in this lab. Available modules: ' +
            Object.keys(modules).join(', '),
        )
      },
      module: mod,
      exports: mod.exports,
    }
    let budget = 0
    env.__loopBudget = () => {
      if (++budget > 2_000_000) throw Error('Loop limit exceeded. Check the termination condition.')
    }
    if (host.prepare) await host.prepare(input, env)
    if (!['html', 'css', 'tailwind', 'yaml', 'docker'].includes(runner)) {
      const source = transform(code, {
        transforms: ['jsx', 'imports'],
        production: true,
        jsxRuntime: 'automatic',
      }).code
      await new AsyncFunction(...Object.keys(env), budgeted(source))(...Object.values(env))
    }
    env.api = input.state ?? mod.exports
    if (host.mount) await host.mount(input, env, log, post)
    if (mode === 'preview' && example && !input.request) {
      const value = await new AsyncFunction(...Object.keys(env), example)(...Object.values(env))
      if (value !== undefined) log(value)
    }
    for (const { name, run } of checks) {
      try {
        const value = await new AsyncFunction(...Object.keys(env), run)(...Object.values(env))
        if (error) throw Error(error)
        if (value !== true) throw Error('Condition was ' + show(value) + '. Check the expected behavior.')
        results.push({ name, pass: true })
      } catch (e) {
        results.push({ name, pass: false, detail: show(e).slice(0, 600) })
      }
    }
  } catch (e) {
    error = show(e)
  }
  post({ done: true, results, error })
}

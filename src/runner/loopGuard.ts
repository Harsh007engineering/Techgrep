import { parse } from 'acorn'

export interface LintIssue {
  from: number
  to: number
  line: number
  column: number
  message: string
}

/**
 * Checks JavaScript syntax with Acorn and returns line/column diagnostics
 * suitable for CodeMirror lint markers.
 */
export function checkJsSyntax(code: string): LintIssue[] {
  if (!code.trim()) return []
  try {
    parse(code, { ecmaVersion: 'latest', sourceType: 'module', allowReturnOutsideFunction: true })
    return []
  } catch (err) {
    const e = err as SyntaxError & {
      pos?: number
      loc?: { line: number; column: number }
    }
    const pos = Math.min(code.length, Math.max(0, e.pos ?? 0))
    const to = Math.min(code.length, pos + 1)
    return [
      {
        from: pos,
        to: to === pos ? pos : to,
        line: e.loc?.line ?? 1,
        column: (e.loc?.column ?? 0) + 1,
        message: e.message.replace(/\s*\(\d+:\d+\)\s*$/, ''),
      },
    ]
  }
}

/**
 * Instruments loops (`for`, `for..in`, `for..of`, `while`, `do..while`) with a lightweight
 * time/iteration guard so accidental infinite loops terminate cleanly instead of hanging.
 * Falls back to the original code on syntax error so real SyntaxErrors report accurately.
 */
export function instrumentLoopGuard(code: string, guardFn = '__tgTick'): string {
  if (!code.trim()) return code
  let ast: unknown
  try {
    ast = parse(code, {
      ecmaVersion: 'latest',
      sourceType: 'script',
      allowReturnOutsideFunction: true,
    })
  } catch {
    return code
  }

  type Patch = { pos: number; text: string }
  const patches: Patch[] = []

  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      node.forEach(visit)
      return
    }
    const n = node as Record<string, unknown> & {
      type?: string
      body?: { type?: string; start: number; end: number }
    }
    if (
      (n.type === 'ForStatement' ||
        n.type === 'ForInStatement' ||
        n.type === 'ForOfStatement' ||
        n.type === 'WhileStatement' ||
        n.type === 'DoWhileStatement') &&
      n.body
    ) {
      if (n.body.type === 'BlockStatement') {
        patches.push({ pos: n.body.start + 1, text: `${guardFn}();` })
      } else {
        patches.push({ pos: n.body.start, text: `{${guardFn}();` })
        patches.push({ pos: n.body.end, text: '}' })
      }
    }
    for (const [key, val] of Object.entries(n)) {
      if (key === 'start' || key === 'end' || key === 'loc' || key === 'range') continue
      if (val && typeof val === 'object') visit(val)
    }
  }

  visit(ast)
  if (!patches.length) return code

  // Apply patches from end to start so character offsets stay valid
  patches.sort((a, b) => b.pos - a.pos)
  let out = code
  for (const p of patches) {
    out = out.slice(0, p.pos) + p.text + out.slice(p.pos)
  }
  return out
}

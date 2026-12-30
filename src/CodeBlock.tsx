import { useState, type ReactNode } from 'react'
import { Check, Clipboard, Terminal } from 'lucide-react'
import type { CodeLang } from './types'

const LANG_LABEL: Record<CodeLang, string> = {
  html: 'HTML',
  css: 'CSS',
  js: 'JavaScript',
  jsx: 'JSX',
  bash: 'Terminal',
  yaml: 'YAML',
  json: 'JSON',
  text: 'Text',
}

const JS_KEYWORDS = new Set([
  'async',
  'await',
  'break',
  'case',
  'catch',
  'class',
  'const',
  'continue',
  'default',
  'delete',
  'else',
  'export',
  'extends',
  'false',
  'finally',
  'for',
  'from',
  'function',
  'if',
  'import',
  'in',
  'instanceof',
  'let',
  'new',
  'null',
  'of',
  'return',
  'static',
  'super',
  'switch',
  'this',
  'throw',
  'true',
  'try',
  'typeof',
  'undefined',
  'var',
  'void',
  'while',
  'yield',
])

const TOKEN_RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%|ms|s|fr|deg)?\b|\b[A-Za-z_$][\w$]*\b|<\/?[A-Za-z][\w-]*|\/>)/g

export function highlight(source: string, language: CodeLang): ReactNode[] {
  if (language === 'text') return [source]
  const nodes: ReactNode[] = []
  let last = 0
  let i = 0
  for (const match of source.matchAll(TOKEN_RE)) {
    const start = match.index ?? 0
    if (start > last) nodes.push(source.slice(last, start))
    const tok = match[0]
    let cls = ''
    if (
      tok.startsWith('//') ||
      tok.startsWith('/*') ||
      tok.startsWith('<!--') ||
      (tok.startsWith('#') && (language === 'bash' || language === 'yaml'))
    ) {
      cls = 'tok-comment'
    } else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`')) {
      cls = 'tok-string'
    } else if (tok.startsWith('<') || tok === '/>') {
      cls = 'tok-tag'
    } else if (/^\d/.test(tok)) {
      cls = 'tok-num'
    } else if ((language === 'js' || language === 'jsx') && JS_KEYWORDS.has(tok)) {
      cls = 'tok-kw'
    } else if (
      language === 'bash' &&
      ['git', 'npm', 'node', 'docker', 'gh', 'write', 'cd', 'mkdir', 'curl'].includes(tok)
    ) {
      cls = 'tok-kw'
    } else if (language === 'css' && ['media', 'theme', 'container', 'custom'].includes(tok)) {
      cls = 'tok-kw'
    } else if (language === 'json' && (tok === 'true' || tok === 'false' || tok === 'null')) {
      cls = 'tok-kw'
    } else if (language === 'yaml' && (tok === 'true' || tok === 'false' || tok === 'null')) {
      cls = 'tok-kw'
    } else if (tok === 'document' || tok === 'window' || tok === 'console' || tok === 'Math' || tok === 'Object' || tok === 'Array' || tok === 'Promise' || tok === 'JSON' || tok === 'Number' || tok === 'Buffer' || tok === 'URL' || tok === 'Map' || tok === 'Set' || tok === 'Error' || tok === 'RangeError' || tok === 'TypeError' || tok === 'Response' || tok === 'AbortController' || tok === 'FormData' || tok === 'TextDecoder' || tok === 'EventTarget') {
      cls = 'tok-fn'
    }
    nodes.push(
      cls ? (
        <span key={i++} className={cls}>
          {tok}
        </span>
      ) : (
        tok
      ),
    )
    last = start + tok.length
  }
  if (last < source.length) nodes.push(source.slice(last))
  return nodes
}

/** Safely render inline `code`, **bold**, and *italic* without HTML injection. */
export function renderInline(text: string): ReactNode {
  if (!text.includes('`') && !text.includes('*')) return text
  const parts: ReactNode[] = []
  const re = /(`[^`\n]+`|\*\*(?:`[^`\n]+`|[^*\n])+?\*\*|(?<!\*)\*(?!\s)(?:`[^`\n]+`|[^*\n])+?(?<!\s)\*(?!\*))/g
  let last = 0
  let key = 0
  for (const m of text.matchAll(re)) {
    const start = m.index ?? 0
    if (start > last) parts.push(text.slice(last, start))
    const tok = m[0]
    if (tok.startsWith('`') && tok.endsWith('`')) {
      parts.push(
        <code className="inline-code" key={key++}>
          {tok.slice(1, -1)}
        </code>,
      )
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      parts.push(<strong key={key++}>{renderInline(tok.slice(2, -2))}</strong>)
    } else if (tok.startsWith('*') && tok.endsWith('*')) {
      parts.push(<em key={key++}>{renderInline(tok.slice(1, -1))}</em>)
    } else {
      parts.push(tok)
    }
    last = start + tok.length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts
}

export function CodeBlock({
  label,
  language,
  source,
  explanation,
  output,
  tone,
}: {
  label?: string
  language: CodeLang
  source: string
  explanation?: string
  output?: string
  tone?: 'wrong' | 'right'
}) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready')

  async function copy() {
    try {
      await navigator.clipboard.writeText(source)
      setStatus('copied')
      setTimeout(() => setStatus('ready'), 1800)
    } catch {
      setStatus('manual')
    }
  }

  return (
    <figure className={'code-card ' + (tone ? 'tone-' + tone : '')}>
      <div className="code-head">
        <span className="code-label">{label || LANG_LABEL[language]}</span>
        <span className="code-lang">{LANG_LABEL[language]}</span>
        <button
          type="button"
          className="code-copy"
          aria-label={status === 'copied' ? 'Copied code' : 'Copy code'}
          onClick={copy}
        >
          {status === 'copied' ? <Check size={14} /> : <Clipboard size={14} />}
          <span>{status === 'copied' ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      {status === 'manual' && (
        <label className="copy-manual">
          Select and copy this snippet
          <textarea
            autoFocus
            readOnly
            rows={Math.min(8, Math.max(3, source.split('\n').length))}
            onFocus={(e) => e.target.select()}
            value={source}
          />
        </label>
      )}
      <pre tabIndex={0} aria-label={`${label || LANG_LABEL[language]} code`}>
        <code>{highlight(source, language)}</code>
      </pre>
      {output && (
        <div className="code-output">
          <div className="code-output-head">
            <Terminal size={13} />
            Result / output
          </div>
          <pre>{output}</pre>
        </div>
      )}
      {explanation && <figcaption>{renderInline(explanation)}</figcaption>}
    </figure>
  )
}

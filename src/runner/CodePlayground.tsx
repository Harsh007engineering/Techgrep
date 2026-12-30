import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CodeMirror, { EditorView, keymap } from '@uiw/react-codemirror'
import { html as htmlLang } from '@codemirror/lang-html'
import { css as cssLang } from '@codemirror/lang-css'
import { javascript as jsLang } from '@codemirror/lang-javascript'
import { HighlightStyle, indentOnInput, syntaxHighlighting, foldGutter } from '@codemirror/language'
import { autocompletion } from '@codemirror/autocomplete'
import { indentWithTab } from '@codemirror/commands'
import { linter, lintGutter, type Diagnostic } from '@codemirror/lint'
import { searchKeymap, highlightSelectionMatches } from '@codemirror/search'
import { oneDark } from '@codemirror/theme-one-dark'
import { tags } from '@lezer/highlight'
import {
  Check,
  Code2,
  Copy,
  Database,
  ExternalLink,
  FilePlus2,
  Keyboard,
  Maximize2,
  Minimize2,
  Minus,
  Monitor,
  Moon,
  Play,
  Plus,
  RotateCcw,
  Send,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  Terminal,
  Trash2,
  X,
} from 'lucide-react'
import type { RunSpec } from '../handbook/types'
import { buildWebSrcDoc, type ConsoleEntry } from './buildSrcDoc'
import { createSeedSchoolDb, type MongoDbState } from './mongoEngine'
import { MongoWorkerClient } from './mongoClient'
import { type HttpMethod, type NodeServerInfo, type SimulatedResponse } from './nodeEngine'
import { NodeWorkerClient } from './nodeClient'
import { formatCode, type FormatLang } from './formatCode'
import { mongoCompletions, nodeCompletions } from './completions'
import { checkJsSyntax } from './loopGuard'
import {
  clearSavedEdit,
  loadEditorPrefs,
  loadSavedEdit,
  saveEdit,
  saveEditorPrefs,
} from './persistence'
import './runner.css'

/** High-contrast light syntax highlight theme (WCAG AA >= 4.5:1 on white). */
const accessibleLightHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword], color: '#1d4ed8' },
    { tag: [tags.string, tags.character], color: '#046c4e' },
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#b53200' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#7c2d12' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#5b6472', fontStyle: 'italic' },
    { tag: [tags.tagName, tags.propertyName], color: '#1e40af' },
    { tag: [tags.attributeName], color: '#9a3412' },
    { tag: [tags.className, tags.typeName], color: '#6d28d9' },
    { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: '#0f172a' },
  ]),
)

function useSiteIsDark() {
  const [dark, setDark] = useState(
    () => typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark',
  )
  useEffect(() => {
    const obs = new MutationObserver(() => {
      setDark(document.documentElement.dataset.theme === 'dark')
    })
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

const MODE_LABELS = {
  web: { label: 'HTML / CSS / JS', hint: 'Sandboxed Live Preview' },
  js: { label: 'JavaScript', hint: 'Sandboxed Console + DOM' },
  mongo: { label: 'MongoDB Shell', hint: 'Isolated Worker · mingo' },
  node: { label: 'Node / Express', hint: 'Isolated Worker · HTTP' },
} as const

type RunStatus =
  | { state: 'idle' }
  | { state: 'running' }
  | { state: 'done'; ms: number }
  | { state: 'stopped' }
  | { state: 'error'; label?: string }

function getInitialFiles(spec: RunSpec): Record<string, string> {
  if (spec.mode === 'web') {
    return {
      html: spec.html || '',
      css: spec.css || '',
      js: spec.js || '',
    }
  }
  if (spec.mode === 'js') return { js: spec.js }
  if (spec.mode === 'mongo') return { mongo: spec.code }
  return { ...(spec.files || {}), [spec.entry || 'app.js']: spec.code }
}

function filesEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  const ak = Object.keys(a)
  const bk = Object.keys(b)
  if (ak.length !== bk.length) return false
  return ak.every((k) => a[k] === b[k])
}

export function CodePlayground({
  spec,
  title,
  description,
  presetId,
  persistKey,
  compact = false,
  fullHeight = false,
}: {
  spec: RunSpec
  title?: string
  description?: string
  presetId?: string
  persistKey?: string
  compact?: boolean
  fullHeight?: boolean
}) {
  const siteDark = useSiteIsDark()
  const runIdPrefix = useId()
  const activeRunId = useRef('')
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const splitContainerRef = useRef<HTMLDivElement>(null)
  const mongoClientRef = useRef<MongoWorkerClient | null>(null)
  const nodeClientRef = useRef<NodeWorkerClient | null>(null)
  const runStartRef = useRef<number>(0)

  const initialPrefs = useMemo(() => loadEditorPrefs(), [])
  const originalFiles = useMemo(() => getInitialFiles(spec), [spec])
  const effectivePersistKey = persistKey ?? (presetId ? `${presetId}:${spec.mode}` : undefined)
  const restored = useMemo(() => loadSavedEdit(effectivePersistKey), [effectivePersistKey])

  const [fontSize, setFontSize] = useState(initialPrefs.fontSize)
  const [themeOverride, setThemeOverride] = useState<'auto' | 'light' | 'dark'>(
    initialPrefs.themeOverride,
  )
  const [splitPct, setSplitPct] = useState(initialPrefs.splitPct)
  const [fullscreen, setFullscreen] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [copyStatus, setCopyStatus] = useState<'' | 'Copied' | 'Copy failed'>('')
  const [formatStatus, setFormatStatus] = useState<'' | 'Formatting…' | 'Formatted' | 'Format error'>('')
  const [runStatus, setRunStatus] = useState<RunStatus>({ state: 'idle' })

  const dark = themeOverride === 'auto' ? siteDark : themeOverride === 'dark'

  // Editable code buffers (initialized from persisted edit if present)
  const startFiles = restored || originalFiles
  const [htmlCode, setHtmlCode] = useState(startFiles.html ?? (spec.mode === 'web' ? spec.html || '' : ''))
  const [cssCode, setCssCode] = useState(startFiles.css ?? (spec.mode === 'web' ? spec.css || '' : ''))
  const [jsCode, setJsCode] = useState(
    startFiles.js ?? (spec.mode === 'web' ? spec.js || '' : spec.mode === 'js' ? spec.js : ''),
  )
  const [mongoCode, setMongoCode] = useState(
    startFiles.mongo ?? (spec.mode === 'mongo' ? spec.code : ''),
  )
  const [nodeFiles, setNodeFiles] = useState<Record<string, string>>(() =>
    spec.mode === 'node' ? { ...startFiles } : {},
  )
  const [nodeEntry, setNodeEntry] = useState<string>(
    spec.mode === 'node' ? spec.entry || 'app.js' : 'app.js',
  )
  const [newFileOpen, setNewFileOpen] = useState(false)
  const [newFileName, setNewFileName] = useState('')

  // Active editor tab
  const [webTab, setWebTab] = useState<'html' | 'css' | 'js'>(
    spec.mode === 'web'
      ? spec.defaultTab || (spec.css?.trim() ? 'css' : spec.html?.trim() ? 'html' : 'js')
      : 'html',
  )

  // Output tabs & state
  const [outTab, setOutTab] = useState<'preview' | 'console' | 'storage' | 'http' | 'collections'>(
    spec.mode === 'web'
      ? 'preview'
      : spec.mode === 'node' && spec.isServer !== false
        ? 'http'
        : 'console',
  )
  const [mobilePreview, setMobilePreview] = useState(false)
  const [autoRun, setAutoRun] = useState(spec.mode === 'web')
  const [running, setRunning] = useState(false)
  const [srcDoc, setSrcDoc] = useState('')
  const [iframeKey, setIframeKey] = useState(0)
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([])
  const [storageSnap, setStorageSnap] = useState<Record<string, string>>({})

  // Mongo state
  const [mongoDb, setMongoDb] = useState<MongoDbState>(() => createSeedSchoolDb())
  const [mongoDbName, setMongoDbName] = useState('school')
  const [mongoLogs, setMongoLogs] = useState<
    { kind: 'cmd' | 'result' | 'info' | 'error'; text: string }[]
  >([])

  // Node / Express state
  const [nodeLogs, setNodeLogs] = useState<{ level: 'log' | 'error' | 'info'; text: string }[]>([])
  const [serverInfo, setServerInfo] = useState<NodeServerInfo | undefined>()
  const [httpMethod, setHttpMethod] = useState<HttpMethod>(
    spec.mode === 'node' ? spec.defaultMethod || 'GET' : 'GET',
  )
  const [httpPath, setHttpPath] = useState(spec.mode === 'node' ? spec.defaultPath || '/' : '/')
  const [httpBody, setHttpBody] = useState(spec.mode === 'node' ? spec.defaultBody || '' : '')
  const [httpRes, setHttpRes] = useState<SimulatedResponse | null>(null)
  const [showHeaders, setShowHeaders] = useState(false)

  // Dirty check for "Edited" badge
  const currentFiles = useMemo<Record<string, string>>(() => {
    if (spec.mode === 'web') return { html: htmlCode, css: cssCode, js: jsCode }
    if (spec.mode === 'js') return { js: jsCode }
    if (spec.mode === 'mongo') return { mongo: mongoCode }
    return nodeFiles
  }, [spec.mode, htmlCode, cssCode, jsCode, mongoCode, nodeFiles])

  const isEdited = useMemo(
    () => !filesEqual(currentFiles, originalFiles),
    [currentFiles, originalFiles],
  )

  // Persist user edits automatically (debounced) across navigation & refreshes
  useEffect(() => {
    if (!effectivePersistKey) return
    const timer = window.setTimeout(() => {
      if (isEdited) saveEdit(effectivePersistKey, currentFiles)
      else clearSavedEdit(effectivePersistKey)
    }, 150)
    return () => window.clearTimeout(timer)
  }, [effectivePersistKey, currentFiles, isEdited])

  // Escape exits fullscreen & shortcuts dialog
  useEffect(() => {
    if (!fullscreen && !showShortcuts) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (showShortcuts) setShowShortcuts(false)
        else setFullscreen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fullscreen, showShortcuts])

  // Clean up workers on unmount
  useEffect(() => {
    return () => {
      mongoClientRef.current?.dispose()
      nodeClientRef.current?.dispose()
    }
  }, [])

  // Receive verified sandboxed postMessage logs/storage/done from iframe
  useEffect(() => {
    const onMsg = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return
      const data = event.data
      if (!data || !data.__techgrepRunner || data.runId !== activeRunId.current) return
      if (data.type === 'console' && data.payload) {
        setConsoleLogs((prev) => [...prev.slice(-199), data.payload as ConsoleEntry])
        if ((data.payload as ConsoleEntry).level === 'error') {
          setRunStatus({ state: 'error', label: 'Runtime error' })
        }
      } else if (data.type === 'storage' && data.payload) {
        setStorageSnap(data.payload as Record<string, string>)
      } else if (data.type === 'done') {
        setRunning(false)
        const ms =
          typeof data.payload?.durationMs === 'number'
            ? data.payload.durationMs
            : Math.round(performance.now() - runStartRef.current)
        setRunStatus((prev) => (prev.state === 'error' ? prev : { state: 'done', ms }))
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])

  const runWebOrJs = useCallback(
    (h: string, c: string, j: string, seedStore: Record<string, string> = {}) => {
      const id = `${runIdPrefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
      activeRunId.current = id
      runStartRef.current = performance.now()
      setConsoleLogs([])
      setStorageSnap(seedStore)
      setRunning(true)
      setRunStatus({ state: 'running' })
      setSrcDoc(
        buildWebSrcDoc({
          runId: id,
          html: h,
          css: c,
          js: j,
          mode: spec.mode === 'js' ? 'js' : 'web',
          dark,
          initialStorage: seedStore,
        }),
      )
      setIframeKey((k) => k + 1)
    },
    [runIdPrefix, spec.mode, dark],
  )

  const runMongo = useCallback(
    async (script: string, dbState: MongoDbState, dbName = 'school') => {
      if (!mongoClientRef.current) mongoClientRef.current = new MongoWorkerClient()
      setRunning(true)
      setRunStatus({ state: 'running' })
      try {
        const res = await mongoClientRef.current.run(script, dbState, dbName)
        setMongoLogs(res.logs)
        setMongoDb(res.collections)
        setMongoDbName(res.dbName)
        const hasErr = res.logs.some((l) => l.kind === 'error')
        setRunStatus(
          hasErr ? { state: 'error', label: 'Query error' } : { state: 'done', ms: res.durationMs },
        )
      } catch (err) {
        const msg = (err as Error).message
        setMongoLogs((prev) => [...prev, { kind: 'error', text: msg }])
        setRunStatus({
          state: msg.includes('stopped') ? 'stopped' : 'error',
          label: msg.includes('timed out') ? 'Timed out' : 'Error',
        })
      } finally {
        setRunning(false)
      }
    },
    [],
  )

  const runNode = useCallback(
    async (files: Record<string, string>, entry: string) => {
      if (!nodeClientRef.current) nodeClientRef.current = new NodeWorkerClient()
      setRunning(true)
      setRunStatus({ state: 'running' })
      setHttpRes(null)
      try {
        const res = await nodeClientRef.current.run(files[entry] || '', entry, files)
        setNodeLogs(res.logs)
        setServerInfo(res.server)
        const hasErr = res.logs.some((l) => l.level === 'error')
        setRunStatus(
          hasErr ? { state: 'error', label: 'Error' } : { state: 'done', ms: res.durationMs },
        )
        if (res.server) {
          setOutTab('http')
          const defaultMethod = spec.mode === 'node' ? spec.defaultMethod || 'GET' : 'GET'
          const defaultPath = spec.mode === 'node' ? spec.defaultPath || '/' : '/'
          const defaultBody = spec.mode === 'node' ? spec.defaultBody || '' : ''
          try {
            const resp = await nodeClientRef.current.request(defaultMethod, defaultPath, defaultBody)
            setHttpRes(resp)
          } catch (reqErr) {
            setNodeLogs((prev) => [...prev, { level: 'error', text: (reqErr as Error).message }])
          }
        } else {
          setOutTab('console')
        }
      } catch (err) {
        const msg = (err as Error).message
        setNodeLogs((prev) => [...prev, { level: 'error', text: msg }])
        setServerInfo(undefined)
        setRunStatus({
          state: msg.includes('stopped') ? 'stopped' : 'error',
          label: msg.includes('timed out') ? 'Timed out' : 'Error',
        })
      } finally {
        setRunning(false)
      }
    },
    [spec],
  )

  const execute = useCallback(() => {
    if (effectivePersistKey) {
      if (isEdited) saveEdit(effectivePersistKey, currentFiles)
      else clearSavedEdit(effectivePersistKey)
    }
    if (spec.mode === 'web' || spec.mode === 'js') {
      runWebOrJs(spec.mode === 'web' ? htmlCode : '', spec.mode === 'web' ? cssCode : '', jsCode)
    } else if (spec.mode === 'mongo') {
      void runMongo(mongoCode, mongoDb, mongoDbName)
    } else {
      void runNode(nodeFiles, spec.entry || 'app.js')
    }
  }, [
    effectivePersistKey,
    isEdited,
    currentFiles,
    spec,
    htmlCode,
    cssCode,
    jsCode,
    mongoCode,
    mongoDb,
    mongoDbName,
    nodeFiles,
    runWebOrJs,
    runMongo,
    runNode,
  ])

  const stopSandbox = () => {
    if (spec.mode === 'mongo') {
      mongoClientRef.current?.stop()
    } else if (spec.mode === 'node') {
      nodeClientRef.current?.stop()
    } else {
      try {
        iframeRef.current?.contentWindow?.postMessage({ type: 'clearTimers' }, '*')
      } catch {}
      activeRunId.current = ''
      setSrcDoc('')
    }
    setRunning(false)
    setRunStatus({ state: 'stopped' })
  }

  const resetAll = () => {
    clearSavedEdit(effectivePersistKey)
    if (spec.mode === 'web') {
      const h = spec.html || ''
      const c = spec.css || ''
      const j = spec.js || ''
      setHtmlCode(h)
      setCssCode(c)
      setJsCode(j)
      runWebOrJs(h, c, j)
    } else if (spec.mode === 'js') {
      setJsCode(spec.js)
      runWebOrJs('', '', spec.js)
    } else if (spec.mode === 'mongo') {
      const seed = createSeedSchoolDb()
      setMongoCode(spec.code)
      setMongoDb(seed)
      setMongoDbName('school')
      void runMongo(spec.code, seed, 'school')
    } else {
      const entry = spec.entry || 'app.js'
      const initFiles = { ...(spec.files || {}), [entry]: spec.code }
      setNodeFiles(initFiles)
      setNodeEntry(entry)
      void runNode(initFiles, entry)
    }
  }

  // Initial execution on mount
  useEffect(() => {
    if (spec.mode === 'web' || spec.mode === 'js') {
      runWebOrJs(
        spec.mode === 'web' ? htmlCode : '',
        spec.mode === 'web' ? cssCode : '',
        jsCode,
      )
    } else if (spec.mode === 'mongo') {
      void runMongo(mongoCode, createSeedSchoolDb(), 'school')
    } else {
      void runNode(nodeFiles, spec.entry || 'app.js')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced auto-run for HTML/CSS/JS live preview
  useEffect(() => {
    if (spec.mode !== 'web' || !autoRun) return
    const timer = window.setTimeout(() => runWebOrJs(htmlCode, cssCode, jsCode), 420)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [htmlCode, cssCode, jsCode, autoRun])

  const currentEditorVal =
    spec.mode === 'web'
      ? webTab === 'html'
        ? htmlCode
        : webTab === 'css'
          ? cssCode
          : jsCode
      : spec.mode === 'js'
        ? jsCode
        : spec.mode === 'mongo'
          ? mongoCode
          : nodeFiles[nodeEntry] || ''

  const handleEditorChange = (val: string) => {
    if (spec.mode === 'web') {
      if (webTab === 'html') setHtmlCode(val)
      else if (webTab === 'css') setCssCode(val)
      else setJsCode(val)
    } else if (spec.mode === 'js') {
      setJsCode(val)
    } else if (spec.mode === 'mongo') {
      setMongoCode(val)
    } else {
      setNodeFiles((prev) => ({ ...prev, [nodeEntry]: val }))
    }
  }

  const doFormat = useCallback(async () => {
    const lang: FormatLang =
      spec.mode === 'web' ? webTab : 'js'
    setFormatStatus('Formatting…')
    try {
      const formatted = await formatCode(currentEditorVal, lang)
      handleEditorChange(formatted)
      setFormatStatus('Formatted')
      window.setTimeout(() => setFormatStatus(''), 1800)
    } catch {
      setFormatStatus('Format error')
      window.setTimeout(() => setFormatStatus(''), 2200)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec.mode, webTab, currentEditorVal])

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentEditorVal)
      setCopyStatus('Copied')
    } catch {
      setCopyStatus('Copy failed')
    }
    window.setTimeout(() => setCopyStatus(''), 1800)
  }

  const adjustFont = (delta: number) => {
    setFontSize((cur) => {
      const next = Math.min(20, Math.max(11, cur + delta))
      saveEditorPrefs({ fontSize: next })
      return next
    })
  }

  const cycleTheme = () => {
    const order: ('auto' | 'light' | 'dark')[] = ['auto', 'light', 'dark']
    const next = order[(order.indexOf(themeOverride) + 1) % order.length]
    setThemeOverride(next)
    saveEditorPrefs({ themeOverride: next })
  }

  const editorExtensions = useMemo(() => {
    const label =
      spec.mode === 'web'
        ? `${webTab.toUpperCase()} code editor`
        : spec.mode === 'js'
          ? 'JavaScript code editor'
          : spec.mode === 'mongo'
            ? 'MongoDB shell editor'
            : `${nodeEntry} editor`

    const jsLinter = linter((view) => {
      const issues = checkJsSyntax(view.state.doc.toString())
      return issues.map<Diagnostic>((i) => ({
        from: i.from,
        to: i.to,
        severity: 'error',
        message: `Line ${i.line}, Col ${i.column}: ${i.message}`,
      }))
    })

    const shared = [
      EditorView.contentAttributes.of({ 'aria-label': label }),
      EditorView.theme({
        '&': { fontSize: `${fontSize}px` },
        '.cm-content': { fontFamily: 'var(--mono)' },
        '.cm-gutters': { fontFamily: 'var(--mono)' },
      }),
      indentOnInput(),
      foldGutter(),
      highlightSelectionMatches(),
      keymap.of([
        indentWithTab,
        ...searchKeymap,
        {
          key: 'Mod-Enter',
          run: () => {
            execute()
            return true
          },
        },
        {
          key: 'Shift-Alt-f',
          run: () => {
            void doFormat()
            return true
          },
        },
      ]),
      ...(dark ? [oneDark] : [accessibleLightHighlight]),
    ]

    if (spec.mode === 'web') {
      if (webTab === 'html') return [htmlLang(), autocompletion(), ...shared]
      if (webTab === 'css') return [cssLang(), autocompletion(), ...shared]
      return [jsLang({ jsx: false }), autocompletion(), lintGutter(), jsLinter, ...shared]
    }
    if (spec.mode === 'mongo') {
      return [
        jsLang({ jsx: false }),
        autocompletion({ override: [mongoCompletions] }),
        ...shared,
      ]
    }
    if (spec.mode === 'node') {
      return [
        jsLang({ jsx: false }),
        autocompletion({ override: [nodeCompletions] }),
        lintGutter(),
        jsLinter,
        ...shared,
      ]
    }
    return [jsLang({ jsx: false }), autocompletion(), lintGutter(), jsLinter, ...shared]
  }, [spec.mode, webTab, nodeEntry, dark, fontSize, execute, doFormat])

  const onTabKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    keys: string[],
    current: string,
    select: (k: string) => void,
  ) => {
    const idx = keys.indexOf(current)
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      select(keys[(idx + 1) % keys.length])
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      select(keys[(idx - 1 + keys.length) % keys.length])
    } else if (e.key === 'Home') {
      e.preventDefault()
      select(keys[0])
    } else if (e.key === 'End') {
      e.preventDefault()
      select(keys[keys.length - 1])
    }
  }

  const onKeyCapture = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      execute()
    } else if (e.shiftKey && e.altKey && e.key.toLowerCase() === 'f') {
      e.preventDefault()
      void doFormat()
    }
  }

  const sendHttp = async (m = httpMethod, p = httpPath, b = httpBody) => {
    if (!nodeClientRef.current || !serverInfo) return
    setHttpMethod(m)
    setHttpPath(p)
    setHttpBody(b)
    setOutTab('http')
    try {
      const resp = await nodeClientRef.current.request(m, p, b)
      setHttpRes(resp)
    } catch (err) {
      setNodeLogs((prev) => [...prev, { level: 'error', text: (err as Error).message }])
    }
  }

  const addNodeFile = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = newFileName.trim().replace(/[^A-Za-z0-9_.-]/g, '')
    if (!clean) return
    const name = clean.includes('.') ? clean : `${clean}.js`
    setNodeFiles((prev) => ({
      ...prev,
      [name]: prev[name] ?? `// ${name}\nmodule.exports = {}\n`,
    }))
    setNodeEntry(name)
    setNewFileName('')
    setNewFileOpen(false)
  }

  // Resizable split drag handler
  const onSplitPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()
    const container = splitContainerRef.current
    if (!container) return
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const onMove = (ev: PointerEvent) => {
      const rect = container.getBoundingClientRect()
      const pct = ((ev.clientX - rect.left) / rect.width) * 100
      const clamped = Math.min(72, Math.max(28, pct))
      setSplitPct(clamped)
    }
    const onUp = () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      saveEditorPrefs({ splitPct })
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
  }

  const onSplitKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault()
      setSplitPct((cur) => {
        const next = Math.max(28, cur - 4)
        saveEditorPrefs({ splitPct: next })
        return next
      })
    } else if (e.key === 'ArrowRight') {
      e.preventDefault()
      setSplitPct((cur) => {
        const next = Math.min(72, cur + 4)
        saveEditorPrefs({ splitPct: next })
        return next
      })
    }
  }

  const clearOutput = () => {
    if (spec.mode === 'mongo') setMongoLogs([])
    else if (spec.mode === 'node') {
      setNodeLogs([])
      setHttpRes(null)
    } else setConsoleLogs([])
  }

  const nodeFileList = Object.keys(nodeFiles)
  const collectionNames = Object.keys(mongoDb)
  const modeInfo = MODE_LABELS[spec.mode]
  const errorCount = consoleLogs.filter((l) => l.level === 'error').length
  const storageKeys = Object.keys(storageSnap)

  return (
    <section
      className={`runner-card ${compact ? 'compact' : ''} ${fullHeight ? 'full' : ''} ${fullscreen ? 'fullscreen' : ''}`}
      aria-label={title || `${modeInfo.label} live code editor`}
      onKeyDown={onKeyCapture}
    >
      <div className="runner-head">
        <div className="runner-title-wrap">
          <span className={`runner-mode mode-${spec.mode}`}>
            {spec.mode === 'mongo' ? (
              <Database size={12} />
            ) : spec.mode === 'node' ? (
              <Server size={12} />
            ) : spec.mode === 'js' ? (
              <Terminal size={12} />
            ) : (
              <Code2 size={12} />
            )}
            {modeInfo.label}
          </span>
          {title && <span className="runner-title">{title}</span>}
          {isEdited && (
            <span className="runner-edited" title="Your edits are saved locally in this browser">
              Edited
            </span>
          )}
          <span
            className={`runner-status status-${runStatus.state}`}
            role="status"
            aria-live="polite"
          >
            {runStatus.state === 'running'
              ? 'Running…'
              : runStatus.state === 'done'
                ? `${runStatus.ms}ms`
                : runStatus.state === 'stopped'
                  ? 'Stopped'
                  : runStatus.state === 'error'
                    ? runStatus.label || 'Error'
                    : 'Ready'}
          </span>
        </div>

        <div className="runner-actions" role="group" aria-label="Editor actions">
          {spec.mode === 'web' && (
            <label className="runner-toggle">
              <input
                type="checkbox"
                checked={autoRun}
                onChange={(e) => setAutoRun(e.target.checked)}
              />
              Auto-run
            </label>
          )}
          <button
            type="button"
            className="runner-btn run"
            onClick={execute}
            title="Run code (Ctrl/Cmd+Enter)"
          >
            <Play size={13} fill="currentColor" />
            Run
          </button>
          <button
            type="button"
            className={`runner-btn ${running ? 'stop' : ''}`}
            onClick={stopSandbox}
            aria-disabled={!running}
            disabled={!running}
            title="Stop execution"
          >
            <Square size={12} />
            Stop
          </button>
          <button
            type="button"
            className="runner-btn"
            onClick={() => void doFormat()}
            title="Format code (Shift+Alt+F)"
            aria-label="Format code"
          >
            <Sparkles size={13} />
            <span className="runner-btn-label">{formatStatus || 'Format'}</span>
          </button>
          <span className="runner-copy-wrap">
            <button
              type="button"
              className="runner-btn"
              onClick={() => void doCopy()}
              title="Copy active file"
              aria-label="Copy code"
            >
              {copyStatus === 'Copied' ? <Check size={13} /> : <Copy size={13} />}
              <span className="runner-btn-label">{copyStatus || 'Copy'}</span>
            </button>
            <span className="runner-sr-status" role="status">
              {copyStatus}
            </span>
          </span>
          <button
            type="button"
            className="runner-btn"
            onClick={resetAll}
            title="Reset code to original example"
          >
            <RotateCcw size={13} />
            {spec.mode === 'mongo' ? 'Reset DB' : 'Reset'}
          </button>

          <div className="runner-tool-group" role="group" aria-label="Editor appearance">
            <button
              type="button"
              className="runner-icon-btn"
              onClick={() => adjustFont(-1)}
              aria-label="Decrease font size"
              title="Decrease font size"
            >
              <Minus size={12} />
            </button>
            <span className="runner-font-readout" aria-label={`Font size ${fontSize} pixels`}>
              {fontSize}px
            </span>
            <button
              type="button"
              className="runner-icon-btn"
              onClick={() => adjustFont(1)}
              aria-label="Increase font size"
              title="Increase font size"
            >
              <Plus size={12} />
            </button>
            <button
              type="button"
              className="runner-icon-btn"
              onClick={cycleTheme}
              aria-label={`Editor theme: ${themeOverride}. Click to change`}
              title={`Editor theme: ${themeOverride}`}
            >
              {dark ? <Moon size={13} /> : <Sun size={13} />}
            </button>
            <button
              type="button"
              className="runner-icon-btn"
              onClick={() => setShowShortcuts((s) => !s)}
              aria-label="Keyboard shortcuts"
              aria-expanded={showShortcuts}
              title="Keyboard shortcuts"
            >
              <Keyboard size={13} />
            </button>
            <button
              type="button"
              className="runner-icon-btn"
              onClick={() => setFullscreen((f) => !f)}
              aria-label={fullscreen ? 'Exit fullscreen' : 'Open fullscreen editor'}
              aria-pressed={fullscreen}
              title={fullscreen ? 'Exit fullscreen (Esc)' : 'Fullscreen editor'}
            >
              {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </button>
          </div>

          {presetId && !fullscreen && (
            <Link
              className="runner-btn"
              to={`/playground?preset=${encodeURIComponent(presetId)}`}
              title="Open in full Playground IDE"
            >
              <ExternalLink size={13} />
              IDE
            </Link>
          )}
        </div>
      </div>

      {showShortcuts && (
        <div className="runner-shortcuts" role="region" aria-label="Editor keyboard shortcuts">
          <div>
            <strong>Keyboard shortcuts:</strong>{' '}
            <span><kbd>Ctrl/⌘</kbd>+<kbd>Enter</kbd> Run</span>{' '}
            <span><kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> Format</span>{' '}
            <span><kbd>Ctrl/⌘</kbd>+<kbd>F</kbd> Find</span>{' '}
            <span><kbd>Ctrl/⌘</kbd>+<kbd>/</kbd> Comment</span>{' '}
            <span><kbd>Tab</kbd> Indent</span>{' '}
            <span><kbd>Esc</kbd> Close fullscreen</span>
          </div>
          <button
            type="button"
            className="runner-icon-btn"
            onClick={() => setShowShortcuts(false)}
            aria-label="Close shortcuts"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {description && <div className="runner-desc">{description}</div>}

      <div
        ref={splitContainerRef}
        className="runner-grid"
        style={{ gridTemplateColumns: `minmax(0, ${splitPct}fr) 6px minmax(0, ${100 - splitPct}fr)` }}
      >
        {/* Editor pane */}
        <div className="runner-pane">
          <div className="runner-tabbar">
            <div
              className="runner-tablist"
              role="tablist"
              aria-label="Source files"
              onKeyDown={(e) => {
                if (spec.mode === 'web') {
                  onTabKeyDown(e, ['html', 'css', 'js'], webTab, (k) =>
                    setWebTab(k as 'html' | 'css' | 'js'),
                  )
                } else if (spec.mode === 'node') {
                  onTabKeyDown(e, nodeFileList, nodeEntry, setNodeEntry)
                }
              }}
            >
              {spec.mode === 'web' &&
                (['html', 'css', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={webTab === tab}
                    className="runner-tab"
                    onClick={() => setWebTab(tab)}
                  >
                    {tab === 'html' ? 'index.html' : tab === 'css' ? 'styles.css' : 'script.js'}
                  </button>
                ))}
              {spec.mode === 'js' && (
                <button type="button" role="tab" aria-selected className="runner-tab">
                  script.js
                </button>
              )}
              {spec.mode === 'mongo' && (
                <button type="button" role="tab" aria-selected className="runner-tab">
                  queries.mongosh
                </button>
              )}
              {spec.mode === 'node' &&
                nodeFileList.map((f) => (
                  <button
                    key={f}
                    type="button"
                    role="tab"
                    aria-selected={nodeEntry === f}
                    className="runner-tab"
                    onClick={() => setNodeEntry(f)}
                  >
                    {f}
                  </button>
                ))}
            </div>
            {spec.mode === 'node' && (
              <div className="runner-tablist-meta">
                <button
                  type="button"
                  className="runner-icon-btn"
                  aria-label="Add file"
                  title="Add virtual file"
                  onClick={() => setNewFileOpen((o) => !o)}
                >
                  <FilePlus2 size={13} />
                </button>
              </div>
            )}
          </div>

          {spec.mode === 'node' && newFileOpen && (
            <form className="runner-newfile" onSubmit={addNodeFile}>
              <input
                type="text"
                placeholder="helper.js"
                aria-label="New file name"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                autoFocus
              />
              <button type="submit" className="runner-btn run">
                Add
              </button>
              <button type="button" className="runner-btn" onClick={() => setNewFileOpen(false)}>
                Cancel
              </button>
            </form>
          )}

          <div className="runner-editor-wrap">
            <CodeMirror
              value={currentEditorVal}
              theme="none"
              extensions={editorExtensions}
              onChange={handleEditorChange}
              onCreateEditor={(view) => {
                view.scrollDOM.setAttribute('tabindex', '0')
                view.scrollDOM.setAttribute('aria-label', 'Code editor scroll region')
              }}
              basicSetup={{
                lineNumbers: true,
                foldGutter: false,
                highlightActiveLine: true,
                highlightActiveLineGutter: true,
                bracketMatching: true,
                closeBrackets: true,
                autocompletion: false,
                indentOnInput: false,
                tabSize: 2,
              }}
            />
          </div>
        </div>

        {/* Resizable split divider */}
        <div
          className="runner-resizer"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and output panels"
          aria-valuenow={Math.round(splitPct)}
          aria-valuemin={28}
          aria-valuemax={72}
          tabIndex={0}
          onPointerDown={onSplitPointerDown}
          onKeyDown={onSplitKeyDown}
        />

        {/* Output pane */}
        <div className="runner-pane">
          <div className="runner-tabbar">
            <div className="runner-tablist" role="tablist" aria-label="Output views">
              {spec.mode === 'web' && (
                <>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'preview'}
                    className="runner-tab"
                    onClick={() => setOutTab('preview')}
                  >
                    Live Preview
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'console'}
                    className="runner-tab"
                    onClick={() => setOutTab('console')}
                  >
                    Console {consoleLogs.length > 0 ? `(${consoleLogs.length})` : ''}
                    {errorCount > 0 ? ' !' : ''}
                  </button>
                  {storageKeys.length > 0 && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={outTab === 'storage'}
                      className="runner-tab"
                      onClick={() => setOutTab('storage')}
                    >
                      localStorage ({storageKeys.length})
                    </button>
                  )}
                </>
              )}
              {spec.mode === 'js' && (
                <>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'console'}
                    className="runner-tab"
                    onClick={() => setOutTab('console')}
                  >
                    Actual Output {consoleLogs.length > 0 ? `(${consoleLogs.length})` : ''}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'storage'}
                    className="runner-tab"
                    onClick={() => setOutTab('storage')}
                  >
                    localStorage ({storageKeys.length})
                  </button>
                </>
              )}
              {spec.mode === 'mongo' && (
                <>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'console'}
                    className="runner-tab"
                    onClick={() => setOutTab('console')}
                  >
                    Shell Output
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'collections'}
                    className="runner-tab"
                    onClick={() => setOutTab('collections')}
                  >
                    Collections ({collectionNames.length})
                  </button>
                </>
              )}
              {spec.mode === 'node' && (
                <>
                  {serverInfo && (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={outTab === 'http'}
                      className="runner-tab"
                      onClick={() => setOutTab('http')}
                    >
                      HTTP Tester
                    </button>
                  )}
                  <button
                    type="button"
                    role="tab"
                    aria-selected={outTab === 'console' || !serverInfo}
                    className="runner-tab"
                    onClick={() => setOutTab('console')}
                  >
                    Terminal Logs ({nodeLogs.length})
                  </button>
                </>
              )}
            </div>

            <div className="runner-tablist-meta">
              {spec.mode === 'web' && outTab === 'preview' && (
                <>
                  <button
                    type="button"
                    className="runner-icon-btn"
                    aria-label="Desktop preview width"
                    aria-pressed={!mobilePreview}
                    onClick={() => setMobilePreview(false)}
                  >
                    <Monitor size={13} />
                  </button>
                  <button
                    type="button"
                    className="runner-icon-btn"
                    aria-label="Mobile preview width"
                    aria-pressed={mobilePreview}
                    onClick={() => setMobilePreview(true)}
                  >
                    <Smartphone size={13} />
                  </button>
                </>
              )}
              <button
                type="button"
                className="runner-icon-btn"
                aria-label="Clear output"
                title="Clear output"
                onClick={clearOutput}
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>

          {/* Sandboxed preview iframe (kept mounted in JS mode so async timers/console stay live) */}
          {(spec.mode === 'web' || spec.mode === 'js') && (
            <div
              className="runner-preview-stage"
              hidden={spec.mode === 'js' || outTab !== 'preview'}
              style={spec.mode === 'js' || outTab !== 'preview' ? { display: 'none' } : undefined}
            >
              <iframe
                key={iframeKey}
                ref={iframeRef}
                title={title || 'Sandboxed live code preview'}
                sandbox="allow-scripts"
                srcDoc={srcDoc}
                className={`runner-iframe ${mobilePreview ? 'mobile' : ''}`}
              />
            </div>
          )}

          {/* Console output for web/js */}
          {(spec.mode === 'web' || spec.mode === 'js') && outTab === 'console' && (
            <div className="runner-console" tabIndex={0} role="log" aria-live="polite" aria-label="Console output">
              {consoleLogs.length === 0 ? (
                <div className="console-empty">
                  No console output yet. Use <code>console.log(...)</code> and press Run.
                </div>
              ) : (
                consoleLogs.map((entry, idx) => (
                  <div key={idx} className={`console-line level-${entry.level}`}>
                    <span className="console-prefix" aria-hidden="true">
                      {entry.level === 'error'
                        ? '✕'
                        : entry.level === 'warn'
                          ? '!'
                          : entry.level === 'alert'
                            ? '◆'
                            : entry.level === 'system'
                              ? '·'
                              : '›'}
                    </span>
                    <span>{entry.args.join(' ')}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* localStorage inspector */}
          {(spec.mode === 'web' || spec.mode === 'js') && outTab === 'storage' && (
            <div className="mongo-col-panel" tabIndex={0} role="region" aria-label="localStorage inspector">
              {storageKeys.length === 0 ? (
                <div className="console-empty">
                  <code>localStorage</code> is empty. Call <code>localStorage.setItem()</code> and click Run.
                </div>
              ) : (
                <pre>{JSON.stringify(storageSnap, null, 2)}</pre>
              )}
            </div>
          )}

          {/* MongoDB shell output */}
          {spec.mode === 'mongo' && outTab === 'console' && (
            <div className="runner-console" tabIndex={0} role="log" aria-live="polite" aria-label="MongoDB shell output">
              {mongoLogs.length === 0 ? (
                <div className="console-empty">
                  Click <strong>Run</strong> to execute queries against the isolated{' '}
                  <code>{mongoDbName}</code> database.
                </div>
              ) : (
                mongoLogs.map((l, idx) => (
                  <div
                    key={idx}
                    className={`console-line level-${l.kind === 'error' ? 'error' : l.kind === 'cmd' ? 'cmd' : l.kind === 'info' ? 'info' : 'result'}`}
                  >
                    <span className="console-prefix" aria-hidden="true">
                      {l.kind === 'cmd' ? '$' : l.kind === 'error' ? '✕' : '›'}
                    </span>
                    <span>{l.text}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* MongoDB Collections inspector */}
          {spec.mode === 'mongo' && outTab === 'collections' && (
            <div className="mongo-col-panel" tabIndex={0} role="region" aria-label="MongoDB collections inspector">
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
                Database: <strong>{mongoDbName}</strong> · {collectionNames.length} collection(s)
              </div>
              <pre>{JSON.stringify(mongoDb, null, 2)}</pre>
            </div>
          )}

          {/* Node / Express logs */}
          {spec.mode === 'node' && (outTab === 'console' || !serverInfo) && (
            <div className="runner-console" tabIndex={0} role="log" aria-live="polite" aria-label="Node terminal logs">
              {nodeLogs.length === 0 ? (
                <div className="console-empty">Click Run to execute inside the Node.js Worker.</div>
              ) : (
                nodeLogs.map((l, idx) => (
                  <div key={idx} className={`console-line level-${l.level}`}>
                    <span className="console-prefix" aria-hidden="true">
                      {l.level === 'error' ? '✕' : l.level === 'info' ? '·' : '›'}
                    </span>
                    <span>{l.text}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Express / HTTP request tester */}
          {spec.mode === 'node' && serverInfo && outTab === 'http' && (
            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              <form
                className="http-tester"
                onSubmit={(e) => {
                  e.preventDefault()
                  void sendHttp(httpMethod, httpPath, httpBody)
                }}
              >
                <select
                  aria-label="HTTP method"
                  value={httpMethod}
                  onChange={(e) => setHttpMethod(e.target.value as HttpMethod)}
                >
                  {(['GET', 'POST', 'PUT', 'PATCH', 'DELETE'] as HttpMethod[]).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  aria-label="Request path"
                  value={httpPath}
                  onChange={(e) => setHttpPath(e.target.value)}
                  placeholder="/user/42"
                />
                <button type="submit" className="runner-btn run">
                  <Send size={12} />
                  Send
                </button>
              </form>
              {(httpMethod === 'POST' || httpMethod === 'PUT' || httpMethod === 'PATCH') && (
                <div className="http-body-input">
                  <textarea
                    aria-label="JSON request body"
                    rows={2}
                    placeholder='{"name": "Aarav"}'
                    value={httpBody}
                    onChange={(e) => setHttpBody(e.target.value)}
                  />
                </div>
              )}
              {serverInfo.routes.length > 0 && (
                <div className="http-routes" aria-label="Registered routes">
                  {serverInfo.routes.map((r, i) => {
                    const samplePath = r.path.includes(':id')
                      ? r.path.replace(':id', '42')
                      : r.path.includes(':name')
                        ? r.path.replace(':name', 'Aarav')
                        : r.path === '/search'
                          ? '/search?term=node'
                          : r.path === '*'
                            ? '/'
                            : r.path
                    const m = (r.method === 'ANY' ? 'GET' : r.method) as HttpMethod
                    return (
                      <button
                        key={i}
                        type="button"
                        className="http-route-chip"
                        onClick={() => void sendHttp(m, samplePath, httpBody)}
                      >
                        {r.method} {r.path}
                      </button>
                    )
                  })}
                </div>
              )}
              <div className="http-response">
                {httpRes ? (
                  <>
                    <div className="http-res-meta">
                      <span className={`http-status ${httpRes.status >= 400 ? 'err' : 'ok'}`}>
                        HTTP {httpRes.status}
                        {httpRes.matchedRoute ? ` · ${httpRes.matchedRoute}` : ''}
                      </span>
                      <span className="http-duration">{httpRes.durationMs}ms</span>
                      <button
                        type="button"
                        className="http-headers-toggle"
                        onClick={() => setShowHeaders((s) => !s)}
                        aria-expanded={showHeaders}
                      >
                        Headers ({Object.keys(httpRes.headers).length})
                      </button>
                    </div>
                    {showHeaders && (
                      <pre className="http-headers-box">
                        {Object.entries(httpRes.headers)
                          .map(([k, v]) => `${k}: ${v}`)
                          .join('\n')}
                      </pre>
                    )}
                    <pre className="http-body">{httpRes.body}</pre>
                  </>
                ) : (
                  <div className="console-empty">Send a request above to inspect the live response.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="runner-foot">
        <span className="runner-sandbox-note">
          <ShieldCheck size={13} />
          {spec.mode === 'mongo'
            ? 'Isolated Worker · mingo engine (real OS MongoDB server not required; local DB state resets with Reset DB).'
            : spec.mode === 'node'
              ? 'Isolated Worker · supports CommonJS/simple ESM, fs, path, url, events, http & Express middleware (OS sockets require local Node.js).'
              : 'Sandboxed iframe (allow-scripts only, loop-guarded). Live output reflects your current code.'}
        </span>
        <span>
          <kbd>Ctrl/⌘</kbd>+<kbd>Enter</kbd> run · <kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd> format
        </span>
      </div>
    </section>
  )
}

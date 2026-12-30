import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import CodeMirror, { EditorView } from '@uiw/react-codemirror'
import { html as htmlLang } from '@codemirror/lang-html'
import { css as cssLang } from '@codemirror/lang-css'
import { javascript as jsLang } from '@codemirror/lang-javascript'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'
import {
  Database,
  ExternalLink,
  Monitor,
  Play,
  RotateCcw,
  Send,
  Server,
  ShieldCheck,
  Smartphone,
  Square,
  Terminal,
  Trash2,
  Code2,
} from 'lucide-react'
import type { RunSpec } from '../handbook/types'
import { buildWebSrcDoc, type ConsoleEntry } from './buildSrcDoc'
import { createSeedSchoolDb, runMongoScript, type MongoDbState } from './mongoEngine'
import {
  runNodeSimulation,
  type HttpMethod,
  type NodeServerHandle,
  type SimulatedResponse,
} from './nodeEngine'
import './runner.css'

const accessibleLightHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#b53200' },
  ]),
)

function useIsDark() {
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

const MODE_LABELS: Record<RunSpec['mode'], { label: string; hint: string }> = {
  web: { label: 'HTML / CSS / JS', hint: 'Sandboxed browser preview' },
  js: { label: 'JavaScript Console', hint: 'Runs in isolated sandbox' },
  mongo: { label: 'MongoDB Shell', hint: 'In-browser mingo simulator (school DB)' },
  node: { label: 'Node & Express', hint: 'In-browser Node/Express simulator' },
}

export function CodePlayground({
  spec,
  title,
  description,
  presetId,
  compact = false,
  fullHeight = false,
  autoStart = true,
}: {
  spec: RunSpec
  title?: string
  description?: string
  presetId?: string
  compact?: boolean
  fullHeight?: boolean
  autoStart?: boolean
}) {
  const dark = useIsDark()
  const baseId = useId()
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const runCounter = useRef(0)
  const activeRunId = useRef('')

  // Editable code buffers
  const [htmlCode, setHtmlCode] = useState(spec.mode === 'web' ? spec.html || '' : '')
  const [cssCode, setCssCode] = useState(spec.mode === 'web' ? spec.css || '' : '')
  const [jsCode, setJsCode] = useState(
    spec.mode === 'web' ? spec.js || '' : spec.mode === 'js' ? spec.js : '',
  )
  const [mongoCode, setMongoCode] = useState(spec.mode === 'mongo' ? spec.code : '')
  const [nodeEntry, setNodeEntry] = useState(spec.mode === 'node' ? spec.entry || 'app.js' : 'app.js')
  const [nodeFiles, setNodeFiles] = useState<Record<string, string>>(() =>
    spec.mode === 'node'
      ? { ...(spec.files || {}), [spec.entry || 'app.js']: spec.code }
      : {},
  )

  // Tabs
  const [webTab, setWebTab] = useState<'html' | 'css' | 'js'>(() =>
    spec.mode === 'web' ? spec.defaultTab || (spec.html ? 'html' : spec.css ? 'css' : 'js') : 'html',
  )
  const [outTab, setOutTab] = useState<'preview' | 'console' | 'storage' | 'collections' | 'http'>(
    () => {
      if (spec.mode === 'web') return 'preview'
      if (spec.mode === 'js') return 'console'
      if (spec.mode === 'mongo') return 'console'
      return spec.isServer ? 'http' : 'console'
    },
  )

  // Runner state
  const [autoRun, setAutoRun] = useState(spec.mode === 'web')
  const [mobilePreview, setMobilePreview] = useState(false)
  const [srcDoc, setSrcDoc] = useState('')
  const [iframeKey, setIframeKey] = useState(0)
  const [running, setRunning] = useState(false)
  const [consoleLogs, setConsoleLogs] = useState<ConsoleEntry[]>([])
  const [storageSnap, setStorageSnap] = useState<Record<string, string>>({})

  // Mongo state
  const [mongoDb, setMongoDb] = useState<MongoDbState>(() => createSeedSchoolDb())
  const [mongoDbName, setMongoDbName] = useState('school')
  const [mongoLogs, setMongoLogs] = useState<
    { kind: 'cmd' | 'result' | 'info' | 'error'; text: string }[]
  >([])
  const [activeCollection, setActiveCollection] = useState('students')

  // Node / Express state
  const [nodeLogs, setNodeLogs] = useState<{ level: 'log' | 'error' | 'info'; text: string }[]>([])
  const [serverHandle, setServerHandle] = useState<NodeServerHandle | undefined>()
  const [httpMethod, setHttpMethod] = useState<HttpMethod>(
    spec.mode === 'node' ? spec.defaultMethod || 'GET' : 'GET',
  )
  const [httpPath, setHttpPath] = useState(spec.mode === 'node' ? spec.defaultPath || '/' : '/')
  const [httpRes, setHttpRes] = useState<SimulatedResponse | undefined>()

  // Listen for sandboxed iframe messages
  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (!iframeRef.current || e.source !== iframeRef.current.contentWindow) return
      const d = e.data
      if (!d || d.__techgrepRunner !== true || d.runId !== activeRunId.current) return
      if (d.type === 'console' && d.payload) {
        const { level, args, ts } = d.payload as ConsoleEntry
        setConsoleLogs((prev) => [...prev.slice(-199), { level, args, ts }])
      } else if (d.type === 'storage' && d.payload && typeof d.payload === 'object') {
        setStorageSnap(d.payload as Record<string, string>)
      } else if (d.type === 'ready') {
        setRunning(false)
      }
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [])

  function runWebOrJs(nextHtml = htmlCode, nextCss = cssCode, nextJs = jsCode) {
    if (spec.mode !== 'web' && spec.mode !== 'js') return
    runCounter.current += 1
    const rid = `${baseId}-${runCounter.current}`
    activeRunId.current = rid
    setConsoleLogs([])
    setRunning(true)
    const doc = buildWebSrcDoc({
      runId: rid,
      html: nextHtml,
      css: nextCss,
      js: nextJs,
      mode: spec.mode,
      dark,
      initialStorage: storageSnap,
    })
    setSrcDoc(doc)
    setIframeKey((k) => k + 1)
  }

  function runMongo(code = mongoCode, state = mongoDb) {
    const res = runMongoScript(code, state, mongoDbName)
    setMongoDb(res.collections)
    setMongoDbName(res.dbName)
    setMongoLogs(res.logs)
  }

  function runNode(files = nodeFiles, entry = nodeEntry) {
    const helpers: Record<string, string> = {}
    for (const [k, v] of Object.entries(files)) {
      if (k !== entry) helpers[k] = v
    }
    const res = runNodeSimulation(files[entry] || '', { entry, files: helpers })
    setNodeLogs(res.logs)
    setServerHandle(res.server)
    if (res.server) {
      const target = res.server.request(httpMethod, httpPath)
      setHttpRes(target)
    } else {
      setHttpRes(undefined)
    }
  }

  function execute() {
    if (spec.mode === 'web' || spec.mode === 'js') runWebOrJs()
    else if (spec.mode === 'mongo') runMongo()
    else runNode()
  }

  function stopSandbox() {
    try {
      iframeRef.current?.contentWindow?.postMessage({ type: 'clearTimers' }, '*')
    } catch {}
    activeRunId.current = ''
    setRunning(false)
    setSrcDoc('')
    setConsoleLogs((prev) => [
      ...prev,
      { level: 'system', args: ['Execution stopped and timers cleared.'], ts: Date.now() },
    ])
  }

  function resetAll() {
    if (spec.mode === 'web') {
      const h = spec.html || ''
      const c = spec.css || ''
      const j = spec.js || ''
      setHtmlCode(h)
      setCssCode(c)
      setJsCode(j)
      setStorageSnap({})
      runWebOrJs(h, c, j)
    } else if (spec.mode === 'js') {
      setJsCode(spec.js)
      setStorageSnap({})
      runWebOrJs('', '', spec.js)
    } else if (spec.mode === 'mongo') {
      const seed = createSeedSchoolDb()
      setMongoCode(spec.code)
      setMongoDb(seed)
      setMongoDbName('school')
      setMongoLogs(runMongoScript(spec.code, seed, 'school').logs)
    } else {
      const initFiles = { ...(spec.files || {}), [spec.entry || 'app.js']: spec.code }
      const entry = spec.entry || 'app.js'
      setNodeFiles(initFiles)
      setNodeEntry(entry)
      setHttpMethod(spec.defaultMethod || 'GET')
      setHttpPath(spec.defaultPath || '/')
      runNode(initFiles, entry)
    }
  }

  // Initial auto-run
  useEffect(() => {
    if (!autoStart) return
    if (spec.mode === 'web' || spec.mode === 'js') {
      runWebOrJs(
        spec.mode === 'web' ? spec.html || '' : '',
        spec.mode === 'web' ? spec.css || '' : '',
        spec.mode === 'web' ? spec.js || '' : spec.js,
      )
    } else if (spec.mode === 'mongo') {
      runMongo(spec.code, createSeedSchoolDb())
    } else {
      const initFiles = { ...(spec.files || {}), [spec.entry || 'app.js']: spec.code }
      runNode(initFiles, spec.entry || 'app.js')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Debounced auto-run for HTML/CSS/JS preview
  useEffect(() => {
    if (spec.mode !== 'web' || !autoRun) return
    const timer = setTimeout(() => runWebOrJs(htmlCode, cssCode, jsCode), 420)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [htmlCode, cssCode, jsCode, autoRun])

  const editorExtensions = useMemo(() => {
    const label =
      spec.mode === 'web'
        ? `${webTab.toUpperCase()} code editor`
        : spec.mode === 'js'
          ? 'JavaScript code editor'
          : spec.mode === 'mongo'
            ? 'MongoDB shell editor'
            : `${nodeEntry} editor`
    const a11y = EditorView.contentAttributes.of({ 'aria-label': label })
    const base = [a11y, ...(dark ? [] : [accessibleLightHighlight])]
    if (spec.mode === 'web') {
      if (webTab === 'html') return [htmlLang(), ...base]
      if (webTab === 'css') return [cssLang(), ...base]
      return [jsLang({ jsx: false }), ...base]
    }
    return [jsLang({ jsx: false }), ...base]
  }, [spec.mode, webTab, nodeEntry, dark])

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
    }
  }

  const sendHttp = (m = httpMethod, p = httpPath) => {
    if (!serverHandle) return
    setHttpMethod(m)
    setHttpPath(p)
    setHttpRes(serverHandle.request(m, p))
    setOutTab('http')
  }

  const nodeFileList = Object.keys(nodeFiles)
  const collectionNames = Object.keys(mongoDb)
  const modeInfo = MODE_LABELS[spec.mode]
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

  const errorCount = consoleLogs.filter((l) => l.level === 'error').length
  const storageKeys = Object.keys(storageSnap)

  return (
    <section
      className={`runner-card ${compact ? 'compact' : ''} ${fullHeight ? 'full' : ''}`}
      aria-label={title || `${modeInfo.label} live code runner`}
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
        </div>
        <div className="runner-actions">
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
          <button type="button" className="runner-btn run" onClick={execute}>
            <Play size={13} fill="currentColor" />
            Run
          </button>
          {(spec.mode === 'web' || spec.mode === 'js') && running && (
            <button type="button" className="runner-btn stop" onClick={stopSandbox}>
              <Square size={12} />
              Stop
            </button>
          )}
          <button type="button" className="runner-btn" onClick={resetAll} title="Reset code and state">
            <RotateCcw size={13} />
            {spec.mode === 'mongo' ? 'Reset DB' : 'Reset'}
          </button>
          {presetId && (
            <Link className="runner-btn" to={`/playground?preset=${encodeURIComponent(presetId)}`}>
              <ExternalLink size={13} />
              Full IDE
            </Link>
          )}
        </div>
      </div>

      {description && <div className="runner-desc">{description}</div>}

      <div className="runner-grid">
        {/* Editor pane */}
        <div className="runner-pane">
          <div
            className="runner-tablist"
            role="tablist"
            aria-label="Source files"
            onKeyDown={(e) => {
              if (spec.mode === 'web') {
                onTabKeyDown(e, ['html', 'css', 'js'], webTab, (k) =>
                  setWebTab(k as 'html' | 'css' | 'js'),
                )
              } else if (spec.mode === 'node' && nodeFileList.length > 1) {
                onTabKeyDown(e, nodeFileList, nodeEntry, setNodeEntry)
              }
            }}
          >
            {spec.mode === 'web' && (
              <>
                {(['html', 'css', 'js'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    id={`${baseId}-src-${tab}`}
                    aria-selected={webTab === tab}
                    className="runner-tab"
                    onClick={() => setWebTab(tab)}
                  >
                    {tab === 'html' ? 'index.html' : tab === 'css' ? 'style.css' : 'script.js'}
                  </button>
                ))}
              </>
            )}
            {spec.mode === 'js' && (
              <button
                type="button"
                role="tab"
                aria-selected="true"
                className="runner-tab"
              >
                script.js
              </button>
            )}
            {spec.mode === 'mongo' && (
              <button
                type="button"
                role="tab"
                aria-selected="true"
                className="runner-tab"
              >
                mongosh · {mongoDbName}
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

          <div className="runner-editor-wrap">
            <CodeMirror
              value={currentEditorVal}
              theme={dark ? 'dark' : 'light'}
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
                bracketMatching: true,
                closeBrackets: true,
              }}
            />
          </div>
        </div>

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
                    Console Output {consoleLogs.length > 0 ? `(${consoleLogs.length})` : ''}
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
                  {serverHandle && (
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
                    aria-selected={outTab === 'console' || !serverHandle}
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
                    className="runner-btn"
                    style={{ padding: '3px 6px' }}
                    aria-label="Desktop preview width"
                    aria-pressed={!mobilePreview}
                    onClick={() => setMobilePreview(false)}
                  >
                    <Monitor size={13} />
                  </button>
                  <button
                    type="button"
                    className="runner-btn"
                    style={{ padding: '3px 6px' }}
                    aria-label="Mobile preview width"
                    aria-pressed={mobilePreview}
                    onClick={() => setMobilePreview(true)}
                  >
                    <Smartphone size={13} />
                  </button>
                </>
              )}
              {(spec.mode === 'web' || spec.mode === 'js') && outTab === 'console' && (
                <button
                  type="button"
                  className="runner-btn"
                  style={{ padding: '3px 6px' }}
                  aria-label="Clear console"
                  onClick={() => setConsoleLogs([])}
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Preview iframe (kept mounted for JS mode too so timers & console stay active!) */}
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

          {/* Console output for web / js */}
          {(spec.mode === 'web' || spec.mode === 'js') && outTab === 'console' && (
            <div className="runner-console" role="log" aria-live="polite" tabIndex={0}>
              {consoleLogs.length === 0 ? (
                <div className="console-empty">
                  {running
                    ? 'Running… awaiting output (timers and async logs appear as they finish).'
                    : 'No console output yet. Click Run or add console.log(...) to inspect values.'}
                </div>
              ) : (
                consoleLogs.map((entry, idx) => (
                  <div key={idx} className={`console-line level-${entry.level}`}>
                    <span className="console-prefix">&gt;</span>
                    <span>{entry.args.join(' ')}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* localStorage inspector */}
          {(spec.mode === 'web' || spec.mode === 'js') && outTab === 'storage' && (
            <div className="mongo-col-panel" tabIndex={0}>
              {storageKeys.length === 0 ? (
                <div className="console-empty">
                  localStorage is empty in this sandbox. Call localStorage.setItem(&apos;key&apos;,
                  &apos;value&apos;) and click Run.
                </div>
              ) : (
                <pre>{JSON.stringify(storageSnap, null, 2)}</pre>
              )}
            </div>
          )}

          {/* MongoDB output */}
          {spec.mode === 'mongo' && outTab === 'console' && (
            <div className="runner-console" role="log" aria-live="polite" tabIndex={0}>
              {mongoLogs.length === 0 ? (
                <div className="console-empty">Click Run to execute your mongosh queries against the school database.</div>
              ) : (
                mongoLogs.map((entry, i) => (
                  <div key={i} className={`console-line level-${entry.kind}`}>
                    <span className="console-prefix">{entry.kind === 'cmd' ? '$' : ''}</span>
                    <span>{entry.text}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {spec.mode === 'mongo' && outTab === 'collections' && (
            <div className="mongo-col-panel" tabIndex={0}>
              <div className="http-routes" style={{ padding: '0 0 10px', borderBottom: '1px solid var(--line)', marginBottom: 10 }}>
                {collectionNames.map((name) => (
                  <button
                    key={name}
                    type="button"
                    className="http-route-chip"
                    style={
                      activeCollection === name
                        ? { borderColor: 'var(--accent)', color: 'var(--accent)', background: 'var(--tint)' }
                        : undefined
                    }
                    onClick={() => setActiveCollection(name)}
                  >
                    {name} ({mongoDb[name]?.length || 0})
                  </button>
                ))}
              </div>
              <pre>{JSON.stringify(mongoDb[activeCollection] || [], null, 2)}</pre>
            </div>
          )}

          {/* Node / Express HTTP tester */}
          {spec.mode === 'node' && serverHandle && outTab === 'http' && (
            <>
              <form
                className="http-tester"
                onSubmit={(e) => {
                  e.preventDefault()
                  sendHttp()
                }}
              >
                <select
                  aria-label="HTTP method"
                  value={httpMethod}
                  onChange={(e) => setHttpMethod(e.target.value as HttpMethod)}
                >
                  {(['GET', 'POST', 'PUT', 'DELETE'] as const).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <input
                  aria-label="Request path"
                  value={httpPath}
                  onChange={(e) => setHttpPath(e.target.value)}
                  placeholder="/user/42 or /search?term=node"
                />
                <button type="submit" className="runner-btn run">
                  <Send size={12} />
                  Send
                </button>
              </form>
              {serverHandle.routes.length > 0 && serverHandle.routes[0].method !== 'ANY' && (
                <div className="http-routes" aria-label="Registered routes">
                  {serverHandle.routes.map((r, i) => {
                    const samplePath = r.path.replace(/:id/g, '42').replace(/:[A-Za-z_]\w*/g, 'demo')
                    return (
                      <button
                        key={`${r.method}-${r.path}-${i}`}
                        type="button"
                        className="http-route-chip"
                        onClick={() => sendHttp(r.method as HttpMethod, samplePath)}
                      >
                        {r.method} {r.path}
                      </button>
                    )
                  })}
                </div>
              )}
              <div className="http-response" tabIndex={0}>
                {httpRes ? (
                  <>
                    <div className={`http-status ${httpRes.status < 400 ? 'ok' : 'err'}`}>
                      HTTP {httpRes.status}
                      {httpRes.matchedRoute ? ` · matched ${httpRes.matchedRoute}` : ''}
                    </div>
                    <pre className="http-body">{httpRes.body}</pre>
                  </>
                ) : (
                  <div className="console-empty">Send a request above to test your simulated server routes.</div>
                )}
              </div>
            </>
          )}

          {/* Node / Express logs */}
          {spec.mode === 'node' && (outTab === 'console' || !serverHandle) && (
            <div className="runner-console" role="log" aria-live="polite" tabIndex={0}>
              {nodeLogs.length === 0 ? (
                <div className="console-empty">Click Run to execute this Node.js example.</div>
              ) : (
                nodeLogs.map((entry, i) => (
                  <div key={i} className={`console-line level-${entry.level}`}>
                    <span className="console-prefix">&gt;</span>
                    <span>{entry.text}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="runner-foot">
        <span className="runner-sandbox-note">
          <ShieldCheck size={13} />
          {modeInfo.hint}
        </span>
        <span>
          Press <kbd>{typeof navigator !== 'undefined' && /Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'}</kbd> +{' '}
          <kbd>Enter</kbd> to run
        </span>
      </div>
    </section>
  )
}

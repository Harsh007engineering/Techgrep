import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { __unstable__loadDesignSystem } from 'tailwindcss'
import base from 'tailwindcss/index.css?raw'
import { GripVertical, ArrowRightLeft } from 'lucide-react'
import type { VisualProps } from '.'

const tokens = '@theme { --color-bay: #2360ed; --spacing-card: 1.25rem; }'
const design = __unstable__loadDesignSystem(base + '\n' + tokens)
const pairs: Record<string, string> = {
  'display: flex': 'flex',
  'display: grid': 'grid',
  'gap: 1rem': 'gap-4',
  'padding: 1.25rem': 'p-card',
  'justify-content: space-between': 'justify-between',
  'font-weight: 700': 'font-bold',
  'align-items: center': 'items-center',
  'flex-direction: column': 'flex-col',
  'background-color: var(--color-bay)': 'bg-bay',
  'color: var(--color-bay)': 'text-bay',
  'border-radius: 0.5rem': 'rounded-lg',
  'text-align: center': 'text-center',
  'display: none': 'hidden',
  'width: 100%': 'w-full',
  'position: relative': 'relative',
  'overflow: hidden': 'overflow-hidden',
}
function utilityFor(declaration: string) {
  const i = declaration.indexOf(':')
  if (i <= 0) return ''
  const key = declaration.slice(0, i).trim().toLowerCase()
  const value = declaration
    .slice(i + 1)
    .trim()
    .replace(/;$/, '')
    .trim()
  if (!value || !CSS.supports(key, value) || /[;{}]/.test(value)) return ''
  const known = pairs[key + ': ' + value]
  if (known) return known
  const units: Record<string, string> = {
    padding: 'p',
    margin: 'm',
    gap: 'gap',
    'padding-inline': 'px',
    'padding-block': 'py',
    'margin-inline': 'mx',
    'margin-block': 'my',
    'padding-top': 'pt',
    'padding-bottom': 'pb',
    'margin-top': 'mt',
    'margin-bottom': 'mb',
    width: 'w',
    height: 'h',
  }
  const prefix = units[key]
  if (prefix && value.endsWith('rem')) {
    const size = Number(value.slice(0, -3)) * 4
    if (Number.isInteger(size) && size >= 0) return prefix + '-' + size
  }
  const arbitrary = value.replaceAll('_', '\\_').replace(/\s+/g, '_')
  return prefix ? prefix + '-[' + arbitrary + ']' : '[' + key + ':' + arbitrary + ']'
}
const viewportRules: Record<string, number> = { sm: 640, md: 768, lg: 1024, xl: 1280 }
const containerRules: Record<string, number> = { '@sm': 384, '@md': 448, '@lg': 512, '@xl': 576 }
function clamp(n: number, min: number, max: number) {
  return Math.round(Math.max(min, Math.min(n, max)))
}
export default function Layout({ preset, onPlay }: VisualProps) {
  const [vw, setVw] = useState(Number(preset.viewport ?? 820))
  const [cw, setCw] = useState(Number(preset.container ?? 580))
  const [layout, setLayout] = useState(String(preset.layout || 'flex'))
  const [gap, setGap] = useState(Number(preset.gap ?? 12))
  const [pad, padding] = useState(Number(preset.padding ?? 18))
  const [overlay, setOverlay] = useState(true)
  const [cross, setCross] = useState('center')
  const [columns, setColumns] = useState(3)
  const [sampleHeight, height] = useState(120)
  const [align, setAlign] = useState(String(preset.align || 'space-between'))
  const [content, setContent] = useState(Boolean(preset.content))
  const [hover, toggleHover] = useState(false)
  const [state, toggleState] = useState('base')
  const [tokensValue, setTokens] = useState(
    String(preset.utilities || 'flex gap-4 md:grid @lg:p-card hover:bg-bay'),
  )
  const [css, write] = useState<(string | null)[]>([])
  const [reverse, swap] = useState(false)
  const [declaration, choose] = useState('display: flex')
  const utility = utilityFor(declaration)
  const [recompiled, result] = useState('')
  useEffect(() => {
    let current = true
    if (reverse && utility)
      design.then((d) => {
        if (current) result(d.candidatesToCss([utility])[0] || '')
      })
    else result('')
    return () => {
      current = false
    }
  }, [utility, reverse])
  const [boxWidth, measure] = useState(0)
  const [overflow, clip] = useState(0)
  const [wrap, setWrap] = useState(Boolean(preset.wrap))
  const stage = useRef<HTMLDivElement>(null)
  const sample = useRef<HTMLDivElement>(null)
  const width = Math.min(vw - 24, cw)
  const scale = Math.min(1, (boxWidth || vw) / vw)
  const stageHeight = Math.max(218, Math.ceil(sampleHeight * scale) + 125)
  const handleStyle = { transform: 'translateY(-50%) scale(' + 1 / scale + ')' }
  const utilities = tokensValue.trim().split(/\s+/).filter(Boolean)
  const drag = useRef({ start: 0, n: 0, s: 1 })
  function begin(e: PointerEvent, n: number) {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { start: e.clientX, n, s: scale }
  }
  function move(e: PointerEvent, viewport: boolean) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    const n = drag.current.n + ((e.clientX - drag.current.start) * 2) / drag.current.s
    if (viewport) setVw(clamp(n, 300, 1440))
    else setCw(clamp(n, 150, vw - 24))
    onPlay()
  }
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => measure(entry.contentRect.width))
    ro.observe(stage.current!)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    let live = true
    design.then((d) => {
      if (live) write(d.candidatesToCss(utilities))
    })
    return () => {
      live = false
    }
  }, [tokensValue])
  useEffect(() => {
    const el = sample.current!
    const readSize = () => {
      height(el.offsetHeight)
      clip(Math.max(0, el.scrollWidth - el.clientWidth, el.offsetWidth - width))
    }
    const observer = new ResizeObserver(readSize)
    observer.observe(el)
    readSize()
    return () => observer.disconnect()
  }, [layout, gap, pad, width, content, wrap, align, overlay, columns, cross])
  function active(token: string) {
    return token
      .split(':')
      .slice(0, -1)
      .every((k) =>
        k in viewportRules
          ? vw >= viewportRules[k]
          : k in containerRules
            ? width >= containerRules[k]
            : k === 'hover' || k === 'group-hover'
              ? hover
              : k === state,
      )
  }
  return (
    <div className="xray-body physics" onChange={onPlay}>
      <div className="sliders">
        <label>
          Viewport <output>{vw}px</output>
          <input
            aria-label="Viewport width"
            type="range"
            min="300"
            max="1440"
            value={vw}
            onChange={(e) => setVw(+e.target.value)}
          />
        </label>
        <label>
          @container <output>{width}px</output>
          <input
            aria-label="Container width"
            type="range"
            min="150"
            max={vw - 24}
            value={width}
            onChange={(e) => setCw(+e.target.value)}
          />
        </label>
      </div>
      <div className="breakpoints">
        {[...Object.entries(viewportRules), ...Object.entries(containerRules)].map(([key, value]) => (
          <span key={key} className={active(key + ':') ? 'on' : ''}>
            {key} {value}
          </span>
        ))}
      </div>
      <div className="physics-stage" ref={stage} style={{ height: stageHeight + 28 }}>
        <div
          className="viewport"
          style={{ width: vw, height: stageHeight / scale, transform: 'scale(' + scale + ')' }}
        >
          <span style={{ fontSize: 12 / scale, left: 12 / scale, top: 8 / scale }}>Viewport · {vw}px</span>
          <button
            className="drag"
            style={handleStyle}
            aria-label="Drag viewport"
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault()
                setVw(clamp(vw + (e.key === 'ArrowLeft' ? -10 : 10), 300, 1440))
                onPlay()
              }
            }}
            onPointerDown={(e) => begin(e, vw)}
            onPointerMove={(e) => move(e, true)}
          >
            <GripVertical />
          </button>
          <div className="contain" style={{ width }}>
            <div
              ref={sample}
              data-layout={layout}
              className={'sample ' + (overlay ? 'overlay' : '') + ' ' + (overflow ? 'spill' : '')}
              style={{
                boxSizing: content ? 'content-box' : 'border-box',
                display: layout === 'auto' ? 'grid' : layout,
                gap,
                padding: pad,
                justifyContent: align,
                alignItems: cross,
                minHeight: 126,
                flexWrap: wrap ? 'wrap' : 'nowrap',
                gridTemplateColumns:
                  layout === 'grid' ? 'repeat(' + columns + ',minmax(0,1fr))' : undefined,
              }}
            >
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ fontSize: Math.min(44, Math.max(16, 11 / scale)) }}>
                  {String.fromCharCode(64 + i)}
                </div>
              ))}
            </div>
            <button
              className="drag inner-drag"
              style={{ ...handleStyle, top: -13 / scale }}
              aria-label="Drag container"
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                  e.preventDefault()
                  setCw(clamp(width + (e.key === 'ArrowLeft' ? -10 : 10), 150, vw - 24))
                  onPlay()
                }
              }}
              onPointerDown={(e) => begin(e, width)}
              onPointerMove={(e) => move(e, false)}
            >
              <GripVertical />
            </button>
          </div>
        </div>
        {overlay && (
          <div className="physics-key">
            <strong>{layout === 'flex' ? '↔ Main · ↕ Cross' : '↔ Columns · ↕ Rows'}</strong>
            <span>Padding {pad}px</span>
          </div>
        )}
      </div>
      <p className={'x-note ' + (overflow ? 'warning' : '')}>
        {overflow ? 'Overflow by ' + overflow + 'px' : 'Fits the container'} ·{' '}
        {content ? 'content-box' : 'border-box'} ·{' '}
        {layout === 'auto' ? (width >= 448 ? '3 columns at @md' : '1 column below @md') : layout} ·{' '}
        {Math.round(scale * 100)}% scale
      </p>
      <div className="x-controls layout-actions">
        <label>
          Layout
          <select aria-label="Layout" value={layout} onChange={(e) => setLayout(e.target.value)}>
            <option value="flex">Flexbox</option>
            <option value="grid">Grid</option>
            <option value="auto">@container</option>
          </select>
        </label>
        {layout === 'grid' ? (
          <label>
            Columns
            <select
              aria-label="Grid columns"
              value={columns}
              onChange={(e) => setColumns(Number(e.target.value))}
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        ) : null}
        {layout === 'flex' && (
          <label>
            Justify
            <select aria-label="Justify" value={align} onChange={(e) => setAlign(e.target.value)}>
              {['flex-start', 'center', 'space-between', 'flex-end'].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        )}
        <label>
          Align
          <select
            aria-label="Cross-axis alignment"
            value={cross}
            onChange={(e) => setCross(e.target.value)}
          >
            {['flex-start', 'center', 'flex-end'].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label>
          Gap{' '}
          <input
            type="range"
            aria-label="Gap"
            min="0"
            max="40"
            value={gap}
            onChange={(e) => setGap(+e.target.value)}
          />
          {gap}
        </label>
        <label>
          Padding{' '}
          <input
            type="range"
            aria-label="Padding"
            min="0"
            max="44"
            value={pad}
            onChange={(e) => padding(+e.target.value)}
          />
          {pad}
        </label>
        <label>
          <input type="checkbox" checked={overlay} onChange={(e) => setOverlay(e.target.checked)} />
          Box & axes
        </label>
        {layout === 'flex' && (
          <label>
            <input type="checkbox" checked={wrap} onChange={(e) => setWrap(e.target.checked)} />
            Wrap
          </label>
        )}
        <label>
          <input type="checkbox" checked={content} onChange={(e) => setContent(e.target.checked)} />
          Content-box
        </label>
      </div>
      <div className="translator">
        <div className="x-sub">
          <strong>Tailwind v4 translator</strong>
          <button
            onClick={() => {
              swap(!reverse)
              onPlay()
            }}
          >
            <ArrowRightLeft size={15} />
            {reverse ? 'CSS to utility' : 'Utility to CSS'}
          </button>
        </div>
        {reverse ? (
          <div className="reverse">
            <label>
              Example
              <select
                value={Object.hasOwn(pairs, declaration) ? declaration : ''}
                aria-label="CSS declaration"
                onChange={(e) => choose(e.target.value)}
              >
                <option value="" disabled>
                  Custom declaration
                </option>
                {Object.keys(pairs).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <label>
              Try a declaration
              <input
                value={declaration}
                aria-label="Custom CSS"
                maxLength={150}
                spellCheck={false}
                onChange={(e) => choose(e.target.value)}
              />
            </label>
            <code aria-live="polite">
              → {utility && recompiled ? utility : 'Enter one valid CSS declaration'}
            </code>
            {utility && recompiled && <pre>{recompiled}</pre>}
          </div>
        ) : (
          <>
            <input
              aria-label="Tailwind utilities"
              value={tokensValue}
              maxLength={280}
              onChange={(e) => setTokens(e.target.value)}
            />
            <div className="x-controls">
              <label>
                <input type="checkbox" checked={hover} onChange={(e) => toggleHover(e.target.checked)} />
                Hover / group hover
              </label>
              <label>
                State
                <select aria-label="Variant" value={state} onChange={(e) => toggleState(e.target.value)}>
                  {['base', 'focus-visible', 'peer-checked', 'dark', 'disabled'].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="compiled" tabIndex={0} role="region" aria-label="Compiled CSS">
              {utilities.map((u, i) => (
                <div key={i}>
                  <span className={active(u) && css[i] ? 'on' : ''}>
                    {u} · {css[i] ? (active(u) ? 'active' : 'inactive') : 'unknown'}
                  </span>
                  <pre>{css[i] || 'Check this utility or define a token.'}</pre>
                </div>
              ))}
            </div>
          </>
        )}
        <p className="x-note">
          {reverse
            ? 'Common declarations map to named utilities. Other properties use Tailwind arbitrary values.'
            : 'Try viewport md: or container @md: variants. The compiler includes this theme.'}
        </p>
        <pre>{tokens}</pre>
      </div>
    </div>
  )
}

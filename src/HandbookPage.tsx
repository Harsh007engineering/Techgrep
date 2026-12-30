import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clipboard,
  Code2,
  Lightbulb,
  ListTree,
  Play,
  Search,
  Terminal,
} from 'lucide-react'
import { handbookChapters, handbookParts, findChapter, chaptersByPart } from './handbook/content'
import type { HandbookBlock, HandbookPartId, RunSpec } from './handbook/types'
import { useHandbookProgress } from './handbook/progress'
import { HandbookDiagram } from './handbook/HandbookDiagrams'
import { CodePlayground } from './runner/CodePlayground'
import { renderInline } from './CodeBlock'
import { route, two } from './types'
import './lesson.css'
import './handbook/handbook.css'

function RunnableCodeBlock({
  block,
  chapterSlug,
  index,
}: {
  block: Extract<HandbookBlock, { type: 'code' }>
  chapterSlug: string
  index: number
}) {
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.source)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {}
  }

  return (
    <div className={`hb-run-wrapper ${expanded ? 'expanded' : ''}`}>
      <figure className="code-card">
        <div className="code-head">
          <span className="code-label">{block.label || block.language.toUpperCase()}</span>
          <span className="code-lang">{block.language.toUpperCase()}</span>
          {block.run && (
            <button
              type="button"
              className="hb-run-btn"
              aria-expanded={expanded}
              onClick={() => setExpanded((e) => !e)}
            >
              <Play size={12} fill="currentColor" />
              {expanded ? 'Hide runner' : 'Run code'}
            </button>
          )}
          <button type="button" className="code-copy" onClick={copy} aria-label="Copy code">
            {copied ? <Check size={14} /> : <Clipboard size={14} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre tabIndex={0} aria-label={`${block.label || block.language} snippet`}>
          <code>{block.source}</code>
        </pre>
        {block.output && (
          <div className="code-output">
            <div className="code-output-head">
              <Terminal size={13} />
              Expected output
            </div>
            <pre>{block.output}</pre>
          </div>
        )}
        {block.explanation && <figcaption>{renderInline(block.explanation)}</figcaption>}
      </figure>
      {expanded && block.run && (
        <CodePlayground
          key={`${chapterSlug}-${index}`}
          spec={block.run}
          compact
          presetId={chapterSlug}
        />
      )}
    </div>
  )
}

function RenderBlock({
  block,
  chapterSlug,
  index,
}: {
  block: HandbookBlock
  chapterSlug: string
  index: number
}) {
  switch (block.type) {
    case 'h3':
      return <h3 className="hb-body-h3" id={`hb-sec-${index}`}>{renderInline(block.text)}</h3>
    case 'h4':
      return <h4 className="hb-body-h4">{renderInline(block.text)}</h4>
    case 'p':
      return <p className="hb-body-p">{renderInline(block.text)}</p>
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag className="prose-list">
          {block.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </Tag>
      )
    }
    case 'note':
      return (
        <div className="hb-note" role="note">
          {block.label && <strong>{block.label}: </strong>}
          {renderInline(block.text)}
        </div>
      )
    case 'tip':
      return (
        <div className="hb-tip">
          <div className="hb-tip-title">
            <Lightbulb size={15} />
            {block.label || 'Tips'}
          </div>
          <ul>
            {block.items.map((it, i) => (
              <li key={i}>{renderInline(it)}</li>
            ))}
          </ul>
        </div>
      )
    case 'table':
      return (
        <div className="lesson-table-wrap" tabIndex={0} role="region" aria-label="Reference table">
          <table className="lesson-table">
            <thead>
              <tr>
                {block.columns.map((col) => (
                  <th key={col}>{renderInline(col)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>{renderInline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'diagram':
      return <HandbookDiagram id={block.id} caption={block.caption} />
    case 'code':
      return <RunnableCodeBlock block={block} chapterSlug={chapterSlug} index={index} />
  }
}

export function HandbookHome() {
  const [activePart, setActivePart] = useState<'all' | HandbookPartId>('all')
  const [query, setQuery] = useState('')
  const { isCompleted, completedCount, progress } = useHandbookProgress()
  const q = query.trim().toLowerCase()

  const resumeSlug = progress.last || handbookChapters[0].slug
  const resumeChapter = findChapter(resumeSlug) || handbookChapters[0]

  const filterMatch = (slug: string, title: string, summary: string, pages: string, order: number) =>
    !q ||
    `${order} ${title} ${summary} ${pages} ${slug}`.toLowerCase().includes(q)

  const visibleParts = activePart === 'all' ? handbookParts : handbookParts.filter((p) => p.id === activePart)

  return (
    <main>
      <section className="hb-hero">
        <div className="wrap hb-hero-grid">
          <div>
            <div className="eyebrow">
              <BookOpen size={15} />
              Main Reference Handbook · CodeWithHarry
            </div>
            <h1>The Ultimate Web Development Handbook</h1>
            <p className="hb-hero-lead">
              Every chapter, table, diagram, tip, and code example from the 278-page PDF handbook —
              integrated directly into Techgrep with an in-browser live runner for HTML, CSS,
              JavaScript, Node.js, Express, and MongoDB.
            </p>
            <div className="row" style={{ marginTop: 22 }}>
              <Link className="btn primary big" to={`/handbook/${resumeChapter.slug}`}>
                {progress.last ? `Resume Ch. ${resumeChapter.order}` : 'Start reading'}
                <ArrowRight />
              </Link>
              <Link className="btn big" to="/playground">
                <Code2 />
                Open Live Playground
              </Link>
            </div>
          </div>
          <div className="hb-stats" aria-label="Handbook overview">
            <div className="hb-stat">
              <strong>{handbookChapters.length}</strong>
              <span>Structured chapters</span>
            </div>
            <div className="hb-stat">
              <strong>278</strong>
              <span>Source PDF pages</span>
            </div>
            <div className="hb-stat">
              <strong>4</strong>
              <span>Live runner modes</span>
            </div>
            <div className="hb-stat">
              <strong>
                {completedCount}/{handbookChapters.length}
              </strong>
              <span>Chapters completed</span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="hb-toolbar">
          <div className="hb-part-tabs" role="tablist" aria-label="Filter handbook by part">
            <button
              type="button"
              role="tab"
              aria-selected={activePart === 'all'}
              className="hb-part-tab"
              onClick={() => setActivePart('all')}
            >
              All ({handbookChapters.length})
            </button>
            {handbookParts.map((part) => (
              <button
                key={part.id}
                type="button"
                role="tab"
                aria-selected={activePart === part.id}
                className="hb-part-tab"
                onClick={() => setActivePart(part.id)}
              >
                {part.shortTitle} ({chaptersByPart(part.id).length})
              </button>
            ))}
          </div>

          <label className="roadmap-filter">
            <Search size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search handbook chapters…"
              aria-label="Search handbook chapters"
            />
          </label>
        </div>

        {visibleParts.map((part) => {
          const chapters = chaptersByPart(part.id).filter((c) =>
            filterMatch(c.slug, c.title, c.summary, c.pages, c.order),
          )
          if (!chapters.length) return null
          return (
            <section key={part.id} className="hb-part-section" id={`part-${part.id}`}>
              <div className="hb-part-head">
                <h2>{part.title}</h2>
                <span className="hb-part-pages">{part.pages}</span>
                <p>{part.description}</p>
              </div>
              <div className="hb-grid">
                {chapters.map((ch) => {
                  const done = isCompleted(ch.slug)
                  return (
                    <Link key={ch.slug} to={`/handbook/${ch.slug}`} className="hb-card">
                      <div className="hb-card-top">
                        <span className="hb-card-num">Ch. {two(ch.order)}</span>
                        <span>· {ch.pages}</span>
                        {done && (
                          <span className="hb-card-done">
                            <CircleCheck size={14} /> Done
                          </span>
                        )}
                      </div>
                      <h3>{renderInline(ch.title)}</h3>
                      <p>{renderInline(ch.summary)}</p>
                      <div className="hb-card-foot">
                        <small>
                          {ch.sandbox.mode === 'web'
                            ? 'Live HTML/CSS/JS'
                            : ch.sandbox.mode === 'js'
                              ? 'JS Console'
                              : ch.sandbox.mode === 'mongo'
                                ? 'MongoDB Shell'
                                : 'Node / Express'}
                        </small>
                        <span>
                          Read &amp; Run <ArrowRight size={13} style={{ display: 'inline', verticalAlign: '-2px' }} />
                        </span>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )
        })}

        {q &&
          !handbookChapters.some((c) => filterMatch(c.slug, c.title, c.summary, c.pages, c.order)) && (
            <p className="empty panel" style={{ marginBottom: 48 }}>
              No handbook chapters matched &ldquo;{query}&rdquo;. Try another keyword.
            </p>
          )}
      </div>
    </main>
  )
}

export function HandbookChapterView() {
  const { slug } = useParams()
  const chapter = findChapter(slug)
  const { isCompleted, isBookmarked, toggleCompleted, toggleBookmark, markVisited } =
    useHandbookProgress()
  const [scrollPct, setScrollPct] = useState(0)

  useEffect(() => {
    if (chapter) markVisited(chapter.slug)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter?.slug])

  useEffect(() => {
    const onScroll = () => {
      const el = document.documentElement
      const max = el.scrollHeight - el.clientHeight
      setScrollPct(max > 0 ? Math.min(100, Math.max(0, (el.scrollTop / max) * 100)) : 100)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [slug])

  if (!chapter) {
    return (
      <main className="wrap inner">
        <h1>Chapter not found</h1>
        <p className="lead">This handbook chapter does not exist.</p>
        <Link to="/handbook" className="btn">
          Browse Handbook
        </Link>
      </main>
    )
  }

  const part = handbookParts.find((p) => p.id === chapter.part)!
  const prev = handbookChapters.find((c) => c.order === chapter.order - 1)
  const next = handbookChapters.find((c) => c.order === chapter.order + 1)
  const done = isCompleted(chapter.slug)
  const saved = isBookmarked(chapter.slug)
  const h3Anchors = chapter.blocks
    .map((b, i) => (b.type === 'h3' ? { text: b.text, idx: i } : null))
    .filter((x): x is { text: string; idx: number } => x !== null)

  const sandboxSpec: RunSpec = chapter.sandbox

  const tocLinks = (
    <nav className="toc-links" aria-label="Chapter contents">
      <a href="#hb-overview">
        <span className="toc-num">•</span>Overview
      </a>
      {h3Anchors.map((h, i) => (
        <a key={h.idx} href={`#hb-sec-${h.idx}`}>
          <span className="toc-num">{i + 1}</span>
          <span>{renderInline(h.text)}</span>
        </a>
      ))}
      <div className="toc-divider" />
      <a href="#try-live">
        <span className="toc-num">▶</span>Try it live
      </a>
    </nav>
  )

  return (
    <div className="lesson-shell">
      <div className="day-bar">
        <Link className="crumb" to="/handbook">
          <ChevronLeft />
          Handbook
        </Link>
        <span className="phase-crumb">/ &nbsp; {part.shortTitle}</span>
        <span>/</span>
        <strong>Ch. {two(chapter.order)}</strong>
        {done && (
          <span className="success solved">
            <CircleCheck size={15} />
            Completed
          </span>
        )}
        <div className="bar-spacer" />
        <button
          type="button"
          className="flag-btn"
          aria-pressed={saved}
          aria-label={saved ? 'Remove bookmark' : 'Bookmark chapter'}
          onClick={() => toggleBookmark(chapter.slug)}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          <span>{saved ? 'Bookmarked' : 'Bookmark'}</span>
        </button>
        {prev && (
          <Link className="icon-btn" to={`/handbook/${prev.slug}`} aria-label="Previous chapter">
            <ChevronLeft />
          </Link>
        )}
        {next && (
          <Link className="icon-btn" to={`/handbook/${next.slug}`} aria-label="Next chapter">
            <ChevronRight />
          </Link>
        )}
        <div className="reading-track" aria-hidden="true">
          <div className="reading-fill" style={{ width: `${scrollPct}%` }} />
        </div>
      </div>

      <div className="lesson-grid">
        <aside className="lesson-toc">
          <div className="toc-card">
            <div className="toc-phase">
              <span>{part.shortTitle}</span>
              <span>Ch. {two(chapter.order)} / {handbookChapters.length}</span>
            </div>
            <div className="toc-phase-name">{chapter.pages} · CodeWithHarry PDF</div>
            <div className="toc-label">In this chapter</div>
            {tocLinks}
            <button
              type="button"
              className={`btn toc-complete ${done ? '' : 'primary'}`}
              onClick={() => toggleCompleted(chapter.slug)}
            >
              {done ? (
                <>
                  <CircleCheck size={16} /> Completed
                </>
              ) : (
                <>
                  <Check size={16} /> Mark chapter complete
                </>
              )}
            </button>
          </div>
        </aside>

        <main className="lesson-article">
          <details className="toc-mobile">
            <summary>
              <span className="row" style={{ gap: 8 }}>
                <ListTree size={16} />
                Chapter outline · Ch. {two(chapter.order)}
              </span>
              <ChevronDown size={16} />
            </summary>
            {tocLinks}
          </details>

          <header className="lesson-hero" id="hb-overview">
            <div className="lesson-meta-row">
              <span className="eyebrow">
                {part.title} · Ch. {two(chapter.order)}
              </span>
              <span className="hb-part-pages">PDF {chapter.pages}</span>
            </div>
            <h1>{renderInline(chapter.title)}</h1>
            <p className="lesson-overview">{renderInline(chapter.summary)}</p>
            {chapter.sourceNote && <p className="hb-source-note">{chapter.sourceNote}</p>}
            {chapter.relatedDays.length > 0 && (
              <div className="hb-related-days">
                <span>Pairs with 90-day track:</span>
                {chapter.relatedDays.map((d) => (
                  <Link key={d} to={route('full-stack-web-dev', d)} className="hb-day-pill">
                    Day {two(d)}
                  </Link>
                ))}
              </div>
            )}
            <div className="flow-strip" style={{ marginTop: 18 }}>
              <span className="hb-credit">Source: The Ultimate Web Development Handbook — CodeWithHarry</span>
              <a className="text-link" href="#try-live">
                Jump to Live Runner <ArrowRight size={14} />
              </a>
            </div>
          </header>

          <article className="hb-block-wrap">
            {chapter.blocks.map((block, i) => (
              <RenderBlock key={i} block={block} chapterSlug={chapter.slug} index={i} />
            ))}
          </article>

          <div className="part-header" id="try-live" style={{ marginTop: 42 }}>
            <span className="part-badge">Live Code Runner</span>
            <p>Edit the code below and run it right inside your browser to see real output</p>
          </div>

          <CodePlayground
            key={chapter.slug}
            spec={sandboxSpec}
            title={chapter.sandbox.title}
            description={chapter.sandbox.description}
            presetId={chapter.slug}
          />

          <section className="complete-card" style={{ marginTop: 28 }}>
            <div className="complete-top">
              <div>
                <h2>{done ? `Chapter ${two(chapter.order)} complete` : `Finish Chapter ${two(chapter.order)}`}</h2>
                <p className="complete-status">
                  {part.title} · {chapter.pages}
                </p>
              </div>
              <button
                type="button"
                className={`btn big ${done ? '' : 'primary'}`}
                onClick={() => toggleCompleted(chapter.slug)}
              >
                {done ? (
                  <>
                    <CircleCheck size={18} /> Completed · Undo
                  </>
                ) : (
                  <>
                    <Check size={18} /> Mark chapter complete
                  </>
                )}
              </button>
            </div>
            <div className="complete-nav">
              {prev ? (
                <Link className="btn" to={`/handbook/${prev.slug}`}>
                  <ArrowLeft size={16} />
                  Ch. {two(prev.order)} · {prev.title.replace(/`/g, '')}
                </Link>
              ) : (
                <Link className="btn" to="/handbook">
                  <ArrowLeft size={16} />
                  Back to Handbook
                </Link>
              )}
              {next ? (
                <Link className="btn primary" to={`/handbook/${next.slug}`}>
                  Ch. {two(next.order)} · {next.title.replace(/`/g, '')}
                  <ArrowRight size={16} />
                </Link>
              ) : (
                <Link className="btn primary" to="/playground">
                  Open Playground
                  <ArrowRight size={16} />
                </Link>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}

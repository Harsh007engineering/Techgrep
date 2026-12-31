import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Bot,
  Braces,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clipboard,
  Clock3,
  Code2,
  Coffee,
  Cpu,
  Globe,
  HelpCircle,
  Lightbulb,
  ListTree,
  Maximize2,
  Minimize2,
  Network,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Terminal,
  XCircle,
} from 'lucide-react'
import {
  DEFAULT_HANDBOOK_TRACK,
  chaptersByPart,
  countInteractiveExamples,
  findChapter,
  findPart,
  findTrack,
  handbookChapters,
  handbookParts,
  handbookTracks,
  topicUrl,
  trackUrl,
} from './handbook/content'
import type { HandbookBlock, HandbookPartId, HandbookTrack } from './handbook/types'
import { useHandbookProgress } from './handbook/progress'
import { HandbookDiagram } from './handbook/HandbookDiagrams'
import { CodePlayground } from './runner/CodePlayground'
import { highlight, renderInline } from './CodeBlock'
import { ReadingScaleControl } from './ui'
import { route, two } from './types'
import './lesson.css'
import './handbook/handbook.css'

function TrackBadgeIcon({ icon }: { icon: HandbookTrack['icon'] }) {
  if (icon === 'ai') return <Bot size={20} />
  if (icon === 'java') return <Coffee size={20} />
  if (icon === 'python') return <Braces size={20} />
  if (icon === 'dsa') return <Network size={20} />
  return <Globe size={20} />
}

function PartIcon({ icon }: { icon: 'html' | 'css' | 'js' | 'backend' }) {
  if (icon === 'html') return <Code2 size={16} />
  if (icon === 'css') return <Sparkles size={16} />
  if (icon === 'js') return <Cpu size={16} />
  return <Terminal size={16} />
}

function Breadcrumbs({ items }: { items: { label: string; to: string }[] }) {
  return (
    <nav className="hb-breadcrumbs" aria-label="Breadcrumbs">
      <ol>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          return (
            <li key={item.to + item.label}>
              <Link to={item.to} aria-current={isLast ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function RunnableCodeBlock({
  block,
  topicSlug,
  index,
}: {
  block: Extract<HandbookBlock, { type: 'code' }>
  topicSlug: string
  index: number
}) {
  const [expanded, setExpanded] = useState(false)
  const [copyState, setCopyState] = useState<'' | 'Copied' | 'Copy failed'>('')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(block.source)
      setCopyState('Copied')
    } catch {
      setCopyState('Copy failed')
    }
    window.setTimeout(() => setCopyState(''), 1800)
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
              {expanded ? 'Hide editor' : 'Try & edit'}
            </button>
          )}
          <span className="hb-copy-ctx">
            <button
              type="button"
              className="code-copy"
              onClick={() => void copy()}
              aria-label={`Copy ${block.label || block.language} code`}
            >
              {copyState === 'Copied' ? <Check size={14} /> : <Clipboard size={14} />}
              <span>{copyState || 'Copy'}</span>
            </button>
            <span className="hb-live-sr" role="status">
              {copyState}
            </span>
          </span>
        </div>
        <pre tabIndex={0} aria-label={`${block.label || block.language} snippet`}>
          <code>{highlight(block.source, block.language)}</code>
        </pre>
        {block.output && (
          <div className="code-output">
            <div className="code-output-head">
              <Terminal size={13} />
              Expected output (reference)
            </div>
            <pre>{block.output}</pre>
          </div>
        )}
        {block.explanation && <figcaption>{renderInline(block.explanation)}</figcaption>}
      </figure>
      {expanded && block.run && (
        <CodePlayground
          key={`${topicSlug}-${index}`}
          spec={block.run}
          persistKey={`${topicSlug}:ex-${index}`}
          compact
          presetId={topicSlug}
        />
      )}
    </div>
  )
}

function RenderBlock({
  block,
  topicSlug,
  index,
}: {
  block: HandbookBlock
  topicSlug: string
  index: number
}) {
  switch (block.type) {
    case 'h3':
      return (
        <h3 className="hb-body-h3" id={`hb-sec-${index}`} tabIndex={-1}>
          {renderInline(block.text)}
        </h3>
      )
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
    case 'warning':
      return (
        <div className="hb-warning" role="note">
          <div className="hb-warning-title">
            <AlertTriangle size={15} />
            {block.label || 'Watch out'}
          </div>
          <p>{renderInline(block.text)}</p>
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
      return <RunnableCodeBlock block={block} topicSlug={topicSlug} index={index} />
  }
}

/** 1. /handbook — Dedicated Learning Tracks Page */
export function HandbookTracksPage() {
  const { completedCount } = useHandbookProgress()
  const totalTopics = handbookChapters.length
  const totalInteractive = countInteractiveExamples()
  const pct = totalTopics ? Math.round((completedCount / totalTopics) * 100) : 0

  return (
    <main>
      <section className="hb-hero">
        <div className="wrap hb-hero-grid">
          <div>
            <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Handbook', to: '/handbook' }]} />
            <div className="eyebrow" style={{ marginTop: 14 }}>
              <BookOpen size={15} />
              Techgrep Handbooks
            </div>
            <h1>Handbook Learning Tracks</h1>
            <p className="hb-hero-lead">
              Choose a structured learning track to open its chapter guide, step-by-step tutorials,
              reference tables, interactive code examples, and revision exercises.
            </p>
          </div>
          <div className="hb-stats" aria-label="Handbook platform overview">
            <div className="hb-stat">
              <strong>{handbookTracks.filter((t) => t.status === 'live').length}</strong>
              <span>Live track</span>
            </div>
            <div className="hb-stat">
              <strong>{handbookParts.length}</strong>
              <span>Core chapters</span>
            </div>
            <div className="hb-stat">
              <strong>{totalTopics}</strong>
              <span>Guided topics</span>
            </div>
            <div className="hb-stat">
              <strong>{totalInteractive}+</strong>
              <span>Runnable examples</span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap hb-tracks-wrap">
        <div className="section-head">
          <h2>Available learning tracks</h2>
          <span className="hb-muted-label">Select a track to explore chapters and topics</span>
        </div>

        <div className="hb-track-grid">
          {handbookTracks.map((track) => {
            const isLive = track.status === 'live'
            const inner = (
              <>
                <div className="hb-track-card-top">
                  <span className={`hb-track-icon ${isLive ? 'is-live' : ''}`}>
                    <TrackBadgeIcon icon={track.icon} />
                  </span>
                  <span className={isLive ? 'live' : 'planned'}>
                    {isLive ? 'Available now' : 'Coming soon'}
                  </span>
                </div>
                <h3>{track.title}</h3>
                <p className="hb-track-desc">{track.description}</p>
                <div className="hb-track-tags" aria-label="Topics covered">
                  {track.tags.map((tag) => (
                    <span key={tag} className="hb-tag">
                      {tag}
                    </span>
                  ))}
                </div>
                <div className="hb-track-meta">
                  <span>{track.difficulty}</span>
                  <span>·</span>
                  <span>
                    {isLive
                      ? `${track.parts?.length || 0} chapters · ${totalTopics} topics`
                      : `${track.plannedChapters || 0} chapters planned`}
                  </span>
                </div>
                {isLive && (
                  <div className="hb-track-progress">
                    <div className="hb-progress-bar" aria-hidden="true">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                    <div className="hb-progress-label">
                      <span>
                        {completedCount} of {totalTopics} topics complete ({pct}%)
                      </span>
                      <span className="hb-open-cta">
                        Open track <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>
                )}
                {!isLive && (
                  <div className="hb-track-foot-muted">
                    <Clock3 size={14} /> Curriculum in preparation
                  </div>
                )}
              </>
            )

            return isLive ? (
              <Link key={track.id} to={trackUrl(track.slug)} className="hb-track-card is-live">
                {inner}
              </Link>
            ) : (
              <article key={track.id} className="hb-track-card is-planned" aria-disabled="true">
                {inner}
              </article>
            )
          })}
        </div>
      </div>
    </main>
  )
}

/** 2. /handbook/:trackSlug — Track Overview with Expandable Chapters & Nested Topics */
export function HandbookTrackView() {
  const { trackSlug } = useParams()
  const track = findTrack(trackSlug)
  const [activePart, setActivePart] = useState<'all' | HandbookPartId>('all')
  const [query, setQuery] = useState('')
  const { isCompleted, completedCount, progress } = useHandbookProgress()

  if (!track || track.status !== 'live') {
    const legacy = findChapter(trackSlug)
    if (legacy) return <Navigate replace to={topicUrl(legacy.slug)} />
    return <Navigate replace to="/handbook" />
  }

  const q = query.trim().toLowerCase()
  const totalTopics = handbookChapters.length
  const pct = totalTopics ? Math.round((completedCount / totalTopics) * 100) : 0
  const resumeTopic = findChapter(progress.last) || handbookChapters[0]

  const filterMatch = (slug: string, title: string, summary: string, order: number) =>
    !q || `${order} ${title} ${summary} ${slug}`.toLowerCase().includes(q)

  const visibleParts =
    activePart === 'all' ? handbookParts : handbookParts.filter((p) => p.id === activePart)

  return (
    <main>
      <section className="hb-hero">
        <div className="wrap hb-hero-grid">
          <div>
            <Breadcrumbs
              items={[
                { label: 'Home', to: '/' },
                { label: 'Handbook', to: '/handbook' },
                { label: track.title, to: trackUrl(track.slug) },
              ]}
            />
            <div className="eyebrow" style={{ marginTop: 14 }}>
              <Globe size={15} />
              {track.difficulty} · {handbookParts.length} Chapters
            </div>
            <h1>{track.title}</h1>
            <p className="hb-hero-lead">{track.description}</p>
            <div className="row" style={{ marginTop: 22 }}>
              <Link className="btn primary big" to={topicUrl(resumeTopic.slug, track.slug)}>
                {progress.last ? `Resume Topic ${two(resumeTopic.order)}` : 'Start Chapter 1'}
                <ArrowRight />
              </Link>
              <Link className="btn big" to="/playground">
                <Code2 />
                Live Playground
              </Link>
            </div>
          </div>
          <div className="hb-stats" aria-label="Track progress">
            <div className="hb-stat">
              <strong>{handbookParts.length}</strong>
              <span>Chapters</span>
            </div>
            <div className="hb-stat">
              <strong>{totalTopics}</strong>
              <span>Nested topics</span>
            </div>
            <div className="hb-stat">
              <strong>{countInteractiveExamples()}+</strong>
              <span>Live code examples</span>
            </div>
            <div className="hb-stat">
              <strong>
                {completedCount}/{totalTopics}
              </strong>
              <span>Topics completed ({pct}%)</span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        <div className="hb-progress-strip">
          <div className="hb-progress-bar" aria-hidden="true">
            <span style={{ width: `${pct}%` }} />
          </div>
          <small>
            {completedCount} / {totalTopics} completed · {pct}%
          </small>
        </div>

        <div className="hb-toolbar">
          <div className="hb-part-tabs" role="tablist" aria-label="Filter by chapter">
            <button
              type="button"
              role="tab"
              aria-selected={activePart === 'all'}
              className="hb-part-tab"
              onClick={() => setActivePart('all')}
            >
              All chapters ({handbookParts.length})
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
                {part.order}. {part.shortTitle} ({chaptersByPart(part.id).length})
              </button>
            ))}
          </div>

          <label className="roadmap-filter">
            <Search size={15} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chapters or topics…"
              aria-label="Search handbook topics"
            />
          </label>
        </div>

        <div className="hb-chapters-stack">
          {visibleParts.map((part) => {
            const allTopics = chaptersByPart(part.id)
            const topics = allTopics.filter((c) =>
              filterMatch(c.slug, c.title, c.summary, c.order),
            )
            if (q && !topics.length) return null
            const doneInPart = allTopics.filter((c) => isCompleted(c.slug)).length
            return (
              <details
                key={part.id}
                className="hb-chapter-accordion"
                open={!!q || activePart !== 'all' || part.order === 1 || part.id === resumeTopic.part}
              >
                <summary className="hb-chapter-summary">
                  <span className="hb-chapter-num">{two(part.order)}</span>
                  <div className="hb-chapter-info">
                    <h2>
                      <PartIcon icon={part.icon} />
                      Chapter {part.order}: {part.title}
                    </h2>
                    <p>{part.description}</p>
                  </div>
                  <div className="hb-chapter-meta">
                    <span>
                      {doneInPart}/{allTopics.length} done
                    </span>
                    <ChevronDown size={18} />
                  </div>
                </summary>

                <div className="hb-chapter-body">
                  <div className="hb-topic-list">
                    {topics.map((topic) => {
                      const done = isCompleted(topic.slug)
                      const exCount = topic.blocks.filter((b) => b.type === 'code' && b.run).length
                      return (
                        <Link
                          key={topic.slug}
                          to={topicUrl(topic.slug, track.slug)}
                          className="hb-topic-row"
                        >
                          <span className={`hb-topic-index ${done ? 'done' : ''}`}>
                            {done ? <Check size={14} /> : two(topic.order)}
                          </span>
                          <div className="hb-topic-text">
                            <h3>{renderInline(topic.title)}</h3>
                            <p>{renderInline(topic.summary)}</p>
                          </div>
                          <div className="hb-topic-badges">
                            {topic.difficulty && (
                              <span className="hb-mini-badge">{topic.difficulty}</span>
                            )}
                            <span className="hb-mini-badge mode">
                              {topic.sandbox.mode === 'web'
                                ? 'HTML/CSS/JS'
                                : topic.sandbox.mode === 'js'
                                  ? 'JS'
                                  : topic.sandbox.mode === 'mongo'
                                    ? 'MongoDB'
                                    : 'Node/Express'}
                            </span>
                            {exCount > 0 && (
                              <span className="hb-mini-badge">{exCount} live</span>
                            )}
                            <ChevronRight size={16} />
                          </div>
                        </Link>
                      )
                    })}
                  </div>

                  {part.chapterSummary.length > 0 && (
                    <div className="hb-chapter-revision">
                      <h4>Chapter {part.order} Revision Summary</h4>
                      <ul>
                        {part.chapterSummary.map((line, i) => (
                          <li key={i}>{renderInline(line)}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </details>
            )
          })}
        </div>

        {q &&
          !handbookChapters.some((c) => filterMatch(c.slug, c.title, c.summary, c.order)) && (
            <p className="empty panel" style={{ marginBottom: 48 }}>
              No topics matched &ldquo;{query}&rdquo;. Try another keyword.
            </p>
          )}
      </div>
    </main>
  )
}

/** 3. /handbook/:trackSlug/:topicSlug — Distraction-Free Topic Reader */
export function HandbookTopicView() {
  const { trackSlug = DEFAULT_HANDBOOK_TRACK, topicSlug } = useParams()
  const track = findTrack(trackSlug)
  const topic = findChapter(topicSlug)
  const {
    isCompleted,
    isBookmarked,
    toggleCompleted,
    toggleBookmark,
    markVisited,
    getQuizAnswers,
    answerQuiz,
    resetQuiz,
  } = useHandbookProgress()
  const [scrollPct, setScrollPct] = useState(0)
  const [focusMode, setFocusMode] = useState(false)
  const [sidebarQuery, setSidebarQuery] = useState('')
  const [activeSec, setActiveSec] = useState('hb-overview')

  useEffect(() => {
    if (topic && track) markVisited(topic.slug, track.slug)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic?.slug, track?.slug])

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
  }, [topic?.slug])

  // Scrollspy fallback for browsers without native scroll-target-group
  useEffect(() => {
    if (typeof window === 'undefined' || !topic) return
    if (CSS.supports && CSS.supports('scroll-target-group: auto')) return
    const headings = Array.from(document.querySelectorAll<HTMLElement>('.lesson-article [id^="hb-"]'))
    if (!headings.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting)
        if (hit) setActiveSec(hit.target.id)
      },
      { rootMargin: '-20% 0px -65% 0px', threshold: 0 },
    )
    headings.forEach((h) => observer.observe(h))
    return () => observer.disconnect()
  }, [topic])

  const headings = useMemo(
    () =>
      topic
        ? topic.blocks
            .map((b, i) => (b.type === 'h3' ? { id: `hb-sec-${i}`, text: b.text } : null))
            .filter((x): x is { id: string; text: string } => x !== null)
        : [],
    [topic],
  )

  if (!track || track.status !== 'live' || !topic) {
    return (
      <main className="wrap inner">
        <h1>Topic not found</h1>
        <p className="lead">Choose a handbook track and topic to continue reading.</p>
        <Link className="btn primary" to="/handbook">
          <ArrowLeft size={16} /> Back to Handbook Tracks
        </Link>
      </main>
    )
  }

  const part = findPart(topic.part)!
  const idx = handbookChapters.findIndex((c) => c.slug === topic.slug)
  const prev = idx > 0 ? handbookChapters[idx - 1] : undefined
  const next = idx < handbookChapters.length - 1 ? handbookChapters[idx + 1] : undefined
  const done = isCompleted(topic.slug)
  const saved = isBookmarked(topic.slug)
  const quizAnswers = getQuizAnswers(topic.slug)
  const sq = sidebarQuery.trim().toLowerCase()

  const sandboxSpec =
    topic.sandbox.mode === 'web'
      ? {
          mode: 'web' as const,
          html: topic.sandbox.html,
          css: topic.sandbox.css,
          js: topic.sandbox.js,
          defaultTab: topic.sandbox.defaultTab,
        }
      : topic.sandbox.mode === 'js'
        ? { mode: 'js' as const, js: topic.sandbox.js }
        : topic.sandbox.mode === 'mongo'
          ? { mode: 'mongo' as const, code: topic.sandbox.code }
          : {
              mode: 'node' as const,
              code: topic.sandbox.code,
              entry: topic.sandbox.entry,
              files: topic.sandbox.files,
              defaultMethod: topic.sandbox.defaultMethod,
              defaultPath: topic.sandbox.defaultPath,
              defaultBody: topic.sandbox.defaultBody,
              isServer: topic.sandbox.isServer,
            }

  const renderSidebarNav = () => (
    <div className="hb-sidebar-inner">
      <div className="hb-sidebar-head">
        <Link to={trackUrl(track.slug)} className="hb-sidebar-track">
          <ArrowLeft size={14} /> {track.shortTitle}
        </Link>
        <label className="hb-sidebar-search">
          <Search size={13} />
          <input
            type="search"
            value={sidebarQuery}
            onChange={(e) => setSidebarQuery(e.target.value)}
            placeholder="Filter topics…"
            aria-label="Filter sidebar topics"
          />
        </label>
      </div>
      <div className="hb-sidebar-chapters">
        {handbookParts.map((p) => {
          const list = chaptersByPart(p.id).filter(
            (c) => !sq || `${c.order} ${c.title}`.toLowerCase().includes(sq),
          )
          if (sq && !list.length) return null
          return (
            <details key={p.id} className="hb-sb-group" open={!!sq || p.id === topic.part}>
              <summary>
                <span>
                  {p.order}. {p.shortTitle}
                </span>
                <ChevronDown size={14} />
              </summary>
              <ul>
                {list.map((c) => {
                  const isCurrent = c.slug === topic.slug
                  const isDone = isCompleted(c.slug)
                  return (
                    <li key={c.slug}>
                      <Link
                        to={topicUrl(c.slug, track.slug)}
                        className={`hb-sb-link ${isCurrent ? 'active' : ''}`}
                        aria-current={isCurrent ? 'page' : undefined}
                      >
                        <span className={`hb-sb-dot ${isDone ? 'done' : ''}`} aria-hidden="true">
                          {isDone ? <Check size={10} /> : two(c.order)}
                        </span>
                        <span className="hb-sb-title">{c.title.replace(/`/g, '')}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </details>
          )
        })}
      </div>
    </div>
  )

  return (
    <div className="lesson-shell">
      <div className="day-bar">
        <Link className="back-link" to={trackUrl(track.slug)}>
          <ArrowLeft size={16} />
          <span>{track.shortTitle}</span>
        </Link>
        <span className="bar-sep" aria-hidden="true" />
        <span className="bar-day">
          Ch. {part.order} · Topic {two(topic.order)} / {handbookChapters.length}
        </span>
        {done && (
          <span className="solved">
            <CircleCheck size={14} />
            Completed
          </span>
        )}
        <div className="bar-spacer" />
        <ReadingScaleControl compact />
        <button
          type="button"
          className="flag-btn"
          aria-pressed={focusMode}
          aria-label={focusMode ? 'Show sidebar navigation' : 'Enter focus reading mode'}
          onClick={() => setFocusMode((f) => !f)}
          title={focusMode ? 'Show sidebar' : 'Focus mode'}
        >
          {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          <span>{focusMode ? 'Show nav' : 'Focus'}</span>
        </button>
        <button
          type="button"
          className="flag-btn"
          aria-pressed={saved}
          aria-label={saved ? 'Remove bookmark' : 'Bookmark topic'}
          onClick={() => toggleBookmark(topic.slug)}
        >
          <Bookmark size={16} fill={saved ? 'currentColor' : 'none'} />
          <span>{saved ? 'Bookmarked' : 'Bookmark'}</span>
        </button>
        {prev && (
          <Link
            className="icon-btn"
            to={topicUrl(prev.slug, track.slug)}
            aria-label="Previous topic"
          >
            <ChevronLeft />
          </Link>
        )}
        {next && (
          <Link className="icon-btn" to={topicUrl(next.slug, track.slug)} aria-label="Next topic">
            <ChevronRight />
          </Link>
        )}
        <div className="reading-track" aria-hidden="true">
          <div className="reading-fill" style={{ width: `${scrollPct}%` }} />
        </div>
      </div>

      <div className={`hb-reader-layout ${focusMode ? 'focus-mode' : ''}`}>
        {!focusMode && (
          <aside className="hb-sidebar" aria-label="Track chapters and topics">
            {renderSidebarNav()}
          </aside>
        )}

        <main className="lesson-article hb-topic-main">
          <details className="toc-mobile">
            <summary>
              <span className="row" style={{ gap: 8 }}>
                <ListTree size={16} />
                Browse chapters &amp; topics
              </span>
              <ChevronDown size={16} />
            </summary>
            {renderSidebarNav()}
          </details>

          <Breadcrumbs
            items={[
              { label: 'Handbook', to: '/handbook' },
              { label: track.title, to: trackUrl(track.slug) },
              { label: part.title, to: trackUrl(track.slug) },
              { label: topic.title.replace(/`/g, ''), to: topicUrl(topic.slug, track.slug) },
            ]}
          />

          <header className="lesson-hero" id="hb-overview" tabIndex={-1} style={{ marginTop: 14 }}>
            <div className="lesson-meta-row">
              <span className="eyebrow">
                Chapter {part.order}: {part.title} · Topic {two(topic.order)}
              </span>
              <div className="hb-meta-pills">
                {topic.difficulty && <span className="hb-mini-badge">{topic.difficulty}</span>}
                {topic.readMinutes && (
                  <span className="hb-mini-badge">~{topic.readMinutes} min read</span>
                )}
              </div>
            </div>
            <h1>{renderInline(topic.title)}</h1>
            <p className="lesson-overview">{renderInline(topic.summary)}</p>
            {topic.relatedDays.length > 0 && (
              <div className="hb-related-days">
                <span>Pairs with 90-day track:</span>
                {topic.relatedDays.map((d) => (
                  <Link key={d} to={route('full-stack-web-dev', d)} className="hb-day-pill">
                    Day {two(d)}
                  </Link>
                ))}
              </div>
            )}
            <div className="flow-strip" style={{ marginTop: 18 }}>
              <span className="hb-credit">Techgrep Independent Curriculum</span>
              <a className="text-link" href="#try-live">
                Jump to Interactive Sandbox <ArrowRight size={14} />
              </a>
            </div>
          </header>

          {topic.objectives && topic.objectives.length > 0 && (
            <section className="hb-objectives" id="hb-objectives" tabIndex={-1}>
              <div className="hb-section-eyebrow">
                <Target size={15} />
                Learning objectives
              </div>
              <ul>
                {topic.objectives.map((obj, i) => (
                  <li key={i}>{renderInline(obj)}</li>
                ))}
              </ul>
            </section>
          )}

          <article className="hb-block-wrap">
            {topic.blocks.map((block, i) => (
              <RenderBlock key={i} block={block} topicSlug={topic.slug} index={i} />
            ))}
          </article>

          {topic.mistakes && topic.mistakes.length > 0 && (
            <section className="hb-rich-section" id="hb-mistakes" tabIndex={-1}>
              <h2 className="hb-rich-heading">
                <XCircle size={18} /> Common mistakes to avoid
              </h2>
              <div className="hb-mistakes-grid">
                {topic.mistakes.map((m, i) => (
                  <div key={i} className="hb-mistake-card">
                    <div className="hb-mistake-pair">
                      <div className="hb-m-box wrong">
                        <span className="hb-m-label">Avoid</span>
                        <pre>
                          <code>{m.wrong}</code>
                        </pre>
                      </div>
                      <div className="hb-m-box right">
                        <span className="hb-m-label">Prefer</span>
                        <pre>
                          <code>{m.right}</code>
                        </pre>
                      </div>
                    </div>
                    <p className="hb-m-why">{renderInline(m.why)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {topic.bestPractices && topic.bestPractices.length > 0 && (
            <section className="hb-rich-section" id="hb-best-practices" tabIndex={-1}>
              <h2 className="hb-rich-heading">
                <Check size={18} /> Best practices
              </h2>
              <ul className="hb-bp-list">
                {topic.bestPractices.map((bp, i) => (
                  <li key={i}>{renderInline(bp)}</li>
                ))}
              </ul>
            </section>
          )}

          {topic.practice && topic.practice.length > 0 && (
            <section className="hb-rich-section" id="hb-practice" tabIndex={-1}>
              <h2 className="hb-rich-heading">
                <Code2 size={18} /> Practice exercises
              </h2>
              <div className="hb-practice-stack">
                {topic.practice.map((ex, i) => (
                  <div key={i} className="hb-practice-card">
                    <h3>{ex.title}</h3>
                    <p>{renderInline(ex.prompt)}</p>
                    {ex.hint && (
                      <details className="hb-disclosure">
                        <summary>Show hint</summary>
                        <p>{renderInline(ex.hint)}</p>
                      </details>
                    )}
                    {ex.solution && (
                      <details className="hb-disclosure">
                        <summary>Reveal reference solution</summary>
                        <pre>
                          <code>{highlight(ex.solution, ex.language || 'js')}</code>
                        </pre>
                      </details>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {topic.quiz && topic.quiz.length > 0 && (
            <section className="hb-rich-section" id="hb-quiz" tabIndex={-1}>
              <div className="hb-quiz-head">
                <h2 className="hb-rich-heading">
                  <HelpCircle size={18} /> Quick self-check
                </h2>
                {Object.keys(quizAnswers).length > 0 && (
                  <button type="button" className="btn" onClick={() => resetQuiz(topic.slug)}>
                    <RotateCcw size={13} /> Reset quiz
                  </button>
                )}
              </div>
              <div className="hb-quiz-stack">
                {topic.quiz.map((q, qi) => {
                  const chosen = quizAnswers[qi]
                  const answered = chosen !== undefined
                  return (
                    <div key={qi} className="quiz-card">
                      <p className="quiz-q">{renderInline(q.question)}</p>
                      <div className="quiz-options">
                        {q.options.map((opt, oi) => {
                          const isCorrect = oi === q.correct
                          const cls =
                            answered && isCorrect
                              ? 'quiz-option correct'
                              : answered && oi === chosen
                                ? 'quiz-option wrong'
                                : 'quiz-option'
                          return (
                            <button
                              key={oi}
                              type="button"
                              className={cls}
                              aria-pressed={chosen === oi}
                              disabled={answered}
                              onClick={() => answerQuiz(topic.slug, qi, oi)}
                            >
                              {renderInline(opt)}
                            </button>
                          )
                        })}
                      </div>
                      {answered && (
                        <p className="quiz-explanation">
                          <strong>{chosen === q.correct ? 'Correct: ' : 'Explanation: '}</strong>
                          {renderInline(q.explanation)}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          )}

          {topic.revisionNotes && topic.revisionNotes.length > 0 && (
            <section className="hb-revision-box" id="hb-revision" tabIndex={-1}>
              <div className="hb-section-eyebrow">
                <BookOpen size={15} />
                Revision notes &amp; summary
              </div>
              <ul>
                {topic.revisionNotes.map((n, i) => (
                  <li key={i}>{renderInline(n)}</li>
                ))}
              </ul>
            </section>
          )}

          <div className="part-header" id="try-live" tabIndex={-1} style={{ marginTop: 42 }}>
            <span className="part-badge">Interactive Sandbox</span>
            <p>Edit the code below and execute it live inside your browser to see updated output</p>
          </div>

          <CodePlayground
            key={topic.slug}
            spec={sandboxSpec}
            title={topic.sandbox.title}
            description={topic.sandbox.description}
            presetId={topic.slug}
            persistKey={`${topic.slug}:sandbox`}
          />

          <section className="complete-card" style={{ marginTop: 28 }}>
            <div className="complete-top">
              <div>
                <h2>
                  {done ? `Topic ${two(topic.order)} complete` : `Finish Topic ${two(topic.order)}`}
                </h2>
                <p className="complete-status">
                  Chapter {part.order}: {part.title}
                </p>
              </div>
              <button
                type="button"
                className={`btn big ${done ? '' : 'primary'}`}
                onClick={() => toggleCompleted(topic.slug)}
              >
                {done ? (
                  <>
                    <CircleCheck size={18} /> Completed · Undo
                  </>
                ) : (
                  <>
                    <Check size={18} /> Mark topic complete
                  </>
                )}
              </button>
            </div>
            <div className="complete-nav">
              {prev ? (
                <Link to={topicUrl(prev.slug, track.slug)} className="btn">
                  <ArrowLeft size={15} />
                  {prev.title.replace(/`/g, '')}
                </Link>
              ) : (
                <Link to={trackUrl(track.slug)} className="btn">
                  <ArrowLeft size={15} />
                  All Chapters
                </Link>
              )}
              {next ? (
                <Link to={topicUrl(next.slug, track.slug)} className="btn primary">
                  Next: {next.title.replace(/`/g, '')}
                  <ArrowRight size={15} />
                </Link>
              ) : (
                <Link to={trackUrl(track.slug)} className="btn primary">
                  Back to Track Overview
                  <ArrowRight size={15} />
                </Link>
              )}
            </div>
          </section>
        </main>

        {!focusMode && (
          <aside className="hb-outline" aria-label="On this page">
            <div className="hb-outline-card">
              <div className="toc-label">On this page</div>
              <nav className="toc-links hb-scrollspy">
                <a
                  href="#hb-overview"
                  className={activeSec === 'hb-overview' ? 'target-current' : undefined}
                >
                  Overview
                </a>
                {topic.objectives?.length ? (
                  <a
                    href="#hb-objectives"
                    className={activeSec === 'hb-objectives' ? 'target-current' : undefined}
                  >
                    Learning objectives
                  </a>
                ) : null}
                {headings.map((h) => (
                  <a
                    key={h.id}
                    href={`#${h.id}`}
                    className={activeSec === h.id ? 'target-current' : undefined}
                  >
                    {h.text.replace(/`/g, '')}
                  </a>
                ))}
                {topic.mistakes?.length ? <a href="#hb-mistakes">Common mistakes</a> : null}
                {topic.practice?.length ? <a href="#hb-practice">Practice exercises</a> : null}
                {topic.quiz?.length ? <a href="#hb-quiz">Quick self-check</a> : null}
                {topic.revisionNotes?.length ? <a href="#hb-revision">Revision notes</a> : null}
                <a href="#try-live">Interactive sandbox</a>
              </nav>
            </div>
          </aside>
        )}
      </div>
    </div>
  )
}

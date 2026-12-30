import { useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Check,
  Bookmark,
  ChevronDown,
  ArrowLeft,
  Layers,
  CalendarDays,
  ScanLine,
  Clock3,
  Search,
  BookOpen,
  Code2,
} from 'lucide-react'
import { TrackRegistry, flagship, isLive, liveTracks, liveTrack } from './tracks'
import { TrackIcon, Meta, Brand } from './ui'
import { route, two, type Track } from './types'
import { isDayStarted, useProgress, type RecordDay } from './progress'
import { VisualizerRegistry, Visualizer } from './xray'
import {
  handbookParts,
  chaptersByPart,
  handbookChapters,
  topicUrl,
  trackUrl,
} from './handbook/content'
import './handbook/handbook.css'

function Start({ track = flagship }: { track?: Track }) {
  const { p, next, completed } = useProgress(track)
  return (
    <Link to={route(track.slug, next)} className="btn primary big">
      {completed === track.lessons?.length
        ? 'Review day ' + two(next)
        : p.last
          ? 'Resume day ' + two(next)
          : 'Start learning'}
      <ArrowRight />
    </Link>
  )
}

function Catalog() {
  const { hash } = useLocation()
  return (
    <div className="tracks-grid">
      {TrackRegistry.map((t) => {
        const content = (
          <>
            <div className="card-top">
              <TrackIcon id={t.icon} />
              {isLive(t) ? <span className="live">Live</span> : <span className="planned">Planned</span>}
            </div>
            <div className="card-body">
              <h3>{t.name}</h3>
              <p>{t.topics}</p>
            </div>
            {isLive(t) ? (
              <div className="card-foot">
                <CalendarDays />
                {t.lessons.length} {t.lessons.length === 1 ? 'day' : 'days'}
                <span>·</span>
                {t.phases.length} {t.phases.length === 1 ? 'phase' : 'phases'}
                <ArrowUpRight />
              </div>
            ) : (
              <div className="card-foot">
                <Clock3 />
                Coming soon
              </div>
            )}
          </>
        )
        return isLive(t) ? (
          <Link key={t.slug} to={route(t.slug)} className="track-card available">
            {content}
          </Link>
        ) : (
          <article
            className="track-card"
            tabIndex={-1}
            id={t.slug}
            data-selected={hash === '#' + t.slug}
            key={t.slug}
          >
            {content}
          </article>
        )
      })}
    </div>
  )
}

export function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="blue-line"></span>Interactive Handbook + 90-Day Track
            </div>
            <h1>
              Full-Stack Web
              <br />
              Development
            </h1>
            <p>
              Master HTML5, CSS3, JavaScript, Node.js, Express, and MongoDB through Techgrep&apos;s{' '}
              <strong>Full-Stack Web Development Handbook</strong> ({handbookParts.length} chapters,{' '}
              {handbookChapters.length} guided topics) with a built-in live code editor — paired with
              90 structured daily tutorials.
            </p>
            <Meta track={flagship} />
            <div className="row hero-actions">
              <Link to="/handbook" className="btn primary big">
                <BookOpen />
                Open Handbook
              </Link>
              <Link to="/playground" className="btn big">
                <Code2 />
                Live Playground
              </Link>
              <Start />
            </div>
          </div>
          <div className="art">
            <img
              src="/stack.svg"
              alt="A stack of web layers surrounded by HTML, React, JavaScript and Node.js"
              width="600"
              height="436"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>
      <section className="wrap home-hb">
        <div className="section-head">
          <h2>Full-Stack Web Development Handbook</h2>
          <Link className="text-link" to={trackUrl()}>
            Explore all {handbookParts.length} chapters <ArrowRight />
          </Link>
        </div>
        <div className="home-hb-grid">
          {handbookParts.map((part) => {
            const first = chaptersByPart(part.id)[0]
            return (
              <Link key={part.id} to={topicUrl(first.slug)} className="home-hb-card">
                <span className="hb-part-pages">Chapter {part.order}</span>
                <h3>{part.title}</h3>
                <p>{part.description}</p>
                <span className="text-link" style={{ fontSize: 13 }}>
                  {chaptersByPart(part.id).length} topics · Run live <ArrowRight size={14} />
                </span>
              </Link>
            )
          })}
        </div>
      </section>
      <section className="wrap explore">
        <div className="section-head">
          <h2>Explore tracks</h2>
          <Link className="text-link" to="/tracks">
            View all tracks <ArrowRight />
          </Link>
        </div>
        <Catalog />
      </section>
      <section className="wrap progress-home">
        <div className="section-head">
          <h2>Your progress</h2>
          <Link className="text-link" to="/progress">
            View progress <ArrowRight />
          </Link>
        </div>
        <Mastery track={flagship} />
      </section>
    </main>
  )
}

export function Tracks() {
  return (
    <main className="wrap inner">
      <div className="eyebrow">
        <Layers size={16} />
        Catalog
      </div>
      <h1>Learning tracks</h1>
      <p className="lead">Choose a path and learn step by step, one day at a time.</p>
      <Catalog />
      <Link to="/x-ray" className="lab-banner">
        <ScanLine />
        <div>
          <h3>Explore the X-Ray Lab</h3>
          <p>Optional interactive models for layouts, Git, the event loop, React, HTTP, and MongoDB.</p>
        </div>
        <ArrowRight />
      </Link>
    </main>
  )
}

export function Footer() {
  return (
    <footer className="wrap footer">
      <Brand />
      <span>Progress saved locally</span>
      <Link to="/progress">
        Manage progress
        <ChevronRight size={14} />
      </Link>
    </footer>
  )
}

function Mastery({ track }: { track: Track }) {
  const { p, completed, inProgress, flags, next } = useProgress(track)
  const lessons = track.lessons!
  return (
    <div className="mastery">
      <div className="mastery-head">
        <h3>90-day progress grid</h3>
        <span>
          <b>{completed}</b> / {lessons.length} {lessons.length === 1 ? 'day' : 'days'} complete
        </span>
        {inProgress > 0 && <span>{inProgress} in progress</span>}
        <span>
          <Bookmark size={14} />
          {flags} flagged
        </span>
      </div>
      <div className="cells">
        {lessons.map((d) => {
          const state = p.days[d.day] || {}
          const started = isDayStarted(state)
          const statusLabel = state.completed
            ? 'Completed'
            : started
              ? 'In progress'
              : 'Not started'
          const label =
            'Day ' +
            two(d.day) +
            ' · ' +
            d.title +
            ' · ' +
            statusLabel +
            (state.flagged ? ' · Flagged' : '')
          return (
            <Link
              className={
                'cell ' +
                (state.completed ? 'clean' : started ? 'assisted' : '') +
                (state.flagged ? ' flag' : '') +
                (d.day === next ? ' current' : '')
              }
              key={d.day}
              aria-label={label}
              title={label}
              to={route(track.slug, d.day)}
            >
              {two(d.day)}
            </Link>
          )
        })}
      </div>
      <div className="legend">
        <span>
          <i />
          Not started
        </span>
        <span>
          <i className="clean" />
          Completed
        </span>
        <span>
          <i className="assisted" />
          In progress
        </span>
        <span>
          <i className="flag" />
          Flagged for review
        </span>
      </div>
    </div>
  )
}

function DayRow({ day, track, state }: { day: number; track: Track; state: RecordDay }) {
  const lesson = track.lessons!.find((l) => l.day === day)!
  const started = isDayStarted(state)
  return (
    <Link className="day-row" to={route(track.slug, day)}>
      <span className={'day-num ' + (started ? 'started' : '')}>
        {state.completed ? <Check size={15} /> : two(day)}
      </span>
      <div className="day-info">
        <span className="day-title">{lesson.title}</span>
        <span className="day-topics">{lesson.topics.slice(0, 3).join(' · ')}</span>
      </div>
      {state.flagged && <Bookmark className="marked" size={16} />}
      <small>
        {lesson.project
          ? lesson.project.pr <= 6
            ? 'Milestone ' + lesson.project.pr
            : 'Release review'
          : lesson.kind}
        {' · '}~{lesson.minutes}m
      </small>
      <ChevronRight size={16} />
    </Link>
  )
}

export function Progress() {
  const [params, change] = useSearchParams()
  const track = liveTrack(params.get('track') || '') ?? flagship
  const { p, flags, completed, inProgress, next } = useProgress(track)
  return (
    <main className="wrap inner">
      {liveTracks.length === 1 ? (
        <div className="eyebrow">{track.name}</div>
      ) : (
        <select
          aria-label="Track progress"
          value={track.slug}
          onChange={(e) => change({ track: e.target.value })}
        >
          {liveTracks.map((t) => (
            <option value={t.slug} key={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
      )}
      <div className="section-head">
        <h1>Your progress</h1>
        <Start track={track} />
      </div>
      <p className="lead">
        {completed} {completed === 1 ? 'day' : 'days'} complete · {inProgress} in progress · {flags}{' '}
        flagged for review ·{' '}
        {completed === track.lessons.length ? 'Track complete' : 'Day ' + two(next) + ' up next'}
      </p>
      <Mastery track={track} />
      <h2 className="space-head">Flagged for review</h2>
      <div className="panel">
        {flags ? (
          track.lessons
            .filter((l) => p.days[l.day]?.flagged)
            .map((l) => <DayRow key={l.day} day={l.day} track={track} state={p.days[l.day]} />)
        ) : (
          <p className="empty">
            <Bookmark size={18} />
            Use the bookmark in any daily tutorial to save it here.
          </p>
        )}
      </div>
      <p className="caption">Open your avatar in the header to export or restore a JSON backup.</p>
    </main>
  )
}

export function Roadmap({ track }: { track: Track }) {
  const { p, next } = useProgress(track)
  const [filter, setFilter] = useState('')
  const q = filter.trim().toLowerCase()
  const matches = (l: NonNullable<Track['lessons']>[number]) =>
    !q ||
    (
      'day ' +
      l.day +
      ' ' +
      two(l.day) +
      ' ' +
      l.title +
      ' ' +
      l.topics.join(' ') +
      ' ' +
      l.overview +
      ' ' +
      (l.project?.name || '')
    )
      .toLowerCase()
      .includes(q)

  return (
    <main className="wrap inner roadmap">
      <Link className="crumb" to="/tracks">
        <ArrowLeft />
        All tracks
      </Link>
      <div className="section-head">
        <h1>{track.name}</h1>
        <Start track={track} />
      </div>
      <Meta track={track} />
      <Mastery track={track} />
      <div className="roadmap-head">
        <h2>Course roadmap</h2>
        <label className="roadmap-filter">
          <Search size={15} />
          <input
            type="search"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter lessons or topics…"
            aria-label="Filter lessons or topics"
          />
        </label>
      </div>
      {track.phases?.map((phase, i) => {
        const allDays = track.lessons!.filter((l) => l.day >= phase.start && l.day <= phase.end)
        const days = allDays.filter(matches)
        if (q && !days.length) return null
        return (
          <details
            className="phase"
            key={phase.name}
            open={!!q || (phase.start <= next && next <= phase.end)}
          >
            <summary>
              <span className="phase-index">{two(i + 1)}</span>
              <div>
                <h3>{phase.name}</h3>
                <p>{phase.topics}</p>
              </div>
              <span>
                Days {phase.start}–{phase.end}
              </span>
              <small>
                {allDays.filter((l) => p.days[l.day]?.completed).length} / {allDays.length}
              </small>
              <ChevronDown size={18} />
            </summary>
            {days.map((l) =>
              l.project?.pr === 1 ? (
                <div key={l.day}>
                  <div className="pr-head">
                    <b>{l.project.name}</b>
                    <span>6 milestones · Release review</span>
                  </div>
                  <DayRow day={l.day} track={track} state={p.days[l.day] || {}} />
                </div>
              ) : (
                <DayRow key={l.day} day={l.day} track={track} state={p.days[l.day] || {}} />
              ),
            )}
          </details>
        )
      })}
      {q && !track.lessons!.some(matches) && (
        <p className="empty panel">No lessons matched &ldquo;{filter}&rdquo;. Try another topic or day number.</p>
      )}
    </main>
  )
}

export function XRayLab() {
  const { id } = useParams()
  if (id && !Object.hasOwn(VisualizerRegistry, id)) return <Missing />
  const v = id ? VisualizerRegistry[id] : undefined
  return (
    <main className="wrap inner xrays">
      <div className="eyebrow">
        <ScanLine size={16} />
        Optional visualizers
      </div>
      <h1>X-Ray Lab</h1>
      <p className="lead">Explore how layouts, Git, the event loop, React, HTTP, and MongoDB behave interactively.</p>
      {v && id && (
        <div className="lab-open">
          <Link className="crumb" to="/x-ray">
            <ArrowLeft />
            All visualizers
          </Link>
          <Visualizer id={id} preset={{}} onPlay={() => {}} />
        </div>
      )}
      <div className="model-grid">
        {Object.entries(VisualizerRegistry).map(([key, { name, icon: Icon, description }]) => (
          <Link to={'/x-ray/' + key} key={key} className={'panel ' + (key === id ? 'selected' : '')}>
            <Icon />
            <h3>{name}</h3>
            <p>{description}</p>
            <ArrowUpRight />
          </Link>
        ))}
      </div>
    </main>
  )
}

export function Missing() {
  return (
    <main className="wrap inner">
      <h1>Page unavailable</h1>
      <p className="lead">This track or lesson is unavailable.</p>
      <Link to="/tracks" className="btn">
        Browse tracks
      </Link>
    </main>
  )
}

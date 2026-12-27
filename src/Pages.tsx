import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Map,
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
} from 'lucide-react'
import { TrackRegistry, flagship, isLive, liveTracks, liveTrack } from './tracks'
import { TrackIcon, Meta, Brand } from './ui'
import { route, two, type Track } from './types'
import { useProgress, type RecordDay } from './progress'
import { VisualizerRegistry, Visualizer } from './xray'

function Start({ track = flagship }: { track?: Track }) {
  const { p, next, solved } = useProgress(track)
  return (
    <Link to={route(track.slug, next)} className="btn primary big">
      {solved === track.lessons?.length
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
              <span className="blue-line"></span>Featured track
            </div>
            <h1>
              Full-Stack Web
              <br />
              Development
            </h1>
            <p>
              Go from HTML fundamentals to shipping full-stack MERN apps with interactive labs and
              real-world projects.
            </p>
            <Meta track={flagship} />
            <div className="row hero-actions">
              <Start />
              <Link to={route(flagship.slug)} className="btn big">
                <Map />
                View roadmap
              </Link>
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
      <p className="lead">Choose a path and learn by building, one day at a time.</p>
      <Catalog />
      <Link to="/x-ray" className="lab-banner">
        <ScanLine />
        <div>
          <h3>Explore the X-Ray Lab</h3>
          <p>Experiment with layouts, event queues, requests and more.</p>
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
  const { p, solved, flags, next } = useProgress(track)
  const lessons = track.lessons!
  return (
    <div className="mastery">
      <div className="mastery-head">
        <h3>Mastery grid</h3>
        <span>
          <b>{solved}</b> / {lessons.length} {lessons.length === 1 ? 'day' : 'days'}
        </span>
        <span>
          <Bookmark size={14} />
          {flags} flagged
        </span>
      </div>
      <div className="cells">
        {lessons.map((d) => {
          const state = p.days[d.day] || {}
          const label =
            'Day ' +
            two(d.day) +
            ' · ' +
            d.title +
            ' · ' +
            (state.solved === 'clean'
              ? 'Solved cleanly'
              : state.solved
                ? 'Solved with hints'
                : 'Unsolved') +
            (state.flagged ? ' · Flagged' : '')
          return (
            <Link
              className={
                'cell ' +
                (state.solved || '') +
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
          Unsolved
        </span>
        <span>
          <i className="clean" />
          Solved cleanly
        </span>
        <span>
          <i className="assisted" />
          Solved with hints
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
  return (
    <Link className="day-row" to={route(track.slug, day)}>
      <span className="day-num">{state.solved ? <Check size={15} /> : two(day)}</span>
      <span>{lesson.title}</span>
      {state.flagged && <Bookmark className="marked" size={16} />}
      <small>
        {lesson.project
          ? lesson.project.pr <= 6
            ? 'PR ' + lesson.project.pr
            : 'Release review'
          : lesson.style}
      </small>
      <ChevronRight size={16} />
    </Link>
  )
}
export function Progress() {
  const [params, change] = useSearchParams()
  const track = liveTrack(params.get('track') || '') ?? flagship
  const { p, flags, solved, next } = useProgress(track)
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
        {solved} {solved === 1 ? 'day' : 'days'} complete · {flags} flagged for review ·{' '}
        {solved === track.lessons.length ? 'Track complete' : 'Day ' + two(next) + ' up next'}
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
            Use the bookmark in a lesson to save it here.
          </p>
        )}
      </div>
      <p className="caption">Open your avatar in the header to export or restore a JSON backup.</p>
    </main>
  )
}
export function Roadmap({ track }: { track: Track }) {
  const { p, next } = useProgress(track)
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
      <h2 className="space-head">Course roadmap</h2>
      {track.phases?.map((phase, i) => {
        const days = track.lessons!.filter((l) => l.day >= phase.start && l.day <= phase.end)
        return (
          <details className="phase" key={phase.name} open={phase.start <= next && next <= phase.end}>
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
                {days.filter((l) => p.days[l.day]?.solved).length} / {days.length}
              </small>
              <ChevronDown size={18} />
            </summary>
            {days.map((l) =>
              l.project?.pr === 1 ? (
                <div key={l.day}>
                  <div className="pr-head">
                    <b>{l.project.name}</b>
                    <span>6 PRs · Release review</span>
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
        Interactive models
      </div>
      <h1>X-Ray Lab</h1>
      <p className="lead">Change one thing. Watch what moves through the system.</p>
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

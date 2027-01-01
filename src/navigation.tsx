import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { Search, Menu, Download, Upload } from 'lucide-react'
import { TrackRegistry, flagship, liveTracks, isLive, liveTrack, progressPath } from './tracks'
import { Brand, Modal, ReadingScaleControl, ThemeSwitcher } from './ui'
import { route, two } from './types'
import { read, importProgress, download, validate, storageWarning } from './progress'
import { VisualizerRegistry } from './xray'
import { handbookChapters, handbookTracks, topicUrl, trackUrl } from './handbook/content'
import { signInWithGoogle, useGoogleAuth } from './auth/googleSync'
import { GoogleAccountPanel, GoogleIcon } from './auth/AccountPanel'
import type { ThemeMode } from './theme'

const links = [
  ['/', 'Home'],
  ['/handbook', 'Handbook'],
  ['/playground', 'Playground'],
  ['/tracks', 'Tracks'],
  ['/x-ray', 'X-Ray Lab'],
  ['/progress', 'Progress'],
]
export function Navigation({
  theme,
  setTheme,
}: {
  theme: ThemeMode
  setTheme: (m: ThemeMode) => void
}) {
  const [modal, open] = useState('')
  const loc = useLocation()
  const auth = useGoogleAuth()
  useEffect(() => {
    open('')
  }, [loc])
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        e.stopPropagation()
        if (!document.querySelector('dialog') || modal === 'search') open(modal ? '' : 'search')
      }
    }
    window.addEventListener('keydown', keys, true)
    return () => window.removeEventListener('keydown', keys, true)
  }, [modal])
  const close = () => open('')
  const isStudio = loc.pathname.includes('/day-') || /^\/handbook\/[^/]+\/[^/]+/.test(loc.pathname)
  const activeTrack = liveTrack(
    loc.pathname.split('/')[2] || new URLSearchParams(loc.search).get('track') || '',
  )
  const nav = links.map(([path, name]) => (
    <NavLink
      key={path}
      to={path === '/progress' && activeTrack ? progressPath(activeTrack.slug) : path}
      end={path === '/'}
    >
      {name}
    </NavLink>
  ))
  return (
    <header className={'site-head ' + (isStudio ? 'slim' : '')}>
      <div className="wrap topbar">
        <Brand />
        <nav>{nav}</nav>
        <div className="tools">
          <button
            aria-label="Search Techgrep"
            aria-keyshortcuts="Control+k Meta+k"
            className="search-btn"
            onClick={() => open('search')}
          >
            <Search size={16} />
            <span>Search</span>
            <kbd aria-hidden="true" data-key={/Mac/.test(navigator.platform) ? '⌘ K' : 'Ctrl K'} />
          </button>
          <div className="desktop-theme-slot">
            <ThemeSwitcher theme={theme} setTheme={setTheme} />
          </div>
          <span className="divider"></span>
          {auth.configured && (!auth.profile || !auth.hasToken) && (
            <button
              type="button"
              className="header-signin"
              disabled={auth.status === 'loading' || auth.status === 'syncing'}
              aria-label={auth.profile ? 'Reconnect Google account' : 'Sign in with Google'}
              onClick={async () => {
                const ok = await signInWithGoogle(!!auth.profile)
                if (!ok) open('profile')
              }}
            >
              <GoogleIcon size={14} />
              <span>
                {auth.status === 'loading' || auth.status === 'syncing'
                  ? 'Connecting…'
                  : auth.profile
                    ? 'Reconnect'
                    : 'Sign in'}
              </span>
            </button>
          )}
          <button
            className={`avatar ${auth.hasToken ? 'synced' : ''}`}
            aria-label="Local profile and backups"
            onClick={() => open('profile')}
          >
            {auth.profile?.picture ? (
              <img src={auth.profile.picture} alt="" referrerPolicy="no-referrer" />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M5 2h2v3H5zm12 0h2v3h-2zM7 5h2v2h6V5h2v2h2v2h2v2h2v7h-2v-5h-2v5H5v-5H3v5H1v-7h2V9h2V7h2zm0 6v3h3v-3zm7 0v3h3v-3zM5 18v2H2v2h5v-4zm12 0v4h5v-2h-3v-2z"
                />
              </svg>
            )}
          </button>
          <button aria-label="Navigation" className="icon-btn hamburger" onClick={() => open('nav')}>
            <Menu size={21} />
          </button>
        </div>
      </div>
      {modal === 'nav' && (
        <Modal title="Navigation" onClose={close}>
          <div className="mobile-nav">{nav}</div>
          <div className="mobile-appearance">
            <span className="mobile-appearance-label">Appearance</span>
            <ThemeSwitcher theme={theme} setTheme={setTheme} labeled />
            <div className="mobile-scale-row">
              <span>Reading text size</span>
              <ReadingScaleControl />
            </div>
          </div>
        </Modal>
      )}
      {modal === 'search' && <Palette close={close} />}
      {modal === 'profile' && (
        <Profile close={close} initial={activeTrack?.slug} theme={theme} setTheme={setTheme} />
      )}
    </header>
  )
}
function Palette({ close }: { close: () => void }) {
  const [query, setQuery] = useState(''),
    [index, select] = useState(0)
  const go = useNavigate()
  const items = [
    ...links.map(([path, label]) => ({ path, label, kind: 'Page' })),
    ...TrackRegistry.filter((t) => !isLive(t)).map((t) => ({
      label: t.name,
      path: '/tracks#' + t.slug,
      kind: 'Planned',
      extra: t.topics,
    })),
    ...liveTracks.flatMap((t) => [
      { label: t.name, path: route(t.slug), kind: 'Track' },
      ...t.lessons!.map((l) => ({
        label: 'Day ' + two(l.day) + ' · ' + l.title,
        path: route(t.slug, l.day),
        kind: l.kind,
        extra:
          'day ' +
          l.day +
          ' ' +
          l.topics.join(' ') +
          ' ' +
          l.overview +
          ' ' +
          (l.project?.name || ''),
      })),
    ]),
    ...Object.entries(VisualizerRegistry).map(([id, v]) => ({
      label: v.name,
      path: '/x-ray/' + id,
      kind: 'X-Ray',
    })),
    ...handbookTracks
      .filter((t) => t.status === 'live')
      .map((t) => ({
        label: t.title + ' Handbook',
        path: trackUrl(t.slug),
        kind: 'Handbook Track',
        extra: t.description + ' ' + t.tags.join(' '),
      })),
    ...handbookChapters.map((c) => ({
      label: 'Topic ' + two(c.order) + ' · ' + c.title.replace(/`/g, ''),
      path: topicUrl(c.slug),
      kind: 'Handbook',
      extra: c.part + ' ' + c.summary,
    })),
  ].filter((x) =>
    (x.label + ' ' + x.kind + ' ' + ('extra' in x ? x.extra : ''))
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  useEffect(() => {
    document.querySelector('.palette .chosen')?.scrollIntoView({ block: 'nearest' })
  }, [index, query])
  return (
    <Modal title="Jump to…" onClose={close}>
      <label className="palette-input">
        <Search size={18} />
        <input
          autoFocus
          placeholder="Search tracks, days and X-Rays"
          aria-label="Search tracks, days and X-Rays"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            select(0)
          }}
          onKeyDown={(e) => {
            if (!items.length) return
            if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
              e.preventDefault()
              select((index + (e.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length)
            }
            if (e.key === 'Enter') {
              go(items[index].path)
              close()
            }
          }}
        />
      </label>
      <div className="palette">
        {items.map((item, i) => (
          <Link className={i === index ? 'chosen' : ''} key={item.path} to={item.path} onClick={close}>
            <span>{item.label}</span>
            <small>{item.kind}</small>
          </Link>
        ))}
        {!items.length && <p>No matches. Try a day number or topic.</p>}
      </div>
    </Modal>
  )
}
function Profile({
  close,
  initial,
  theme,
  setTheme,
}: {
  close: () => void
  initial?: string
  theme: ThemeMode
  setTheme: (m: ThemeMode) => void
}) {
  const file = useRef<HTMLInputElement>(null)
  const [slug, setSlug] = useState(initial || flagship.slug)
  const track = liveTrack(slug)!
  const [message, setMessage] = useState('')
  const [pending, setPending] = useState<unknown>()
  return (
    <Modal title="Your workspace" onClose={close}>
      <div className="profile">
        <GoogleAccountPanel />

        <div className="workspace-section">
          <h3>Appearance</h3>
          <ThemeSwitcher theme={theme} setTheme={setTheme} labeled />
          <div className="mobile-scale-row">
            <span>Reading text size</span>
            <ReadingScaleControl />
          </div>
          <p className="workspace-note">
            Reading mode uses warm muted parchment tones and wider line spacing that many readers
            find softer than pure white. Adjust text size and mode anytime — both are saved locally.
          </p>
        </div>

        <div className="workspace-section">
          <h3>Local backup</h3>
          <p>
            Your completed days, quiz answers, task checklists, and bookmarks live in this browser.
            Export a backup to continue on another device.
          </p>
        <select
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value)
            setPending(undefined)
            setMessage('')
          }}
          aria-label="Track for backup"
        >
          {liveTracks.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.name}
            </option>
          ))}
        </select>
        <div className="row">
          <button
            className="btn"
            onClick={() =>
              download(
                'techgrep-' + slug + '.json',
                new Blob([JSON.stringify(read(track), null, 2)], { type: 'application/json' }),
              )
            }
          >
            <Download />
            Export JSON
          </button>
          <button className="btn" onClick={() => file.current?.click()}>
            <Upload />
            Import JSON
          </button>
        </div>
        <input
          hidden
          type="file"
          ref={file}
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            try {
              if (f.size > 5000000) throw Error('File exceeds 5 MB.')
              const data = validate(JSON.parse(await f.text()), track)
              setPending(data)
              setMessage('')
            } catch (err) {
              setMessage((err as Error).message)
              setPending(undefined)
            }
          }}
        />
        {pending != null && (
          <div className="confirm">
            <p>
              Importing replaces saved progress for this track. Only import a backup you trust.
            </p>
            <button
              className="btn primary"
              onClick={() => {
                importProgress(track, pending)
                setPending(undefined)
                setMessage(
                  storageWarning
                    ? 'Backup opened in memory. Export before closing this tab.'
                    : 'Backup restored.',
                )
              }}
            >
              Replace progress
            </button>
          </div>
        )}
        <p role="status">{message}</p>
        </div>
        <h3>Shortcuts</h3>
        {[['Search Techgrep', 'Ctrl / ⌘ K']].map(([a, b]) => (
          <div className="key-line" key={a}>
            {a}
            <kbd>{b}</kbd>
          </div>
        ))}
      </div>
    </Modal>
  )
}

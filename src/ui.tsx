import { useEffect, useId, useRef, type ReactNode } from 'react'
import type { Track } from './types'
import { Link } from 'react-router-dom'
import {
  X,
  CodeXml,
  BrainCircuit,
  Coffee,
  Layers,
  CalendarDays,
  Trophy,
  Sun,
  Moon,
  BookOpenText,
  Minus,
  Plus,
} from 'lucide-react'
import {
  READ_SCALE_MAX,
  READ_SCALE_MIN,
  READ_SCALE_STEP,
  useReadScale,
  type ThemeMode,
} from './theme'

export function ThemeSwitcher({
  theme,
  setTheme,
  labeled = false,
}: {
  theme: ThemeMode
  setTheme: (m: ThemeMode) => void
  labeled?: boolean
}) {
  const options: { id: ThemeMode; label: string; aria: string; Icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', aria: 'Switch to light mode', Icon: Sun },
    { id: 'dark', label: 'Dark', aria: 'Switch to dark mode', Icon: Moon },
    { id: 'reading', label: 'Reading', aria: 'Switch to reading mode', Icon: BookOpenText },
  ]
  return (
    <div
      className={`theme-switcher ${labeled ? 'labeled' : ''}`}
      role="group"
      aria-label="Color theme"
    >
      {options.map(({ id, label, aria, Icon }) => (
        <button
          key={id}
          type="button"
          className={`theme-opt ${theme === id ? 'active' : ''}`}
          aria-pressed={theme === id}
          aria-label={aria}
          title={aria}
          onClick={() => setTheme(id)}
        >
          <Icon size={15} aria-hidden="true" />
          {labeled && <span>{label}</span>}
        </button>
      ))}
    </div>
  )
}

export function ReadingScaleControl({ compact = false }: { compact?: boolean }) {
  const [scale, setScale] = useReadScale()
  const pct = Math.round(scale * 100)
  return (
    <div
      className={`read-scale-ctrl ${compact ? 'compact' : ''}`}
      role="group"
      aria-label="Reading text size"
    >
      <button
        type="button"
        className="scale-btn"
        aria-label="Decrease reading text size"
        title="Decrease reading text size"
        disabled={scale <= READ_SCALE_MIN}
        onClick={() => setScale(scale - READ_SCALE_STEP)}
      >
        <Minus size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="scale-reset"
        aria-label={`Reading text size ${pct} percent. Click to reset`}
        title="Reset reading text size to 100%"
        onClick={() => setScale(1)}
      >
        {pct}%
      </button>
      <button
        type="button"
        className="scale-btn"
        aria-label="Increase reading text size"
        title="Increase reading text size"
        disabled={scale >= READ_SCALE_MAX}
        onClick={() => setScale(scale + READ_SCALE_STEP)}
      >
        <Plus size={13} aria-hidden="true" />
      </button>
    </div>
  )
}

export function LogoMark({ size = 34 }: { size?: number }) {
  const gradId = useId().replace(/:/g, '')
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--logo-top, #2563eb)" />
          <stop offset="1" stopColor="var(--logo-bottom, #1e3a8a)" />
        </linearGradient>
      </defs>
      <rect
        x="0.75"
        y="0.75"
        width="34.5"
        height="34.5"
        rx="9"
        fill={`url(#${gradId})`}
        stroke="var(--logo-rim, #60a5fa)"
        strokeOpacity="0.42"
        strokeWidth="1.5"
      />
      <path
        d="M9.5 11.75L16 18L9.5 24.25"
        stroke="#ffffff"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 14.25H26.5"
        stroke="var(--logo-match, #93c5fd)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M19.5 21.75H26.5" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Techgrep home">
      <LogoMark size={32} />
      <span className="brand-word">
        Tech<span className="brand-accent">grep</span>
      </span>
    </Link>
  )
}

export function Modal({
  children,
  onClose,
  title,
  wide = false,
}: {
  children: ReactNode
  onClose: () => void
  title: string
  wide?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    return () => d.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={wide ? 'wide' : ''}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <section>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}

export function TrackIcon({ id }: { id: string }) {
  return (
    <span className={'track-icon ' + id}>
      {id === 'web' ? (
        <CodeXml />
      ) : id === 'ai' ? (
        <BrainCircuit />
      ) : id === 'java' ? (
        <Coffee />
      ) : (
        <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden>
          <path d="M16 1c-7 0-7 3-7 3v5h7v1H5c-5 0-5 11 0 11h3v-4c0-3 2-4 4-4h7c2 0 3-1 3-3V5c0-2-2-4-6-4Zm-4 3a1.3 1.3 0 1 1 0 2.6A1.3 1.3 0 0 1 12 4Z" />
          <path
            transform="rotate(180 16 16)"
            d="M16 1c-7 0-7 3-7 3v5h7v1H5c-5 0-5 11 0 11h3v-4c0-3 2-4 4-4h7c2 0 3-1 3-3V5c0-2-2-4-6-4Zm-4 3a1.3 1.3 0 1 1 0 2.6A1.3 1.3 0 0 1 12 4Z"
          />
        </svg>
      )}
    </span>
  )
}

export function Meta({ track }: { track: Track }) {
  const days = track.lessons?.length ?? 0
  const phases = track.phases?.length ?? 0
  const capstones = new Set(track.lessons?.flatMap((l) => (l.project ? [l.project.slug] : []))).size
  const count = (n: number, label: string) => n + ' ' + label + (n === 1 ? '' : 's')
  return (
    <div className="meta">
      <span>
        <CalendarDays />
        {count(days, 'day')}
      </span>
      <i />
      <span>
        <Layers />
        {count(phases, 'phase')}
      </span>
      {capstones > 0 && (
        <>
          <i />
          <span>
            <Trophy />
            {count(capstones, 'capstone')}
          </span>
        </>
      )}
    </div>
  )
}

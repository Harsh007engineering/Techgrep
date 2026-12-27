import { useEffect, useRef, type ReactNode } from 'react'
import type { Track } from './types'
import { Link } from 'react-router-dom'
import { X, CodeXml, BrainCircuit, Coffee, Layers, CalendarDays, Trophy } from 'lucide-react'
export function Brand() {
  return (
    <Link className="brand" to="/">
      <img width="34" height="34" src="/mark.svg" alt="" />
      Techgrep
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

import { useRef, useState, type ReactNode } from 'react'
import { GripVertical } from 'lucide-react'
export function Split({
  id,
  initial,
  min = 26,
  max = 72,
  children,
}: {
  id: string
  initial: number
  min?: number
  max?: number
  children: [ReactNode, ReactNode]
}) {
  const limit = (n: number) => Math.max(min, Math.min(max, n))
  const [width, setWidth] = useState(() => {
    try {
      return limit(Number(localStorage.getItem('techgrep:split:' + id)) || initial)
    } catch {
      return initial
    }
  })
  const ref = useRef<HTMLDivElement>(null)
  const resize = (w: number) => {
    const next = limit(w)
    setWidth(next)
    try {
      localStorage.setItem('techgrep:split:' + id, String(next))
    } catch {}
  }
  return (
    <div
      className={'split ' + id}
      ref={ref}
      style={{
        gridTemplateColumns: `minmax(var(--left-min,0px),${width}fr) 9px minmax(var(--right-min,0px),${100 - width}fr)`,
      }}
    >
      {children[0]}
      <div
        className="handle"
        tabIndex={0}
        role="separator"
        aria-label={'Resize ' + id}
        aria-orientation="vertical"
        aria-valuenow={Math.round(width)}
        aria-valuemin={min}
        aria-valuemax={max}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          ref.current!.classList.add('resizing')
        }}
        onLostPointerCapture={() => ref.current?.classList.remove('resizing')}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
          const box = ref.current!.getBoundingClientRect()
          resize((100 * (e.clientX - box.left)) / box.width)
        }}
        onDoubleClick={() => resize(initial)}
        onKeyDown={(e) => {
          if (e.key === 'Home' || e.key === 'End') {
            e.preventDefault()
            resize(e.key === 'Home' ? min : max)
          }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            resize(width + (e.key === 'ArrowLeft' ? -2 : 2))
          }
        }}
      >
        <GripVertical size={14} />
      </div>
      {children[1]}
    </div>
  )
}

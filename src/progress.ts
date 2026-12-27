import { useSyncExternalStore } from 'react'
import type { Track } from './types'

export type RecordDay = {
  code?: string
  commands?: string
  flagged?: boolean
  prediction?: number
  hint?: number
  played?: boolean
  solved?: 'clean' | 'assisted'
  solvedAt?: string
}
type Progress = { version: 1; track: string; last?: number; days: Record<number, RecordDay> }
const stores = new Map<string, Progress>()
const listeners = new Set<() => void>()
function refresh() {
  for (const fn of listeners) fn()
}
function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}
const key = (slug: string) => 'techgrep:v1:' + slug
export function validate(data: unknown, track: Track): Progress {
  const invalid = () => {
    throw new Error('Select a Techgrep v1 export for ' + track.name + '.')
  }
  if (!data || typeof data !== 'object') return invalid()
  const { version, track: slug, days, last } = data as Progress
  if (version !== 1 || slug !== track.slug || !days || typeof days !== 'object' || Array.isArray(days))
    return invalid()
  const validDay = (n: number) => Number.isInteger(n) && !!track.lessons?.some((l) => l.day === n)
  if (last !== undefined && !validDay(last)) return invalid()
  const safe: Progress = { version, track: slug, last, days: {} }
  for (const [id, r] of Object.entries(days)) {
    if (String(+id) !== id || !validDay(+id) || !r || typeof r !== 'object' || Array.isArray(r))
      return invalid()
    for (const value of [r.flagged, r.played])
      if (value !== undefined && typeof value !== 'boolean') return invalid()
    if (r.prediction !== undefined && r.played !== true) return invalid()
    for (const value of [r.code, r.commands])
      if (value !== undefined && (typeof value !== 'string' || value.length > 200000)) return invalid()
    if (
      (r.prediction !== undefined && ![0, 1].includes(r.prediction)) ||
      (r.hint !== undefined && ![0, 1, 2, 3].includes(r.hint)) ||
      (r.solved !== undefined && !['clean', 'assisted'].includes(r.solved))
    )
      return invalid()
    safe.days[+id] = {
      code: r.code,
      commands: r.commands,
      flagged: r.flagged === true,
      played: r.played === true,
      prediction: r.prediction,
      hint: r.hint,
      solved: r.solved,
      solvedAt: typeof r.solvedAt === 'string' ? r.solvedAt : undefined,
    }
  }
  return safe
}
export function read(track: Track): Progress {
  if (!stores.has(track.slug)) {
    let value: Progress = { version: 1, track: track.slug, days: {} }
    try {
      const raw = localStorage.getItem(key(track.slug))
      if (raw) value = validate(JSON.parse(raw), track)
    } catch {
      storageWarning = true
    }
    stores.set(track.slug, value)
  }
  return stores.get(track.slug)!
}
export let storageWarning = false
function save(p: Progress) {
  stores.set(p.track, p)
  try {
    localStorage.setItem(key(p.track), JSON.stringify(p))
    storageWarning = false
  } catch {
    storageWarning = true
  }
  refresh()
}
export function update(track: Track, day: number, patch: Partial<RecordDay>) {
  const p = read(track)
  save({ ...p, last: day, days: { ...p.days, [day]: { ...p.days[day], ...patch } } })
}
export function importProgress(track: Track, data: unknown) {
  save(validate(data, track))
}
export function useProgress(track: Track) {
  const p = useSyncExternalStore(subscribe, () => read(track))
  const records = Object.values(p.days)
  const solved = records.filter((x) => x.solved).length
  const flags = records.filter((x) => x.flagged).length
  const last = p.last || 1
  const next = p.days[last]?.solved
    ? (track.lessons?.find((d) => d.day > last && !p.days[d.day]?.solved)?.day ??
      track.lessons?.find((d) => !p.days[d.day]?.solved)?.day ??
      last)
    : last
  return { p, solved, flags, next }
}
addEventListener('storage', (e) => {
  for (const slug of stores.keys()) if (!e.key || key(slug) === e.key) stores.delete(slug)
  refresh()
})
export function download(name: string, data: Blob) {
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

import { useSyncExternalStore } from 'react'
import type { Track } from './types'

export type RecordDay = {
  completed?: boolean
  completedAt?: string
  flagged?: boolean
  opened?: boolean
  answers?: Record<number, number>
  tasks?: Record<string, boolean>
}

export type Progress = {
  version: 2
  track: string
  last?: number
  days: Record<number, RecordDay>
}

type LegacyRecordDay = {
  flagged?: boolean
  solved?: 'clean' | 'assisted'
  solvedAt?: string
}

type LegacyProgress = {
  version: 1
  track: string
  last?: number
  days: Record<number, LegacyRecordDay>
}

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

const key = (slug: string) => 'techgrep:v2:' + slug
const legacyKey = (slug: string) => 'techgrep:v1:' + slug

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

export function validate(data: unknown, track: Track): Progress {
  const invalid = () => {
    throw new Error('Select a Techgrep backup export for ' + track.name + '.')
  }
  if (!isRecord(data)) return invalid()
  const version = data.version
  const slug = data.track
  const days = data.days
  const last = data.last
  if (slug !== track.slug || !isRecord(days)) return invalid()
  const validDay = (n: number) => Number.isInteger(n) && !!track.lessons?.some((l) => l.day === n)
  if (last !== undefined && (typeof last !== 'number' || !validDay(last))) return invalid()

  // Gracefully migrate v1 exercise backups so bookmarks and completed days survive.
  if (version === 1) {
    const legacy = data as unknown as LegacyProgress
    const safe: Progress = { version: 2, track: slug, last: legacy.last, days: {} }
    for (const [id, r] of Object.entries(legacy.days)) {
      if (String(+id) !== id || !validDay(+id) || !isRecord(r)) return invalid()
      if (r.flagged !== undefined && typeof r.flagged !== 'boolean') return invalid()
      if (r.solved !== undefined && r.solved !== 'clean' && r.solved !== 'assisted') return invalid()
      safe.days[+id] = {
        flagged: r.flagged === true,
        completed: !!r.solved,
        completedAt: typeof r.solvedAt === 'string' ? r.solvedAt : undefined,
        opened: !!r.solved,
      }
    }
    return safe
  }

  if (version !== 2) return invalid()
  const safe: Progress = { version: 2, track: slug, last: last as number | undefined, days: {} }
  for (const [id, r] of Object.entries(days)) {
    const numId = +id
    if (String(numId) !== id || !validDay(numId) || !isRecord(r)) return invalid()
    const lesson = track.lessons?.find((l) => l.day === numId)
    for (const field of [r.flagged, r.completed, r.opened]) {
      if (field !== undefined && typeof field !== 'boolean') return invalid()
    }
    const answers: Record<number, number> = {}
    if (r.answers !== undefined) {
      if (!isRecord(r.answers)) return invalid()
      for (const [qIdx, optIdx] of Object.entries(r.answers)) {
        const q = +qIdx
        if (
          String(q) !== qIdx ||
          !Number.isInteger(q) ||
          q < 0 ||
          !lesson ||
          q >= lesson.questions.length ||
          typeof optIdx !== 'number' ||
          !Number.isInteger(optIdx) ||
          optIdx < 0 ||
          optIdx >= lesson.questions[q].options.length
        ) {
          return invalid()
        }
        answers[q] = optIdx
      }
    }
    const tasks: Record<string, boolean> = {}
    if (r.tasks !== undefined) {
      if (!isRecord(r.tasks)) return invalid()
      for (const [tKey, val] of Object.entries(r.tasks)) {
        if (typeof val !== 'boolean' || tKey.length > 40) return invalid()
        if (val) tasks[tKey] = true
      }
    }
    safe.days[numId] = {
      flagged: r.flagged === true,
      completed: r.completed === true,
      opened: r.opened === true || r.completed === true,
      completedAt: typeof r.completedAt === 'string' ? r.completedAt : undefined,
      answers: Object.keys(answers).length ? answers : undefined,
      tasks: Object.keys(tasks).length ? tasks : undefined,
    }
  }
  return safe
}

export let storageWarning = false

export function read(track: Track): Progress {
  if (!stores.has(track.slug)) {
    let value: Progress = { version: 2, track: track.slug, days: {} }
    try {
      const raw = localStorage.getItem(key(track.slug))
      if (raw) {
        value = validate(JSON.parse(raw), track)
      } else {
        const oldRaw = localStorage.getItem(legacyKey(track.slug))
        if (oldRaw) value = validate(JSON.parse(oldRaw), track)
      }
    } catch {
      storageWarning = true
    }
    stores.set(track.slug, value)
  }
  return stores.get(track.slug)!
}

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
  const existing = p.days[day] || {}
  save({ ...p, last: day, days: { ...p.days, [day]: { ...existing, ...patch } } })
}

export function isDayStarted(state?: RecordDay): boolean {
  if (!state || state.completed) return false
  return !!(
    state.opened ||
    (state.answers && Object.keys(state.answers).length > 0) ||
    (state.tasks && Object.values(state.tasks).some(Boolean))
  )
}

export function importProgress(track: Track, data: unknown) {
  save(validate(data, track))
}

export function useProgress(track: Track) {
  const p = useSyncExternalStore(subscribe, () => read(track))
  const records = Object.values(p.days)
  const completed = records.filter((x) => x.completed).length
  const inProgress = records.filter((x) => isDayStarted(x)).length
  const flags = records.filter((x) => x.flagged).length
  const last = p.last || 1
  const next = p.days[last]?.completed
    ? (track.lessons?.find((d) => d.day > last && !p.days[d.day]?.completed)?.day ??
      track.lessons?.find((d) => !p.days[d.day]?.completed)?.day ??
      last)
    : last
  return { p, completed, inProgress, flags, next }
}

addEventListener('storage', (e) => {
  for (const slug of stores.keys()) {
    if (!e.key || key(slug) === e.key || legacyKey(slug) === e.key) stores.delete(slug)
  }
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

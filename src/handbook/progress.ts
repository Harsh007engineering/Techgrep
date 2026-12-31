import { useSyncExternalStore } from 'react'

const KEY = 'techgrep:handbook:v1'

export type HandbookProgress = {
  completed: Record<string, boolean>
  bookmarks: Record<string, boolean>
  quizAnswers: Record<string, Record<number, number>>
  last?: string
  lastTrack?: string
}

const listeners = new Set<() => void>()
let cache: HandbookProgress | null = null

function load(): HandbookProgress {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        cache = {
          completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
          bookmarks: parsed.bookmarks && typeof parsed.bookmarks === 'object' ? parsed.bookmarks : {},
          quizAnswers:
            parsed.quizAnswers && typeof parsed.quizAnswers === 'object' ? parsed.quizAnswers : {},
          last: typeof parsed.last === 'string' ? parsed.last : undefined,
          lastTrack: typeof parsed.lastTrack === 'string' ? parsed.lastTrack : undefined,
        }
        return cache
      }
    }
  } catch {}
  cache = { completed: {}, bookmarks: {}, quizAnswers: {} }
  return cache
}

function save(next: HandbookProgress) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  listeners.forEach((fn) => fn())
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function readHandbookProgress(): HandbookProgress {
  return load()
}

export function applyHandbookProgress(next: HandbookProgress) {
  save({
    completed: next.completed && typeof next.completed === 'object' ? { ...next.completed } : {},
    bookmarks: next.bookmarks && typeof next.bookmarks === 'object' ? { ...next.bookmarks } : {},
    quizAnswers:
      next.quizAnswers && typeof next.quizAnswers === 'object' ? { ...next.quizAnswers } : {},
    last: typeof next.last === 'string' ? next.last : undefined,
    lastTrack: typeof next.lastTrack === 'string' ? next.lastTrack : undefined,
  })
}

export function useHandbookProgress() {
  const progress = useSyncExternalStore(subscribe, load, load)
  return {
    progress,
    isCompleted: (slug: string) => !!progress.completed[slug],
    isBookmarked: (slug: string) => !!progress.bookmarks[slug],
    getQuizAnswers: (slug: string) => progress.quizAnswers[slug] || {},
    completedCount: Object.values(progress.completed).filter(Boolean).length,
    bookmarkedCount: Object.values(progress.bookmarks).filter(Boolean).length,
    toggleCompleted(slug: string) {
      const cur = load()
      save({
        ...cur,
        completed: { ...cur.completed, [slug]: !cur.completed[slug] },
      })
    },
    toggleBookmark(slug: string) {
      const cur = load()
      save({
        ...cur,
        bookmarks: { ...cur.bookmarks, [slug]: !cur.bookmarks[slug] },
      })
    },
    answerQuiz(slug: string, questionIndex: number, optionIndex: number) {
      const cur = load()
      const existing = cur.quizAnswers[slug] || {}
      if (existing[questionIndex] !== undefined) return
      save({
        ...cur,
        quizAnswers: {
          ...cur.quizAnswers,
          [slug]: { ...existing, [questionIndex]: optionIndex },
        },
      })
    },
    resetQuiz(slug: string) {
      const cur = load()
      if (!cur.quizAnswers[slug]) return
      const next = { ...cur.quizAnswers }
      delete next[slug]
      save({ ...cur, quizAnswers: next })
    },
    markVisited(slug: string, trackSlug = 'full-stack-web-dev') {
      const cur = load()
      if (cur.last === slug && cur.lastTrack === trackSlug) return
      save({ ...cur, last: slug, lastTrack: trackSlug })
    },
  }
}

import { useSyncExternalStore } from 'react'

export type ThemeMode = 'light' | 'dark' | 'reading'

export const THEME_KEY = 'techgrep:theme'
export const READ_SCALE_KEY = 'techgrep:readScale'
export const READ_SCALE_MIN = 0.88
export const READ_SCALE_MAX = 1.3
export const READ_SCALE_STEP = 0.08

const themeListeners = new Set<() => void>()
const scaleListeners = new Set<() => void>()

export function normalizeTheme(value: unknown): ThemeMode {
  return value === 'dark' || value === 'reading' ? value : 'light'
}

export function readStoredTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return normalizeTheme(saved)
  } catch {}
  if (typeof document !== 'undefined') {
    return normalizeTheme(document.documentElement.dataset.theme)
  }
  return 'light'
}

export function applyTheme(mode: ThemeMode) {
  if (typeof document === 'undefined') return
  document.documentElement.dataset.theme = mode
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')
  if (meta) meta.content = mode === 'dark' ? 'dark' : 'light'
}

export function setThemeMode(mode: ThemeMode, persist = true) {
  applyTheme(mode)
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, mode)
    } catch {}
  }
  themeListeners.forEach((fn) => fn())
}

export function clampScale(value: number): number {
  return Math.round(Math.min(READ_SCALE_MAX, Math.max(READ_SCALE_MIN, value)) * 100) / 100
}

export function readStoredScale(): number {
  try {
    const raw = localStorage.getItem(READ_SCALE_KEY)
    if (raw) {
      const n = Number(raw)
      if (Number.isFinite(n)) return clampScale(n)
    }
  } catch {}
  return 1
}

export function applyReadScale(scale: number) {
  if (typeof document === 'undefined') return
  document.documentElement.style.setProperty('--read-scale', String(clampScale(scale)))
}

export function setReadScale(scale: number, persist = true) {
  const next = clampScale(scale)
  applyReadScale(next)
  if (persist) {
    try {
      localStorage.setItem(READ_SCALE_KEY, String(next))
    } catch {}
  }
  scaleListeners.forEach((fn) => fn())
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY || e.key === null) {
      applyTheme(readStoredTheme())
      themeListeners.forEach((fn) => fn())
    }
    if (e.key === READ_SCALE_KEY || e.key === null) {
      applyReadScale(readStoredScale())
      scaleListeners.forEach((fn) => fn())
    }
  })
}

export function useThemeMode(): [ThemeMode, (mode: ThemeMode) => void] {
  const mode = useSyncExternalStore(
    (cb) => {
      themeListeners.add(cb)
      return () => themeListeners.delete(cb)
    },
    readStoredTheme,
    () => 'light' as ThemeMode,
  )
  return [mode, (m) => setThemeMode(m, true)]
}

export function useReadScale(): [number, (scale: number) => void] {
  const scale = useSyncExternalStore(
    (cb) => {
      scaleListeners.add(cb)
      return () => scaleListeners.delete(cb)
    },
    readStoredScale,
    () => 1,
  )
  return [scale, (s) => setReadScale(s, true)]
}

const EDITOR_PREFS_KEY = 'techgrep:editor:prefs:v1'
const EDITOR_EDITS_KEY = 'techgrep:editor:edits:v1'

export interface EditorPrefs {
  fontSize: number
  themeOverride: 'auto' | 'light' | 'dark'
  splitPct: number
}

const DEFAULT_PREFS: EditorPrefs = {
  fontSize: 13,
  themeOverride: 'auto',
  splitPct: 50,
}

export function loadEditorPrefs(): EditorPrefs {
  try {
    const raw = localStorage.getItem(EDITOR_PREFS_KEY)
    if (raw) {
      const p = JSON.parse(raw)
      return {
        fontSize:
          typeof p.fontSize === 'number' ? Math.min(20, Math.max(11, Math.round(p.fontSize))) : 13,
        themeOverride:
          p.themeOverride === 'light' || p.themeOverride === 'dark' ? p.themeOverride : 'auto',
        splitPct: typeof p.splitPct === 'number' ? Math.min(72, Math.max(28, p.splitPct)) : 50,
      }
    }
  } catch {}
  return { ...DEFAULT_PREFS }
}

export function saveEditorPrefs(patch: Partial<EditorPrefs>) {
  try {
    const next = { ...loadEditorPrefs(), ...patch }
    localStorage.setItem(EDITOR_PREFS_KEY, JSON.stringify(next))
  } catch {}
}

type StoredEdit = {
  files: Record<string, string>
  updatedAt: number
}

function readAllEdits(): Record<string, StoredEdit> {
  try {
    const raw = localStorage.getItem(EDITOR_EDITS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') return parsed as Record<string, StoredEdit>
    }
  } catch {}
  return {}
}

export function loadSavedEdit(key?: string): Record<string, string> | null {
  if (!key) return null
  const all = readAllEdits()
  const hit = all[key]
  if (hit && hit.files && typeof hit.files === 'object') return hit.files
  return null
}

export function saveEdit(key: string | undefined, files: Record<string, string>) {
  if (!key) return
  try {
    const all = readAllEdits()
    all[key] = { files, updatedAt: Date.now() }
    // Keep at most 120 saved snippets to avoid quota growth
    const entries = Object.entries(all)
    if (entries.length > 120) {
      entries.sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
      const trimmed = Object.fromEntries(entries.slice(0, 120))
      localStorage.setItem(EDITOR_EDITS_KEY, JSON.stringify(trimmed))
      return
    }
    localStorage.setItem(EDITOR_EDITS_KEY, JSON.stringify(all))
  } catch {}
}

export function clearSavedEdit(key?: string) {
  if (!key) return
  try {
    const all = readAllEdits()
    if (all[key]) {
      delete all[key]
      localStorage.setItem(EDITOR_EDITS_KEY, JSON.stringify(all))
    }
  } catch {}
}

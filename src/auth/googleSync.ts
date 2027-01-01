import { useSyncExternalStore } from 'react'
import { flagship } from '../tracks'
import { importProgress, read as readTrackProgress, validate, type Progress } from '../progress'
import {
  applyHandbookProgress,
  readHandbookProgress,
  type HandbookProgress,
} from '../handbook/progress'
import {
  normalizeTheme,
  readStoredScale,
  readStoredTheme,
  setReadScale,
  setThemeMode,
  type ThemeMode,
} from '../theme'

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID || '').trim()
const SCOPES = 'openid email profile https://www.googleapis.com/auth/drive.appdata'
const DRIVE_FILE_NAME = 'techgrep-progress-v1.json'
const META_KEY = 'techgrep:google:meta:v1'

export interface GoogleProfile {
  sub: string
  email: string
  name: string
  picture?: string
}

export type SyncStatus =
  | 'unconfigured'
  | 'signed-out'
  | 'loading'
  | 'syncing'
  | 'synced'
  | 'token-expired'
  | 'error'

export interface AuthState {
  configured: boolean
  status: SyncStatus
  profile: GoogleProfile | null
  hasToken: boolean
  lastSyncedAt: string | null
  error: string | null
  notice: string | null
}

interface StoredMeta {
  profile: GoogleProfile
  driveFileId?: string
  lastSyncedAt?: string
}

interface CloudSnapshot {
  schemaVersion: 1
  exportedAt: string
  track: Progress
  handbook: HandbookProgress
  theme?: ThemeMode
  readScale?: number
}

interface GoogleTokenResponse {
  access_token?: string
  expires_in?: number
  error?: string
  error_description?: string
}

interface GoogleAccountsOAuth {
  initTokenClient: (config: {
    client_id: string
    scope: string
    prompt?: string
    hint?: string
    callback: (resp: GoogleTokenResponse) => void
    error_callback?: (err: { type?: string; message?: string }) => void
  }) => { requestAccessToken: (opts?: { prompt?: string; hint?: string }) => void }
  revoke: (token: string, done?: () => void) => void
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        oauth2?: GoogleAccountsOAuth
      }
    }
  }
}

// Keep the short-lived OAuth access token strictly in memory (never written to localStorage).
let accessToken = ''
let tokenExpiresAt = 0
let driveFileId: string | undefined
let gisPromise: Promise<void> | null = null
const listeners = new Set<() => void>()

function readMeta(): StoredMeta | null {
  try {
    const raw = localStorage.getItem(META_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (
      parsed &&
      parsed.profile &&
      typeof parsed.profile.email === 'string' &&
      typeof parsed.profile.sub === 'string'
    ) {
      return parsed as StoredMeta
    }
  } catch {}
  return null
}

function writeMeta(meta: StoredMeta | null) {
  try {
    if (meta) localStorage.setItem(META_KEY, JSON.stringify(meta))
    else localStorage.removeItem(META_KEY)
  } catch {}
}

function initialState(): AuthState {
  if (!CLIENT_ID) {
    return {
      configured: false,
      status: 'unconfigured',
      profile: null,
      hasToken: false,
      lastSyncedAt: null,
      error: null,
      notice: null,
    }
  }
  const meta = readMeta()
  if (meta) {
    driveFileId = meta.driveFileId
    return {
      configured: true,
      status: 'token-expired',
      profile: meta.profile,
      hasToken: false,
      lastSyncedAt: meta.lastSyncedAt || null,
      error: null,
      notice: null,
    }
  }
  return {
    configured: true,
    status: 'signed-out',
    profile: null,
    hasToken: false,
    lastSyncedAt: null,
    error: null,
    notice: null,
  }
}

let state: AuthState = initialState()

function emit(patch: Partial<AuthState>) {
  state = { ...state, ...patch }
  listeners.forEach((fn) => fn())
}

function hasValidToken(): boolean {
  return !!accessToken && Date.now() < tokenExpiresAt - 15_000
}

function loadGisScript(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (gisPromise) return gisPromise
  gisPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://accounts.google.com/gsi/client"]',
    )
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener(
        'error',
        () => reject(new Error('Could not load Google Identity Services script.')),
        { once: true },
      )
      return
    }
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      gisPromise = null
      reject(new Error('Could not reach Google Sign-In. Check your network connection or blocker.'))
    }
    document.head.appendChild(script)
  })
  return gisPromise
}

function mergeTrackProgress(local: Progress, remote: Progress): Progress {
  const days: Progress['days'] = { ...local.days }
  const allDays = new Set([...Object.keys(local.days), ...Object.keys(remote.days)])
  for (const key of allDays) {
    const d = Number(key)
    const a = local.days[d] || {}
    const b = remote.days[d] || {}
    const tasks: Record<string, boolean> = { ...(b.tasks || {}), ...(a.tasks || {}) }
    const answers: Record<number, number> = { ...(b.answers || {}), ...(a.answers || {}) }
    const completed = !!(a.completed || b.completed)
    days[d] = {
      completed,
      opened: !!(a.opened || b.opened || completed),
      flagged: !!(a.flagged || b.flagged),
      completedAt: a.completedAt || b.completedAt,
      tasks: Object.keys(tasks).length ? tasks : undefined,
      answers: Object.keys(answers).length ? answers : undefined,
    }
  }
  const last = Math.max(local.last || 0, remote.last || 0) || undefined
  return { version: 2, track: local.track, last, days }
}

function mergeHandbookProgress(local: HandbookProgress, remote: HandbookProgress): HandbookProgress {
  const completed: Record<string, boolean> = { ...remote.completed }
  for (const [k, v] of Object.entries(local.completed)) if (v) completed[k] = true
  const bookmarks: Record<string, boolean> = { ...remote.bookmarks }
  for (const [k, v] of Object.entries(local.bookmarks)) if (v) bookmarks[k] = true
  const quizAnswers: Record<string, Record<number, number>> = { ...remote.quizAnswers }
  for (const [slug, ans] of Object.entries(local.quizAnswers)) {
    quizAnswers[slug] = { ...(remote.quizAnswers[slug] || {}), ...ans }
  }
  return {
    completed,
    bookmarks,
    quizAnswers,
    last: local.last || remote.last,
    lastTrack: local.lastTrack || remote.lastTrack,
  }
}

function sanitizeHandbook(raw: unknown): HandbookProgress | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  const cleanBoolMap = (obj: unknown) => {
    const out: Record<string, boolean> = {}
    if (obj && typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        if (v === true && k.length <= 120) out[k] = true
      }
    }
    return out
  }
  const quizAnswers: Record<string, Record<number, number>> = {}
  if (r.quizAnswers && typeof r.quizAnswers === 'object') {
    for (const [slug, ans] of Object.entries(r.quizAnswers as Record<string, unknown>)) {
      if (ans && typeof ans === 'object' && slug.length <= 120) {
        const clean: Record<number, number> = {}
        for (const [qi, oi] of Object.entries(ans as Record<string, unknown>)) {
          if (/^\d+$/.test(qi) && typeof oi === 'number' && Number.isInteger(oi) && oi >= 0 && oi < 10) {
            clean[Number(qi)] = oi
          }
        }
        if (Object.keys(clean).length) quizAnswers[slug] = clean
      }
    }
  }
  return {
    completed: cleanBoolMap(r.completed),
    bookmarks: cleanBoolMap(r.bookmarks),
    quizAnswers,
    last: typeof r.last === 'string' && r.last.length <= 120 ? r.last : undefined,
    lastTrack: typeof r.lastTrack === 'string' && r.lastTrack.length <= 80 ? r.lastTrack : undefined,
  }
}

function buildSnapshot(): CloudSnapshot {
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    track: readTrackProgress(flagship),
    handbook: readHandbookProgress(),
    theme: readStoredTheme(),
    readScale: readStoredScale(),
  }
}

async function driveFetch(url: string, init?: RequestInit): Promise<Response> {
  if (!hasValidToken()) {
    emit({ status: 'token-expired', hasToken: false })
    throw new Error('Google session expired. Click Reconnect Google to continue syncing.')
  }
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers || {}),
    },
  })
  if (res.status === 401) {
    accessToken = ''
    tokenExpiresAt = 0
    emit({ status: 'token-expired', hasToken: false })
    throw new Error('Google session expired. Click Reconnect Google to sync.')
  }
  return res
}

async function findCloudFile(): Promise<string | undefined> {
  if (driveFileId) return driveFileId
  const query = encodeURIComponent(`name = '${DRIVE_FILE_NAME}' and trashed = false`)
  const res = await driveFetch(
    `https://www.googleapis.com/drive/v3/files?spaces=appDataFolder&q=${query}&fields=files(id,name,modifiedTime)&pageSize=1`,
  )
  if (!res.ok) throw new Error(`Could not check Google Drive appData (${res.status}).`)
  const data = (await res.json()) as { files?: { id: string }[] }
  driveFileId = data.files?.[0]?.id
  return driveFileId
}

async function readCloudSnapshot(): Promise<CloudSnapshot | null> {
  const fileId = await findCloudFile()
  if (!fileId) return null
  const res = await driveFetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`)
  if (res.status === 404) {
    driveFileId = undefined
    return null
  }
  if (!res.ok) throw new Error(`Could not download saved progress (${res.status}).`)
  const json = await res.json()
  if (!json || typeof json !== 'object') return null
  return json as CloudSnapshot
}

async function writeCloudSnapshot(snapshot: CloudSnapshot): Promise<string> {
  const fileId = await findCloudFile()
  const boundary = 'tg_' + Math.random().toString(36).slice(2)
  const metadata = fileId
    ? { name: DRIVE_FILE_NAME }
    : { name: DRIVE_FILE_NAME, parents: ['appDataFolder'] }
  const body =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(snapshot)}\r\n` +
    `--${boundary}--`
  const endpoint = fileId
    ? `https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=multipart`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart'
  const res = await driveFetch(endpoint, {
    method: fileId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body,
  })
  if (!res.ok) throw new Error(`Could not save progress to Google Drive (${res.status}).`)
  const created = (await res.json()) as { id?: string }
  if (created.id) driveFileId = created.id
  return driveFileId || ''
}

async function fetchProfile(): Promise<GoogleProfile> {
  const res = await driveFetch('https://www.googleapis.com/oauth2/v3/userinfo')
  if (!res.ok) throw new Error(`Could not read Google account profile (${res.status}).`)
  const data = (await res.json()) as GoogleProfile
  return {
    sub: data.sub,
    email: data.email,
    name: data.name || data.email,
    picture: data.picture,
  }
}

export async function syncWithGoogle(mode: 'merge' | 'push' | 'pull' = 'merge'): Promise<void> {
  if (!hasValidToken()) {
    emit({ status: state.profile ? 'token-expired' : 'signed-out', hasToken: false })
    return
  }
  emit({ status: 'syncing', error: null, notice: null })
  try {
    let localTrack = readTrackProgress(flagship)
    let localHandbook = readHandbookProgress()
    let restoredMsg = 'Progress synced with your Google account.'

    if (mode !== 'push') {
      const remote = await readCloudSnapshot()
      if (remote) {
        let validTrack: Progress | null = null
        try {
          validTrack = validate(remote.track, flagship)
        } catch {}
        const validHandbook = sanitizeHandbook(remote.handbook)

        if (mode === 'pull') {
          if (validTrack) importProgress(flagship, validTrack)
          if (validHandbook) applyHandbookProgress(validHandbook)
          if (remote.theme) setThemeMode(normalizeTheme(remote.theme))
          if (typeof remote.readScale === 'number') setReadScale(remote.readScale)
          restoredMsg = 'Progress restored from your Google account.'
        } else {
          if (validTrack) {
            localTrack = mergeTrackProgress(localTrack, validTrack)
            importProgress(flagship, localTrack)
          }
          if (validHandbook) {
            localHandbook = mergeHandbookProgress(localHandbook, validHandbook)
            applyHandbookProgress(localHandbook)
          }
          restoredMsg = 'Local and Google account progress merged and synced.'
        }
      }
    }

    if (mode !== 'pull') {
      await writeCloudSnapshot(buildSnapshot())
    }

    const now = new Date().toISOString()
    if (state.profile) {
      writeMeta({ profile: state.profile, driveFileId, lastSyncedAt: now })
    }
    emit({ status: 'synced', hasToken: true, lastSyncedAt: now, error: null, notice: restoredMsg })
  } catch (err) {
    emit({
      status: hasValidToken() ? 'error' : 'token-expired',
      error: (err as Error).message,
    })
  }
}

export async function signInWithGoogle(reconnect = false): Promise<boolean> {
  if (!CLIENT_ID) {
    emit({
      status: 'unconfigured',
      error: 'Google Sign-In needs VITE_GOOGLE_CLIENT_ID configured first. See docs/GOOGLE_SYNC_SETUP.md.',
    })
    return false
  }
  emit({ status: 'loading', error: null, notice: null })
  try {
    await loadGisScript()
    const oauth2 = window.google?.accounts?.oauth2
    if (!oauth2) throw new Error('Google Identity Services did not initialize.')

    await new Promise<void>((resolve, reject) => {
      const client = oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        prompt: reconnect ? '' : 'select_account',
        hint: reconnect ? state.profile?.email : undefined,
        callback: (resp) => {
          if (resp.error || !resp.access_token) {
            reject(new Error(resp.error_description || resp.error || 'Google sign-in was cancelled.'))
            return
          }
          accessToken = resp.access_token
          tokenExpiresAt = Date.now() + (resp.expires_in || 3600) * 1000
          resolve()
        },
        error_callback: (err) => {
          reject(new Error(err?.message || 'Google sign-in popup was closed before completing.'))
        },
      })
      client.requestAccessToken({ prompt: reconnect ? '' : 'select_account' })
    })

    const profile = await fetchProfile()
    if (state.profile && state.profile.sub !== profile.sub) {
      driveFileId = undefined
    }
    writeMeta({
      profile,
      driveFileId,
      lastSyncedAt: state.profile?.sub === profile.sub ? state.lastSyncedAt || undefined : undefined,
    })
    emit({
      profile,
      hasToken: true,
      lastSyncedAt: state.profile?.sub === profile.sub ? state.lastSyncedAt : null,
      status: 'syncing',
      error: null,
    })
    await syncWithGoogle('merge')
    return state.status !== 'error'
  } catch (err) {
    emit({
      status: state.profile ? 'token-expired' : 'signed-out',
      hasToken: false,
      error: (err as Error).message,
    })
    return false
  }
}

export function signOutGoogle() {
  const tok = accessToken
  accessToken = ''
  tokenExpiresAt = 0
  driveFileId = undefined
  if (tok && window.google?.accounts?.oauth2) {
    try {
      window.google.accounts.oauth2.revoke(tok, () => {})
    } catch {}
  }
  writeMeta(null)
  emit({
    status: CLIENT_ID ? 'signed-out' : 'unconfigured',
    profile: null,
    hasToken: false,
    lastSyncedAt: null,
    error: null,
    notice: 'Signed out. Your local progress remains saved in this browser.',
  })
}

export function isGoogleSyncConfigured(): boolean {
  return !!CLIENT_ID
}

export function useGoogleAuth(): AuthState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => state,
    () => state,
  )
}

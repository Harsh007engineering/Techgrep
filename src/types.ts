export type Preset = Record<string, string | number | boolean>
export type Challenge =
  'Build from spec' | 'Incident' | 'Refactor' | 'Attack & patch' | 'Boss lab' | 'Integration'
export type Check = { name: string; run: string; width?: number }
export type HttpInput = { method: string; path: string; body?: unknown; headers?: Record<string, string> }
export type Prediction = [
  question: string,
  first: string,
  second: string,
  correct: 0 | 1,
  explanation: string,
]
export interface Lesson {
  day: number
  title: string
  style: Challenge
  brief: string
  goal: string
  under: [mentalModel: string, debugging: string, takeaway: string]
  predict: Prediction
  hints: [nudge: string, location: string, annotation: string]
  xray: string
  preset: Preset
  experiment: string
  runner: string
  file: string
  starter: string
  solution: string
  checks: Check[]
  offRails?: string
  fixture?: string
  example?: string
  request?: HttpInput
  git?: { scenario: string; starter: string; solution: string; checks: Check[] }
  project?: { name: string; slug: string; pr: number }
}
export type Result = { name: string; pass: boolean; detail?: string }
export interface Report {
  results: Result[]
  logs: string[]
  error?: string
}
export interface RunRequest {
  lesson: Lesson
  code: string
  gitCode?: string
  mode: 'test' | 'preview'
  container: HTMLElement
  request?: HttpInput
  signal?: AbortSignal
  onClient?: (send: (req: HttpInput) => void) => void
  onResponse?: (error?: string) => void
  onLog?: (message: string) => void
}
export interface RunnerAdapter {
  label: string
  preview: 'page' | 'console' | 'graph' | 'http'
  execute: (request: RunRequest) => Promise<Report>
}
export interface Phase {
  name: string
  start: number
  end: number
  topics: string
}
export interface Track {
  slug: string
  name: string
  topics: string
  icon: string
  phases?: Phase[]
  lessons?: Lesson[]
}
export const two = (n: number) => String(n).padStart(2, '0')
export const route = (slug: string, day?: number) => '/tracks/' + slug + (day ? '/day-' + two(day) : '')

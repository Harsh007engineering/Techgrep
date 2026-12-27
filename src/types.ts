export type Preset = Record<string, string | number | boolean>

export type LessonKind = 'Foundation' | 'Concept' | 'Walkthrough' | 'Integration' | 'Capstone'

export type CodeLang = 'html' | 'css' | 'js' | 'jsx' | 'bash' | 'yaml' | 'json' | 'text'

export type CodeBlock = {
  label: string
  language: CodeLang
  source: string
  explanation?: string
  output?: string
}

export type ConceptSection = {
  heading: string
  body: string[]
  code?: CodeBlock
  points?: string[]
  table?: {
    columns: string[]
    rows: string[][]
  }
}

export type WorkedExample = {
  title: string
  scenario: string
  steps: {
    label: string
    detail: string
    code?: string
    language?: CodeLang
  }[]
  solution: {
    label: string
    language: CodeLang
    source: string
  }
  result: string
}

export type MistakeItem = {
  title: string
  why: string
  wrong?: string
  right?: string
  language?: CodeLang
  fix: string
}

export type PracticalTask = {
  title: string
  prompt: string
  steps: string[]
  expected: string
  reference?: {
    label: string
    language: CodeLang
    source: string
    note: string
  }
}

export type ReviewQuestion = {
  question: string
  options: string[]
  correct: number
  explanation: string
}

export interface Lesson {
  day: number
  title: string
  kind: LessonKind
  topics: string[]
  minutes: number
  overview: string
  objectives: string[]
  prerequisites?: string
  sections: ConceptSection[]
  workedExample: WorkedExample
  mistakes: MistakeItem[]
  recap: string[]
  tasks: PracticalTask[]
  questions: ReviewQuestion[]
  nextPreview?: string
  xray?: string
  xrayNote?: string
  project?: { name: string; slug: string; pr: number }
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

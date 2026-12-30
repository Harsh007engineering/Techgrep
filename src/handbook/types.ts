import type { CodeLang } from '../types'

export type HandbookPartId = 'html' | 'css' | 'javascript' | 'backend'

export type RunMode = 'web' | 'js' | 'mongo' | 'node'

export type RunSpec =
  | {
      mode: 'web'
      html?: string
      css?: string
      js?: string
      defaultTab?: 'html' | 'css' | 'js'
    }
  | {
      mode: 'js'
      js: string
    }
  | {
      mode: 'mongo'
      code: string
    }
  | {
      mode: 'node'
      code: string
      entry?: string
      files?: Record<string, string>
      defaultMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE'
      defaultPath?: string
      isServer?: boolean
    }

export type DiagramId = 'box-model' | 'flex-axes' | 'flex-justify' | 'flex-align' | 'dom-tree'

export type HandbookBlock =
  | { type: 'h3'; text: string }
  | { type: 'h4'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'note'; label?: string; text: string }
  | { type: 'tip'; label?: string; items: string[] }
  | { type: 'table'; columns: string[]; rows: string[][] }
  | {
      type: 'code'
      label?: string
      language: CodeLang
      source: string
      output?: string
      explanation?: string
      run?: RunSpec
    }
  | { type: 'diagram'; id: DiagramId; caption?: string }

export interface HandbookChapter {
  slug: string
  order: number
  part: HandbookPartId
  title: string
  pages: string
  summary: string
  relatedDays: number[]
  sourceNote?: string
  blocks: HandbookBlock[]
  sandbox: {
    title: string
    description: string
  } & RunSpec
}

export interface HandbookPart {
  id: HandbookPartId
  title: string
  shortTitle: string
  description: string
  pages: string
  icon: 'html' | 'css' | 'js' | 'backend'
}

export const handbookParts: HandbookPart[] = [
  {
    id: 'html',
    title: 'HTML5 Foundations',
    shortTitle: 'HTML5',
    description:
      'Structure webpages from scratch with tags, structure, headings, formatting, links, images, lists, tables, forms, semantic tags, entities, media, iframes, SEO meta tags, and clean HTML best practices.',
    pages: 'pp. 2–49',
    icon: 'html',
  },
  {
    id: 'css',
    title: 'CSS3 Styling & Layout',
    shortTitle: 'CSS3',
    description:
      'Style and lay out responsive pages using selectors, colors, the Box Model, units, typography, backgrounds, borders, spacing, display, positioning, Flexbox, Grid, media queries, variables, animations, and transforms.',
    pages: 'pp. 50–122',
    icon: 'css',
  },
  {
    id: 'javascript',
    title: 'JavaScript, DOM & Async',
    shortTitle: 'JavaScript',
    description:
      'Add interactivity with variables, types, operators, control flow, objects, loops, functions, arrays, strings, DOM manipulation, events, localStorage, JSON, errors, timers, async/await, Promises, and callbacks.',
    pages: 'pp. 123–209, 229–248',
    icon: 'js',
  },
  {
    id: 'backend',
    title: 'Node.js, Express & MongoDB',
    shortTitle: 'Backend',
    description:
      'Build real backends with Node.js, npm, modules (CommonJS vs ESM), wrapper variables, Express.js routing, MongoDB setup, CRUD operations, update operators, query filters, array queries, sorting, and pagination.',
    pages: 'pp. 210–228, 249–278',
    icon: 'backend',
  },
]

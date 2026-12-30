import type { CodeLang } from '../types'

export type HandbookPartId = 'html' | 'css' | 'javascript' | 'backend'
export type HandbookTrackId = 'full-stack-web-dev' | 'ai-engineering' | 'java-oops' | 'python' | 'dsa'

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
      defaultBody?: string
      isServer?: boolean
    }

export type DiagramId =
  | 'box-model'
  | 'flex-axes'
  | 'flex-justify'
  | 'flex-align'
  | 'dom-tree'
  | 'event-loop'
  | 'http-flow'

export type HandbookBlock =
  | { type: 'h3'; text: string }
  | { type: 'h4'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'note'; label?: string; text: string }
  | { type: 'warning'; label?: string; text: string }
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

export interface TopicMistake {
  wrong: string
  right: string
  why: string
  language?: CodeLang
}

export interface TopicPractice {
  title: string
  prompt: string
  hint?: string
  solution?: string
  language?: CodeLang
}

export interface TopicQuizQuestion {
  question: string
  options: string[]
  correct: number
  explanation: string
}

export interface HandbookChapter {
  slug: string
  order: number
  part: HandbookPartId
  title: string
  /** Internal reference page range for content coverage auditing (not shown with third-party branding). */
  pages: string
  summary: string
  relatedDays: number[]
  sourceNote?: string
  difficulty?: 'Beginner' | 'Intermediate'
  readMinutes?: number
  objectives?: string[]
  blocks: HandbookBlock[]
  mistakes?: TopicMistake[]
  bestPractices?: string[]
  practice?: TopicPractice[]
  quiz?: TopicQuizQuestion[]
  revisionNotes?: string[]
  sandbox: {
    title: string
    description: string
  } & RunSpec
}

export type HandbookTopic = HandbookChapter

export interface HandbookPart {
  id: HandbookPartId
  order: number
  title: string
  shortTitle: string
  description: string
  pages: string
  icon: 'html' | 'css' | 'js' | 'backend'
  chapterSummary: string[]
}

export interface HandbookTrack {
  id: HandbookTrackId
  slug: string
  title: string
  shortTitle: string
  description: string
  difficulty: 'Beginner to Intermediate' | 'Beginner' | 'Intermediate'
  status: 'live' | 'planned'
  icon: 'web' | 'ai' | 'java' | 'python' | 'dsa'
  tags: string[]
  plannedChapters?: number
  plannedTopics?: number
  parts?: HandbookPart[]
}

export const handbookParts: HandbookPart[] = [
  {
    id: 'html',
    order: 1,
    title: 'HTML5 Foundations',
    shortTitle: 'HTML5',
    description:
      'Build clean, accessible webpage structure with document skeletons, headings, text formatting, links, images, lists, tables, forms, semantic tags, entities, media, iframes, metadata, and HTML best practices.',
    pages: 'pp. 2–49',
    icon: 'html',
    chapterSummary: [
      'Always start with `<!DOCTYPE html>`, set `lang`, and include `<meta charset="UTF-8">` and the viewport meta tag.',
      'Use semantic tags (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) instead of nested `<div>` wrappers for accessibility and SEO.',
      'Connect every form input to a `<label htmlFor="...">` (HTML `for`), give images meaningful `alt` text, and prefer clean indentation.',
      'Use relative paths for internal navigation, `rel="noopener noreferrer"` on `target="_blank"` links, and HTML entities for reserved characters like `&lt;` and `&amp;`.',
    ],
  },
  {
    id: 'css',
    order: 2,
    title: 'CSS3 Styling & Layout',
    shortTitle: 'CSS3',
    description:
      'Design responsive interfaces using selectors, specificity, colors, the Box Model, units, typography, backgrounds, borders, spacing, display modes, positioning, Flexbox, Grid, media queries, custom properties, animations, and transforms.',
    pages: 'pp. 50–122',
    icon: 'css',
    chapterSummary: [
      'Set `box-sizing: border-box` early so padding and border stay inside an element’s declared `width` and `height`.',
      'Use Flexbox for 1D alignment (rows or columns) and CSS Grid for 2D page layouts (`grid-template-columns`, `repeat()`, `auto-fit`, `minmax()`).',
      'Favor `rem` and relative units for scalable typography, mobile-first `min-width` media queries for breakpoints, and `:root` custom properties for theming.',
      'Reserve `transform` and `opacity` for smooth, GPU-friendly transitions and animations, respecting `prefers-reduced-motion`.',
    ],
  },
  {
    id: 'javascript',
    order: 3,
    title: 'JavaScript, DOM & Async',
    shortTitle: 'JavaScript',
    description:
      'Program interactive browsers with variables, types, operators, conditionals, objects, loops, control flow, functions, arrays, strings, DOM selection and updates, events, delegation, localStorage, JSON, error handling, timers, Promises, async/await, and callbacks.',
    pages: 'pp. 123–209, 229–248',
    icon: 'js',
    chapterSummary: [
      'Default to `const`, use `let` when reassigning, prefer `===` strict equality, and understand primitives vs reference types (objects and arrays).',
      'Master non-mutating array transforms (`map`, `filter`, `slice`) alongside string utilities (`includes`, `split`, `trim`) and template literals.',
      'Prefer `textContent` over `innerHTML` for untrusted data to prevent XSS, and attach one delegated listener on a parent container for dynamic lists.',
      'Wrap `JSON.parse()` and `await` calls in `try...catch`, always clear timers when done, and understand how the event loop schedules callbacks, Promises, and `async`/`await`.',
    ],
  },
  {
    id: 'backend',
    order: 4,
    title: 'Node.js, Express & MongoDB',
    shortTitle: 'Backend',
    description:
      'Build server-side applications and APIs with Node.js, npm, CommonJS vs ES modules, wrapper variables, Express.js routing and middleware, MongoDB document modeling, CRUD operations, update operators, query filters, array queries, sorting, and pagination.',
    pages: 'pp. 210–228, 249–278',
    icon: 'backend',
    chapterSummary: [
      'Node.js runs JavaScript on the server with built-in modules (`fs`, `path`, `http`, `events`) and npm packages; choose CommonJS (`require`) or ES Modules (`import`) consistently.',
      'Express.js streamlines HTTP servers with `app.use()` middleware, `app.METHOD()` routing, dynamic `req.params`, `req.query`, and JSON responses via `res.status().json()`.',
      'MongoDB stores flexible JSON-like documents inside collections; use `insertOne`/`insertMany`, `find`/`findOne` with projections, and atomic update operators (`$set`, `$inc`, `$push`, `$pull`, `$addToSet`).',
      'Combine comparison (`$gt`, `$in`), logical (`$and`, `$or`), array (`$all`, `$size`, `$elemMatch`), and cursor modifiers (`.sort()`, `.skip()`, `.limit()`) for expressive queries and pagination.',
    ],
  },
]

export const handbookTracks: HandbookTrack[] = [
  {
    id: 'full-stack-web-dev',
    slug: 'full-stack-web-dev',
    title: 'Full-Stack Web Development',
    shortTitle: 'Full-Stack Web',
    description:
      'Complete, hands-on handbook covering HTML5, CSS3, JavaScript, the DOM, asynchronous programming, Node.js, Express.js, and MongoDB — with live editable examples, expected outputs, common mistakes, and practice exercises.',
    difficulty: 'Beginner to Intermediate',
    status: 'live',
    icon: 'web',
    tags: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express', 'MongoDB'],
    parts: handbookParts,
  },
  {
    id: 'ai-engineering',
    slug: 'ai-engineering',
    title: 'AI Engineering',
    shortTitle: 'AI Engineering',
    description:
      'Structured handbook on LLM APIs, prompt engineering, structured outputs, embeddings, vector retrieval (RAG), evaluation workflows, and tool-using agents.',
    difficulty: 'Intermediate',
    status: 'planned',
    icon: 'ai',
    tags: ['LLMs', 'Embeddings', 'RAG', 'Agents'],
    plannedChapters: 5,
    plannedTopics: 40,
  },
  {
    id: 'java-oops',
    slug: 'java-oops',
    title: 'Java & Object-Oriented Design',
    shortTitle: 'Java & OOPS',
    description:
      'Master core Java syntax, classes, inheritance, polymorphism, interfaces, collections, generics, exception handling, and Spring Boot backend foundations.',
    difficulty: 'Beginner to Intermediate',
    status: 'planned',
    icon: 'java',
    tags: ['Java', 'OOP', 'Collections', 'Spring'],
    plannedChapters: 4,
    plannedTopics: 36,
  },
  {
    id: 'python',
    slug: 'python',
    title: 'Python Programming',
    shortTitle: 'Python',
    description:
      'Learn Python from scratch: data types, control flow, functions, file handling, modules, object-oriented Python, scripting automation, and data basics.',
    difficulty: 'Beginner',
    status: 'planned',
    icon: 'python',
    tags: ['Python', 'Scripting', 'APIs', 'Data'],
    plannedChapters: 4,
    plannedTopics: 32,
  },
  {
    id: 'dsa',
    slug: 'dsa',
    title: 'Data Structures & Algorithms',
    shortTitle: 'DSA',
    description:
      'Build problem-solving intuition with arrays, linked lists, stacks, queues, hash maps, trees, graphs, sorting, binary search, recursion, and dynamic programming.',
    difficulty: 'Intermediate',
    status: 'planned',
    icon: 'dsa',
    tags: ['Arrays', 'Trees', 'Graphs', 'DP'],
    plannedChapters: 6,
    plannedTopics: 48,
  },
]

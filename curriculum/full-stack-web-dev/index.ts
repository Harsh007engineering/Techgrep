import type { Lesson, Phase } from '../../src/types'
import { days01to08 } from './days01to08'
import { days09to16 } from './days09to16'
import { days17to25 } from './days17to25'
import { days26to34 } from './days26to34'
import { days35to43 } from './days35to43'
import { days44to52 } from './days44to52'
import { days53to60 } from './days53to60'
import { days61to68 } from './days61to68'
import { days69to76 } from './days69to76'
import { days77to83 } from './days77to83'
import { days84to90 } from './days84to90'

export const phases: Phase[] = [
  { start: 1, end: 16, name: 'Web, HTML & CSS foundations', topics: 'How the web works, HTML5, CSS, Tailwind v4 & Git' },
  { start: 17, end: 34, name: 'JavaScript & the browser', topics: 'JS basics, DOM, async, fetch & TypeScript intro' },
  { start: 35, end: 52, name: 'Modern frontend with React 19', topics: 'Vite, components, state, hooks, routing & actions' },
  { start: 53, end: 68, name: 'Backend engineering', topics: 'Node.js, REST, Express 5, MongoDB, Mongoose & SQL' },
  { start: 69, end: 76, name: 'Security, testing & deployment', topics: 'Auth, RBAC, CORS, tests, live data, Docker & deploy' },
  { start: 77, end: 90, name: 'Full-stack capstones', topics: 'PulseBoard & BeaconWatch' },
]

export const lessons: Lesson[] = [
  ...days01to08,
  ...days09to16,
  ...days17to25,
  ...days26to34,
  ...days35to43,
  ...days44to52,
  ...days53to60,
  ...days61to68,
  ...days69to76,
  ...days77to83,
  ...days84to90,
]

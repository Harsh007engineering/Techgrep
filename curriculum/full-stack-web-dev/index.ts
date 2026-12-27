import type { Lesson, Phase } from '../../src/types'
import { days01to07 } from './days01to07'
import { days08to15 } from './days08to15'
import { days16to23 } from './days16to23'
import { days24to32 } from './days24to32'
import { days33to42 } from './days33to42'
import { days43to51 } from './days43to51'
import { days52to59 } from './days52to59'
import { days60to68 } from './days60to68'
import { days69to76 } from './days69to76'
import { days77to83 } from './days77to83'
import { days84to90 } from './days84to90'

export const phases: Phase[] = [
  { start: 1, end: 15, name: 'Web foundations', topics: 'HTML, CSS, Tailwind v4, Git & GitHub' },
  { start: 16, end: 32, name: 'JavaScript & the browser', topics: 'Closures, DOM, promises & concurrency' },
  { start: 33, end: 51, name: 'Modern React', topics: 'React 19, hooks, form actions & design systems' },
  { start: 52, end: 68, name: 'Backend engineering', topics: 'Node.js, Express 5, MongoDB & Mongoose' },
  { start: 69, end: 76, name: 'Security & delivery', topics: 'Authentication, live data, tests & CI' },
  { start: 77, end: 90, name: 'Full-stack capstones', topics: 'PulseBoard & BeaconWatch' },
]

export const lessons: Lesson[] = [
  ...days01to07,
  ...days08to15,
  ...days16to23,
  ...days24to32,
  ...days33to42,
  ...days43to51,
  ...days52to59,
  ...days60to68,
  ...days69to76,
  ...days77to83,
  ...days84to90,
]

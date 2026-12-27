import type { Lesson, Phase } from '../../src/types'
import { foundations } from './foundations'
import { core } from './core'
import { utilities } from './utilities'
import { versionControl } from './versionControl'
import { javascript } from './javascript'
import { browser } from './browser'
import { requests } from './requests'
import { searchBoss } from './searchBoss'
import { components } from './components'
import { hooks } from './hooks'
import { dataFlow } from './dataFlow'
import { dashboard } from './dashboard'
import { nodeCore } from './nodeCore'
import { routes } from './routes'
import { contracts } from './contracts'
import { mongo } from './mongo'
import { inventory } from './inventory'
import { security } from './security'
import { delivery } from './delivery'
import { streaming } from './streaming'
import { workspaces } from './workspaces'
import { kanban } from './kanban'
import { sync } from './sync'
import { shipping } from './shipping'
import { pulseRelease } from './pulseRelease'
import { monitors } from './monitors'
import { worker } from './worker'
import { metrics } from './metrics'
import { incidents } from './incidents'
import { notifications } from './notifications'
import { charts } from './charts'
import { beaconRelease } from './beaconRelease'

export const phases: Phase[] = [
  { start: 1, end: 15, name: 'Web foundations', topics: 'HTML, CSS, Tailwind v4, Git & GitHub' },
  { start: 16, end: 32, name: 'JavaScript & the browser', topics: 'Closures, DOM, promises & concurrency' },
  { start: 33, end: 51, name: 'Modern React', topics: 'React 19, hooks, form actions & design systems' },
  { start: 52, end: 68, name: 'Backend engineering', topics: 'Node.js, Express 5, MongoDB & Mongoose' },
  { start: 69, end: 76, name: 'Security & delivery', topics: 'Authentication, live data, tests & CI' },
  { start: 77, end: 90, name: 'Full-stack capstones', topics: 'PulseBoard & BeaconWatch' },
]
export const lessons: Lesson[] = [
  ...foundations,
  ...core,
  ...utilities,
  ...versionControl,
  ...javascript,
  ...browser,
  ...requests,
  ...searchBoss,
  ...components,
  ...hooks,
  ...dataFlow,
  ...dashboard,
  ...nodeCore,
  ...routes,
  ...contracts,
  ...mongo,
  ...inventory,
  ...security,
  ...delivery,
  ...streaming,
  ...workspaces,
  ...kanban,
  ...sync,
  ...shipping,
  ...pulseRelease,
  ...monitors,
  ...worker,
  ...metrics,
  ...incidents,
  ...notifications,
  ...charts,
  ...beaconRelease,
]

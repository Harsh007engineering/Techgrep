import { lazy, Suspense, useState, type ComponentType, type LazyExoticComponent } from 'react'
import {
  PanelsTopLeft,
  Repeat,
  Atom,
  NetworkIcon,
  Database,
  GitBranch,
  Network,
  type LucideIcon,
} from 'lucide-react'
import './panels.css'
import type { Preset } from '../types'
export interface VisualProps {
  preset: Preset
  onPlay: () => void
  commands?: string
  setCommands?: (value: string) => void
}
type Item = {
  name: string
  icon: LucideIcon
  description: string
  component: LazyExoticComponent<ComponentType<VisualProps>>
}
export const VisualizerRegistry: Record<string, Item> = {
  layout: {
    name: 'Layout Physics',
    icon: PanelsTopLeft,
    description: 'Drag the viewport and translate Tailwind v4 into CSS.',
    component: lazy(() => import('./Layout')),
  },
  loop: {
    name: 'Event Loop Machine',
    icon: Repeat,
    description: 'Step through calls, timers and promise jobs.',
    component: lazy(() => import('./Loop')),
  },
  react: {
    name: 'Render Flasher',
    icon: Atom,
    description: 'Track props, state, keys and skipped React renders.',
    component: lazy(() => import('./ReactModel')),
  },
  http: {
    name: 'HTTP & Middleware Tracer',
    icon: NetworkIcon,
    description: 'Follow an Express request through parsing, auth and errors.',
    component: lazy(() => import('./Tracer')),
  },
  mongo: {
    name: 'Aggregation Conveyor',
    icon: Database,
    description: 'Edit MongoDB stages and compare query plans.',
    component: lazy(() => import('./Mongo')),
  },
  git: {
    name: 'Git & GitHub Graph',
    icon: GitBranch,
    description: 'Stage changes, move branches and review a simulated pull request.',
    component: lazy(() => import('./GitGraph')),
  },
  dom: {
    name: 'DOM Event Radar',
    icon: Network,
    description: 'Trace a click through capture, target and bubbling.',
    component: lazy(() => import('./Radar')),
  },
}
export function Visualizer({ id, ...props }: VisualProps & { id: string }) {
  const [reset, setReset] = useState(0)
  const { component: Panel, icon: Icon, name } = VisualizerRegistry[id]
  return (
    <div className="visualizer" data-visualizer={id}>
      <div className="xray-heading">
        <Icon size={17} />
        <strong>{name}</strong>
        <button
          onClick={() => {
            setReset(reset + 1)
            props.setCommands?.('')
          }}
        >
          Reset model
        </button>
      </div>
      <Suspense fallback={<div className="loading">Loading model…</div>}>
        <Panel key={reset} {...props} />
      </Suspense>
    </div>
  )
}

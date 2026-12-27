import { lessons, phases } from '../curriculum/full-stack-web-dev'
import type { Track } from './types'

export const flagship = {
  name: 'Full-Stack Web Development',
  slug: 'full-stack-web-dev',
  icon: 'web',
  topics: 'HTML, CSS, Tailwind, Git, JavaScript & MERN',
  lessons,
  phases,
}
export const TrackRegistry: Track[] = [
  flagship,
  {
    name: 'AI Engineering',
    slug: 'ai-engineering',
    icon: 'ai',
    topics: 'LLMs, embeddings, RAG & AI agents',
  },
  {
    name: 'Java & OOPS',
    slug: 'java-oops',
    icon: 'java',
    topics: 'Core Java, object-oriented design & Spring',
  },
  { name: 'Python', slug: 'python', icon: 'python', topics: 'Python fundamentals, automation & data' },
]
export type LiveTrack = Required<Track>
export function isLive(track: Track): track is LiveTrack {
  return !!track.lessons?.length && !!track.phases?.length
}
export const liveTracks = TrackRegistry.filter(isLive)
export const liveTrack = (slug?: string) => liveTracks.find((t) => t.slug === slug)
export const progressPath = (slug: string) =>
  slug === flagship.slug ? '/progress' : '/progress?track=' + encodeURIComponent(slug)

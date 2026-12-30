import {
  handbookParts,
  handbookTracks,
  type HandbookChapter,
  type HandbookPartId,
  type HandbookTrack,
} from '../types'
import { htmlPart1 } from './htmlPart1'
import { htmlPart2 } from './htmlPart2'
import { cssPart1 } from './cssPart1'
import { cssPart2 } from './cssPart2'
import { jsPart1 } from './jsPart1'
import { jsPart2 } from './jsPart2'
import { jsAsync } from './jsAsync'
import { backendPart } from './backendPart'

export { handbookParts, handbookTracks }

export const handbookChapters: HandbookChapter[] = [
  ...htmlPart1,
  ...htmlPart2,
  ...cssPart1,
  ...cssPart2,
  ...jsPart1,
  ...jsPart2,
  ...jsAsync,
  ...backendPart,
]

export const DEFAULT_HANDBOOK_TRACK = 'full-stack-web-dev'

export const findTrack = (slug?: string): HandbookTrack | undefined =>
  handbookTracks.find((t) => t.slug === slug)

export const findChapter = (slug?: string): HandbookChapter | undefined =>
  handbookChapters.find((c) => c.slug === slug)

export const findPart = (id?: HandbookPartId) => handbookParts.find((p) => p.id === id)

export const chaptersByPart = (part: HandbookPartId): HandbookChapter[] =>
  handbookChapters.filter((c) => c.part === part)

export const chaptersForDay = (day: number): HandbookChapter[] =>
  handbookChapters.filter((c) => c.relatedDays.includes(day))

export const topicUrl = (slug: string, trackSlug = DEFAULT_HANDBOOK_TRACK) =>
  `/handbook/${trackSlug}/${slug}`

export const trackUrl = (trackSlug = DEFAULT_HANDBOOK_TRACK) => `/handbook/${trackSlug}`

export function countInteractiveExamples(chapters = handbookChapters): number {
  return chapters.reduce(
    (sum, ch) => sum + ch.blocks.filter((b) => b.type === 'code' && b.run).length,
    0,
  )
}

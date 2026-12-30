import { handbookParts, type HandbookChapter, type HandbookPartId } from '../types'
import { htmlPart1 } from './htmlPart1'
import { htmlPart2 } from './htmlPart2'
import { cssPart1 } from './cssPart1'
import { cssPart2 } from './cssPart2'
import { jsPart1 } from './jsPart1'
import { jsPart2 } from './jsPart2'
import { jsAsync } from './jsAsync'
import { backendPart } from './backendPart'

export { handbookParts }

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

export const findChapter = (slug?: string) => handbookChapters.find((c) => c.slug === slug)

export const chaptersByPart = (part: HandbookPartId) =>
  handbookChapters.filter((c) => c.part === part)

export const chaptersForDay = (day: number) =>
  handbookChapters.filter((c) => c.relatedDays.includes(day))

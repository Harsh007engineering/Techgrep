import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import type { Extension } from '@codemirror/state'
import type { ThemeMode } from '../theme'

export type EditorThemeId = 'auto' | 'light' | 'parchment' | 'one-dark' | 'midnight' | 'forest'
export type ResolvedEditorThemeId = Exclude<EditorThemeId, 'auto'>

export interface EditorThemeMeta {
  id: ResolvedEditorThemeId
  label: string
  dark: boolean
  bg: string
  fg: string
  gutterBg: string
  gutterFg: string
  border: string
  activeLine: string
  activeGutterBg: string
  activeGutterFg: string
}

export const EDITOR_THEME_OPTIONS: { id: EditorThemeId; label: string }[] = [
  { id: 'auto', label: 'Match site' },
  { id: 'light', label: 'Light crisp' },
  { id: 'parchment', label: 'Warm parchment' },
  { id: 'one-dark', label: 'One dark' },
  { id: 'midnight', label: 'Midnight navy' },
  { id: 'forest', label: 'Forest slate' },
]

export const EDITOR_THEMES: Record<ResolvedEditorThemeId, EditorThemeMeta> = {
  light: {
    id: 'light',
    label: 'Light crisp',
    dark: false,
    bg: '#ffffff',
    fg: '#121721',
    gutterBg: '#f3f5f8',
    gutterFg: '#596477',
    border: '#dfe4ec',
    activeLine: '#1d4fd70d',
    activeGutterBg: '#edf3ff',
    activeGutterFg: '#1d4fd7',
  },
  parchment: {
    id: 'parchment',
    label: 'Warm parchment',
    dark: false,
    bg: '#efe6d4',
    fg: '#241f19',
    gutterBg: '#e5dac4',
    gutterFg: '#5a4e40',
    border: '#cec0a7',
    activeLine: '#1c546e10',
    activeGutterBg: '#dce8ec',
    activeGutterFg: '#1c546e',
  },
  'one-dark': {
    id: 'one-dark',
    label: 'One dark',
    dark: true,
    bg: '#282c34',
    fg: '#abb2bf',
    gutterBg: '#21252b',
    gutterFg: '#7c8594',
    border: '#353b45',
    activeLine: '#ffffff0c',
    activeGutterBg: '#2c313a',
    activeGutterFg: '#8cb2ff',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight navy',
    dark: true,
    bg: '#0d1526',
    fg: '#e2e8f0',
    gutterBg: '#111c33',
    gutterFg: '#8899b5',
    border: '#223254',
    activeLine: '#38bdf812',
    activeGutterBg: '#1a2c4f',
    activeGutterFg: '#7dd3fc',
  },
  forest: {
    id: 'forest',
    label: 'Forest slate',
    dark: true,
    bg: '#14211e',
    fg: '#e2ede9',
    gutterBg: '#192a26',
    gutterFg: '#8aa69c',
    border: '#27403a',
    activeLine: '#6ee7b712',
    activeGutterBg: '#1f3831',
    activeGutterFg: '#6ee7b7',
  },
}

const lightHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword], color: '#1d4ed8' },
    { tag: [tags.string, tags.character], color: '#046c4e' },
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#b53200' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#7c2d12' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#566070', fontStyle: 'italic' },
    { tag: [tags.tagName, tags.propertyName], color: '#1e40af' },
    { tag: [tags.attributeName], color: '#9a3412' },
    { tag: [tags.className, tags.typeName], color: '#6d28d9' },
    { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: '#0f172a' },
  ]),
)

const parchmentHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword], color: '#6a2c70' },
    { tag: [tags.string, tags.character], color: '#1e5e3b' },
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#9a3412' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#8a430c' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#635647', fontStyle: 'italic' },
    { tag: [tags.tagName, tags.propertyName], color: '#1c546e' },
    { tag: [tags.attributeName], color: '#8c3b19' },
    { tag: [tags.className, tags.typeName], color: '#5b3c7d' },
    { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: '#241f19' },
  ]),
)

const oneDarkAccessibleHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword], color: '#d89eff' },
    { tag: [tags.string, tags.character], color: '#98c379' },
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#7dd3fc' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#f0b878' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#a3afc4', fontStyle: 'italic' },
    { tag: [tags.tagName, tags.propertyName, tags.name], color: '#ff98a2' },
    { tag: [tags.attributeName], color: '#e5c07b' },
    { tag: [tags.className, tags.typeName], color: '#f0c674' },
    { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: '#7ec1ff' },
    { tag: [tags.variableName, tags.operator, tags.punctuation], color: '#d4dae4' },
  ]),
)

const midnightHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword], color: '#93c5fd' },
    { tag: [tags.string, tags.character], color: '#6ee7b7' },
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#fdba74' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#fca5a5' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#8fa3c0', fontStyle: 'italic' },
    { tag: [tags.tagName, tags.propertyName], color: '#7dd3fc' },
    { tag: [tags.attributeName], color: '#fcd34d' },
    { tag: [tags.className, tags.typeName], color: '#c4b5fd' },
    { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: '#f8fafc' },
  ]),
)

const forestHighlight = syntaxHighlighting(
  HighlightStyle.define([
    { tag: [tags.keyword, tags.operatorKeyword, tags.controlKeyword], color: '#86efac' },
    { tag: [tags.string, tags.character], color: '#fde68a' },
    { tag: [tags.regexp, tags.escape, tags.special(tags.string)], color: '#fdba74' },
    { tag: [tags.number, tags.bool, tags.null, tags.atom], color: '#fca5a5' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#8ea89f', fontStyle: 'italic' },
    { tag: [tags.tagName, tags.propertyName], color: '#67e8f9' },
    { tag: [tags.attributeName], color: '#f9a8d4' },
    { tag: [tags.className, tags.typeName], color: '#a7f3d0' },
    { tag: [tags.definition(tags.variableName), tags.function(tags.variableName)], color: '#f0fdf4' },
  ]),
)

export function resolveEditorTheme(choice: EditorThemeId, siteMode: ThemeMode): EditorThemeMeta {
  if (choice === 'auto') {
    if (siteMode === 'dark') return EDITOR_THEMES['one-dark']
    if (siteMode === 'reading') return EDITOR_THEMES.parchment
    return EDITOR_THEMES.light
  }
  return EDITOR_THEMES[choice]
}

export function buildEditorThemeExtension(meta: EditorThemeMeta): Extension[] {
  const chrome = EditorView.theme(
    {
      '&': { backgroundColor: meta.bg, color: meta.fg },
      '.cm-scroller': { backgroundColor: meta.bg, color: meta.fg },
      '.cm-content': { caretColor: meta.fg },
      '.cm-gutters': {
        backgroundColor: meta.gutterBg,
        color: meta.gutterFg,
        borderRight: `1px solid ${meta.border}`,
      },
      '.cm-activeLine': { backgroundColor: meta.activeLine },
      '.cm-activeLineGutter': {
        backgroundColor: meta.activeGutterBg,
        color: meta.activeGutterFg,
      },
      '.cm-cursor, .cm-dropCursor': { borderLeftColor: meta.fg },
    },
    { dark: meta.dark },
  )
  if (meta.id === 'one-dark') return [chrome, oneDarkAccessibleHighlight]
  if (meta.id === 'parchment') return [chrome, parchmentHighlight]
  if (meta.id === 'midnight') return [chrome, midnightHighlight]
  if (meta.id === 'forest') return [chrome, forestHighlight]
  return [chrome, lightHighlight]
}

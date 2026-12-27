import { useMemo } from 'react'
import CodeMirror from '@uiw/react-codemirror'
import { EditorView, tooltips } from '@codemirror/view'
import { css } from '@codemirror/lang-css'
import { html } from '@codemirror/lang-html'
import { javascript } from '@codemirror/lang-javascript'
import { yaml } from '@codemirror/lang-yaml'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

export default function Editor({
  file,
  value,
  onChange,
  dark,
}: {
  file: string
  value: string
  onChange: (s: string) => void
  dark: boolean
}) {
  const extensions = useMemo(() => {
    const lang = file.endsWith('.css')
      ? css()
      : file.endsWith('.html')
        ? html()
        : file.endsWith('.yml')
          ? yaml()
          : javascript({ jsx: true })
    const colors = dark
      ? ['#b499ff', '#7ae1b6', '#88c6ff', '#ffbf86', '#93a4bb', '#ff9caa']
      : ['#7731ac', '#006845', '#0c57b9', '#a34213', '#647187', '#b31b4f']
    const syntax = HighlightStyle.define([
      { tag: [tags.keyword, tags.controlKeyword, tags.modifier], color: colors[0] },
      { tag: [tags.string, tags.special(tags.string), tags.regexp, tags.attributeValue], color: colors[1] },
      {
        tag: [
          tags.function(tags.variableName),
          tags.typeName,
          tags.propertyName,
          tags.className,
          tags.attributeName,
        ],
        color: colors[2],
      },
      { tag: [tags.number, tags.bool, tags.atom, tags.unit], color: colors[3] },
      { tag: tags.comment, color: colors[4], fontStyle: 'italic' },
      { tag: [tags.tagName, tags.angleBracket, tags.operator, tags.heading], color: colors[5] },
    ])
    return [
      lang,
      syntaxHighlighting(syntax),
      EditorView.lineWrapping,
      tooltips({
        position: 'absolute',
        tooltipSpace(view) {
          const box = view.dom.getBoundingClientRect()
          return {
            left: box.left + 5,
            right: box.right - 5,
            top: Math.max(0, box.top + 5),
            bottom: Math.min(window.innerHeight, box.bottom - 5),
          }
        },
      }),
      EditorView.contentAttributes.of({ 'aria-label': 'Code editor', spellcheck: 'false' }),
      EditorView.theme(
        {
          '&': { height: '100%', fontSize: '13px', backgroundColor: 'var(--editor)', color: 'var(--text)' },
          '&.cm-focused': { outline: 'none' },
          '.cm-scroller': { fontFamily: 'var(--mono)', lineHeight: '1.74', overflow: 'auto' },
          '.cm-content': { padding: '14px 0', caretColor: 'var(--accent)' },
          '.cm-gutters': {
            backgroundColor: 'var(--editor)',
            color: 'var(--muted)',
            border: 'none',
            paddingRight: '5px',
          },
          '.cm-line': { paddingRight: '12px' },
          '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--wash)' },
          '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': {
            backgroundColor: 'var(--selected) !important',
          },
          '.cm-cursor': { borderLeftColor: 'var(--accent)' },
          '.cm-panels,.cm-tooltip': { backgroundColor: 'var(--surface)', color: 'var(--text)' },
          '.cm-tooltip.cm-tooltip-autocomplete': {
            borderColor: 'var(--border)',
            borderRadius: '7px',
            boxShadow: 'var(--shadow)',
            overflow: 'hidden',
          },
          '.cm-tooltip.cm-tooltip-autocomplete > ul': {
            minWidth: 'min(174px,60vw)',
            maxWidth: 'min(242px,70vw)',
            fontFamily: 'var(--mono)',
          },
          '.cm-tooltip-autocomplete ul li[aria-selected]': {
            background: 'var(--accent)',
            color: 'var(--surface)',
          },
        },
        { dark },
      ),
    ]
  }, [dark, file])
  return (
    <CodeMirror
      key={file}
      value={value}
      height="100%"
      className="cm-wrapper"
      extensions={extensions}
      theme="none"
      basicSetup={{
        highlightActiveLine: true,
        foldGutter: true,
        autocompletion: true,
        highlightSelectionMatches: true,
      }}
      onChange={onChange}
    />
  )
}

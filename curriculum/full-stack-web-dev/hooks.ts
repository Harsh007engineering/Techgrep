import { lesson, check as c, scenario as s } from './author'

export const hooks = [
  lesson({
    day: 38,
    title: 'Extract a reusable undo hook',
    style: 'Build from spec',
    runner: 'react',
    xray: 'react',
    preset: { memo: true },
    brief:
      'Two drawing panels need independent undo stacks. The current helper stores history outside React, so changes leak between panels and do not repaint.',
    goal: 'Build useHistory(initial) returning [value, push, undo]. Push a new value, undo one step at a time and preserve the initial value on extra undos. Keep panel histories separate.',
    experiment:
      'Type into both draft inputs. Observe that identical component logic still creates independent state for each instance.',
    predict: [
      'If two components call the same custom hook, what do they share?',
      'One implicit state instance',
      'The logic, with separate state per call',
      1,
      'A custom hook composes hooks. Each call occupies its own positions in the state sequence of its component.',
    ],
    under: [
      'Hooks depend on consistent call order. A custom hook can hold an array of snapshots in useState and return the last snapshot with a pair of editing functions.',
      'Push twice before undoing. If history disappears after a render, inspect local variables. If the other editor changes, look for a module-level array.',
      'A reusable hook exposes a behavior while keeping its internal data structure private. In a production editor cap retained history to bound memory use.',
    ],
    hints: [
      'Think of the current value as the top of a stack with a permanent bottom element.',
      'Put useState([initial]) inside useHistory. Append with a spread and undo with slice(0, -1) only when length exceeds one.',
      'Both operations are functional updates. Each panel gets one persistent stack and even a burst of edits applies in sequence.',
    ],
    starter: `import {useState} from 'react'
let stack = [0]
function useHistory(initial) {
  return [stack.at(-1), v => stack.push(v), () => stack.pop()]
}
function Canvas({id}) {
  const [n,push,undo] = useHistory(0)
  return <div id={id} className="flex gap-4 p-3">
    <output>{n}</output>
    <button onClick={() => push(n+1)}>Draw</button>
    <button onClick={undo}>Undo</button>
  </div>
}
export default function App() {
  return <><Canvas id="left"/><Canvas id="right"/></>
}`,
    solution: [
      ['let stack = [0]\n', ''],
      [
        '  return [stack.at(-1), v => stack.push(v), () => stack.pop()]',
        `  const [stack, set] = useState([initial])
  const push = value => set(rows => [...rows, value])
  const undo = () => set(rows =>
    rows.length > 1 ? rows.slice(0,-1) : rows
  )
  return [stack.at(-1), push, undo]`,
      ],
    ],
    checks: [
      s(
        'Successive draws repaint only their own panel',
        `await click('#left button');await click('#left button');return eq(all('output').map(n=>n.textContent),['2','0'])`,
      ),
      s(
        'Undo returns to the preceding value',
        `await click('#right button');await click('#left button:last-child');return eq(all('output').map(n=>n.textContent),['1','1'])`,
      ),
      s(
        'Undo beyond the initial snapshot is harmless',
        `await click('#left button:last-child');await click('#left button:last-child');return eq(text('#left output'),'0')&&eq(text('#right output'),'1')`,
      ),
    ],
  }),
  lesson({
    day: 39,
    title: 'Expose a scoped editor handle',
    style: 'Build from spec',
    runner: 'react',
    xray: 'react',
    brief:
      'A find toolbar needs to select a range in the second editor. The first matching textarea on the whole page is the wrong destination.',
    goal: 'Use the React 19 ref prop and useImperativeHandle to expose select(start, end) on Editor. Select only the requested substring in the addressed textarea. Keep both text values intact.',
    experiment:
      'Edit one draft and then the other. Compare the identity of each mounted input as the parent rerenders.',
    predict: [
      'Does assigning to ref.current schedule a component render?',
      'No, a ref stores a mutable value between renders',
      'Yes, every ref write updates the screen',
      0,
      'Refs hold data outside the render cycle. A DOM selection is an imperative browser operation, so it does not require rendering a new text value.',
    ],
    under: [
      'A component can receive a ref and publish a small imperative API. A private ref points at its actual DOM node. useImperativeHandle controls what the caller can see.',
      'Check selectionStart and selectionEnd directly. A global querySelector returns the first match and breaks as soon as there are two editors.',
      'Keep an imperative boundary small. Selection and scrolling are good candidates. Use state and props for content that determines what gets rendered.',
    ],
    hints: [
      'The parent needs one command and does not need the entire DOM node.',
      'Pass ref={node} into the textarea. Return an object with a select(a,b) method from useImperativeHandle and call node.current.setSelectionRange(a,b).',
      'Every mounted Editor owns its own node. React installs the scoped handle after mounting, so the button can address the intended instance precisely.',
    ],
    starter: `import {useRef, useImperativeHandle} from 'react'
function Editor({ref, initial}) {
  useImperativeHandle(ref, () => ({
    select() {
      document.querySelector('textarea').select()
    }
  }))
  return <textarea className="block border p-2" defaultValue={initial}/>
}
export default function App() {
  const first = useRef(null)
  const second = useRef(null)
  return <>
    <Editor ref={first} initial="Blue sky"/>
    <Editor ref={second} initial="Gold sand"/>
    <button id="sky" onClick={() => first.current.select(5,8)}>Select sky</button>
    <button id="sand" className="ml-4" onClick={() => second.current.select(5,9)}>Select sand</button>
  </>
}`,
    solution: [
      ['  useImperativeHandle', '  const node = useRef(null)\n  useImperativeHandle'],
      ['    select() {', '    select(start, end) {'],
      [
        "document.querySelector('textarea').select()",
        'node.current.focus()\n      node.current.setSelectionRange(start, end)',
      ],
      ['<textarea className', '<textarea ref={node} className'],
    ],
    checks: [
      s(
        'Select sand addresses only the second instance',
        `await click('#sand');const [a,b]=all('textarea');return eq(b.value.slice(b.selectionStart,b.selectionEnd),'sand')&&a.selectionStart===a.selectionEnd`,
      ),
      s(
        'The first instance selects its own requested range',
        `await click('#sky');const el=$('textarea');return eq([el.selectionStart,el.selectionEnd],[5,8])`,
      ),
      c(
        'No text was mutated to create the selection',
        `eq(all('textarea').map(n=>n.value),['Blue sky','Gold sand'])`,
      ),
    ],
  }),
  lesson({
    day: 40,
    title: 'Build a button variant contract',
    style: 'Refactor',
    runner: 'react',
    xray: 'layout',
    preset: { utilities: 'px-4 py-2 bg-blue-600 disabled:opacity-50 focus-visible:outline-2' },
    brief:
      'The design system currently accepts arbitrary colors and silently drops the disabled prop. A destructive-looking button can still fire while it says “Saving”.',
    goal: 'Use a complete Tailwind class map for primary (blue-600) and danger (red-600), falling back to primary. Forward click and disabled props, keep type button, 16px horizontal padding, 8px vertical padding and 50% disabled opacity.',
    experiment:
      'Compare px-4 and py-2 in the translator. Choose disabled and inspect the nested selector for disabled:opacity-50.',
    predict: [
      'Will Tailwind’s static source scanner reliably discover "bg-" + color + "-600"?',
      'Yes, it executes JavaScript first',
      'No, it expects complete class names',
      1,
      'A production build scans text for candidate utilities. This lab’s live compiler sees rendered classes too, so use explicit options that remain discoverable when you move to a static build.',
    ],
    under: [
      'A variant map separates semantic choices from the final utility strings. Complete strings are discoverable during compilation, and a fallback gives unknown variants defined behavior.',
      'Check the browser’s disabled property, then attempt an actual click. Low opacity and pointer styling alone do not disable keyboard activation.',
      'Design-system components should preserve native semantics. Limit styling inputs to supported combinations while forwarding necessary behavior to the underlying element.',
    ],
    hints: [
      'Treat the supported variants as a finite lookup table and let the native button enforce disabled behavior.',
      'Combine a base class string with styles[tone] ?? styles.primary. Forward disabled, use type="button" and add disabled:opacity-50.',
      'The two explicit classes survive static extraction. The native disabled attribute suppresses activation while the state variant supplies visible feedback.',
    ],
    starter: `import {useState} from 'react'
function Action({tone, disabled, children, onClick}) {
  return <button className={'p-1 text-white bg-' + tone + '-600'}
    onClick={onClick}>{children}</button>
}
export default function App({busy=true}) {
  const [n,set] = useState(0)
  return <div className="grid gap-2">
    <Action tone="primary">Save</Action>
    <Action tone="danger" disabled={busy}
      onClick={() => set(n+1)}>Delete</Action>
    <Action tone="other">Fallback</Action>
    <output>{n}</output>
  </div>
}`,
    solution: [
      [
        `  return <button className={'p-1 text-white bg-' + tone + '-600'}
    onClick={onClick}>{children}</button>`,
        `  const styles = {primary: 'bg-blue-600', danger: 'bg-red-600'}
  const base = 'px-4 py-2 text-white rounded-lg disabled:opacity-50'
  return <button type="button" disabled={disabled}
    className={base + ' ' + (styles[tone] ?? styles.primary)}
    onClick={onClick}>{children}</button>`,
      ],
    ],
    checks: [
      s(
        'Color variants match rendered Tailwind reference swatches',
        `const probe=document.createElement('div');probe.innerHTML='<i class="bg-blue-600"></i><i class="bg-red-600"></i>';$('#lab').append(probe);await delay(12);const colors=all('i').map(n=>css(n).backgroundColor);return colors[0]!==colors[1]&&eq(all('button').map(n=>css(n).backgroundColor),[colors[0],colors[1],colors[0]])`,
      ),
      c(
        'Every variant shares spacing and button semantics',
        `all('button').every(n=>n.type==='button'&&css(n).padding==='8px 16px')`,
      ),
      s(
        'Busy state dims the button and blocks clicks',
        `const d=all('button')[1];await click(d);return d.disabled&&css(d).opacity==='0.5'&&text('output')==='0'`,
      ),
      s(
        'Enabled state forwards the callback',
        `await render({busy:false});await click(all('button')[1]);return eq(text('output'),'1')`,
      ),
    ],
  }),
  lesson({
    day: 41,
    title: 'Compose a responsive media tile',
    style: 'Build from spec',
    runner: 'react',
    xray: 'layout',
    preset: {
      layout: 'auto',
      container: 420,
      utilities: '@container flex-col @md:flex-row min-w-0 truncate',
    },
    brief:
      'The same podcast item appears in a narrow queue and a large feature slot. A long episode title forces the page wider than the phone.',
    goal: 'Give each slot its own query container. Stack the article below 448px and align it horizontally at 448px or more. Keep the artwork 64px square, truncate long titles, and let the caller supply a trailing action.',
    experiment:
      'Set the viewport to 1000px, switch to @container, and move the inner handle across 448px without touching the viewport.',
    predict: [
      'Two siblings have different widths in the same viewport. Can a single viewport breakpoint give them different layouts?',
      'No, both see the same viewport',
      'Yes, md reads the closest parent',
      0,
      'An ordinary media query sees one viewport. Container variants allow the same component to respond to the individual space it receives.',
    ],
    under: [
      'The outer wrapper establishes a query container. Its child chooses direction based on inline size. A nested flex item with min-width: 0 gives the title room to truncate.',
      'Render a one-word title of 100 characters. If the art shrinks, inspect flex-shrink. If the parent overflows, inspect minimum width up the chain.',
      'Reusable components should adapt to the space allocated by the host. A trailing slot keeps the tile independent of the action a particular screen needs.',
    ],
    hints: [
      'A container cannot use its own query to style itself. Which node should own the measurement?',
      'Use @container on the wrapper and flex flex-col @md:flex-row on article. Try size-16 shrink-0, a min-w-0 body and truncate on h2.',
      'The wrapper establishes containment. The flex row allocates remaining width to a shrinkable title, while the artwork and optional action keep their intrinsic sizes.',
    ],
    starter: `function Episode({title, children}) {
  return <div className="slot">
    <article className="flex gap-3 bg-slate-100 p-3">
      <div className="art bg-blue-600 rounded-xl"></div>
      <div><h2>{title}</h2><p>42 min</p></div>
    </article>
  </div>
}
export default function App({title = 'Design for change'}) {
  return <main className="grid gap-3">
    <Episode title={title}><button>Play</button></Episode>
    <Episode title="Archive"/>
  </main>
}`,
    solution: [
      ['className="slot"', 'className="slot @container min-w-0"'],
      ['className="flex gap', 'className="flex flex-col @md:flex-row gap'],
      ['art bg', 'art size-16 shrink-0 bg'],
      ['<div><h2>', '<div className="min-w-0"><h2 className="truncate">'],
      ['    </article>', '      {children}\n    </article>'],
    ],
    checks: [
      s(
        'Neighboring slots respond to their own widths',
        `const [a,b]=all('.slot');a.style.width='447px';b.style.width='448px';return eq(all('article').map(e=>css(e).flexDirection),['column','row'])&&all('article').every(el=>css(el).display==='flex')`,
      ),
      s(
        'A very long title fits while art remains square',
        `await render({title:'W'.repeat(120)});const el=$('.slot');el.style.width='460px';return css('h2').textOverflow==='ellipsis'&&el.scrollWidth<=460&&$('.art').offsetWidth===64&&$('.art').offsetHeight===64`,
      ),
      c(
        'Only the first tile receives the Play action',
        `all('button').length===1&&text('article button')==='Play'&&!all('article')[1].querySelector('button')`,
      ),
    ],
  }),
  lesson({
    day: 42,
    title: 'Scope settings with Context',
    style: 'Build from spec',
    runner: 'react',
    xray: 'react',
    preset: { memo: true, inspect: 'context' },
    brief:
      'A document preview ignores the selected reading density. A second preview embedded inside it must always stay compact.',
    goal: 'Read Density in Reader, use the app’s mode for the outer provider and add an inner compact override around the pinned preview. Keep the outside reader on the default comfortable mode.',
    experiment:
      'Change the preferred language. Disable the inner provider and compare both memoized readers. Which value does the nested component inherit?',
    predict: [
      'Which context value does a nested consumer read?',
      'The first provider in the application',
      'The nearest matching provider above it',
      1,
      'Context flows downward from the closest provider. A default is used only when there is no matching provider above the consumer.',
    ],
    under: [
      'Context lets a parent supply a value to descendants through intermediate components. In React 19 the context object itself can be rendered as a provider with a value prop.',
      'Inspect the component tree, not DOM ancestry alone. A provider returned from a component cannot affect a useContext call already made at the top of that same component.',
      'Use Context for scoped values such as locale and theme. If high-frequency data feeds many independent selectors, consider an external store with granular subscriptions.',
    ],
    hints: [
      'Draw one boundary around the changing readers and a smaller one around the fixed exception.',
      'Replace the hard-coded mode with useContext(Density). Set the outer value to mode, then wrap only the pinned reader in <Density value="compact">.',
      'A reader outside both providers reaches the default. The pinned preview never sees a changed outer value because its closer boundary wins.',
    ],
    starter: `import {createContext, useContext, useState} from 'react'
const Density = createContext('comfortable')
function Reader({name}) {
  const mode = 'comfortable'
  return <p id={name} className={mode === 'compact' ? 'p-1' : 'p-4'}>
    {name}: {mode}
  </p>
}
export default function App() {
  const [mode,set] = useState('comfortable')
  return <>
    <button onClick={() => set(mode === 'compact'
      ? 'comfortable' : 'compact')}>Toggle density</button>
    <Density value="comfortable">
      <Reader name="live"/>
      <Reader name="pinned"/>
    </Density>
    <Reader name="outside"/>
  </>
}`,
    solution: [
      ["const mode = 'comfortable'", 'const mode = useContext(Density)'],
      ['<Density value="comfortable">', '<Density value={mode}>'],
      ['<Reader name="pinned"/>', '<Density value="compact"><Reader name="pinned"/></Density>'],
    ],
    checks: [
      c(
        'The nested preview starts compact while live starts comfortable',
        `eq(css('#pinned').padding,'4px')&&eq(css('#live').padding,'16px')`,
      ),
      s(
        'A settings change updates the subscribing reader',
        `await click('button');return text('#live').includes('compact')&&css('#live').padding==='4px'&&text('#outside').includes('comfortable')`,
      ),
      s(
        'Restoring the outer setting leaves the inner override intact',
        `await click('button');return eq(all('p').map(el=>css(el).padding),['16px','4px','16px'])`,
      ),
    ],
  }),
]

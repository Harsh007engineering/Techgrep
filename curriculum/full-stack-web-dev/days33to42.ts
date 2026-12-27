import type { Lesson } from '../../src/types'

export const days33to42: Lesson[] = [
  {
    day: 33,
    title: 'React components, JSX, props & composition',
    kind: 'Foundation',
    xray: 'react',
    topics: [
      'Components',
      'JSX compilation',
      'Props & destructuring',
      'Composition & slots',
      'Conditional rendering',
    ],
    minutes: 25,
    overview:
      'Learn how React turns plain JavaScript functions into reusable user interface building blocks. You will see what JSX compiles into behind the scenes, how data flows downward through props, and how composition with children and named slots keeps components flexible without turning them into tangled configuration objects.',
    objectives: [
      'Explain how a function component maps props to a description of UI using JSX.',
      'Describe the plain JavaScript element object that JSX compiles to under the hood.',
      'Pass data and event-bearing UI elements into components using destructured props and children.',
      'Render optional UI chrome conditionally so empty wrappers never appear in the DOM.',
    ],
    prerequisites:
      'Solid comfort with JavaScript functions, object destructuring, arrow functions, and basic HTML semantics.',
    sections: [
      {
        heading: 'Components are functions that describe UI',
        body: [
          'Think of a React component as a blueprint factory: you hand it inputs, and it returns a description of what should appear on screen. In modern React, every component is simply a JavaScript function whose name starts with a capital letter, such as Card or ReleaseBanner.',
          'The capital letter matters. When React sees a lowercase tag like <article>, it renders a real HTML element. When it sees an uppercase tag like <Card>, it calls your Card function instead. Each component must return a single root element, or wrap siblings inside an empty Fragment (<>...</>) when you do not want an extra wrapper div.',
        ],
        code: {
          label: 'A minimal function component',
          language: 'jsx',
          source: `function ReleaseBadge({ label }) {
  return <span className="rounded bg-blue-600 px-2 py-1 text-white">{label}</span>
}

export function Header() {
  return (
    <header>
      <h1>Changelog</h1>
      <ReleaseBadge label="v3.1" />
    </header>
  )
}`,
          explanation:
            'Header calls ReleaseBadge just like a custom HTML tag. React invokes ReleaseBadge({ label: "v3.1" }) and inserts its returned element description inside the header.',
        },
        points: [
          'Name components in PascalCase so React distinguishes them from built-in HTML tags.',
          'Keep rendering pure: given the same props, return the same UI without mutating external variables.',
          'Return one top-level node or group siblings with <>...</>.',
        ],
      },
      {
        heading: 'What JSX actually compiles to',
        body: [
          'JSX looks like HTML inside JavaScript, yet browsers cannot run JSX natively. Your bundler compiles every JSX tag into a JavaScript function call that produces a lightweight plain object describing the element—its type, its attributes (called props), and its nested children.',
          'Because JSX is JavaScript rather than an HTML string, a few attribute names follow JavaScript DOM property rules: class becomes className, for becomes htmlFor, and inline values go inside curly braces {}. Anything inside curly braces must be a JavaScript expression that evaluates to a value—such as a variable, ternary expression, or function call—never a standalone if statement.',
        ],
        code: {
          label: 'JSX and its compiled element object',
          language: 'js',
          source: `// What you write in JSX:
// <article className="p-4"><h2>3.1</h2></article>

// What the compiler roughly produces as a JavaScript object:
{
  type: 'article',
  props: {
    className: 'p-4',
    children: {
      type: 'h2',
      props: { children: '3.1' },
    },
  },
}`,
          explanation:
            'React does not concatenate HTML strings. It builds an object tree describing what the DOM should look like, then updates only the real DOM nodes that need to change.',
        },
        points: [
          'Every element tag must be closed explicitly, including self-closing tags like <img /> and <input />.',
          'Text inside tags becomes a string; nested tags become React element objects.',
        ],
      },
      {
        heading: 'Props, destructuring, and one-way data flow',
        body: [
          'Every attribute passed to a component is collected into a single props object passed as the function’s first argument. Most React developers destructure the keys right in the parameter list—function Card({ title, children, action })—so the component’s contract is visible on its very first line.',
          'Props flow strictly one way: from parent down to child. A component must treat props as read-only inputs and never reassign them. When a prop might be omitted, provide a JavaScript default value directly in the destructuring pattern, such as version = "3.1".',
        ],
        table: {
          columns: ['Prop pattern', 'Example usage', 'When to use it'],
          rows: [
            ['Data prop', '<Card title="3.1" />', 'Strings, numbers, booleans, or records that fill text and attributes.'],
            ['children slot', '<Card><p>Faster startup</p></Card>', 'Arbitrary main body markup supplied by the caller.'],
            ['Named JSX slot', '<Card action={<button>Read</button>} />', 'Secondary regions such as headers, icons, or footer controls.'],
            ['Optional slot', '{action && <footer>{action}</footer>}', 'Structural chrome that should disappear completely when omitted.'],
          ],
        },
      },
      {
        heading: 'Composition with children, named slots, and conditional rendering',
        body: [
          'When you nest JSX between <Card> and </Card>, React passes that nested element tree automatically as props.children. For <Card><p>Faster startup</p></Card>, children is the paragraph element object—not the literal string "<p>Faster startup</p>".',
          'Composition beats giant components packed with boolean flags like showButton or useEmphasis. By placing {children} in the body and accepting a named slot such as action, the shell owns spacing and semantics while the caller supplies content and even interactive buttons whose event handlers stay connected to the parent’s state. Guard optional wrapper elements with logical AND ({action && <footer>{action}</footer>}) so an Archive card without an action never renders an empty footer strip.',
        ],
        code: {
          label: 'Guarding an optional slot cleanly',
          language: 'jsx',
          source: `function Card({ title, children, action }) {
  return (
    <article className="rounded-xl bg-slate-100 p-4">
      <h2 className="font-bold">{title}</h2>
      <div>{children}</div>
      {action && <footer>{action}</footer>}
    </article>
  )
}`,
          explanation:
            'If action is undefined, null, or false, React skips rendering the entire <footer> element. When action is a <button>, the footer renders and preserves the button’s original onClick handler.',
        },
      },
    ],
    workedExample: {
      title: 'Compose reusable release cards',
      scenario:
        'A release notes page needs two panels sharing the exact same card shell: a current release with a paragraph and a "Mark read" button, and an Archive card with emphasized text and no button. Currently the card ignores its inputs and always renders an empty footer.',
      steps: [
        {
          label: 'Replace the hard-coded heading',
          detail: 'Swap the static "Preview" heading for {title} so parent props control each card’s title independently.',
          code: '<h2 className="font-bold">{title}</h2>',
          language: 'jsx',
        },
        {
          label: 'Render the nested body via children',
          detail: 'Put {children} inside the body wrapper so paragraphs, lists, or emphasis elements keep their real HTML semantics.',
          code: '<div>{children}</div>',
          language: 'jsx',
        },
        {
          label: 'Guard the optional footer',
          detail: 'Wrap <footer>{action}</footer> in {action && ...} so the Archive card outputs zero empty footer elements.',
          code: '{action && <footer>{action}</footer>}',
          language: 'jsx',
        },
        {
          label: 'Pass stateful actions from the parent',
          detail: 'Keep seen state in App and pass a <button> element into the action prop of only the current release card.',
          code: `<Card title={version} action={<button onClick={() => setSeen(true)}>{seen ? 'Read' : 'Mark read'}</button>}>
  <p>Faster startup</p>
</Card>`,
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Complete release cards app',
        language: 'jsx',
        source: `import { useState } from 'react'

function Card({ title, children, action }) {
  return (
    <article className="rounded-xl bg-slate-100 p-4">
      <h2 className="font-bold">{title}</h2>
      <div>{children}</div>
      {action && <footer>{action}</footer>}
    </article>
  )
}

export default function App({ version = '3.1' }) {
  const [seen, setSeen] = useState(false)
  return (
    <main className="grid gap-3">
      <Card
        title={version}
        action={
          <button onClick={() => setSeen(true)}>
            {seen ? 'Read' : 'Mark read'}
          </button>
        }
      >
        <p>Faster startup</p>
      </Card>
      <Card title="Archive">
        <em>Earlier releases</em>
      </Card>
    </main>
  )
}`,
      },
      result:
        'Updating version changes only the first card heading. Both <p> and <em> preserve their semantics, exactly one <footer> exists in the DOM, and clicking "Mark read" flips the button label to "Read".',
    },
    mistakes: [
      {
        title: 'Rendering empty wrapper elements for missing slots',
        why: 'Even when action is undefined, an unguarded <footer>{action}</footer> still mounts an empty landmark with padding or borders.',
        wrong: '<footer>{action}</footer>',
        right: '{action && <footer>{action}</footer>}',
        language: 'jsx',
        fix: 'Guard the entire semantic wrapper element so nothing enters the DOM when the slot is absent.',
      },
      {
        title: 'Accidentally rendering the number 0 with &&',
        why: 'JavaScript short-circuiting returns the left operand when it is falsy. For 0, React happily prints the digit "0" on screen.',
        wrong: '{items.length && <span>{items.length} items</span>}',
        right: '{items.length > 0 && <span>{items.length} items</span>}',
        language: 'jsx',
        fix: 'Convert numeric conditions to real booleans with > 0 or use a ternary expression.',
      },
      {
        title: 'Mutating props inside a component',
        why: 'Props are read-only snapshots owned by the parent. Assigning to them breaks predictability and fails in React’s strict checks.',
        wrong: `function Card(props) {
  props.title = props.title.toUpperCase()
  return <h2>{props.title}</h2>
}`,
        right: `function Card({ title }) {
  return <h2>{title.toUpperCase()}</h2>
}`,
        language: 'jsx',
        fix: 'Derive formatted values into new expressions or variables instead of modifying the props object.',
      },
    ],
    recap: [
      'React components are PascalCase JavaScript functions that accept props and return a UI description.',
      'JSX compiles into plain JavaScript element objects rather than raw HTML strings.',
      'Use curly braces {} for JavaScript expressions and className for CSS classes.',
      'Prefer composition via children and named JSX slots over long lists of boolean feature flags.',
      'Guard optional wrapper elements with boolean checks so omitted slots leave no empty chrome.',
    ],
    tasks: [
      {
        title: 'Build a reusable Notice component',
        prompt:
          'Create a Notice({ heading, children, dismiss }) component that renders a rounded <aside> with an <h3> heading, arbitrary body content, and an optional dismiss button wrapper.',
        steps: [
          'Destructure heading, children, and dismiss in the parameter list.',
          'Render heading inside <h3> and children inside a body <div>.',
          'Guard the dismiss button wrapper with {dismiss && <div>{dismiss}</div>}.',
          'Render one Notice with a Close button and a second Notice without one.',
        ],
        expected:
          'Both notices display their heading and rich body markup, while only the first notice renders the dismiss wrapper.',
        reference: {
          label: 'Notice reference solution',
          language: 'jsx',
          source: `function Notice({ heading, children, dismiss }) {
  return (
    <aside className="rounded-lg bg-amber-100 p-4">
      <h3 className="font-semibold">{heading}</h3>
      <div>{children}</div>
      {dismiss && <div className="mt-2">{dismiss}</div>}
    </aside>
  )
}`,
          note: 'Passing the button as a slot lets each screen decide what dismissing does without changing Notice.',
        },
      },
    ],
    questions: [
      {
        question: 'What does React pass as props.children for <Card><p>Hi</p></Card>?',
        options: [
          'The raw HTML string "<p>Hi</p>"',
          'A React element object representing the paragraph',
          'A live browser DOM node already attached to document.body',
          'An array containing the word "Hi" only',
        ],
        correct: 1,
        explanation:
          'JSX compiles nested tags into element description objects. The parent passes that paragraph element object through props.children, and Card decides where in its output to place it.',
      },
      {
        question: 'Why does JSX require className instead of HTML’s class attribute?',
        options: [
          'CSS stopped supporting the class selector in modern browsers',
          'class is a reserved JavaScript keyword and JSX maps to DOM element properties',
          'className enables inline Tailwind compilation automatically',
          'HTML does not allow multiple classes inside one attribute',
        ],
        correct: 1,
        explanation:
          'JSX compiles directly to JavaScript objects matching DOM properties, where class is a reserved language keyword and the corresponding DOM property is className.',
      },
      {
        question: 'What is rendered by {count && <p>{count}</p>} when count is 0?',
        options: [
          'Nothing is rendered in the DOM',
          'An empty <p></p> element',
          'The literal digit 0',
          'A runtime TypeError',
        ],
        correct: 2,
        explanation:
          'In JavaScript, 0 && expr evaluates to 0. React ignores false, null, and undefined, but it does render the number 0. Write count > 0 && ... to avoid printing stray zeros.',
      },
    ],
    xrayNote:
      'Open React X-Ray to inspect the component tree and each Card’s props snapshot. Edit a child’s draft state and compare it with a parent-driven render to see which component re-executes.',
    nextPreview:
      'Next in Day 34, you will store changing data with useState and learn why immutable updates keep renders and undo history reliable.',
  },
  {
    day: 34,
    title: 'State & immutable array/object updates',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'useState',
      'Render snapshots',
      'Object.is equality',
      'Immutable updates',
      'Structural sharing',
    ],
    minutes: 25,
    overview:
      'Props let parents configure a component, while state lets a component remember information that changes over time. In this lesson you will see why React treats every render as a frozen snapshot, how Object.is comparison detects changes, and how updating only the edited path with spread syntax preserves both reliable re-renders and untouched object identities.',
    objectives: [
      'Use useState to store interactive data that survives across renders.',
      'Explain why mutating an existing array or object reference can hide updates from React.',
      'Update one item inside an array immutably with .map() and object spread.',
      'Describe how structural sharing keeps untouched references equal for memoized children.',
    ],
    prerequisites:
      'Day 33 React components and props, plus JavaScript array methods (.map, .filter) and spread syntax (...).',
    sections: [
      {
        heading: 'State gives components memory across renders',
        body: [
          'A plain local variable declared inside a component resets every time React calls that function again, and changing it never tells React to repaint the screen. The useState hook solves both problems: it asks React to remember a value between renders and returns a setter function that schedules a fresh render with a new snapshot.',
          'Each render receives its own snapshot of state. While that render is running, the variable returned by useState behaves like a constant representing that moment in time. Calling the setter does not overwrite the local variable mid-function—it schedules the next render with the replacement value.',
        ],
        code: {
          label: 'Declaring state with useState',
          language: 'jsx',
          source: `import { useState } from 'react'

function Counter() {
  const [count, setCount] = useState(0)
  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  )
}`,
          explanation:
            'useState(0) initializes count to 0 on the first render only. Every click calls setCount with a new number, prompting React to run Counter again with the updated snapshot.',
        },
      },
      {
        heading: 'How Object.is decides whether state changed',
        body: [
          'When you call a state setter, React compares the previous value and the next value using Object.is. For primitives like numbers and strings, Object.is compares values (5 equals 5). For objects and arrays, Object.is compares memory references—not every nested property inside them.',
          'That is why mutating an array in place breaks React. If you find a task object, flip item.done = !item.done, and pass the exact same items array back to setItems, Object.is(oldItems, newItems) returns true. React assumes nothing changed and can skip re-rendering altogether—and worse, mutating the old array silently corrupts any undo history still pointing to it.',
        ],
        points: [
          'Reference equality checks take constant time regardless of array size.',
          'Mutating state destroys the previous snapshot needed for comparisons and undo stacks.',
          'Always pass a brand-new outer array or object reference along the path you changed.',
        ],
      },
      {
        heading: 'Immutable recipes for objects and arrays',
        body: [
          'Instead of modifying state in place, construct a replacement copy containing your change. Spread syntax ({ ...row, done: !row.done }) creates a new object with all existing properties copied and just done overwritten. Wrapping that inside items.map(...) creates a new array container while leaving non-matching rows untouched.',
          'You can catch accidental mutations immediately in tests by calling Object.freeze() on input arrays and objects before passing them to an updater helper—in strict mode, any in-place write throws a TypeError right at the offending line.',
        ],
        table: {
          columns: ['Operation', 'Avoid (mutates)', 'Use instead (immutable)'],
          rows: [
            ['Add item', 'items.push(next)', '[...items, next]'],
            ['Remove item', 'items.splice(index, 1)', 'items.filter(r => r.id !== id)'],
            ['Update one item', 'item.done = !item.done', 'items.map(r => r.id === id ? { ...r, done: !r.done } : r)'],
            ['Sort or reverse', 'items.sort()', '[...items].sort()'],
            ['Update object field', 'user.name = next', '{ ...user, name: next }'],
          ],
        },
      },
      {
        heading: 'Structural sharing keeps untouched branches cheap',
        body: [
          'Copying every nested object on every click sounds expensive until you discover structural sharing. When you toggle item 2 inside a list of 500 tasks, .map() builds one new array container and one new object for item 2, then reuses the exact same object references for the other 499 items.',
          'Because untouched rows keep identical references (oldItems[0] === newItems[0]), optimization tools like React.memo can skip re-rendering those 499 child components immediately without doing a slow deep comparison.',
        ],
        code: {
          label: 'Pure immutable toggle with structural sharing',
          language: 'js',
          source: `export function toggle(items, id) {
  return items.map(row =>
    row.id === id ? { ...row, done: !row.done } : row
  )
}

const before = [{ id: 1, title: 'Plan', done: false }, { id: 2, title: 'Ship', done: false }]
const after = toggle(before, 2)
console.log(before !== after, before[0] === after[0], before[1] !== after[1])`,
          explanation:
            'Only the array container and the matching row receive new references. Row 1 keeps its original identity, and the before snapshot stays completely intact.',
          output: 'true true true',
        },
      },
    ],
    workedExample: {
      title: 'Update one checklist item immutably',
      scenario:
        'A checklist calls toggle(items, id), which currently finds the row, mutates item.done in place, and returns the original array. The done counter fails to repaint and historical snapshots are overwritten.',
      steps: [
        {
          label: 'Create a new outer array with .map()',
          detail: 'Replace find-and-mutate with items.map(...) so every call returns a distinct array reference React recognizes immediately.',
          code: 'return items.map(row => ...)',
          language: 'js',
        },
        {
          label: 'Copy only the matching object',
          detail: 'When row.id === id, spread the existing row into a new object and invert done.',
          code: 'row.id === id ? { ...row, done: !row.done } : row',
          language: 'js',
        },
        {
          label: 'Return untouched rows as-is',
          detail: 'Leaving non-matching rows unmodified preserves their reference identity for structural sharing.',
          code: ': row',
          language: 'js',
        },
        {
          label: 'Wire toggle into a functional state update',
          detail: 'Pass rows => toggle(rows, i.id) to setItems so each click applies cleanly to the latest snapshot.',
          code: 'onClick={() => setItems(rows => toggle(rows, i.id))}',
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Fixed immutable checklist',
        language: 'jsx',
        source: `import { useState } from 'react'

export function toggle(items, id) {
  return items.map(row =>
    row.id === id ? { ...row, done: !row.done } : row
  )
}

export default function App() {
  const [items, setItems] = useState([
    { id: 1, title: 'Plan', done: false },
    { id: 2, title: 'Ship', done: false },
  ])
  return (
    <section>
      <output>{items.filter(i => i.done).length} done</output>
      {items.map(i => (
        <button
          key={i.id}
          className="block p-2 text-blue-700"
          onClick={() => setItems(rows => toggle(rows, i.id))}
        >
          {i.done ? '✓ ' : ''}
          {i.title}
        </button>
      ))}
    </section>
  )
}`,
      },
      result:
        'Clicking Plan and Ship updates the counter to "2 done", clicking Plan again returns to "1 done" with Ship still checked, the original array stays untouched, and unedited row objects preserve their exact references.',
    },
    mistakes: [
      {
        title: 'Mutating an item inside state and returning the same array',
        why: 'Object.is sees identical array references and can skip re-rendering while corrupting any previous snapshot saved for undo.',
        wrong: `const item = items.find(row => row.id === id)
if (item) item.done = !item.done
return items`,
        right: 'return items.map(row => row.id === id ? { ...row, done: !row.done } : row)',
        language: 'js',
        fix: 'Return a new array via .map() and copy only the edited object using spread syntax.',
      },
      {
        title: 'Calling .sort() or .reverse() directly on state',
        why: 'Both Array.prototype.sort and reverse rearrange the original array in place rather than returning a fresh copy.',
        wrong: 'setItems(items.reverse())',
        right: 'setItems([...items].reverse())',
        language: 'js',
        fix: 'Shallow-copy the array with [...items] before sorting or reversing.',
      },
      {
        title: 'Deep-cloning every row for a single-field edit',
        why: 'Deep cloning with structuredClone or JSON round-trips gives every untouched row a new identity, defeating React.memo checks.',
        wrong: `const copy = structuredClone(items)
copy.find(r => r.id === id).done = true`,
        right: 'const copy = items.map(r => r.id === id ? { ...r, done: true } : r)',
        language: 'js',
        fix: 'Use shallow structural sharing along the edited path instead of cloning untouched siblings.',
      },
    ],
    recap: [
      'Each React render sees an immutable snapshot of state returned by useState.',
      'React compares previous and next state with Object.is, checking references for arrays and objects.',
      'Mutating state in place can prevent re-renders and silently corrupt undo history.',
      'Use .map(), .filter(), and spread syntax to build new containers along only the edited path.',
      'Structural sharing preserves untouched object references so memoized children skip wasted work.',
    ],
    tasks: [
      {
        title: 'Implement an immutable renameItem helper',
        prompt:
          'Write renameItem(items, id, nextTitle) so it updates the title of one matching object without mutating the input array or replacing untouched rows.',
        steps: [
          'Call items.map() to produce a new array container.',
          'When row.id === id, return { ...row, title: nextTitle }.',
          'Otherwise return row directly to preserve its identity.',
          'Test with Object.freeze() on both the array and each object.',
        ],
        expected:
          'No error is thrown under Object.freeze(), only the targeted row receives a new identity, and its title matches nextTitle.',
        reference: {
          label: 'renameItem helper',
          language: 'js',
          source: `export function renameItem(items, id, nextTitle) {
  return items.map(row =>
    row.id === id ? { ...row, title: nextTitle } : row
  )
}`,
          note: 'Notice that this helper is pure, predictable, and easy to unit test outside React.',
        },
      },
    ],
    questions: [
      {
        question: 'What can happen if you mutate an array in state and pass that exact same reference back to setItems?',
        options: [
          'React automatically deep-compares every nested property',
          'React compares references with Object.is and can skip re-rendering',
          'React converts the array into a plain object',
          'React throws a compilation error during build',
        ],
        correct: 1,
        explanation:
          'React compares old and new state with Object.is. When the reference has not changed, React can bail out of rendering and the previous snapshot is lost.',
      },
      {
        question: 'After calling toggle(items, 5) on [{ id: 1 }, { id: 5, done: true }], what is true about the result next?',
        options: [
          'items === next and items[1] === next[1]',
          'items !== next, items[0] !== next[0], and items[1] !== next[1]',
          'items !== next, items[0] === next[0], and items[1] !== next[1]',
          'items === next because only a boolean flipped',
        ],
        correct: 2,
        explanation:
          'Structural sharing creates a new array container and copies only item 5. Item 1 stays the exact same object reference so unchanged consumers can skip work.',
      },
      {
        question: 'Which approach removes an item with id === target immutably?',
        options: [
          'items.splice(index, 1)',
          'delete items[index]',
          'items.filter(row => row.id !== target)',
          'items.pop()',
        ],
        correct: 2,
        explanation:
          '.filter() always returns a brand-new array containing only the rows that pass the test, leaving the original snapshot completely untouched.',
      },
    ],
    xrayNote:
      'In React X-Ray, enable React.memo and toggle a single row. Watch which child receives a new prop reference and which untouched row keeps its cached result.',
    nextPreview:
      'In Day 35, you will render dynamic lists with .map() and discover why stable keys keep local state attached to the right row across reorders.',
  },
  {
    day: 35,
    title: 'Rendering lists, reconciliation & stable keys',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'List rendering',
      'Reconciliation',
      'Stable keys',
      'Index key bugs',
      'DOM identity',
    ],
    minutes: 25,
    overview:
      'Rendering an array of data with .map() is straightforward—until rows get reordered, filtered, or prepended. This lesson explains how React matches list siblings across renders using element type and key, why array index keys scramble local input state, and how durable data IDs keep every draft and DOM node attached to its record.',
    objectives: [
      'Render dynamic lists by returning keyed elements from Array.prototype.map().',
      'Explain how React’s reconciliation algorithm uses element type plus key to match siblings.',
      'Diagnose why array index keys attach local state to positions rather than records.',
      'Choose stable, unique IDs and avoid duplicate names or random render-time keys.',
    ],
    prerequisites:
      'Day 34 state and immutable array updates.',
    sections: [
      {
        heading: 'Rendering arrays and what keys tell React',
        body: [
          'When a JSX expression evaluates to an array of elements—usually via rows.map(...)—React renders each element as a sibling. To track which item moved, changed, was inserted, or was removed on future renders, React asks for a key prop on the outermost element returned by each .map() callback.',
          'Think of key as a name tag worn by a sibling across renders. Importantly, key is reserved for React itself and is not passed into your component as props.key. If the component also needs the identifier, pass it separately as id={row.id} or inside row={row}.',
        ],
        code: {
          label: 'Returning keyed elements from .map()',
          language: 'jsx',
          source: `function TicketList({ rows }) {
  return (
    <ul>
      {rows.map(row => (
        <li key={row.id}>{row.name}</li>
      ))}
    </ul>
  )
}`,
          explanation:
            'Each <li> gets a unique, durable string key derived from row.id. Keys only need to be unique among siblings in the same list, not across the entire application.',
        },
      },
      {
        heading: 'How reconciliation matches siblings across renders',
        body: [
          'When state changes, React compares the previous element tree with the newly returned tree—a process called reconciliation. Among list siblings, React matches elements by checking two things: the component or tag type, and the key.',
          'When a sibling keeps the same type and key, React reuses the exact same component instance and DOM node, preserving its local useState values, focus, and text selection—even if the item moved to a different position. When a key disappears, React unmounts the old instance and discards its state; when a new key appears, React mounts a fresh instance with initial state.',
        ],
        points: [
          'Same type + same key: React moves and updates the existing instance, keeping state and DOM nodes.',
          'New key: React unmounts the old instance and mounts a brand-new one from scratch.',
          'Place key directly on the element returned inside .map(), not inside a child component’s JSX.',
        ],
      },
      {
        heading: 'Why array index keys scramble drafts on reorder',
        body: [
          'If you write key={index}, you are telling React that an item’s identity is its slot number rather than the record inside it. Suppose Lee starts at slot 0 and Jai starts at slot 1, and you type "Review" into Jai’s local draft input.',
          'Now reverse the list. Jai moves to slot 0 and Lee moves to slot 1—yet the keys are still 0 and 1! React thinks slot 0 simply changed its label prop from "Lee" to "Jai", so it leaves the blank draft stuck on Jai and moves "Review" onto Lee. Prepending a new row shifts every index down by one, scrambling every single input below it.',
        ],
        table: {
          columns: ['Action on [Lee, Jai]', 'With key={index}', 'With key={row.id}'],
          rows: [
            ['Initial render', '0: Lee (""), 1: Jai ("Review")', 'a: Lee (""), b: Jai ("Review")'],
            ['Reverse list', '0: Jai (""), 1: Lee ("Review") — scrambled!', 'b: Jai ("Review"), a: Lee ("") — preserved!'],
            ['Prepend new Lee', '0: new Lee (""), 1: Lee ("Review") — shifted!', 'new2: Lee (""), a: Lee ("Keep") — isolated!'],
          ],
        },
      },
      {
        heading: 'Comparing key candidates',
        body: [
          'A good key is both stable across renders and unique among its siblings. Database IDs or IDs generated once when a record is created (for example with crypto.randomUUID() inside an event handler) satisfy both rules.',
          'Never use a non-unique label like row.name as a key: two customers named "Lee" collide, causing React warnings and shared/dropped state. Equally bad is generating a random key during render with Math.random(), which guarantees every key changes on every render—forcing React to destroy and recreate every DOM node, losing focus and typed text immediately.',
        ],
        table: {
          columns: ['Key choice', 'Verdict', 'Why'],
          rows: [
            ['row.id', 'Best', 'Durable and unique even when rows reorder or share names.'],
            ['index', 'Static only', 'Safe only when items are never reordered, inserted, or deleted.'],
            ['row.name', 'Unsafe', 'Duplicate customer names collide and lose independent state.'],
            ['Math.random()', 'Broken', 'Changes every render, unmounting inputs and destroying focus.'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Keep drafts attached to their rows',
      scenario:
        'A support queue displays one Note component per ticket, each holding its own local draft state. Reversing the list or prepending another customer named "Lee" assigns typed notes to the wrong rows because the list uses key={index}.',
      steps: [
        {
          label: 'Identify the durable field on each record',
          detail: 'Every ticket already carries a unique id ("a", "b", and "new" + rows.length for prepended rows) even when names repeat.',
          code: "{ id: 'a', name: 'Lee' }",
          language: 'js',
        },
        {
          label: 'Replace the index key with row.id',
          detail: 'Remove the unused index parameter from rows.map and attach key={row.id} directly to <Note />.',
          code: '{rows.map(row => <Note key={row.id} row={row} />)}',
          language: 'jsx',
        },
        {
          label: 'Trace reverse and prepend',
          detail: 'When reversed, React moves node "b" (with its draft and original DOM <input>) to the top. When prepended, the new "Lee" gets key "new2" and starts blank.',
          code: "setRows([{ id: 'new' + rows.length, name: 'Lee' }, ...rows])",
          language: 'js',
        },
      ],
      solution: {
        label: 'Ticket queue with stable row keys',
        language: 'jsx',
        source: `import { useState } from 'react'

function Note({ row }) {
  const [draft, setDraft] = useState('')
  return (
    <label className="block my-2" data-id={row.id}>
      {row.name}
      <input
        className="border ml-2"
        value={draft}
        onChange={e => setDraft(e.target.value)}
      />
    </label>
  )
}

export default function App() {
  const [rows, setRows] = useState([
    { id: 'a', name: 'Lee' },
    { id: 'b', name: 'Jai' },
  ])
  return (
    <>
      <button id="reverse" onClick={() => setRows([...rows].reverse())}>
        Reverse
      </button>
      <button
        id="prepend"
        className="ml-4"
        onClick={() =>
          setRows([{ id: 'new' + rows.length, name: 'Lee' }, ...rows])
        }
      >
        Prepend
      </button>
      {rows.map(row => (
        <Note key={row.id} row={row} />
      ))}
    </>
  )
}`,
      },
      result:
        'Reversing moves the exact original <input> DOM node and keeps "Review" attached to Jai. Prepending a second customer named "Lee" creates a fresh blank input without overwriting the existing Lee’s "Keep" draft.',
    },
    mistakes: [
      {
        title: 'Using array index on a reorderable or prependable list',
        why: 'Position numbers shift when items move, so local component state sticks to the wrong row.',
        wrong: '{rows.map((row, index) => <Note key={index} row={row} />)}',
        right: '{rows.map(row => <Note key={row.id} row={row} />)}',
        language: 'jsx',
        fix: 'Key items by a stable identifier stored on the record itself.',
      },
      {
        title: 'Generating random keys during render',
        why: 'A new key on every render tells React the old element vanished and forces a full unmount and remount, wiping drafts and focus.',
        wrong: '{rows.map(row => <Note key={Math.random()} row={row} />)}',
        right: '{rows.map(row => <Note key={row.id} row={row} />)}',
        language: 'jsx',
        fix: 'Generate IDs once when creating data (inside handlers or on the server), never inside JSX render code.',
      },
      {
        title: 'Placing key inside the child component instead of inside .map()',
        why: 'React inspects keys at the sibling array boundary where elements are created.',
        wrong: `function Note({ row }) {
  return <label key={row.id}>{row.name}</label>
}
// Caller: rows.map(row => <Note row={row} />)`,
        right: `function Note({ row }) {
  return <label>{row.name}</label>
}
// Caller: rows.map(row => <Note key={row.id} row={row} />)`,
        language: 'jsx',
        fix: 'Move key={row.id} onto the <Note /> element directly inside rows.map().',
      },
    ],
    recap: [
      'Keys help React identify sibling elements across renders during reconciliation.',
      'Matching type plus key lets React move existing component instances, state, and DOM nodes intact.',
      'Array index keys bind state to slot positions and scramble inputs when lists reorder or prepend.',
      'Duplicate display labels cause key collisions; random render-time keys remount DOM nodes every render.',
      'Place a durable data ID key directly on the element returned from .map().',
    ],
    tasks: [
      {
        title: 'Audit a dynamic checklist for key stability',
        prompt:
          'Take a list of editable task rows containing { id, label }, replace index keys with stable IDs, and add a Move-to-top action that preserves typed drafts.',
        steps: [
          'Assign key={task.id} directly on the returned <TaskRow /> inside .map().',
          'Add a button that moves the clicked task to index 0 using an immutable copy.',
          'Type unique drafts into two rows and trigger Move-to-top.',
          'Prepend a new row that reuses an existing label string with a unique id.',
        ],
        expected:
          'Each typed draft stays attached to its original task row, and the newly prepended duplicate label opens with an empty draft.',
        reference: {
          label: 'Move-to-top immutable helper',
          language: 'js',
          source: `function moveToTop(tasks, id) {
  const target = tasks.find(t => t.id === id)
  if (!target) return tasks
  return [target, ...tasks.filter(t => t.id !== id)]
}`,
          note: 'Combining an immutable reorder with key={task.id} preserves both the DOM node and its local state.',
        },
      },
    ],
    questions: [
      {
        question: 'When item B moves from index 1 to index 0 in a list keyed by array index, what happens to item B’s local state?',
        options: [
          'React searches by visible text and moves B’s state automatically',
          'Item B can inherit the local state that previously belonged to index 0',
          'React deletes the entire list and resets every row',
          'React merges both rows’ state objects together',
        ],
        correct: 1,
        explanation:
          'Keys identify siblings across renders. An index key ties identity to position, so when B moves into position 0, React reuses position 0’s old component instance and state.',
      },
      {
        question: 'Why does key={Math.random()} hurt inputs inside a rendered list?',
        options: [
          'Math.random() is forbidden inside JSX curly braces',
          'It creates identical keys for adjacent siblings',
          'Every render assigns a brand-new key, unmounting and remounting DOM nodes and wiping drafts',
          'It sorts the list randomly on every click',
        ],
        correct: 2,
        explanation:
          'When keys change on every render, React treats every sibling as deleted and replaced, throwing away component state, input focus, and typed text.',
      },
      {
        question: 'Where must you place the key prop when rendering <Note /> inside rows.map()?',
        options: [
          'On the <Note key={row.id} row={row} /> element inside .map()',
          'On the root <label> element inside Note’s return statement',
          'On the parent <section> surrounding rows.map()',
          'Inside useState inside Note',
        ],
        correct: 0,
        explanation:
          'Keys always belong on the outermost JSX element returned directly from the array callback so React can match siblings within that list.',
      },
    ],
    xrayNote:
      'In React X-Ray, turn Index keys on, edit a draft note, and reverse the queue. Turn Index keys off and repeat to watch the draft and DOM node follow the record.',
    nextPreview:
      'Next in Day 36, you will examine how React batches state updates and how functional updater queues prevent lost increments and stale closures.',
  },
  {
    day: 36,
    title: 'State batching & functional updater queues',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'Event batching',
      'Render snapshots',
      'Stale closures',
      'Functional updaters',
      'Pure updaters',
    ],
    minutes: 20,
    overview:
      'Calling setCount(count + 1) three times inside one click handler surprises nearly every beginner by adding only 1. This lesson reveals how React batches updates, why async handlers trap stale closures, and how passing a pure updater function (previous => previous + 1) lets React chain every update safely in sequence.',
    objectives: [
      'Explain why multiple direct setCount(count + 1) calls inside one event handler produce one increment.',
      'Use functional updater callbacks so queued updates build on each intermediate result.',
      'Prevent stale closure overwrites after await or timer delays.',
      'Keep updater functions pure so React can invoke them reliably in development and production.',
    ],
    prerequisites:
      'Day 34 state snapshots and JavaScript closures and async/await.',
    sections: [
      {
        heading: 'Why calling setCount(count + 1) three times adds only 1',
        body: [
          'React does not re-render halfway through an event handler. Instead, it waits until all code in your handler finishes, processes every queued state update in one batch, and renders once—a technique called batching.',
          'Because count is a fixed snapshot from the render that created the handler (say, 0), calling setCount(count + 1) three times actually executes setCount(0 + 1), setCount(0 + 1), setCount(0 + 1). You queued three identical instructions saying "replace state with 1", so the next render displays 1 instead of 3.',
        ],
        code: {
          label: 'Direct replacement reads the same snapshot three times',
          language: 'jsx',
          source: `function addThreeBroken() {
  setCount(count + 1) // queues: replace with 1 (since count === 0)
  setCount(count + 1) // queues: replace with 1
  setCount(count + 1) // queues: replace with 1
}`,
          explanation:
            'Even though three setter calls run back to back, none of them changes the local count variable inside this render snapshot.',
        },
      },
      {
        heading: 'Chaining updates with functional updater queues',
        body: [
          'When the next state depends on the previous state, pass a function instead of a value: setCount(previous => previous + 1). React adds that function to a queue and waits until the next render begins.',
          'During processing, React walks the queue from top to bottom, handing each updater function the return value left by the step before it. Starting from 0, three queued updaters receive 0, then 1, then 2, returning a final count of 3.',
        ],
        table: {
          columns: ['Queue entry (starting from 0)', 'State passed in', 'Result returned'],
          rows: [
            ['1st: previous => previous + 1', '0', '1'],
            ['2nd: previous => previous + 1', '1', '2'],
            ['3rd: previous => previous + 1', '2', '3'],
            ['Final rendered count', '—', '3'],
          ],
        },
      },
      {
        heading: 'Defeating stale closures after await',
        body: [
          'Closures remember the variables from the exact render in which the function was created. Inside an async function that pauses on await wait(), the user might click "Add three" while the promise is still pending, advancing the screen from 0 to 3.',
          'When the promise finally resolves, a naive setCount(count + 1) still remembers the old count (0) from when the async call began, overwriting 3 back down to 1! Switching to setCount(previous => previous + 1) delegates the read to React at commit time, so the delayed increment adds 1 onto 3 and produces 4.',
        ],
        code: {
          label: 'Safe delayed update using an updater function',
          language: 'jsx',
          source: `const increment = () => setCount(previous => previous + 1)

async function queue() {
  await wait()
  increment() // reads React's latest queued value, not the old snapshot
}`,
          explanation:
            'When wait() finishes after intervening clicks, React feeds 3 into increment’s updater and cleanly computes 4.',
        },
      },
      {
        heading: 'Keep updater functions pure',
        body: [
          'React requires updater functions to be pure: given the same previous input, return the next state without mutating outer variables, calling fetch, or triggering logs. In development Strict Mode, React may intentionally execute an updater twice to verify that running it again causes no side effects.',
          'Whenever you need a side effect such as playing a sound or sending an analytics event, run it in the event handler itself—not inside the updater callback passed to setState.',
        ],
        points: [
          'Pass a value when replacing state outright (setMode("dark")).',
          'Pass an updater function whenever computing next state from previous state.',
          'Never mutate arrays, objects, or external counters inside previous => ... .',
        ],
      },
    ],
    workedExample: {
      title: 'Queue state updates safely',
      scenario:
        'A counter app exposes "Add three" (currently adding only 1) and "Queue one" (which waits on a promise before adding 1). If the user triggers "Queue one" and clicks "Add three" before the promise resolves, the delayed call wipes out the intervening clicks.',
      steps: [
        {
          label: 'Define a functional increment helper',
          detail: 'Change setCount(count + 1) inside increment to a functional updater so every call reads React’s queued state.',
          code: 'const increment = () => setCount(previous => previous + 1)',
          language: 'jsx',
        },
        {
          label: 'Reuse increment inside addThree',
          detail: 'Calling increment() three times pushes three pure updater functions into the same event batch.',
          code: `function addThree() {
  increment()
  increment()
  increment()
}`,
          language: 'jsx',
        },
        {
          label: 'Reuse increment after await',
          detail: 'Replace the stale setCount(count + 1) inside queue() with increment() so delayed resolution composes with edits made during the wait.',
          code: `async function queue() {
  await wait()
  increment()
}`,
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Safe batched and async counter',
        language: 'jsx',
        source: `import { useState } from 'react'

export default function App({ wait = () => delay(800) }) {
  const [count, setCount] = useState(0)
  const increment = () => setCount(previous => previous + 1)

  function addThree() {
    increment()
    increment()
    increment()
  }

  async function queue() {
    await wait()
    increment()
  }

  return (
    <div className="flex gap-4">
      <output>{count}</output>
      <button id="add" onClick={addThree}>
        Add three
      </button>
      <button id="queue" onClick={queue}>
        Queue one
      </button>
    </div>
  )
}`,
      },
      result:
        'Clicking "Add three" adds exactly 3 every time. Clicking "Queue one", then clicking "Add three", and finally resolving the promise leaves the count at 4 instead of overwriting the intervening clicks.',
    },
    mistakes: [
      {
        title: 'Stacking direct value replacements in one handler',
        why: 'Every call reads the exact same snapshot variable, so the last identical replacement wins.',
        wrong: `setCount(count + 1)
setCount(count + 1)
setCount(count + 1)`,
        right: `setCount(p => p + 1)
setCount(p => p + 1)
setCount(p => p + 1)`,
        language: 'js',
        fix: 'Use a functional updater whenever calling a setter multiple times in one turn.',
      },
      {
        title: 'Reading state after await',
        why: 'The async function closes over the count from when the click started, ignoring any updates committed while awaiting.',
        wrong: `async function queue() {
  await wait()
  setCount(count + 1)
}`,
        right: `async function queue() {
  await wait()
  setCount(previous => previous + 1)
}`,
        language: 'js',
        fix: 'Delegate reading the latest state to React via a functional updater.',
      },
      {
        title: 'Performing side effects inside an updater',
        why: 'React may call updater functions twice in development Strict Mode, duplicating logs or corrupting external objects.',
        wrong: `setItems(prev => {
  prev.push(next)
  return prev
})`,
        right: 'setItems(prev => [...prev, next])',
        language: 'js',
        fix: 'Keep updaters pure and return new immutable values.',
      },
    ],
    recap: [
      'React batches multiple state updates inside an event handler into a single re-render.',
      'Direct values like setCount(count + 1) read a frozen snapshot from the render that created the handler.',
      'Functional updaters (previous => ...) receive each intermediate result in the queue.',
      'Async handlers after await capture stale closures unless they delegate reads via an updater function.',
      'Keep updater functions pure so Strict Mode and concurrent replays stay safe.',
    ],
    tasks: [
      {
        title: 'Trace a mixed update queue',
        prompt:
          'Predict the final value of n starting from 0 when a click handler executes: setN(n + 5); setN(x => x + 1); setN(x => x * 2); — then rewrite the first call if you want a previous click’s count preserved.',
        steps: [
          'Evaluate n + 5 using snapshot 0 -> queues replacement value 5.',
          'Feed 5 into x => x + 1 -> returns 6.',
          'Feed 6 into x => x * 2 -> returns 12.',
          'Verify how starting from snapshot 10 changes the outcome with setN(x => x + 5) vs setN(n + 5).',
        ],
        expected:
          'From 0 the final rendered count is 12. With an intervening update before resolution, setN(x => x + 5) keeps that edit while setN(n + 5) overwrites it.',
        reference: {
          label: 'Additive queue version',
          language: 'js',
          source: `function applyBonus() {
  setN(x => x + 5)
  setN(x => x + 1)
  setN(x => x * 2)
}`,
          note: 'Making every dependent step an updater guarantees earlier queued edits are never discarded.',
        },
      },
    ],
    questions: [
      {
        question: 'If count is 2, what does calling setCount(count + 1) three times inside one click handler produce?',
        options: [
          '5',
          '3',
          '6',
          '2',
        ],
        correct: 1,
        explanation:
          'count stays frozen at 2 throughout the event handler, so all three calls queue the replacement value 3. React renders once with 3.',
      },
      {
        question: 'Why does setCount(previous => previous + 1) prevent losing clicks after an await?',
        options: [
          'It blocks the user from clicking buttons while waiting',
          'It converts React state into a synchronous global variable',
          'It lets React pass the latest queued value when applying the update instead of using a stale closure variable',
          'It cancels earlier state updates automatically',
        ],
        correct: 2,
        explanation:
          'A closure captured before await sees an outdated snapshot. Passing an updater function tells React to supply the freshest state value at processing time.',
      },
      {
        question: 'Which statement is true about functional updater callbacks passed to setState?',
        options: [
          'They should mutate the previous array for better speed',
          'They should be pure and avoid side effects like logging or network calls',
          'They are only allowed inside async functions',
          'They bypass React’s batching mechanism',
        ],
        correct: 1,
        explanation:
          'React expects updaters to be pure functions of previous state. In development Strict Mode, React may invoke them twice to expose hidden side effects.',
      },
    ],
    xrayNote:
      'In React X-Ray, click "Queue vote +1" and immediately click a normal vote. Toggle Functional updater on and compare the final counts to watch the queue replay.',
    nextPreview:
      'In Day 37, you will synchronize React components with external systems using useEffect, dependency arrays, and cleanup functions.',
  },
  {
    day: 37,
    title: 'Side effects, dependencies & useEffect cleanup',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'useEffect lifecycle',
      'Dependency array',
      'Cleanup functions',
      'Subscriptions',
      'External systems',
    ],
    minutes: 30,
    overview:
      'Rendering should stay pure, yet real apps talk to chat sockets, browser event listeners, timers, and third-party widgets. This lesson shows how useEffect synchronizes a mounted component with external systems, what each dependency array shape means, and why returning a cleanup function keeps subscriptions leak-free when props change or components unmount.',
    objectives: [
      'Explain when useEffect runs relative to rendering and committing DOM updates.',
      'Compare omitted, empty ([]), and populated ([room, subscribe]) dependency arrays.',
      'Return a cleanup function to disconnect obsolete subscriptions before re-running or unmounting.',
      'Recognize work that belongs in render or event handlers instead of useEffect.',
    ],
    prerequisites:
      'Day 34 state, Day 36 closures, and basic familiarity with callbacks and browser events.',
    sections: [
      {
        heading: 'Effects synchronize with external systems',
        body: [
          'Component render functions must focus strictly on returning JSX from props and state. Tasks that reach outside React—opening a WebSocket, subscribing to a chat room, registering window listeners, starting a timer, or updating document.title—are side effects.',
          'useEffect lets you run that synchronization code after React commits the DOM update to the screen. Think of an effect not as "run when X happens once", but as "keep this external resource synchronized with these props and state for as long as the component stays mounted".',
        ],
        code: {
          label: 'Basic effect structure',
          language: 'jsx',
          source: `useEffect(() => {
  const stop = subscribe(room)
  return () => {
    stop()
  }
}, [room, subscribe])`,
          explanation:
            'After commit, React runs the setup function. Returning a cleanup function hands React the exact recipe to undo that one setup later.',
        },
      },
      {
        heading: 'Dependency array rules',
        body: [
          'The second argument to useEffect is the dependency array. It tells React which reactive values (props, state, or functions derived inside the component) the effect reads so React knows when synchronization has gone stale. React compares each dependency to its previous value using Object.is.',
          'Always list every reactive value your effect reads. Leaving out room freezes the subscription on the initial channel forever; omitting the array altogether forces a disconnect and reconnect after every unrelated repaint. Also watch function props like subscribe: if a parent creates a brand-new inline function every render, React sees a changed reference and reconnects.',
        ],
        table: {
          columns: ['Dependency array', 'When setup runs', 'Typical pitfall'],
          rows: [
            ['Omitted (no 2nd arg)', 'After every single render commit', 'Duplicate subscriptions or wasted churn on unrelated state updates.'],
            ['[] (empty array)', 'Once after mount (cleanup on unmount)', 'Stale closures if the effect actually reads props or state.'],
            ['[room, subscribe]', 'After mount and whenever room or subscribe changes', 'Must include every reactive value read inside the effect body.'],
          ],
        },
      },
      {
        heading: 'Cleanup functions and exact execution order',
        body: [
          'Every subscription, observer, or timer is a resource with a lifetime. Return a cleanup function from useEffect—do not invoke it yourself during setup! If subscribe(room) already returns an unsubscribe function, return subscribe(room) directly.',
          'When room changes from "news" to "dev", React follows a strict order: first it commits the UI for "dev", then it runs the previous cleanup for "news" (-news), and only then does it run the new setup for "dev" (+dev). When the component unmounts, React runs the final cleanup (-dev). In development Strict Mode, React intentionally runs setup, cleanup, and setup once on mount to prove your cleanup restores a clean slate.',
        ],
        points: [
          'Cleanup order on dependency change: commit new UI -> cleanup old effect -> setup new effect.',
          'Cleanup on unmount releases the last active subscription so zero listeners leak.',
          'A setup -> cleanup -> setup cycle should always leave exactly one active resource.',
        ],
      },
      {
        heading: 'When you do not need useEffect',
        body: [
          'Beginners often reach for useEffect for everything, creating extra renders and tangled bugs. Two common tasks never need an effect: transforming data for display (compute derived values directly during render) and reacting to a specific user click (run the logic right inside the onClick handler).',
          'Reserve useEffect for genuine synchronization with something outside React’s render tree.',
        ],
      },
    ],
    workedExample: {
      title: 'Disconnect obsolete subscriptions',
      scenario:
        'A chat view calls subscribe(room) inside useEffect with no dependency array and no return statement. Clicking "Repaint" opens duplicate connections to the same room, switching rooms leaves old rooms connected, and unmounting leaks the last listener.',
      steps: [
        {
          label: 'Return the unsubscribe function',
          detail: 'subscribe(room) already returns a disconnect callback. Returning it hands cleanup control directly to React.',
          code: 'return subscribe(room)',
          language: 'js',
        },
        {
          label: 'Declare reactive dependencies',
          detail: 'Add [room, subscribe] so unrelated count updates keep the current room connected, while switching room or subscribe resynchronizes.',
          code: '}, [room, subscribe])',
          language: 'js',
        },
        {
          label: 'Verify lifecycle events',
          detail: 'Track connect (+) and disconnect (-) events: repaint produces [+news], changing room appends [-news, +dev], and unmount appends [-dev].',
          code: "['+news', '-news', '+dev', '-dev']",
          language: 'js',
        },
      ],
      solution: {
        label: 'Synchronized room subscription',
        language: 'jsx',
        source: `import { useEffect, useState } from 'react'

function connect(room) {
  console.log('Joined', room)
  return () => console.log('Left', room)
}

export default function App({ subscribe = connect }) {
  const [room, select] = useState('news')
  const [count, tap] = useState(0)

  useEffect(() => {
    return subscribe(room)
  }, [room, subscribe])

  return (
    <section className="grid gap-3">
      <strong>{room}</strong>
      <button id="room" onClick={() => select(room === 'news' ? 'dev' : 'news')}>
        Change room
      </button>
      <button id="tap" onClick={() => tap(count + 1)}>
        Repaint {count}
      </button>
    </section>
  )
}`,
      },
      result:
        'Unrelated repaints leave exactly one active connection. Switching to "dev" disconnects "news" before connecting "dev", and unmounting disconnects "dev" so joins and leaves match one-for-one.',
    },
    mistakes: [
      {
        title: 'Omitting the dependency array',
        why: 'Without a dependency array, the effect runs after every render, spamming duplicate subscriptions whenever unrelated state like count changes.',
        wrong: `useEffect(() => {
  return subscribe(room)
})`,
        right: `useEffect(() => {
  return subscribe(room)
}, [room, subscribe])`,
        language: 'jsx',
        fix: 'Explicitly list every reactive dependency the effect reads.',
      },
      {
        title: 'Calling cleanup immediately instead of returning it',
        why: 'Invoking the unsubscribe function right away tears down the subscription moments after starting it.',
        wrong: `useEffect(() => {
  const off = subscribe(room)
  off()
}, [room, subscribe])`,
        right: `useEffect(() => {
  const off = subscribe(room)
  return off
}, [room, subscribe])`,
        language: 'jsx',
        fix: 'Return the function reference itself so React invokes it at the right time.',
      },
      {
        title: 'Using [] when reading a changing prop or state value',
        why: 'An empty array prevents re-synchronization, leaving the user stuck on the initial room forever.',
        wrong: `useEffect(() => {
  return subscribe(room)
}, [])`,
        right: `useEffect(() => {
  return subscribe(room)
}, [room, subscribe])`,
        language: 'jsx',
        fix: 'Include room and subscribe in the dependency list.',
      },
    ],
    recap: [
      'useEffect runs after React commits the DOM to synchronize with external systems.',
      'No dependency array re-runs after every commit; [] runs once on mount; [a, b] re-runs when a or b changes.',
      'List every reactive prop, state value, or function used inside the effect body.',
      'Return a cleanup function (do not invoke it) to undo subscriptions, listeners, or timers.',
      'When dependencies change, React runs the previous cleanup before running the new setup.',
    ],
    tasks: [
      {
        title: 'Build a WindowWidth listener component',
        prompt:
          'Create a WindowWidth component that reads window.innerWidth, updates on browser resize events, and removes the listener cleanly on unmount.',
        steps: [
          'Initialize width state with () => window.innerWidth.',
          'Add a resize handler inside useEffect with an empty dependency array.',
          'Register window.addEventListener("resize", onResize).',
          'Return () => window.removeEventListener("resize", onResize) for cleanup.',
        ],
        expected:
          'Resizing the browser updates the displayed pixel width, and unmounting leaves zero dangling resize listeners.',
        reference: {
          label: 'WindowWidth component',
          language: 'jsx',
          source: `import { useEffect, useState } from 'react'

export function WindowWidth() {
  const [width, setWidth] = useState(() => window.innerWidth)

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return <output>{width}px</output>
}`,
          note: 'Passing the exact same onResize function reference to removeEventListener guarantees the listener is detached.',
        },
      },
    ],
    questions: [
      {
        question: 'When a dependency in useEffect changes, when does the previous cleanup function run?',
        options: [
          'Only when the browser tab closes',
          'Before the new setup effect runs for the updated dependencies',
          'Inside the parent component’s render function',
          'After the new effect completes its next async call',
        ],
        correct: 1,
        explanation:
          'React commits the updated UI, runs the old cleanup to release the obsolete resource, and then invokes the new setup effect with the new dependency values.',
      },
      {
        question: 'What happens when you omit the dependency array completely from useEffect?',
        options: [
          'The effect never runs',
          'The effect runs only once on mount',
          'The effect runs after every render commit, even for unrelated state updates',
          'React throws a hook validation error',
        ],
        correct: 2,
        explanation:
          'Without a dependency array, React has no list to compare and re-runs cleanup and setup after every commit.',
      },
      {
        question: 'Why does React Strict Mode run setup -> cleanup -> setup once on mount during development?',
        options: [
          'To measure browser network bandwidth',
          'To verify that cleanup reverses setup cleanly and catches missing unsubscribes early',
          'Because production React also mounts every component twice',
          'To pre-fetch data before user interaction',
        ],
        correct: 1,
        explanation:
          'Re-running the cycle in development surfaces leaked listeners, timers, and subscriptions right away before code ships.',
      },
    ],
    xrayNote:
      'In React X-Ray, switch chat rooms a few times and watch the active connection count. Compare the trace with and without cleanup to see -news execute right before +dev.',
    nextPreview:
      'Next in Day 38, you will package stateful logic into reusable custom hooks while keeping every component instance’s state isolated.',
  },
  {
    day: 38,
    title: 'Building reusable custom hooks',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'Custom hooks',
      'Rules of hooks',
      'Shared logic vs state',
      'useHistory hook',
      'API design',
    ],
    minutes: 25,
    overview:
      'When two components need the same stateful behavior—such as undo history, toggles, or keyboard shortcuts—copy-pasting hooks invites bugs. This lesson teaches you how to extract reusable custom hooks, why React’s Rules of Hooks depend on consistent call order, and why sharing a custom hook shares logic while giving every component call its own isolated state.',
    objectives: [
      'Extract stateful behavior into a reusable custom hook prefixed with "use".',
      'Explain why hooks must be called unconditionally at the top level to preserve call order.',
      'Prove that two components calling the same custom hook do not share state.',
      'Build useHistory(initial) with immutable push and guarded undo operations.',
    ],
    prerequisites:
      'Day 34 immutable array updates, Day 36 functional updaters, and Day 37 useEffect basics.',
    sections: [
      {
        heading: 'What a custom hook actually is',
        body: [
          'A custom hook is not a special React API—it is simply a JavaScript function whose name starts with use (like useHistory or useToggle) that calls built-in hooks such as useState or useEffect inside it.',
          'The "use" prefix is a strict convention understood by both humans and React’s linter. It signals that the function follows the Rules of Hooks and may manage stateful behavior on behalf of whichever component invokes it.',
        ],
        code: {
          label: 'Skeleton of a custom hook',
          language: 'jsx',
          source: `import { useState } from 'react'

export function useToggle(initial = false) {
  const [on, setOn] = useState(initial)
  const toggle = () => setOn(value => !value)
  return [on, toggle]
}`,
          explanation:
            'Any component can now call const [open, toggleOpen] = useToggle() instead of repeating the same useState and updater boilerplate.',
        },
      },
      {
        heading: 'The Rules of Hooks and consistent call order',
        body: [
          'Inside React, a component’s hooks are stored in an ordered list of slots for that specific mounted instance. React does not identify each hook by variable name—it matches the first hook call to slot 0, the second hook call to slot 1, and so on across every render.',
          'If you wrap a hook call inside an if statement, a loop, or an early return, skipping that call on one render shifts every later hook into the wrong slot and corrupts state. Always call hooks—including custom hooks—at the top level of a React component or another custom hook.',
        ],
        points: [
          'Call hooks only at the top level: never inside conditions, loops, nested callbacks, or event handlers.',
          'Call hooks only from React function components or custom hooks starting with use.',
          'Consistent order across renders guarantees every useState keeps its exact slot.',
        ],
      },
      {
        heading: 'Sharing logic, not state',
        body: [
          'A common beginner misconception is that two components calling useHistory(0) share one hidden history array. They do not! Each call to useHistory creates its own independent useState slot inside the calling component.',
          'Conversely, declaring let stack = [0] at the top of a module breaks both isolation and reactivity: both drawing panels mutate the exact same array, changes leak between panels, and React never knows when to re-render. Keeping stack inside useState([initial]) fixes both bugs immediately.',
        ],
        table: {
          columns: ['Storage location', 'Isolated per panel?', 'Triggers re-render?'],
          rows: [
            ['Module-level let stack = [0]', 'No — shared globally', 'No — React never notices writes'],
            ['Local var inside render', 'Yes', 'No — resets to [0] every render'],
            ['useState([initial]) inside useHistory', 'Yes — independent slot per call', 'Yes — schedules render on update'],
          ],
        },
      },
      {
        heading: 'Designing a clean custom hook contract',
        body: [
          'Think of a custom hook as a small boundary that hides its internal data structure. Callers of useHistory(initial) do not need to touch the stack array directly; they receive [stack.at(-1), push, undo]—just the current value and two clear operations.',
          'Returning a tuple like useState lets callers rename the values freely ([leftCount, pushLeft, undoLeft]). When a hook returns more than three fields, returning a plain object ({ value, push, undo, canUndo }) prevents callers from forgetting argument positions. Inside push and undo, use functional updates (rows => ...) so rapid bursts apply in sequence, and guard undo with rows.length > 1 ? rows.slice(0, -1) : rows so the initial snapshot can never disappear. In a production editor, cap the retained stack length so memory stays bounded.',
        ],
      },
    ],
    workedExample: {
      title: 'Extract a reusable undo hook',
      scenario:
        'Two drawing panels (<Canvas id="left" /> and <Canvas id="right" />) share a broken useHistory helper backed by a module-level let stack = [0]. Drawing on one panel leaks into the other and never triggers a repaint.',
      steps: [
        {
          label: 'Remove the module-level array',
          detail: 'Delete let stack = [0] and replace it with useState([initial]) inside useHistory so each mounted Canvas owns an isolated snapshot stack.',
          code: 'const [stack, set] = useState([initial])',
          language: 'jsx',
        },
        {
          label: 'Implement immutable push',
          detail: 'Append the new value inside a functional updater using array spread so rapid clicks never lose entries.',
          code: 'const push = value => set(rows => [...rows, value])',
          language: 'js',
        },
        {
          label: 'Implement guarded undo',
          detail: 'Drop the top element with slice(0, -1) only when length exceeds 1, leaving the initial snapshot intact on extra undos.',
          code: 'const undo = () => set(rows => (rows.length > 1 ? rows.slice(0, -1) : rows))',
          language: 'js',
        },
        {
          label: 'Return the current top value and controls',
          detail: 'Expose stack.at(-1) alongside push and undo so the stack implementation stays encapsulated.',
          code: 'return [stack.at(-1), push, undo]',
          language: 'js',
        },
      ],
      solution: {
        label: 'Two isolated panels using useHistory',
        language: 'jsx',
        source: `import { useState } from 'react'

function useHistory(initial) {
  const [stack, set] = useState([initial])
  const push = value => set(rows => [...rows, value])
  const undo = () =>
    set(rows => (rows.length > 1 ? rows.slice(0, -1) : rows))
  return [stack.at(-1), push, undo]
}

function Canvas({ id }) {
  const [n, push, undo] = useHistory(0)
  return (
    <div id={id} className="flex gap-4 p-3">
      <output>{n}</output>
      <button onClick={() => push(n + 1)}>Draw</button>
      <button onClick={undo}>Undo</button>
    </div>
  )
}

export default function App() {
  return (
    <>
      <Canvas id="left" />
      <Canvas id="right" />
    </>
  )
}`,
      },
      result:
        'Drawing twice on left shows ["2", "0"]. Drawing once on right and undoing left shows ["1", "1"]. Pressing Undo repeatedly on left stops cleanly at "0" while right remains "1".',
    },
    mistakes: [
      {
        title: 'Storing state in a module-level variable',
        why: 'Module variables live outside React, leak across every component instance, and fail to schedule re-renders when mutated.',
        wrong: `let stack = [0]
function useHistory() {
  return [stack.at(-1), v => stack.push(v), () => stack.pop()]
}`,
        right: `function useHistory(initial) {
  const [stack, set] = useState([initial])
  const push = v => set(rows => [...rows, v])
  const undo = () => set(rows => (rows.length > 1 ? rows.slice(0, -1) : rows))
  return [stack.at(-1), push, undo]
}`,
        language: 'js',
        fix: 'Move the stack into useState([initial]) inside the custom hook and update it immutably.',
      },
      {
        title: 'Calling a custom hook conditionally',
        why: 'Skipping a hook call on some renders breaks React’s slot ordering for every hook that follows it.',
        wrong: `if (enableUndo) {
  const [n, push, undo] = useHistory(0)
}`,
        right: `const [n, push, undo] = useHistory(0)
// Use enableUndo when choosing what to render or enable.`,
        language: 'js',
        fix: 'Always invoke hooks unconditionally at the top level and branch inside JSX or handlers instead.',
      },
      {
        title: 'Allowing undo to pop the initial value',
        why: 'Slicing an array of length 1 down to [] makes stack.at(-1) evaluate to undefined.',
        wrong: 'const undo = () => set(rows => rows.slice(0, -1))',
        right: 'const undo = () => set(rows => (rows.length > 1 ? rows.slice(0, -1) : rows))',
        language: 'js',
        fix: 'Guard undo with rows.length > 1 so the initial baseline stays protected.',
      },
    ],
    recap: [
      'A custom hook is a JavaScript function starting with "use" that composes built-in hooks.',
      'React tracks hooks by call order, so call them only at the top level of components or custom hooks.',
      'Custom hooks share stateful logic, never state—each invocation gets its own independent slots.',
      'Use functional updates and guarded slice(0, -1) to keep undo history pure and resilient.',
      'Encapsulate internal data structures so callers interact through a minimal, predictable return API.',
    ],
    tasks: [
      {
        title: 'Add a reset action and canUndo flag',
        prompt:
          'Extend useHistory(initial) to return an object { value, push, undo, reset, canUndo } so editors can disable the Undo button when at the initial snapshot.',
        steps: [
          'Compute canUndo directly from stack.length > 1 during render.',
          'Define reset = () => set([initial]).',
          'Return { value: stack.at(-1), push, undo, reset, canUndo }.',
          'Wire disabled={!history.canUndo} onto the Undo button in Canvas.',
        ],
        expected:
          'On initial load Undo is disabled. After Draw it enables, Undo returns to initial and disables again, and Reset jumps straight back to initial.',
        reference: {
          label: 'Object-style useHistory hook',
          language: 'jsx',
          source: `function useHistory(initial) {
  const [stack, set] = useState([initial])
  const push = value => set(rows => [...rows, value])
  const undo = () =>
    set(rows => (rows.length > 1 ? rows.slice(0, -1) : rows))
  const reset = () => set([initial])
  return {
    value: stack.at(-1),
    push,
    undo,
    reset,
    canUndo: stack.length > 1,
  }
}`,
          note: 'Notice canUndo is derived directly from stack length—no redundant state needed.',
        },
      },
    ],
    questions: [
      {
        question: 'If <Canvas id="left" /> and <Canvas id="right" /> both call useHistory(0), what do they share?',
        options: [
          'One shared history stack stored in module memory',
          'Only the hook logic—each call receives its own independent state',
          'The same setter function that repaints both panels together',
          'The initial snapshot reference only, which mutates across panels',
        ],
        correct: 1,
        explanation:
          'Custom hooks reuse logic, not state. Every component calling useHistory gets its own isolated useState slot in its fiber tree.',
      },
      {
        question: 'Why must hooks never be called inside an if statement or loop?',
        options: [
          'JavaScript forbids calling functions inside conditionals',
          'React tracks hooks by call order across renders; changing order shifts state slots',
          'Hooks run asynchronously inside loops',
          'React skips compiling functions that contain if statements',
        ],
        correct: 1,
        explanation:
          'React relies on every hook running in the exact same order on every render so each call lines up with its stored state slot.',
      },
      {
        question: 'What does rows.length > 1 ? rows.slice(0, -1) : rows guarantee?',
        options: [
          'Undo mutates the array in place for lower memory use',
          'Undo preserves the initial snapshot safely even when clicked repeatedly',
          'Undo clears the entire history stack back to empty',
          'Undo duplicates the top entry on the stack',
        ],
        correct: 1,
        explanation:
          'Guarding on length > 1 ensures at least one baseline entry remains in the array while returning a brand-new sliced array when stepping back.',
      },
    ],
    xrayNote:
      'In React X-Ray, update drafts in two sibling instances sharing the same hook and verify each component maintains its own separate state entry.',
    nextPreview:
      'In Day 39, you will step outside React’s render loop safely using useRef, React 19’s direct ref prop, and useImperativeHandle.',
  },
  {
    day: 39,
    title: 'Refs, React 19 ref prop & useImperativeHandle',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'useRef',
      'DOM refs',
      'React 19 ref prop',
      'useImperativeHandle',
      'Imperative handles',
    ],
    minutes: 25,
    overview:
      'Most React work is declarative: change state and let React update the DOM. Occasionally you need an imperative browser action—focusing an input, scrolling a panel, or selecting a text range. This lesson compares useRef with useState, shows how React 19 passes ref directly as a prop without forwardRef, and uses useImperativeHandle to expose a minimal, safe API.',
    objectives: [
      'Distinguish useRef from useState and explain why writing ref.current never triggers a re-render.',
      'Attach private refs to DOM nodes instead of calling global document.querySelector.',
      'Accept ref directly as a regular prop on function components in React 19.',
      'Scope the API exposed to parents using useImperativeHandle.',
    ],
    prerequisites:
      'Day 34 useState, Day 37 useEffect lifecycle, and Day 38 custom hooks.',
    sections: [
      {
        heading: 'useRef vs useState: mutable storage without re-rendering',
        body: [
          'Calling useRef(initialValue) returns a tiny plain object: { current: initialValue }. React hands back that exact same object on every render for the lifetime of the component.',
          'Unlike useState, assigning to ref.current mutates the box immediately and does not schedule a re-render. That makes refs ideal for values that must persist across renders without affecting displayed JSX—such as DOM element references, timer IDs, or the previous scroll position.',
        ],
        table: {
          columns: ['Tool', 'Persists across renders?', 'Triggers re-render on change?', 'Good for'],
          rows: [
            ['Local variable', 'No (resets every render)', 'No', 'Derived calculations inside one render.'],
            ['useRef(initial)', 'Yes ({ current })', 'No', 'DOM handles, interval IDs, imperative commands.'],
            ['useState(initial)', 'Yes (snapshot)', 'Yes', 'Anything that determines what appears on screen.'],
          ],
        },
      },
      {
        heading: 'Attaching private refs to DOM nodes',
        body: [
          'To grab a real HTML element rendered by React, create const node = useRef(null) and attach ref={node} to the JSX tag such as <textarea ref={node} />. After React commits the DOM, it sets node.current to that exact element; when the component unmounts, React resets node.current to null.',
          'Why not call document.querySelector("textarea")? Because global queries always return the first matching node on the page. The moment you render two <Editor /> components side by side, a toolbar button targeting the second editor wrongly selects text inside the first one. A private ref guarantees every instance addresses its own DOM node.',
        ],
        points: [
          'Read or call methods on node.current inside event handlers or effects, never during render.',
          'Every mounted component instance owns a completely independent ref object.',
        ],
      },
      {
        heading: 'Passing ref directly as a prop in React 19',
        body: [
          'In older React 18 codebases, function components could not receive a ref prop directly—you had to wrap them in a forwardRef((props, ref) => ...) helper. In React 19, that boilerplate is gone: ref is simply a regular prop you destructure right alongside your other props.',
          'When a parent writes <Editor ref={second} initial="Gold sand" />, React passes that ref directly into function Editor({ ref, initial }). You only need to know about forwardRef when reading legacy libraries.',
        ],
        code: {
          label: 'React 19 direct ref prop (no forwardRef needed)',
          language: 'jsx',
          source: `function Editor({ ref, initial }) {
  return <textarea ref={ref} defaultValue={initial} />
}`,
          explanation:
            'Forwarding a prop straight through is one line in React 19. When you want to restrict what the parent can do with that ref, pair it with useImperativeHandle.',
        },
      },
      {
        heading: 'Scoping imperative APIs with useImperativeHandle',
        body: [
          'Passing a raw <textarea> ref upward exposes dozens of DOM properties a parent should not touch—such as style, innerHTML, or remove(). Instead, keep const node = useRef(null) private inside Editor and pass the parent’s ref into useImperativeHandle.',
          'useImperativeHandle(ref, createHandle, dependencies?) installs whatever small object createHandle returns onto the parent’s ref.current. Exposing just select(start, end) creates a clean, minimal contract: parents can highlight a substring without coupling themselves to internal DOM structure. If the handle function reads changing props or state, pass them in the optional third dependency array.',
        ],
        code: {
          label: 'Exposing only select(start, end)',
          language: 'jsx',
          source: `useImperativeHandle(ref, () => ({
  select(start, end) {
    node.current.focus()
    node.current.setSelectionRange(start, end)
  },
}), [])`,
          explanation:
            'Now second.current only exposes select(start, end). It cannot overwrite styles or accidentally reach into the first editor.',
        },
      },
    ],
    workedExample: {
      title: 'Expose a scoped editor handle',
      scenario:
        'A find toolbar controls two <Editor /> instances ("Blue sky" and "Gold sand"). Clicking "Select sand" wrongly selects all text in the first editor because select() calls document.querySelector("textarea").select().',
      steps: [
        {
          label: 'Create a private textarea ref',
          detail: 'Add const node = useRef(null) inside Editor so each mounted instance stores its own DOM element.',
          code: 'const node = useRef(null)',
          language: 'jsx',
        },
        {
          label: 'Attach ref={node} to the textarea',
          detail: 'Connect the private ref to the rendered element without exposing the raw node to App.',
          code: '<textarea ref={node} className="block border p-2" defaultValue={initial} />',
          language: 'jsx',
        },
        {
          label: 'Accept start and end inside useImperativeHandle',
          detail: 'Replace querySelector with node.current.focus() and node.current.setSelectionRange(start, end).',
          code: `useImperativeHandle(ref, () => ({
  select(start, end) {
    node.current.focus()
    node.current.setSelectionRange(start, end)
  },
}))`,
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Two editors with scoped React 19 refs',
        language: 'jsx',
        source: `import { useRef, useImperativeHandle } from 'react'

function Editor({ ref, initial }) {
  const node = useRef(null)
  useImperativeHandle(ref, () => ({
    select(start, end) {
      node.current.focus()
      node.current.setSelectionRange(start, end)
    },
  }))
  return <textarea ref={node} className="block border p-2" defaultValue={initial} />
}

export default function App() {
  const first = useRef(null)
  const second = useRef(null)
  return (
    <>
      <Editor ref={first} initial="Blue sky" />
      <Editor ref={second} initial="Gold sand" />
      <button id="sky" onClick={() => first.current.select(5, 8)}>
        Select sky
      </button>
      <button
        id="sand"
        className="ml-4"
        onClick={() => second.current.select(5, 9)}
      >
        Select sand
      </button>
    </>
  )
}`,
      },
      result:
        'Clicking "Select sand" highlights strictly "sand" (indices 5 to 9) in the second textarea while the first editor’s selection remains collapsed. Clicking "Select sky" highlights indices 5 to 8 in the first editor, and neither text value is mutated.',
    },
    mistakes: [
      {
        title: 'Using document.querySelector inside a reusable component',
        why: 'Global DOM queries ignore component boundaries and always grab the first match on the page.',
        wrong: "document.querySelector('textarea').select()",
        right: `node.current.focus()
node.current.setSelectionRange(start, end)`,
        language: 'js',
        fix: 'Bind a private useRef to the element rendered by that specific component instance.',
      },
      {
        title: 'Expecting ref.current writes to repaint the UI',
        why: 'Refs live outside React’s render cycle; mutating current never tells React to re-run the component.',
        wrong: `const clicks = useRef(0)
return <button onClick={() => { clicks.current += 1 }}>{clicks.current}</button>`,
        right: `const [clicks, setClicks] = useState(0)
return <button onClick={() => setClicks(c => c + 1)}>{clicks}</button>`,
        language: 'jsx',
        fix: 'Store any value that must appear on screen in useState rather than useRef.',
      },
      {
        title: 'Exposing the raw DOM element when only one command is needed',
        why: 'Parents gain unrestricted access to internal markup, making later refactors fragile.',
        wrong: 'return <textarea ref={ref} defaultValue={initial} />',
        right: `const node = useRef(null)
useImperativeHandle(ref, () => ({
  select: (start, end) => {
    node.current.focus()
    node.current.setSelectionRange(start, end)
  },
}))
return <textarea ref={node} defaultValue={initial} />`,
        language: 'jsx',
        fix: 'Wrap the private ref with useImperativeHandle to publish only a small imperative contract.',
      },
    ],
    recap: [
      'useRef returns a persistent { current } object whose mutations never trigger re-renders.',
      'Use refs for DOM actions and non-visual values like timer IDs; use state for rendered output.',
      'Attach private refs instead of global document.querySelector so multiple instances never collide.',
      'In React 19, function components accept ref directly as a prop without forwardRef.',
      'Pair a private DOM ref with useImperativeHandle to expose a minimal, intentional command API.',
    ],
    tasks: [
      {
        title: 'Add a focusEnd command to Editor',
        prompt:
          'Extend Editor’s imperative handle with a focusEnd() method that focuses the textarea and places the caret at the end of its current value without exposing node.current.',
        steps: [
          'Keep node private inside Editor.',
          'Add focusEnd() to the object returned from useImperativeHandle.',
          'Read const end = node.current.value.length inside focusEnd().',
          'Call node.current.focus() followed by node.current.setSelectionRange(end, end).',
        ],
        expected:
          'Calling second.current.focusEnd() places a collapsed cursor right after "sand" while leaving the first editor unfocused.',
        reference: {
          label: 'Extended Editor handle',
          language: 'jsx',
          source: `useImperativeHandle(ref, () => ({
  select(start, end) {
    node.current.focus()
    node.current.setSelectionRange(start, end)
  },
  focusEnd() {
    const end = node.current.value.length
    node.current.focus()
    node.current.setSelectionRange(end, end)
  },
}))`,
          note: 'Reading node.current.value.length works cleanly even after the user types extra text into the uncontrolled textarea.',
        },
      },
    ],
    questions: [
      {
        question: 'Does assigning a new value to ref.current schedule a component re-render?',
        options: [
          'Yes, it works identically to calling a state setter',
          'No, a ref stores a mutable value outside the render cycle',
          'Yes, but only when the value is a number or string',
          'Only if the component uses React.memo',
        ],
        correct: 1,
        explanation:
          'Refs persist mutable values across renders without notifying React to re-render, making them ideal for DOM nodes and imperative actions.',
      },
      {
        question: 'How does a React 19 function component accept a ref passed by its parent?',
        options: [
          'It must always be wrapped in forwardRef()',
          'Directly as a normal prop: function Editor({ ref, initial })',
          'Via a global window.currentRef variable',
          'Through useContext(RefContext)',
        ],
        correct: 1,
        explanation:
          'React 19 lets function components read ref directly from their props object without needing forwardRef boilerplate.',
      },
      {
        question: 'What is the main advantage of combining a private DOM ref with useImperativeHandle?',
        options: [
          'It converts uncontrolled inputs into controlled state automatically',
          'It exposes only a narrow, intentional API such as select(start, end) instead of the entire DOM element',
          'It skips mounting the underlying textarea element',
          'It allows calling refs inside render before commit',
        ],
        correct: 1,
        explanation:
          'useImperativeHandle hides internal DOM details and limits parent coupling to just the commands your component explicitly publishes.',
      },
    ],
    xrayNote:
      'In React X-Ray, edit drafts in both editors and compare the mounted DOM node identities as the parent re-renders. Selecting a range changes browser selection without scheduling a React render.',
    nextPreview:
      'Next in Day 40, you will build a production-safe design-system button using static Tailwind variant maps and native disabled semantics.',
  },
  {
    day: 40,
    title: 'Design-system button variants with Tailwind',
    kind: 'Walkthrough',
    xray: 'layout',
    topics: [
      'Tailwind variant maps',
      'Static class scanning',
      'Fallback variants',
      'Native button semantics',
      'Disabled styling',
    ],
    minutes: 20,
    overview:
      'A reusable button looks deceptively simple—until dynamic class strings vanish in production builds or a "Saving" button still fires when pressed with the keyboard. In this walkthrough you will construct a complete Tailwind class lookup map with a safe fallback, preserve native button type and disabled behavior, and wire accessible state variants.',
    objectives: [
      'Explain why Tailwind’s static source scanner drops dynamically concatenated class strings.',
      'Design a finite variant lookup map with complete class names and a fallback variant.',
      'Preserve native type="button" and disabled semantics so clicks and keyboard keys are truly blocked.',
      'Apply state utilities such as disabled:opacity-50 and focus-visible:outline-2.',
    ],
    prerequisites:
      'Day 33 props and children, plus basic Tailwind utility classes.',
    sections: [
      {
        heading: 'Why dynamic class concatenation fails in Tailwind builds',
        body: [
          'When Tailwind builds your production CSS bundle, it does not execute your JavaScript. Instead, it scans your source files as plain text looking for complete utility class names like bg-blue-600 and bg-red-600.',
          'If you write "bg-" + tone + "-600" or a template literal containing `bg-${tone}-600`, the complete string "bg-red-600" never appears in your file. Tailwind omits that rule from the compiled stylesheet, leaving your button with a transparent background in production even if a live runtime playground appeared to work.',
        ],
        code: {
          label: 'Static lookup map vs dynamic string building',
          language: 'js',
          source: `// Avoid — static scanner never sees bg-blue-600 or bg-red-600:
const broken = 'bg-' + tone + '-600'

// Prefer — complete utility strings appear verbatim in source:
const styles = {
  primary: 'bg-blue-600',
  danger: 'bg-red-600',
}`,
          explanation:
            'Every supported class name exists verbatim in the source file, guaranteeing Tailwind emits its CSS rule reliably in production.',
        },
      },
      {
        heading: 'Finite variant contracts and safe fallbacks',
        body: [
          'A lookup map also acts as a clean design-system contract. Callers choose semantic intent—tone="primary" or tone="danger"—rather than arbitrary raw palette shades.',
          'Always define behavior for unexpected or omitted values using nullish coalescing: styles[tone] ?? styles.primary. If a caller passes tone="other" or leaves tone undefined, the button cleanly renders the primary blue style instead of crashing or outputting "undefined" into className.',
        ],
        points: [
          'Separate semantic variant names (primary, danger) from visual utilities (bg-blue-600, bg-red-600).',
          'Never allow arbitrary partial color fragments inside className concatenation.',
          'Use ?? styles.primary so unknown or omitted variants behave predictably.',
        ],
      },
      {
        heading: 'Native button semantics: type="button" and disabled',
        body: [
          'Visual styling never substitutes for HTML behavior. First, always set type="button" on non-submit action buttons—inside a <form>, an untyped <button> defaults to type="submit" and accidentally triggers form submission when clicked.',
          'Second, forward the native disabled prop directly to <button disabled={disabled}>. Styling a button with opacity-50 and pointer-events-none alone still lets keyboard users tab to the button and fire onClick with Enter or Space! The native disabled attribute suppresses mouse clicks, keyboard activation, and tab focus automatically.',
        ],
      },
      {
        heading: 'State variants and spacing utilities',
        body: [
          'Once native disabled is forwarded, Tailwind’s disabled: variant links visual feedback directly to the browser’s :disabled state. Adding disabled:opacity-50 dims the button to 50% opacity only when the real disabled attribute is present.',
          'Pair clear spacing (px-4 py-2 for comfortable hit targets) with focus-visible:outline-2 so keyboard users see a crisp focus ring without cluttering mouse clicks.',
        ],
        table: {
          columns: ['Tailwind utility', 'CSS effect', 'Role in button contract'],
          rows: [
            ['px-4', 'padding-inline: 1rem (16px)', 'Horizontal touch target breathing room.'],
            ['py-2', 'padding-block: 0.5rem (8px)', 'Vertical spacing across all variants.'],
            ['disabled:opacity-50', ':disabled { opacity: 0.5 }', 'Visual confirmation tied to real disabled state.'],
            ['focus-visible:outline-2', ':focus-visible { outline-width: 2px }', 'Clear keyboard focus indicator.'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Build a button variant contract',
      scenario:
        'An existing Action component builds bg-${tone}-600 dynamically, uses cramped p-1 padding, omits type="button", and drops the disabled prop—letting a destructive "Delete" button fire while busy.',
      steps: [
        {
          label: 'Define the complete variant map',
          detail: 'List primary and danger with verbatim Tailwind utility strings so static scanning always discovers both.',
          code: "const styles = { primary: 'bg-blue-600', danger: 'bg-red-600' }",
          language: 'js',
        },
        {
          label: 'Compose shared base utilities',
          detail: 'Apply 16px horizontal padding, 8px vertical padding, white text, rounded corners, and disabled dimming.',
          code: "const base = 'px-4 py-2 text-white rounded-lg disabled:opacity-50'",
          language: 'js',
        },
        {
          label: 'Forward native semantics and fallback',
          detail: 'Set type="button", forward disabled and onClick, and fall back to styles.primary for unknown tones.',
          code: `<button
  type="button"
  disabled={disabled}
  className={base + ' ' + (styles[tone] ?? styles.primary)}
  onClick={onClick}
>
  {children}
</button>`,
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Complete Action button component',
        language: 'jsx',
        source: `import { useState } from 'react'

function Action({ tone, disabled, children, onClick }) {
  const styles = {
    primary: 'bg-blue-600',
    danger: 'bg-red-600',
  }
  const base = 'px-4 py-2 text-white rounded-lg disabled:opacity-50'
  return (
    <button
      type="button"
      disabled={disabled}
      className={base + ' ' + (styles[tone] ?? styles.primary)}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export default function App({ busy = true }) {
  const [n, set] = useState(0)
  return (
    <div className="grid gap-2">
      <Action tone="primary">Save</Action>
      <Action tone="danger" disabled={busy} onClick={() => set(n + 1)}>
        Delete
      </Action>
      <Action tone="other">Fallback</Action>
      <output>{n}</output>
    </div>
  )
}`,
      },
      result:
        'Primary and Fallback share blue-600 while Delete uses red-600. Every button has type="button" and 8px 16px padding. When busy is true, Delete sits at 0.5 opacity and blocks clicks; when busy flips to false, clicking Delete increments output to 1.',
    },
    mistakes: [
      {
        title: 'Constructing Tailwind utility names dynamically',
        why: 'Tailwind extracts class names via static text scanning, not JavaScript execution, so fragmented names are stripped from production CSS.',
        wrong: "className={'p-1 text-white bg-' + tone + '-600'}",
        right: "className={base + ' ' + (styles[tone] ?? styles.primary)}",
        language: 'jsx',
        fix: 'Map each semantic variant key to a complete, literal Tailwind class string.',
      },
      {
        title: 'Dropping the native disabled attribute',
        why: 'Opacity and cursor styles alone do not prevent keyboard activation with Enter/Space or automated click handlers.',
        wrong: `<button className={disabled ? 'opacity-50' : ''} onClick={onClick}>
  {children}
</button>`,
        right: `<button type="button" disabled={disabled} className={base} onClick={onClick}>
  {children}
</button>`,
        language: 'jsx',
        fix: 'Forward disabled to the native <button> element and style it with disabled:opacity-50.',
      },
      {
        title: 'Omitting type="button" on non-submit actions',
        why: 'Inside a <form>, a button without an explicit type defaults to submit, firing form submission unexpectedly.',
        wrong: '<button onClick={onCancel}>Cancel</button>',
        right: '<button type="button" onClick={onCancel}>Cancel</button>',
        language: 'jsx',
        fix: 'Set type="button" explicitly on reusable action buttons unless the button truly submits a form.',
      },
    ],
    recap: [
      'Tailwind scans source files statically, so complete class names must appear verbatim in code.',
      'Use a finite variant lookup map with a fallback (styles[tone] ?? styles.primary) to constrain allowed styles.',
      'Set type="button" explicitly to avoid accidental form submissions.',
      'Always forward the native disabled attribute rather than simulating disabled state with CSS alone.',
      'Tie visual feedback like disabled:opacity-50 and focus-visible:outline-2 directly to real browser states.',
    ],
    tasks: [
      {
        title: 'Add a size variant map to Action',
        prompt:
          'Extend Action with a size prop supporting "sm", "md", and "lg" via a complete Tailwind lookup map defaulting to "md", plus a secondary tone.',
        steps: [
          'Define sizes = { sm: "px-3 py-1 text-sm", md: "px-4 py-2 text-base", lg: "px-5 py-3 text-lg" }.',
          'Add secondary: "bg-slate-600" to styles.',
          'Combine base, styles[tone] ?? styles.primary, and sizes[size] ?? sizes.md.',
          'Render all combinations including an unknown size="xl" to test fallback behavior.',
        ],
        expected:
          'Every known size and tone applies its exact padding and background color, and size="xl" falls back cleanly to md.',
        reference: {
          label: 'Action with tone and size contracts',
          language: 'jsx',
          source: `function Action({ tone, size, disabled, children, onClick }) {
  const styles = {
    primary: 'bg-blue-600',
    secondary: 'bg-slate-600',
    danger: 'bg-red-600',
  }
  const sizes = {
    sm: 'px-3 py-1 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-5 py-3 text-lg',
  }
  const base = 'text-white rounded-lg disabled:opacity-50 focus-visible:outline-2'
  const classes = [base, styles[tone] ?? styles.primary, sizes[size] ?? sizes.md].join(' ')
  return (
    <button type="button" disabled={disabled} className={classes} onClick={onClick}>
      {children}
    </button>
  )
}`,
          note: 'Joining explicit lookup strings keeps every utility statically discoverable and easy to audit.',
        },
      },
    ],
    questions: [
      {
        question: 'Will Tailwind’s production static scanner reliably generate CSS for "bg-" + tone + "-600"?',
        options: [
          'Yes, Tailwind executes your React components during compilation',
          'No, it scans source text and expects complete class names written verbatim',
          'Yes, as long as tone is a prop with a default value',
          'No, Tailwind does not support blue or red backgrounds',
        ],
        correct: 1,
        explanation:
          'Production builds perform static text scanning. Partial string concatenation hides the real utility name, so Tailwind omits the CSS rule.',
      },
      {
        question: 'Why is applying opacity-50 alone not enough to disable a button?',
        options: [
          'opacity-50 hides the text completely on mobile browsers',
          'Without the native disabled attribute, keyboard activation and click handlers can still fire',
          'Tailwind ignores opacity-50 on <button> elements',
          'opacity-50 automatically submits the parent form',
        ],
        correct: 1,
        explanation:
          'Native disabled blocks pointer clicks, keyboard Enter/Space triggers, and tab focus, while disabled:opacity-50 ties the visual dimming to that real state.',
      },
      {
        question: 'What happens when <Action tone="other">Fallback</Action> renders with styles[tone] ?? styles.primary?',
        options: [
          'React throws a runtime error for the unknown tone',
          'The button renders with no background class at all',
          'It cleanly falls back to styles.primary (bg-blue-600)',
          'Tailwind invents a neutral gray color automatically',
        ],
        correct: 2,
        explanation:
          'Because styles["other"] is undefined, nullish coalescing (??) selects styles.primary, guaranteeing predictable styling.',
      },
    ],
    xrayNote:
      'In Layout X-Ray, compare px-4 and py-2 in the utility translator, then enable disabled to inspect the generated nested :disabled selector for disabled:opacity-50.',
    nextPreview:
      'In Day 41, you will make reusable React components adapt to their own parent slot width using Tailwind v4 container queries and safe flex truncation.',
  },
  {
    day: 41,
    title: 'Container-aware React components & slots',
    kind: 'Walkthrough',
    xray: 'layout',
    topics: [
      'Container queries',
      'Tailwind @container',
      'Flex truncation',
      'min-w-0',
      'Trailing slots',
    ],
    minutes: 25,
    overview:
      'Reusable components rarely know whether they will be dropped into a skinny sidebar or a wide hero feature panel. Viewport media queries cannot tell those two slots apart on the same screen. In this walkthrough you will use Tailwind v4 container queries (@container and @md:flex-row), prevent horizontal overflow with min-w-0 and truncate, protect artwork dimensions with shrink-0, and compose an optional trailing action slot.',
    objectives: [
      'Explain why viewport breakpoints fail when identical components occupy differently sized slots.',
      'Mark an outer wrapper with @container so its child article switches layout at 448px (@md).',
      'Prevent long unbroken titles from overflowing flex layouts using min-w-0 and truncate.',
      'Preserve fixed artwork size with shrink-0 and accept optional trailing controls via children.',
    ],
    prerequisites:
      'Day 33 composition slots and Tailwind CSS flexbox basics.',
    sections: [
      {
        heading: 'Viewport breakpoints vs container queries',
        body: [
          'Standard responsive prefixes like md:flex-row check the width of the entire browser window. Suppose you are on a 1200px laptop viewing a page with a 300px queue sidebar on the left and a 720px feature column in the center: both <Episode /> components see a 1200px viewport, so both switch to horizontal rows—even though the sidebar tile desperately needs to stack vertically!',
          'Container queries solve this by measuring the component’s own parent container instead of the whole viewport. The exact same <Episode /> component now stacks inside a narrow queue and spreads into a horizontal row inside the wide feature slot—on the exact same page at the exact same moment.',
        ],
        table: {
          columns: ['Mechanism', 'Measures', 'Best used for'],
          rows: [
            ['Viewport query (md:flex-row)', 'Entire browser window width', 'Page-level navigation, overall grid columns, shells.'],
            ['Container query (@md:flex-row)', 'Closest ancestor marked @container', 'Reusable cards, tiles, widgets placed in varied slots.'],
          ],
        },
      },
      {
        heading: 'Placing @container on the outer wrapper',
        body: [
          'There is one golden rule with CSS container queries: an element cannot query its own container size. The element you want to style conditionally (<article>) must sit inside an ancestor wrapper marked with @container.',
          'In Tailwind v4, @container sets container-type: inline-size on the outer slot div, and @md: corresponds to 28rem (448px). Put flex flex-col @md:flex-row on the child <article>: at 447px the tile stacks vertically; at 448px it flips into a horizontal row automatically.',
        ],
        code: {
          label: 'Outer query container with responsive child article',
          language: 'jsx',
          source: `<div className="slot @container min-w-0">
  <article className="flex flex-col @md:flex-row gap-3 bg-slate-100 p-3">
    ...
  </article>
</div>`,
          explanation:
            'The wrapper measures its own allocated inline width; the <article> reacts at the 448px (@md) threshold independently of the browser window.',
        },
      },
      {
        heading: 'Preventing overflow with shrink-0, min-w-0, and truncate',
        body: [
          'Long unbroken strings—like a 120-character URL or episode slug—expose a classic flexbox surprise. Flex items default to min-width: auto, which refuses to shrink smaller than their longest unbreakable word! Even if you put truncate on <h2>, the text wrapper stretches right past the edge of its container and triggers horizontal scrolling.',
          'Adding min-w-0 to the text wrapper (and on the outer slot inside CSS grids) overrides min-width: auto so the flex item can shrink and truncate can display an ellipsis (…). Meanwhile, fixed artwork needs size-16 shrink-0 (64px by 64px, flex-shrink: 0) so tight titles never squash the square thumbnail into a skinny sliver.',
        ],
        points: [
          'size-16 shrink-0 locks the artwork at exactly 64px × 64px regardless of text length.',
          'min-w-0 on the flex text wrapper unlocks shrinking so truncate (overflow: hidden; text-overflow: ellipsis; white-space: nowrap) actually kicks in.',
          'Always stress-test reusable tiles with a 100+ character word containing zero spaces.',
        ],
      },
      {
        heading: 'Optional trailing actions via children',
        body: [
          'Different screens want different actions on the same media tile: a queue shows a "Play" button, while an archive shows no action at all. Placing {children} at the end of <article> lets callers compose any trailing control without adding boolean props like showPlay.',
          'Because the text wrapper carries min-w-0, long titles truncate gracefully while both the artwork and optional button keep their natural crisp dimensions.',
        ],
      },
    ],
    workedExample: {
      title: 'Compose a responsive media tile',
      scenario:
        'An <Episode /> component renders inside both a narrow queue and a wide feature panel. Currently it stays horizontal everywhere, long titles force horizontal overflow beyond 460px, artwork can squish, and trailing buttons are ignored.',
      steps: [
        {
          label: 'Make the outer slot a query container',
          detail: 'Add @container and min-w-0 to the outer .slot wrapper so children can query its width and grid parents cannot expand past bounds.',
          code: '<div className="slot @container min-w-0">',
          language: 'jsx',
        },
        {
          label: 'Switch flex direction at @md (448px)',
          detail: 'Stack vertically by default with flex-col and turn horizontal at 448px or wider with @md:flex-row.',
          code: '<article className="flex flex-col @md:flex-row gap-3 bg-slate-100 p-3">',
          language: 'jsx',
        },
        {
          label: 'Protect artwork and allow title truncation',
          detail: 'Give artwork size-16 shrink-0, wrap text in min-w-0, and apply truncate to <h2>.',
          code: `<div className="art size-16 shrink-0 bg-blue-600 rounded-xl"></div>
<div className="min-w-0">
  <h2 className="truncate">{title}</h2>
  <p>42 min</p>
</div>`,
          language: 'jsx',
        },
        {
          label: 'Render the optional trailing children slot',
          detail: 'Place {children} inside <article> so callers pass <button>Play</button> only where needed.',
          code: '{children}',
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Container-aware Episode tile',
        language: 'jsx',
        source: `function Episode({ title, children }) {
  return (
    <div className="slot @container min-w-0">
      <article className="flex flex-col @md:flex-row gap-3 bg-slate-100 p-3">
        <div className="art size-16 shrink-0 bg-blue-600 rounded-xl"></div>
        <div className="min-w-0">
          <h2 className="truncate">{title}</h2>
          <p>42 min</p>
        </div>
        {children}
      </article>
    </div>
  )
}

export default function App({ title = 'Design for change' }) {
  return (
    <main className="grid gap-3">
      <Episode title={title}>
        <button>Play</button>
      </Episode>
      <Episode title="Archive" />
    </main>
  )
}`,
      },
      result:
        'At 447px width, <article> stacks in a column; at 448px, it switches to a row on the exact same viewport. A 120-character unbroken title truncates with an ellipsis inside 460px with zero overflow while the artwork remains 64×64px, and only the first tile displays the Play button.',
    },
    mistakes: [
      {
        title: 'Putting @container and @md:flex-row on the same node',
        why: 'CSS forbids a container from querying its own inline size—only descendants respond to @md.',
        wrong: '<article className="@container flex flex-col @md:flex-row gap-3">',
        right: `<div className="@container min-w-0">
  <article className="flex flex-col @md:flex-row gap-3">`,
        language: 'jsx',
        fix: 'Move @container onto an outer wrapper element surrounding <article>.',
      },
      {
        title: 'Adding truncate without min-w-0 on the flex parent',
        why: 'Flex items default to min-width: auto and refuse to shrink narrower than their unbroken text.',
        wrong: '<div><h2 className="truncate">{title}</h2></div>',
        right: '<div className="min-w-0"><h2 className="truncate">{title}</h2></div>',
        language: 'jsx',
        fix: 'Add min-w-0 to the flex child containing the truncated heading (and outer grid slot).',
      },
      {
        title: 'Forgetting shrink-0 on fixed media artwork',
        why: 'By default flex items shrink when space gets tight, flattening a 64×64 square into a narrow bar.',
        wrong: '<div className="size-16 bg-blue-600 rounded-xl"></div>',
        right: '<div className="size-16 shrink-0 bg-blue-600 rounded-xl"></div>',
        language: 'jsx',
        fix: 'Include shrink-0 on avatars, icons, and thumbnails with fixed dimensions.',
      },
    ],
    recap: [
      'Container queries let identical components adapt to the width of their individual parent slot.',
      'Place @container on an outer wrapper and apply @md:flex-row (448px threshold) to its child.',
      'Override flex min-width: auto with min-w-0 so truncate can clip long words with an ellipsis.',
      'Use size-16 shrink-0 so fixed-size artwork never gets compressed by neighbor text.',
      'Expose an optional trailing {children} slot so screens compose actions without modifying the tile.',
    ],
    tasks: [
      {
        title: 'Test two sibling tiles at different slot widths',
        prompt:
          'Render two <Episode /> components side by side inside a 320px column and a 520px column on a wide desktop screen, passing a 120-character title to the narrow tile.',
        steps: [
          'Wrap the first tile in a container constrained to 320px and the second in 520px.',
          'Set the narrow tile title to "W".repeat(120).',
          'Confirm the narrow tile stacks vertically with an ellipsis and 64×64 artwork.',
          'Confirm the wide tile lays out horizontally on the same viewport.',
        ],
        expected:
          'Both tiles obey their own container widths simultaneously, with zero horizontal scrollbar on either slot.',
        reference: {
          label: 'Side-by-side container test harness',
          language: 'jsx',
          source: `export function SlotDemo() {
  const longTitle = 'W'.repeat(120)
  return (
    <section className="flex flex-wrap gap-4">
      <div className="w-[320px]">
        <Episode title={longTitle}>
          <button>Play</button>
        </Episode>
      </div>
      <div className="w-[520px]">
        <Episode title="Architecture notes" />
      </div>
    </section>
  )
}`,
          note: 'Resizing just the inner slot width flips the layout without touching the browser window.',
        },
      },
    ],
    questions: [
      {
        question: 'Two <Episode /> tiles sit on the same 1000px viewport: one in a 300px sidebar and one in a 650px main column. Why cannot md:flex-row give them different layouts?',
        options: [
          'Tailwind ignores md: inside React components',
          'Viewport media queries read the single browser viewport width, which is identical for both tiles',
          'Flexbox disables responsive prefixes on sibling elements',
          'Only CSS grid supports media queries',
        ],
        correct: 1,
        explanation:
          'An ordinary media query only sees the global viewport (1000px). Container queries (@container + @md:) measure each individual parent slot separately.',
      },
      {
        question: 'Where must @container be placed for @md:flex-row on <article> to work?',
        options: [
          'On the <article> element itself',
          'On an ancestor wrapper around <article>',
          'On the innermost <h2> element',
          'Only on the document <body> tag',
        ],
        correct: 1,
        explanation:
          'A container cannot query its own inline size. Placing @container on the outer slot div lets its child <article> respond to the slot width.',
      },
      {
        question: 'Why does <h2 className="truncate"> inside a flex row still overflow without min-w-0 on its parent wrapper?',
        options: [
          'truncate only works inside <p> tags',
          'Flex items default to min-width: auto, preventing them from shrinking below unbroken text width',
          'shrink-0 disables text wrapping across the whole page',
          'min-w-0 changes the font size automatically',
        ],
        correct: 1,
        explanation:
          'Without min-w-0, the flex wrapper expands to fit the entire unbroken word so ellipsis clipping never triggers.',
      },
    ],
    xrayNote:
      'In Layout X-Ray, set the viewport to 1000px, switch to @container, and drag the inner container handle across 448px without resizing the viewport to watch the layout flip.',
    nextPreview:
      'Next in Day 42, you will share scoped settings like reading density across deep component trees using React 19 Context.',
  },
  {
    day: 42,
    title: 'Sharing scoped state with React Context',
    kind: 'Concept',
    xray: 'react',
    topics: [
      'createContext',
      'React 19 provider syntax',
      'useContext',
      'Nested overrides',
      'Context trade-offs',
    ],
    minutes: 25,
    overview:
      'Passing settings like theme, locale, or reading density through five intermediate layout components creates noisy prop drilling. React Context lets an ancestor supply a scoped value directly to descendants—and even override that setting for one nested subtree. You will learn React 19’s streamlined <Context value={...}> provider syntax, nearest-provider lookup, default fallbacks, and when to reach for Context versus other tools.',
    objectives: [
      'Create a context with a meaningful default using createContext.',
      'Provide values cleanly in React 19 using <Density value={mode}> directly.',
      'Read the nearest matching provider above a consumer with useContext.',
      'Override a context value for a nested subtree and recognize when not to use Context.',
    ],
    prerequisites:
      'Day 33 props and composition, Day 34 useState, and Day 38 Rules of Hooks.',
    sections: [
      {
        heading: 'Solving prop drilling with a scoped channel',
        body: [
          'When a parent passes a prop directly to a child, props are crystal clear. When a setting such as reading density, language, or dark mode must pass through Layout -> Panel -> Sidebar -> Preview -> Reader—components that never read it themselves—wiring props through every layer becomes tedious prop drilling.',
          'React Context opens a scoped downward broadcast channel. An ancestor declares the value for its subtree, intermediate components stay completely unaware of it, and any descendant below can tune in directly with useContext.',
        ],
      },
      {
        heading: 'Creating, providing, and reading Context in React 19',
        body: [
          'Call createContext(defaultValue) outside any component to define the context object and its fallback value—for example, const Density = createContext("comfortable").',
          'In React 19, you render the context object itself as the provider: <Density value={mode}>...</Density>. (If you read older React 18 tutorials, you will see <Density.Provider value={mode}>; React 19 removes that extra .Provider boilerplate.) Inside any descendant component, call const mode = useContext(Density) to subscribe to changes.',
        ],
        code: {
          label: 'React 19 createContext, provider, and useContext',
          language: 'jsx',
          source: `import { createContext, useContext } from 'react'

const Density = createContext('comfortable')

function Reader({ name }) {
  const mode = useContext(Density)
  return (
    <p id={name} className={mode === 'compact' ? 'p-1' : 'p-4'}>
      {name}: {mode}
    </p>
  )
}`,
          explanation:
            'Whenever the nearest matching <Density> provider’s value changes, React automatically re-renders Reader—even if an intermediate parent is wrapped in React.memo.',
        },
      },
      {
        heading: 'Nearest-provider lookup and nested overrides',
        body: [
          'When React executes useContext(Density), it walks upward through the component tree—not raw DOM ancestry—and stops at the very first matching <Density> provider above the consumer. That means nesting a second <Density value="compact"> inside an outer <Density value={mode}> overrides the setting for only that pinned subtree.',
          'Two subtleties trip up beginners: first, a provider rendered inside a component cannot feed a useContext call at the top of that same component (lookup starts strictly above). Second, the default passed to createContext("comfortable") is used only when zero matching providers sit above the consumer—like the outside reader below.',
        ],
        table: {
          columns: ['Consumer position', 'Nearest <Density> above it', 'Value read'],
          rows: [
            ['live (inside outer provider)', '<Density value={mode}>', 'Tracks live state toggle'],
            ['pinned (inside inner override)', '<Density value="compact">', 'Always "compact"'],
            ['outside (outside all providers)', 'None', 'Default "comfortable"'],
          ],
        },
      },
      {
        heading: 'When to use Context—and when not to',
        body: [
          'Context shines for low-frequency, tree-scoped configuration: themes, locales, reading density, current user identity, or routing state. Every consumer subscribed to that context re-renders whenever the provider’s value changes by Object.is.',
          'Avoid dumping high-frequency data (like live mouse coordinates or fast-changing grid cells) into one global Context, because every consumer will re-render on each update even if it cares about only one field. Similarly, avoid passing a brand-new object literal ({ mode, toggle }) on every unrelated render unless memoized, and reach for an external store with granular selectors when rapid independent subscriptions matter.',
        ],
        table: {
          columns: ['State sharing tool', 'Ideal use case', 'Re-render scope'],
          rows: [
            ['Props', 'Explicit parent-to-child communication', 'Direct child receiving changed prop.'],
            ['Context', 'Scoped settings (theme, locale, density)', 'Every component calling useContext when value changes.'],
            ['External store', 'High-frequency shared state across many widgets', 'Only components subscribed to the selected slice.'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Scope settings with Context',
      scenario:
        'A document preview has three Reader components: live (should follow the toggle button), pinned (must always stay compact even when nested inside live’s area), and outside (must stay on the default comfortable mode). Currently Reader hard-codes "comfortable" and no inner override exists.',
      steps: [
        {
          label: 'Subscribe Reader to Density',
          detail: 'Replace the hard-coded string "comfortable" inside Reader with useContext(Density).',
          code: 'const mode = useContext(Density)',
          language: 'jsx',
        },
        {
          label: 'Connect the outer provider to state',
          detail: 'Change the outer static value="comfortable" to value={mode} so toggling updates subscribing descendants.',
          code: '<Density value={mode}>',
          language: 'jsx',
        },
        {
          label: 'Wrap pinned in an inner override',
          detail: 'Nest <Density value="compact"> strictly around <Reader name="pinned" /> while leaving outside untouched outside both providers.',
          code: '<Density value="compact"><Reader name="pinned" /></Density>',
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Scoped reading density with nested override',
        language: 'jsx',
        source: `import { createContext, useContext, useState } from 'react'

const Density = createContext('comfortable')

function Reader({ name }) {
  const mode = useContext(Density)
  return (
    <p id={name} className={mode === 'compact' ? 'p-1' : 'p-4'}>
      {name}: {mode}
    </p>
  )
}

export default function App() {
  const [mode, set] = useState('comfortable')
  return (
    <>
      <button
        onClick={() => set(mode === 'compact' ? 'comfortable' : 'compact')}
      >
        Toggle density
      </button>
      <Density value={mode}>
        <Reader name="live" />
        <Density value="compact">
          <Reader name="pinned" />
        </Density>
      </Density>
      <Reader name="outside" />
    </>
  )
}`,
      },
      result:
        'Initially live is comfortable (16px padding), pinned is compact (4px), and outside is comfortable (16px). Clicking "Toggle density" flips live to compact (4px) while outside stays comfortable. Clicking again restores live to 16px while pinned remains locked at 4px.',
    },
    mistakes: [
      {
        title: 'Calling useContext inside the same component rendering the provider',
        why: 'Context lookup searches strictly above the calling component, so App calling useContext(Density) reads the default rather than the <Density value={mode}> it returns.',
        wrong: `function App() {
  const [mode, set] = useState('compact')
  const active = useContext(Density) // reads default, NOT mode!
  return <Density value={mode}><p>{active}</p></Density>
}`,
        right: `function App() {
  const [mode, set] = useState('compact')
  return <Density value={mode}><Reader name="live" /></Density>
}`,
        language: 'jsx',
        fix: 'Move the useContext call into a child component rendered beneath the provider.',
      },
      {
        title: 'Expecting the default value to act as fallback for null or undefined props',
        why: 'The argument to createContext is used only when no matching provider exists above the consumer—passing value={undefined} explicitly supplies undefined.',
        wrong: '<Density value={maybeMode}><Reader name="live" /></Density>',
        right: '<Density value={maybeMode ?? "comfortable"}><Reader name="live" /></Density>',
        language: 'jsx',
        fix: 'Ensure the provider passes a valid value, or apply ?? fallback before providing it.',
      },
      {
        title: 'Putting high-frequency updates inside one top-level Context',
        why: 'Every consumer subscribed to that context re-renders on every value change, even if it uses only an unchanged property.',
        wrong: '<AppState value={{ mouseX, mouseY, theme }}>',
        right: '<Theme value={theme}>',
        language: 'jsx',
        fix: 'Split slow-changing settings into focused contexts and use an external store for rapid granular updates.',
      },
    ],
    recap: [
      'createContext(defaultValue) defines a scoped broadcast channel and a fallback when no provider is above.',
      'In React 19, render <Density value={mode}> directly as a provider without .Provider.',
      'useContext walks up the component tree and returns the value from the nearest matching provider.',
      'Nested providers cleanly override settings for a specific subtree without affecting siblings or parents.',
      'Reserve Context for scoped low-frequency settings; prefer granular stores for high-frequency state.',
    ],
    tasks: [
      {
        title: 'Build a scoped Theme preview with nested override',
        prompt:
          'Create a Theme context defaulting to "light", wire a toggle button to an outer <Theme value={theme}> provider, and lock a code-block card inside an inner <Theme value="dark"> override.',
        steps: [
          'Create const Theme = createContext("light").',
          'Write a Surface({ label }) component calling useContext(Theme) to switch bg-slate-100 vs bg-slate-900 text-white.',
          'Wrap a main Surface and a nested <Theme value="dark"><Surface label="Code sample" /></Theme> inside <Theme value={theme}>.',
          'Place one Surface outside the provider to verify the default "light" fallback.',
        ],
        expected:
          'Toggling switches only the main surface between light and dark; the code sample stays dark and the outside surface stays light.',
        reference: {
          label: 'Scoped Theme context demo',
          language: 'jsx',
          source: `import { createContext, useContext, useState } from 'react'

const Theme = createContext('light')

function Surface({ label }) {
  const theme = useContext(Theme)
  const cls =
    theme === 'dark' ? 'bg-slate-900 text-white p-3' : 'bg-slate-100 text-slate-900 p-3'
  return (
    <div className={cls}>
      {label}: {theme}
    </div>
  )
}

export function ThemeDemo() {
  const [theme, setTheme] = useState('light')
  return (
    <div className="grid gap-2">
      <button onClick={() => setTheme(t => (t === 'light' ? 'dark' : 'light'))}>
        Switch theme
      </button>
      <Theme value={theme}>
        <Surface label="Article" />
        <Theme value="dark">
          <Surface label="Code sample" />
        </Theme>
      </Theme>
      <Surface label="Footer outside provider" />
    </div>
  )
}`,
          note: 'Two nested Theme boundaries coexist cleanly without passing theme props through intermediate wrappers.',
        },
      },
    ],
    questions: [
      {
        question: 'When multiple <Density> providers wrap a component, which value does useContext(Density) return?',
        options: [
          'The very first provider at the top of the application',
          'The nearest matching <Density> provider above the consumer in the component tree',
          'A merged array of every provider value above it',
          'Always the default passed to createContext()',
        ],
        correct: 1,
        explanation:
          'Context flows downward from the closest matching provider above the consumer, allowing nested subtrees to override outer values cleanly.',
      },
      {
        question: 'In React 19, how do you render a context provider?',
        options: [
          'Directly as <Density value={mode}>...</Density>',
          'Using <useContext provider={Density} value={mode}>',
          'Only by calling Density.inject(mode)',
          'Inside useEffect(() => Density.set(mode))',
        ],
        correct: 0,
        explanation:
          'React 19 lets you render the context object itself as a JSX provider with a value prop, removing the older .Provider syntax.',
      },
      {
        question: 'When does useContext(Density) return the default value passed to createContext("comfortable")?',
        options: [
          'Whenever the user has not clicked a toggle button yet',
          'Only when there is no matching <Density> provider anywhere above the consumer',
          'Whenever a sibling component sets mode to "compact"',
          'Every time the parent component re-renders',
        ],
        correct: 1,
        explanation:
          'The default value acts strictly as a fallback when React walks up the component tree and finds no matching provider.',
      },
    ],
    xrayNote:
      'In React X-Ray, disable the inner override provider and compare both memoized readers. Watch the pinned component switch immediately to inheriting the outer provider’s value.',
    nextPreview:
      'With Phase 3 Part A complete, you now have the core mental model of Modern React components, hooks, refs, Tailwind patterns, and Context—ready for advanced React 19 state and form flows next.',
  },
]

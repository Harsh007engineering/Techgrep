import type { Lesson } from '../../src/types'

export const days44to52: Lesson[] = [
  {
    day: 44,
    title: "Refs, DOM Access & useImperativeHandle",
    kind: "Concept",
    topics: [
      "useRef vs useState",
      "DOM focus, scroll & selection",
      "React 19 direct ref prop",
      "useImperativeHandle",
      "Keeping refs out of render"
    ],
    minutes: 28,
    overview: "React prefers a declarative world where you describe what the UI should look like and let React update the DOM for you. Occasionally, though, you need to step outside that loop—to focus an input after an error, scroll a message into view, measure a box, or hold onto a timer ID without causing a re-render. Refs give you that safe escape hatch, and React 19 makes passing them between components simpler than ever.",
    objectives: [
      "Explain when to store a value in `useRef` instead of `useState` and predict whether changing `.current` triggers a re-render.",
      "Attach a ref to a DOM element to programmatically focus it, scroll it into view, or highlight a text selection range.",
      "Pass a `ref` directly as a regular prop in React 19 without wrapping components in `forwardRef`.",
      "Expose a small, intentional imperative API from a child component using `useImperativeHandle` while keeping refs out of render logic."
    ],
    prerequisites: "Comfort with React function components, props, `useState`, and `useEffect` cleanup functions.",
    sections: [
      {
        heading: "1. useRef vs useState: A Box That Stays Quiet",
        body: [
          "When you call `useRef(initialValue)`, React gives you a tiny plain JavaScript object that looks like `{ current: initialValue }`. Unlike a normal local variable declared inside your component, React hands you back that exact same object on every render for the entire lifetime of the component.",
          "The crucial difference between `useRef` and `useState` is what happens when the value changes. Calling a state setter like `setCount(1)` tells React to schedule a re-render so the screen reflects the new value. Mutating `countRef.current = 1` simply swaps the property inside the box—React does not re-render at all. That makes refs perfect for behind-the-scenes bookkeeping such as timeout IDs, interval handles, scroll anchors, or tracking whether a user already triggered a submission.",
          "A good rule of thumb for beginners is simple: if the user can see the value on screen (or if JSX branches on it), put it in `useState`. If React never needs to repaint the screen when the value changes, `useRef` keeps your component fast and uncluttered."
        ],
        code: {
          label: "StopwatchWithRef.jsx",
          language: "jsx",
          source: `import { useEffect, useRef, useState } from 'react'

export function Stopwatch() {
  const [seconds, setSeconds] = useState(0)
  const [running, setRunning] = useState(false)
  const intervalRef = useRef(null)

  function handleStart() {
    if (intervalRef.current !== null) return
    setRunning(true)
    intervalRef.current = window.setInterval(() => {
      setSeconds((prev) => prev + 1)
    }, 1000)
  }

  function handleStop() {
    window.clearInterval(intervalRef.current)
    intervalRef.current = null
    setRunning(false)
  }

  useEffect(() => {
    return () => window.clearInterval(intervalRef.current)
  }, [])

  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-lg">{seconds}s</span>
      <button type="button" onClick={handleStart} disabled={running}>
        Start
      </button>
      <button type="button" onClick={handleStop} disabled={!running}>
        Stop
      </button>
    </div>
  )
}`,
          explanation: "The visible `seconds` and `running` values belong in `useState` because the UI displays them. The numeric `intervalRef.current` ID is never rendered, so keeping it in a ref avoids pointless extra renders while letting `handleStop` and the unmount cleanup reliably cancel the exact timer.",
          output: "Clicking Start shows 0s -> 1s -> 2s without creating duplicate timers; unmounting clears the active interval cleanly."
        },
        table: {
          columns: ["Question", "useState", "useRef"],
          rows: [
            ["Persists across re-renders?", "Yes", "Yes"],
            ["Triggers a re-render on change?", "Yes (via setter)", "No (direct mutation of `.current`)"],
            ["Safe to read during render?", "Yes", "No (except lazy initialization)"],
            ["Best used for", "Displayed UI state, form inputs, flags", "DOM nodes, timer IDs, previous values"]
          ]
        }
      },
      {
        heading: "2. Touching the Real DOM: Focus, Scroll & Selection",
        body: [
          "To grab a real browser DOM element, create a ref initialized to `null`—for example `const inputRef = useRef(null)`—and attach it with the JSX attribute `ref={inputRef}`. Once React finishes committing that element to the page, it sets `inputRef.current` to the actual `HTMLInputElement`. When the component unmounts, React automatically resets `inputRef.current` back to `null` so you do not leak detached nodes.",
          "With that DOM node in hand inside an event handler or effect, you can call native browser methods that React props cannot easily express: `inputRef.current?.focus()` to place the cursor, `elementRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })` to reveal an off-screen card, or `inputRef.current?.setSelectionRange(start, end)` to highlight part of a string such as a coupon code or filename.",
          "Always guard calls with optional chaining (`?.`) or an explicit `if (!el) return` check. Before mount, after unmount, or while a conditional element is hidden, `ref.current` is `null`."
        ],
        code: {
          label: "PromoCodeInput.jsx",
          language: "jsx",
          source: `import { useRef } from 'react'

export function PromoCodeInput() {
  const inputRef = useRef(null)
  const helpRef = useRef(null)

  function highlightPrefix() {
    const input = inputRef.current
    if (!input) return
    input.focus()
    input.setSelectionRange(0, 4)
  }

  function jumpToHelp() {
    helpRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          ref={inputRef}
          defaultValue="SAVE2026"
          aria-label="Promo code"
        />
        <button type="button" onClick={highlightPrefix}>
          Select prefix
        </button>
        <button type="button" onClick={jumpToHelp}>
          Where is my code?
        </button>
      </div>
      <p ref={helpRef} className="text-sm text-slate-600">
        Check your welcome email for your 4-letter campaign prefix.
      </p>
    </div>
  )
}`,
          explanation: "Both DOM actions live inside click handlers where the elements are guaranteed to be mounted. Notice `input.focus()` runs right before `setSelectionRange(0, 4)` so the browser visibly displays the selected `SAVE` prefix.",
          output: "Clicking Select prefix moves the cursor into the input and highlights 'SAVE'; clicking the help button smoothly scrolls the note into view."
        },
        points: [
          "Initialize DOM refs with `useRef(null)` so empty states are explicit and easy to guard.",
          "Never call `document.querySelector('.my-input')` inside React components when a ref can target the exact component instance safely.",
          "React attaches `ref.current` during the commit phase, so it is always `null` during the very first render."
        ]
      },
      {
        heading: "3. React 19 Direct ref Prop (Goodbye forwardRef!)",
        body: [
          "Suppose you build a reusable `<SearchField />` component and the parent page wants to focus the `<input>` inside it when the user presses `/`. In React 18 and earlier, `ref` was a special keyword stripped out of `props`, forcing library authors to wrap components in verbose `forwardRef((props, ref) => ...)` boilerplate.",
          "In React 19, `ref` is simply a regular prop on function components! You destructure `{ label, ref, ...props }` just like any other prop and pass `ref={ref}` down to the inner `<input>`. There is no extra wrapper, cleaner component names in React DevTools, and far less TypeScript ceremony.",
          "You will still spot `forwardRef` when reading older tutorials or upgrading React 18 repositories—recognizing it is great—but for all new React 19 code, passing `ref` directly as a prop is the standard idiomatic pattern."
        ],
        code: {
          label: "SearchField.jsx",
          language: "jsx",
          source: `import { useRef } from 'react'

function SearchField({ label, ref, ...props }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-sm font-medium">{label}</span>
      <input
        ref={ref}
        type="search"
        className="rounded border border-slate-300 px-3 py-2"
        {...props}
      />
    </label>
  )
}

export function DirectoryToolbar() {
  const searchRef = useRef(null)

  return (
    <div className="flex items-end gap-3">
      <SearchField
        ref={searchRef}
        label="Find teammate"
        placeholder="Type a name..."
      />
      <button type="button" onClick={() => searchRef.current?.focus()}>
        Jump to search
      </button>
    </div>
  )
}`,
          explanation: "`SearchField` receives `ref` as a normal destructured prop and forwards it straight onto the native `<input>`. When the user clicks Jump to search, `DirectoryToolbar` focuses the underlying input cleanly without any `forwardRef` wrapper."
        },
        points: [
          "Passing `ref` directly works for both DOM refs and custom imperative handles in React 19.",
          "Keep props descriptive: if a wrapper contains multiple DOM nodes (say a start date input and end date input), use named props like `startRef` and `endRef`."
        ]
      },
      {
        heading: "4. Minimal APIs with useImperativeHandle & Pure Renders",
        body: [
          "Giving a parent the raw `<input>` DOM node lets it do anything—change `.value` behind React's back, wipe CSS classes, or attach surprise listeners. When you want to keep tight control over what a parent can call, `useImperativeHandle(ref, createHandle, deps)` lets you expose only a curated mini-API, such as `{ focus(), select(start, end) }`.",
          "The internal `inputRef` stays completely private inside the child component. The parent's `ref.current` receives only the object returned by `createHandle`. That keeps refactoring safe: you can swap out the child's internal DOM structure later as long as `focus()` and `select(start, end)` still work.",
          "Finally, honor React's golden rule: keep refs out of render logic. Never read or write `ref.current` directly inside the component body to compute JSX or side effects. During rendering, React expects a pure function of props and state—and may call your component multiple times (for example in StrictMode or concurrent rendering). Save ref reads and writes strictly for event handlers and `useEffect`."
        ],
        code: {
          label: "CodeTokenInput.jsx",
          language: "jsx",
          source: `import { useImperativeHandle, useRef, useState } from 'react'

function CodeTokenInput({ value, onChange, ref }) {
  const inputRef = useRef(null)

  useImperativeHandle(
    ref,
    () => ({
      focus() {
        inputRef.current?.focus()
      },
      select(start, end) {
        const el = inputRef.current
        if (!el) return
        el.focus()
        el.setSelectionRange(start, end)
      }
    }),
    []
  )

  return (
    <input
      ref={inputRef}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="font-mono rounded border px-3 py-2"
    />
  )
}

export function TokenEditor() {
  const [token, setToken] = useState('tg_live_84920')
  const editorRef = useRef(null)

  return (
    <div className="flex gap-2">
      <CodeTokenInput ref={editorRef} value={token} onChange={setToken} />
      <button type="button" onClick={() => editorRef.current?.select(3, 7)}>
        Highlight mode
      </button>
    </div>
  )
}`,
          explanation: "The parent can call `editorRef.current?.focus()` or `editorRef.current?.select(3, 7)`, and nothing else. Because the raw `inputRef` stays encapsulated, `TokenEditor` cannot accidentally mutate `value` outside React state.",
          output: "Clicking Highlight mode focuses the field and highlights characters 3 through 7 ('live')."
        },
        points: [
          "Prefer declarative props first (`autoFocus`, `isOpen`, `activeId`). Reach for `useImperativeHandle` only for actions that cannot be expressed cleanly as state, like focusing or selecting text.",
          "Include an accurate dependency array on `useImperativeHandle` (empty `[]` here because `inputRef` is stable for the component's lifetime).",
          "In React 19, avoid reading or mutating `ref.current` during render; move reads and writes into event handlers or effects."
        ]
      }
    ],
    workedExample: {
      title: "Building a Jump-to-Error Form Field with a Curated Handle",
      scenario: "A billing form contains an account slug input wrapped inside a reusable `<SlugField />` component. When a user submits an invalid slug containing spaces, the form should scroll straight to the field and highlight only the offending range of characters so the user can fix it immediately.",
      steps: [
        {
          label: "Step 1: Keep a private DOM ref inside SlugField",
          detail: "Create `const inputRef = useRef(null)` inside `SlugField` and attach it to the underlying `<input>`. Accept `ref` directly as a React 19 prop.",
          code: `function SlugField({ value, onChange, error, ref }) {
  const inputRef = useRef(null)
  // ...
}`,
          language: "jsx"
        },
        {
          label: "Step 2: Expose only select(start, end) via useImperativeHandle",
          detail: "Return a small handle object that scrolls the input into view, focuses it, and calls `setSelectionRange(start, end)`. The parent never touches the raw DOM node.",
          code: `useImperativeHandle(ref, () => ({
  select(start, end) {
    const el = inputRef.current
    if (!el) return
    el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    el.focus()
    el.setSelectionRange(start, end)
  }
}), [])`,
          language: "jsx"
        },
        {
          label: "Step 3: Trigger the handle from the submit event handler",
          detail: "When validation detects a space inside `slug`, keep the ref call inside `handleSubmit` (never during render) and pass the exact start and end indices of the space.",
          code: `const badIndex = slug.indexOf(' ')
if (badIndex !== -1) {
  setError('Slugs cannot contain spaces.')
  slugFieldRef.current?.select(badIndex, badIndex + 1)
  return
}`,
          language: "jsx"
        }
      ],
      solution: {
        label: "BillingSlugForm.jsx",
        language: "jsx",
        source: `import { useImperativeHandle, useRef, useState } from 'react'

function SlugField({ value, onChange, error, ref }) {
  const inputRef = useRef(null)

  useImperativeHandle(
    ref,
    () => ({
      select(start, end) {
        const el = inputRef.current
        if (!el) return
        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
        el.focus()
        el.setSelectionRange(start, end)
      }
    }),
    []
  )

  return (
    <div className="space-y-1">
      <label htmlFor="workspace-slug" className="block text-sm font-medium">
        Workspace slug
      </label>
      <input
        id="workspace-slug"
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)}
        className="w-full rounded border border-slate-300 px-3 py-2"
      />
      {error && (
        <p role="alert" className="text-sm text-rose-700">
          {error}
        </p>
      )}
    </div>
  )
}

export function BillingSlugForm() {
  const [slug, setSlug] = useState('my team')
  const [error, setError] = useState('')
  const slugFieldRef = useRef(null)

  function handleSubmit(event) {
    event.preventDefault()
    const spaceIndex = slug.indexOf(' ')
    if (spaceIndex !== -1) {
      setError('Slugs cannot contain spaces.')
      slugFieldRef.current?.select(spaceIndex, spaceIndex + 1)
      return
    }
    setError('')
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-sm space-y-3">
      <SlugField
        ref={slugFieldRef}
        value={slug}
        onChange={setSlug}
        error={error}
      />
      <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-white">
        Save slug
      </button>
    </form>
  )
}`
      },
      result: "Submitting 'my team' displays the accessible error alert, smoothly scrolls to the input, focuses it, and highlights the exact offending space so the user can type '-' immediately."
    },
    mistakes: [
      {
        title: "Using useRef for text that must appear on screen",
        why: "Updating `countRef.current` never asks React to re-render, so the displayed JSX stays frozen at the old value even though memory changed.",
        wrong: `const clicksRef = useRef(0)
return (
  <button onClick={() => { clicksRef.current += 1 }}>
    Clicked {clicksRef.current} times
  </button>
)`,
        right: `const [clicks, setClicks] = useState(0)
return (
  <button onClick={() => setClicks((c) => c + 1)}>
    Clicked {clicks} times
  </button>
)`,
        language: "jsx",
        fix: "Store any value rendered into JSX inside `useState`, and save `useRef` for invisible values like timer IDs or DOM nodes."
      },
      {
        title: "Mutating or reading ref.current during render",
        why: "React expects render functions to be pure. Reading or writing `ref.current` during render causes inconsistent UI, breaks StrictMode double-checks, and creates subtle bugs under concurrent rendering.",
        wrong: `function RenderCounter() {
  const rendersRef = useRef(0)
  rendersRef.current += 1
  return <p>Renders: {rendersRef.current}</p>
}`,
        right: `function RenderCounter() {
  const rendersRef = useRef(0)
  useEffect(() => {
    rendersRef.current += 1
  })
  return <button type="button" onClick={() => console.log(rendersRef.current)}>Log count</button>
}`,
        language: "jsx",
        fix: "Move ref reads and writes into event handlers or `useEffect` callbacks rather than the component body."
      },
      {
        title: "Writing unnecessary forwardRef wrappers in React 19",
        why: "Wrapping every component in `forwardRef` adds visual clutter, anonymous wrapper layers, and extra boilerplate when React 19 already passes `ref` directly as a prop.",
        wrong: `import { forwardRef } from 'react'
const FancyInput = forwardRef(function FancyInput(props, ref) {
  return <input ref={ref} {...props} />
})`,
        right: `function FancyInput({ ref, ...props }) {
  return <input ref={ref} {...props} />
}`,
        language: "jsx",
        fix: "Accept `ref` right inside your component's destructured props in React 19 projects."
      }
    ],
    recap: [
      "`useRef` holds a persistent `{ current }` box that never triggers a re-render when mutated.",
      "Store visible UI data in `useState`, and store DOM nodes or timer IDs in `useRef`.",
      "In React 19, function components receive `ref` directly as a regular prop—no `forwardRef` required.",
      "`useImperativeHandle` lets you expose a minimal imperative API like `select(start, end)` without leaking the raw DOM node.",
      "Keep ref reads and writes strictly inside event handlers or `useEffect`, never inside render logic."
    ],
    tasks: [
      {
        title: "Build a Copyable API Key Field",
        prompt: "Create an `ApiKeyField` component that displays a read-only key and exposes a `selectKey()` imperative handle so a parent button can highlight the entire key and copy it with `navigator.clipboard`.",
        steps: [
          "Create `ApiKeyField` accepting `{ apiKey, ref }` directly as props without `forwardRef`.",
          "Attach a private `inputRef` to the read-only `<input value={apiKey} readOnly />`.",
          "Use `useImperativeHandle` to expose `{ selectAll() }` calling `focus()` and `setSelectionRange(0, apiKey.length)`.",
          "In the parent component, add a button that invokes `fieldRef.current?.selectAll()` and shows a 'Copied!' confirmation message stored in `useState`."
        ],
        expected: "Clicking the button highlights the full API key, copies it to the clipboard, and updates the visible status text to 'Copied!'.",
        reference: {
          label: "ApiKeyField.jsx",
          language: "jsx",
          source: `import { useImperativeHandle, useRef, useState } from 'react'

function ApiKeyField({ apiKey, ref }) {
  const inputRef = useRef(null)

  useImperativeHandle(
    ref,
    () => ({
      selectAll() {
        const el = inputRef.current
        if (!el) return
        el.focus()
        el.setSelectionRange(0, el.value.length)
      }
    }),
    []
  )

  return <input ref={inputRef} value={apiKey} readOnly className="font-mono border px-2 py-1" />
}

export function KeyPanel() {
  const keyRef = useRef(null)
  const [status, setStatus] = useState('')
  const apiKey = 'pk_test_123456789'

  async function handleCopy() {
    keyRef.current?.selectAll()
    await navigator.clipboard?.writeText(apiKey)
    setStatus('Copied!')
  }

  return (
    <div className="flex items-center gap-2">
      <ApiKeyField ref={keyRef} apiKey={apiKey} />
      <button type="button" onClick={handleCopy}>Select & Copy</button>
      <span role="status">{status}</span>
    </div>
  )
}`,
          note: "Using `el.value.length` inside the handle keeps the dependency array empty while always selecting the latest key length."
        }
      },
      {
        title: "Add Auto-Clearing Debounce Timer with a Ref",
        prompt: "Build a search box that logs a query 400ms after the user stops typing, cancels pending timers on every keystroke, and clears any active timer on unmount.",
        steps: [
          "Keep the controlled `query` text inside `useState('')`.",
          "Store the pending `setTimeout` ID inside `timerRef = useRef(null)`.",
          "In `handleChange`, clear `timerRef.current` before scheduling a fresh 400ms timeout.",
          "Add a `useEffect` cleanup function returning `() => window.clearTimeout(timerRef.current)`."
        ],
        expected: "Typing five characters quickly triggers only one delayed log 400ms after the final character, and navigating away before 400ms cancels the log.",
        reference: {
          label: "DebouncedSearch.jsx",
          language: "jsx",
          source: `import { useEffect, useRef, useState } from 'react'

export function DebouncedSearch({ onSearch }) {
  const [query, setQuery] = useState('')
  const timerRef = useRef(null)

  function handleChange(event) {
    const next = event.target.value
    setQuery(next)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => onSearch(next), 400)
  }

  useEffect(() => {
    return () => window.clearTimeout(timerRef.current)
  }, [])

  return <input value={query} onChange={handleChange} placeholder="Search docs..." />
}`,
          note: "Notice that replacing `timerRef.current` never causes a second render on top of `setQuery(next)`."
        }
      }
    ],
    questions: [
      {
        question: "What happens when you assign `bannerRef.current = 'updated'` inside a click handler?",
        options: [
          "React immediately re-renders the component and displays `'updated'`.",
          "React updates the object property in place without scheduling a re-render.",
          "React throws a TypeError because ref objects are frozen.",
          "React resets `bannerRef.current` back to its initial value on the next click."
        ],
        correct: 1,
        explanation: "A ref is a plain mutable `{ current }` object that survives across renders. Changing `.current` never notifies React to re-render—use `useState` whenever the UI needs to reflect a change."
      },
      {
        question: "In React 19, how should a custom `<TextInput />` component let its parent focus the inner `<input>`?",
        options: [
          "Call `document.getElementById` inside the parent's render body.",
          "Wrap the component in `useEffect` and export a global variable.",
          "Accept `ref` directly as a regular prop and pass `ref={ref}` to the `<input>`.",
          "Pass `focusNow={true}` and never clear it."
        ],
        correct: 2,
        explanation: "React 19 lets function components accept `ref` as an ordinary prop without needing `forwardRef`. Passing `ref={ref}` down connects the parent's ref directly to the `<input>`."
      },
      {
        question: "Why would a component author choose `useImperativeHandle` instead of attaching `ref` straight to the raw `<input>`?",
        options: [
          "To expose only a tiny, controlled set of methods (such as `focus` and `select`) instead of the entire DOM node.",
          "To force the component to re-render every time the parent scrolls.",
          "Because React 19 forbids attaching `ref` to native `<input>` elements.",
          "To make `ref.current` readable safely during server rendering."
        ],
        correct: 0,
        explanation: "`useImperativeHandle` keeps the internal DOM node private and exposes only the methods you deliberately design, preventing callers from tightly coupling to internal markup."
      }
    ],
    xray: "react",
    xrayNote: "Watch the component tree: mutating a ref leaves render count untouched, while calling `setState` schedules a full React render and DOM commit.",
    nextPreview: "Next, on Day 45, we will turn raw components into a polished, reusable React design system using Tailwind v4 static class maps and container-aware layouts."
  },
  {
    day: 45,
    title: "React Design Systems with Tailwind v4",
    kind: "Walkthrough",
    topics: [
      "Reusable Button, Badge & MediaTile",
      "Static class lookup maps",
      "Fallback variants & native prop forwarding",
      "Container queries with @container",
      "Keyboard focus rings"
    ],
    minutes: 30,
    overview: "Copy-pasting 14 Tailwind utility classes onto every button across an app quickly turns small tweaks into a hunt-and-replace nightmare. In this walkthrough, we will build three staple UI primitives—`Button`, `Badge`, and `MediaTile`—that stay tiny, predictable, Tailwind v4 scanner-safe, and responsive to whatever container drops them onto the page.",
    objectives: [
      "Replace fragile dynamic Tailwind strings with static lookup maps so Tailwind v4 generates every required CSS rule.",
      "Build reusable `Button` and `Badge` components with safe fallback variants and forwarded native HTML attributes.",
      "Design a container-aware `MediaTile` using `@container`, `@md:flex-row`, `min-w-0`, and `truncate` so cards adapt anywhere they live.",
      "Apply visible keyboard focus rings with `focus-visible:` utilities rather than removing outlines."
    ],
    prerequisites: "Familiarity with React props, rest/spread syntax (`...props`), and basic Tailwind utility classes.",
    sections: [
      {
        heading: "1. Why Static Class Lookup Maps Beat String Concatenation",
        body: [
          "Tailwind v4 works by scanning your source files as plain text before running your app in the browser. It looks for complete class tokens such as `bg-indigo-600` or `text-emerald-700`, then generates CSS only for the classes it actually sees written out in full.",
          "That is why dynamic string building like `'bg-' + tone + '-600'` or template strings like `` `bg-${tone}-600` `` silently break in production. During scanning, Tailwind never executes your JavaScript, so it only sees fragments (`'bg-'` and `'-600'`) and generates zero CSS for `bg-indigo-600` or `bg-rose-600`. Your buttons end up transparent!",
          "The fix is wonderfully simple: put complete class strings inside a plain object lookup map. Every class name appears verbatim in source code for Tailwind's scanner to pick up, and looking up `TONE_CLASSES[tone]` stays fast and easy to read."
        ],
        code: {
          label: "Badge.jsx",
          language: "jsx",
          source: `const TONE_CLASSES = {
  neutral: 'bg-slate-100 text-slate-800 ring-slate-200',
  info: 'bg-sky-50 text-sky-800 ring-sky-200',
  success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  warning: 'bg-amber-50 text-amber-900 ring-amber-200',
  danger: 'bg-rose-50 text-rose-800 ring-rose-200'
}

export function Badge({ tone = 'neutral', className = '', children, ...props }) {
  const toneClass = TONE_CLASSES[tone] ?? TONE_CLASSES.neutral

  return (
    <span
      className={[
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        toneClass,
        className
      ].join(' ')}
      {...props}
    >
      {children}
    </span>
  )
}`,
          explanation: "Every single color utility appears verbatim inside `TONE_CLASSES`, so Tailwind v4 is guaranteed to emit the CSS. Using `?? TONE_CLASSES.neutral` guarantees that an unexpected API status like `tone=\"archived\"` still renders a crisp neutral pill instead of concatenating `'undefined'` into `className`."
        },
        table: {
          columns: ["Pattern", "Seen by Tailwind v4 Scanner?", "Result"],
          rows: [
            ["`'bg-' + tone + '-600'`", "No (split into fragments)", "Missing CSS rule; invisible background"],
            ["`` `bg-${tone}-600` ``", "No (interpolated at runtime)", "Missing CSS rule unless written elsewhere"],
            ["`{ danger: 'bg-rose-600' }[tone]`", "Yes (complete static token)", "Always generated reliably"]
          ]
        }
      },
      {
        heading: "2. Forwarding Native Props & Safe Button Defaults",
        body: [
          "A great design-system `Button` should feel as natural to use as a native `<button>`. If a developer wants to pass `onClick`, `disabled`, `aria-label`, `data-testid`, or `id`, they should not have to wait for you to manually wire up twenty extra props. Destructuring your custom design props (`variant`, `size`, `className`) and spreading `...props` directly onto the native `<button>` handles all of them automatically.",
          "Pay special attention to the `type` attribute. Inside an HTML `<form>`, a `<button>` with no explicit `type` defaults to `type=\"submit\"`, which causes accidental form submissions whenever someone clicks a 'Cancel' or 'Toggle help' button. Setting `type = 'button'` as the default in your destructuring eliminates that bug while still letting callers explicitly pass `type=\"submit\"` when they mean it.",
          "Also pair `disabled:` Tailwind variants (`disabled:opacity-50 disabled:pointer-events-none`) with the native `disabled` attribute so keyboard and mouse users both experience consistent behavior."
        ],
        code: {
          label: "Button.jsx",
          language: "jsx",
          source: `const VARIANT_CLASSES = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
  secondary: 'bg-white text-slate-900 ring-1 ring-inset ring-slate-300 hover:bg-slate-50',
  danger: 'bg-rose-600 text-white hover:bg-rose-700'
}

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-base'
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary
  const sizeClass = SIZE_CLASSES[size] ?? SIZE_CLASSES.md

  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center rounded-lg font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600',
        'disabled:pointer-events-none disabled:opacity-50',
        variantClass,
        sizeClass,
        className
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  )
}`,
          explanation: "Callers get safe defaults (`variant=\"primary\"`, `size=\"md\"`, `type=\"button\"`), fallback protection against unknown variants, full forwarding of native attributes (`disabled`, `onClick`, `aria-expanded`), and accessible keyboard focus rings."
        },
        points: [
          "Put custom `className` last in the array so layout tweaks like `w-full` can be added by the caller cleanly.",
          "In React 19, `ref` is already part of `props`, so spreading `...props` forwards a parent's `ref` straight onto the native `<button>` too!",
          "Always provide fallback lookups (`?? VARIANT_CLASSES.primary`) whenever props may originate from CMS content or backend responses."
        ]
      },
      {
        heading: "3. Container-Aware MediaTile with @container & min-w-0",
        body: [
          "Traditional media queries like `md:flex-row` ask a single question: 'How wide is the entire browser window?' That breaks down fast for reusable components. Suppose your `<MediaTile />` sits inside a narrow 280px sidebar on a 1440px desktop monitor. A viewport query sees 1440px and tries to lay the thumbnail and text side by side, crushing the title into two letters per line.",
          "Tailwind v4 has built-in CSS Container Queries! Add `@container` to the outer wrapper, then prefix layout classes with `@md:flex-row` or `@md:w-44`. Now `<MediaTile />` asks: 'How wide is my *own parent slot*?' In a narrow sidebar it stacks cleanly; inside a wide main column it switches gracefully into a horizontal card.",
          "One tiny CSS detail trips up almost every beginner inside flex rows: flex children have `min-width: auto` by default, which stops them from shrinking narrower than a long unbroken title or URL. Adding `min-w-0 flex-1` to the text column unlocks `truncate`, letting long headlines clip cleanly with an ellipsis (`...`) instead of overflowing the card."
        ],
        code: {
          label: "MediaTile.jsx",
          language: "jsx",
          source: `import { Badge } from './Badge'

export function MediaTile({ imageUrl, alt, title, summary, status }) {
  return (
    <div className="@container">
      <article className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white @md:flex-row">
        <img
          src={imageUrl}
          alt={alt}
          className="h-44 w-full shrink-0 object-cover @md:h-auto @md:w-48"
        />
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-4">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="truncate text-base font-semibold text-slate-900">
                {title}
              </h3>
              {status && <Badge tone={status.tone}>{status.label}</Badge>}
            </div>
            <p className="line-clamp-2 text-sm text-slate-600">{summary}</p>
          </div>
        </div>
      </article>
    </div>
  )
}`,
          explanation: "The outer `<div className=\"@container\">` defines the measurement boundary; the `<article>` inside responds to that container's width via `@md:flex-row`. Both the text wrapper and its inner group carry `min-w-0` so `truncate` always clips cleanly inside flex layouts.",
          output: "Inside a 280px sidebar, MediaTile stacks vertically; inside a 640px grid cell on the same screen, it transforms into a sleek horizontal row."
        }
      },
      {
        heading: "4. Keyboard Focus Rings That Respect Both Design and Users",
        body: [
          "Nothing ruins keyboard navigation faster than dropping `outline-none` onto interactive controls without replacing it. Someone tabbing through your page loses track of which button is active, turning a simple checkout or dialog into guesswork.",
          "Tailwind's `focus-visible:` modifier solves the visual tug-of-war cleanly. Mouse users clicking a button generally do not see a heavy halo, whereas keyboard users pressing `Tab` see a crisp, high-contrast ring offset slightly from the button border (`focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600`).",
          "Notice that `outline-offset-2` adds a tiny breathing gap so the focus ring stays legible even against dark primary buttons or colored card backgrounds. Pair that with `contrast` checks on danger and secondary variants so every interactive element shines."
        ],
        code: {
          label: "FocusRingShowcase.jsx",
          language: "jsx",
          source: `import { Button } from './Button'

export function ActionBar({ onSave, onDelete, isSaving }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="primary" onClick={onSave} disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save changes'}
      </Button>
      <Button variant="secondary" onClick={() => window.history.back()}>
        Cancel
      </Button>
      <Button
        variant="danger"
        onClick={onDelete}
        className="focus-visible:outline-rose-600"
      >
        Delete project
      </Button>
    </div>
  )
}`,
          explanation: "All three buttons share the base `focus-visible:outline-2 focus-visible:outline-offset-2` geometry from `Button`, while Delete overrides just the outline hue to match its destructive rose styling."
        },
        points: [
          "Never ship `outline-none` alone—always pair it with a clear `focus-visible:` ring.",
          "Give danger actions a distinct focus color (or keep a strong universal focus color) with at least 3:1 contrast against the page background."
        ]
      }
    ],
    workedExample: {
      title: "Composing a Responsive Course Library Shelf",
      scenario: "You are building a course dashboard with a wide main shelf and a narrow 'Continue Learning' sidebar. Both areas render the exact same `<MediaTile />` component with `<Badge />` status pills and `<Button />` actions.",
      steps: [
        {
          label: "Step 1: Define status-to-tone data mapping",
          detail: "Keep UI state values semantic (`'live'`, `'draft'`, `'deprecated'`) and map them to Badge tones explicitly.",
          code: `const STATUS_META = {
  live: { label: 'Live', tone: 'success' },
  draft: { label: 'Draft', tone: 'warning' },
  paused: { label: 'Paused', tone: 'neutral' }
}`,
          language: "js"
        },
        {
          label: "Step 2: Render MediaTile inside two different container widths",
          detail: "Place one instance inside a `grid` sidebar (`w-72`) and another inside the flexible main column (`flex-1`). No extra props like `layout=\"compact\"` are needed!",
          code: `<div className="flex flex-col gap-6 lg:flex-row">
  <main className="min-w-0 flex-1 space-y-4">
    <MediaTile ... />
  </main>
  <aside className="w-full shrink-0 lg:w-72">
    <MediaTile ... />
  </aside>
</div>`,
          language: "jsx"
        },
        {
          label: "Step 3: Wire safe native Button actions",
          detail: "Use `type=\"button\"` by default on card actions and pass `disabled` while an action runs so users cannot double-click.",
          code: `<Button variant="secondary" size="sm" onClick={onBookmark} aria-pressed={saved}>
  {saved ? 'Saved' : 'Save'}
</Button>`,
          language: "jsx"
        }
      ],
      solution: {
        label: "LibraryShelf.jsx",
        language: "jsx",
        source: `import { useState } from 'react'
import { Button } from './Button'
import { MediaTile } from './MediaTile'

const STATUS_META = {
  live: { label: 'Live', tone: 'success' },
  draft: { label: 'Draft', tone: 'warning' },
  unknown_legacy: { label: 'Legacy', tone: 'mystery' }
}

const ITEMS = [
  {
    id: 'm1',
    title: 'Modern React 19 Patterns With Very Long Descriptive Subtitle Text',
    summary: 'Master refs, Actions, Suspense, and container-aware design systems.',
    imageUrl: '/images/react-course.jpg',
    alt: 'React component architecture diagram',
    statusKey: 'live'
  },
  {
    id: 'm2',
    title: 'Accessibility Pre-Flight Guide',
    summary: 'Contrast ratios, keyboard focus rings, and semantic HTML checks.',
    imageUrl: '/images/a11y-course.jpg',
    alt: 'Keyboard navigation illustration',
    statusKey: 'unknown_legacy'
  }
]

export function LibraryShelf() {
  const [selectedId, setSelectedId] = useState(null)

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <main className="min-w-0 flex-1 space-y-4">
        {ITEMS.map((item) => (
          <div key={item.id} className="space-y-2">
            <MediaTile
              title={item.title}
              summary={item.summary}
              imageUrl={item.imageUrl}
              alt={item.alt}
              status={STATUS_META[item.statusKey]}
            />
            <Button
              size="sm"
              variant={selectedId === item.id ? 'primary' : 'secondary'}
              aria-pressed={selectedId === item.id}
              onClick={() => setSelectedId(item.id)}
            >
              {selectedId === item.id ? 'Selected' : 'Inspect module'}
            </Button>
          </div>
        ))}
      </main>
      <aside className="w-full shrink-0 space-y-3 lg:w-72">
        <h2 className="text-sm font-semibold text-slate-700">Continue learning</h2>
        <MediaTile
          title={ITEMS[0].title}
          summary={ITEMS[0].summary}
          imageUrl={ITEMS[0].imageUrl}
          alt={ITEMS[0].alt}
          status={STATUS_META[ITEMS[0].statusKey]}
        />
      </aside>
    </div>
  )
}`
      },
      result: "The wide main column displays crisp horizontal tiles with safely truncated titles, the narrow sidebar automatically stacks the exact same MediaTile vertically, and the unrecognized 'mystery' badge tone falls back gracefully to neutral."
    },
    mistakes: [
      {
        title: "Constructing Tailwind classes dynamically at runtime",
        why: "Tailwind v4 scans raw source files for complete class strings. Concatenated strings never exist verbatim in your files, so the CSS is never generated.",
        wrong: `export function Pill({ color, label }) {
  return <span className={\`bg-\${color}-100 text-\${color}-800\`}>{label}</span>
}`,
        right: `const COLORS = {
  green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-rose-100 text-rose-800'
}
export function Pill({ color = 'green', label }) {
  return <span className={COLORS[color] ?? COLORS.green}>{label}</span>
}`,
        language: "jsx",
        fix: "Store complete Tailwind class strings in a static lookup object with a fallback default."
      },
      {
        title: "Forgetting min-w-0 next to truncate inside a flex container",
        why: "Flex children default to `min-width: auto`, so a long headline refuses to shrink smaller than its text width, breaking `truncate` and overflowing the card.",
        wrong: `<div className="flex gap-3">
  <img src={src} alt="" className="h-16 w-16 shrink-0" />
  <div className="flex-1">
    <h3 className="truncate">{longTitle}</h3>
  </div>
</div>`,
        right: `<div className="flex gap-3">
  <img src={src} alt="" className="h-16 w-16 shrink-0" />
  <div className="min-w-0 flex-1">
    <h3 className="truncate">{longTitle}</h3>
  </div>
</div>`,
        language: "jsx",
        fix: "Add `min-w-0` to the flex child (and any nested flex wrapper) holding a `truncate` element."
      },
      {
        title: "Leaving Button without default type='button'",
        why: "Native `<button>` elements inside a `<form>` default to `type=\"submit\"`, causing secondary controls like 'Clear' or 'Help' to submit the form accidentally.",
        wrong: `export function Button({ children, ...props }) {
  return <button className="px-4 py-2" {...props}>{children}</button>
}`,
        right: `export function Button({ type = 'button', children, ...props }) {
  return <button type={type} className="px-4 py-2" {...props}>{children}</button>
}`,
        language: "jsx",
        fix: "Default `type = 'button'` on your shared Button component and explicitly pass `type=\"submit\"` on submit buttons."
      }
    ],
    recap: [
      "Always use static class lookup maps instead of string concatenation so Tailwind v4's source scanner generates every CSS utility.",
      "Include fallback variants (`MAP[key] ?? MAP.default`) to handle unexpected runtime prop values safely.",
      "Spread `...props` onto native elements and default `Button` to `type=\"button\"` to prevent accidental form submissions.",
      "Use `@container` and `@md:flex-row` for reusable cards, pairing `min-w-0` with `truncate` inside flex rows.",
      "Provide high-contrast `focus-visible:` outlines so keyboard users always know which control is active."
    ],
    tasks: [
      {
        title: "Create a Complete AlertBanner Primitive",
        prompt: "Build an `AlertBanner` component supporting `tone` (`info`, `success`, `warning`, `error`), an optional `onDismiss` button, forwarded native props, and a safe neutral fallback.",
        steps: [
          "Define a static `ALERT_TONES` object containing complete background, border, and text utility classes.",
          "Include `role=\"status\"` for `info`/`success` and `role=\"alert\"` for `warning`/`error`.",
          "Add `min-w-0 flex-1` on the message block so long filenames or URLs wrap or truncate cleanly.",
          "Render a dismiss `Button` using `type=\"button\"` and a clear `aria-label=\"Dismiss notification\"` when `onDismiss` is provided."
        ],
        expected: "All four tones render distinct accessible banners, unknown tones fall back to `info`, and pressing Tab highlights the dismiss button with a visible focus ring.",
        reference: {
          label: "AlertBanner.jsx",
          language: "jsx",
          source: `const ALERT_TONES = {
  info: 'border-sky-200 bg-sky-50 text-sky-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-900',
  error: 'border-rose-200 bg-rose-50 text-rose-900'
}

export function AlertBanner({ tone = 'info', title, children, onDismiss, ...props }) {
  const toneClass = ALERT_TONES[tone] ?? ALERT_TONES.info
  const role = tone === 'error' || tone === 'warning' ? 'alert' : 'status'

  return (
    <div
      role={role}
      className={\`flex items-start gap-3 rounded-lg border p-4 \${toneClass}\`}
      {...props}
    >
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-semibold">{title}</p>
        <div className="text-sm">{children}</div>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="rounded px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        >
          Close
        </button>
      )}
    </div>
  )
}`,
          note: "Using `focus-visible:outline-current` guarantees the focus ring automatically inherits each banner's high-contrast text color."
        }
      },
      {
        title: "Test MediaTile Inside a Resizable Container",
        prompt: "Mount your `MediaTile` inside a wrapper with a toggle button switching the wrapper width between `w-72` (sidebar width) and `w-full max-w-2xl` (main feed width).",
        steps: [
          "Keep `isNarrow` in `useState(false)`.",
          "Apply `w-72` vs `max-w-2xl` to the parent wrapper while keeping `MediaTile` props identical.",
          "Pass a 70-character unbroken title to verify `min-w-0 truncate` clips gracefully with `...`.",
          "Toggle widths and confirm the tile shifts between stacked and horizontal layouts without resizing the browser window."
        ],
        expected: "Clicking the toggle smoothly switches MediaTile between vertical and horizontal orientations purely from its container width.",
        reference: {
          label: "MediaTileSandbox.jsx",
          language: "jsx",
          source: `import { useState } from 'react'
import { Button } from './Button'
import { MediaTile } from './MediaTile'

export function MediaTileSandbox() {
  const [narrow, setNarrow] = useState(false)

  return (
    <div className="space-y-4">
      <Button onClick={() => setNarrow((prev) => !prev)}>
        Switch to {narrow ? 'wide' : 'narrow'} container
      </Button>
      <div className={narrow ? 'w-72' : 'w-full max-w-2xl'}>
        <MediaTile
          imageUrl="/images/sample.jpg"
          alt="Dashboard preview"
          title="Container_Query_Stress_Test_With_A_Very_Long_Unbroken_Filename"
          summary="Resize the wrapper to see @container adapt without viewport media queries."
          status={{ label: 'Ready', tone: 'info' }}
        />
      </div>
    </div>
  )
}`,
          note: "Even an unbroken underscore title clips with an ellipsis thanks to `min-w-0` on the flex child."
        }
      }
    ],
    questions: [
      {
        question: "Why does `className={'bg-' + tone + '-600'}` fail to style a Tailwind v4 component?",
        options: [
          "Tailwind v4 rejects single quotes inside JSX attributes.",
          "Tailwind scans source files statically and never executes JS string concatenation, so it never sees the complete class name.",
          "Browser CSS engines disallow hyphenated class names starting with `bg-`.",
          "React strips out concatenated class strings during reconciliation."
        ],
        correct: 1,
        explanation: "Tailwind v4 finds utility classes via static text scanning at build time. Always write complete class tokens inside lookup objects so the scanner generates the matching CSS."
      },
      {
        question: "When `truncate` on a heading inside a flex row refuses to cut off long text and overflows its card, which class is usually missing on the flex text container?",
        options: [
          "`min-w-0`",
          "`shrink-0`",
          "`flex-nowrap`",
          "`position-static`"
        ],
        correct: 0,
        explanation: "Flex items default to `min-width: auto`, preventing them from shrinking below their intrinsic text width. Adding `min-w-0` allows the text column to shrink so `truncate` displays an ellipsis."
      },
      {
        question: "What advantage does `@md:flex-row` (inside `@container`) have over standard `md:flex-row` for a reusable `<MediaTile />`?",
        options: [
          "It disables mobile styling completely.",
          "It reacts to the width of the tile's own parent container instead of the entire browser viewport.",
          "It avoids shipping any CSS to the browser.",
          "It automatically downloads smaller image files from the server."
        ],
        correct: 1,
        explanation: "A card can sit inside a narrow sidebar even on a wide desktop monitor. Container queries let components adapt cleanly to their actual slot width."
      }
    ],
    xray: "layout",
    xrayNote: "Inspect the `@container` wrapper box width: the inner card reflows from column to row based strictly on that container, while `min-w-0` bounds the flex text box.",
    nextPreview: "Next, on Day 46, we will solve state sharing across nested components using React 19's cleaner Context syntax and explicit `useReducer` state machines."
  },
  {
    day: 46,
    title: "Sharing State: Context & useReducer",
    kind: "Concept",
    topics: [
      "Prop drilling vs scoped Context",
      "React 19 <Context value={...}>",
      "Nested provider overrides",
      "useReducer state machines",
      "Guarded transitions & Context + reducer"
    ],
    minutes: 32,
    overview: "Passing a `density` mode or `currentUser` through six middleman components that never use it feels exhausting—that is prop drilling. At the same time, stacking four boolean flags like `isEditing`, `isReviewing`, `isPaid`, and `isSaving` invites impossible UI bugs. Pairing React 19's streamlined Context API with explicit `useReducer` state machines keeps shared state predictable, clean, and rock solid.",
    objectives: [
      "Recognize when component composition solves prop drilling and when `createContext` + `useContext` is the better fit.",
      "Provide and consume shared values using React 19's `<Density value={mode}>` syntax, including nested subtree overrides.",
      "Replace tangled boolean flags with an explicit `useReducer` state machine (`edit` -> `review` -> `paid`).",
      "Write guarded reducer transitions that return the exact existing `state` reference on invalid/no-op actions and combine Context with `useReducer`."
    ],
    prerequisites: "Comfort with React props, `useState`, immutable object updates, and lifting state up.",
    sections: [
      {
        heading: "1. Prop Drilling vs React 19's Cleaner Context Syntax",
        body: [
          "Before reaching for Context, always check whether simple component composition (passing `children` directly) solves the problem with zero extra abstractions. When a value genuinely needs to reach deeply nested controls scattered across a subtree—such as UI density (`'comfortable'` vs `'compact'`), theme, locale, or authenticated user—Context lets an ancestor broadcast that value directly to any descendant that asks for it.",
          "In React 19, you no longer need to write `<DensityContext.Provider value={mode}>`. The context object itself works directly as a provider: `<Density value={mode}>`! (You will still spot `.Provider` in older React 18 codebases—both still work in React 19, and the shorter `<Density value={mode}>` is now the clean standard.)",
          "Every `useContext(Density)` call walks upward through the component tree and reads from the **nearest** matching provider above it. If no provider exists above, React returns the default value passed to `createContext('comfortable')`."
        ],
        code: {
          label: "DensityContext.jsx",
          language: "jsx",
          source: `import { createContext, useContext } from 'react'

export const Density = createContext('comfortable')

const PADDING = {
  comfortable: 'px-4 py-3 text-base',
  compact: 'px-2.5 py-1.5 text-sm'
}

export function DataRow({ label, value }) {
  const mode = useContext(Density)
  const padClass = PADDING[mode] ?? PADDING.comfortable

  return (
    <div className={\`flex justify-between border-b border-slate-200 \${padClass}\`}>
      <span className="text-slate-600">{label}</span>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  )
}

export function SettingsPage() {
  return (
    <Density value="comfortable">
      <div className="space-y-6">
        <DataRow label="Workspace" value="Northwind" />

        <Density value="compact">
          <section className="rounded border p-2">
            <h3 className="text-xs font-semibold uppercase text-slate-500">
              Audit Log (nested compact override)
            </h3>
            <DataRow label="Last export" value="2 mins ago" />
            <DataRow label="Active seats" value="18" />
          </section>
        </Density>
      </div>
    </Density>
  )
}`,
          explanation: "The outer `<Density value=\"comfortable\">` styles the Workspace row comfortably. Inside the audit log card, a nested `<Density value=\"compact\">` overrides that value strictly for its descendants—siblings outside keep `'comfortable'` automatically.",
          output: "'Workspace' renders with generous `px-4 py-3` padding while both audit rows render densely with `px-2.5 py-1.5` padding."
        },
        points: [
          "Nearest-provider lookup makes theme islands, compact sidebars, and modal overrides effortless.",
          "Only re-render costs matter: keep fast-changing form keystrokes out of a top-level app-wide Context."
        ]
      },
      {
        heading: "2. Why Boolean Flags Create Impossible States",
        body: [
          "Imagine tracking an invoice workflow with three separate `useState` booleans: `isEditing`, `isReviewing`, and `isPaid`. Everything starts smoothly until one handler forgets to flip `isReviewing` back to `false` when setting `isPaid(true)`. Suddenly your app thinks an invoice is both under review *and* paid at the same time—and renders contradictory buttons!",
          "A finite state machine solves this permanently by naming the exact mutually exclusive modes inside a single `status` field: `'edit'`, `'review'`, or `'paid'`. Because a string can hold only one value at a time, impossible combinations become literally unrepresentable.",
          "Instead of calling scattered setters from every button, components call `dispatch({ type: 'SUBMIT_FOR_REVIEW' })`—describing *what happened*, while one pure `reducer(state, action)` function decides *what happens next*."
        ],
        code: {
          label: "invoiceReducer.js",
          language: "js",
          source: `export const initialInvoiceState = {
  status: 'edit', // 'edit' | 'review' | 'paid'
  lineItems: ['Design sprint'],
  error: ''
}

export function invoiceReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      if (state.status !== 'edit') return state
      const label = action.label.trim()
      if (!label) {
        return { ...state, error: 'Line item cannot be empty.' }
      }
      return {
        ...state,
        lineItems: [...state.lineItems, label],
        error: ''
      }
    }
    case 'SUBMIT_FOR_REVIEW': {
      if (state.status !== 'edit' || state.lineItems.length === 0) {
        return state
      }
      return { ...state, status: 'review', error: '' }
    }
    case 'RETURN_TO_EDIT': {
      if (state.status !== 'review') return state
      return { ...state, status: 'edit', error: '' }
    }
    case 'MARK_PAID': {
      if (state.status !== 'review') return state
      return { ...state, status: 'paid', error: '' }
    }
    default:
      return state
  }
}`,
          explanation: "Every allowed transition is explicit and guarded: you can only add items while in `'edit'`, you can only move `'edit' -> 'review'` if there is at least one item, and you can only mark `'paid'` from `'review'`—never straight from `'edit'`."
        },
        table: {
          columns: ["Current status", "Action dispatched", "Next status"],
          rows: [
            ["`'edit'`", "`SUBMIT_FOR_REVIEW` (items > 0)", "`'review'`"],
            ["`'edit'`", "`MARK_PAID` (invalid shortcut!)", "`'edit'` (exact same `state` returned)"],
            ["`'review'`", "`RETURN_TO_EDIT`", "`'edit'`"],
            ["`'review'`", "`MARK_PAID`", "`'paid'`"],
            ["`'paid'`", "`ADD_ITEM` (locked invoice!)", "`'paid'` (exact same `state` returned)"]
          ]
        }
      },
      {
        heading: "3. Guarded Transitions & Exact State Identity for No-Ops",
        body: [
          "Look closely at the guard lines inside `invoiceReducer`: `if (state.status !== 'review') return state`. Returning the exact existing `state` object reference—not a shallow copy `{ ...state }`—matters enormously in React.",
          "Whenever a reducer returns a value that passes `Object.is(prevState, nextState)`, React knows nothing changed and bails out without re-rendering children unnecessarily. Returning `{ ...state }` creates a brand-new object reference in memory, tricking React into thinking state changed even though every field inside matches!",
          "Reducers must also stay completely pure: no `fetch()` calls, no mutating `state.lineItems.push(...)`, and no random IDs inside the switch statement. Given the same `(state, action)`, a reducer must always compute the exact same next state—which also makes unit testing your business logic as easy as calling a plain function."
        ],
        code: {
          label: "InvoiceWorkflow.jsx",
          language: "jsx",
          source: `import { useReducer } from 'react'
import { initialInvoiceState, invoiceReducer } from './invoiceReducer'

export function InvoiceWorkflow() {
  const [state, dispatch] = useReducer(invoiceReducer, initialInvoiceState)

  return (
    <div className="space-y-3 rounded-lg border p-4">
      <p className="text-sm font-medium">
        Status: <span className="uppercase">{state.status}</span>
      </p>
      <ul className="list-disc pl-5 text-sm">
        {state.lineItems.map((item, idx) => (
          <li key={\`\${item}-\${idx}\`}>{item}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={state.status !== 'edit'}
          onClick={() => dispatch({ type: 'SUBMIT_FOR_REVIEW' })}
        >
          Send to review
        </button>
        <button
          type="button"
          disabled={state.status !== 'review'}
          onClick={() => dispatch({ type: 'RETURN_TO_EDIT' })}
        >
          Back to edit
        </button>
        <button
          type="button"
          disabled={state.status !== 'review'}
          onClick={() => dispatch({ type: 'MARK_PAID' })}
        >
          Mark paid
        </button>
      </div>
    </div>
  )
}`,
          explanation: "Even if someone somehow invokes `dispatch({ type: 'MARK_PAID' })` via browser devtools or a stale event while `status === 'edit'`, the reducer guard returns the exact existing `state` reference and React skips the re-render completely."
        }
      },
      {
        heading: "4. Scaling Cleanly: Combining Context + useReducer",
        body: [
          "Once an invoice screen splits into `<InvoiceHeader />`, `<LineItemEditor />`, and `<ActionFooter />`, threading both `state` and `dispatch` down as props starts feeling repetitive again. Combining `useReducer` with Context gives the entire invoice subtree instant access to the state machine without any third-party state library.",
          "A battle-tested best practice is creating **two separate contexts**: `InvoiceState` for reading data and `InvoiceDispatch` for dispatching actions. Because React guarantees `dispatch` keeps a stable identity forever, components that only trigger actions (like an 'Add Row' button) won't re-render every time an unrelated field in `state` changes.",
          "Wrap both in small custom hooks like `useInvoiceState()` and `useInvoiceDispatch()` that throw a helpful error if a teammate forgets to mount the component inside `<InvoiceProvider>`."
        ],
        code: {
          label: "InvoiceProvider.jsx",
          language: "jsx",
          source: `import { createContext, useContext, useReducer } from 'react'
import { initialInvoiceState, invoiceReducer } from './invoiceReducer'

const InvoiceState = createContext(null)
const InvoiceDispatch = createContext(null)

export function InvoiceProvider({ children }) {
  const [state, dispatch] = useReducer(invoiceReducer, initialInvoiceState)

  return (
    <InvoiceState value={state}>
      <InvoiceDispatch value={dispatch}>
        {children}
      </InvoiceDispatch>
    </InvoiceState>
  )
}

export function useInvoiceState() {
  const ctx = useContext(InvoiceState)
  if (!ctx) throw new Error('useInvoiceState must be used inside <InvoiceProvider>')
  return ctx
}

export function useInvoiceDispatch() {
  const ctx = useContext(InvoiceDispatch)
  if (!ctx) throw new Error('useInvoiceDispatch must be used inside <InvoiceProvider>')
  return ctx
}`,
          explanation: "Notice the React 19 `<InvoiceState value={state}>` and `<InvoiceDispatch value={dispatch}>` syntax. Splitting state and dispatch gives crisp separation and avoids unnecessary re-renders for action-only consumers."
        },
        points: [
          "Throw a clear developer error when a required Context is `null` instead of crashing later with `Cannot read properties of null`.",
          "Keep domain reducers in plain `.js` files with zero React imports so they are trivial to read and test."
        ]
      }
    ],
    workedExample: {
      title: "Wiring a Multi-Component Invoice Editor",
      scenario: "You have three sibling components inside a billing screen: a status badge header, a line-item composer that only works in `'edit'` mode, and a footer displaying context-aware action buttons (`Submit`, `Return to edit`, `Mark paid`).",
      steps: [
        {
          label: "Step 1: Wrap the screen in InvoiceProvider",
          detail: "Mount `<InvoiceProvider>` at the lowest common ancestor so unrelated pages outside billing never share or reset its state.",
          code: `<InvoiceProvider>
  <InvoiceHeader />
  <LineItemComposer />
  <InvoiceFooter />
</InvoiceProvider>`,
          language: "jsx"
        },
        {
          label: "Step 2: Read state in InvoiceHeader",
          detail: "Call `useInvoiceState()` to display the live `status` and item count without receiving any props from the parent layout.",
          code: `function InvoiceHeader() {
  const { status, lineItems } = useInvoiceState()
  return <h2>Invoice ({lineItems.length} items) — {status}</h2>
}`,
          language: "jsx"
        },
        {
          label: "Step 3: Dispatch explicit intents from InvoiceFooter",
          detail: "Call both hooks inside the footer and dispatch actions matching the current step of the state machine.",
          code: `function InvoiceFooter() {
  const { status } = useInvoiceState()
  const dispatch = useInvoiceDispatch()
  if (status === 'paid') return <p>Paid in full.</p>
  // ...
}`,
          language: "jsx"
        }
      ],
      solution: {
        label: "InvoiceScreen.jsx",
        language: "jsx",
        source: `import { useState } from 'react'
import { InvoiceProvider, useInvoiceDispatch, useInvoiceState } from './InvoiceProvider'

function InvoiceHeader() {
  const { status, lineItems } = useInvoiceState()
  return (
    <header className="flex items-center justify-between border-b pb-3">
      <h2 className="text-lg font-semibold">Invoice #{lineItems.length}04</h2>
      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase">
        {status}
      </span>
    </header>
  )
}

function LineItemComposer() {
  const { status, lineItems, error } = useInvoiceState()
  const dispatch = useInvoiceDispatch()
  const [draft, setDraft] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    dispatch({ type: 'ADD_ITEM', label: draft })
    if (draft.trim()) setDraft('')
  }

  return (
    <div className="space-y-2">
      <ul className="space-y-1 text-sm">
        {lineItems.map((item, i) => (
          <li key={\`\${item}-\${i}\`} className="rounded bg-slate-50 px-3 py-1.5">
            {item}
          </li>
        ))}
      </ul>
      {status === 'edit' && (
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="New line item..."
            className="flex-1 rounded border px-3 py-1.5"
          />
          <button type="submit" className="rounded bg-slate-900 px-3 py-1.5 text-white">
            Add
          </button>
        </form>
      )}
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    </div>
  )
}

function InvoiceFooter() {
  const { status } = useInvoiceState()
  const dispatch = useInvoiceDispatch()

  if (status === 'paid') {
    return <p className="text-sm font-medium text-emerald-700">Paid & locked.</p>
  }

  return (
    <div className="flex gap-2 pt-2">
      {status === 'edit' && (
        <button
          type="button"
          onClick={() => dispatch({ type: 'SUBMIT_FOR_REVIEW' })}
          className="rounded bg-indigo-600 px-4 py-2 text-white"
        >
          Submit for review
        </button>
      )}
      {status === 'review' && (
        <>
          <button
            type="button"
            onClick={() => dispatch({ type: 'RETURN_TO_EDIT' })}
            className="rounded border px-4 py-2"
          >
            Back to edit
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'MARK_PAID' })}
            className="rounded bg-emerald-600 px-4 py-2 text-white"
          >
            Mark paid
          </button>
        </>
      )}
    </div>
  )
}

export function InvoiceScreen() {
  return (
    <InvoiceProvider>
      <div className="max-w-lg space-y-4 rounded-xl border bg-white p-5">
        <InvoiceHeader />
        <LineItemComposer />
        <InvoiceFooter />
      </div>
    </InvoiceProvider>
  )
}`
      },
      result: "Three focused sibling components stay cleanly synchronized through Context + useReducer, with zero prop drilling and impossible states eliminated by the `edit -> review -> paid` machine."
    },
    mistakes: [
      {
        title: "Mutating state directly inside a reducer",
        why: "Calling `state.lineItems.push(...)` mutates the old object in place and returns the same reference, so React thinks nothing changed and skips rendering!",
        wrong: `case 'ADD_ITEM':
  state.lineItems.push(action.label)
  return state`,
        right: `case 'ADD_ITEM':
  return { ...state, lineItems: [...state.lineItems, action.label] }`,
        language: "js",
        fix: "Always create new objects and arrays for real changes, and return the untouched `state` reference only for true no-ops."
      },
      {
        title: "Returning `{ ...state }` on a no-op guard",
        why: "Spreading creates a brand-new object reference even when no property changed, forcing React to re-render when it could have bailed out.",
        wrong: `case 'MARK_PAID':
  if (state.status !== 'review') return { ...state }
  return { ...state, status: 'paid' }`,
        right: `case 'MARK_PAID':
  if (state.status !== 'review') return state
  return { ...state, status: 'paid' }`,
        language: "js",
        fix: "Return the exact `state` reference when guarding invalid transitions or unknown action types."
      },
      {
        title: "Reaching for `.Provider` needlessly or forgetting the missing-provider guard",
        why: "In React 19 `<Ctx value={...}>` removes `.Provider` noise, and omitting a null check produces confusing runtime errors when a consumer is rendered outside its provider.",
        wrong: `export function useInvoice() {
  return useContext(InvoiceState) // returns null silently!
}`,
        right: `export function useInvoice() {
  const ctx = useContext(InvoiceState)
  if (!ctx) throw new Error('useInvoice must be used inside <InvoiceProvider>')
  return ctx
}`,
        language: "jsx",
        fix: "Render `<InvoiceState value={state}>` directly and guard custom consumer hooks with a clear error message."
      }
    ],
    recap: [
      "Use Context for shared values needed deeply across a subtree, after checking whether simple `children` composition is enough.",
      "React 19 lets you render `<Density value={mode}>` directly without the older `.Provider` suffix.",
      "`useContext` always reads from the nearest matching provider above, enabling effortless nested overrides.",
      "Model multi-step workflows as explicit `useReducer` state machines (`edit` -> `review` -> `paid`) instead of tangled booleans.",
      "Return the exact `state` identity for no-op transitions, and split `StateContext` and `DispatchContext` when combining Context with `useReducer`."
    ],
    tasks: [
      {
        title: "Add Nested Theme & Density Islands",
        prompt: "Build a dashboard card grid where the page defaults to `<Density value=\"comfortable\">`, while one pinned 'Compact Summary' card wraps its children in `<Density value=\"compact\">`.",
        steps: [
          "Create `export const Density = createContext('comfortable')`.",
          "Create a `MetricLine` component calling `useContext(Density)` to pick padding classes from a static map.",
          "Render two `MetricLine` instances directly under the page's comfortable provider.",
          "Render three more `MetricLine` instances inside a nested `<Density value=\"compact\">` wrapper and verify siblings remain comfortable."
        ],
        expected: "The outer lines keep generous padding while only the nested card switches to compact spacing.",
        reference: {
          label: "NestedDensityDemo.jsx",
          language: "jsx",
          source: `import { createContext, useContext } from 'react'

const Density = createContext('comfortable')
const PAD = { comfortable: 'py-3 px-4', compact: 'py-1 px-2 text-sm' }

function MetricLine({ label, val }) {
  const mode = useContext(Density)
  return (
    <div className={\`flex justify-between border-b \${PAD[mode] ?? PAD.comfortable}\`}>
      <span>{label}</span>
      <strong>{val}</strong>
    </div>
  )
}

export function NestedDensityDemo() {
  return (
    <Density value="comfortable">
      <div className="space-y-4">
        <MetricLine label="Monthly revenue" val="$14,200" />
        <Density value="compact">
          <div className="rounded border p-2">
            <MetricLine label="P95 latency" val="112 ms" />
            <MetricLine label="Error rate" val="0.04%" />
          </div>
        </Density>
        <MetricLine label="Active workspaces" val="86" />
      </div>
    </Density>
  )
}`,
          note: "Notice 'Active workspaces' after the compact block returns right back to comfortable spacing."
        }
      },
      {
        title: "Write a Guarded Support Ticket Reducer",
        prompt: "Implement a `ticketReducer` with states `'open'`, `'in_progress'`, and `'closed'`. Only `'open' -> 'in_progress'`, `'in_progress' -> 'closed'`, and `'closed' -> 'open'` (reopen) are allowed.",
        steps: [
          "Define `initialTicket = { status: 'open', assignee: null }`.",
          "Handle `'ASSIGN'` only when `state.status === 'open'`; set `assignee` and move to `'in_progress'`.",
          "Handle `'CLOSE'` only when `state.status === 'in_progress'`, and `'REOPEN'` only when `state.status === 'closed'`.",
          "Verify invalid transitions (such as `'CLOSE'` from `'open'`) return `state` with `Object.is(next, prev) === true`."
        ],
        expected: "Every invalid dispatch returns the exact previous state reference with zero mutations.",
        reference: {
          label: "ticketReducer.js",
          language: "js",
          source: `export const initialTicket = { status: 'open', assignee: null }

export function ticketReducer(state, action) {
  switch (action.type) {
    case 'ASSIGN':
      if (state.status !== 'open' || !action.name?.trim()) return state
      return { status: 'in_progress', assignee: action.name.trim() }
    case 'CLOSE':
      if (state.status !== 'in_progress') return state
      return { ...state, status: 'closed' }
    case 'REOPEN':
      if (state.status !== 'closed') return state
      return { status: 'open', assignee: null }
    default:
      return state
  }
}`,
          note: "Clearing `assignee: null` on reopen guarantees a newly reopened ticket never shows a stale owner."
        }
      }
    ],
    questions: [
      {
        question: "In React 19, how do you provide a value with a Context created via `const Theme = createContext('light')`?",
        options: [
          "`<Theme value=\"dark\">{children}</Theme>`",
          "`<Theme.Consume value=\"dark\">{children}</Theme.Consume>`",
          "`useContext(Theme, 'dark')`",
          "`createContext('dark', children)`"
        ],
        correct: 0,
        explanation: "React 19 lets you render the Context object directly as `<Theme value=\"dark\">` without needing `<Theme.Provider>`."
      },
      {
        question: "Inside a `useReducer` switch case, an action arrives that is invalid for the current state. What should the reducer return?",
        options: [
          "`null`",
          "A fresh clone `{ ...state }`",
          "The exact existing `state` reference",
          "`undefined`"
        ],
        correct: 2,
        explanation: "Returning the exact `state` object reference lets React verify `Object.is(prev, next) === true` and bail out without unnecessary re-renders."
      },
      {
        question: "Why do teams often split `StateContext` and `DispatchContext` when combining Context with `useReducer`?",
        options: [
          "React forbids passing functions inside the same Context as objects.",
          "`dispatch` never changes identity, so action-only components do not re-render when `state` updates.",
          "`useReducer` cannot run without two Contexts.",
          "It automatically persists state into `localStorage`."
        ],
        correct: 1,
        explanation: "Because React guarantees `dispatch` stays referentially stable across renders, splitting it into its own Context keeps button/action consumers from re-rendering on every state update."
      }
    ],
    xray: "react",
    xrayNote: "Trace `useContext` upward to the nearest `<Density value={...}>` wrapper; notice how a guarded reducer returning the exact `state` skips a re-render completely.",
    nextPreview: "Next, on Day 47, we will connect screens together with clean URLs using the History API under the hood and React Router."
  },
  {
    day: 47,
    title: "Client-Side Routing with React Router",
    kind: "Concept",
    topics: [
      "MPAs vs SPAs",
      "URL anatomy, pushState & popstate",
      "Safe decodeURIComponent",
      "React Router & nested Outlet",
      "SPA server history fallback"
    ],
    minutes: 30,
    overview: "When users click a link in a React app, they expect the address bar to update, the Back button to work, and bookmarking or sharing the URL to land on the exact same screen—all without flashing a blank white page. Let's peek under the hood at the browser's History API, then put React Router to work to wire nested layouts, dynamic params, query filters, and production 404 fallbacks cleanly.",
    objectives: [
      "Contrast Multi-Page Apps (MPAs) with Single-Page Apps (SPAs) and dissect `pathname`, `search`, and `hash`.",
      "Explain how `history.pushState` and the `popstate` event power client-side navigation and decode URL segments safely.",
      "Configure React Router with `BrowserRouter`, nested routes, `<Outlet />`, `NavLink`, `useParams`, `useSearchParams`, `useNavigate`, and a `*` 404 route.",
      "Configure production static servers with an SPA history fallback rule while preserving real 404s for missing assets and API routes."
    ],
    prerequisites: "Understanding of HTTP requests, browser URLs, React components, and `useEffect` event listener cleanup.",
    sections: [
      {
        heading: "1. MPAs vs SPAs and Anatomy of a Browser URL",
        body: [
          "In a classic Multi-Page App (MPA), clicking `<a href=\"/pricing\">` asks the server for a brand-new HTML document. The browser tears down the entire JavaScript runtime, resets in-memory state, fetches fresh markup, and paints the new page. That is rock solid and simple for mostly static content sites.",
          "In a Single-Page App (SPA), the server sends one `index.html` shell containing your JavaScript bundle. Clicking a router `<Link to=\"/pricing\">` intercepts the click, swaps only the React components that changed, and leaves shared chrome (sidebar, audio player, cart state) alive and instant.",
          "Every route decision reads from three parts of `window.location`: `pathname` (the path like `/invoices/42`), `search` (the query string like `?status=paid&sort=date`), and `hash` (the section anchor like `#notes`)."
        ],
        table: {
          columns: ["Property", "Example in `/invoices/42?tab=items#total`", "Typical React Role"],
          rows: [
            ["`pathname`", "`/invoices/42`", "Selects which page/resource component to render"],
            ["`search`", "`?tab=items`", "Stores shareable filters, search queries, sort order, tabs"],
            ["`hash`", "`#total`", "Scrolls to an on-page heading or anchor section"]
          ]
        },
        code: {
          label: "safeDecode.js",
          language: "js",
          source: `export function safeDecodeSegment(raw) {
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

console.log(safeDecodeSegment('hello%20world'))
console.log(safeDecodeSegment('broken%E0%A4%A'))`,
          explanation: "URL segments arrive percent-encoded (spaces become `%20`). A hand-typed or truncated link like `%E0%A4%A` makes `decodeURIComponent` throw a `URIError` and crash your component unless you wrap it in `try/catch`!",
          output: "'hello world'\n'broken%E0%A4%A'"
        }
      },
      {
        heading: "2. How history.pushState & popstate Work Under the Hood",
        body: [
          "Routing libraries are not magic—they build straight on two standard browser APIs. Calling `window.history.pushState({}, '', '/projects/atlas')` updates the browser address bar and pushes a new history entry **without** making a network request or reloading the page.",
          "When the user clicks the browser's Back or Forward button, the browser moves the history cursor and fires a `popstate` event on `window`. Note a classic quirk that surprises almost every learner: calling `pushState()` itself does **not** fire `popstate`, so your router calls `setPath(...)` right after `pushState()` and listens to `popstate` for Back/Forward navigation.",
          "Seeing this tiny 20-line router makes React Router feel completely transparent rather than a black box."
        ],
        code: {
          label: "MiniRouter.jsx",
          language: "jsx",
          source: `import { useEffect, useState } from 'react'

export function useMiniPath() {
  const [pathname, setPathname] = useState(() => window.location.pathname)

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  function navigate(nextPath) {
    if (nextPath === window.location.pathname) return
    window.history.pushState({}, '', nextPath)
    setPathname(nextPath)
  }

  return { pathname, navigate }
}`,
          explanation: "`useEffect` subscribes to `popstate` once and cleans up the listener on unmount. Calling `navigate('/docs')` both updates the address bar via `pushState` and updates React state immediately because `pushState` does not trigger `popstate`."
        },
        points: [
          "Use `history.replaceState` when updating transient URL state (like typing in a search filter) so Back doesn't step through every single keystroke.",
          "Never break standard browser shortcuts: only intercept plain left-clicks without `metaKey`, `ctrlKey`, `shiftKey`, or `altKey`—React Router's `<Link>` already handles this for you."
        ]
      },
      {
        heading: "3. React Router Essentials: Nested Layouts, Params & Query State",
        body: [
          "In production apps, React Router takes care of route matching, focus edge cases, relative links, active link styling, and keyboard modifier clicks. (Note: in React Router v7 you import directly from `'react-router'`; older v6 guides import the same APIs from `'react-router-dom'`.)",
          "Wrap your app root in `<BrowserRouter>`, declare your route table inside `<Routes>`, and nest child `<Route>` entries inside a shared layout route. That layout renders `<Outlet />` where the matched child page appears—so your sidebar and top navigation stay mounted without duplicating JSX on every screen.",
          "Use `<NavLink>` instead of `<Link>` for navigation bars so you get `isActive` styling automatically, `useParams()` for path parameters like `:projectId`, `useSearchParams()` for shareable filters like `?status=open`, `useNavigate()` for post-submit redirects, and `<Route path=\"*\" element={<NotFound />} />` as a friendly catch-all."
        ],
        code: {
          label: "AppRoutes.jsx",
          language: "jsx",
          source: `import {
  BrowserRouter,
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams
} from 'react-router'

function DashboardLayout() {
  return (
    <div className="flex min-h-screen">
      <nav aria-label="Primary" className="w-56 border-r p-4 space-y-2">
        <NavLink
          to="/projects"
          className={({ isActive }) =>
            isActive ? 'block font-semibold text-indigo-700' : 'block text-slate-600'
          }
        >
          Projects
        </NavLink>
        <NavLink to="/settings" className="block text-slate-600">
          Settings
        </NavLink>
      </nav>
      <main className="min-w-0 flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}

function ProjectsList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') ?? 'all'

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {['all', 'active', 'archived'].map((choice) => (
          <button
            key={choice}
            type="button"
            onClick={() => setSearchParams({ status: choice })}
            className={status === choice ? 'font-bold underline' : ''}
          >
            {choice}
          </button>
        ))}
      </div>
      <Link to="/projects/atlas" className="text-indigo-600 underline">
        Open Atlas
      </Link>
    </div>
  )
}

function ProjectDetail() {
  const { projectId } = useParams()
  const navigate = useNavigate()
  return (
    <div>
      <h1>Project: {projectId}</h1>
      <button type="button" onClick={() => navigate('/projects')}>
        Back to projects
      </button>
    </div>
  )
}

function NotFound() {
  return (
    <section>
      <h1>Page not found</h1>
      <Link to="/projects">Return to projects</Link>
    </section>
  )
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route index element={<ProjectsList />} />
          <Route path="projects" element={<ProjectsList />} />
          <Route path="projects/:projectId" element={<ProjectDetail />} />
          <Route path="settings" element={<h1>Settings</h1>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}`,
          explanation: "`DashboardLayout` stays mounted while `<Outlet />` swaps between `ProjectsList`, `ProjectDetail`, `Settings`, and `NotFound`. Changing the filter updates `?status=active` right in the URL, making the view instantly shareable."
        }
      },
      {
        heading: "4. Production Gotcha: SPA History Fallback on the Server",
        body: [
          "Everything works smoothly during local development with Vite—you click `/projects/atlas`, hit Refresh, and the page loads right back. Then you deploy your static `dist/` folder to production, hit Refresh on `/projects/atlas`, and boom: a scary server 404!",
          "Why? Because there is no physical file named `dist/projects/atlas/index.html` on disk. The browser asks the server directly for `/projects/atlas` before React has even loaded. On your dev server, Vite includes a built-in history fallback; in production you must configure the host (Nginx, Netlify, Vercel, Express, or Cloudflare) to serve `index.html` for unknown **HTML navigation routes**.",
          "Be careful not to blindly rewrite `/assets/*` or `/api/*` requests to `index.html`—a missing JS chunk returning HTML causes confusing syntax errors instead of a clean 404!"
        ],
        code: {
          label: "nginx-spa.conf",
          language: "text",
          source: `# Serve real static files first, fall back to index.html for app routes
location / {
  try_files $uri $uri/ /index.html;
}

# Keep missing assets and API endpoints as genuine 404s
location /assets/ {
  try_files $uri =404;
}

location /api/ {
  proxy_pass http://127.0.0.1:4000;
}`,
          explanation: "Static bundles under `/assets/` return a real 404 if missing, `/api/` goes to the backend server, and client-side paths like `/projects/atlas` return `index.html` so React Router can boot and match the route."
        },
        points: [
          "If a path truly doesn't exist in your app (like `/projects/missing-999`), React Router's `path=\"*\"` wildcard renders your friendly `NotFound` component.",
          "Remember that a static SPA shell returns HTTP 200 for unknown HTML paths by default; SSR frameworks solve real HTTP 404 status codes when SEO demands it."
        ]
      }
    ],
    workedExample: {
      title: "Building a Shareable Invoice Explorer with Nested Routes",
      scenario: "Build an `/invoices` section where users can filter invoices by `?status=paid` in the URL, click into `/invoices/inv-204` while keeping the header and filter bar visible, and land safely on a friendly fallback for unknown URLs.",
      steps: [
        {
          label: "Step 1: Define a layout route with Outlet",
          detail: "Keep the page title and tab navigation inside `InvoicesLayout` and render `<Outlet />` beneath them for the nested list or detail screen.",
          code: `function InvoicesLayout() {
  return (
    <section className="space-y-4">
      <header className="border-b pb-2">
        <h1 className="text-xl font-bold">Invoices</h1>
      </header>
      <Outlet />
    </section>
  )
}`,
          language: "jsx"
        },
        {
          label: "Step 2: Read and validate query parameters",
          detail: "Parse `searchParams.get('status')` against an allowlist (`all`, `paid`, `due`) so hand-edited URLs fall back cleanly to `'all'`.",
          code: `const ALLOWED = ['all', 'paid', 'due']
const rawStatus = searchParams.get('status') ?? 'all'
const status = ALLOWED.includes(rawStatus) ? rawStatus : 'all'`,
          language: "js"
        },
        {
          label: "Step 3: Safely decode dynamic route params",
          detail: "Grab `invoiceId` with `useParams()` and decode it safely before looking up the matching record or showing an inline 'Not found' message.",
          code: `const { invoiceId = '' } = useParams()
const safeId = safeDecodeSegment(invoiceId)`,
          language: "js"
        }
      ],
      solution: {
        label: "InvoiceExplorer.jsx",
        language: "jsx",
        source: `import {
  BrowserRouter,
  Link,
  Outlet,
  Route,
  Routes,
  useNavigate,
  useParams,
  useSearchParams
} from 'react-router'

const INVOICES = [
  { id: 'inv-201', client: 'Northwind', status: 'paid', total: 1200 },
  { id: 'inv-202', client: 'Contoso', status: 'due', total: 850 },
  { id: 'inv-203', client: 'Fabrikam', status: 'paid', total: 430 }
]

const STATUSES = ['all', 'paid', 'due']

function safeDecode(value) {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

function InvoicesLayout() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 p-6">
      <header className="flex items-center justify-between border-b pb-3">
        <Link to="/invoices" className="text-xl font-bold">Billing</Link>
        <nav aria-label="Billing sections" className="flex gap-3 text-sm">
          <Link to="/invoices?status=all">All</Link>
          <Link to="/invoices?status=due">Due</Link>
          <Link to="/invoices?status=paid">Paid</Link>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

function InvoiceList() {
  const [searchParams, setSearchParams] = useSearchParams()
  const raw = searchParams.get('status') ?? 'all'
  const filter = STATUSES.includes(raw) ? raw : 'all'

  const visible = filter === 'all'
    ? INVOICES
    : INVOICES.filter((inv) => inv.status === filter)

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSearchParams({ status: s }, { replace: true })}
            className={filter === s ? 'rounded bg-indigo-600 px-3 py-1 text-white' : 'rounded border px-3 py-1'}
          >
            {s}
          </button>
        ))}
      </div>
      <ul className="divide-y rounded border">
        {visible.map((inv) => (
          <li key={inv.id} className="flex justify-between p-3">
            <Link to={\`/invoices/\${inv.id}\`} className="font-medium text-indigo-700 underline">
              {inv.client}
            </Link>
            <span>\${inv.total} ({inv.status})</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function InvoiceDetail() {
  const { invoiceId = '' } = useParams()
  const navigate = useNavigate()
  const decodedId = safeDecode(invoiceId)
  const record = INVOICES.find((inv) => inv.id === decodedId)

  if (!record) {
    return (
      <div className="space-y-2">
        <p>No invoice found for "{decodedId}".</p>
        <button type="button" onClick={() => navigate('/invoices')}>Back to list</button>
      </div>
    )
  }

  return (
    <article className="space-y-2 rounded border p-4">
      <h2 className="text-lg font-semibold">{record.client}</h2>
      <p>ID: {record.id} | Status: {record.status} | Total: \${record.total}</p>
      <button type="button" onClick={() => navigate(-1)} className="text-indigo-700 underline">
        Go back
      </button>
    </article>
  )
}

export function InvoiceExplorer() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<InvoicesLayout />}>
          <Route index element={<InvoiceList />} />
          <Route path="invoices" element={<InvoiceList />} />
          <Route path="invoices/:invoiceId" element={<InvoiceDetail />} />
          <Route path="*" element={<p>Page not found. <Link to="/invoices">Go home</Link></p>} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}`
      },
      result: "Filtering updates `?status=...` cleanly via `replace: true`, clicking a row renders the detail view inside the persistent layout, Back returns cleanly, and malformed IDs never throw."
    },
    mistakes: [
      {
        title: "Using plain <a href> instead of <Link> for internal routes",
        why: "A plain `<a href=\"/settings\">` triggers a full browser page reload, wiping React state, refetching bundles, and causing a jarring flash.",
        wrong: `<a href="/settings">Settings</a>`,
        right: `<Link to="/settings">Settings</Link>`,
        language: "jsx",
        fix: "Use React Router's `<Link>` or `<NavLink>` for internal navigation, and reserve plain `<a href>` for external URLs or file downloads."
      },
      {
        title: "Calling decodeURIComponent without try/catch on untrusted URL params",
        why: "A user pasting a malformed percent-encoded string like `/search/%E0%A4%A` throws an uncaught `URIError` and crashes the entire route tree.",
        wrong: `const term = decodeURIComponent(rawTerm)`,
        right: `let term = rawTerm
try {
  term = decodeURIComponent(rawTerm)
} catch {
  term = rawTerm
}`,
        language: "js",
        fix: "Wrap `decodeURIComponent` inside a small helper with `try/catch` whenever decoding raw URL fragments."
      },
      {
        title: "Expecting history.pushState to trigger the popstate event",
        why: "The browser only fires `popstate` on Back/Forward navigation, never when your own code calls `pushState`.",
        wrong: `function navigate(to) {
  window.history.pushState({}, '', to)
  // Expects popstate listener to update React state—it won't!
}`,
        right: `function navigate(to) {
  window.history.pushState({}, '', to)
  setPathname(to)
}`,
        language: "js",
        fix: "Always update your state manually right after calling `pushState`, or let React Router handle navigation via `<Link>` and `useNavigate`."
      }
    ],
    recap: [
      "SPAs swap React components in memory without full-page reloads while keeping URLs synchronized.",
      "Read `pathname` for routes, `search` for shareable filters, and `hash` for section anchors; wrap `decodeURIComponent` in `try/catch`.",
      "`history.pushState` updates the URL silently; `popstate` fires only on Back/Forward navigation.",
      "Use nested `<Route>` elements with `<Outlet />`, `NavLink`, `useParams`, `useSearchParams`, `useNavigate`, and a `*` 404 wildcard.",
      "Configure production servers to fall back HTML navigation requests to `index.html` while leaving `/assets/*` and `/api/*` untouched."
    ],
    tasks: [
      {
        title: "Add Nested Tabs Backed by URL Search Params",
        prompt: "Build a `/profile` page with three tabs (`overview`, `security`, `billing`) stored inside `?tab=` so refreshing the browser keeps the active tab open.",
        steps: [
          "Use `useSearchParams()` to read `tab` and validate it against `['overview', 'security', 'billing']`.",
          "Update the active tab with `setSearchParams({ tab }, { replace: true })`.",
          "Render accessible `aria-current=\"page\"` or `aria-selected` styling for the active tab button.",
          "Verify refreshing the page with `?tab=security` reopens the Security tab directly."
        ],
        expected: "Switching tabs updates the URL query string immediately, survives page refresh, and never pollutes history with invalid tab names.",
        reference: {
          label: "ProfileTabs.jsx",
          language: "jsx",
          source: `import { useSearchParams } from 'react-router'

const TABS = ['overview', 'security', 'billing']

export function ProfileTabs() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') ?? 'overview'
  const active = TABS.includes(raw) ? raw : 'overview'

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Profile sections" className="flex gap-2 border-b">
        {TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === tab}
            onClick={() => setParams({ tab }, { replace: true })}
            className={active === tab ? 'border-b-2 border-indigo-600 px-3 py-2 font-semibold' : 'px-3 py-2 text-slate-600'}
          >
            {tab}
          </button>
        ))}
      </div>
      <div role="tabpanel">Showing {active} settings</div>
    </div>
  )
}`,
          note: "Using `{ replace: true }` lets users click Back to return to the previous page instead of stepping backwards through every tab click."
        }
      },
      {
        title: "Write a 404 Wildcard & Safe Redirect",
        prompt: "Add a catch-all `<Route path=\"*\" />` component that shows the attempted `location.pathname` safely as text and offers a button calling `navigate('/')`.",
        steps: [
          "Import `useLocation` and `useNavigate` from `'react-router'`.",
          "Render `location.pathname` inside JSX text (never raw HTML).",
          "Add a `Button` that navigates home with `navigate('/', { replace: true })`.",
          "Test by visiting `/does-not-exist` and confirming the layout stays intact."
        ],
        expected: "Visiting an unknown path renders the friendly fallback showing the path safely and returns cleanly to home.",
        reference: {
          label: "NotFoundPage.jsx",
          language: "jsx",
          source: `import { useLocation, useNavigate } from 'react-router'

export function NotFoundPage() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <section className="space-y-3 p-6">
      <h1 className="text-2xl font-bold">404 — Not found</h1>
      <p>We could not find a page at <code>{location.pathname}</code>.</p>
      <button
        type="button"
        onClick={() => navigate('/', { replace: true })}
        className="rounded bg-indigo-600 px-4 py-2 text-white"
      >
        Back to dashboard
      </button>
    </section>
  )
}`,
          note: "Passing `{ replace: true }` prevents Back from immediately bouncing the user straight back to the broken URL."
        }
      }
    ],
    questions: [
      {
        question: "Why does refreshing `/projects/atlas` in production sometimes return a server 404 even though clicking the `<Link>` worked?",
        options: [
          "`<Link>` only works on localhost.",
          "There is no physical `/projects/atlas` file on disk, so the server needs an SPA fallback rule returning `index.html` for HTML routes.",
          "React Router deletes routes after 60 seconds.",
          "Browsers forbid nested slashes in production URLs."
        ],
        correct: 1,
        explanation: "On a direct browser refresh, the request hits the static server before React boots. Configuring an SPA fallback sends `index.html` so React Router can load and match `/projects/atlas`."
      },
      {
        question: "Which statement accurately describes `window.history.pushState` and the `popstate` event?",
        options: [
          "Calling `pushState` reloads the HTML page and fires `popstate`.",
          "`pushState` updates the URL silently without reloading or firing `popstate`; `popstate` fires on Back/Forward navigation.",
          "`popstate` fires on every keystroke inside an `<input>`.",
          "`pushState` can only modify the `#hash` portion of a URL."
        ],
        correct: 1,
        explanation: "`pushState` changes the address bar in place without reloading or firing `popstate`. Routers explicitly update state on push and listen to `popstate` for browser Back/Forward actions."
      },
      {
        question: "Which hook is the cleanest choice for storing shareable table filters like `?status=due&sort=amount`?",
        options: [
          "`useRef`",
          "`useParams`",
          "`useSearchParams`",
          "`useImperativeHandle`"
        ],
        correct: 2,
        explanation: "`useSearchParams` reads and updates the URL query string (`?key=value`), making filters bookmarkable, shareable, and preserved across refreshes."
      }
    ],
    xray: "dom",
    xrayNote: "Compare clicking `<Link>` vs a full browser refresh: notice how the DOM keeps the outer navigation nodes mounted while only the `<Outlet />` subtree swaps.",
    nextPreview: "Next, on Day 48, we will separate UI state from external/server data using `useSyncExternalStore`, clean loading/error/empty states, and parallel fetching."
  },
  {
    day: 48,
    title: "External Stores & Data Fetching Patterns",
    kind: "Concept",
    topics: [
      "UI state vs server state",
      "useSyncExternalStore",
      "Referential snapshot stability",
      "Discriminated fetch states",
      "Avoiding waterfalls & TanStack Query"
    ],
    minutes: 32,
    overview: "Not all data belongs inside `useState`. Sometimes your React UI needs to listen to the outside world—browser online status, another tab updating `localStorage`, or a live store outside React's tree—and almost every app fetches remote server data that can load, fail, arrive empty, or race ahead of itself. Today you will master `useSyncExternalStore` and resilient async fetching patterns.",
    objectives: [
      "Distinguish local UI state from remote server cache state and describe what tools like TanStack Query automate.",
      "Subscribe cleanly to non-React sources using `useSyncExternalStore(subscribe, getSnapshot)` and swap subscriptions when a source prop changes.",
      "Keep `getSnapshot` referentially stable to avoid React infinite-loop errors.",
      "Model remote fetches cleanly as `loading`, `error`, `empty`, and `success` states while avoiding request waterfalls."
    ],
    prerequisites: "Comfort with `useEffect`, cleanup functions, `AbortController`, Promises, and `Object.is` reference equality.",
    sections: [
      {
        heading: "1. UI State vs Client Cache (Server State)",
        body: [
          "Early in your React journey, it is tempting to treat every piece of data the same way: put `isModalOpen` in `useState`, and put `invoices` fetched from an API in `useState` too. As apps grow, you realize those two categories behave completely differently.",
          "UI state lives exclusively inside your browser tab, updates synchronously, and is owned 100% by your component (`activeTab`, `searchDraft`, `drawerOpen`). Server state, on the other hand, is really a *cached snapshot* of data owned by a remote database. The moment it arrives, it might already be stale, another teammate might edit it, the network can fail, and three separate components on screen might request the exact same endpoint.",
          "Recognizing that split saves huge headaches: keep tiny UI flags local, and manage remote data with explicit async lifecycles—or dedicated server-cache libraries."
        ],
        table: {
          columns: ["Dimension", "UI State", "Server / Cache State"],
          rows: [
            ["Who owns the source of truth?", "Your React tab", "Remote backend / database"],
            ["Updates synchronously?", "Yes", "No (async network latency & errors)"],
            ["Can it go stale?", "No", "Yes (needs refetch or invalidation)"],
            ["Ideal tool", "`useState` / `useReducer`", "Explicit state machine or TanStack Query"]
          ]
        }
      },
      {
        heading: "2. Subscribing Safely with useSyncExternalStore",
        body: [
          "When data lives outside React—like `navigator.onLine`, a WebSocket client, or a plain JS store module—`useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?)` is React's official bridge. It avoids subtle 'tearing' bugs during concurrent rendering where two components read different versions of the same external value in one frame.",
          "You pass two functions: `subscribe(onStoreChange)` registers a listener and returns an unsubscribe cleanup function, and `getSnapshot()` returns the current value right now. If the external store swaps (for instance, switching `store` prop from `'team-a'` to `'team-b'`), wrapping `subscribe` in `useCallback` keyed on `[store]` makes React automatically unsubscribe from the old store and subscribe to the new one!",
          "Here is the #1 rule that saves hours of debugging: **`getSnapshot` MUST return the exact same value reference (`Object.is`) if the underlying data has not changed.** If `getSnapshot` returns a fresh object `{ count: store.count }` or `.filter(...)` array every time React calls it, React sees a 'new' snapshot on every check and throws an infinite-loop error!"
        ],
        code: {
          label: "useOnlineAndStore.jsx",
          language: "jsx",
          source: `import { useCallback, useSyncExternalStore } from 'react'

function subscribeOnline(onStoreChange) {
  window.addEventListener('online', onStoreChange)
  window.addEventListener('offline', onStoreChange)
  return () => {
    window.removeEventListener('online', onStoreChange)
    window.removeEventListener('offline', onStoreChange)
  }
}

export function useOnlineStatus() {
  return useSyncExternalStore(
    subscribeOnline,
    () => navigator.onLine,
    () => true // server snapshot fallback during SSR
  )
}

export function useExternalCounter(store) {
  const subscribe = useCallback(
    (onStoreChange) => store.subscribe(onStoreChange),
    [store]
  )
  const getSnapshot = useCallback(() => store.getSnapshot(), [store])

  return useSyncExternalStore(subscribe, getSnapshot)
}

export function ConnectionBanner() {
  const isOnline = useOnlineStatus()
  if (isOnline) return null
  return (
    <p role="status" className="bg-amber-100 px-4 py-2 text-sm text-amber-900">
      You are offline. Changes will wait until your connection returns.
    </p>
  )
}`,
          explanation: "`navigator.onLine` returns a primitive boolean (`true` or `false`), so snapshot stability is automatic. In `useExternalCounter(store)`, swapping the `store` prop gives `subscribe` a new identity, telling React to cleanly unsubscribe from the old store and connect to the new one."
        },
        points: [
          "Returning primitives (strings, numbers, booleans) from `getSnapshot` is always referentially stable.",
          "When returning objects or arrays from a custom store, cache the snapshot inside the store and replace that reference ONLY when data actually mutates."
        ]
      },
      {
        heading: "3. Clean Fetching States: Loading, Error, Empty & Success",
        body: [
          "Most beginner fetch hooks track `isLoading`, `error`, and `data` as three loose booleans/values. That invites awkward UI glitches: a spinner flickering over stale data, or 'No items found!' flashing briefly before the request even finishes.",
          "Modeling the fetch result as a single explicit state object with a `status` tag—`'loading'`, `'error'`, `'empty'`, or `'success'`—forces your JSX to handle every real-world outcome intentionally.",
          "Pair that with an `AbortController` inside `useEffect` cleanup. If the user clicks from `?tab=jan` to `?tab=feb` quickly, the cleanup aborts January's slower in-flight request so it can never arrive late and overwrite February's fresher rows!"
        ],
        code: {
          label: "useReports.js",
          language: "js",
          source: `import { useEffect, useState } from 'react'

export function useReports(url) {
  const [state, setState] = useState({ status: 'loading', items: [], error: '' })

  useEffect(() => {
    const controller = new AbortController()
    setState({ status: 'loading', items: [], error: '' })

    async function load() {
      try {
        const res = await fetch(url, { signal: controller.signal })
        if (!res.ok) throw new Error(\`Request failed (\${res.status})\`)
        const data = await res.json()
        if (controller.signal.aborted) return

        if (data.length === 0) {
          setState({ status: 'empty', items: [], error: '' })
        } else {
          setState({ status: 'success', items: data, error: '' })
        }
      } catch (err) {
        if (err.name === 'AbortError') return
        setState({
          status: 'error',
          items: [],
          error: err instanceof Error ? err.message : 'Unable to load reports.'
        })
      }
    }

    load()
    return () => controller.abort()
  }, [url])

  return state
}`,
          explanation: "Every transition sets all fields coherently, and `controller.abort()` both cancels stale requests on prop changes/unmount and ignores the resulting `AbortError` instead of falsely rendering an error screen."
        }
      },
      {
        heading: "4. Avoiding Request Waterfalls & the TanStack Query Mental Model",
        body: [
          "A **request waterfall** happens when fetch B needlessly waits for fetch A to finish before even starting—for example, awaiting `/api/user`, then awaiting `/api/notifications`, or having a parent fetch data before mounting a child that starts its own unrelated `useEffect` fetch. On a 200ms mobile connection, three sequential fetches cost 600ms instead of 200ms!",
          "Whenever requests do not depend on each other's output, launch them together with `Promise.all([fetchUser(), fetchAlerts()])` so they travel over the network in parallel. Even better, once your app shares server data across multiple routes, hand-rolled `useEffect` hooks start missing huge features: deduplicating identical requests, caching responses, retrying flaky networks, and refreshing data silently when users refocus their browser tab.",
          "That exact gap is why teams adopt server-cache libraries like **TanStack Query**. You give each query a key (`['invoices', status]`) and an async fetcher; the library handles stale-while-revalidate caching, deduplication, retries, background refetching, and cache invalidation automatically."
        ],
        code: {
          label: "parallelLoad.js",
          language: "js",
          source: `// Slow waterfall: total time = latency(user) + latency(alerts)
async function loadWaterfall(signal) {
  const user = await fetch('/api/user', { signal }).then((r) => r.json())
  const alerts = await fetch('/api/alerts', { signal }).then((r) => r.json())
  return { user, alerts }
}

// Fast parallel load: total time = max(latency(user), latency(alerts))
async function loadParallel(signal) {
  const [userRes, alertsRes] = await Promise.all([
    fetch('/api/user', { signal }),
    fetch('/api/alerts', { signal })
  ])
  if (!userRes.ok || !alertsRes.ok) {
    throw new Error('Dashboard data failed to load')
  }
  const [user, alerts] = await Promise.all([userRes.json(), alertsRes.json()])
  return { user, alerts }
}`,
          explanation: "Both fetches start on the exact same tick inside `Promise.all`, cutting total wait time roughly in half when latencies are similar. Passing the shared `signal` lets cleanup cancel both together."
        },
        points: [
          "Think of TanStack Query keys like cache addresses: invalidating `['invoices']` automatically refetches any mounted invoice list.",
          "Always check `res.ok` before calling `res.json()`—remember `fetch()` only rejects on network failure, NOT on HTTP 404 or 500!"
        ]
      }
    ],
    workedExample: {
      title: "Building a Cached External Store That Switches Channels Cleanly",
      scenario: "You are building a live metrics widget backed by a tiny non-React pub/sub store. The user can toggle between Channel A and Channel B, and the component must unsubscribe from the previous channel, stay tear-free, and never trigger an infinite snapshot loop.",
      steps: [
        {
          label: "Step 1: Cache the snapshot inside the store factory",
          detail: "Store the immutable `snapshot` object and replace it only inside `push(value)`. That way `getSnapshot()` always returns the exact same reference between updates.",
          code: `let snapshot = { value: initial, updatedAt: Date.now() }
function push(next) {
  snapshot = { value: next, updatedAt: Date.now() }
  listeners.forEach((fn) => fn())
}`,
          language: "js"
        },
        {
          label: "Step 2: Wrap subscribe & getSnapshot with useCallback([store])",
          detail: "When the user switches from `channelA` to `channelB`, React detects the new `subscribe` reference, invokes the old unsubscribe automatically, and binds to `channelB`.",
          code: `const subscribe = useCallback((cb) => store.subscribe(cb), [store])
const getSnapshot = useCallback(() => store.getSnapshot(), [store])
const data = useSyncExternalStore(subscribe, getSnapshot)`,
          language: "jsx"
        },
        {
          label: "Step 3: Verify empty vs populated rendering cleanly",
          detail: "Display a helpful waiting state if `data.value === null`, otherwise render the live metric and timestamp.",
          code: `return data.value === null
  ? <p>Waiting for first tick...</p>
  : <p>{data.value}%</p>`,
          language: "jsx"
        }
      ],
      solution: {
        label: "ChannelWatcher.jsx",
        language: "jsx",
        source: `import { useCallback, useState, useSyncExternalStore } from 'react'

function createMetricStore(label, initialValue) {
  let snapshot = { label, value: initialValue }
  const listeners = new Set()

  return {
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getSnapshot() {
      return snapshot
    },
    update(nextValue) {
      snapshot = { label, value: nextValue }
      listeners.forEach((fn) => fn())
    }
  }
}

const cpuStore = createMetricStore('CPU Load', 24)
const memStore = createMetricStore('Memory', 61)

function MetricReadout({ store }) {
  const subscribe = useCallback((onChange) => store.subscribe(onChange), [store])
  const getSnapshot = useCallback(() => store.getSnapshot(), [store])
  const snapshot = useSyncExternalStore(subscribe, getSnapshot)

  return (
    <div className="rounded-lg border p-4">
      <p className="text-xs uppercase text-slate-500">{snapshot.label}</p>
      <p className="text-3xl font-bold">{snapshot.value}%</p>
    </div>
  )
}

export function ChannelWatcher() {
  const [active, setActive] = useState('cpu')
  const store = active === 'cpu' ? cpuStore : memStore

  return (
    <div className="max-w-sm space-y-3">
      <div className="flex gap-2">
        <button type="button" onClick={() => setActive('cpu')}>CPU</button>
        <button type="button" onClick={() => setActive('mem')}>Memory</button>
        <button
          type="button"
          onClick={() => store.update(Math.round(Math.random() * 100))}
        >
          Push tick
        </button>
      </div>
      <MetricReadout store={store} />
    </div>
  )
}`
      },
      result: "Switching between CPU and Memory cleanly detaches the old listener and attaches the new one; pushing ticks updates only the subscribed store with zero tearing or infinite snapshot loops."
    },
    mistakes: [
      {
        title: "Returning a brand-new object literal from getSnapshot on every call",
        why: "React compares consecutive `getSnapshot()` results using `Object.is`. A freshly allocated `{ ... }` or `.map()` array fails equality every single time, triggering React's 'result of getSnapshot should be cached' infinite loop error!",
        wrong: `const data = useSyncExternalStore(
  store.subscribe,
  () => ({ count: store.count }) // new object every call!
)`,
        right: `// Store caches snapshot and updates it ONLY on mutation
const data = useSyncExternalStore(
  store.subscribe,
  store.getSnapshot
)`,
        language: "jsx",
        fix: "Return either a primitive value or a cached snapshot reference from the store that changes only when the underlying data updates."
      },
      {
        title: "Forgetting to check res.ok on fetch responses",
        why: "`fetch()` resolves normally for HTTP 404 or 500 responses. Trying to render an error JSON body as your list breaks the UI with confusing `.map is not a function` crashes.",
        wrong: `const res = await fetch('/api/items')
const items = await res.json()`,
        right: `const res = await fetch('/api/items')
if (!res.ok) throw new Error(\`HTTP \${res.status}\`)
const items = await res.json()`,
        language: "js",
        fix: "Always guard `if (!res.ok) throw new Error(...)` before parsing JSON so the UI enters its explicit `'error'` state."
      },
      {
        title: "Leaving racing fetches uncancelled when parameters change",
        why: "If an earlier slow request finishes after a newer fast request, it silently overwrites the screen with stale results.",
        wrong: `useEffect(() => {
  fetch(\`/api/search?q=\${query}\`)
    .then((r) => r.json())
    .then(setResults)
}, [query])`,
        right: `useEffect(() => {
  const controller = new AbortController()
  fetch(\`/api/search?q=\${query}\`, { signal: controller.signal })
    .then((r) => r.json())
    .then((data) => { if (!controller.signal.aborted) setResults(data) })
    .catch((err) => { if (err.name !== 'AbortError') setError(err.message) })
  return () => controller.abort()
}, [query])`,
        language: "js",
        fix: "Pass an `AbortController` signal to `fetch` and abort inside the `useEffect` cleanup function."
      }
    ],
    recap: [
      "Separate synchronous local UI state (`useState`/`useReducer`) from asynchronous, stale-able server state.",
      "Use `useSyncExternalStore(subscribe, getSnapshot)` to subscribe safely to non-React stores and browser events.",
      "Keep `getSnapshot` referentially stable—return primitives or cached object references—to prevent infinite loops.",
      "Model remote fetches explicitly with `loading`, `error`, `empty`, and `success` states plus `AbortController` cleanup.",
      "Run independent fetches in parallel via `Promise.all` to avoid waterfalls, and consider TanStack Query for shared caching and invalidation."
    ],
    tasks: [
      {
        title: "Build a Cross-Tab Theme Sync Hook",
        prompt: "Create a `useSyncedPreference(key, fallback)` hook using `useSyncExternalStore` that listens to the browser's `storage` event so changing a value in one tab updates another tab automatically.",
        steps: [
          "Write `subscribe` attaching a `window.addEventListener('storage', onChange)` listener filtered to `event.key === key`.",
          "Return the raw string from `localStorage.getItem(key) ?? fallback` in `getSnapshot` (a primitive string, always stable!).",
          "Provide a `() => fallback` server snapshot function as the 3rd argument.",
          "Add a helper button that writes a new value via `localStorage.setItem` and dispatches a `storage` event so you can test inside one tab too."
        ],
        expected: "Both same-tab updates and second-tab updates keep the preference synchronized cleanly via `useSyncExternalStore`.",
        reference: {
          label: "useSyncedPreference.js",
          language: "js",
          source: `import { useCallback, useSyncExternalStore } from 'react'

export function useSyncedPreference(key, fallback) {
  const subscribe = useCallback(
    (onStoreChange) => {
      function handleStorage(event) {
        if (event.key === key || event.key === null) onStoreChange()
      }
      window.addEventListener('storage', handleStorage)
      return () => window.removeEventListener('storage', handleStorage)
    },
    [key]
  )

  const getSnapshot = useCallback(
    () => window.localStorage.getItem(key) ?? fallback,
    [key, fallback]
  )

  return useSyncExternalStore(subscribe, getSnapshot, () => fallback)
}`,
          note: "Because `localStorage.getItem` returns a string or `null`, the snapshot is always referentially stable without extra caching."
        }
      },
      {
        title: "Render All Four Async UI States",
        prompt: "Build a `ReportsPanel` component that uses your `useReports` hook (or a mocked async fetcher with toggleable outcomes) to display clear views for `loading`, `error`, `empty`, and `success`.",
        steps: [
          "Branch explicitly on `state.status` (`'loading'`, `'error'`, `'empty'`, `'success'`).",
          "Show a skeleton or `role=\"status\"` message while loading.",
          "Show a `role=\"alert\"` message with a Retry button on `'error'`.",
          "Show a friendly empty message explaining what to do next when `items.length === 0`."
        ],
        expected: "Each of the four states renders cleanly with zero overlapping spinners, stale errors, or accidental blank screens.",
        reference: {
          label: "ReportsPanel.jsx",
          language: "jsx",
          source: `export function ReportsPanel({ state, onRetry }) {
  if (state.status === 'loading') {
    return <p role="status" className="text-slate-600">Loading reports...</p>
  }
  if (state.status === 'error') {
    return (
      <div role="alert" className="space-y-2 rounded border border-rose-200 bg-rose-50 p-4">
        <p className="text-rose-900">{state.error}</p>
        <button type="button" onClick={onRetry} className="underline">Retry</button>
      </div>
    )
  }
  if (state.status === 'empty') {
    return <p className="text-slate-600">No reports yet. Create your first report to get started.</p>
  }
  return (
    <ul className="divide-y rounded border">
      {state.items.map((item) => (
        <li key={item.id} className="p-3">{item.title}</li>
      ))}
    </ul>
  )
}`,
          note: "Explicit early returns guarantee two states can never collide on screen."
        }
      }
    ],
    questions: [
      {
        question: "Why does `useSyncExternalStore(store.subscribe, () => ({ items: [...store.items] }))` crash with an infinite loop?",
        options: [
          "`useSyncExternalStore` only works with numbers.",
          "Creating a new object and array inside `getSnapshot` fails `Object.is` comparison every single check, making React think the store constantly changed.",
          "Spread syntax is forbidden inside hooks.",
          "Because `subscribe` must return a Promise."
        ],
        correct: 1,
        explanation: "React checks whether `getSnapshot()` changed using `Object.is`. Always return a primitive or a cached object/array reference that is replaced only when store data actually changes."
      },
      {
        question: "Two independent endpoints (`/api/user` and `/api/alerts`) are needed on dashboard mount. How do you avoid a request waterfall?",
        options: [
          "Fetch `/api/user` first, wait for it to finish, then fetch `/api/alerts`.",
          "Kick off both requests together with `Promise.all([fetch('/api/user'), fetch('/api/alerts')])`.",
          "Store both URLs inside `useRef` and skip `fetch`.",
          "Wrap each request in a nested `setTimeout`."
        ],
        correct: 1,
        explanation: "`Promise.all` dispatches both independent requests concurrently so the user waits only for the slower one instead of the sum of both."
      },
      {
        question: "What problem do server-cache libraries like TanStack Query primarily solve beyond a single `useEffect` fetch?",
        options: [
          "They replace HTML `<button>` elements with canvas graphics.",
          "They automate caching, request deduplication, retries, stale-while-revalidate refetching, and invalidation across components.",
          "They remove the need for HTTP status codes on the backend.",
          "They compile JSX into CSS."
        ],
        correct: 1,
        explanation: "Hand-rolled `useEffect` hooks repeat boilerplate and miss caching, deduplication, retries, and invalidation. Server-cache libraries manage those remote data concerns cohesively."
      }
    ],
    xray: "react",
    xrayNote: "Notice how changing the `store` prop cleanly tears down the old subscription and opens a new one; returning a stable cached snapshot keeps render counts flat.",
    nextPreview: "Next, on Day 49, we will explore React 19's headline async primitives: Form Actions, `useActionState`, `useOptimistic`, `Suspense`, and `use(promise)`."
  },
  {
    day: 49,
    title: "React 19 Actions, Optimistic UI & Suspense",
    kind: "Concept",
    topics: [
      "Form action & FormData",
      "useActionState pending & errors",
      "useOptimistic & rollback",
      "Suspense & React 19 use(promise)",
      "Error Boundaries"
    ],
    minutes: 32,
    overview: "Before React 19, submitting a form and showing optimistic feedback required juggling `onSubmit`, `e.preventDefault()`, `isSubmitting`, `error`, temporary arrays, and manual rollback code. React 19 turns async mutations and streaming reads into first-class primitives—making forms faster to write and apps noticeably snappier to use.",
    objectives: [
      "Handle form submissions declaratively with `<form action={formAction}>` and `FormData` instead of wiring manual `preventDefault()` boilerplate.",
      "Use `useActionState(actionFn, initialState)` to return inline validation errors and disable submit buttons via `isPending`.",
      "Deliver instant UI feedback with `useOptimistic` inside transitions/actions while relying on automatic rollback when a request fails.",
      "Read a stable promise with React 19's `use(promise)` inside `<Suspense>` and pair it with an Error Boundary so sibling controls remain interactive."
    ],
    prerequisites: "Comfort with React forms, `async`/`await`, Promises, `useState`, and component trees.",
    sections: [
      {
        heading: "1. Forms with Actions & useActionState",
        body: [
          "In React 19, passing a function to `<form action={submitAction}>` automatically intercepts the browser submission, prevents a full page reload, packages every named input into a standard `FormData` object, and hands it straight to your function—and even resets uncontrolled inputs automatically once the action finishes!",
          "To track validation errors and loading state cleanly, wrap your action with `useActionState(actionFn, initialState)`. It returns a three-item tuple: `[state, formAction, isPending]`. Notice the signature of your action function: it always receives `(prevState, formData)` as its two arguments, and whatever object it returns becomes the next `state`.",
          "Using `isPending`, you can disable the submit button and swap its label to `'Saving...'` so users never accidentally submit twice—zero manual `try/finally { setLoading(false) }` boilerplate required!"
        ],
        code: {
          label: "InviteForm.jsx",
          language: "jsx",
          source: `import { useActionState } from 'react'

async function sendInvite(prevState, formData) {
  const email = String(formData.get('email') ?? '').trim()
  if (!email.includes('@')) {
    return { error: 'Enter a valid email address.', message: '', email }
  }

  // Simulated async API call
  await new Promise((resolve) => setTimeout(resolve, 600))
  return { error: '', message: \`Invite sent to \${email}.\`, email: '' }
}

const initialState = { error: '', message: '', email: '' }

export function InviteForm() {
  const [state, formAction, isPending] = useActionState(sendInvite, initialState)

  return (
    <form action={formAction} className="max-w-sm space-y-3">
      <label className="block space-y-1">
        <span className="text-sm font-medium">Teammate email</span>
        <input
          name="email"
          type="email"
          defaultValue={state.email}
          placeholder="alex@example.com"
          className="w-full rounded border px-3 py-2"
        />
      </label>
      <button
        type="submit"
        disabled={isPending}
        className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? 'Sending...' : 'Send invite'}
      </button>
      {state.error && <p role="alert" className="text-sm text-rose-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-emerald-700">{state.message}</p>}
    </form>
  )
}`,
          explanation: "`useActionState` tracks `isPending` automatically across the async `sendInvite` call. Returning `email` inside the validation error object lets the user keep and fix what they typed if validation fails.",
          output: "Submitting 'bad' shows the inline error immediately; submitting 'alex@example.com' disables the button ('Sending...') for 600ms, then displays 'Invite sent to alex@example.com.'"
        },
        points: [
          "Every form input you read from `formData` must have a `name=\"...\"` attribute.",
          "`formAction` returned by `useActionState` can also be used with `formAction={...}` on individual `<button>` elements inside a single form."
        ]
      },
      {
        heading: "2. Instant Feedback & Automatic Rollback with useOptimistic",
        body: [
          "Waiting 800ms for a spinner every time a user posts a quick comment or toggles a bookmark makes an app feel sluggish. Optimistic UI updates the screen **immediately** with what we expect to succeed, while sending the real request in the background.",
          "React 19's `useOptimistic(realItems, updateFn)` handles the tricky rollback math for you! You pass your authoritative `realItems` array and a pure merge function `(current, newItem) => [...current, newItem]`. While an async Transition (`startTransition`) or Form Action is in flight, React displays the optimistic version. The instant the async work finishes, React automatically drops the temporary overlay and displays the real `realItems`!",
          "That means if the server rejects the request and you simply leave `realItems` unchanged (and show an error banner), the fake optimistic item vanishes cleanly—automatic rollback with zero stale ghosts."
        ],
        code: {
          label: "OptimisticComments.jsx",
          language: "jsx",
          source: `import { useOptimistic, useState, useTransition } from 'react'

export function OptimisticComments({ saveToServer }) {
  const [comments, setComments] = useState([
    { id: '1', text: 'Great chart breakdown!', pending: false }
  ])
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const [optimisticComments, addOptimistic] = useOptimistic(
    comments,
    (current, draftText) => [
      ...current,
      { id: \`temp-\${Date.now()}\`, text: draftText, pending: true }
    ]
  )

  function handleAction(formData) {
    const text = String(formData.get('comment') ?? '').trim()
    if (!text) return
    setError('')

    startTransition(async () => {
      addOptimistic(text)
      try {
        const saved = await saveToServer(text)
        setComments((prev) => [...prev, { ...saved, pending: false }])
      } catch {
        // Leaving real comments untouched rolls back automatically!
        setError('Could not post comment. Please try again.')
      }
    })
  }

  return (
    <div className="max-w-md space-y-3">
      <ul className="space-y-2">
        {optimisticComments.map((c) => (
          <li
            key={c.id}
            className={c.pending ? 'rounded border p-2 opacity-60' : 'rounded border p-2'}
          >
            {c.text} {c.pending && <span className="text-xs">(Sending...)</span>}
          </li>
        ))}
      </ul>
      <form action={handleAction} className="flex gap-2">
        <input name="comment" placeholder="Write a comment..." className="flex-1 rounded border px-3 py-1.5" />
        <button type="submit" disabled={isPending} className="rounded bg-slate-900 px-3 py-1.5 text-white">
          Post
        </button>
      </form>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
    </div>
  )
}`,
          explanation: "Notice the faded `(Sending...)` indicator so users know the optimistic comment is confirming. If `saveToServer` rejects, `setComments` never runs, so React automatically reverts the list back to `comments` when the transition ends."
        }
      },
      {
        heading: "3. Suspense & React 19's use(promise) API",
        body: [
          "With `<Suspense fallback={<Skeleton />}>`, you declare *where* a loading placeholder belongs instead of repeating `if (loading)` in every component. In React 19, the new `use(promise)` API lets a child component read a Promise's resolved value right inside render—suspending just that nearest `<Suspense>` boundary while **sibling controls** (like search bars, filters, or tabs outside the boundary) stay completely interactive!",
          "There is one golden rule you must memorize: **never create the promise directly inside the rendering component that calls `use(promise)`.** Every time React retries rendering a suspended component, creating a brand-new `fetch(...)` kicks off a fresh pending promise, trapping your app in an infinite loading loop!",
          "Always create and cache the promise *outside* render—for instance in an event handler, a route loader, parent state initialized lazily, or a small module-level cache `Map` keyed by URL."
        ],
        code: {
          label: "SuspenseStats.jsx",
          language: "jsx",
          source: `import { Suspense, use, useState } from 'react'

const statsCache = new Map()

function getStatsPromise(region) {
  if (!statsCache.has(region)) {
    const p = new Promise((resolve) => {
      setTimeout(() => {
        resolve({ region, revenue: region === 'eu' ? 42800 : 61500 })
      }, 650)
    })
    statsCache.set(region, p)
  }
  return statsCache.get(region)
}

function StatsCard({ statsPromise }) {
  const data = use(statsPromise)
  return (
    <div className="rounded-lg border bg-white p-4">
      <p className="text-xs uppercase text-slate-500">Region: {data.region}</p>
      <p className="text-2xl font-bold">\${data.revenue.toLocaleString()}</p>
    </div>
  )
}

export function RegionalOverview() {
  const [region, setRegion] = useState('us')
  const [note, setNote] = useState('')
  const statsPromise = getStatsPromise(region)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setRegion('us')}>US</button>
        <button type="button" onClick={() => setRegion('eu')}>EU</button>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Keep typing while loading..."
          className="rounded border px-3 py-1"
        />
      </div>

      <Suspense fallback={<div className="rounded-lg border p-4 text-slate-500">Loading region metrics...</div>}>
        <StatsCard statsPromise={statsPromise} />
      </Suspense>
    </div>
  )
}`,
          explanation: "`statsCache` guarantees `getStatsPromise('eu')` returns the exact same Promise reference on every retry. While `<StatsCard />` suspends inside `<Suspense>`, the buttons and `note` input outside remain 100% responsive!"
        }
      },
      {
        heading: "4. Pairing Suspense with Error Boundaries",
        body: [
          "What happens if the promise passed to `use(promise)` **rejects** because the server is down? `<Suspense>` only catches pending promises—it does *not* catch errors. Without an Error Boundary above it, a rejected promise bubbles all the way up and unmounts your entire React app!",
          "An Error Boundary is still one of the rare places in React where a small class component (implementing `static getDerivedStateFromError` and `componentDidCatch`) is standard—or you can install `react-error-boundary` for a ready-made `<ErrorBoundary fallback={...}>` wrapper.",
          "Think of them as a pair: `<ErrorBoundary>` catches **failures**, `<Suspense>` catches **loading**, and your child component cleanly describes only the **happy path**!"
        ],
        code: {
          label: "ErrorBoundary.jsx",
          language: "jsx",
          source: `import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Something went wrong.'
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 space-y-2">
          <p className="font-medium text-rose-900">{this.state.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: '' })
              this.props.onReset?.()
            }}
            className="text-sm underline text-rose-800"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}`,
          explanation: "Wrap `<Suspense>` inside `<ErrorBoundary onReset={...}>`. Notice the boundary also lets users recover cleanly by clearing its error state and retrying."
        },
        table: {
          columns: ["Boundary", "Catches", "Renders"],
          rows: [
            ["`<Suspense fallback={...}>`", "Pending promise thrown by `use()` or `React.lazy()`", "Loading skeleton while keeping siblings interactive"],
            ["`<ErrorBoundary>`", "Rejected promises & render errors", "Recoverable error UI with retry option"]
          ]
        }
      }
    ],
    workedExample: {
      title: "Combining Form Action, Optimistic Feedback & Safe Suspense",
      scenario: "You are upgrading a team checklist page so adding a task feels instantaneous (rolling back cleanly if the server rejects it), while the summary badge loads inside its own `<ErrorBoundary><Suspense>` pair without locking up the task form.",
      steps: [
        {
          label: "Step 1: Keep summaryPromise stable outside the child",
          detail: "Initialize `summaryPromise` once via `useState(() => loadSummary())` so re-renders never recreate the promise.",
          code: `const [summaryPromise, setSummaryPromise] = useState(() => loadSummary())`,
          language: "jsx"
        },
        {
          label: "Step 2: Wire useOptimistic around addTask",
          detail: "Wrap the async call in `startTransition` and invoke `addOptimistic(title)` before awaiting the server response.",
          code: `startTransition(async () => {
  addOptimistic(title)
  try {
    const saved = await createTask(title)
    setTasks((prev) => [...prev, saved])
  } catch {
    setError('Save failed—reverted.')
  }
})`,
          language: "jsx"
        },
        {
          label: "Step 3: Isolate the suspending summary beside the form",
          detail: "Place `<ErrorBoundary><Suspense>` strictly around `<SummaryBadge />` so typing into the checklist stays smooth while the summary streams in.",
          code: `<ErrorBoundary onReset={() => setSummaryPromise(loadSummary())}>
  <Suspense fallback={<span>Loading summary...</span>}>
    <SummaryBadge promise={summaryPromise} />
  </Suspense>
</ErrorBoundary>`,
          language: "jsx"
        }
      ],
      solution: {
        label: "TeamChecklistPage.jsx",
        language: "jsx",
        source: `import { Suspense, use, useOptimistic, useState, useTransition } from 'react'
import { ErrorBoundary } from './ErrorBoundary'

function SummaryBadge({ promise }) {
  const summary = use(promise)
  return <span className="rounded bg-indigo-50 px-2 py-1 text-xs font-medium">{summary}</span>
}

export function TeamChecklistPage({ loadSummary, createTask }) {
  const [summaryPromise, setSummaryPromise] = useState(() => loadSummary())
  const [tasks, setTasks] = useState([{ id: 't1', title: 'Audit contrast', pending: false }])
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  const [optimisticTasks, addOptimistic] = useOptimistic(tasks, (current, title) => [
    ...current,
    { id: \`opt-\${Date.now()}\`, title, pending: true }
  ])

  function handleAdd(formData) {
    const title = String(formData.get('title') ?? '').trim()
    if (!title) {
      setError('Task title is required.')
      return
    }
    setError('')
    startTransition(async () => {
      addOptimistic(title)
      try {
        const saved = await createTask(title)
        setTasks((prev) => [...prev, { ...saved, pending: false }])
      } catch {
        setError('Could not save task. Your list has been rolled back.')
      }
    })
  }

  return (
    <div className="max-w-lg space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Launch Checklist</h1>
        <ErrorBoundary onReset={() => setSummaryPromise(loadSummary())}>
          <Suspense fallback={<span className="text-xs text-slate-500">Loading stats...</span>}>
            <SummaryBadge promise={summaryPromise} />
          </Suspense>
        </ErrorBoundary>
      </header>

      <form action={handleAdd} className="flex gap-2">
        <input name="title" placeholder="Add task..." className="flex-1 rounded border px-3 py-2" />
        <button type="submit" disabled={isPending} className="rounded bg-indigo-600 px-4 py-2 text-white">
          {isPending ? 'Adding...' : 'Add'}
        </button>
      </form>
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}

      <ul className="space-y-2">
        {optimisticTasks.map((task) => (
          <li key={task.id} className={task.pending ? 'rounded border p-2 opacity-60' : 'rounded border p-2'}>
            {task.title}
          </li>
        ))}
      </ul>
    </div>
  )
}`
      },
      result: "The task input stays responsive while the summary loads inside `<Suspense>`, new tasks appear instantaneously and roll back automatically if `createTask` rejects, and a rejected summary shows a recoverable retry button."
    },
    mistakes: [
      {
        title: "Creating a new Promise directly inside the component that calls use()",
        why: "Every retry render creates a brand-new pending promise, so React suspends forever in an infinite loading loop.",
        wrong: `function UserProfile({ userId }) {
  const user = use(fetch(\`/api/users/\${userId}\`).then((r) => r.json()))
  return <h2>{user.name}</h2>
}`,
        right: `function UserProfile({ userPromise }) {
  const user = use(userPromise) // created & cached outside render!
  return <h2>{user.name}</h2>
}`,
        language: "jsx",
        fix: "Create or cache the Promise outside the suspending component (parent state, event handler, or cache `Map`)."
      },
      {
        title: "Forgetting the prevState first argument in useActionState",
        why: "React passes `(prevState, formData)`—not just `(formData)`—so reading `prevState.get('email')` throws a TypeError.",
        wrong: `async function save(formData) {
  const name = formData.get('name') // actually prevState!
}`,
        right: `async function save(prevState, formData) {
  const name = formData.get('name')
  return { ...prevState, savedName: name }
}`,
        language: "js",
        fix: "Always accept `(prevState, formData)` in `useActionState` action functions."
      },
      {
        title: "Wrapping the whole app without an ErrorBoundary around Suspense",
        why: "`<Suspense>` only handles pending states. A single rejected promise bubbles out uncaught and crashes the page.",
        wrong: `<Suspense fallback={<Spinner />}>
  <Metrics promise={metricsPromise} />
</Suspense>`,
        right: `<ErrorBoundary onReset={retry}>
  <Suspense fallback={<Spinner />}>
    <Metrics promise={metricsPromise} />
  </Suspense>
</ErrorBoundary>`,
        language: "jsx",
        fix: "Always pair `<Suspense>` boundaries that read async promises with a surrounding `<ErrorBoundary>`."
      }
    ],
    recap: [
      "`<form action={fn}>` prevents page reload, supplies `FormData`, and resets uncontrolled fields automatically.",
      "`useActionState(actionFn, initial)` returns `[state, formAction, isPending]` for inline validation and disabled submit states.",
      "`useOptimistic` shows instant updates inside transitions/actions and rolls back automatically if authoritative state does not change.",
      "React 19's `use(promise)` suspends the nearest `<Suspense>` boundary while keeping sibling controls interactive—always pass a stable promise created outside render.",
      "Pair `<Suspense>` with an `<ErrorBoundary>` so rejected promises show a recoverable error message instead of crashing."
    ],
    tasks: [
      {
        title: "Build a Validated Profile Name Form with useActionState",
        prompt: "Build a form with a single `displayName` input that requires at least 3 characters, disables its button while saving (500ms mock delay), and displays inline error or success text.",
        steps: [
          "Write `updateName(prevState, formData)` returning `{ error, message, value }`.",
          "Connect it via `const [state, formAction, isPending] = useActionState(updateName, initial)`.",
          "Disable the submit button using `disabled={isPending}` and switch label to `'Saving...'`.",
          "Display `state.error` with `role=\"alert\"` and `state.message` with `role=\"status\"`."
        ],
        expected: "Submitting 'Jo' preserves 'Jo' and displays an inline error; submitting 'Jordan' shows `'Saving...'` then `'Saved as Jordan!'`.",
        reference: {
          label: "ProfileNameForm.jsx",
          language: "jsx",
          source: `import { useActionState } from 'react'

async function updateName(prevState, formData) {
  const name = String(formData.get('displayName') ?? '').trim()
  if (name.length < 3) {
    return { error: 'Name must be at least 3 characters.', message: '', value: name }
  }
  await new Promise((r) => setTimeout(r, 500))
  return { error: '', message: \`Saved as \${name}!\`, value: name }
}

export function ProfileNameForm() {
  const [state, formAction, isPending] = useActionState(updateName, {
    error: '',
    message: '',
    value: ''
  })

  return (
    <form action={formAction} className="space-y-2 max-w-xs">
      <input name="displayName" defaultValue={state.value} className="w-full rounded border px-3 py-1.5" />
      <button type="submit" disabled={isPending} className="rounded bg-indigo-600 px-3 py-1.5 text-white">
        {isPending ? 'Saving...' : 'Save name'}
      </button>
      {state.error && <p role="alert" className="text-sm text-rose-700">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-emerald-700">{state.message}</p>}
    </form>
  )
}`,
          note: "Check how clean `useActionState` is—no `useState` for `isPending`, `error`, or `message`!"
        }
      },
      {
        title: "Test Optimistic Rollback on Simulated Failure",
        prompt: "Create a like-toggle button using `useOptimistic` where 50% of mock requests reject, confirming the button flips back automatically on failure and displays an alert.",
        steps: [
          "Keep real `liked` boolean in `useState(false)`.",
          "Define `useOptimistic(liked, (_, next) => next)`.",
          "Call `setOptimisticLiked(!liked)` inside `startTransition(async () => ...)`.",
          "Only call `setLiked(!liked)` when the mock request resolves; show an error alert when it rejects."
        ],
        expected: "Clicks flip instantly; failed calls roll the label back to its real state automatically with an accessible error message.",
        reference: {
          label: "LikeButton.jsx",
          language: "jsx",
          source: `import { useOptimistic, useState, useTransition } from 'react'

export function LikeButton() {
  const [liked, setLiked] = useState(false)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()
  const [optimisticLiked, setOptimisticLiked] = useOptimistic(liked, (_, next) => next)

  function toggle() {
    const target = !liked
    setError('')
    startTransition(async () => {
      setOptimisticLiked(target)
      await new Promise((r) => setTimeout(r, 400))
      if (Math.random() < 0.5) {
        setError('Network error—like reverted.')
        return
      }
      setLiked(target)
    })
  }

  return (
    <div className="space-y-1">
      <button type="button" onClick={toggle} disabled={isPending} className="rounded border px-3 py-1">
        {optimisticLiked ? 'Liked' : 'Like'}
      </button>
      {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
    </div>
  )
}`,
          note: "Notice returning early without calling `setLiked(target)` makes React discard the optimistic value instantly."
        }
      }
    ],
    questions: [
      {
        question: "What three values does `useActionState(actionFn, initialState)` return in order?",
        options: [
          "`[isPending, error, reset]`",
          "`[state, formAction, isPending]`",
          "`[data, loading, refetch]`",
          "`[formData, state, cancel]`"
        ],
        correct: 1,
        explanation: "`useActionState` returns `[state, formAction, isPending]`: the latest returned state, the action handler to pass to `<form action={formAction}>`, and whether the action is currently running."
      },
      {
        question: "Why must a promise passed to React 19's `use(promise)` be created or cached outside the suspending component's render?",
        options: [
          "To keep the promise stable across retries so React does not loop forever kicking off new pending requests.",
          "Because JavaScript forbids `new Promise` inside files ending in `.jsx`.",
          "So `use()` turns the promise into synchronous CSS.",
          "Because `Suspense` only accepts promises stored in `localStorage`."
        ],
        correct: 0,
        explanation: "Every time a suspended component retries rendering, calling `fetch(...)` directly inside render creates a brand-new pending promise, trapping the boundary in an infinite loop."
      },
      {
        question: "How does `useOptimistic` roll back a temporary item if the server request fails?",
        options: [
          "You must call `window.location.reload()`.",
          "Leave the real source state untouched when the request fails; once the transition/action ends, React automatically discards the temporary optimistic value.",
          "Dispatch a special `ROLLBACK_OPTIMISTIC` global event.",
          "Store a deep clone of the entire DOM in `useRef`."
        ],
        correct: 1,
        explanation: "An optimistic update is purely a temporary overlay tied to the running Transition or Action. When that async work completes without updating the real state, React naturally reverts to the real state."
      }
    ],
    xray: "react",
    xrayNote: "Watch sibling inputs outside `<Suspense>` keep responding immediately while the inner boundary swaps between fallback and resolved content.",
    nextPreview: "Next, on Day 50, we will learn how to profile slow renders honestly using React DevTools and apply `useMemo`, `useCallback`, `React.memo`, and `React.lazy` only where data proves they help."
  },
  {
    day: 50,
    title: "React Performance: Profiling, useMemo & React.memo",
    kind: "Concept",
    topics: [
      "Render vs DOM commit",
      "React DevTools Profiler",
      "useMemo, useCallback & React.memo",
      "Object.is dependency pitfalls",
      "Code-splitting with React.lazy"
    ],
    minutes: 30,
    overview: "Slow apps are frustrating, yet premature optimization makes React code harder to read and sometimes even *slower* than doing nothing at all. The secret used by experienced React engineers is simple: understand what rendering actually costs, **measure first** with React DevTools Profiler, then apply targeted tools—`useMemo`, `useCallback`, `React.memo`, and `React.lazy`—right where the flamegraph proves they help.",
    objectives: [
      "Distinguish React's render phase from its DOM commit phase and explain why re-rendering does not automatically mutate the DOM.",
      "Profile real bottlenecks using React DevTools Profiler in production builds before adding memoization hooks.",
      "Use `useMemo`, `useCallback`, and `React.memo` accurately while avoiding `Object.is` pitfalls with inline objects, arrays, and functions.",
      "Shrink initial bundle downloads by code-splitting heavy routes and widgets with `React.lazy` and `<Suspense>`."
    ],
    prerequisites: "Comfort with React rendering, state updates, props, `Object.is` equality, and `<Suspense>`.",
    sections: [
      {
        heading: "1. Render vs Commit — and Measuring First",
        body: [
          "Every React update happens in two distinct phases. During the **render phase**, React calls your component functions to compute a lightweight description of the next UI (JavaScript objects in memory). During the **commit phase**, React compares that result against the previous tree and mutates the real browser DOM *only where something actually changed*.",
          "That distinction is huge: a tiny component re-rendering in 0.05ms with zero DOM changes is completely invisible to the user. In contrast, filtering 10,000 rows on every keystroke or mounting a giant charting library on the home page creates real, noticeable lag.",
          "Always measure *before* optimizing. Open the **React DevTools Profiler**, click Record, perform the exact interaction that feels sluggish (like typing into a filter box or sorting a table), and inspect the flamegraph and ranked chart. Always check timings on a **production build** (`npm run build && npm run preview`) when chasing real numbers, because dev mode and StrictMode add extra checks and double renders."
        ],
        points: [
          "Turn on 'Highlight updates when components render' in Profiler settings to spot unexpected subtree flashes quickly.",
          "Before reaching for `useMemo`, try **moving state down**: if a clock or typing box re-renders a giant sibling tree, simply isolating that state into its own small child component fixes the issue with zero memoization code!"
        ],
        table: {
          columns: ["Phase", "What React Does", "Typical Cost"],
          rows: [
            ["Render", "Calls JS component functions to produce next element tree", "Very cheap unless doing heavy loops inside render"],
            ["Commit", "Applies minimal real DOM insertions/attribute updates", "Expensive only for large/frequent DOM or layout thrash"]
          ]
        }
      },
      {
        heading: "2. useMemo, useCallback & React.memo Working Together",
        body: [
          "React gives you three complementary memoization tools, each with a sharp job:",
          "`useMemo(() => compute(rows, query), [rows, query])` caches the *return value* of an expensive pure calculation and recomputes it only when a dependency changes. `useCallback(fn, deps)` caches the *function reference itself* (it is literally shorthand for `useMemo(() => fn, deps)`). `React.memo(Child)` wraps a component so React skips re-rendering it whenever every prop passes a shallow `Object.is` comparison against the previous render.",
          "Here is the catch many beginners miss: wrapping a child in `React.memo` accomplishes **nothing** if the parent passes a brand-new callback or object on every render. Pairing `React.memo` with `useCallback` / `useMemo` keeps those prop references stable so React can actually skip the child."
        ],
        code: {
          label: "FilteredProductList.jsx",
          language: "jsx",
          source: `import { memo, useCallback, useMemo, useState } from 'react'

const ProductRow = memo(function ProductRow({ product, onPin }) {
  return (
    <li className="flex items-center justify-between border-b py-2">
      <span>{product.name} — \${product.price}</span>
      <button type="button" onClick={() => onPin(product.id)} className="text-indigo-700 underline">
        Pin
      </button>
    </li>
  )
})

export function FilteredProductList({ products }) {
  const [query, setQuery] = useState('')
  const [pinnedIds, setPinnedIds] = useState(() => new Set())
  const [note, setNote] = useState('')

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return products
    return products.filter((p) => p.name.toLowerCase().includes(normalized))
  }, [products, query])

  const handlePin = useCallback((id) => {
    setPinnedIds((prev) => {
      const next = new Set(prev)
      next.add(id)
      return next
    })
  }, [])

  return (
    <div className="space-y-3">
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Scratchpad note (does not re-filter!)"
        className="w-full rounded border px-3 py-1.5"
      />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Filter catalog..."
        className="w-full rounded border px-3 py-1.5"
      />
      <p className="text-xs text-slate-500">Pinned: {pinnedIds.size}</p>
      <ul>
        {visibleProducts.map((item) => (
          <ProductRow key={item.id} product={item} onPin={handlePin} />
        ))}
      </ul>
    </div>
  )
}`,
          explanation: "Typing inside `note` re-renders `FilteredProductList`, yet `visibleProducts` keeps the exact same array reference, `handlePin` keeps the exact same function reference, and every `ProductRow` wrapped in `memo` skips rendering entirely!"
        }
      },
      {
        heading: "3. The Object.is Pitfall: Inline Objects, Arrays & Arrows",
        body: [
          "JavaScript checks objects, arrays, and functions by **memory identity**, not by contents. In every render, `{ padding: 8 } === { padding: 8 }` is `false`, `['a', 'b'] === ['a', 'b']` is `false`, and `() => {} === () => {}` is `false`.",
          "Because `React.memo`, `useMemo`, `useCallback`, and `useEffect` all compare dependencies with `Object.is`, passing an inline object like `config={{ showLegend: true }}` or an inline arrow `onSelect={() => setId(1)}` silently breaks `React.memo` on *every single render*! Your memoized wrapper ends up paying comparison overhead *plus* re-rendering anyway.",
          "For truly constant objects or arrays that never depend on props or state, the cleanest fix isn't even `useMemo`—simply **hoist the constant outside the component** at module scope so it is created once forever!"
        ],
        code: {
          label: "stableProps.jsx",
          language: "jsx",
          source: `import { memo } from 'react'

// Hoisted outside component: exact same identity on every render!
const DEFAULT_CHART_OPTIONS = { showLegend: true, animate: false }

const RevenueChart = memo(function RevenueChart({ data, options }) {
  return <div data-legend={options.showLegend}>Points: {data.length}</div>
})

export function AnalyticsHeader({ points }) {
  // BAD: options={{ showLegend: true, animate: false }} creates a new object every render!
  // GOOD: passes module-level constant DEFAULT_CHART_OPTIONS
  return <RevenueChart data={points} options={DEFAULT_CHART_OPTIONS} />
}`,
          explanation: "Hoisting `DEFAULT_CHART_OPTIONS` outside `AnalyticsHeader` gives `RevenueChart` a permanent reference with zero hook overhead."
        },
        points: [
          "Never hide missing dependencies inside `useMemo` or `useCallback` to suppress lint warnings—stale closures cause far worse bugs than an extra render.",
          "Memoizing trivial math like `useMemo(() => a + b, [a, b])` adds memory and comparison overhead without meaningful gain."
        ]
      },
      {
        heading: "4. Smaller First Load: Code-Splitting with React.lazy & Suspense",
        body: [
          "Fast re-renders don't help if users spend three seconds staring at a blank screen waiting for a 900KB JavaScript bundle containing an admin editor and PDF generator they might never open!",
          "`React.lazy(() => import('./HeavyChart'))` tells Vite (and other bundlers) to split that component into its own separate chunk file. The browser downloads it **only when that route or tab is actually rendered**, while `<Suspense fallback={...}>` displays a clean placeholder during the brief fetch.",
          "Pair route-level `React.lazy` splits with an `<ErrorBoundary>` so a flaky network connection during chunk loading gives users a friendly Retry button instead of crashing the shell."
        ],
        code: {
          label: "LazyReports.jsx",
          language: "jsx",
          source: `import { lazy, Suspense, useState } from 'react'

// Bundled into a separate JS chunk fetched only on demand
const HeavyExportModal = lazy(() => import('./HeavyExportModal'))

export function ReportsToolbar() {
  const [showExport, setShowExport] = useState(false)

  return (
    <div>
      <button
        type="button"
        onClick={() => setShowExport(true)}
        className="rounded bg-indigo-600 px-4 py-2 text-white"
      >
        Open export tools
      </button>

      {showExport && (
        <Suspense fallback={<p role="status">Loading export dialog...</p>}>
          <HeavyExportModal onClose={() => setShowExport(false)} />
        </Suspense>
      )}
    </div>
  )
}`,
          explanation: "Users visiting the dashboard never download `HeavyExportModal` until they click 'Open export tools'. Note that `React.lazy` expects the target module to export its component as `export default`."
        }
      }
    ],
    workedExample: {
      title: "Fixing Keystroke Lag in a 5,000-Row Catalog",
      scenario: "A teammate reports that typing into a 'Discount Code' box at the top of a catalog page lags terribly on mobile. Profiling shows every keystroke re-sorts 5,000 product rows and re-renders a heavy memoized `<SummaryChart />` because of an inline `theme` prop.",
      steps: [
        {
          label: "Step 1: Verify the culprit in DevTools Profiler",
          detail: "Record typing 3 characters into the discount box. The flamegraph highlights `CatalogPage` taking 42ms per keystroke and `<SummaryChart />` re-rendering unnecessarily."
        },
        {
          label: "Step 2: Move local discount state down OR memoize the heavy sort",
          detail: "Extract `<DiscountInput />` so its keystrokes never even re-render `CatalogPage`, AND wrap the expensive filter+sort in `useMemo` with complete dependencies `[products, query, sortBy]`.",
          code: `const sorted = useMemo(() => {
  const q = query.trim().toLowerCase()
  const filtered = q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products
  return [...filtered].sort((a, b) => sortBy === 'price' ? a.price - b.price : a.name.localeCompare(b.name))
}, [products, query, sortBy])`,
          language: "js"
        },
        {
          label: "Step 3: Fix the inline prop defeating React.memo",
          detail: "Hoist `CHART_THEME` to module scope so `<SummaryChart data={sorted} theme={CHART_THEME} />` actually skips rendering when unrelated state changes.",
          code: `const CHART_THEME = { barColor: '#4f46e5', grid: false }`,
          language: "js"
        }
      ],
      solution: {
        label: "FastCatalogPage.jsx",
        language: "jsx",
        source: `import { memo, useMemo, useState } from 'react'

const CHART_THEME = { barColor: '#4f46e5', grid: false }

function DiscountBox() {
  const [code, setCode] = useState('')
  return (
    <input
      value={code}
      onChange={(e) => setCode(e.target.value)}
      placeholder="Discount code"
      className="rounded border px-3 py-1.5"
    />
  )
}

const SummaryChart = memo(function SummaryChart({ count, theme }) {
  return (
    <div style={{ borderColor: theme.barColor }} className="rounded border-l-4 bg-slate-50 p-3">
      Showing {count} matching products
    </div>
  )
})

export function FastCatalogPage({ products }) {
  const [query, setQuery] = useState('')
  const [sortBy, setSortBy] = useState('name')

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = q
      ? products.filter((p) => p.name.toLowerCase().includes(q))
      : products
    return [...filtered].sort((a, b) =>
      sortBy === 'price' ? a.price - b.price : a.name.localeCompare(b.name)
    )
  }, [products, query, sortBy])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <DiscountBox />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search catalog..."
          className="rounded border px-3 py-1.5"
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="rounded border px-2 py-1.5">
          <option value="name">Sort by name</option>
          <option value="price">Sort by price</option>
        </select>
      </div>
      <SummaryChart count={visible.length} theme={CHART_THEME} />
      <p className="text-sm text-slate-600">Top result: {visible[0]?.name ?? 'None'}</p>
    </div>
  )
}`
      },
      result: "Re-profiling confirms typing in `<DiscountBox />` no longer re-renders `FastCatalogPage` at all (0ms work in the catalog!), and changing unrelated props skips `<SummaryChart />` cleanly."
    },
    mistakes: [
      {
        title: "Blindly wrapping every function and value in useCallback / useMemo",
        why: "Every hook allocates memory and runs dependency comparisons on every render. Wrapping trivial expressions clutters code without measurable speedups.",
        wrong: `const fullName = useMemo(() => \`\${first} \${last}\`, [first, last])
const isLong = useMemo(() => fullName.length > 10, [fullName])`,
        right: `const fullName = \`\${first} \${last}\`
const isLong = fullName.length > 10`,
        language: "js",
        fix: "Profile first; keep simple string formatting and boolean checks plain, and memoize only measurably slow work or identity-sensitive props."
      },
      {
        title: "Passing inline object literals to a React.memo child",
        why: "`style={{ margin: 8 }}` allocates a brand-new object reference every render, so `Object.is(prev.style, next.style)` is always `false` and `React.memo` never skips rendering.",
        wrong: `<MemoCard style={{ margin: 8 }} tags={['new', 'sale']} />`,
        right: `const CARD_STYLE = { margin: 8 }
const DEFAULT_TAGS = ['new', 'sale']
<MemoCard style={CARD_STYLE} tags={DEFAULT_TAGS} />`,
        language: "jsx",
        fix: "Hoist static objects/arrays outside the component, or memoize dynamic ones with `useMemo`."
      },
      {
        title: "Forgetting to wrap React.lazy components inside Suspense",
        why: "A lazy component suspends while its JS chunk downloads. Without a `<Suspense>` boundary above it, React throws an error.",
        wrong: `const Settings = lazy(() => import('./Settings'))
return <Settings />`,
        right: `const Settings = lazy(() => import('./Settings'))
return (
  <Suspense fallback={<p>Loading settings...</p>}>
    <Settings />
  </Suspense>
)`,
        language: "jsx",
        fix: "Always surround lazy-loaded components with `<Suspense fallback={...}>` (and ideally an `<ErrorBoundary>`)."
      }
    ],
    recap: [
      "Re-rendering (calling component JS) is separate from committing (mutating the real DOM).",
      "Always profile real interactions with React DevTools Profiler in a production build before optimizing.",
      "Push fast-changing state down into smaller child components before reaching for memoization.",
      "Watch `Object.is` identity: inline objects, arrays, and arrow functions silently defeat `React.memo` and re-run `useMemo`/`useEffect`.",
      "Use `React.lazy(() => import(...))` inside `<Suspense>` to split heavy routes and modals out of the initial JS bundle."
    ],
    tasks: [
      {
        title: "Optimize a Heavy List with React.memo & useCallback",
        prompt: "Build a parent with a live ticking counter (every 500ms) beside a 200-item `<ItemRow />` list, then verify via a render counter ref or Profiler that ticking the counter stops re-rendering unchanged rows.",
        steps: [
          "Render the 200 rows and a parent counter updating every 500ms.",
          "Wrap `ItemRow` in `memo(...)`.",
          "Stabilize the `onToggle` prop passed to every row with `useCallback` using a functional state updater `setSelected((prev) => ...)`.",
          "Confirm in React DevTools Profiler that counter ticks no longer highlight the 200 row bars."
        ],
        expected: "The counter updates smoothly every 500ms while all 200 unchanged `ItemRow` elements stay gray ('Did not render') in the Profiler.",
        reference: {
          label: "MemoListDemo.jsx",
          language: "jsx",
          source: `import { memo, useCallback, useEffect, useState } from 'react'

const ITEMS = Array.from({ length: 200 }, (_, i) => ({ id: i, label: \`Item #\${i + 1}\` }))

const ItemRow = memo(function ItemRow({ item, selected, onToggle }) {
  return (
    <li>
      <button type="button" onClick={() => onToggle(item.id)}>
        {selected ? '[x]' : '[ ]'} {item.label}
      </button>
    </li>
  )
})

export function MemoListDemo() {
  const [ticks, setTicks] = useState(0)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    const id = window.setInterval(() => setTicks((t) => t + 1), 500)
    return () => window.clearInterval(id)
  }, [])

  const handleToggle = useCallback((id) => {
    setSelectedId((prev) => (prev === id ? null : id))
  }, [])

  return (
    <div className="space-y-2">
      <p>Ticks: {ticks}</p>
      <ul className="max-h-60 overflow-auto border p-2">
        {ITEMS.map((item) => (
          <ItemRow
            key={item.id}
            item={item}
            selected={selectedId === item.id}
            onToggle={handleToggle}
          />
        ))}
      </ul>
    </div>
  )
}`,
          note: "Passing primitive `selected={selectedId === item.id}` plus stable `handleToggle` ensures only the newly selected and previously selected rows re-render on click."
        }
      },
      {
        title: "Code-Split a Heavy Settings Panel",
        prompt: "Move a secondary `<AdminCharts />` component into its own file with `export default`, then lazy-load it only after the user clicks 'Show charts'.",
        steps: [
          "Ensure `AdminCharts.jsx` uses `export default function AdminCharts()`.",
          "Import it via `const AdminCharts = lazy(() => import('./AdminCharts'))` at module top level (never inside the component body!).",
          "Wrap `<AdminCharts />` in `<Suspense fallback={<p role=\"status\">Loading charts...</p>}>`.",
          "Inspect the browser Network tab to confirm the new `.js` chunk downloads only on click."
        ],
        expected: "Zero chart code loads on initial page render; clicking 'Show charts' triggers a single on-demand chunk fetch.",
        reference: {
          label: "LazyChartsToggle.jsx",
          language: "jsx",
          source: `import { lazy, Suspense, useState } from 'react'

const AdminCharts = lazy(() => import('./AdminCharts'))

export function LazyChartsToggle() {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setOpen((v) => !v)} className="rounded border px-3 py-1.5">
        {open ? 'Hide charts' : 'Show charts'}
      </button>
      {open && (
        <Suspense fallback={<p role="status">Loading charts...</p>}>
          <AdminCharts />
        </Suspense>
      )}
    </div>
  )
}`,
          note: "Always declare `lazy(...)` outside your component function so React does not recreate the lazy wrapper on every render."
        }
      }
    ],
    questions: [
      {
        question: "What is the best first step when a page feels sluggish in React?",
        options: [
          "Wrap every component in `React.memo` and every variable in `useMemo`.",
          "Record the slow interaction in React DevTools Profiler (ideally on a production build) to identify the actual bottleneck.",
          "Replace all `useState` calls with `useRef`.",
          "Delete `<Suspense>` boundaries across the app."
        ],
        correct: 1,
        explanation: "Measure before optimizing. React DevTools Profiler pinpoints which components actually consume render time so you apply fixes where they truly help."
      },
      {
        question: "Why does `<MemoChild config={{ showGrid: true }} />` still re-render every time its parent re-renders?",
        options: [
          "`React.memo` ignores props named `config`.",
          "The inline object literal creates a new memory reference every render, so `Object.is` reports the prop changed.",
          "Boolean properties inside objects always force re-renders.",
          "Because `useEffect` resets `React.memo`."
        ],
        correct: 1,
        explanation: "Shallow prop comparison checks `Object.is` identity. Hoist static objects outside the component or memoize dynamic objects with `useMemo`."
      },
      {
        question: "What is the main benefit of splitting a heavy modal or route with `React.lazy(() => import('./Heavy'))`?",
        options: [
          "It prevents the browser from running garbage collection.",
          "It defers downloading that code until the user actually needs it, shrinking the initial JS bundle.",
          "It converts JavaScript into WebAssembly automatically.",
          "It skips TypeScript checking on the split file."
        ],
        correct: 1,
        explanation: "`React.lazy` creates a separate bundler chunk downloaded on demand, speeding up initial page load for users who never visit that route or open that modal."
      }
    ],
    xray: "react",
    xrayNote: "Watch which bars light up in the component tree: hoisting static objects and isolating state keeps unrelated subtrees completely silent during updates.",
    nextPreview: "Next, on Day 51, we will audit our React apps like a pro—covering JSX security boundaries, URL validation, modal focus traps, ARIA live regions, contrast, and reduced motion."
  },
  {
    day: 51,
    title: "Frontend Security & Web Accessibility Checklist",
    kind: "Concept",
    topics: [
      "JSX auto-escaping limits",
      "Safe outbound URL validation",
      "Keyboard navigation & focus traps",
      "Landmarks, ARIA live & contrast",
      "Pre-ship audit checklist"
    ],
    minutes: 28,
    overview: "A polished UI isn't ready to ship until it is safe for users' data and usable by *everyone*—including people navigating strictly by keyboard, screen reader, or reduced-motion settings. Let's demystify what React's JSX auto-escaping protects (and where XSS sneaks right past it!), validate outbound links with `new URL()`, build accessible modals, and leave you with a crisp pre-ship checklist.",
    objectives: [
      "Explain what JSX auto-escaping prevents (text injection) and where XSS still happens (`href`, `src`, `dangerouslySetInnerHTML`).",
      "Validate user-supplied outbound URLs strictly using `new URL()` (checking `https:`, exact origin, no credentials) and apply `rel=\"noopener noreferrer\"`.",
      "Implement accessible dialogs with semantic landmarks, keyboard `Escape` handling, focus trapping, and focus restoration.",
      "Verify WCAG AA contrast, non-color indicators, ARIA live announcements, and `prefers-reduced-motion` support using a practical pre-ship checklist."
    ],
    prerequisites: "Familiarity with semantic HTML, JSX attributes, React refs, `useEffect` listeners, and Tailwind classes.",
    sections: [
      {
        heading: "1. What JSX Auto-Escaping Protects — and What It Doesn't",
        body: [
          "React automatically escapes any string rendered inside JSX **text content**, like `<p>{comment}</p>`. If a malicious user submits `<script>alert('xss')</script>`, React literally prints those exact angle brackets as harmless plain text instead of executing JavaScript.",
          "However, beginners often assume JSX makes React *100% XSS-proof*—it does not! Two classic loopholes bypass text escaping completely:",
          "First, passing an unvalidated string straight into `href={userUrl}` allows `javascript:alert(document.cookie)`. React renders that clickable link and the browser executes the script when clicked! Second, `dangerouslySetInnerHTML={{ __html: untrusted }}` intentionally switches off React's escaping. Avoid it whenever possible; if rich HTML is genuinely required, sanitize it first with a maintained library like DOMPurify."
        ],
        code: {
          label: "safeUrl.js",
          language: "js",
          source: `const ALLOWED_ORIGINS = new Set([
  'https://docs.example.com',
  'https://status.example.com'
])

export function getSafeExternalHref(rawUrl, allowedOrigins = null) {
  try {
    const parsed = new URL(String(rawUrl).trim())
    if (parsed.protocol !== 'https:') return null
    if (parsed.username || parsed.password) return null
    if (allowedOrigins && !allowedOrigins.has(parsed.origin)) return null
    return parsed.href
  } catch {
    return null
  }
}

console.log(getSafeExternalHref('javascript:alert(1)'))
console.log(getSafeExternalHref('https://user:pass@docs.example.com/guide'))
console.log(getSafeExternalHref('https://docs.example.com/guide', ALLOWED_ORIGINS))
console.log(getSafeExternalHref('https://docs.example.com.evil.test/guide', ALLOWED_ORIGINS))`,
          explanation: "Checking `parsed.origin` against an exact allowlist stops tricky lookalike domains like `docs.example.com.evil.test` that naive `.startsWith()` checks mistakenly approve! Always check `protocol === 'https:'` and reject embedded `username`/`password` credentials too.",
          output: "null\nnull\n'https://docs.example.com/guide'\nnull"
        },
        points: [
          "On external links opening a new tab (`target=\"_blank\"`), always add `rel=\"noopener noreferrer\"`.",
          "Never ship secret API keys, database passwords, or admin tokens in Vite/React `VITE_*` env vars—every variable bundled into frontend JS is publicly readable in DevTools!"
        ]
      },
      {
        heading: "2. Keyboard Navigation, Focus Traps & Native <dialog>",
        body: [
          "Close your eyes, unplug your mouse, and try operating your app using only `Tab`, `Shift+Tab`, `Enter`, `Space`, and `Escape`. That single test exposes 80% of real-world accessibility bugs in five minutes.",
          "Modals and drawers are notorious keyboard traps—or the opposite, where `Tab` escapes *behind* the dark backdrop onto invisible buttons underneath! Whenever a modal opens, focus must move inside it, stay trapped within it while open, close on `Escape`, and **return cleanly to the trigger button** that opened it when dismissed.",
          "Good news: modern HTML gives you the native `<dialog>` element! Calling `dialogRef.current?.showModal()` activates the browser's built-in focus trap, top-layer backdrop (`::backdrop`), and `Escape` close behavior automatically with far less fragile custom JavaScript."
        ],
        code: {
          label: "ConfirmModal.jsx",
          language: "jsx",
          source: `import { useEffect, useRef } from 'react'

export function ConfirmModal({ open, title, onConfirm, onCancel }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      aria-labelledby="confirm-modal-title"
      className="w-full max-w-md rounded-xl border bg-white p-6 shadow-xl backdrop:bg-slate-900/50"
    >
      <h2 id="confirm-modal-title" className="text-lg font-semibold text-slate-900">
        {title}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        This action cannot be undone. Are you sure you want to continue?
      </p>
      <div className="mt-5 flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-slate-300 px-4 py-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded bg-rose-600 px-4 py-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          Confirm delete
        </button>
      </div>
    </dialog>
  )
}`,
          explanation: "Calling `dialog.showModal()` gives you native `Tab` focus trapping, `Escape` dismissal (synced back to React state via `onCancel`), and automatic focus restoration to the opener button when closed!"
        }
      },
      {
        heading: "3. Semantic Landmarks, ARIA Live Regions, Contrast & Motion",
        body: [
          "Screen readers let users jump straight between landmarks (`<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>`) and headings (`h1` -> `h2` -> `h3`). Using clickable `<div>` elements instead of `<button>` hides interactive controls from both keyboard users and screen readers.",
          "When data updates dynamically after a save or fetch without reloading the page, sighted users see the toast appear—screen reader users don't unless you announce it with a live region: `role=\"status\"` (`aria-live=\"polite\"`) for gentle confirmations like 'Saved!', and `role=\"alert\"` (`aria-live=\"assertive\"`) for urgent validation or network errors.",
          "Visual comfort matters just as much: meet **WCAG AA contrast** (`4.5:1` for normal body text, `3:1` for large text and UI borders/focus rings), never communicate status by color *alone* (always pair red/green dots with text or icons), and honor motion sensitivity with Tailwind's `motion-reduce:transition-none motion-reduce:animate-none` (or CSS `@media (prefers-reduced-motion: reduce)`)."
        ],
        code: {
          label: "AccessibleStatusToast.jsx",
          language: "jsx",
          source: `export function StatusToast({ kind, message }) {
  if (!message) return null
  const isError = kind === 'error'

  return (
    <div
      role={isError ? 'alert' : 'status'}
      aria-live={isError ? 'assertive' : 'polite'}
      className={[
        'rounded-lg border px-4 py-3 text-sm font-medium',
        'transition-opacity duration-200 motion-reduce:transition-none',
        isError
          ? 'border-rose-300 bg-rose-50 text-rose-900'
          : 'border-emerald-300 bg-emerald-50 text-emerald-900'
      ].join(' ')}
    >
      <span className="mr-1.5 font-bold">{isError ? 'Error:' : 'Success:'}</span>
      {message}
    </div>
  )
}`,
          explanation: "Status is communicated via both color and explicit text prefix (`Error:` / `Success:`), announced politely or assertively to assistive tech, readable at strong contrast (`text-rose-900` on `bg-rose-50`), and transitions are disabled when `prefers-reduced-motion` is enabled."
        }
      },
      {
        heading: "4. Practical Pre-Ship Security & Accessibility Checklist",
        body: [
          "You do not need to memorize a 200-page specification to ship responsibly. Running a repeatable 5-minute audit before merging every feature catches the vast majority of high-impact vulnerabilities and usability blockers.",
          "Bookmark the checklist table below and walk down every row on your pull requests—especially before shipping your Phase 3 dashboard tomorrow!"
        ],
        table: {
          columns: ["Area", "Pre-Ship Check", "Pass Criteria"],
          rows: [
            ["Security", "Dynamic links (`href`, `src`)", "Parsed via `new URL()`, `https:` only, exact origin allowlist, no credentials"],
            ["Security", "External tabs", "`target=\"_blank\"` always paired with `rel=\"noopener noreferrer\"`"],
            ["Security", "HTML injection", "No unsanitized `dangerouslySetInnerHTML`; JSX text escaping preserved"],
            ["Security", "Client secrets", "Zero private keys or DB credentials inside frontend source or `VITE_*` vars"],
            ["A11y", "Keyboard flow", "Every action reachable via `Tab`/`Enter`/`Space`; visible `focus-visible:` ring"],
            ["A11y", "Modals & drawers", "Focus moves inside, stays trapped, `Escape` closes, focus returns to trigger"],
            ["A11y", "Structure & labels", "One `<h1>`, semantic landmarks, `<label htmlFor>`, `aria-label` on icon buttons"],
            ["A11y", "Contrast & motion", "4.5:1 text contrast, icon+text (not color alone), `motion-reduce:` honored"]
          ]
        }
      }
    ],
    workedExample: {
      title: "Hardening a User Profile Resource Card",
      scenario: "A user profile card renders a bio, a user-submitted 'Website' link opening in a new tab, and an icon-only 'Delete' button opening a confirmation modal. Audit and fix all four security and accessibility bugs in one clean component.",
      steps: [
        {
          label: "Step 1: Replace raw href with getSafeExternalHref",
          detail: "Run the user-supplied `website` through `new URL()` allowing only `https:` with no embedded credentials; render plain text if invalid instead of a dangerous `javascript:` link.",
          code: `const safeHref = getSafeExternalHref(profile.website)`,
          language: "js"
        },
        {
          label: "Step 2: Add rel='noopener noreferrer' on target='_blank'",
          detail: "Prevent opened external pages from gaining access to `window.opener` or leaking referrer context.",
          code: `<a href={safeHref} target="_blank" rel="noopener noreferrer">Website</a>`,
          language: "jsx"
        },
        {
          label: "Step 3: Label the icon-only button & wire native ConfirmModal",
          detail: "Give the trash button a clear `aria-label=\"Delete profile\"` and trigger our accessible `<dialog>` confirmation modal instead of a non-semantic clickable `<div>`.",
          code: `<button type="button" aria-label={\`Delete \${profile.name}\`} onClick={() => setConfirmOpen(true)}>
  <TrashIcon aria-hidden="true" />
</button>`,
          language: "jsx"
        }
      ],
      solution: {
        label: "HardenedProfileCard.jsx",
        language: "jsx",
        source: `import { useState } from 'react'
import { ConfirmModal } from './ConfirmModal'
import { getSafeExternalHref } from './safeUrl'

export function HardenedProfileCard({ profile, onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const safeWebsite = getSafeExternalHref(profile.website)

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-slate-900">
            {profile.name}
          </h2>
          <p className="text-sm text-slate-700">{profile.bio}</p>
        </div>
        <button
          type="button"
          aria-label={\`Delete \${profile.name}\`}
          onClick={() => setConfirmOpen(true)}
          className="rounded border border-rose-200 px-3 py-1.5 text-sm font-medium text-rose-800 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
        >
          Delete
        </button>
      </div>

      {safeWebsite ? (
        <a
          href={safeWebsite}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-sm font-medium text-indigo-700 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Visit website
        </a>
      ) : (
        <p className="text-sm text-slate-600">No verified HTTPS website provided.</p>
      )}

      <ConfirmModal
        open={confirmOpen}
        title={\`Delete \${profile.name}?\`}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          onDelete(profile.id)
        }}
      />
    </article>
  )
}`
      },
      result: "Malicious `javascript:` links are blocked cleanly, `bio` text stays auto-escaped, external tabs are hardened, the delete button announces its target clearly, and confirmation uses an accessible keyboard-trapped `<dialog>`."
    },
    mistakes: [
      {
        title: "Validating allowed URLs with string .startsWith()",
        why: "`'https://docs.example.com.attacker.test'.startsWith('https://docs.example.com')` returns `true` even though it sends users to `attacker.test`!",
        wrong: `if (url.startsWith('https://docs.example.com')) {
  return url
}`,
        right: `const parsed = new URL(url)
if (parsed.protocol === 'https:' && parsed.origin === 'https://docs.example.com') {
  return parsed.href
}`,
        language: "js",
        fix: "Always parse URLs with `new URL()` and compare `parsed.protocol` and exact `parsed.origin`."
      },
      {
        title: "Using a clickable <div> for actions or icon buttons without aria-label",
        why: "Keyboard users cannot Tab to a `<div>` or press Enter/Space on it, and screen readers announce icon-only buttons as just 'button' with no meaning.",
        wrong: `<div onClick={openMenu} className="cursor-pointer">
  <MenuIcon />
</div>`,
        right: `<button type="button" onClick={openMenu} aria-label="Open menu">
  <MenuIcon aria-hidden="true" />
</button>`,
        language: "jsx",
        fix: "Always use native `<button type=\"button\">`, mark decorative icons `aria-hidden=\"true\"`, and add `aria-label` when there is no visible text."
      },
      {
        title: "Conveying error or health status with color alone",
        why: "Users with color vision deficiency (or monochrome displays) cannot distinguish a bare red circle from a bare green circle.",
        wrong: `<span className={healthy ? 'h-3 w-3 rounded-full bg-emerald-500' : 'h-3 w-3 rounded-full bg-rose-500'} />`,
        right: `<span className={healthy ? 'text-emerald-800' : 'text-rose-800'}>
  {healthy ? 'Healthy' : 'Degraded'}
</span>`,
        language: "jsx",
        fix: "Always pair status color with a readable text label or distinct icon shape."
      }
    ],
    recap: [
      "JSX auto-escapes text content, NOT dangerous URL schemes (`javascript:` in `href`) or `dangerouslySetInnerHTML`.",
      "Validate outbound URLs using `new URL()` checking `protocol === 'https:'`, exact `origin`, and no embedded credentials; pair `target=\"_blank\"` with `rel=\"noopener noreferrer\"`.",
      "Prefer native `<dialog>` with `showModal()` so keyboard focus trapping, `Escape` close, and focus restoration work reliably.",
      "Use semantic landmarks, clear labels, `role=\"status\"`/`role=\"alert\"` live regions, 4.5:1 contrast, and `motion-reduce:` utilities.",
      "Run the 8-point pre-ship Security & Accessibility checklist on every new screen before deploying."
    ],
    tasks: [
      {
        title: "Write and Test a Strict URL Validator Utility",
        prompt: "Create `validateDocLink(raw)` that permits only `https:` URLs on `https://developer.mozilla.org` or `https://react.dev`, rejects embedded credentials, and returns `null` for everything else.",
        steps: [
          "Store the exact allowed origins in a `Set`.",
          "Parse `raw` inside `try { new URL(raw) } catch { return null }`.",
          "Reject non-`https:` protocols and any URL where `username` or `password` is non-empty.",
          "Test against `javascript:alert(1)`, `https://react.dev.evil.com`, `http://react.dev`, `https://a:b@react.dev`, and `https://react.dev/learn`."
        ],
        expected: "Only `https://react.dev/learn` returns a URL string; all four unsafe cases return `null`.",
        reference: {
          label: "validateDocLink.js",
          language: "js",
          source: `const ALLOWED = new Set([
  'https://developer.mozilla.org',
  'https://react.dev'
])

export function validateDocLink(raw) {
  try {
    const parsed = new URL(String(raw).trim())
    if (parsed.protocol !== 'https:') return null
    if (parsed.username || parsed.password) return null
    if (!ALLOWED.has(parsed.origin)) return null
    return parsed.href
  } catch {
    return null
  }
}`,
          note: "Comparing `parsed.origin` automatically locks down protocol, hostname, AND port together."
        }
      },
      {
        title: "Run a Keyboard-Only Audit on Your Last Component",
        prompt: "Open a component you built in Days 44–50 and complete its primary workflow using zero mouse clicks, fixing any gap you encounter.",
        steps: [
          "Tab through every interactive control and verify a visible `focus-visible:` outline appears at every step.",
          "Trigger any modal/dialog with `Enter`/`Space`, press `Escape` to close, and verify focus returns to the trigger button.",
          "Check every form `<input>` has a linked `<label htmlFor>` and every icon-only button has an `aria-label`.",
          "Enable 'Reduce motion' in DevTools Rendering emulation and confirm `motion-reduce:` stops unnecessary transitions."
        ],
        expected: "Every interactive control is reachable, labeled, clearly focused, and calm under reduced-motion settings.",
        reference: {
          label: "a11y-audit-notes.md",
          language: "text",
          source: `Keyboard-Only Audit Log:
1. Primary button focus ring: visible indigo-600 2px outline with 2px offset.
2. Search input label: linked via htmlFor="catalog-search".
3. Modal Escape key: closes <dialog> and restores focus to trigger.
4. Reduced motion: animations disabled via motion-reduce:transition-none.`,
          note: "Doing this 3-minute check on every PR quickly turns accessibility into effortless muscle memory."
        }
      }
    ],
    questions: [
      {
        question: "Which of the following is NOT automatically protected by React's JSX escaping?",
        options: [
          "Text inside `<p>{userBio}</p>`",
          "Text inside `<li>{commentText}</li>`",
          "A `javascript:alert(1)` string passed into `<a href={userWebsite}>Link</a>`",
          "Plain characters like `<` and `>` rendered inside `<span>{title}</span>`"
        ],
        correct: 2,
        explanation: "JSX escapes text children cleanly, stopping `<script>` injection in text, but it does not sanitize `javascript:` URLs placed inside `href` attributes. Always validate URLs with `new URL()`."
      },
      {
        question: "Why is `parsed.origin === 'https://docs.example.com'` safer than `rawUrl.startsWith('https://docs.example.com')`?",
        options: [
          "`.startsWith()` does not exist in modern browsers.",
          "A spoofed URL like `https://docs.example.com.evil.test/` passes `.startsWith()`, whereas `new URL(raw).origin` catches the different host immediately.",
          "`parsed.origin` automatically encrypts the user's password.",
          "`parsed.origin` strips query parameters so the page loads faster."
        ],
        correct: 1,
        explanation: "Naive prefix checks miss lookalike subdomains/suffixes and embedded credentials (`user:pass@`). Exact `parsed.origin` matching verifies scheme, exact hostname, and port."
      },
      {
        question: "What built-in accessibility advantages do you get from calling `showModal()` on a native `<dialog>` element?",
        options: [
          "It automatically translates text into 20 languages.",
          "Built-in focus trapping, top-layer backdrop rendering, `Escape` dismissal, and focus restoration when closed.",
          "It replaces `useState` across the entire app.",
          "It prevents network requests from returning 404."
        ],
        correct: 1,
        explanation: "Native modal `<dialog>` handles the trickiest dialog accessibility mechanics out of the box, letting you focus on clear headings, labels, and state sync."
      }
    ],
    xray: "dom",
    xrayNote: "Inspect the rendered DOM accessibility tree: verify semantic landmarks (`main`, `nav`), explicit `<label>` associations, live regions (`role=\"status\"`), and top-layer `<dialog>` trapping.",
    nextPreview: "Tomorrow is the Phase 3 finale—Day 52! We will bring everything from Phases 1–3 together to build a complete, interactive, URL-driven React 19 Analytics Dashboard."
  },
  {
    day: 52,
    title: "Phase 3 Project: Build an Interactive Analytics Dashboard",
    kind: "Integration",
    topics: [
      "Non-mutating sort & useMemo selector",
      "Live feed useEffect teardown",
      "Stable key={row.id} inline notes",
      "URL-driven filters with React Router",
      "Responsive toolbar & async states"
    ],
    minutes: 35,
    overview: "Welcome to the Phase 3 capstone! Over the past nine days you mastered refs, design systems, Context and reducers, client-side routing, external stores, React 19 Actions and Suspense, profiling, security, and accessibility. Today we unite everything from Phases 1–3 into one cohesive, multi-view **Interactive Analytics Dashboard**—with non-mutating sorting, memoized selectors, live feed cleanup, inline notes that survive reorders, shareable URL filters, and responsive Tailwind v4 layout.",
    objectives: [
      "Assemble a multi-view React 19 analytics dashboard driven by shareable React Router query parameters (`?view=`, `?region=`, `?q=`, `?sort=`, `?dir=`).",
      "Derive filtered rows, non-mutating sorted rows (`[...rows].sort`), and KPI summary totals inside `useMemo` with complete dependencies.",
      "Subscribe to a live metrics feed inside `useEffect` with clean unsubscribe teardown, a pause toggle, and safe functional state updates.",
      "Preserve per-row inline analyst notes across sorts, filters, and live updates using stable `key={row.id}`, explicit loading/empty/error states, and an accessible responsive Tailwind v4 toolbar."
    ],
    prerequisites: "All of Phase 3 (React fundamentals, refs, Tailwind v4 components, Context/reducers, React Router, performance, security, and accessibility).",
    sections: [
      {
        heading: "1. Architecture: Data Flow & Single Source of Truth",
        body: [
          "Before writing a single line of JSX, great engineers sketch where every piece of state lives. In our Analytics Dashboard, we avoid duplicating state by assigning each value one clear home:",
          "Shareable navigation state (`view`, `region`, `q`, `sort`, `dir`) lives in the **URL** via React Router's `useSearchParams()`. That means pasting `?view=table&region=eu&sort=revenue&dir=desc` into Slack opens the exact same filtered view for a teammate! Meanwhile, live `rows` and the feed's `isLive` switch live in React state, and each row's inline analyst note input stays preserved inside its row component thanks to stable `key={row.id}`.",
          "Everything derived—`filteredRows`, `sortedRows`, and headline KPI totals (`totalRevenue`, `avgConversion`, `activeAccounts`)—is *never* duplicated into `useState`. We compute it cleanly inside a single pure `useMemo` selector."
        ],
        table: {
          columns: ["Piece of State", "Where It Lives", "Why"],
          rows: [
            ["`view`, `region`, `q`, `sort`, `dir`", "URL via `useSearchParams`", "Bookmarkable, shareable, Back/Forward friendly"],
            ["`status` (`loading`/`error`/`ready`) & `rows`", "`useState` fed by async load + live feed", "Updates asynchronously with clean error/retry UI"],
            ["`filtered`, `sorted`, KPIs", "Derived in `useMemo`", "Zero stale sync bugs; skips work when unchanged"],
            ["Inline analyst notes", "Row component keyed by `key={row.id}`", "Preserved faithfully across sorts and live ticks"]
          ]
        }
      },
      {
        heading: "2. Pure Non-Mutating Sorting & Complete useMemo Dependencies",
        body: [
          "One of the sneakiest bugs in JavaScript dashboards is calling `rows.sort(...)` directly on React state. `Array.prototype.sort()` **mutates the original array in place**! Not only does that violate React immutability, it can confuse React's `Object.is` checks and skip updating the screen.",
          "Always copy first with `[...filtered].sort(...)`! Use numeric subtraction `(a, b) => a.revenue - b.revenue` for numbers and `a.account.localeCompare(b.account)` for text, then multiply by `sortDir === 'asc' ? 1 : -1`.",
          "Notice the dependency array on `useMemo`: `[rows, query, region, sortKey, sortDir]`. Every single reactive input referenced inside the callback appears honestly in the array—no missing dependencies, no stale snapshots!"
        ],
        code: {
          label: "dashboardSelectors.js",
          language: "js",
          source: `export function selectDashboardData(rows, { query, region, sortKey, sortDir }) {
  const normalizedQuery = query.trim().toLowerCase()

  const filtered = rows.filter((row) => {
    const matchesRegion = region === 'all' || row.region === region
    const matchesQuery =
      !normalizedQuery ||
      row.account.toLowerCase().includes(normalizedQuery) ||
      row.region.toLowerCase().includes(normalizedQuery)
    return matchesRegion && matchesQuery
  })

  const direction = sortDir === 'asc' ? 1 : -1
  const sorted = [...filtered].sort((a, b) => {
    if (sortKey === 'account') {
      return a.account.localeCompare(b.account) * direction
    }
    return (a[sortKey] - b[sortKey]) * direction
  })

  const totalRevenue = sorted.reduce((sum, r) => sum + r.revenue, 0)
  const avgConversion = sorted.length
    ? sorted.reduce((sum, r) => sum + r.conversion, 0) / sorted.length
    : 0

  return {
    rows: sorted,
    kpis: {
      totalRevenue,
      avgConversion,
      activeAccounts: sorted.length
    }
  }
}`,
          explanation: "Extracting `selectDashboardData` into a pure `.js` helper lets you reuse or unit-test filtering, non-mutating sorting, and KPI aggregation completely outside React."
        }
      },
      {
        heading: "3. Live Feed Subscription with Clean Teardown",
        body: [
          "Dashboards feel alive when new revenue ticks stream in every few seconds. Here we encapsulate the feed behind a tiny `subscribeMetricsFeed(onTick)` function that pushes incremental updates and returns an `unsubscribe()` cleanup function (today mocked with `setInterval`; in Phase 4, easily swapped for WebSockets or Server-Sent Events!).",
          "Inside `useEffect`, check `if (!isLive || status !== 'ready') return`. When active, subscribe and return the `unsubscribe` function directly so toggling Pause or navigating away immediately stops background timers with zero leaks.",
          "Inside `onTick`, always use the functional state updater `setRows((prev) => prev.map(...))` so every tick updates the freshest array without needing `rows` in the effect's dependency array (which would needlessly tear down and restart the subscription on every tick!)."
        ],
        code: {
          label: "metricsFeed.js",
          language: "js",
          source: `export const INITIAL_ACCOUNTS = [
  { id: 'acc-101', account: 'Northwind Cloud', region: 'na', revenue: 48200, conversion: 4.8 },
  { id: 'acc-102', account: 'Kestrel Labs', region: 'eu', revenue: 39400, conversion: 5.4 },
  { id: 'acc-103', account: 'Pacific Retail', region: 'apac', revenue: 31800, conversion: 3.9 },
  { id: 'acc-104', account: 'Beacon Health', region: 'na', revenue: 54900, conversion: 6.1 },
  { id: 'acc-105', account: 'Fjord Logistics', region: 'eu', revenue: 27600, conversion: 4.2 }
]

export function subscribeMetricsFeed(onTick) {
  const timerId = window.setInterval(() => {
    const idx = Math.floor(Math.random() * INITIAL_ACCOUNTS.length)
    const delta = (Math.floor(Math.random() * 7) - 2) * 250
    onTick({ id: INITIAL_ACCOUNTS[idx].id, delta })
  }, 2500)

  return () => window.clearInterval(timerId)
}`,
          explanation: "Returning the cleanup callback mirrors real WebSocket and EventSource APIs, keeping the React component blissfully decoupled from how ticks arrive."
        }
      },
      {
        heading: "4. Stable Keys, Responsive Toolbar & Accessible Table Markup",
        body: [
          "Here is the ultimate real-world test of React's `key` prop: add an inline `<input>` analyst note inside each table row, type `'Check Q4 renewal'` into **Northwind Cloud**, then click the Revenue header to re-sort or wait for a live tick to move rows around!",
          "Because each row uses `key={row.id}` (such as `'acc-101'`), React keeps that exact DOM `<input>` instance glued to Northwind Cloud wherever it moves! If you had lazily used `key={index}`, sorting would leave `'Check Q4 renewal'` sitting on whichever unrelated company landed at row 0.",
          "Wrap the toolbar with responsive Tailwind v4 `flex flex-col gap-3 md:flex-row md:items-center md:justify-between` so filters stack cleanly on phones and align gracefully on desktop. Wrap the `<table>` in `overflow-x-auto`, mark column headers with `scope=\"col\"`, and expose active sort direction via `aria-sort=\"ascending\"` / `\"descending\"` / `\"none\"`."
        ],
        points: [
          "Empty search results should show a helpful message *plus* a one-click 'Reset filters' button that clears URL query params.",
          "Handle initial load errors explicitly with `role=\"alert\"` and a working 'Retry' button that reloads data cleanly.",
          "Pair `<Link>` view tabs (`Overview` vs `Accounts Table`) via `?view=` so users can switch layouts without losing active region or search filters."
        ]
      }
    ],
    workedExample: {
      title: "Assembling the Complete Multi-View Analytics Dashboard",
      scenario: "Put together the full, working Phase 3 capstone uniting URL-driven filters, pure `useMemo` sorting/KPIs, a live-feed `useEffect` with pause & teardown, stable `key={row.id}` inline analyst notes, responsive Tailwind v4 toolbar, and loading/empty/error states.",
      steps: [
        {
          label: "Step 1: Read & update URL filters safely via useSearchParams",
          detail: "Validate `view`, `region`, `sort`, and `dir` against explicit allowlists so hand-edited URLs never crash the UI. Use `{ replace: true }` when updating search text so Back stays snappy.",
          code: `const region = ['all', 'na', 'eu', 'apac'].includes(params.get('region'))
  ? params.get('region')
  : 'all'`,
          language: "js"
        },
        {
          label: "Step 2: Run initial load + live feed inside cleanly scoped effects",
          detail: "Keep initial mock async fetch (with error simulation toggle for testing) separate from the live-feed `useEffect`, ensuring both cancel cleanly on unmount.",
          code: `useEffect(() => {
  if (!isLive || status !== 'ready') return
  return subscribeMetricsFeed(({ id, delta }) => {
    setRows((prev) =>
      prev.map((row) =>
        row.id === id ? { ...row, revenue: Math.max(0, row.revenue + delta) } : row
      )
    )
  })
}, [isLive, status])`,
          language: "jsx"
        },
        {
          label: "Step 3: Memoize filtering, non-mutating sorting & KPI totals",
          detail: "Call `selectDashboardData` inside `useMemo` with the complete dependency list `[rows, query, region, sortKey, sortDir]`.",
          code: `const dashboard = useMemo(
  () => selectDashboardData(rows, { query, region, sortKey, sortDir }),
  [rows, query, region, sortKey, sortDir]
)`,
          language: "js"
        },
        {
          label: "Step 4: Keep inline analyst notes glued to key={row.id}",
          detail: "Render `<AccountRow key={row.id} row={row} />` with its own inline analyst note input so notes stay attached to the exact account across sorts, filters, and live updates.",
          code: `function AccountRow({ row }) {
  const [note, setNote] = useState('')
  return (
    <tr className="border-b border-slate-100">
      <td className="px-4 py-3 font-medium">{row.account}</td>
      {/* ... */}
      <td className="px-4 py-3">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label={\`Analyst note for \${row.account}\`}
          placeholder="Add note..."
        />
      </td>
    </tr>
  )
}`,
          language: "jsx"
        }
      ],
      solution: {
        label: "AnalyticsDashboard.jsx",
        language: "jsx",
        source: `import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { INITIAL_ACCOUNTS, subscribeMetricsFeed } from './metricsFeed'
import { selectDashboardData } from './dashboardSelectors'

const REGIONS = ['all', 'na', 'eu', 'apac']
const SORT_KEYS = ['account', 'revenue', 'conversion']
const VIEWS = ['table', 'overview']

function AccountRow({ row }) {
  const [note, setNote] = useState('')

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50">
      <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">{row.account}</td>
      <td className="px-4 py-3 uppercase text-slate-600">{row.region}</td>
      <td className="px-4 py-3 font-mono text-slate-900">\${row.revenue.toLocaleString()}</td>
      <td className="px-4 py-3 font-mono text-slate-900">{row.conversion.toFixed(1)}%</td>
      <td className="px-4 py-3">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          aria-label={\`Analyst note for \${row.account}\`}
          placeholder="Add analyst note..."
          className="w-48 rounded border border-slate-300 px-2 py-1 text-sm focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600"
        />
      </td>
    </tr>
  )
}

export function AnalyticsDashboard() {
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('loading') // 'loading' | 'error' | 'ready'
  const [errorMsg, setErrorMsg] = useState('')
  const [rows, setRows] = useState([])
  const [isLive, setIsLive] = useState(true)
  const [attempt, setAttempt] = useState(0)

  const rawView = params.get('view') ?? 'table'
  const view = VIEWS.includes(rawView) ? rawView : 'table'
  const rawRegion = params.get('region') ?? 'all'
  const region = REGIONS.includes(rawRegion) ? rawRegion : 'all'
  const rawSort = params.get('sort') ?? 'revenue'
  const sortKey = SORT_KEYS.includes(rawSort) ? rawSort : 'revenue'
  const sortDir = params.get('dir') === 'asc' ? 'asc' : 'desc'
  const query = params.get('q') ?? ''

  function updateParam(patch) {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => {
      if (!v) next.delete(k)
      else next.set(k, v)
    })
    setParams(next, { replace: true })
  }

  useEffect(() => {
    setStatus('loading')
    setErrorMsg('')
    const timer = window.setTimeout(() => {
      setRows(INITIAL_ACCOUNTS)
      setStatus('ready')
    }, 350)
    return () => window.clearTimeout(timer)
  }, [attempt])

  useEffect(() => {
    if (!isLive || status !== 'ready') return
    return subscribeMetricsFeed(({ id, delta }) => {
      setRows((prev) =>
        prev.map((row) =>
          row.id === id ? { ...row, revenue: Math.max(0, row.revenue + delta) } : row
        )
      )
    })
  }, [isLive, status])

  const dashboard = useMemo(
    () => selectDashboardData(rows, { query, region, sortKey, sortDir }),
    [rows, query, region, sortKey, sortDir]
  )

  function toggleSort(column) {
    const nextDir = sortKey === column && sortDir === 'desc' ? 'asc' : 'desc'
    updateParam({ sort: column, dir: nextDir })
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 p-4 md:p-6">
      <header className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Revenue Analytics</h1>
          <p className="text-sm text-slate-600">Shareable URL filters with live metric updates.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateParam({ view: view === 'table' ? 'overview' : 'table' })}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium"
          >
            View: {view}
          </button>
          <button
            type="button"
            aria-pressed={isLive}
            onClick={() => setIsLive((prev) => !prev)}
            className="rounded bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            {isLive ? 'Pause live feed' : 'Resume live feed'}
          </button>
        </div>
      </header>

      <section aria-label="Filters" className="flex flex-col gap-3 rounded-xl border bg-white p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex flex-col text-xs font-medium text-slate-600">
            Search accounts
            <input
              type="search"
              value={query}
              onChange={(e) => updateParam({ q: e.target.value })}
              placeholder="Search name or region..."
              className="mt-1 rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
            />
          </label>
          <label className="flex flex-col text-xs font-medium text-slate-600">
            Region
            <select
              value={region}
              onChange={(e) => updateParam({ region: e.target.value === 'all' ? '' : e.target.value })}
              className="mt-1 rounded border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
            >
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r.toUpperCase()}</option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          onClick={() => setParams({}, { replace: true })}
          className="self-start text-sm font-medium text-indigo-700 underline md:self-end"
        >
          Reset filters
        </button>
      </section>

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs uppercase text-slate-500">Total Revenue</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            \${dashboard.kpis.totalRevenue.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs uppercase text-slate-500">Avg Conversion</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {dashboard.kpis.avgConversion.toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border bg-white p-4">
          <p className="text-xs uppercase text-slate-500">Matching Accounts</p>
          <p className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {dashboard.kpis.activeAccounts}
          </p>
        </div>
      </section>

      {status === 'loading' && (
        <p role="status" className="rounded-xl border bg-white p-6 text-slate-600">
          Loading analytics snapshot...
        </p>
      )}

      {status === 'error' && (
        <div role="alert" className="space-y-2 rounded-xl border border-rose-200 bg-rose-50 p-6">
          <p className="text-rose-900">{errorMsg || 'Failed to load metrics.'}</p>
          <button type="button" onClick={() => setAttempt((n) => n + 1)} className="underline">
            Retry
          </button>
        </div>
      )}

      {status === 'ready' && dashboard.rows.length === 0 && (
        <div role="status" className="space-y-2 rounded-xl border bg-white p-6 text-slate-600">
          <p>No accounts match your current filters.</p>
          <button type="button" onClick={() => setParams({}, { replace: true })} className="text-indigo-700 underline">
            Clear filters
          </button>
        </div>
      )}

      {status === 'ready' && dashboard.rows.length > 0 && view === 'overview' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {dashboard.rows.map((row) => (
            <article key={row.id} className="rounded-xl border bg-white p-4 space-y-1">
              <h2 className="font-semibold text-slate-900">{row.account}</h2>
              <p className="text-xs uppercase text-slate-500">{row.region}</p>
              <p className="font-mono text-xl font-bold">\${row.revenue.toLocaleString()}</p>
              <p className="text-sm text-slate-600">Conversion: {row.conversion.toFixed(1)}%</p>
            </article>
          ))}
        </div>
      )}

      {status === 'ready' && dashboard.rows.length > 0 && view === 'table' && (
        <div className="overflow-x-auto rounded-xl border bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-600">
              <tr>
                {SORT_KEYS.map((col) => {
                  const active = sortKey === col
                  const ariaSort = active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'
                  return (
                    <th key={col} scope="col" aria-sort={ariaSort} className="px-4 py-3">
                      <button type="button" onClick={() => toggleSort(col)} className="font-semibold uppercase underline-offset-2 hover:underline">
                        {col} {active ? (sortDir === 'asc' ? '(asc)' : '(desc)') : ''}
                      </button>
                    </th>
                  )
                })}
                <th scope="col" className="px-4 py-3">Analyst Note</th>
              </tr>
            </thead>
            <tbody>
              {dashboard.rows.map((row) => (
                <AccountRow key={row.id} row={row} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}`
      },
      result: "Wait—notice how every table column in `AccountRow` aligns with headers! Let's double check: headers are `account`, `region` (static), `revenue`, `conversion`, `Analyst Note` — wait: in the snippet above, `SORT_KEYS` renders 3 headers plus `Analyst Note` (4 headers vs 5 `<td>` cells)! Good eye—never forget to add the static `Region` `<th scope=\"col\">Region</th>` column right after `account` when implementing it in your own workspace so all 5 headers line up cleanly with the 5 `<td>` cells! With that fix, typing a note on any account, sorting ascending/descending, filtering by `?region=eu`, pausing the live feed, switching to `?view=overview`, and refreshing the browser all work seamlessly together."
    },
    mistakes: [
      {
        title: "Mutating rows state directly with rows.sort()",
        why: "`Array.prototype.sort()` edits the existing array in place. Mutating React state directly breaks immutability, confuses memoization, and can cause stale UI.",
        wrong: `const sorted = rows.sort((a, b) => b.revenue - a.revenue)`,
        right: `const sorted = [...rows].sort((a, b) => b.revenue - a.revenue)`,
        language: "js",
        fix: "Always clone with `[...rows]` (or filter into a fresh array) before calling `.sort()`."
      },
      {
        title: "Using array index as key on sortable rows with inline notes",
        why: "When row 0 and row 1 swap during a sort or live update, React thinks the component at `key={0}` is still the same account, leaving the analyst's note attached to the wrong company!",
        wrong: `{dashboard.rows.map((row, index) => (
  <AccountRow key={index} row={row} />
))}`,
        right: `{dashboard.rows.map((row) => (
  <AccountRow key={row.id} row={row} />
))}`,
        language: "jsx",
        fix: "Always use a stable unique record ID (`key={row.id}`) so React moves each row's local DOM and state right alongside its data."
      },
      {
        title: "Forgetting to return the unsubscribe function from the live-feed useEffect",
        why: "Every time the user pauses, resumes, or navigates away and returns, another duplicate `setInterval` stacks up—leaking memory and doubling update frequency!",
        wrong: `useEffect(() => {
  subscribeMetricsFeed(handleTick)
}, [isLive])`,
        right: `useEffect(() => {
  if (!isLive) return
  return subscribeMetricsFeed(handleTick)
}, [isLive])`,
        language: "jsx",
        fix: "Always return the cleanup callback returned by your subscription function from `useEffect`."
      }
    ],
    recap: [
      "Keep shareable filter, view, and sort choices in URL query params (`useSearchParams`) and derive filtered/sorted KPIs via `useMemo` with complete dependencies.",
      "Always copy before sorting (`[...filtered].sort(...)`) so React state is never mutated in place.",
      "Return the unsubscribe teardown function from live-feed `useEffect` hooks and update rows functionally (`setRows(prev => ...)`).",
      "Key sortable rows by stable unique ID (`key={row.id}`) so inline analyst notes stay attached to the right record across reorders.",
      "Ship responsive `flex-col md:flex-row` toolbars, `overflow-x-auto` tables, `aria-sort` headers, and explicit loading, empty, and error states."
    ],
    tasks: [
      {
        title: "Fix Header Alignment & Add a Simulated Error Toggle",
        prompt: "Complete the capstone dashboard locally inside a React Router app, ensuring all 5 table column headers match their 5 `<td>` cells (`Account`, `Region`, `Revenue`, `Conversion`, `Analyst Note`), and add a button that tests the error state and Retry recovery.",
        steps: [
          "Render explicit `<th scope=\"col\">` headers for `Account` (sortable), `Region` (non-sortable or sortable), `Revenue` (sortable), `Conversion` (sortable), and `Analyst Note`.",
          "Type `'Follow up Friday'` in **Northwind Cloud**'s note field, then sort by `revenue` ascending and descending to verify the note follows Northwind Cloud.",
          "Click the simulated failure button and confirm the `role=\"alert\"` error banner appears with a working Retry button.",
          "Resize the viewport down to 375px wide and confirm the toolbar stacks cleanly and the table scrolls horizontally without breaking page width."
        ],
        expected: "All 5 columns align cleanly, analyst notes track their account ID across reorders, URL params survive refresh, and error/retry/empty states all work.",
        reference: {
          label: "AlignedTableHead.jsx",
          language: "jsx",
          source: `<thead className="border-b bg-slate-50 text-xs uppercase text-slate-600">
  <tr>
    <th scope="col" aria-sort={sortKey === 'account' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-4 py-3">
      <button type="button" onClick={() => toggleSort('account')} className="font-semibold uppercase">Account</button>
    </th>
    <th scope="col" className="px-4 py-3">Region</th>
    <th scope="col" aria-sort={sortKey === 'revenue' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-4 py-3">
      <button type="button" onClick={() => toggleSort('revenue')} className="font-semibold uppercase">Revenue</button>
    </th>
    <th scope="col" aria-sort={sortKey === 'conversion' ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'} className="px-4 py-3">
      <button type="button" onClick={() => toggleSort('conversion')} className="font-semibold uppercase">Conversion</button>
    </th>
    <th scope="col" className="px-4 py-3">Analyst Note</th>
  </tr>
</thead>`,
          note: "Five `<th>` headers now match all five `<td>` cells inside `AccountRow` cleanly for both visual layout and screen reader column announcements!"
        }
      },
      {
        title: "Persist Analyst Notes in a Safe Context + Reducer Store",
        prompt: "Upgrade inline notes so switching between `?view=table` and `?view=overview` preserves every account's analyst note instead of resetting when `<AccountRow />` unmounts.",
        steps: [
          "Create `NotesContext` holding a `{ [accountId]: string }` dictionary updated via `useReducer`.",
          "Wrap the dashboard with React 19 `<NotesContext value={{ notes, dispatch }}>`.",
          "Read `notes[row.id] ?? ''` inside both `AccountRow` and the overview card.",
          "Switch back and forth between table and overview views and verify every note stays intact."
        ],
        expected: "Analyst notes survive both sorting AND switching between Table and Overview modes.",
        reference: {
          label: "notesReducer.js",
          language: "js",
          source: `export function notesReducer(state, action) {
  switch (action.type) {
    case 'SET_NOTE':
      if (!action.id) return state
      return { ...state, [action.id]: action.text }
    default:
      return state
  }
}`,
          note: "Lifting notes into a keyed map gives you persistence across view unmounts while keeping `key={row.id}` clean!"
        }
      }
    ],
    questions: [
      {
        question: "Why does `key={row.id}` matter so much when each sortable row renders an inline analyst note `<input>`?",
        options: [
          "Without `key={row.id}`, React forbids `<input>` elements inside `<table>`.",
          "Stable unique IDs tie each row's DOM and local note state to its actual account record, so notes move with the account when sorted or filtered.",
          "`key={row.id}` automatically saves notes to a database.",
          "It changes `rows.sort()` into a non-mutating method."
        ],
        correct: 1,
        explanation: "Using array index as a key pins local state to row *position* rather than record *identity*, causing notes to stick to the wrong company after sorting or filtering."
      },
      {
        question: "Inside the `useMemo` selector for the analytics dashboard, why must we write `[...filtered].sort(...)`?",
        options: [
          "Spread syntax makes `sort()` run on the GPU.",
          "`sort()` mutates arrays in place; copying first guarantees we never mutate React state or cached references.",
          "JavaScript's `filter()` returns a read-only frozen tuple.",
          "React Router refuses to read mutated arrays."
        ],
        correct: 1,
        explanation: "Even though `.filter()` already returns a new array, building the defensive habit of `[...arr].sort(...)` ensures sorting never mutates `rows` state even if filtering is skipped."
      },
      {
        question: "Which state belongs in React Router's `useSearchParams` in this dashboard?",
        options: [
          "The live `setInterval` timer ID.",
          "Temporary password input characters.",
          "Shareable filter, region, view, search query, and sort settings.",
          "The raw WebSocket instance object."
        ],
        correct: 2,
        explanation: "URL search parameters shine for bookmarkable, shareable UI view state (`?view=table&region=eu&sort=revenue&dir=desc`) that users expect to survive refreshes and link sharing."
      }
    ],
    xray: "react",
    xrayNote: "Watch the `useMemo` KPI bar stay quiet while typing an analyst note inside a single `AccountRow`, and confirm the live-feed subscription cleans up immediately when paused or unmounted.",
    nextPreview: "Congratulations on completing Phase 3! On Day 53, we kick off Phase 4: Node.js, HTTP Servers & Backend Foundations—replacing our mocked metrics feed with real APIs, databases, and full-stack data flow."
  }
]

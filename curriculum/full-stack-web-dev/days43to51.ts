import type { Lesson } from '../../src/types'

export const days43to51: Lesson[] = [
  {
    day: 43,
    title: "External Stores and useSyncExternalStore",
    kind: 'Concept',
    xray: 'react',
    minutes: 22,
    topics: ["useSyncExternalStore", "Subscriptions", "Snapshots", "Tearing"],
    overview:
      "Learn how to safely connect React components to data that lives outside React, such as a browser API, client cache, or standalone counter service. You will replace fragile direct reads with useSyncExternalStore so updates never go stale, leak listeners, or tear mid-render.",
    objectives: [
      "Explain why reading a mutable external variable during render leaves React UI stale",
      "Pass subscribe and getSnapshot function references to useSyncExternalStore",
      "Switch cleanly between store sources and detach listeners on unmount",
      "Keep getSnapshot stable so React does not enter an infinite re-render loop",
    ],
    prerequisites:
      "Familiarity with React state, props, useEffect cleanup, and JavaScript Set collections.",
    sections: [
      {
        heading: "Why React misses changes outside state",
        body: [
          "React only re-renders a component when its own state, props, or subscribed context changes. It never polls plain JavaScript variables in the background to check whether someone mutated them.",
          "If a notification service updates an unread counter variable outside React, reading store.read() directly inside your component only captures whatever number existed during the last render. Clicks that increment the store change the variable in memory, yet the badge on screen stays frozen.",
          "You could try wiring a manual useEffect subscription plus useState mirror, but that introduces subtle bugs when the store prop switches or when React pauses and resumes concurrent renders—a mismatch known as tearing, where two components read different values of the same store in one frame.",
        ],
        table: {
          columns: ["Tool", "Data owner", "Best for"],
          rows: [
            ["useState", "Single component", "Local UI flags, drafts, toggles"],
            ["Context", "React ancestor tree", "Theme, auth user, locale passed down"],
            ["useSyncExternalStore", "Outside React", "Browser APIs, caches, external services"],
          ],
        },
      },
      {
        heading: "How useSyncExternalStore works under the hood",
        body: [
          "React 19 provides useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot?) to bridge external data cleanly into React's render cycle. You hand it two functions—never calling them yourself—and optionally a third snapshot function for server-side rendering.",
          "During commit, React calls subscribe(onStoreChange) and stores the returned cleanup function. Whenever the external store writes new data, it invokes onStoreChange. React then calls getSnapshot(), compares the result to the previous snapshot with Object.is, and schedules a synchronous re-render only if the value changed.",
          "If the store prop is replaced, the function references store.subscribe and store.read change identity. React automatically calls the old store's unsubscribe function before subscribing to the new store, preventing duplicate listeners and stale notifications.",
        ],
        code: {
          label: "Store contract and hook call",
          language: 'jsx',
          source: `import { useSyncExternalStore } from 'react'

function createCounter(initial) {
  let value = initial
  const listeners = new Set()
  return {
    read: () => value,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    add() {
      value += 1
      listeners.forEach(fn => fn())
    },
  }
}

const inbox = createCounter(2)

export default function Badge({ store = inbox }) {
  const unread = useSyncExternalStore(store.subscribe, store.read)
  return (
    <section>
      <output>{unread}</output>
      <button onClick={store.add}>Receive mail</button>
    </section>
  )
}`,
          explanation:
            "store.subscribe registers React's callback in a Set and returns a cleanup that deletes it. React invokes store.read on mount and after every notification.",
          output: "Initial render shows 2; each click increments the store, notifies React, and updates output to 3, 4, and so on.",
        },
      },
      {
        heading: "Keeping snapshots stable and SSR-safe",
        body: [
          "React relies on Object.is to check whether a snapshot actually changed since the last read. Primitives like numbers, strings, and booleans compare by value, so returning value directly is always safe.",
          "Returning a brand-new object or array literal—such as () => ({ count: value })—breaks that contract. Every call allocates a fresh reference, so React thinks the store changed again immediately, triggering another read until it throws a maximum update depth error. When you need an object snapshot, cache it inside the store and replace it only inside mutating methods.",
          "For browser APIs like window.navigator.onLine during server-side rendering, pass a third getServerSnapshot argument returning a deterministic fallback (for example () => true) so the server HTML matches React's initial hydration pass.",
        ],
        points: [
          "Return primitives directly or cache object snapshots until the next write.",
          "Define subscribe outside render—or bind it to the store—so React does not unsubscribe and resubscribe on every render.",
          "Always return an unsubscribe function from subscribe to avoid memory leaks on unmount.",
          "Provide getServerSnapshot when the client store does not exist on the server.",
        ],
      },
    ],
    workedExample: {
      title: "Subscribe an unread badge to switchable inbox stores",
      scenario:
        "A mailbox badge receives a store prop that starts on inbox (count 2) and can later switch to a second store (count 50). The current component calls store.read() directly, so writes leave the screen stale.",
      steps: [
        {
          label: "Audit the store interface",
          detail:
            "Confirm the store exposes read() returning a primitive number and subscribe(fn) returning a function that removes fn from the listener Set.",
        },
        {
          label: "Replace the direct read with useSyncExternalStore",
          detail:
            "Pass store.subscribe and store.read by reference without parentheses so React owns when they run.",
          code: `const unread = useSyncExternalStore(store.subscribe, store.read)`,
          language: 'jsx',
        },
        {
          label: "Verify switching and unmounting",
          detail:
            "When App re-renders with storeB, React unsubscribes from storeA (size drops from 1 to 0), subscribes to storeB (size becomes 1), and renders 50. Writes to storeA no longer affect the badge, and unmounting drops storeB listeners to 0.",
        },
      ],
      solution: {
        label: "Badge connected with useSyncExternalStore",
        language: 'jsx',
        source: `import { useSyncExternalStore } from 'react'

export function counter(value) {
  const listeners = new Set()
  return {
    read: () => value,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    add() {
      value += 1
      listeners.forEach(fn => fn())
    },
    size: () => listeners.size,
  }
}

const inbox = counter(2)

export default function App({ store = inbox }) {
  const unread = useSyncExternalStore(store.subscribe, store.read)
  return (
    <section>
      <output>{unread}</output>
      <button onClick={store.add}>Receive mail</button>
    </section>
  )
}`,
      },
      result:
        "Clicking Receive mail updates the badge immediately, switching store props leaves zero orphaned listeners on the old store, and unmounting cleans up the final listener.",
    },
    mistakes: [
      {
        title: "Returning a new object literal from getSnapshot",
        why: "Object.is compares objects by reference, so a new literal looks changed on every single check and triggers an infinite render loop.",
        language: 'jsx',
        wrong: `const state = useSyncExternalStore(
  store.subscribe,
  () => ({ unread: store.read() })
)`,
        right: `const unread = useSyncExternalStore(store.subscribe, store.read)`,
        fix: "Return a primitive value, or cache the snapshot object inside the store and update it only when data changes.",
      },
      {
        title: "Calling subscribe or read instead of passing references",
        why: "Adding parentheses executes the functions once during render, handing React an unsubscribe function and a number instead of callbacks it can invoke.",
        language: 'jsx',
        wrong: `const unread = useSyncExternalStore(store.subscribe(), store.read())`,
        right: `const unread = useSyncExternalStore(store.subscribe, store.read)`,
        fix: "Pass the functions themselves without parentheses so React controls subscription timing.",
      },
      {
        title: "Forgetting to return the cleanup from subscribe",
        why: "Without an unsubscribe callback, React cannot remove listeners when switching stores or unmounting, causing memory leaks and ghost updates.",
        language: 'js',
        wrong: `subscribe(fn) {
  listeners.add(fn)
}`,
        right: `subscribe(fn) {
  listeners.add(fn)
  return () => listeners.delete(fn)
}`,
        fix: "Always return a zero-argument function that removes the exact listener added.",
      },
    ],
    recap: [
      "Mutating a variable outside React never schedules a re-render on its own.",
      "useSyncExternalStore(subscribe, getSnapshot) keeps React consistent with external stores without tearing.",
      "Pass function references, never call results, and always return an unsubscribe cleanup.",
      "getSnapshot must return the exact same reference while the underlying store has not changed.",
      "Replacing subscribe or getSnapshot automatically detaches the old source and attaches the new one.",
    ],
    tasks: [
      {
        title: "Build a live online status indicator",
        prompt:
          "Use useSyncExternalStore to display whether the browser is online or offline using window events.",
        steps: [
          "Write a subscribe(callback) function that listens to window 'online' and 'offline' events and removes both on cleanup.",
          "Write getSnapshot() returning navigator.onLine and getServerSnapshot() returning true.",
          "Render 'Online' or 'Offline' inside an output element using useSyncExternalStore.",
        ],
        expected:
          "Toggling offline mode in browser DevTools updates the displayed label immediately without manual useState or useEffect.",
        reference: {
          label: "NetworkStatus.jsx",
          language: 'jsx',
          source: `import { useSyncExternalStore } from 'react'

function subscribe(callback) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

export default function NetworkStatus() {
  const online = useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true
  )
  return <output>{online ? 'Online' : 'Offline'}</output>
}`,
          note: "Defining subscribe at module scope keeps its identity stable across every render, so event listeners attach only once.",
        },
      },
      {
        title: "Verify store-switching cleanup",
        prompt:
          "Add a parent toggle button that swaps Badge between two counter stores, personal and work, and display each store's listener count.",
        steps: [
          "Create two module-level stores with different starting counts.",
          "Store only a boolean in React state to select which store prop is passed to Badge.",
          "Display personal.size() and work.size() and verify the inactive store drops to 0.",
        ],
        expected:
          "Only the active store has 1 listener at any moment, and clicking Receive mail only increments the visible badge.",
      },
    ],
    questions: [
      {
        question:
          "A store updates a private number variable without calling listeners. What does React do?",
        options: [
          "Nothing, because React receives no signal to re-render",
          "Polls the variable on the next animation frame",
          "Re-renders the component tree automatically after 16 ms",
        ],
        correct: 0,
        explanation:
          "React never watches arbitrary external variables. A subscription callback must notify React so it reads a fresh snapshot and schedules a render.",
      },
      {
        question:
          "Why does getSnapshot={() => ({ count: store.read() })} cause an infinite loop?",
        options: [
          "Objects cannot be stored inside React fiber nodes",
          "Each call creates a new object reference, which fails Object.is equality",
          "useSyncExternalStore only accepts strings and numbers",
        ],
        correct: 1,
        explanation:
          "React compares snapshots with Object.is. Returning a freshly allocated object makes every check look like a new update, triggering endless re-renders.",
      },
      {
        question:
          "When the store prop changes from storeA to storeB, what happens to storeA's listener?",
        options: [
          "It stays attached until the entire page unloads",
          "React calls the unsubscribe function returned by storeA.subscribe before attaching to storeB",
          "It throws an error unless you manually call unmount()",
        ],
        correct: 1,
        explanation:
          "Because store.subscribe has a new identity when the store prop changes, React cleans up the old subscription and attaches to the new store cleanly.",
      },
    ],
    xrayNote:
      "In the React X-Ray view, compare store writes with normal state renders and confirm that toggling the store prop replaces one subscription instead of piling up listeners.",
    nextPreview:
      "Next on Day 44, you will apply useSyncExternalStore directly to browser URLs and navigation history to build clean client-side routing.",
  },
  {
    day: 44,
    title: "Client-Side Routing, URLs, and Browser History",
    kind: 'Concept',
    xray: 'dom',
    minutes: 25,
    topics: ["URL Parsing", "Dynamic Routes", "Browser History", "SPA Fallback"],
    overview:
      "Build a predictable client-side router from first principles. You will parse URLs properly with new URL(), match static and dynamic segments safely with decodeURIComponent, sync views to a history stack, and understand why single-page apps need a server fallback.",
    objectives: [
      "Separate pathname, search, and hash using the built-in URL parser",
      "Match / and /docs/:slug by splitting pathname before decoding once inside try/catch",
      "Subscribe React components to a history stack or window popstate updates",
      "Explain why deployed single-page apps require a server history fallback",
    ],
    prerequisites:
      "Day 43 (useSyncExternalStore) and familiarity with basic HTTP URLs and browser links.",
    sections: [
      {
        heading: "Separating URL parts with new URL()",
        body: [
          "A raw URL string mixes several jobs together: where the page lives, optional filters, and an in-page scroll target. Matching against the whole string causes bugs like treating /docs/grid?tab=notes as a slug named 'grid?tab=notes'.",
          "The built-in new URL(input, base) constructor parses the string according to browser rules and separates each piece cleanly. Passing a base origin like 'https://learn.local' lets you parse relative paths such as '/docs/intro?q=1#top' without throwing.",
          "Route matching belongs strictly on pathname. Keep search parameters for optional view state like tabs or filters, and hash for jumping to headings.",
        ],
        table: {
          columns: ["Property", "Example value", "Role in routing"],
          rows: [
            ["origin", "https://learn.local", "Scheme, host, and port"],
            ["pathname", "/docs/URL%20design", "Selects the route and slug"],
            ["search", "?q=on", "Optional query filters"],
            ["hash", "#intro", "In-page section anchor"],
          ],
        },
      },
      {
        heading: "Matching segments and decoding slugs safely",
        body: [
          "To match /docs/:slug accurately, split the encoded pathname on '/' before decoding. Decoding first would turn an encoded slash (%2F) into a real separator and accidentally match an extra segment.",
          "Check the exact segment count: splitting '/docs/grid' yields ['', 'docs', 'grid']—length 3, parts[1] === 'docs', and a nonempty parts[2]. Paths like '/docs', '/docs/', and '/docs/a/b' fail this check and cleanly return 'Not found'.",
          "Call decodeURIComponent(parts[2]) inside a try/catch block. Malformed percent-escapes like '/docs/%' throw a URIError; catching it returns your fallback instead of crashing the whole app.",
        ],
        code: {
          label: "Pure route matcher",
          language: 'js',
          source: `export function title(path) {
  const pathname = new URL(path, 'https://learn.local').pathname
  if (pathname === '/') return 'Home'

  const parts = pathname.split('/')
  if (parts.length === 3 && parts[1] === 'docs' && parts[2]) {
    try {
      return 'Guide · ' + decodeURIComponent(parts[2])
    } catch {
      return 'Not found'
    }
  }
  return 'Not found'
}`,
          explanation:
            "new URL strips query and hash automatically. Splitting before decoding enforces one nonempty segment, and try/catch guards against malformed escapes.",
          output: "title('/docs/URL%20design?q=on#intro') -> 'Guide · URL design'; title('/docs/%') -> 'Not found'.",
        },
      },
      {
        heading: "History stacks, popstate, and SPA server fallbacks",
        body: [
          "A router pairs two independent pieces: a history source ('where are we right now?') and a pure matcher ('what should this path render?'). In React, useSyncExternalStore connects your component cleanly to the history source.",
          "In a real browser, clicking Back or Forward fires a popstate event on window—but calling window.history.pushState() does not fire popstate. That is why every router calls notify() directly inside its push helper while listening to popstate for browser navigation buttons.",
          "Finally, remember what happens when a user shares https://yoursite.com/docs/intro and someone opens it fresh. The browser sends an HTTP GET for /docs/intro to your server. Unless your host is configured with a history fallback that serves index.html for unknown app routes, the server returns a 404 before React even loads.",
        ],
        points: [
          "Separate reading history (useSyncExternalStore) from pure route matching (title(path)).",
          "Listen to window popstate for Back/Forward, and notify subscribers manually after pushState.",
          "Configure your static host or backend to serve index.html for client-side routes so deep links work on reload.",
        ],
      },
    ],
    workedExample: {
      title: "Route deep links with an in-memory history stack",
      scenario:
        "A docs reader always shows 'Home' regardless of the path. You need to support / and /docs/:slug, ignore query strings and hashes, decode slugs safely, follow Back navigation, and show 'Not found' for invalid URLs.",
      steps: [
        {
          label: "Implement the pure title(path) matcher",
          detail:
            "Extract pathname with new URL(path, 'https://learn.local'), handle '/', match '/docs/:slug' with parts.length === 3, and wrap decodeURIComponent in try/catch.",
        },
        {
          label: "Subscribe App to the navigation store",
          detail:
            "Replace nav.read() with useSyncExternalStore so push() and back() re-render the heading automatically.",
          code: `const path = useSyncExternalStore(nav.listen, nav.read)`,
          language: 'jsx',
        },
        {
          label: "Test deep links, Back, and malformed routes",
          detail:
            "Render with '/docs/URL%20design?q=on#intro' to confirm 'Guide · URL design', push '/docs/grid%20tips?tab=notes' then click Back to restore the prior guide, and test '/docs/%' and '/docs/a/b' for 'Not found'.",
        },
      ],
      solution: {
        label: "Docs router component",
        language: 'jsx',
        source: `import { useSyncExternalStore } from 'react'

export function historyFor(path) {
  const stack = [path]
  const listeners = new Set()
  const notify = () => listeners.forEach(fn => fn())
  return {
    read: () => stack.at(-1),
    listen(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    push(nextPath) {
      stack.push(nextPath)
      notify()
    },
    back() {
      if (stack.length > 1) stack.pop()
      notify()
    },
  }
}

export function title(path) {
  const pathname = new URL(path, 'https://learn.local').pathname
  if (pathname === '/') return 'Home'
  const parts = pathname.split('/')
  if (parts.length === 3 && parts[1] === 'docs' && parts[2]) {
    try {
      return 'Guide · ' + decodeURIComponent(parts[2])
    } catch {
      return 'Not found'
    }
  }
  return 'Not found'
}

const appHistory = historyFor('/')

export default function App({ nav = appHistory }) {
  const path = useSyncExternalStore(nav.listen, nav.read)
  return (
    <main>
      <h1>{title(path)}</h1>
      <button onClick={() => nav.push('/docs/grid%20tips?tab=notes')}>Read</button>
      <button onClick={nav.back}>Back</button>
    </main>
  )
}`,
      },
      result:
        "Deep links render their decoded guide heading immediately, clicking Read pushes a new entry, Back restores the previous document, and malformed or extra-segment URLs show 'Not found'.",
    },
    mistakes: [
      {
        title: "Matching against the raw URL string",
        why: "Query strings and hashes leak into the extracted slug, turning '/docs/grid?tab=notes' into a broken guide title.",
        language: 'js',
        wrong: `const slug = path.replace('/docs/', '')`,
        right: `const pathname = new URL(path, 'https://learn.local').pathname
const parts = pathname.split('/')`,
        fix: "Parse with new URL() first and match strictly against pathname.",
      },
      {
        title: "Decoding before splitting or omitting try/catch",
        why: "Decoding early lets '%2F' forge extra path segments, and unguarded decodeURIComponent crashes the render on malformed escapes like '/docs/%'.",
        language: 'js',
        wrong: `const parts = decodeURIComponent(pathname).split('/')`,
        right: `const parts = pathname.split('/')
try {
  return 'Guide · ' + decodeURIComponent(parts[2])
} catch {
  return 'Not found'
}`,
        fix: "Split the raw pathname first, verify the segment count, then decode the target segment once inside try/catch.",
      },
      {
        title: "Expecting pushState to fire popstate",
        why: "Browsers only emit popstate on Back/Forward traversal or hash changes, never when JavaScript calls history.pushState().",
        language: 'js',
        wrong: `function push(next) {
  window.history.pushState(null, '', next)
}`,
        right: `function push(next) {
  window.history.pushState(null, '', next)
  listeners.forEach(fn => fn())
}`,
        fix: "Always notify your router listeners right after calling pushState.",
      },
    ],
    recap: [
      "new URL(path, base) cleanly isolates pathname, search, and hash.",
      "Match routes on pathname only; leave search parameters for optional view state.",
      "Split encoded segments before calling decodeURIComponent once inside try/catch.",
      "Combine useSyncExternalStore with manual push notifications and popstate listeners.",
      "Production single-page apps need a server history fallback returning index.html for client routes.",
    ],
    tasks: [
      {
        title: "Add a /tags/:tag route",
        prompt:
          "Extend title(path) to match /tags/:tag and return 'Tag · <decoded tag>' while keeping all invalid paths returning 'Not found'.",
        steps: [
          "Check parts.length === 3 && parts[2] for both 'docs' and 'tags' prefixes.",
          "Decode parts[2] once inside try/catch.",
          "Test '/', '/tags/react%2019?sort=new', '/tags', '/tags/a/b', and '/tags/%E0'.",
        ],
        expected:
          "'/tags/react%2019?sort=new' returns 'Tag · react 19'; incomplete, nested, and malformed URLs return 'Not found'.",
        reference: {
          label: "Multi-route matcher",
          language: 'js',
          source: `export function title(path) {
  const pathname = new URL(path, 'https://learn.local').pathname
  if (pathname === '/') return 'Home'
  const parts = pathname.split('/')
  if (parts.length === 3 && parts[2]) {
    try {
      const value = decodeURIComponent(parts[2])
      if (parts[1] === 'docs') return 'Guide · ' + value
      if (parts[1] === 'tags') return 'Tag · ' + value
    } catch {
      return 'Not found'
    }
  }
  return 'Not found'
}`,
          note: "Sharing the single length check and try/catch keeps every dynamic route consistent and safe.",
        },
      },
      {
        title: "Wrap the real browser History API",
        prompt:
          "Write a browserHistory object matching the { read, listen, push, back } interface using window.location and window.history.",
        steps: [
          "read() returns window.location.pathname + window.location.search + window.location.hash.",
          "listen(fn) subscribes to the window 'popstate' event and stores fn in a Set.",
          "push(next) calls window.history.pushState(null, '', next) and notifies listeners.",
        ],
        expected:
          "Clicking app links and clicking the browser Back button both update the rendered heading without a full page reload.",
      },
    ],
    questions: [
      {
        question:
          "A user visits /docs/grid?tab=notes. Which part of the URL should select the route slug?",
        options: [
          "The full URL string including ?tab=notes",
          "Only pathname parsed via new URL(), separating search for view options",
          "Only search and hash",
        ],
        correct: 1,
        explanation:
          "The URL parser isolates pathname from query and hash so optional filters like ?tab=notes never corrupt the matched guide slug.",
      },
      {
        question:
          "Why should pathname be split on '/' before calling decodeURIComponent on a segment?",
        options: [
          "So encoded slashes (%2F) inside one segment cannot split into extra route segments, and malformed escapes are caught cleanly",
          "Because decodeURIComponent throws on any string containing a slash",
          "To convert uppercase letters into lowercase automatically",
        ],
        correct: 0,
        explanation:
          "Decoding after splitting preserves segment boundaries, and wrapping decodeURIComponent in try/catch turns malformed sequences like '/docs/%' into 'Not found'.",
      },
      {
        question:
          "Why does reloading /docs/intro on a deployed single-page app return 404 without extra server setup?",
        options: [
          "React deletes the route after the first render",
          "The server looks for a real file at /docs/intro instead of falling back to index.html",
          "Browser history clears automatically on page reload",
        ],
        correct: 1,
        explanation:
          "On a fresh page load the request hits the server first. A history fallback serves index.html so the client router can inspect the URL and render the right view.",
      },
    ],
    xrayNote:
      "Use the DOM X-Ray delegation toggle to trace how a single ancestor click listener can inspect nested link clicks before deciding whether to intercept navigation with router.push().",
    nextPreview:
      "Next on Day 45, you will tame complex screen transitions by replacing contradictory boolean flags with guarded state machines using useReducer.",
  },
  {
    day: 45,
    title: "State Machines with useReducer",
    kind: 'Concept',
    xray: 'react',
    minutes: 24,
    topics: ["useReducer", "State Machines", "Transition Guards", "Immutability"],
    overview:
      "Replace tangled boolean flags with an explicit state machine powered by useReducer. You will write a pure (state, event) => nextState transition function with legal guards, protect terminal states, and return the exact state reference for ignored events.",
    objectives: [
      "Identify impossible state combinations caused by separate boolean flags",
      "Model legal transitions explicitly inside a pure useReducer function",
      "Use guard clauses for preconditions and lock down terminal states",
      "Return the exact existing state object on no-ops so React skips unnecessary work",
    ],
    prerequisites:
      "Basic React state updates, object spread immutability, and Day 43 reference-equality basics.",
    sections: [
      {
        heading: "Why separate booleans allow impossible states",
        body: [
          "Imagine building a checkout flow with three booleans: isEditing, isReviewing, and isPaid. Three booleans create eight possible combinations—yet only three actually make sense. Nothing stops a bug from setting isEditing: true and isPaid: true at the same time.",
          "Replacing those flags with a single status field ('edit' | 'review' | 'paid') makes contradictory states unrepresentable. At any moment the screen is guaranteed to be in exactly one valid phase.",
          "With useReducer(reducer, initialState), buttons stop deciding how state updates. They only dispatch what happened—dispatch({ type: 'pay' })—and the reducer acts as the single gatekeeper of what is allowed next.",
        ],
        table: {
          columns: ["Current status", "Event", "Guard", "Next status"],
          rows: [
            ["edit", "review", "state.total > 0", "review"],
            ["review", "back", "none", "edit"],
            ["review", "pay", "none", "paid (terminal)"],
            ["any other", "any other", "ignored", "exact same state"],
          ],
        },
      },
      {
        heading: "Pure reducers and reference equality",
        body: [
          "A reducer is a plain, pure function: given the current state and an event object, it returns the next state. It never mutates the incoming object, never performs network calls, and never reads random values or clocks.",
          "Returning { ...state, status: 'review' } creates a new object only when a transition actually succeeds. When an event is illegal or unknown—such as clicking pay during 'edit', or clicking back after 'paid'—returning the exact state parameter tells React nothing changed.",
          "Under the hood, React compares the returned value against the previous state using Object.is. Returning the exact existing reference lets React bail out and skip re-rendering that component.",
        ],
        code: {
          label: "Guarded checkout reducer",
          language: 'js',
          source: `export function reducer(state, event) {
  if (state.status === 'edit' && event.type === 'review' && state.total > 0) {
    return { ...state, status: 'review' }
  }
  if (state.status === 'review' && event.type === 'back') {
    return { ...state, status: 'edit' }
  }
  if (state.status === 'review' && event.type === 'pay') {
    return { ...state, status: 'paid' }
  }
  return state
}`,
          explanation:
            "Each if statement encodes one legal edge of the state machine, preserving total via spread. Every illegal or unknown event falls through and returns the original state reference.",
        },
      },
      {
        heading: "Terminal states, testing, and server authority",
        body: [
          "A terminal state like 'paid' has no outgoing transitions. Even if a user double-clicks Pay or dispatches a stale Back event, the reducer returns the frozen paid object untouched.",
          "Because the reducer has zero React or DOM imports, you can test every transition with plain JavaScript. Wrapping input states in Object.freeze() immediately throws if any branch accidentally mutates a field.",
          "Remember that client-side state machines protect user experience and prevent accidental UI bugs, not security. Your backend server must still enforce payment permissions, validate totals, and handle duplicate requests idempotently.",
        ],
        points: [
          "Draw the allowed transitions before coding any reducer branches.",
          "Check both state.status and event.type—never event.type alone.",
          "Freeze test inputs with Object.freeze() to catch accidental mutations.",
          "Duplicate critical business rules and idempotency checks on the server.",
        ],
      },
    ],
    workedExample: {
      title: "Guard the checkout reducer against premature and repeat payments",
      scenario:
        "A checkout component lets users click pay immediately from 'edit', allows empty totals to enter 'review', and lets paid orders transition backward.",
      steps: [
        {
          label: "List legal edges and preconditions",
          detail:
            "Allow only edit -> review (when state.total > 0), review -> edit (on back), and review -> paid (on pay). Treat paid as terminal.",
        },
        {
          label: "Replace the unguarded return",
          detail:
            "Write guard clauses checking status, event.type, and total, creating a fresh object only for valid moves and returning state otherwise.",
          code: `if (state.status === 'edit' && event.type === 'review' && state.total > 0) {
  return { ...state, status: 'review' }
}`,
          language: 'js',
        },
        {
          label: "Connect to useReducer and verify",
          detail:
            "Confirm premature pay and zero-total review return the exact original reference (===), back preserves total, and paid ignores every event.",
        },
      ],
      solution: {
        label: "Complete guarded checkout component",
        language: 'jsx',
        source: `import { useReducer } from 'react'

export function reducer(state, event) {
  if (state.status === 'edit' && event.type === 'review' && state.total > 0) {
    return { ...state, status: 'review' }
  }
  if (state.status === 'review' && event.type === 'back') {
    return { ...state, status: 'edit' }
  }
  if (state.status === 'review' && event.type === 'pay') {
    return { ...state, status: 'paid' }
  }
  return state
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, { status: 'edit', total: 32 })
  return (
    <section>
      <output>{state.status}</output>
      {['review', 'back', 'pay'].map(type => (
        <button key={type} onClick={() => dispatch({ type })}>
          {type}
        </button>
      ))}
    </section>
  )
}`,
      },
      result:
        "Users can move edit -> review -> paid (and back during review) while retaining the total. Premature pay, empty totals, and post-payment clicks are cleanly ignored with zero extra renders.",
    },
    mistakes: [
      {
        title: "Returning a copy on ignored events",
        why: "Returning { ...state } allocates a new reference, convincing React that state changed and causing wasted re-renders on no-ops.",
        language: 'js',
        wrong: `default:
  return { ...state }`,
        right: `return state`,
        fix: "Return the exact incoming state reference whenever an event produces no transition.",
      },
      {
        title: "Mutating state in place",
        why: "Changing state.status directly preserves the old reference, breaks React change detection, and corrupts previous snapshots.",
        language: 'js',
        wrong: `state.status = 'paid'
return state`,
        right: `return { ...state, status: 'paid' }`,
        fix: "Use object spread to return a brand-new object for every legal state change.",
      },
      {
        title: "Checking only event.type",
        why: "Ignoring the current status allows illegal jumps like paying straight from 'edit' or backing out after 'paid'.",
        language: 'js',
        wrong: `if (event.type === 'pay') return { ...state, status: 'paid' }`,
        right: `if (state.status === 'review' && event.type === 'pay') {
  return { ...state, status: 'paid' }
}`,
        fix: "Guard every branch on both the current state.status and the dispatched event.type.",
      },
    ],
    recap: [
      "One explicit status string eliminates contradictory boolean flag combinations.",
      "useReducer separates UI intentions (dispatch) from transition rules (reducer).",
      "Guard every edge on current status, event type, and any domain precondition.",
      "Return the exact same state object for ignored events so React can bail out.",
      "Keep reducers pure and mirror payment invariants and idempotency on the server.",
    ],
    tasks: [
      {
        title: "Add a cancelled terminal state",
        prompt:
          "Allow a 'cancel' event from 'edit' or 'review' to enter 'cancelled', and ensure neither 'paid' nor 'cancelled' accepts any further events.",
        steps: [
          "Check (state.status === 'edit' || state.status === 'review') && event.type === 'cancel'.",
          "Return { ...state, status: 'cancelled' } while preserving total.",
          "Verify sending 'pay', 'review', or 'back' after 'cancelled' returns the exact same object.",
        ],
        expected:
          "Orders can be cancelled before payment, never after payment, and cancelled orders stay permanently frozen.",
        reference: {
          label: "Checkout reducer with cancel",
          language: 'js',
          source: `export function reducer(state, event) {
  if (state.status === 'edit' && event.type === 'review' && state.total > 0) {
    return { ...state, status: 'review' }
  }
  if (state.status === 'review' && event.type === 'back') {
    return { ...state, status: 'edit' }
  }
  if (state.status === 'review' && event.type === 'pay') {
    return { ...state, status: 'paid' }
  }
  if ((state.status === 'edit' || state.status === 'review') && event.type === 'cancel') {
    return { ...state, status: 'cancelled' }
  }
  return state
}`,
          note: "Both terminal states simply match no guard clause, so every subsequent event returns state untouched.",
        },
      },
      {
        title: "Write frozen-state checks",
        prompt:
          "Test your reducer with Object.freeze() on every state status and assert reference equality on ignored transitions.",
        steps: [
          "Create frozen fixtures for edit (total 45), edit (total 0), review (total 52), and paid (total 3).",
          "Assert ignored events return === to the fixture without throwing a mutation error.",
          "Assert back from review produces { status: 'edit', total: 52 }.",
        ],
        expected:
          "All assertions pass with strict equality on no-ops and zero mutations.",
      },
    ],
    questions: [
      {
        question:
          "A reducer receives an event that should be ignored. What should it return?",
        options: [
          "A fresh shallow copy { ...state }",
          "The exact existing state object",
          "null so React keeps the previous value",
        ],
        correct: 1,
        explanation:
          "Returning the exact existing reference expresses a no-op and lets React skip unnecessary re-rendering via Object.is.",
      },
      {
        question:
          "Why is status: 'edit' | 'review' | 'paid' safer than three booleans?",
        options: [
          "Strings use less memory than booleans in React",
          "A single status value makes contradictory states like editing and paid simultaneously impossible",
          "useReducer only supports string fields",
        ],
        correct: 1,
        explanation:
          "Three booleans permit 8 combinations, most of which conflict. One explicit status permits only the 3 real states.",
      },
      {
        question:
          "Once the client reducer guards checkout transitions, does the server still need to validate payments?",
        options: [
          "No, React prevents duplicate requests permanently",
          "Yes, because clients can be bypassed or retry requests over flaky networks",
          "Only if total is zero",
        ],
        correct: 1,
        explanation:
          "Client guards improve UX, but anyone can send raw HTTP requests. The server must enforce authorization, valid state, and idempotency.",
      },
    ],
    xrayNote:
      "In the React X-Ray view, compare clicking a valid transition against clicking an ignored action—only valid moves produce a new object identity and trigger a fresh render.",
    nextPreview:
      "Next on Day 46, you will simplify async form submissions, validation, pending states, and error recovery with React 19 form actions and useActionState.",
  },
  {
    day: 46,
    title: "React 19 Form Actions and useActionState",
    kind: 'Concept',
    xray: 'react',
    minutes: 25,
    topics: ["Form Actions", "useActionState", "FormData", "Pending State"],
    overview:
      "Handle form validation, async requests, pending indicators, and failure recovery without juggling separate loading and error states. You will pass a function straight to form action and manage the entire submission lifecycle with React 19's useActionState.",
    objectives: [
      "Pass a dispatcher from useActionState directly to <form action={submit}>",
      "Read and trim submitted fields safely from FormData",
      "Disable the submit button while pending and display clear validation messages",
      "Catch rejected writes and return recoverable feedback instead of hiding failures",
    ],
    prerequisites:
      "HTML form inputs with name attributes, async/await promises, and Day 45 reducer thinking.",
    sections: [
      {
        heading: "From manual onSubmit handlers to React 19 actions",
        body: [
          "Before React 19, submitting a form typically meant calling event.preventDefault(), maintaining controlled state for every field, setting isSubmitting to true, wrapping fetch in try/finally, and tracking a separate error string.",
          "In React 19, you can pass a function directly to <form action={submit}>. React prevents a full page reload, collects every named input into a standard FormData object, runs your function inside a Transition, and exposes whether that async work is still in flight.",
          "useActionState (imported from 'react' in React 19) wraps this pattern into one hook: const [state, formAction, isPending] = useActionState(actionFn, initialState).",
        ],
        table: {
          columns: ["Concern", "Manual onSubmit + useState", "React 19 form action + useActionState"],
          rows: [
            ["Field collection", "Controlled value + onChange per field", "Named inputs collected into FormData"],
            ["Pending flag", "Manual setLoading(true/false)", "Built-in isPending boolean"],
            ["Result / error", "Separate error + success states", "Returned value becomes next state"],
            ["Prevent reload", "Manual e.preventDefault()", "Handled automatically by React"],
          ],
        },
      },
      {
        heading: "Signature and FormData handling",
        body: [
          "The callback passed to useActionState always receives two arguments: (previousState, formData). Even if you do not read previousState, it still occupies the first slot—forgetting it causes a common crash when calling data.get('name').",
          "formData.get('name') returns a string, a File, or null when the field is missing. Converting safely with String(data.get('name') ?? '').trim() guarantees a clean string without leading or trailing spaces.",
          "Treat expected validation failures (such as a blank name) as returned data rather than thrown exceptions. Returning 'Name required' immediately skips the network write and places the message straight into state.",
        ],
        code: {
          label: "Newsletter form with useActionState",
          language: 'jsx',
          source: `import { useActionState } from 'react'

export default function App({ save }) {
  const [message, submit, pending] = useActionState(
    async (previous, data) => {
      const name = String(data.get('name') ?? '').trim()
      if (!name) return 'Name required'
      try {
        await save(name)
        return 'Joined ' + name
      } catch {
        return 'Retry'
      }
    },
    ''
  )

  return (
    <form action={submit}>
      <input name="name" aria-label="Name" />
      <button disabled={pending}>Join</button>
      <output>{message}</output>
    </form>
  )
}`,
          explanation:
            "React sets pending to true while save(name) is awaited, disables the button to prevent duplicate submissions, and replaces message with whichever string the action returns.",
          output: "Submitting '  Nia  ' disables Join until save('Nia') resolves, then shows 'Joined Nia'. Blank input returns 'Name required' with zero network calls.",
        },
      },
      {
        heading: "Pending UI and clean error recovery",
        body: [
          "Under the hood, React keeps pending true for the full lifetime of the async promise returned by your action callback. Once the promise settles and returns a new value, React commits that value into message and flips pending back to false.",
          "Always handle rejected writes explicitly inside the action. Swallowing an error with .catch(() => {}) and returning 'Done' lies to the user, while leaving the rejection uncaught forces an error boundary reset instead of letting the user retry.",
          "Returning 'Retry' turns the failure into calm, actionable feedback: the button re-enables immediately and the user can resubmit right away. Note that React automatically resets uncontrolled inputs inside a form action after successful completion.",
        ],
        points: [
          "Every form field you want inside FormData must have a name attribute.",
          "Remember the parameter order: (previousState, formData).",
          "Use disabled={pending} on the submit button to stop accidental double-submits.",
          "Return clear strings or objects from validation, success, and catch branches so the UI never gets stuck.",
        ],
      },
    ],
    workedExample: {
      title: "Fix a newsletter form that accepts blanks and ignores failures",
      scenario:
        "The starter form submits whitespace-only names, stays clickable while saving, swallows errors, and always prints 'Done'.",
      steps: [
        {
          label: "Validate and trim FormData input",
          detail:
            "Normalize data.get('name') to a trimmed string and return 'Name required' early if empty so save never runs.",
          code: `const name = String(data.get('name') ?? '').trim()
if (!name) return 'Name required'`,
          language: 'js',
        },
        {
          label: "Await save with explicit success and retry outcomes",
          detail:
            "Wrap await save(name) in try/catch, returning 'Joined ' + name on success and 'Retry' if the request rejects.",
        },
        {
          label: "Disable the button while pending",
          detail:
            "Bind disabled={pending} to the submit button so duplicate clicks cannot start overlapping requests.",
          code: `<button disabled={pending}>Join</button>`,
          language: 'jsx',
        },
      ],
      solution: {
        label: "Complete newsletter signup form",
        language: 'jsx',
        source: `import { useActionState } from 'react'

export default function App({ save = () => new Promise(r => setTimeout(r, 700)) }) {
  const [message, submit, pending] = useActionState(
    async (previous, data) => {
      const name = String(data.get('name') ?? '').trim()
      if (!name) return 'Name required'
      try {
        await save(name)
        return 'Joined ' + name
      } catch {
        return 'Retry'
      }
    },
    ''
  )

  return (
    <form action={submit}>
      <input name="name" aria-label="Name" />
      <button disabled={pending}>Join</button>
      <output>{message}</output>
    </form>
  )
}`,
      },
      result:
        "Whitespace submissions show 'Name required' with 0 calls to save. Valid names trim cleanly, lock Join during flight, and display 'Joined NAME'—or 'Retry' with an unlocked button on rejection.",
    },
    mistakes: [
      {
        title: "Forgetting the previousState parameter",
        why: "useActionState always passes previous state first and FormData second. Omitting the first argument crashes on data.get().",
        language: 'js',
        wrong: `useActionState(async (data) => {
  const name = data.get('name')
}, '')`,
        right: `useActionState(async (previous, data) => {
  const name = String(data.get('name') ?? '').trim()
}, '')`,
        fix: "Always accept (previous, data) even when previous is unused.",
      },
      {
        title: "Missing the name attribute on input",
        why: "FormData only includes fields that carry a name attribute; aria-label and id do not populate FormData.",
        language: 'jsx',
        wrong: `<input aria-label="Name" />`,
        right: `<input name="name" aria-label="Name" />`,
        fix: "Add a unique name attribute to every form control you read from FormData.",
      },
      {
        title: "Swallowing errors and reporting success",
        why: "An empty .catch(() => {}) masks offline or server failures and falsely tells the user the signup succeeded.",
        language: 'js',
        wrong: `await save(name).catch(() => {})
return 'Done'`,
        right: `try {
  await save(name)
  return 'Joined ' + name
} catch {
  return 'Retry'
}`,
        fix: "Catch the rejection explicitly and return clear failure feedback that invites a retry.",
      },
    ],
    recap: [
      "Passing a function to <form action={submit}> collects named fields into FormData automatically.",
      "useActionState returns [state, dispatch, pending] and tracks async completion inside a Transition.",
      "The action callback always receives (previousState, formData).",
      "Disable the submit button using pending to prevent duplicate writes.",
      "Return expected validation and retry states as data rather than swallowing errors.",
    ],
    tasks: [
      {
        title: "Validate name and email together",
        prompt:
          "Extend the action state to return an object { ok, message } after validating both a trimmed name and an email containing '@'.",
        steps: [
          "Initialize useActionState with { ok: false, message: '' }.",
          "Add an input with name=\"email\" and type=\"email\".",
          "Return descriptive validation messages before calling save({ name, email }).",
        ],
        expected:
          "Missing name or malformed email displays an inline message without calling save; valid input displays confirmation.",
        reference: {
          label: "Multi-field action state",
          language: 'jsx',
          source: `import { useActionState } from 'react'

export default function Signup({ save }) {
  const [result, submit, pending] = useActionState(
    async (prev, data) => {
      const name = String(data.get('name') ?? '').trim()
      const email = String(data.get('email') ?? '').trim()
      if (!name) return { ok: false, message: 'Name required' }
      if (!email.includes('@')) return { ok: false, message: 'Valid email required' }
      try {
        await save({ name, email })
        return { ok: true, message: 'Joined ' + name }
      } catch {
        return { ok: false, message: 'Retry' }
      }
    },
    { ok: false, message: '' }
  )

  return (
    <form action={submit}>
      <input name="name" aria-label="Name" />
      <input name="email" type="email" aria-label="Email" />
      <button disabled={pending}>{pending ? 'Joining...' : 'Join'}</button>
      <output>{result.message}</output>
    </form>
  )
}`,
          note: "Returning a structured object makes it easy to style success and error messages differently.",
        },
      },
      {
        title: "Test retry recovery",
        prompt:
          "Pass a save function that rejects on the first call and resolves on the second call.",
        steps: [
          "Track an attempts counter in the mock save helper.",
          "Submit a valid name once and confirm 'Retry' appears with the button re-enabled.",
          "Submit again and verify the message updates to 'Joined NAME'.",
        ],
        expected:
          "The first attempt recovers cleanly without losing UI interactivity, and the second attempt succeeds.",
      },
    ],
    questions: [
      {
        question:
          "When a function is passed to <form action={submit}> via useActionState, what arguments does React pass into the callback?",
        options: [
          "The DOM SubmitEvent only",
          "The previous action state first, then a FormData instance",
          "A plain object of component props",
        ],
        correct: 1,
        explanation:
          "useActionState invokes (previousState, formData) so your reducer can inspect prior state alongside the newly submitted fields.",
      },
      {
        question:
          "Why did data.get('name') return null even though the input had id=\"name\" and aria-label=\"Name\"?",
        options: [
          "FormData requires a name attribute on the input",
          "React strips id attributes during form submission",
          "FormData only supports textarea elements",
        ],
        correct: 0,
        explanation:
          "The browser constructs FormData strictly from controls that have a name attribute.",
      },
      {
        question:
          "How does returning 'Retry' from a catch block help compared to calling .catch(() => {})?",
        options: [
          "It retries the network call automatically five times",
          "It surfaces the failure to the user and unlocks the form so they can try again",
          "It stops React from setting pending back to false",
        ],
        correct: 1,
        explanation:
          "Swallowing errors leaves users thinking a failed write succeeded. Returning 'Retry' restores the button and gives honest feedback.",
      },
    ],
    xrayNote:
      "In the React X-Ray pending view, notice how React holds isPending true through the awaited promise and commits the returned message cleanly when the action settles.",
    nextPreview:
      "Next on Day 47, you will make slow actions feel instant without lying to users by pairing useOptimistic with transitions and automatic rollback.",
  },
  {
    day: 47,
    title: "Optimistic UI with useOptimistic and Transitions",
    kind: 'Concept',
    xray: 'react',
    minutes: 25,
    topics: ["useOptimistic", "useTransition", "Rollback", "Reconciliation"],
    overview:
      "Give users instant visual feedback on slow networks without corrupting your confirmed data. You will separate server-confirmed state from a temporary optimistic view using useOptimistic and useTransition, reconcile the server's real count on success, and automatically roll back on failure.",
    objectives: [
      "Separate confirmed state from temporary optimistic display state",
      "Trigger optimistic updates inside a useTransition async callback",
      "Reconcile the server's authoritative value after await inside a transition",
      "Verify automatic rollback and clear error feedback when a request rejects",
    ],
    prerequisites:
      "Day 46 (transitions and pending async actions) and basic useState usage.",
    sections: [
      {
        heading: "Truth versus temporary prediction",
        body: [
          "On a slow mobile connection, waiting 900 ms for a star button to increment feels sluggish. Yet writing setCount(count + 1) immediately before the request finishes creates a worse bug: if the server rejects the request, your confirmed state now holds a lie.",
          "Optimistic UI solves this by keeping two values distinct. count holds the last confirmed value from the server. view, produced by useOptimistic, temporarily overlays a predicted change while the async action is in flight.",
          "Reserve optimistic updates for reversible, low-stakes interactions such as starring, bookmarking, or renaming a draft. Irreversible actions like payments or account deletion should wait for real server confirmation.",
        ],
        table: {
          columns: ["Moment", "Confirmed (count)", "Displayed (view)", "Button"],
          rows: [
            ["Idle", "4", "4", "Enabled"],
            ["Saving star", "4", "5 (optimistic)", "Disabled"],
            ["Server rejects", "4", "4 (rolled back)", "Enabled + 'Not saved'"],
            ["Server returns 9", "9", "9 (reconciled)", "Enabled"],
          ],
        },
      },
      {
        heading: "How useOptimistic and useTransition cooperate",
        body: [
          "useOptimistic(count, (current, delta) => current + delta) takes your confirmed state and a pure reducer function that computes the temporary overlay. It returns [optimisticView, addOptimistic].",
          "Every optimistic update needs a lifetime—otherwise React would not know when the prediction ended. Calling add(1) inside a useTransition async callback ties the overlay to that transition. While the promise is pending, React displays view (5) and keeps pending true.",
          "When the async transition finishes, React discards the temporary overlay automatically and shows whatever confirmed count holds at that moment. On failure, because count was never modified, the UI snaps straight back to 4 with zero manual rollback math.",
        ],
        code: {
          label: "Optimistic star with automatic rollback",
          language: 'jsx',
          source: `import { useState, useOptimistic, useTransition } from 'react'

export default function StarButton({ save }) {
  const [count, setCount] = useState(4)
  const [note, setNote] = useState('')
  const [view, add] = useOptimistic(count, (n, delta) => n + delta)
  const [pending, start] = useTransition()

  function star() {
    start(async () => {
      setNote('')
      add(1)
      try {
        const confirmed = await save()
        start(() => setCount(confirmed))
      } catch {
        setNote('Not saved')
      }
    })
  }

  return (
    <>
      <button disabled={pending} onClick={star}>Star</button>
      <output>{view}</output>
      <p>{note}</p>
    </>
  )
}`,
          explanation:
            "add(1) displays 5 immediately during the transition. Success commits the server's returned count; failure leaves count at 4 so view automatically reverts when the transition ends.",
        },
      },
      {
        heading: "Reconciling after await and concurrent edits",
        body: [
          "Notice that line inside try: start(() => setCount(confirmed)). In React 19, state updates executed after an await inside an async transition should be wrapped in another start call so React treats them as part of the transition before discarding the optimistic overlay.",
          "Always commit the server's returned count rather than count + 1. If three other readers starred the same article while your request was in flight, the server returns 9—not 5—and reconciling ensures every client converges on the real total.",
          "Finally, pair every rollback with clear feedback like 'Not saved'. Silent snap-backs confuse users who already saw the number jump up.",
        ],
        points: [
          "Never write to confirmed state before await save() succeeds.",
          "Always render the optimistic value (view), not the confirmed value (count).",
          "Wrap setCount(confirmed) in start(() => ...) after await inside an async transition.",
          "Use the server response as the authoritative committed value.",
        ],
      },
    ],
    workedExample: {
      title: "Roll back a failed star count cleanly",
      scenario:
        "A star button calls setCount(count + 1) prematurely, renders count instead of view, and stays clickable while pending. Offline failures permanently inflate the count on screen.",
      steps: [
        {
          label: "Stop mutating confirmed state early",
          detail:
            "Clear any prior error note, then replace setCount(count + 1) with add(1) inside start(async () => ...).",
          code: `setNote('')
add(1)`,
          language: 'js',
        },
        {
          label: "Reconcile the server response on success",
          detail:
            "Capture const confirmed = await save() and commit it with start(() => setCount(confirmed)). In catch, leave count untouched and setNote('Not saved').",
        },
        {
          label: "Display view and lock the button while pending",
          detail:
            "Render {view} inside output and add disabled={pending} to the button so users see instant feedback without sending duplicate clicks.",
          code: `<button disabled={pending} onClick={star}>Star</button>
<output>{view}</output>`,
          language: 'jsx',
        },
      ],
      solution: {
        label: "Fixed optimistic star component",
        language: 'jsx',
        source: `import { useState, useOptimistic, useTransition } from 'react'

export default function App({
  save = async () => {
    await new Promise(r => setTimeout(r, 900))
    throw Error('Offline')
  },
}) {
  const [count, setCount] = useState(4)
  const [note, setNote] = useState('')
  const [view, add] = useOptimistic(count, (n, delta) => n + delta)
  const [pending, start] = useTransition()

  function star() {
    start(async () => {
      setNote('')
      add(1)
      try {
        const confirmed = await save()
        start(() => setCount(confirmed))
      } catch {
        setNote('Not saved')
      }
    })
  }

  return (
    <>
      <button disabled={pending} onClick={star}>Star</button>
      <output>{view}</output>
      <p>{note}</p>
    </>
  )
}`,
      },
      result:
        "Clicking Star immediately shows 5 and disables the button. When save rejects, the button re-enables, the count reverts to 4, and 'Not saved' appears. When save resolves with 9, the count commits to 9 with an empty note.",
    },
    mistakes: [
      {
        title: "Updating confirmed state before the request settles",
        why: "Once setCount(count + 1) runs, the original value is overwritten and React has nothing to roll back to on rejection.",
        language: 'js',
        wrong: `start(async () => {
  setCount(count + 1)
  try { await save() } catch { setNote('Not saved') }
})`,
        right: `start(async () => {
  add(1)
  try {
    const confirmed = await save()
    start(() => setCount(confirmed))
  } catch {
    setNote('Not saved')
  }
})`,
        fix: "Only call add(1) optimistically; call setCount only after save resolves.",
      },
      {
        title: "Rendering confirmed state instead of optimistic view",
        why: "Even when useOptimistic runs correctly, rendering {count} hides the temporary prediction from the user.",
        language: 'jsx',
        wrong: `<output>{count}</output>`,
        right: `<output>{view}</output>`,
        fix: "Render the first value returned by useOptimistic everywhere the user expects instant feedback.",
      },
      {
        title: "Calling add() outside a transition or form action",
        why: "useOptimistic updates need an async transition lifetime; calling them in a plain event handler gives React no scope to track or discard the overlay.",
        language: 'js',
        wrong: `function star() {
  add(1)
  save()
}`,
        right: `function star() {
  start(async () => {
    add(1)
    const confirmed = await save()
    start(() => setCount(confirmed))
  })
}`,
        fix: "Always call the optimistic setter inside startTransition or a React form action.",
      },
    ],
    recap: [
      "Keep confirmed state separate from optimistic display state.",
      "useOptimistic overlays a temporary projection for the lifetime of an async transition.",
      "On rejection, leaving confirmed state untouched makes React roll back automatically.",
      "Wrap post-await setState calls in start(() => ...) inside async transitions.",
      "Reconcile with the server's authoritative count and always show clear failure feedback.",
    ],
    tasks: [
      {
        title: "Build an optimistic bookmark toggle",
        prompt:
          "Toggle a saved boolean immediately when clicked, revert it if save rejects, and show 'Could not update bookmark'.",
        steps: [
          "Track confirmed saved state with useState(false).",
          "Create const [viewSaved, setOptimistic] = useOptimistic(saved, (_, next) => next).",
          "Inside start(async () => ...), flip optimistically, await save(!saved), and commit the server boolean.",
        ],
        expected:
          "Button switches to 'Saved' instantly while pending and snaps back to 'Save' with an error message on failure.",
        reference: {
          label: "BookmarkToggle.jsx",
          language: 'jsx',
          source: `import { useState, useOptimistic, useTransition } from 'react'

export default function BookmarkToggle({ save }) {
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [viewSaved, setOptimistic] = useOptimistic(saved, (_, next) => next)
  const [pending, start] = useTransition()

  function toggle() {
    const next = !saved
    start(async () => {
      setError('')
      setOptimistic(next)
      try {
        const confirmed = await save(next)
        start(() => setSaved(confirmed))
      } catch {
        setError('Could not update bookmark')
      }
    })
  }

  return (
    <div>
      <button disabled={pending} onClick={toggle}>
        {viewSaved ? 'Saved' : 'Save'}
      </button>
      {error && <p>{error}</p>}
    </div>
  )
}`,
          note: "Replacing the reducer body with (_, next) => next turns useOptimistic into an optimistic boolean toggle.",
        },
      },
      {
        title: "Simulate concurrent stars",
        prompt:
          "Supply a mock save function returning 9 instead of 5 and verify the UI displays 5 while pending, then settles cleanly at 9.",
        steps: [
          "Return a controlled promise that resolves to 9.",
          "Click Star and inspect output before resolving.",
          "Resolve the promise and verify output updates to 9 with no error note.",
        ],
        expected:
          "Temporary prediction is 5; final reconciled state matches the server's 9.",
      },
    ],
    questions: [
      {
        question:
          "What must remain untouched as the source of truth while an optimistic star request is pending?",
        options: [
          "The temporary optimistic value",
          "The last server-confirmed count",
          "localStorage drafts",
        ],
        correct: 1,
        explanation:
          "Keeping confirmed state separate lets React discard the temporary prediction automatically when a request fails.",
      },
      {
        question:
          "Why commit the value returned by await save() instead of writing setCount(count + 1) on success?",
        options: [
          "Because React forbids addition inside transitions",
          "So concurrent stars from other users are reflected accurately when reconciling",
          "To keep the button disabled permanently",
        ],
        correct: 1,
        explanation:
          "If other clients changed the record while your request was in flight, the server returns the authoritative total (such as 9 rather than 5).",
      },
      {
        question:
          "What happens to view when the transition finishes after save() throws an error?",
        options: [
          "It stays at the incremented value forever",
          "It throws an unhandled crash bypassing try/catch",
          "React discards the optimistic overlay and reverts view back to the confirmed count",
        ],
        correct: 2,
        explanation:
          "Because count was never updated, ending the transition drops the optimistic overlay and automatically restores the confirmed value.",
      },
    ],
    xrayNote:
      "In the React X-Ray optimistic view, watch the confirmed count stay steady at 4 while the overlay briefly displays 5, then snaps back cleanly when the transition rejects.",
    nextPreview:
      "Next on Day 48, you will coordinate async data directly during render with React 19's use() API and scoped Suspense boundaries.",
  },
  {
    day: 48,
    title: "Suspense Boundaries and React 19 use()",
    kind: 'Concept',
    xray: 'loop',
    minutes: 25,
    topics: ["Suspense", "use() API", "Promise Identity", "Error Boundaries"],
    overview:
      "Display loading feedback right where data is missing instead of blanking an entire screen. You will read a stable promise during render with React 19's use() API, wrap only the slow panel in Suspense so sibling controls stay interactive, and pair Suspense with an Error Boundary.",
    objectives: [
      "Read a promise during render using React 19's use(resource) API",
      "Keep promise identity stable outside the suspending component",
      "Scope <Suspense fallback={...}> tightly so headings and filters remain interactive",
      "Pair Suspense with an Error Boundary to handle rejected promises",
    ],
    prerequisites:
      "Promises, async event loop basics, and React component composition.",
    sections: [
      {
        heading: "Declarative loading with Suspense and use()",
        body: [
          "A slow revenue query should not blank out your page title, sidebar, or filter buttons. With traditional fetch-in-useEffect patterns, every component ends up managing its own loading flag, and coordinating them quickly gets messy.",
          "React 19 lets you read a promise directly during render with use(resource). Unlike classic hooks such as useState or useEffect, use() can even be called inside conditionals and loops (and also reads Context).",
          "Wrap the suspending component in <Suspense fallback={...}>. When use() hits a pending promise, React pauses rendering that subtree, commits the fallback of the nearest Suspense boundary, and waits for the promise to settle.",
        ],
        code: {
          label: "Scoped Suspense around Revenue",
          language: 'jsx',
          source: `import { Suspense, use, useState } from 'react'

const report = new Promise(resolve => {
  setTimeout(() => resolve(425), 900)
})

function Revenue({ resource }) {
  return <output>{use(resource)}</output>
}

export default function App({ resource = report }) {
  const [monthly, setMonthly] = useState(false)
  return (
    <>
      <h1>Revenue</h1>
      <button onClick={() => setMonthly(!monthly)}>
        {monthly ? 'Month' : 'Week'}
      </button>
      <Suspense fallback={<p role="status">Loading revenue</p>}>
        <Revenue resource={resource} />
      </Suspense>
    </>
  )
}`,
          explanation:
            "Revenue suspends on use(resource), so only the Suspense boundary shows 'Loading revenue'. The heading and Week/Month toggle render immediately and respond to clicks.",
          output: "Initially displays Revenue, Week, and 'Loading revenue'. After 900 ms, only the status line swaps to 425 while preserving any filter toggle the user clicked.",
        },
      },
      {
        heading: "Under the hood: event loop and stable promise identity",
        body: [
          "Pausing a suspending component never blocks the JavaScript main thread or event loop. While the promise waits for network I/O or a timer, browsers still handle clicks, state updates, and painting for every sibling outside the Suspense boundary.",
          "When the promise resolves, its completion queues a microtask. React retries rendering Revenue with the fulfilled value and replaces the fallback smoothly without unmounting sibling controls or resetting local filter state.",
          "That retry rule creates one critical requirement: never create the promise inside the suspending component itself. Calling fetchRevenue() directly inside Revenue produces a brand-new pending promise on every retry, trapping React in an endless wait.",
        ],
        points: [
          "Create or cache promises above the suspending component (parent loader, prop, module scope, or cache).",
          "Place Suspense boundaries around independent UI regions—not blindly around the whole app.",
          "Include accessible status semantics like role=\"status\" on loading fallbacks.",
        ],
      },
      {
        heading: "Handling rejections with an Error Boundary",
        body: [
          "Suspense handles only pending promises. If a promise passed to use() rejects, the error bubbles upward to the nearest Error Boundary so your app does not crash silently to a white screen.",
          "Error Boundaries are still written as React class components implementing getDerivedStateFromError. Placing one right around your Suspense boundary isolates failures to that single widget while leaving the rest of the dashboard usable.",
        ],
        code: {
          label: "Minimal Error Boundary wrapping Suspense",
          language: 'jsx',
          source: `import { Component, Suspense } from 'react'

class PanelErrorBoundary extends Component {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    if (this.state.hasError) return <p role="alert">Could not load revenue</p>
    return this.props.children
  }
}

export function RevenuePanel({ resource }) {
  return (
    <PanelErrorBoundary>
      <Suspense fallback={<p role="status">Loading revenue</p>}>
        <Revenue resource={resource} />
      </Suspense>
    </PanelErrorBoundary>
  )
}`,
          explanation:
            "If resource rejects, getDerivedStateFromError flips hasError to true and swaps only that panel for an alert fallback.",
        },
      },
    ],
    workedExample: {
      title: "Scope a Suspense boundary around a slow revenue summary",
      scenario:
        "Analysts need the heading and Week/Month filter button immediately while a slow revenue promise resolves. Currently Revenue ignores resource and prints 0.",
      steps: [
        {
          label: "Read the promise inside Revenue with use()",
          detail:
            "Keep the promise creation outside Revenue and replace the hardcoded 0 with {use(resource)}.",
          code: `function Revenue({ resource }) {
  return <output>{use(resource)}</output>
}`,
          language: 'jsx',
        },
        {
          label: "Wrap only Revenue in Suspense",
          detail:
            "Place <Suspense fallback={<p role=\"status\">Loading revenue</p>}> right around <Revenue /> so the heading and button sit outside the boundary.",
        },
        {
          label: "Verify interactivity while pending",
          detail:
            "Hold the promise open, verify 'Loading revenue' displays alongside h1, toggle Week to Month, then resolve with 713 and verify 'Month' stays selected as output replaces the status.",
        },
      ],
      solution: {
        label: "Interactive header with scoped Suspense",
        language: 'jsx',
        source: `import { Suspense, use, useState } from 'react'

const report = new Promise(r => setTimeout(() => r(425), 900))

function Revenue({ resource }) {
  return <output>{use(resource)}</output>
}

export default function App({ resource = report }) {
  const [monthly, setMonthly] = useState(false)
  return (
    <>
      <h1>Revenue</h1>
      <button onClick={() => setMonthly(!monthly)}>
        {monthly ? 'Month' : 'Week'}
      </button>
      <Suspense fallback={<p role="status">Loading revenue</p>}>
        <Revenue resource={resource} />
      </Suspense>
    </>
  )
}`,
      },
      result:
        "The heading and filter render immediately and stay interactive while waiting. Resolving the promise replaces only the status message with the revenue number and preserves the filter state.",
    },
    mistakes: [
      {
        title: "Creating a new promise inside the suspending component",
        why: "Every time React retries the component, it allocates a fresh unsettled promise and restarts the loading wait forever.",
        language: 'jsx',
        wrong: `function Revenue() {
  const data = use(fetch('/api/revenue').then(r => r.json()))
  return <output>{data.total}</output>
}`,
        right: `function Revenue({ resource }) {
  const data = use(resource)
  return <output>{data.total}</output>
}`,
        fix: "Create or memoize the promise outside the component that calls use().",
      },
      {
        title: "Wrapping the whole page in one Suspense boundary",
        why: "One slow metric blanks navigation, headings, and working filters until the slowest request finishes.",
        language: 'jsx',
        wrong: `<Suspense fallback={<p>Loading app...</p>}>
  <h1>Revenue</h1>
  <Filter />
  <Revenue resource={resource} />
</Suspense>`,
        right: `<>
  <h1>Revenue</h1>
  <Filter />
  <Suspense fallback={<p role="status">Loading revenue</p>}>
    <Revenue resource={resource} />
  </Suspense>
</>`,
        fix: "Place Suspense tightly around the data-dependent widget, leaving shell controls outside.",
      },
      {
        title: "Expecting Suspense to catch rejected promises",
        why: "Suspense only renders fallbacks for pending promises; rejections propagate upward and crash unguarded trees.",
        language: 'jsx',
        wrong: `<Suspense fallback={<p>Loading...</p>}>
  <Revenue resource={failingPromise} />
</Suspense>`,
        right: `<PanelErrorBoundary>
  <Suspense fallback={<p>Loading...</p>}>
    <Revenue resource={failingPromise} />
  </Suspense>
</PanelErrorBoundary>`,
        fix: "Pair Suspense with an Error Boundary to present a recoverable error message.",
      },
    ],
    recap: [
      "React 19's use(resource) reads a promise directly during render and can run conditionally.",
      "The nearest ancestor Suspense boundary displays its fallback while the promise is pending.",
      "Siblings outside the boundary stay mounted and interactive via the event loop.",
      "Always keep the promise identity stable outside the suspending component.",
      "Pair Suspense boundaries with Error Boundaries to handle rejected promises gracefully.",
    ],
    tasks: [
      {
        title: "Add a second independent panel",
        prompt:
          "Add an Orders component receiving a slower promise wrapped in its own Suspense boundary alongside Revenue.",
        steps: [
          "Create revenuePromise (300 ms) and ordersPromise (1200 ms) outside App.",
          "Wrap Revenue and Orders in separate Suspense boundaries with role=\"status\" fallbacks.",
          "Confirm Revenue replaces its status well before Orders finishes.",
        ],
        expected:
          "Fast panels reveal their data immediately without waiting for slower sibling panels.",
        reference: {
          label: "Independent boundaries",
          language: 'jsx',
          source: `import { Suspense, use } from 'react'

function Metric({ label, resource }) {
  return <p>{label}: <output>{use(resource)}</output></p>
}

export default function Dashboard({ revenueRes, ordersRes }) {
  return (
    <section>
      <Suspense fallback={<p role="status">Loading revenue</p>}>
        <Metric label="Revenue" resource={revenueRes} />
      </Suspense>
      <Suspense fallback={<p role="status">Loading orders</p>}>
        <Metric label="Orders" resource={ordersRes} />
      </Suspense>
    </section>
  )
}`,
          note: "Each widget manages its own boundary so one slow query never holds back another.",
        },
      },
      {
        title: "Verify Error Boundary isolation",
        prompt:
          "Pass Promise.reject(new Error('down')) into RevenuePanel while keeping the Week/Month filter beside it.",
        steps: [
          "Wrap only the Revenue Suspense boundary in PanelErrorBoundary.",
          "Render the rejected promise.",
          "Confirm 'Could not load revenue' renders and the filter button still toggles.",
        ],
        expected:
          "Only the failed panel shows an error alert; the surrounding controls keep working.",
      },
    ],
    questions: [
      {
        question:
          "A component calls use(pendingPromise). Which Suspense boundary renders its fallback?",
        options: [
          "Every Suspense boundary in the tree",
          "The nearest Suspense boundary above that component",
          "Only a Suspense boundary wrapped around App root",
        ],
        correct: 1,
        explanation:
          "React stops at the closest ancestor Suspense boundary, allowing sibling controls outside it to keep rendering and responding.",
      },
      {
        question:
          "Why must you avoid creating a fetch promise directly inside the component that calls use()?",
        options: [
          "fetch() cannot run inside functions",
          "Every retry recreates a new unsettled promise, restarting the wait indefinitely",
          "Suspense strips headers from inline fetch calls",
        ],
        correct: 1,
        explanation:
          "Suspense retries rendering when a resource settles; allocating a fresh promise during render forces it to suspend again forever.",
      },
      {
        question:
          "What catches a rejected promise passed into use(resource)?",
        options: [
          "The fallback prop of Suspense",
          "The nearest ancestor Error Boundary",
          "useState automatically stores the error",
        ],
        correct: 1,
        explanation:
          "Suspense only handles loading states. Rejected promises throw into the nearest Error Boundary.",
      },
    ],
    xrayNote:
      "In the event loop X-Ray view, step past an await and notice how unrelated callbacks continue executing while the paused work waits for its promise microtask.",
    nextPreview:
      "Next on Day 49, you will speed up expensive derived calculations safely with useMemo, Object.is dependency checks, and profiling discipline.",
  },
  {
    day: 49,
    title: "Performance and Memoization with useMemo",
    kind: 'Concept',
    xray: 'react',
    minutes: 22,
    topics: ["useMemo", "React.memo", "Object.is", "Profiling"],
    overview:
      "Keep dashboards snappy without introducing stale data bugs. You will learn when useMemo helps, how it differs from React.memo, why Object.is causes inline arrays and objects to miss the cache, and why every input—including callback props—must appear in the dependency array.",
    objectives: [
      "Distinguish useMemo from React.memo and useCallback",
      "Explain how Object.is checks dependency arrays and why inline references miss",
      "Include every reactive input—such as transform—to avoid stale results",
      "Measure bottlenecks before memoizing and keep calculations pure",
    ],
    prerequisites:
      "React rendering basics, props vs state, and Day 43 reference-equality fundamentals.",
    sections: [
      {
        heading: "What memoization protects—and what it does not",
        body: [
          "When you toggle a help panel inside a chart component, React re-runs the component function from top to bottom. Usually that is blazing fast—until a component transforms or sorts thousands of data points on every unrelated toggle.",
          "useMemo(() => compute(), deps) caches the return value of a pure calculation between renders while every dependency stays unchanged. It skips recalculating the value; it does not stop the component itself from rendering.",
          "Developers often confuse three related tools. Keep their jobs separate before adding any cache.",
        ],
        table: {
          columns: ["API", "What it caches", "Skips"],
          rows: [
            ["useMemo", "Calculated return value", "Re-running expensive computation"],
            ["useCallback", "Function identity", "Allocating a new callback reference"],
            ["React.memo", "Rendered component output", "Re-rendering child with unchanged props"],
          ],
        },
      },
      {
        heading: "How Object.is dependency comparison works",
        body: [
          "On each render, React loops through the dependency array and compares each entry against the previous render's entry using Object.is. Primitives like numbers and strings match when equal (2 and 2 match). Arrays, objects, and functions match only when they point to the exact same object in memory.",
          "If a dependency is an inline array literal like [21, 9, 15] or an inline config object like { scale: 2 }, it gets a brand-new identity every render. Object.is returns false every time, giving a 0% cache hit rate while paying extra comparison overhead.",
          "Leaving a real dependency out—like forgetting multiplier or transform—is even worse: the dashboard stays fast by returning stale, wrong numbers when a caller replaces the input.",
        ],
        code: {
          label: "Memoizing transform(rows, multiplier)",
          language: 'jsx',
          source: `import { useMemo, useState } from 'react'

const data = [21, 9, 15]
function scale(rows, k) {
  console.log('Calculate points')
  return rows.map(n => n * k)
}

export default function App({ rows = data, multiplier = 2, transform = scale }) {
  const [help, setHelp] = useState(false)
  const points = useMemo(
    () => transform(rows, multiplier),
    [rows, multiplier, transform]
  )

  return (
    <section>
      <button onClick={() => setHelp(!help)}>Chart help</button>
      {help && <p>Values in thousands</p>}
      <output>{points.join(' · ')}</output>
    </section>
  )
}`,
          explanation:
            "Toggling help re-renders App without changing rows, multiplier, or transform, so useMemo returns the cached points array and transform does not run again.",
          output: "Help toggles keep transform calls at 1; passing a new rows array, multiplier, or transform recomputes immediately.",
        },
      },
      {
        heading: "Measure first and keep memo callbacks pure",
        body: [
          "Memoization is not free: React stores previous results and dependency arrays in memory and compares them on every render. Wrapping trivial expressions like a + b makes code harder to read without meaningful speedups.",
          "Measure first using React DevTools Profiler or a simple call counter around your selector. Add useMemo only when an unrelated state toggle noticeably re-runs costly work.",
          "Finally, never put side effects (like network requests or pushing into an external array) inside useMemo. React reserves the right to discard cached values to free memory, so your app must stay correct even if the callback runs unexpectedly.",
        ],
        points: [
          "First check if moving state down into a smaller child component eliminates the problem without memoization.",
          "List every reactive variable read inside useMemo, including injected functions like transform.",
          "Keep the memoized calculation pure and non-mutating.",
        ],
      },
    ],
    workedExample: {
      title: "Cache chart points across unrelated help toggles",
      scenario:
        "Opening and closing Chart help recalculates every point through transform(rows, multiplier). A replacement dataset, multiplier, or transform function must still produce fresh results immediately.",
      steps: [
        {
          label: "Identify which state affects the result",
          detail:
            "help controls only the explanatory paragraph. rows, multiplier, and transform all determine the computed points.",
        },
        {
          label: "Wrap the selector with complete dependencies",
          detail:
            "Pass [rows, multiplier, transform] so every genuine input change invalidates the cache.",
          code: `const points = useMemo(
  () => transform(rows, multiplier),
  [rows, multiplier, transform]
)`,
          language: 'jsx',
        },
        {
          label: "Verify cache hits and invalidation",
          detail:
            "Count calls to transform while toggling help twice (count stays 1). Then change multiplier from 3 to 4 (8 · 16) and swap transform to r => r.map(x => x + 1) to confirm fresh outputs.",
        },
      ],
      solution: {
        label: "Memoized chart points viewer",
        language: 'jsx',
        source: `import { useMemo, useState } from 'react'

const data = [21, 9, 15]
function scale(rows, k) {
  console.log('Calculate points')
  return rows.map(n => n * k)
}

export default function App({ rows = data, multiplier = 2, transform = scale }) {
  const [help, setHelp] = useState(false)
  const points = useMemo(
    () => transform(rows, multiplier),
    [rows, multiplier, transform]
  )

  return (
    <section>
      <button onClick={() => setHelp(!help)}>Chart help</button>
      {help && <p>Values in thousands</p>}
      <output>{points.join(' · ')}</output>
    </section>
  )
}`,
      },
      result:
        "Opening and closing help never recalculates points, while changing rows, multiplier, or transform always returns accurate updated output.",
    },
    mistakes: [
      {
        title: "Omitting a dependency like transform",
        why: "If a parent swaps transform for a new formula, the stale dependency array keeps returning results from the old function.",
        language: 'js',
        wrong: `const points = useMemo(() => transform(rows, multiplier), [rows, multiplier])`,
        right: `const points = useMemo(() => transform(rows, multiplier), [rows, multiplier, transform])`,
        fix: "Include every reactive value and function referenced inside the useMemo callback.",
      },
      {
        title: "Passing an inline array or object dependency",
        why: "Rebuilding an object or array each render creates a new reference, causing Object.is to miss the cache every single time.",
        language: 'js',
        wrong: `const config = { multiplier }
const points = useMemo(() => transform(rows, config.multiplier), [rows, config])`,
        right: `const points = useMemo(() => transform(rows, multiplier), [rows, multiplier, transform])`,
        fix: "Depend on stable primitives or memoized references rather than freshly allocated literals.",
      },
      {
        title: "Memoizing trivial work without measuring",
        why: "Allocating closures and tracking dependency arrays costs more than simple arithmetic and clutters component code.",
        language: 'js',
        wrong: `const label = useMemo(() => 'Total: ' + count, [count])`,
        right: `const label = 'Total: ' + count`,
        fix: "Reserve useMemo for genuinely expensive calculations confirmed through profiling or counters.",
      },
    ],
    recap: [
      "useMemo caches a pure calculated value; React.memo skips re-rendering a child component.",
      "Dependencies are compared element by element using Object.is.",
      "Inline arrays and objects allocate new identities every render and defeat the cache.",
      "Always include every dependency—including functions like transform—to prevent stale output.",
      "Profile before optimizing, and keep memo callbacks free of side effects.",
    ],
    tasks: [
      {
        title: "Memoize a filtered list alongside a theme toggle",
        prompt:
          "Filter an items array by a case-insensitive query using useMemo while keeping a dark-mode toggle from re-running the filter.",
        steps: [
          "Track query and darkMode with separate useState calls.",
          "Count invocations inside the filter callback.",
          "Wrap filtering in useMemo with [items, query] and verify darkMode toggles do not increment the counter.",
        ],
        expected:
          "Typing in the search box updates matches and increments the counter; toggling darkMode leaves the counter unchanged.",
        reference: {
          label: "FilteredList.jsx",
          language: 'jsx',
          source: `import { useMemo, useState } from 'react'

export default function FilteredList({ items }) {
  const [query, setQuery] = useState('')
  const [dark, setDark] = useState(false)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter(item => item.toLowerCase().includes(q))
  }, [items, query])

  return (
    <section className={dark ? 'dark' : ''}>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <button onClick={() => setDark(!dark)}>Theme</button>
      <ul>{matches.map(m => <li key={m}>{m}</li>)}</ul>
    </section>
  )
}`,
          note: "Because dark is excluded from [items, query], toggling theme never re-filters items.",
        },
      },
      {
        title: "Fix a cache-missing inline config object",
        prompt:
          "Refactor a component that builds const opts = { min, max } on every render and passes [rows, opts] to useMemo.",
        steps: [
          "Count how often the calculation runs when an unrelated counter increments.",
          "Replace opts in the dependency array with the primitive values min and max.",
          "Confirm the counter stops incrementing on unrelated renders.",
        ],
        expected:
          "Unrelated renders hit the cache 100% of the time while min/max changes still recompute.",
      },
    ],
    questions: [
      {
        question:
          "A dependency array contains an array rebuilt on every render. How often does useMemo reuse its cached value?",
        options: [
          "Always, because React deep-compares array elements",
          "Never—Object.is sees a new array reference and misses the cache every render",
          "Half the time based on garbage collection",
        ],
        correct: 1,
        explanation:
          "useMemo compares dependencies using Object.is, not deep equality. A newly allocated array always has a different identity.",
      },
      {
        question:
          "What is the difference between useMemo and React.memo?",
        options: [
          "useMemo caches a calculated value inside a component; React.memo skips re-rendering a child component whose props are unchanged",
          "React.memo only works in class components",
          "They are aliases for the exact same hook",
        ],
        correct: 0,
        explanation:
          "They protect different work: useMemo memoizes derived values, whereas React.memo memoizes a component's rendered result based on props.",
      },
      {
        question:
          "What happens if you omit transform from useMemo(() => transform(rows, multiplier), [rows, multiplier])?",
        options: [
          "React automatically adds transform at runtime",
          "Swapping the transform prop returns stale results calculated by the previous function",
          "The component throws a SyntaxError",
        ],
        correct: 1,
        explanation:
          "Without transform in the dependency list, React never invalidates the cache when a caller supplies a new transform function.",
      },
    ],
    xrayNote:
      "In the React X-Ray view, enable memoization and trigger parent renders—watch how unchanged dependencies let React reuse cached work instead of re-running heavy selectors.",
    nextPreview:
      "Next on Day 50, you will defend React apps against unsafe outbound URLs using strict origin parsing and allowlists.",
  },
  {
    day: 50,
    title: "Safe Links and URL Origin Validation in React",
    kind: 'Concept',
    xray: 'dom',
    minutes: 20,
    topics: ["XSS Prevention", "URL Origin", "Allowlisting", "noopener noreferrer"],
    overview:
      "JSX escapes text content automatically, but it does not protect link destinations. You will learn how attackers abuse href attributes, why prefix checks fail, and how to enforce strict https origin allowlists with new URL(), safe new-tab attributes, and a non-link fallback.",
    objectives: [
      "Explain why JSX auto-escaping does not prevent dangerous href values like javascript:",
      "Parse candidate URLs with new URL() inside try/catch",
      "Enforce exact origin, https protocol, and empty username/password checks",
      "Pair target=\"_blank\" with rel=\"noopener noreferrer\" and render a safe fallback on rejection",
    ],
    prerequisites:
      "Day 44 (new URL anatomy) and basic HTML anchor tags.",
    sections: [
      {
        heading: "Why JSX escaping does not guard href",
        body: [
          "When you write <p>{userInput}</p>, React escapes angle brackets so '<script>' appears harmlessly as plain text. Many beginners assume that safety automatically covers attributes like <a href={userUrl}>.",
          "It does not. The browser interprets an href attribute as a URL or executable scheme. If an untrusted reading-list entry passes 'javascript:alert(1)', JSX happily prints it into href, and clicking the link executes script code.",
          "Even without javascript:, accepting arbitrary origins lets attackers redirect teammates to lookalike phishing sites, downgrade links to unencrypted http://, or smuggle credentials inside the URL.",
        ],
        table: {
          columns: ["Candidate href", "Why unsafe or invalid", "Result"],
          rows: [
            ["javascript:alert(1)", "Executable pseudo-protocol", "Unavailable"],
            ["http://docs.example.org/a", "Insecure http scheme", "Unavailable"],
            ["https://docs.example.org.evil.com", "Prefix spoofing on different host", "Unavailable"],
            ["https://docs.example.org:8000/", "Unexpected port changes origin", "Unavailable"],
            ["https://user@docs.example.org/", "Embedded credentials risk", "Unavailable"],
            ["/intro", "Relative path lacks origin", "Unavailable"],
          ],
        },
      },
      {
        heading: "Exact origin allowlisting with new URL()",
        body: [
          "Never validate URLs with string tricks like href.startsWith('https://docs.example.org'). An attacker domain such as https://docs.example.org.evil.com passes startsWith while pointing to an entirely different server.",
          "Instead, wrap new URL(href) in try/catch. Without a base URL, relative paths like '/intro' and malformed strings throw cleanly into catch. On success, the browser parser exposes normalized origin (scheme + host + port), protocol, username, and password.",
          "Check all four conditions together: exact url.origin match, url.protocol === 'https:', !url.username, and !url.password. Pass the normalized url.href—never the raw untrusted input—into the anchor.",
        ],
        code: {
          label: "Strict outbound URL guard",
          language: 'jsx',
          source: `export default function App({ href = 'https://docs.example.org/intro' }) {
  try {
    const url = new URL(href)
    if (
      url.origin === 'https://docs.example.org' &&
      url.protocol === 'https:' &&
      !url.username &&
      !url.password
    ) {
      return (
        <a
          href={url.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read guide
        </a>
      )
    }
  } catch {
    // Malformed or relative URLs fall back safely below.
  }
  return <span>Unavailable</span>
}`,
          explanation:
            "new URL rejects malformed text and relative paths. Only exact HTTPS matches on docs.example.org with no embedded credentials render an anchor; everything else renders a plain span.",
          output: "'https://docs.example.org/topic?q=css' keeps its query in a safe new tab; every invalid candidate renders plain 'Unavailable' with no <a> tag.",
        },
      },
      {
        heading: "Safe tabs, fallbacks, and defense placement",
        body: [
          "When opening an external page with target=\"_blank\", always include rel=\"noopener noreferrer\". That prevents the opened page from touching window.opener (reverse tabnabbing) and avoids leaking the current page URL in Referer headers.",
          "Return a plain <span>Unavailable</span> for rejected entries instead of rendering a styled-but-broken <a href=\"#\">. Visually honest fallbacks leave zero clickable target behind.",
          "Finally, validate destinations right where you choose and render the link—not in a parent click handler. Event handlers calling stopPropagation(), keyboard actions, middle-clicks, and copying the link address all bypass delegated click validation.",
        ],
        points: [
          "Always allowlist trusted origins rather than trying to blocklist bad schemes.",
          "Remember that port numbers are part of url.origin (https://docs.example.org:8000 does not match default port 443).",
          "A trusted origin still needs its own protections against open redirects and access control bugs.",
        ],
      },
    ],
    workedExample: {
      title: "Guard a reading-list resource link",
      scenario:
        "A component renders every supplied href prop directly into <a href={href} target=\"_blank\">Read guide</a>. Only absolute HTTPS links to https://docs.example.org with no username or password should be clickable.",
      steps: [
        {
          label: "Parse href safely inside try/catch",
          detail:
            "Call new URL(href) with no base argument so malformed text and relative paths like '/intro' throw into catch.",
        },
        {
          label: "Check exact origin, protocol, and empty credentials",
          detail:
            "Verify url.origin === 'https://docs.example.org', url.protocol === 'https:', !url.username, and !url.password.",
          code: `if (
  url.origin === 'https://docs.example.org' &&
  url.protocol === 'https:' &&
  !url.username &&
  !url.password
)`,
          language: 'js',
        },
        {
          label: "Render normalized href with safe tab attributes or fallback",
          detail:
            "Output href={url.href} with rel=\"noopener noreferrer\" on success, and return <span>Unavailable</span> on any rejection.",
        },
      ],
      solution: {
        label: "Guarded outbound resource link",
        language: 'jsx',
        source: `export default function App({ href = 'https://docs.example.org/intro' }) {
  try {
    const url = new URL(href)
    if (
      url.origin === 'https://docs.example.org' &&
      url.protocol === 'https:' &&
      !url.username &&
      !url.password
    ) {
      return (
        <a
          href={url.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          Read guide
        </a>
      )
    }
  } catch {
    // A malformed address is displayed as unavailable.
  }
  return <span>Unavailable</span>
}`,
      },
      result:
        "Trusted links preserve path and query with noopener noreferrer. Wrong schemes, origins, ports, embedded credentials, relative paths, and malformed text render plain 'Unavailable' with zero anchor element.",
    },
    mistakes: [
      {
        title: "Using startsWith instead of URL parsing",
        why: "Attackers register domains like docs.example.org.attacker.test or append :8000, both starting with the trusted prefix.",
        language: 'js',
        wrong: `if (href.startsWith('https://docs.example.org')) {
  return <a href={href}>Read guide</a>
}`,
        right: `const url = new URL(href)
if (url.origin === 'https://docs.example.org' && url.protocol === 'https:') {
  return <a href={url.href} target="_blank" rel="noopener noreferrer">Read guide</a>
}`,
        fix: "Parse with new URL() and compare url.origin strictly.",
      },
      {
        title: "Skipping username and password checks",
        why: "URLs like https://user:pass@docs.example.org/ match url.origin yet embed credentials that can phish or confuse readers.",
        language: 'js',
        wrong: `if (url.origin === 'https://docs.example.org') {`,
        right: `if (
  url.origin === 'https://docs.example.org' &&
  url.protocol === 'https:' &&
  !url.username &&
  !url.password
) {`,
        fix: "Reject any parsed URL where url.username or url.password is non-empty.",
      },
      {
        title: "Omitting rel=\"noopener noreferrer\" on target=\"_blank\"",
        why: "Leaving out noreferrer leaks the source URL via Referer, and noopener guards against reverse tabnabbing across older browsers.",
        language: 'jsx',
        wrong: `<a href={url.href} target="_blank">Read guide</a>`,
        right: `<a href={url.href} target="_blank" rel="noopener noreferrer">Read guide</a>`,
        fix: "Include rel=\"noopener noreferrer\" explicitly on external target=\"_blank\" links.",
      },
    ],
    recap: [
      "JSX escapes text nodes but does not stop dangerous href schemes like javascript:.",
      "Always parse untrusted links with new URL(href) inside try/catch—never startsWith().",
      "Allowlist exact url.origin, url.protocol === 'https:', and empty username/password.",
      "Pass normalized url.href with target=\"_blank\" rel=\"noopener noreferrer\".",
      "Render a plain non-link fallback like <span>Unavailable</span> for every rejected input.",
    ],
    tasks: [
      {
        title: "Create a reusable allowlist helper",
        prompt:
          "Extract a pure safeUrl(candidate, allowedOrigins) helper that accepts a Set of allowed HTTPS origins and returns url.href or null.",
        steps: [
          "Wrap new URL(candidate) inside try/catch.",
          "Check url.protocol === 'https:', allowedOrigins.has(url.origin), !url.username, and !url.password.",
          "Use the helper to render either a safe anchor or <span>Unavailable</span> across a list of mixed links.",
        ],
        expected:
          "Only exact HTTPS matches in allowedOrigins without credentials render clickable links.",
        reference: {
          label: "safeUrl.js",
          language: 'js',
          source: `const ALLOWED = new Set(['https://docs.example.org', 'https://api.example.org'])

export function safeUrl(candidate, allowedOrigins = ALLOWED) {
  try {
    const url = new URL(candidate)
    if (
      url.protocol === 'https:' &&
      allowedOrigins.has(url.origin) &&
      !url.username &&
      !url.password
    ) {
      return url.href
    }
  } catch {
    return null
  }
  return null
}`,
          note: "Returning null lets every caller choose the right fallback UI cleanly.",
        },
      },
      {
        title: "Audit a test matrix of attacks",
        prompt:
          "Run safeUrl against javascript:alert(1), http://docs.example.org, https://docs.example.org.evil.com, https://docs.example.org:8000, https://user@docs.example.org/, /intro, and 'not a url'.",
        steps: [
          "Put all seven strings in an array and map safeUrl over them.",
          "Verify every single entry returns null.",
          "Add 'https://docs.example.org/topic?q=css' and confirm it returns unchanged.",
        ],
        expected:
          "All 7 invalid inputs return null; the valid HTTPS URL preserves its path and query.",
      },
    ],
    questions: [
      {
        question:
          "Why does href.startsWith('https://docs.example.org') fail as a security check?",
        options: [
          "startsWith is case-sensitive and blocks valid URLs",
          "Attacker domains like https://docs.example.org.evil.com and port overrides like :8000 still match the prefix",
          "Browsers reject startsWith inside JSX",
        ],
        correct: 1,
        explanation:
          "An origin includes scheme, host, and port together. Prefix checks let lookalike hostnames and non-default ports slip past.",
      },
      {
        question:
          "Does JSX automatic escaping block href=\"javascript:alert(1)\"?",
        options: [
          "Yes, React converts it into plain text automatically",
          "No, JSX escapes HTML tags in text nodes, while the browser still interprets href as a URL scheme",
          "Only when StrictMode is enabled",
        ],
        correct: 1,
        explanation:
          "Text escaping prevents raw HTML injection, but executable URL schemes must be rejected explicitly via allowlist parsing.",
      },
      {
        question:
          "Why is a delegated click listener on a parent element an unreliable place to validate links?",
        options: [
          "stopPropagation(), middle-clicking, copying the link, or keyboard activation can bypass the parent handler",
          "Parent elements cannot read event.target.href",
          "Delegation only works for button elements",
        ],
        correct: 0,
        explanation:
          "Link policies belong at the point that renders the element so rejected destinations never exist as clickable anchors in the DOM.",
      },
    ],
    xrayNote:
      "In the DOM X-Ray view, enable stopPropagation on a target element to see which ancestor listeners never fire—proof that URL validation belongs on the element itself.",
    nextPreview:
      "Next on Day 51, you will finish Phase 3 with an integration lab repairing a buggy analytics dashboard end to end.",
  },
  {
    day: 51,
    title: "Integrating Phase 3: Reliable Analytics Dashboard",
    kind: 'Integration',
    xray: 'react',
    minutes: 30,
    topics: ["Immutable Sort", "useMemo", "Effect Cleanup", "Stable Keys"],
    overview:
      "Bring Phase 3 together by diagnosing and repairing a broken analytics dashboard. You will eliminate prop mutation, cache rankings cleanly with useMemo, manage one properly cleaned-up feed subscription in useEffect, preserve input drafts across reorders with stable keys, and stack the toolbar responsively below md.",
    objectives: [
      "Clone input rows before sorting so caller arrays are never mutated",
      "Give ranking, subscriptions, draft state, and layout each their own clean lifetime",
      "Return the cleanup function from useEffect with an accurate dependency array",
      "Use stable row.id keys and responsive flex-col md:flex-row toolbar classes",
    ],
    prerequisites:
      "Days 43–50 plus React keys, useEffect cleanup, and Tailwind responsive prefixes.",
    sections: [
      {
        heading: "Mapping each concern to its own lifetime",
        body: [
          "When several bugs appear in one component, guessing fixes wastes time. Separate every concern by asking: 'What should invalidate this?' and 'Who owns this state?'",
          "In the broken revenue dashboard, clicking Appearance (a pure visual tint toggle) reranks every row AND opens a brand-new feed connection without closing the old one. Meanwhile, reversing the sort mutates the caller's rows array and swaps analysts' typed notes onto the wrong accounts.",
          "Notice that Appearance belongs on zero data paths. Giving each concern its proper boundary fixes all five symptoms cleanly.",
        ],
        table: {
          columns: ["Concern", "Correct owner / trigger", "Bug when wrong"],
          rows: [
            ["Sorted view", "useMemo with [rank, rows, direction] on [...rows]", "Mutates props and reranks on theme toggle"],
            ["Live feed", "useEffect(() => subscribe(), [subscribe])", "Reconnects every render and leaks on unmount"],
            ["Row draft note", "key={row.id}", "Index key={i} swaps notes across reorders"],
            ["Appearance tint", "className only", "Invalidates nothing in data or feed"],
            ["Toolbar layout", "flex flex-col md:flex-row gap-3", "Overflows horizontally on narrow phones"],
          ],
        },
      },
      {
        heading: "Non-mutating sort and the useEffect implicit-return trap",
        body: [
          "JavaScript's Array.prototype.sort() mutates the array in place! Calling rank(rows, direction) directly reorders the caller's data array, silently breaking other components sharing that reference. Cloning with [...rows] before sorting leaves caller data untouched (modern ES2023 runtimes also offer rows.toSorted(), while [...rows] works universally).",
          "Look closely at the subscription effect: useEffect(() => { subscribe() }) has two bugs. First, omitting the dependency array runs subscribe() after every single render—including theme toggles. Second, curly braces without a return keyword discard the unsubscribe function, returning undefined instead!",
          "Writing useEffect(() => subscribe(), [subscribe]) fixes both at once: the arrow expression implicitly returns the cleanup function returned by subscribe(), and React re-runs the effect only if subscribe itself changes.",
        ],
        code: {
          label: "Repaired data and effect hooks",
          language: 'jsx',
          source: `const view = useMemo(
  () => rank([...rows], direction),
  [rank, rows, direction]
)

useEffect(() => subscribe(), [subscribe])`,
          explanation:
            "Cloning rows protects caller data from in-place sorting. useMemo recomputes only when rank, rows, or direction changes. Returning subscribe() directly hands React the disconnect cleanup.",
        },
      },
      {
        heading: "Stable keys and responsive toolbar layout",
        body: [
          "Uncontrolled inputs like <input aria-label={...} /> store their typed text inside the actual DOM node. When React renders rows with key={i}, index 0 always reuses the first DOM node—even after reversing moves a different account into slot 0! The typed note stays stuck in row 0 under the wrong account name.",
          "Changing key={i} to key={row.id} tells React to move each DOM node (along with its draft input value) wherever that account goes. Wrapping rows in React.memo would never solve this bug because keys control identity, while memo only decides whether to skip re-rendering.",
          "Finally, swap the header classes from flex gap-3 to flex flex-col md:flex-row gap-3 so toolbar buttons stack cleanly on narrow phones (375 px) and sit side by side on md+ desktop screens.",
        ],
        points: [
          "Test mutation safety by confirming the caller's original rows IDs stay in their original order.",
          "Test subscription cleanup by toggling Appearance twice (count stays 1), then unmounting (count drops to 0).",
          "Verify draft notes stay glued to their account ID after clicking Reverse.",
        ],
      },
    ],
    workedExample: {
      title: "Repair all five defects in the analytics dashboard",
      scenario:
        "The starter dashboard sorts rows in place, reranks on Appearance clicks, omits useEffect deps and cleanup return, keys rows by index i, and keeps header buttons in a row on phones.",
      steps: [
        {
          label: "Clone before sorting inside useMemo",
          detail:
            "Replace rank(rows, direction) with useMemo(() => rank([...rows], direction), [rank, rows, direction]).",
        },
        {
          label: "Scope and return the feed subscription",
          detail:
            "Change useEffect(() => { subscribe() }) to useEffect(() => subscribe(), [subscribe]) so it attaches once and disconnects on unmount.",
        },
        {
          label: "Fix row identity keys and mobile toolbar stacking",
          detail:
            "Replace (row, i) => <div key={i}> with row => <div key={row.id}> and change the header to flex flex-col md:flex-row gap-3.",
          code: `<header className="flex flex-col md:flex-row gap-3">
{view.map(row => <div key={row.id} data-id={row.id}>`,
          language: 'jsx',
        },
      ],
      solution: {
        label: "Repaired analytics dashboard",
        language: 'jsx',
        source: `import { useState, useEffect, useMemo } from 'react'

const data = [
  { id: 'a', name: 'Atlas', revenue: 30 },
  { id: 'b', name: 'Bay', revenue: 80 },
]

function rankBySales(rows, direction) {
  console.log('Ranking')
  return rows.sort((a, b) => (b.revenue - a.revenue) * direction)
}

function connect() {
  console.log('Connect')
  return () => console.log('Disconnect')
}

export default function App({ rows = data, rank = rankBySales, subscribe = connect }) {
  const [direction, setDirection] = useState(1)
  const [tint, toggle] = useState(false)
  const view = useMemo(
    () => rank([...rows], direction),
    [rank, rows, direction]
  )
  useEffect(() => subscribe(), [subscribe])

  return (
    <section className={tint ? 'bg-blue-100 p-4' : 'bg-slate-100 p-4'}>
      <header className="flex flex-col md:flex-row gap-3">
        <button id="sort" onClick={() => setDirection(-direction)}>Reverse</button>
        <button id="tint" onClick={() => toggle(!tint)}>Appearance</button>
      </header>
      {view.map(row => (
        <div key={row.id} data-id={row.id} className="py-3">
          <strong>{row.name} · {row.revenue}</strong>
          <input aria-label={row.name + ' note'} className="block border p-2" />
        </div>
      ))}
    </section>
  )
}`,
      },
      result:
        "Ranking orders highest revenue first without mutating caller rows, Appearance toggles never rerank or multiply connections, Reverse preserves every account's typed note, unmount disconnects cleanly, and phones stack the toolbar vertically.",
    },
    mistakes: [
      {
        title: "Using curly braces in useEffect without return",
        why: "Braces turn the arrow body into a block statement that returns undefined, silently throwing away the unsubscribe cleanup.",
        language: 'js',
        wrong: `useEffect(() => { subscribe() }, [subscribe])`,
        right: `useEffect(() => subscribe(), [subscribe])`,
        fix: "Remove the braces for an implicit return, or explicitly write return subscribe().",
      },
      {
        title: "Sorting the prop array directly inside useMemo",
        why: "useMemo caches the result, not immutability; sort() still rearranges the caller's original rows array in place.",
        language: 'js',
        wrong: `const view = useMemo(() => rank(rows, direction), [rank, rows, direction])`,
        right: `const view = useMemo(() => rank([...rows], direction), [rank, rows, direction])`,
        fix: "Shallow-copy rows with [...rows] before passing it to any mutating sort helper.",
      },
      {
        title: "Trying to fix index-key draft bugs with React.memo",
        why: "React.memo skips rendering unchanged props; it does not change which component or DOM node owns state during a reorder.",
        language: 'jsx',
        wrong: `{view.map((row, i) => <div key={i}><input /></div>)}`,
        right: `{view.map(row => <div key={row.id}><input /></div>)}`,
        fix: "Use a stable unique identifier like row.id for list keys whenever items can reorder or filter.",
      },
    ],
    recap: [
      "Assign every resource—ranking, feed subscription, row drafts, theme, layout—its own clear lifetime.",
      "Always clone caller arrays ([...rows]) before calling an in-place sort.",
      "useEffect(() => subscribe(), [subscribe]) subscribes once and properly returns the cleanup function.",
      "Use stable key={row.id} values so DOM drafts follow accounts through every reorder.",
      "Use mobile-first flex-col md:flex-row so toolbars stack cleanly on small screens.",
    ],
    tasks: [
      {
        title: "Verify immutability with Object.freeze",
        prompt:
          "Freeze a test rows array and verify your dashboard still sorts descending and reverses without throwing a TypeError.",
        steps: [
          "Pass Object.freeze([{ id: 'x', name: 'West', revenue: 1 }, { id: 'y', name: 'East', revenue: 9 }]) as rows.",
          "Click Reverse twice and confirm East moves from first to second and back.",
          "Check the original array's id order remains ['x', 'y'].",
        ],
        expected:
          "Zero TypeError exceptions occur, proving caller data is never mutated.",
        reference: {
          label: "Frozen check snippet",
          language: 'js',
          source: `const frozenRows = Object.freeze([
  { id: 'x', name: 'West', revenue: 1 },
  { id: 'y', name: 'East', revenue: 9 },
])

// Safe copy does not mutate frozenRows
const ranked = [...frozenRows].sort((a, b) => b.revenue - a.revenue)
console.log(frozenRows.map(r => r.id)) // ['x', 'y']
console.log(ranked.map(r => r.id))     // ['y', 'x']`,
          note: "Object.freeze catches accidental mutation immediately during development.",
        },
      },
      {
        title: "Plan scaling to 5,000 rows",
        prompt:
          "Add a date-range filter synced to the URL query string and evaluate how to scale ranking to 5,000 rows.",
        steps: [
          "Parse ?range= from window.location.search using new URL() from Day 44.",
          "Measure rank calls and render duration with React DevTools Profiler on 5,000 synthetic rows.",
          "Compare pagination, list windowing, and server-side aggregation, then pick one with clear trade-offs.",
        ],
        expected:
          "A shareable URL filter works without triggering unnecessary feed reconnects, supported by a measured scaling choice.",
      },
    ],
    questions: [
      {
        question:
          "Will wrapping each dashboard row in React.memo fix a draft note that moves to the wrong account when key={i} reverses?",
        options: [
          "Yes, React.memo updates the reconciliation key automatically",
          "No, identity must be fixed with a stable key like row.id independently of memoization",
          "Yes, as long as direction is memoized too",
        ],
        correct: 1,
        explanation:
          "Memoization only skips re-rendering when props match. Keys tell React which DOM node owns uncontrolled input state across reorders.",
      },
      {
        question:
          "What bug exists in useEffect(() => { subscribe() }, [subscribe]) when subscribe returns an unsubscribe function?",
        options: [
          "subscribe cannot be placed in a dependency array",
          "The curly braces discard the return value, so React never receives the cleanup function",
          "useEffect runs synchronously before paint",
        ],
        correct: 1,
        explanation:
          "Without an explicit return or implicit arrow expression, the effect returns undefined and leaks the active subscription on unmount.",
      },
      {
        question:
          "Why pass [...rows] into rank inside useMemo(() => rank([...rows], direction), [rank, rows, direction])?",
        options: [
          "Because useMemo rejects prop arrays directly",
          "Because rankBySales uses rows.sort(), which would otherwise mutate the caller's array in place",
          "To convert each row object into a string",
        ],
        correct: 1,
        explanation:
          "Array.prototype.sort mutates in place. Copying once inside useMemo protects caller data while copying only when ranking actually invalidates.",
      },
    ],
    xrayNote:
      "In the React X-Ray view, toggle Index keys on, type into a card, and reverse the list—then enable memoization and trigger a parent render to verify both fixes independently.",
    nextPreview:
      "With Phase 3 complete, you are ready for Phase 4—connecting reliable React interfaces to backend servers, persistent databases, APIs, authentication, and production deployments.",
  },
]

import { lesson, check as c, scenario as s } from './author'

export const dataFlow = [
  lesson({
    day: 43,
    title: 'Subscribe to an external store',
    style: 'Refactor',
    runner: 'react',
    xray: 'react',
    preset: { memo: true, inspect: 'feed' },
    brief:
      'A service updates an unread count outside React. Reading it once during render leaves the badge stale, and manual subscriptions accumulate on redraw.',
    goal: 'Use useSyncExternalStore to display the current count. Subscribe to the active store exactly once, switch sources when the prop changes and detach on unmount. Keep getSnapshot stable between writes.',
    experiment:
      'Publish an update, unsubscribe and publish another. Compare the store and reader. Switch the subscription back on to read the newest snapshot.',
    predict: [
      'A store changes a private variable without notifying subscribers. What happens immediately?',
      'React receives no reason to redraw',
      'React polls the variable automatically',
      0,
      'A subscription tells React when to read a fresh snapshot. A mutable external variable alone does not schedule a render.',
    ],
    under: [
      'useSyncExternalStore bridges a subscribe function and a read function. The former returns cleanup. The latter returns a value whose identity remains stable while the store is unchanged.',
      'Count subscribers before and after replacing the source. If rendering loops, check whether getSnapshot returns a brand-new object on every read.',
      'Use Context for scoped React values and external-store subscriptions for independently changing data such as an existing client cache or platform service.',
    ],
    hints: [
      'Store updates do not pass through React state here. Which hook can subscribe and read consistently?',
      'Pass store.subscribe and store.read as functions, without calling them. React will call the returned unsubscribe function when necessary.',
      'The stable methods belong to the store. Replacing the store changes those identities and prompts React to exchange subscriptions without leaving stale listeners.',
    ],
    starter: `import {useSyncExternalStore} from 'react'

export function counter(value) {
  const listeners = new Set()
  return {
    read: () => value,
    subscribe(fn) {
      listeners.add(fn)
      return () => listeners.delete(fn)
    },
    add() { value++; listeners.forEach(fn => fn()) },
    size: () => listeners.size
  }
}
const inbox = counter(2)
export default function App({store = inbox}) {
  const unread = store.read()
  return <section>
    <output>{unread}</output>
    <button className="ml-3" onClick={store.add}>Receive mail</button>
  </section>
}`,
    solution: [
      ['const unread = store.read()', 'const unread = useSyncExternalStore(store.subscribe, store.read)'],
    ],
    checks: [
      s('A store write updates the rendered badge', `await click('button');return eq(text('output'),'3')`),
      s(
        'Changing sources exchanges exactly one subscription',
        `const a=api.counter(3),b=api.counter(50);await render({store:a});await render({store:a});const count=a.size();await render({store:b});a.add();b.add();await delay(15);return eq([count,a.size(),b.size(),text('output')],[1,0,1,'51'])`,
      ),
      s(
        'Unmount detaches the final listener',
        `const a=api.counter(0);await render({store:a});const n=a.size();unmount();await delay(10);return n===1&&a.size()===0`,
      ),
    ],
  }),
  lesson({
    day: 44,
    title: 'Route deep links without losing history',
    style: 'Build from spec',
    runner: 'react',
    xray: 'dom',
    preset: { delegate: true },
    brief:
      'A documentation reader displays Home for every shared URL. The sandbox supplies an in-memory navigation source so you can exercise history without leaving the lesson.',
    goal: 'Support / and /docs/:slug, ignore query strings, decode the slug and render “Not found” for unknown paths. Follow pushes and Back with a live subscription. The heading should read “Guide · <slug>” on a document.',
    experiment:
      'Click an inner target with delegation enabled. Trace how one ancestor can handle several nested navigation controls before deciding whether to intercept the default link.',
    predict: [
      'Should a route matcher use the entire URL including ?tab=notes as the slug?',
      'Yes, the query becomes part of the slug',
      'No, match the pathname and parse the query separately',
      1,
      'The URL parser separates path, query and fragment. Route selection usually uses pathname, while search parameters represent optional view state.',
    ],
    under: [
      'A router connects a history source to a matcher and a rendered view. This exercise models push and back using an observable history stack. A browser router also listens for popstate.',
      'Split the encoded pathname before decoding a segment. Decode once, catch malformed escapes and reject extra segments so unknown URLs produce an explicit fallback.',
      'Make shared URLs reproducible on first load. A deployed single-page app also needs a server history fallback for valid client paths.',
    ],
    hints: [
      'Separate “where are we?” from “what should this path render?”',
      'Subscribe with useSyncExternalStore and pass the current path into a pure title function. new URL(path, base).pathname isolates the segments.',
      'Only the docs prefix with one nonempty segment selects a guide. The subscription reads the current entry again after either a push or a back operation.',
    ],
    starter: `import {useSyncExternalStore} from 'react'
export function historyFor(path) {
  const stack = [path], listeners = new Set()
  const notify = () => listeners.forEach(fn => fn())
  return {
    read: () => stack.at(-1),
    listen(fn) { listeners.add(fn); return () => listeners.delete(fn) },
    push(p) { stack.push(p); notify() },
    back() { if(stack.length > 1) stack.pop(); notify() }
  }
}
const appHistory = historyFor('/')
export function title(path) {
  return 'Home'
}
export default function App({nav = appHistory}) {
  const path = nav.read()
  return <main>
    <h1 className="text-xl font-bold">{title(path)}</h1>
    <button onClick={() => nav.push('/docs/grid%20tips?tab=notes')}>Read</button>
    <button className="ml-3" onClick={nav.back}>Back</button>
  </main>
}`,
    solution: [
      [
        "  return 'Home'",
        `  const pathname = new URL(path, 'https://learn.local').pathname
  if (pathname === '/') return 'Home'
  const parts = pathname.split('/')
  if (parts.length === 3 && parts[1] === 'docs' && parts[2]) {
    try { return 'Guide · ' + decodeURIComponent(parts[2]) }
    catch { return 'Not found' }
  }
  return 'Not found'`,
      ],
      ['const path = nav.read()', 'const path = useSyncExternalStore(nav.listen, nav.read)'],
    ],
    checks: [
      s(
        'Direct navigation decodes just the path segment',
        `await render({nav:api.historyFor('/docs/URL%20design?q=on#intro')});return eq(text('h1'),'Guide · URL design')`,
      ),
      s(
        'Back restores the previous document after a push',
        `const nav=api.historyFor('/docs/start');await render({nav});await click('button');const second=text('h1');await click(all('button')[1]);return eq([second,text('h1')],['Guide · grid tips','Guide · start'])`,
      ),
      s(
        'Unknown, incomplete and malformed routes do not match',
        `return eq(['/','/docs','/docs/a/b','/other','/docs/%'].map(api.title),['Home','Not found','Not found','Not found','Not found'])`,
      ),
    ],
  }),
  lesson({
    day: 45,
    title: 'Model a guarded checkout reducer',
    style: 'Refactor',
    runner: 'react',
    xray: 'react',
    brief:
      'The order screen can show “paid” before review, and an accidental second click submits again. Replace contradictory flags with explicit transitions.',
    goal: 'Implement reducer(state, event). Only allow edit → review for a positive total, review → edit on back, and review → paid on pay. Paid is terminal. Preserve total and return the same object for ignored events.',
    experiment:
      'Vote twice and inspect how each state update yields a fresh render. Consider which events your checkout should ignore without creating a new state.',
    predict: [
      'A reducer receives an unrelated event and nothing changes. What should it return?',
      'The existing state object',
      'A fresh copy with identical fields',
      0,
      'Returning the existing reference expresses a no-op. React can skip work when the state identity is unchanged.',
    ],
    under: [
      'A reducer is a function of the current state and one event. A named status constrains the legal combinations of UI. Buttons dispatch intentions while the reducer owns the transition rules.',
      'List the allowed edges before writing the reducer. Test two events in the wrong order and freeze the input to expose accidental mutation.',
      'Pure transition functions make domain behavior easy to test separately from the screen. The server must still enforce payment permissions and idempotency.',
    ],
    hints: [
      'A transition should depend on both the event and the current status.',
      'Use guard clauses for the three valid edges. For any other combination return state directly.',
      'Object spread creates a replacement only for a legal transition. A duplicate pay or back after payment leaves the terminal object untouched.',
    ],
    starter: `import {useReducer} from 'react'
export function reducer(state, event) {
  return {...state, status: event.type === 'pay' ? 'paid' : 'review'}
}
export default function App() {
  const [state, dispatch] = useReducer(reducer, {status:'edit', total:32})
  return <section>
    <output className="block">{state.status}</output>
    {['review','back','pay'].map(type =>
      <button key={type} className="mr-3 text-blue-700"
        onClick={() => dispatch({type})}>{type}</button>
    )}
  </section>
}`,
    solution: [
      [
        `  return {...state, status: event.type === 'pay' ? 'paid' : 'review'}`,
        `  if (state.status === 'edit' && event.type === 'review' && state.total > 0)
    return {...state, status: 'review'}
  if (state.status === 'review' && event.type === 'back')
    return {...state, status: 'edit'}
  if (state.status === 'review' && event.type === 'pay')
    return {...state, status: 'paid'}
  return state`,
      ],
    ],
    checks: [
      s(
        'Premature pay and empty orders are ignored',
        `const a={status:'edit',total:45},b={status:'edit',total:0};return api.reducer(a,{type:'pay'})===a&&api.reducer(b,{type:'review'})===b`,
      ),
      s(
        'Back restores the edit state and retains the total',
        `const a=Object.freeze({status:'review',total:52});return eq(api.reducer(a,{type:'back'}),{status:'edit',total:52})`,
      ),
      s(
        'A paid checkout has no outgoing transitions',
        `const a={status:'paid',total:3};return ['back','pay','review','unknown'].every(type=>api.reducer(a,{type})===a)`,
      ),
      s(
        'A reviewer can pay from the rendered UI',
        `await click('button');eq(text('output'),'review');await click(all('button')[2]);return eq(text('output'),'paid')`,
      ),
    ],
  }),
  lesson({
    day: 46,
    title: 'Submit with a React 19 action',
    style: 'Build from spec',
    runner: 'react',
    xray: 'react',
    preset: { inspect: 'pending' },
    brief:
      'A newsletter form submits blank names and stays clickable while the network is busy. Move submission state into a React form action.',
    goal: 'Use useActionState to trim name, skip empty submissions with “Name required”, disable the button during save, and display “Joined NAME” on success or “Retry” on rejection.',
    experiment:
      'Send +1 and try submitting again before the reply. Turn off Reject change and retry. Watch which values remain visible while pending.',
    predict: [
      'When a function is passed as form action in React 19, what contains the submitted fields?',
      'A component props object',
      'A FormData instance',
      1,
      'React gathers the named fields into FormData. A reducer passed to useActionState receives the previous action state first, then that submitted payload.',
    ],
    under: [
      'useActionState provides the latest action result, a dispatcher and pending state. A form can call the dispatcher directly. Returning a message updates the state associated with the form.',
      'Make sure the input has a name and the dispatcher reaches form action. Hold the promise open to inspect disabled before testing the success path.',
      'Treat the action result as visible feedback. Expected validation errors can be data, while unexpected exceptions need an appropriate recovery boundary.',
    ],
    hints: [
      'Let the action own both the pending flag and its final message.',
      'Destructure [message, submit, pending]. The callback receives (previous, data). Read data.get("name"), trim, await save and return a string.',
      'React keeps pending true through the awaited write. Returning a message from each path means the user sees a settled result instead of a stuck spinner.',
    ],
    starter: `import {useActionState} from 'react'
export default function App({save = () => delay(700)}) {
  const [message, submit, pending] = useActionState(
    async (previous, data) => {
      await save(data.get('name')).catch(() => {})
      return 'Done'
    }, ''
  )
  return <form action={submit}>
    <input name="name" aria-label="Name" className="border p-2"/>
    <button className="p-2 text-blue-700 disabled:opacity-50">Join</button>
    <output className="block">{message}</output>
  </form>
}`,
    solution: [
      [
        `      await save(data.get('name')).catch(() => {})
      return 'Done'`,
        `      const name = String(data.get('name') ?? '').trim()
      if (!name) return 'Name required'
      try {
        await save(name)
        return 'Joined ' + name
      } catch {
        return 'Retry'
      }`,
      ],
      ['<button className', '<button disabled={pending} className'],
    ],
    checks: [
      s(
        'Whitespace does not trigger a write',
        `let calls=0;await render({save:async()=>{calls++}});await type('input','   ');await click('button');await delay(30);return calls===0&&text('output')==='Name required'`,
      ),
      s(
        'The button stays disabled while the trimmed name saves',
        `let finish,seen;const gate=new Promise(r=>finish=r);await render({save:n=>{seen=n;return gate}});await type('input','  Nia  ');await click('button');const busy=$('button').disabled;finish();await delay(50);return busy&&!$('button').disabled&&eq(seen,'Nia')&&eq(text('output'),'Joined Nia')`,
      ),
      s(
        'A failed write invites a retry',
        `await render({save:async()=>{throw Error('down')}});await type('input','Bo');await click('button');await delay(40);return text('output')==='Retry'&&!$('button').disabled`,
      ),
    ],
  }),
  lesson({
    day: 47,
    title: 'Roll back an optimistic star',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { functional: true, inspect: 'optimistic' },
    brief:
      'A failed star request leaves a false count on screen. Readers still need immediate feedback on a slow connection.',
    goal: 'Show the next star count before save settles, prevent duplicate clicks while pending and commit the server count on success. On rejection restore the confirmed count and display “Not saved”.',
    experiment:
      'Send +1 with rejection enabled. Watch the temporary count return to the committed one. Retry with an accepted change.',
    predict: [
      'What should remain the source of truth while an optimistic change is pending?',
      'The last confirmed value',
      'The optimistic value, immediately persisted',
      0,
      'An optimistic value is temporary. Keeping confirmed data separate lets React discard a prediction when an action finishes without a matching commit.',
    ],
    under: [
      'useOptimistic derives a temporary view from committed state during an action. A transition gives the optimistic update a lifetime. The server result becomes the next committed value.',
      'Hold the request open before rejecting it. Inspect the count during the delay and once the transition ends. If it stays inflated, look for an early write to confirmed state.',
      'Optimistic UI works best for reversible actions with visible failure feedback. The server remains authoritative when several clients edit the same record.',
    ],
    hints: [
      'Keep one count for confirmed state and let another represent the temporary display.',
      'Call add(1) inside the transition. Await save before calling setCount. Show the optimistic value and disable while pending.',
      'The transition owns the temporary increment. A rejection leaves confirmed state unchanged, so React reverts the view when the transition settles.',
    ],
    starter: `import {useState, useOptimistic, useTransition} from 'react'
export default function App({save = async () => {
  await delay(900)
  throw Error('Offline')
}}) {
  const [count, setCount] = useState(4)
  const [note, setNote] = useState('')
  const [view, add] = useOptimistic(count, (n, delta) => n + delta)
  const [pending, start] = useTransition()
  function star() {
    start(async () => {
      setCount(count + 1)
      try { await save() }
      catch { setNote('Not saved') }
    })
  }
  return <>
    <button onClick={star}>Star</button>
    <output className="ml-4">{count}</output>
    <p>{note}</p>
  </>
}`,
    solution: [
      [
        '      setCount(count + 1)\n      try { await save() }',
        `      setNote('')
      add(1)
      try {
        const confirmed = await save()
        start(() => setCount(confirmed))
      }`,
      ],
      ['<button onClick', '<button disabled={pending} onClick'],
      ['{count}</output>', '{view}</output>'],
    ],
    checks: [
      s(
        'A pending star appears immediately and locks the button',
        `let fail;const gate=new Promise((_,reject)=>fail=reject);await render({save:()=>gate});await click('button');const received=[text('output'),$('button').disabled];fail(Error('denied'));await delay(65);return eq(received,['5',true])`,
      ),
      c(
        'Failure reverts and unlocks the action',
        `eq(text('output'),'4')&&text('p')==='Not saved'&&!$('button').disabled`,
      ),
      s(
        'Success reconciles to the server count, including concurrent stars',
        `await render({save:async()=>9});await click('button');await delay(65);return eq(text('output'),'9')&&text('p')===''`,
      ),
    ],
  }),
]

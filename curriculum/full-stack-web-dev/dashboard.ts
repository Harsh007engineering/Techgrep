import { lesson, check as c, scenario as s } from './author'

export const dashboard = [
  lesson({
    day: 48,
    title: 'Scope a Suspense boundary',
    style: 'Build from spec',
    runner: 'react',
    xray: 'loop',
    preset: { scene: 2 },
    brief:
      'A slow revenue summary blanks the rest of the report. Analysts need the navigation and filters immediately.',
    goal: 'Use React 19 use(resource) to read the supplied stable promise in Revenue. Wrap only Revenue in Suspense with a “Loading revenue” status. Keep the heading and filter interactive while waiting, then display the resolved amount in output.',
    experiment:
      'Step past await. Which work can continue before the suspended function resumes? Relate that split to a page shell and a data-dependent panel.',
    predict: [
      'A component reads an unsettled promise with use. Which boundary shows a fallback?',
      'Every boundary above it',
      'The nearest Suspense boundary',
      1,
      'The nearest boundary handles the suspended subtree. Sibling UI outside that boundary can continue rendering and responding to input.',
    ],
    under: [
      'React can pause rendering a component that reads a pending promise, commit a nearby fallback, then retry when the resource settles. The resource identity should remain stable across those retries.',
      'Keep the promise outside the component that suspends. Recreating it on every render can continually restart the wait. Use an error boundary for unexpected rejections.',
      'Place boundaries around meaningful loading units. Avoid replacing an entire working screen for one missing number.',
    ],
    hints: [
      'Which element can be replaced temporarily without hiding the controls?',
      'Call use(resource) inside Revenue and wrap its JSX at the call site. Use a fallback element with role="status".',
      'Only Revenue reads the promise. The parent owns the boundary and retains its interactive filter, so resolving the resource cannot reset the user’s selection.',
    ],
    starter: `import {Suspense, use, useState} from 'react'
const report = delay(900).then(() => 425)
function Revenue({resource}) {
  return <output>0</output>
}
export default function App({resource = report}) {
  const [monthly,set] = useState(false)
  return <>
    <h1 className="font-bold">Revenue</h1>
    <button className="block mb-4" onClick={() => set(!monthly)}>
      {monthly ? 'Month' : 'Week'}
    </button>
    <Revenue resource={resource}/>
  </>
}`,
    solution: [
      ['<output>0</output>', '<output>{use(resource)}</output>'],
      [
        '    <Revenue resource={resource}/>',
        `    <Suspense fallback={<p role="status">Loading revenue</p>}>
      <Revenue resource={resource}/>
    </Suspense>`,
      ],
    ],
    checks: [
      s(
        'The pending resource shows a local status with the heading intact',
        `const p=new Promise(r=>api.finish=r);await render({resource:p});return text('h1')==='Revenue'&&text('[role=status]')==='Loading revenue'`,
      ),
      s(
        'The filter responds during the wait',
        `await click('button');return eq(text('button'),'Month')&&!$('output')`,
      ),
      s(
        'Revenue replaces only the status when the promise resolves',
        `api.finish(713);await until(()=>$('output')?.textContent==='713');return text('output')==='713'&&!$('[role=status]')&&text('button')==='Month'`,
      ),
    ],
  }),
  lesson({
    day: 49,
    title: 'Memoize the expensive selector',
    style: 'Refactor',
    runner: 'react',
    xray: 'react',
    preset: { memo: true },
    brief:
      'Opening the help panel recalculates every chart point. The data team also caught a stale result when the reporting multiplier changed.',
    goal: 'Compute the series once per rows, multiplier or transform change. Opening help must not recompute it. Preserve input order and keep the result correct for replacement datasets.',
    experiment:
      'Enable memoization and click Render parent. Then vote for Map. Identify which inputs can change without forcing every calculation to run again.',
    predict: [
      'A dependency is an array rebuilt on every render. How often can useMemo reuse its result?',
      'It misses on each new array identity',
      'It compares every element before deciding',
      0,
      'Dependencies use Object.is. A newly allocated array has a different identity even when its elements are unchanged.',
    ],
    under: [
      'useMemo caches the value of a pure calculation between renders with unchanged dependencies. React.memo can skip a child render based on props. They protect different kinds of work.',
      'Count the calls to the injected transform function. Check both an unrelated toggle and a real dependency change. A missing dependency can make a fast dashboard wrong.',
      'Measure a real bottleneck before adding caches. Correctness must survive recomputation because React may discard a cached value.',
    ],
    hints: [
      'The help flag changes presentation, not the data used to compute points.',
      'Wrap transform(rows, multiplier) in a useMemo callback. Include the transform function itself because another caller can replace it.',
      'Memoization tracks all three inputs and ignores the unrelated flag. The existing mapping function already produces a fresh output without mutating the rows.',
    ],
    starter: `import {useMemo, useState} from 'react'
const data = [21, 9, 15]
function scale(rows, k) {
  console.log('Calculate points')
  return rows.map(n => n*k)
}
export default function App({rows=data, multiplier=2, transform=scale}) {
  const [help,set] = useState(false)
  const points = transform(rows, multiplier)
  return <section>
    <button onClick={() => set(!help)}>Chart help</button>
    {help && <p>Values in thousands</p>}
    <output className="block">{points.join(' · ')}</output>
  </section>
}`,
    solution: [
      [
        'const points = transform(rows, multiplier)',
        `const points = useMemo(
    () => transform(rows, multiplier),
    [rows, multiplier, transform]
  )`,
      ],
    ],
    checks: [
      s(
        'Help toggles do not recompute the series',
        `let n=0;const transform=(r,k)=>{n++;return r.map(x=>x*k)};await render({rows:[1,5],transform});await click('button');const shown=!!$('p');await click('button');return shown&&!$('p')&&eq(n,1)`,
      ),
      s(
        'Multiplier change invalidates the cache',
        `const rows=Object.freeze([2,4]);await render({rows,multiplier:3});await render({rows,multiplier:4});return eq(text('output'),'8 · 16')`,
      ),
      s(
        'Both new data and a new transform take effect',
        `const rows=[9,2];await render({rows});eq(text('output'),'18 · 4');await render({rows,transform:r=>r.map(x=>x+1)});return eq(text('output'),'10 · 3')`,
      ),
    ],
  }),
  lesson({
    day: 50,
    title: 'Guard outbound resource links',
    style: 'Attack & patch',
    runner: 'react',
    xray: 'dom',
    preset: { delegate: true, stop: true },
    brief:
      'A reading list turns every submitted string into a navigation target. Only secure links to the team’s documentation origin belong here.',
    goal: 'Render an anchor only for absolute URLs on https://docs.example.org with no username or password. Preserve path and query, use a new tab with noopener and noreferrer, and render a plain “Unavailable” label for every invalid entry.',
    experiment:
      'Stop the click at the target and watch which listeners never see it. Consider why a parent handler alone is an unreliable place to validate a destination.',
    predict: [
      'Does a string starting with the allowed site name guarantee that URL’s origin?',
      'Yes, the prefix identifies the host',
      'No, parse and compare the complete origin',
      1,
      'An origin includes the scheme, host and port. The URL parser separates these from path, credentials and query information.',
    ],
    under: [
      'JSX escapes text content, but the browser interprets an href as a URL. Parse the candidate with URL and compare the normalized origin to an explicit allowlist.',
      'Handle invalid input before rendering. Check changed scheme, port, subdomain and relative paths. Inspect the final DOM instead of relying on a visual underline.',
      'Navigation policies belong at the point that chooses the target. A trusted origin still needs its own controls for redirects and access to protected content.',
    ],
    hints: [
      'Treat the destination as structured data and supply a safe non-link fallback.',
      'Wrap new URL(href) in try/catch. Compare url.origin exactly, inspect username and password, and forward the parsed href only on success.',
      'The parser handles normalization and malformed text. A plain span for rejected input avoids leaving a clickable target behind.',
    ],
    starter: `export default function App({href = 'https://docs.example.org/intro'}) {
  return <a className="text-blue-700 underline"
    href={href} target="_blank">Read guide</a>
}`,
    solution: `export default function App({href = 'https://docs.example.org/intro'}) {
  try {
    const url = new URL(href)
    if (url.origin === 'https://docs.example.org' &&
        url.protocol === 'https:' && !url.username && !url.password) {
      return <a className="text-blue-700 underline"
        href={url.href} target="_blank"
        rel="noopener noreferrer">Read guide</a>
    }
  } catch {
    // A malformed address is displayed as unavailable.
  }
  return <span>Unavailable</span>
}`,
    checks: [
      s(
        'A permitted destination keeps its query and safe tab settings',
        `const href='https://docs.example.org/topic?q=css';await render({href});const el=$('a');return el.href===href&&el.target==='_blank'&&el.relList.contains('noopener')&&el.relList.contains('noreferrer')`,
      ),
      s(
        'Other schemes, origins and ports produce no link',
        `for(const href of ['http://docs.example.org','https://other.example.org','https://docs.example.org:8000']){await render({href});if($('a')||text('#lab')!=='Unavailable')return false}return true`,
      ),
      s(
        'Credentials, relative URLs and invalid text use the fallback',
        `for(const href of ['https://user@docs.example.org/', '/intro','invalid url']){await render({href});if($('a')||text('#lab')!=='Unavailable')return false}return true`,
      ),
    ],
  }),
  lesson({
    day: 51,
    title: 'Repair the analytics dashboard',
    style: 'Boss lab',
    runner: 'react',
    xray: 'react',
    preset: { index: true },
    brief:
      'The revenue board mutates shared data, recomputes on theme changes and reconnects its feed every time. Reversing the sort also swaps analysts’ draft notes.',
    goal: 'Sort by revenue descending without mutating rows. Reverse on demand and keep notes with account ids. Recompute the ranking only when its inputs change. Keep one feed subscription, clean it up and stack the toolbar below md.',
    experiment:
      'Edit a card with Index keys on and reverse it. Turn on memoization and trigger a parent render. Use both observations to plan the dashboard repair.',
    predict: [
      'Will wrapping a row in memo repair a draft attached to an index key?',
      'No, identity must be fixed independently',
      'Yes, memo changes the reconciliation key',
      0,
      'Memoization can skip a render. The key still determines which component instance owns local state as data moves.',
    ],
    under: [
      'Give each concern a separate lifetime. Rows and direction own ranking, account ids own draft state, the feed owns a subscription, and the toolbar owns responsive layout.',
      'Start by recording the input order. Count rank calls and connections while toggling appearance, then edit a note and reverse the order. Check cleanup by unmounting the entire dashboard.',
      'Optimize a dashboard by measuring invalidation. A faster sort is little help if unrelated updates keep resubscribing to a network feed.',
    ],
    hints: [
      'Build a list of causes that should invalidate each resource. Theme belongs on none of the data paths.',
      'Clone before sorting, memoize rank with all of its inputs, return subscribe() from an effect with [subscribe], and key the row by id. Use flex-col md:flex-row.',
      'The reference copies only when ranking is invalidated. Moving keyed inputs preserves browser state, and a stable subscription prevents duplicate deliveries.',
    ],
    starter: `import {useState, useEffect, useMemo} from 'react'
const data = [
  {id:'a', name:'Atlas', revenue:30},
  {id:'b', name:'Bay', revenue:80}
]
function rankBySales(rows, direction) {
  console.log('Ranking')
  return rows.sort((a,b) => (b.revenue-a.revenue)*direction)
}
function connect() {
  console.log('Connect')
  return () => console.log('Disconnect')
}
export default function App({rows=data, rank=rankBySales, subscribe=connect}) {
  const [direction, setDirection] = useState(1)
  const [tint, toggle] = useState(false)
  const view = rank(rows, direction)
  useEffect(() => { subscribe() })
  return <section className={tint ? 'bg-blue-100 p-4' : 'bg-slate-100 p-4'}>
    <header className="flex gap-3">
      <button id="sort" onClick={() => setDirection(-direction)}>Reverse</button>
      <button id="tint" onClick={() => toggle(!tint)}>Appearance</button>
    </header>
    {view.map((row,i) => <div key={i} data-id={row.id} className="py-3">
      <strong>{row.name} · {row.revenue}</strong>
      <input aria-label={row.name+' note'} className="block border p-2" />
    </div>)}
  </section>
}`,
    solution: [
      [
        '  const view = rank(rows, direction)',
        '  const view = useMemo(() => rank([...rows], direction),\n    [rank, rows, direction])',
      ],
      ['useEffect(() => { subscribe() })', 'useEffect(() => subscribe(), [subscribe])'],
      ['className="flex gap-3"', 'className="flex flex-col md:flex-row gap-3"'],
      ['(row,i) => <div key={i}', 'row => <div key={row.id}'],
    ],
    checks: [
      s(
        'Ranking is descending and leaves caller data intact',
        `const rows=[{id:'x',name:'West',revenue:1},{id:'y',name:'East',revenue:9}];await render({rows});return eq($('[data-id]').dataset.id,'y')&&eq(rows.map(r=>r.id),['x','y'])`,
      ),
      s(
        'Reversal preserves the edited account’s note',
        `const first=$('[data-id]').dataset.id;await type('input','Follow up');await click('#sort');return $('[data-id]').dataset.id!==first&&all('input')[1].value==='Follow up'&&$('input').value===''`,
      ),
      s(
        'Appearance does not rerank or multiply feed connections',
        `let calls=0;api.count=0;const rank=rows=>{calls++;return rows};const subscribe=()=>{api.count++;return ()=>api.count--};await render({rank,subscribe});await click('#tint');await click('#tint');return eq(calls,1)&&eq(api.count,1)`,
      ),
      c(
        'Desktop toolbar uses a row',
        `css('header').display==='flex'&&css('header').flexDirection==='row'`,
      ),
      s('Unmount leaves zero active subscriptions', `unmount();await delay(10);return eq(api.count,0)`),
      c('Phone toolbar stacks its actions', `eq(css('header').flexDirection,'column')`, 375),
    ],
    offRails:
      'Add a date-range filter synced to a shareable URL. Measure ranking and render counts for 5,000 rows, then defend a choice between pagination, windowing and server-side aggregation.',
  }),
]

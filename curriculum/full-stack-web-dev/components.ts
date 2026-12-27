import { lesson, check as c, scenario as s } from './author'

export const components = [
  lesson({
    day: 33,
    title: 'Compose reusable release cards',
    style: 'Build from spec',
    runner: 'react',
    xray: 'react',
    brief:
      'A release page needs two panels with the same shell but different contents. The current card ignores its inputs and hard-codes the first release.',
    goal: 'Implement Card({title, children, action}). Render an article with the title in h2, arbitrary children in the body and an optional footer only when an action exists. Preserve both releases and their working button.',
    experiment:
      'Edit the Map draft and then render its parent. Compare a child’s own state change with a parent-driven render.',
    predict: [
      'What does React pass as children for <Card><p>Hi</p></Card>?',
      'The nested paragraph element',
      'The string "<p>Hi</p>"',
      0,
      'JSX constructs element descriptions. The parent passes the nested element through props.children, and the receiving component chooses where it belongs.',
    ],
    under: [
      'A component is a function from props to a description of UI. Composition keeps layout in a reusable shell while the caller supplies the content and behavior.',
      'Check the props at the component boundary. If an action is absent, remove the footer element too instead of rendering an empty strip. JSX expressions go between braces.',
      'Prefer composition when cards vary structurally. A small set of named slots is easier to maintain than a growing list of boolean feature switches.',
    ],
    hints: [
      'Which part stays the same across every release, and which part comes from the parent?',
      'Destructure title, children and action. Put {children} in the body and guard the entire footer with the action value.',
      'The shell supplies semantic structure and spacing. Passing the action element through unchanged also preserves its original event handler.',
    ],
    starter: `import { useState } from 'react'

function Card({title, children, action}) {
  return <article className="rounded-xl bg-slate-100 p-4">
    <h2 className="font-bold">Preview</h2>
    <div>Information</div>
    <footer>{action}</footer>
  </article>
}

export default function App({version = '3.1'}) {
  const [seen, setSeen] = useState(false)
  return <main className="grid gap-3">
    <Card title={version} action={
      <button onClick={() => setSeen(true)}>
        {seen ? 'Read' : 'Mark read'}
      </button>
    }><p>Faster startup</p></Card>
    <Card title="Archive"><em>Earlier releases</em></Card>
  </main>
}`,
    solution: [
      ['>Preview</h2>', '>{title}</h2>'],
      ['<div>Information</div>', '<div>{children}</div>'],
      ['<footer>{action}</footer>', '{action && <footer>{action}</footer>}'],
    ],
    checks: [
      s(
        'New version props update only the current heading',
        `await render({version:'4.7'});return eq(all('h2').map(n=>n.textContent),['4.7','Archive'])`,
      ),
      c(
        'The paragraph and emphasis retain their semantics',
        `text('article p')==='Faster startup'&&text('article em')==='Earlier releases'`,
      ),
      s(
        'Exactly one footer contains a functioning action',
        `await click('footer button');return all('footer').length===1&&text('footer button')==='Read'`,
      ),
    ],
  }),
  lesson({
    day: 34,
    title: 'Update one item immutably',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { memo: true },
    brief:
      'A checklist changes behind the scenes, but its counter does not repaint. Mutating an old array also corrupts undo history.',
    goal: 'Implement toggle(items, id). Return a new array with only the matching object copied and its done flag inverted. Preserve other object identities and make the visible counter respond to clicks.',
    experiment:
      'Enable React.memo and vote for Map. Which child sees a new prop, and which one can keep its previous result?',
    predict: [
      'What can happen when setItems receives the same array reference after a mutation?',
      'React must deeply compare every field',
      'React can skip the update',
      1,
      'React compares the old and new state using Object.is. Mutating the existing value destroys the previous snapshot and can hide the change.',
    ],
    under: [
      'A render sees a snapshot of state. Build a replacement along the path of the edit. Reuse references on untouched branches so equality checks remain cheap.',
      'Freeze a test input before passing it to the update function. A write will fail early, close to its cause. Then compare the old and new references for unchanged rows.',
      'Structural sharing supports memoized selectors and reliable undo. Deep cloning every branch would force unchanged consumers to repeat work.',
    ],
    hints: [
      'Can an unchanged item be returned exactly as it was?',
      'Map over the array. For the matching id use an object spread and overwrite done. Leave the others alone.',
      'map creates the new container. The spread copies only the edited row and the functional state update applies the edit to the latest list.',
    ],
    starter: `import { useState } from 'react'

export function toggle(items, id) {
  const item = items.find(row => row.id === id)
  if (item) item.done = !item.done
  return items
}

export default function App() {
  const [items, setItems] = useState([
    {id: 1, title: 'Plan', done: false},
    {id: 2, title: 'Ship', done: false}
  ])
  return <section>
    <output>{items.filter(i => i.done).length} done</output>
    {items.map(i => <button key={i.id}
      className="block p-2 text-blue-700"
      onClick={() => setItems(rows => toggle(rows, i.id))}>
      {i.done ? '✓ ' : ''}{i.title}
    </button>)}
  </section>
}`,
    solution: [
      [
        `  const item = items.find(row => row.id === id)
  if (item) item.done = !item.done
  return items`,
        `  return items.map(row =>
    row.id === id ? {...row, done: !row.done} : row
  )`,
      ],
    ],
    checks: [
      s(
        'The original snapshot stays unchanged',
        `const items=[{id:7,done:false}];const after=api.toggle(items,7);return items!==after&&!items[0].done&&after[0].done`,
      ),
      s(
        'Only the edited row receives a new identity',
        `const a=[{id:1},{id:5,done:true}];const b=api.toggle(a,5);return a[0]===b[0]&&a[1]!==b[1]&&b[1].done===false`,
      ),
      s(
        'The counter tracks two independent toggles and an undo',
        `await click('button');await click(all('button')[1]);eq(text('output'),'2 done');await click('button');return eq(text('output'),'1 done')&&all('button')[1].textContent.includes('✓')`,
      ),
    ],
  }),
  lesson({
    day: 35,
    title: 'Keep drafts attached to their rows',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { index: true },
    brief:
      'Reordering a queue moves an editor’s note to a different customer. The DOM looks right until someone types.',
    goal: 'Repair the list identity so each ticket keeps its own editable note through a reverse and a prepend. Names may repeat. Preserve the input node and its value across reorders.',
    experiment:
      'With Index keys on, change the Map note and reverse the list. Repeat with stable keys and compare where the note lands.',
    predict: [
      'With an array index key, what does moving item B to position zero do?',
      'It can inherit the component state from position zero',
      'React searches for B by its text',
      0,
      'A key identifies a sibling across renders. If the key describes a position, state sticks to that position when the data changes.',
    ],
    under: [
      'Reconciliation matches element type and key among siblings. A stable id lets React move an existing component, including its state and DOM nodes.',
      'Type a distinct draft, reverse twice and prepend a record with a repeated label. Random keys remount the inputs, and duplicate labels are not unique identities.',
      'Use a durable data id generated when an item is created. An index is suitable only for a list whose membership and order really cannot change.',
    ],
    hints: [
      'Which field stays fixed when a record moves or gets renamed?',
      'Look at the key assigned inside rows.map. Use row.id on the Note component itself.',
      'A key based on row.id lets React reuse each customer’s Note instance. Removing the unused index parameter makes that identity choice explicit.',
    ],
    starter: `import { useState } from 'react'
function Note({row}) {
  const [draft, setDraft] = useState('')
  return <label className="block my-2" data-id={row.id}>
    {row.name}
    <input className="border ml-2" value={draft}
      onChange={e => setDraft(e.target.value)}/>
  </label>
}
export default function App() {
  const [rows, setRows] = useState([
    {id:'a', name:'Lee'}, {id:'b', name:'Jai'}
  ])
  return <>
    <button id="reverse" onClick={() => setRows([...rows].reverse())}>Reverse</button>
    <button id="prepend" className="ml-4" onClick={() =>
      setRows([{id:'new'+rows.length,name:'Lee'}, ...rows])
    }>Prepend</button>
    {rows.map((row, index) => <Note key={index} row={row}/>)}
  </>
}`,
    solution: [['(row, index) => <Note key={index}', 'row => <Note key={row.id}']],
    checks: [
      s(
        'Reordering moves the original input node',
        `const node=$('[data-id=a] input');await click('#reverse');return $('[data-id=a] input')===node&&$('label').dataset.id==='b'`,
      ),
      s(
        'A typed draft follows its ticket',
        `await type('[data-id=b] input','Review');await click('#reverse');return eq($('[data-id=b] input').value,'Review')`,
      ),
      s(
        'A repeated customer name gets a blank draft',
        `await type('[data-id=a] input','Keep');await click('#prepend');return $('input').value===''&&$('[data-id=a] input').value==='Keep'&&all('label').length===3`,
      ),
    ],
  }),
  lesson({
    day: 36,
    title: 'Queue state updates safely',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { functional: false },
    brief:
      'The “Add three” control increments a cart only once. A queued click can also overwrite later changes.',
    goal: 'Make Add three increment by exactly three using the updater queue. Queue one must add one after the supplied promise finishes, even if the user adds more in between.',
    experiment:
      'Click Queue vote +1 and immediately vote for Map. Repeat with Functional updater enabled and compare the final counts.',
    predict: [
      'What does calling setCount(count + 1) three times in one handler usually add?',
      'Three',
      'One',
      1,
      'Each expression reads the same render snapshot. Three identical replacements produce one net increment. Functional updaters instead receive each queued intermediate result.',
    ],
    under: [
      'A state setter enqueues work for a subsequent render. A closure keeps the state from the render that created it, even after an await. An updater delegates the read to React.',
      'Reproduce the delay using a deferred promise. Check both rapid clicks and the sequence queue, add three, resolve. A test with no intervening edit misses the stale read.',
      'Pass a function whenever new state depends on previous state. Keep side effects outside that function so the computation stays pure.',
    ],
    hints: [
      'What if the next count is unknown when the event handler starts?',
      'Define a single increment operation with setCount(previous => previous + 1) and use it for all four increments.',
      'Each updater consumes the value left by the previous updater. The delayed callback no longer captures an obsolete absolute count.',
    ],
    starter: `import { useState } from 'react'
export default function App({wait = () => delay(800)}) {
  const [count, setCount] = useState(0)
  const increment = () => setCount(count + 1)
  function addThree() {
    increment()
    increment()
    increment()
  }
  async function queue() {
    await wait()
    setCount(count + 1)
  }
  return <div className="flex gap-4">
    <output>{count}</output>
    <button id="add" onClick={addThree}>Add three</button>
    <button id="queue" onClick={queue}>Queue one</button>
  </div>
}`,
    solution: [
      ['setCount(count + 1)', 'setCount(previous => previous + 1)'],
      ['    setCount(previous => previous + 1)', '    increment()'],
    ],
    checks: [
      s('Three queued increments compose', `await click('#add');return eq(text('output'),'3')`),
      s(
        'The operation remains additive after another click',
        `const n=+text('output');await click('#add');return eq(+text('output'),n+3)`,
      ),
      s(
        'A delayed increment preserves intervening edits',
        `let finish;const gate=new Promise(r=>finish=r);await render({wait:()=>gate});const before=+text('output');await click('#queue');await click('#add');finish();await delay(30);return eq(+text('output'),before+4)`,
      ),
    ],
  }),
  lesson({
    day: 37,
    title: 'Disconnect obsolete subscriptions',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { inspect: 'effects' },
    brief:
      'Changing rooms leaves the previous chat connected. Unrelated redraws also register duplicate subscriptions.',
    goal: 'Connect once per room and subscribe function. Return the disconnect function to React. Keep the connection across unrelated renders and release it on unmount.',
    experiment:
      'Switch rooms a few times and count the active connections. Restart with cleanup and switch again. Which effect releases the previous room?',
    predict: [
      'When a dependency changes, when does the previous cleanup run?',
      'Before the replacement effect sets up',
      'Only when the browser tab closes',
      0,
      'React releases the old effect before synchronizing it with the new dependencies. Unmount also runs the latest cleanup.',
    ],
    under: [
      'An effect synchronizes a mounted component with something outside the render tree. Dependencies identify the external resource, and cleanup reverses the work of one setup.',
      'Keep a list of connect and disconnect calls. A missing dependency array reruns on each commit. An empty one can leave stale room data. A new inline function can also reconnect.',
      'Treat every subscription, observer and timer as a resource with a lifetime. A setup, cleanup, setup cycle should leave one active resource.',
    ],
    hints: [
      'Which changing values decide what you are connected to?',
      'subscribe already returns a cleanup. Return it from useEffect and include both room and subscribe in the dependency list.',
      'The effect callback returns the function instead of invoking it. React holds that function until the room or subscription source changes, or until unmount.',
    ],
    starter: `import { useEffect, useState } from 'react'
function connect(room) {
  console.log('Joined', room)
  return () => console.log('Left', room)
}
export default function App({subscribe = connect}) {
  const [room, select] = useState('news')
  const [count, tap] = useState(0)
  useEffect(() => {
    subscribe(room)
  })
  return <section className="grid gap-3">
    <strong>{room}</strong>
    <button id="room" onClick={() => select(room === 'news' ? 'dev' : 'news')}>Change room</button>
    <button id="tap" onClick={() => tap(count+1)}>Repaint {count}</button>
  </section>
}`,
    solution: [['    subscribe(room)\n  })', '    return subscribe(room)\n  }, [room, subscribe])']],
    checks: [
      s(
        'An unrelated render keeps one connection',
        `const log=[];api.events=log;api.listen=r=>{log.push('+'+r);return ()=>log.push('-'+r)};await render({subscribe:api.listen});await click('#tap');return eq(log,['+news'])`,
      ),
      s(
        'Room change releases the old subscription first',
        `await click('#room');return eq(api.events.slice(-2),['-news','+dev'])`,
      ),
      s(
        'Unmount releases the remaining subscription',
        `unmount();await delay(15);return eq(api.events.at(-1),'-dev')&&api.events.filter(s=>s[0]==='+').length===api.events.filter(s=>s[0]==='-').length`,
      ),
    ],
  }),
]

import { lesson, scenario as s } from './author'
import { pulse } from './projects'
export const sync = [
  lesson({
    day: 81,
    project: pulse(5),
    title: 'Reconcile live board updates',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { functional: false },
    brief:
      'Two engineers are moving issues at once. Replayed events sometimes send a card backwards, and switching boards leaves a ghost subscription.',
    goal: 'Repair useBoard(space, feed). Subscribe to feed.on(space, listener) once per active feed and space. Start each connection from feed.read(space), apply only newer versions per id, append unseen issues, ignore other spaces and release the previous listener with feed.off on switch or unmount. Keep the snapshot immutable.',
    experiment:
      'Queue a vote, then immediately click Vote for Map. Compare the delayed result with Functional updater on. Find which snapshot a long-lived subscriber should read.',
    predict: [
      'The feed delivers A v5, B v2 and A v4 together. Which versions belong on the board?',
      'Only A v5, since B has a lower version',
      'A v5 and B v2',
      1,
      'Versions in this feed belong to individual cards. A global maximum would discard a perfectly fresh event for B. Each card needs its own comparison.',
    ],
    under: [
      'A subscription bridges an external source and the React render cycle. The effect owns subscription lifetime. A functional state updater compares an incoming row to the most recent committed or queued version of that same card.',
      'Emit several updates in one turn before React paints. Watch for stale closures overwriting siblings. After switching spaces, check both the old listener count and whether the old cards are still visible.',
      'Use server-assigned versions that increase monotonically per entity. For deletion, retain a versioned tombstone long enough to avoid resurrecting a card during replay.',
    ],
    hints: [
      'The values that select the feed belong in the dependency list. The array being updated belongs inside a functional setter.',
      'Read the new snapshot when the effect runs, then define one receive callback. Reject a foreign event before setRows. Find the matching id inside the updater and use the same callback reference for off.',
      'The setter appends a new issue and replaces existing issues only on a higher version. One effect owns setup and cleanup, so renders caused by events never resubscribe.',
    ],
    offRails:
      'Build a reconnect protocol using an initial snapshot plus a resume watermark. Simulate a disconnect during a burst of moves, then prove the hydrated board converges to the server state.',
    starter: `import {useEffect, useState} from 'react'
const listeners = new Map()
export const feed = {
  read:space => [{space,id:'A',version:1,lane:'open'}],
  on(space, fn) {
    if (!listeners.has(space)) listeners.set(space,new Set())
    listeners.get(space).add(fn)
  },
  off:(space,fn) => listeners.get(space)?.delete(fn),
  count:space => listeners.get(space)?.size || 0,
  emit:(space,row) => listeners.get(space)?.forEach(fn => fn(row))
}

function useBoard(space, feed) {
  const [rows,setRows] = useState([])
  useEffect(() => {
    setRows(feed.read(space))
    function receive(row) {
      setRows([...rows, row])
    }
    feed.on(space,receive)
  }, [])
  return rows
}

export default function Board({space='sky',source=feed}) {
  const rows = useBoard(space,source)
  return <section className="rounded-xl bg-slate-100 p-4">
    <h1 className="font-bold">PulseBoard · {space}</h1>
    <p className="mb-2 text-sm">Deliver a move, then replay an older event.</p>
    {rows.map(row =>
      <article className="mb-2 rounded-lg bg-white p-3"
        data-id={row.id} data-version={row.version} key={row.id}>
        {row.id} · {row.lane} · v{row.version}
      </article>)}
    {[3,2,4].map(v =>
      <button key={v} className="mb-2 mr-2 rounded bg-blue-700 px-3 py-2 text-sm text-white"
        onClick={() => source.emit(space,{space,id:'A',version:v,lane:v===2?'open':'done'})}>
        Send v{v}
      </button>)}
  </section>
}`,
    solution: [
      [
        '      setRows([...rows, row])',
        `      if (row.space !== space) return
      setRows(current => {
        const prev = current.find(c => c.id === row.id)
        if (!prev) return [...current,row]
        if (prev.version >= row.version) return current
        return current.map(c => c.id === row.id ? row : c)
      })`,
      ],
      [
        '  }, [])',
        `    return () => feed.off(space,receive)
  }, [space,feed])`,
      ],
    ],
    checks: [
      s(
        'A burst keeps the newest version per issue',
        `for(const [id,version] of [['A',5],['B',2],['A',4],['A',5]])api.feed.emit('sky',{space:'sky',id,version,lane:version>=5?'done':'open'});await until(()=>$('[data-id=B]')&&$('[data-id=A]')?.dataset.version==='5');return eq(all('article').map(x=>[x.dataset.id,x.dataset.version]),[['A','5'],['B','2']])&&text('[data-id=A]').includes('done')&&api.feed.count('sky')===1`,
      ),
      s(
        'An event tagged with another workspace is discarded',
        `const before=text('section');api.feed.emit('sky',{id:'X',space:'bay',version:15,lane:'other'});await delay(20);return eq(text('section'),before)`,
      ),
      s(
        'Switching boards cancels the old subscription and replaces the snapshot',
        `await render({space:'bay'});await until(()=>$('[data-id=A]')?.dataset.version==='1');return api.feed.count('sky')===0&&api.feed.count('bay')===1&&all('article').length===1&&$('[data-id=A]').dataset.version==='1'`,
      ),
      s(
        'Changing the feed handles frozen snapshots and unmount frees all listeners',
        `let active=new Set(),adds=0;const source={read:()=>Object.freeze([Object.freeze({id:'T',version:1,space:'bay',lane:'open'})]),on:(k,f)=>{adds++;active.add(f)},off:(k,f)=>active.delete(f)};await render({space:'bay',source});await until(()=>$('[data-id=T]'));active.forEach(fn=>fn({id:'T',version:2,space:'bay',lane:'done'}));const ok=await until(()=>$('[data-id=T]')?.textContent.includes('done'));unmount();return eq({updated:ok,previous:api.feed.count('bay'),listeners:active.size,adds},{updated:true,previous:0,listeners:0,adds:1})`,
      ),
    ],
  }),
]

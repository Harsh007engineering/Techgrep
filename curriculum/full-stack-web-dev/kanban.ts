import { lesson, check as c, scenario as s } from './author'
import { pulse } from './projects'
export const kanban = [
  lesson({
    day: 80,
    project: pulse(4),
    title: 'Make Kanban moves optimistic',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { index: true, inspect: 'optimistic' },
    brief:
      'Dragging an issue feels slow. When one move fails, the board currently loses every other successful change.',
    goal: 'Wire native drag and drop and the Move button to move(id, lane). Move the card immediately, block duplicate writes for that card until save settles, and on failure return only that card to its prior lane. Announce the failure in role="alert". Keep distinct cards movable concurrently.',
    experiment:
      'Reject a temporary count change. Then edit a draft and reverse the list using index keys. Which issue identity should rollback follow?',
    predict: [
      'Two cards move. The second succeeds before the first fails. What happens if you restore an entire board snapshot?',
      'You undo the second move too',
      'React merges both snapshots by key',
      0,
      'A state setter replaces the supplied value. Restore only the failed card using a functional updater against the latest board. Keys affect reconciliation, not merging.',
    ],
    under: [
      'An optimistic move applies a local prediction and retains the minimum information needed to undo it. A pending set tracks the identities of in-flight writes while each async invocation remembers its original lane.',
      'Use the Move control to test keyboard access. In this preview issue A fails after a short delay. Move B during that delay. If both return, the rollback captured a stale array. If duplicates arrive, check when your pending guard is set.',
      'For cross-tab collaboration, include a version in the write. If a newer server update wins, reconcile from the authoritative result instead of rolling back a stale local prediction.',
    ],
    hints: [
      'One task should be the unit of both the lock and the rollback. Leave every unrelated card alone.',
      'Use a ref holding a Set of ids. Read the original lane, guard repeated saves, update with setCards(previous => previous.map(...)) before awaiting, then undo by id inside catch. Read text/plain in the drop event.',
      'A ref guards rapid repeat input immediately. finally releases the id on both outcomes. Preventing dragover’s default makes the lane a valid drop target. The existing button reuses the same policy.',
    ],
    offRails:
      'Extend the board to three lanes and add keyboard navigation between them. Preserve focus when a card changes columns and reconcile an edit from a second tab while a move is pending.',
    starter: `import {useRef, useState} from 'react'
async function demoSave(id) {
  await new Promise(resolve => setTimeout(resolve, 900))
  if (id === 'A') throw Error('Conflict')
}
const initial = [
  {id:'A', title:'Audit form labels', lane:'open'},
  {id:'B', title:'Review query plan', lane:'open'}
]
export default function Board({save=demoSave}) {
  const [cards,setCards] = useState(initial)
  const [error,warn] = useState('')
  const pending = useRef(new Set())

  async function move(id,lane) {
    try {
      await save(id,lane)
      setCards(cards.map(c => c.id === id ? {...c,lane} : c))
    } catch {
      setCards(initial)
    }
  }
  function drop(e,lane) {
    e.preventDefault()
  }

  return <main>
    <h1 className="mb-3 text-lg font-bold">PulseBoard · Sprint 7</h1>
    <p className="mb-3 text-xs">Drag a card or use Move. A will fail once per attempt.</p>
    <div className="grid grid-cols-2 gap-2">
      {['open','done'].map(lane =>
        <section key={lane} data-lane={lane} className="rounded-xl bg-slate-100 p-2"
          onDragOver={e => e.preventDefault()} onDrop={e => drop(e,lane)}>
          <h2 className="p-1 text-sm font-bold capitalize">{lane}</h2>
          {cards.filter(c => c.lane === lane).map(c =>
            <article className="mt-2 cursor-grab rounded-lg bg-white p-3 text-sm shadow-sm"
              key={c.id} data-id={c.id} draggable
              onDragStart={e => e.dataTransfer.setData('text/plain',c.id)}>
              <b>{c.id}</b> · {c.title}
              <button className="mt-3 block font-semibold text-blue-700"
                onClick={() => move(c.id,lane === 'open' ? 'done' : 'open')}>Move</button>
            </article>)}
        </section>)}
    </div>
    {error && <p role="alert" className="mt-2 text-red-700">{error}</p>}
  </main>
}`,
    solution: [
      [
        `    try {
      await save(id,lane)
      setCards(cards.map(c => c.id === id ? {...c,lane} : c))
    } catch {
      setCards(initial)
    }`,
        `    const card = cards.find(c => c.id === id)
    if (!card || card.lane === lane || pending.current.has(id)) return
    pending.current.add(id)
    warn('')
    const put = target => setCards(rows =>
      rows.map(c => c.id === id ? {...c,lane:target} : c))
    put(lane)
    try {
      await save(id,lane)
    } catch {
      put(card.lane)
      warn('Move failed for ' + id + '. Try again.')
    } finally {
      pending.current.delete(id)
    }`,
      ],
      [
        '    e.preventDefault()',
        "    e.preventDefault()\n    move(e.dataTransfer.getData('text/plain'),lane)",
      ],
    ],
    checks: [
      s(
        'A native drag transfers the card id and persists its destination',
        `const writes=[];await render({key:'drag',save:async(...args)=>writes.push(args)});const card=$('[data-id=A]'),lane=$('[data-lane=done]');const dataTransfer=new DataTransfer();const fire=(node,type)=>node.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer}));fire(card,'dragstart');const accepts=!fire(lane,'dragover');fire(lane,'drop');await until(()=>lane.querySelector('[data-id=A]'));return accepts&&!!lane.querySelector('[data-id=A]')&&eq(writes,[['A','done']])`,
      ),
      s(
        'A card moves before the network settles and ignores repeats',
        `let resolve,n=0;await render({key:'slow',save:()=>{n++;return new Promise(r=>resolve=r)}});await click('[data-id=A] button');const visible=!!$('[data-lane=done] [data-id=A]');await click('[data-id=A] button');resolve();await delay(12);return visible&&n===1`,
      ),
      s(
        'One rejection rolls back A without reversing B',
        `let reject;await render({key:'overlap',save:id=>id==='A'?new Promise((_,r)=>reject=r):Promise.resolve()});await click('[data-id=A] button');await click('[data-id=B] button');reject(Error('offline'));await until(()=>$('[role=alert]')&&$('[data-lane=open] [data-id=A]'));return !!$('[data-lane=open] [data-id=A]')&&!!$('[data-lane=done] [data-id=B]')&&!!text('[role=alert]')`,
      ),
      s(
        'A failed move can be retried from the keyboard control',
        `let n=0;await render({key:'retry',save:async()=>{if(++n===1)throw Error('busy')}});await click('[data-id=B] button');if(!await until(()=>$('[data-lane=open] [data-id=B] button:enabled')&&$('[role=alert]')))return false;await click('[data-id=B] button');return n===2&&await until(()=>$('[data-lane=done] [data-id=B]'))`,
      ),
      c(
        'The two drop zones remain available on a narrow screen',
        `all('[data-lane]').length===2&&document.documentElement.scrollWidth<=innerWidth&&all('[data-id]').every(el=>el.draggable&&el.querySelector('button'))`,
        360,
      ),
    ],
  }),
]

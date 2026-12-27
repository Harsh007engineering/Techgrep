import { lesson, scenario as s } from './author'
import { beacon } from './projects'
const fold = `const play=bits=>bits.reduce((state,n,i)=>api.transition(state,{seq:i+1,ok:!!n}),api.initial);`
export const incidents = [
  lesson({
    day: 87,
    project: beacon(4),
    title: 'Stop flapping incident alerts',
    style: 'Incident',
    runner: 'react',
    xray: 'react',
    preset: { functional: true },
    brief:
      'A single lost packet pages the on-call engineer. Duplicate samples also create duplicate outage notifications.',
    goal: 'Implement the pure reducer transition(state, sample). Ignore seq values at or below last. Move from up to down after three consecutive failures, then back up after two consecutive successes. Track the current opposing streak in run and reset it on agreement or transition. Append {seq, type:"opened" or "resolved"} only on status changes.',
    experiment:
      'Queue a delayed vote alongside an immediate one. Compare functional updates with stale values. Decide where a new sample must read the preceding streak.',
    predict: [
      'An open incident receives success, failure, success. What should the monitor report?',
      'Resolved, since it saw two successes',
      'Still down with a recovery streak of one',
      1,
      'The intervening failure resets the recovery streak. Different opening and closing thresholds dampen rapid changes without discarding evidence of a sustained outage.',
    ],
    under: [
      'A finite state machine combines a stable status and a counter for opposing evidence. A reducer receives the previous state and one ordered event. Notifications are an output of crossing a threshold, not of remaining in a state.',
      'Track seq, status and run after every click. Try replaying the same sequence. If two identical failures count twice, compare the cursor before changing any counters. Freeze the incoming state to find accidental mutation.',
      'State transitions are useful event boundaries. Persist the new state and a notification record together, then let a separate dispatcher handle delivery retries. Choose thresholds according to the speed and cost of an alert.',
    ],
    hints: [
      'Only an observation that contradicts the current status can move the streak toward a transition.',
      'Return state immediately for older samples. When status is up, an unhealthy sample adds one. When down, a healthy one adds one. Reset run on agreement and compare against the appropriate threshold.',
      'A transition flips status, zeros the opposing streak and appends one immutable event at that sample’s sequence. Otherwise only the cursor and counter change.',
    ],
    offRails:
      'Add a maintenance window without losing samples. Define whether recovery evidence gathered during maintenance counts toward the next transition. Document and test your decision.',
    starter: `import {useReducer} from 'react'
export const initial = {status:'up',run:0,last:0,events:[]}

export function transition(state,{seq,ok}) {
  const status = ok ? 'up' : 'down'
  const event = {seq,type:ok?'resolved':'opened'}
  return {status,run:0,last:seq,events:[...state.events,event]}
}

export default function Timeline() {
  const [state,send] = useReducer(transition,initial)
  const sample = ok => send({seq:state.last+1,ok})
  return <main className="rounded-xl border border-slate-200 p-4">
    <header className="flex items-center justify-between">
      <b>BeaconWatch · API</b>
      <output className={state.status==='up'?'text-emerald-700':'text-red-700'}>
        {state.status}
      </output>
    </header>
    <p className="my-3 text-sm">Sample {state.last} · Opposing streak {state.run}</p>
    <button id="fail" className="mr-2 rounded-md bg-red-100 px-3 py-2 text-red-800"
      onClick={() => sample(false)}>Failure</button>
    <button id="ok" className="rounded-md bg-green-100 px-3 py-2 text-green-800"
      onClick={() => sample(true)}>Success</button>
    <ol aria-live="polite" className="mt-3">
      {state.events.map(e => <li key={e.seq}>#{e.seq} · Incident {e.type}</li>)}
    </ol>
  </main>
}`,
    solution: [
      [
        `  const status = ok ? 'up' : 'down'
  const event = {seq,type:ok?'resolved':'opened'}
  return {status,run:0,last:seq,events:[...state.events,event]}`,
        `  if (seq <= state.last) return state
  const up = state.status === 'up'
  const run = up === ok ? 0 : state.run + 1
  if (run < (up ? 3 : 2)) return {...state,last:seq,run}
  const status = up ? 'down' : 'up'
  const event = {seq,type:up?'opened':'resolved'}
  return {status,run:0,last:seq,events:[...state.events,event]}`,
      ],
    ],
    checks: [
      s(
        'Two failures followed by recovery do not open an incident',
        fold + `return eq(play([0,0,1,0]),{status:'up',run:1,last:4,events:[]})`,
      ),
      s(
        'A sustained outage opens once even with further failures',
        fold + `return eq(play([0,0,0,0,0]),{status:'down',run:0,last:5,events:[{seq:3,type:'opened'}]})`,
      ),
      s(
        'A broken recovery streak resets and a later outage can reopen',
        fold +
          `return eq(play([0,0,0,1,0,1,1,0,0,0]).events,[{seq:3,type:'opened'},{seq:7,type:'resolved'},{seq:10,type:'opened'}])`,
      ),
      s(
        'Replayed or late samples cannot mutate a frozen snapshot',
        `const old=Object.freeze({status:'up',run:2,last:18,events:Object.freeze([])});for(const seq of [18,12])if(!eq(api.transition(old,{seq,ok:false}),old))return false;return eq(api.transition(old,{seq:21,ok:false}).events,[{seq:21,type:'opened'}])&&old.events.length===0`,
      ),
      s(
        'The interactive timeline reflects each change of status',
        `for(let i=0;i<3;i++)await click('#fail');if(text('output')!=='down'||all('li').length!==1)return false;await click('#ok');await click('#ok');return text('output')==='up'&&all('li').length===2&&text('li:last-child').includes('resolved')`,
      ),
    ],
  }),
]

import { lesson, scenario as s } from './author'
import { beacon } from './projects'
const fixture = `const a={id:'a',target:'api',interval:15,enabled:true},b={id:'b',target:'docs',interval:60,enabled:true},out=[];`
export const worker = [
  lesson({
    day: 85,
    project: beacon(2),
    title: 'Bound the health-check loop',
    style: 'Refactor',
    runner: 'node',
    xray: 'loop',
    preset: { scene: 4 },
    brief:
      'A slow target now receives overlapping probes from the monitoring loop. One rejected check also cancels the rest of the batch.',
    goal: 'Repair createWorker. Each tick(rows, nowMs) should concurrently probe enabled, due targets once per id, and skip in-flight work. Schedule the next check from the start time using interval seconds. Pass probe(target, signal), abort a slow probe after timeoutMs, clear timers, and record one {id, at, ok} per attempt. Only 2xx responses count as up.',
    experiment:
      'Run Stale response slowly. Compare initiation and completion order. Decide when to mark a monitor as busy so a second scheduler tick cannot start a duplicate.',
    predict: [
      'When should a worker add an id to its in-flight set?',
      'After awaiting the probe',
      'Before the first await',
      1,
      'A function can be entered again while its earlier promise is pending. The synchronous portion must reserve work before yielding control to a different tick.',
    ],
    under: [
      'A scheduler supplies the current time and a monitor snapshot. The worker decides eligibility, owns a per-attempt timeout and records a sample. This lab injects a cooperative probe that rejects when its AbortSignal fires.',
      'Try calling tick twice without waiting between calls. Observe how many probes started before resolving either one. Always clear the timer and remove the lock even when the probe rejects or a response is unhealthy.',
      'A process-local set only coordinates one worker. Distributed schedulers usually need leases or a durable queue and an idempotency key for samples. Use a monotonic clock for elapsed duration.',
    ],
    hints: [
      'Track next eligibility and current ownership separately. An overdue task can still be running.',
      'Create a Map and Set inside createWorker. Filter inside map before the first await. Multiply seconds by 1000, then use an AbortController and setTimeout around each individual probe.',
      'A surrounding Promise.all waits for the selected jobs. Each probe handles its own failure and releases its own resources in finally, so one offline service cannot erase a healthy neighbor.',
    ],
    offRails:
      'Introduce a bounded pool with three simultaneous probes across all services. Inject a scheduler and write a deterministic test proving no target starves when one service frequently times out.',
    starter: `export function createWorker(probe, record, timeoutMs = 5000) {
  return async function tick(rows, nowMs) {
    await Promise.all(rows.map(async row => {
      const status = await probe(row.target)
      record({id:row.id, at:nowMs, ok:status < 500})
    }))
  }
}

// The host supplies the scheduler and approved probe implementation.
export function start(tick, getRows) {
  const timer = setInterval(() => tick(getRows(),Date.now()),1000)
  return () => clearInterval(timer)
}`,
    solution: [
      [
        '  return async function tick',
        `  const active = new Set()
  const next = new Map()
  return async function tick`,
      ],
      [
        `      const status = await probe(row.target)
      record({id:row.id, at:nowMs, ok:status < 500})`,
        `      const {id,target,interval,enabled} = row
      if (!enabled || active.has(id) || nowMs < (next.get(id) ?? 0)) return
      active.add(id)
      next.set(id, nowMs + interval * 1000)
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(),timeoutMs)
      let ok = false
      try {
        const status = await probe(target,controller.signal)
        ok = status >= 200 && status < 300
      } catch {
        ok = false
      } finally {
        clearTimeout(timer)
        active.delete(id)
      }
      record({id,at:nowMs,ok})`,
      ],
    ],
    example:
      fixture +
      `const tick=api.createWorker(async key=>key==='api'?200:503,r=>out.push(r));for(const t of [0,1000,15000])await tick([a,b],t);return out`,
    checks: [
      s(
        'The due boundary uses seconds and respects a paused service',
        fixture +
          `const tick=api.createWorker(async()=>204,r=>out.push(r));for(const t of [0,14999,15000])await tick([a,{...b,enabled:false}],t);return eq(out,[{id:'a',at:0,ok:true},{id:'a',at:15000,ok:true}])`,
      ),
      s(
        'Independent jobs overlap but the same monitor has a single owner',
        fixture +
          `const calls=[];let finish;const hold=new Promise(r=>finish=r);const tick=api.createWorker(async name=>{calls.push(name);await hold;return 200},r=>out.push(r));const jobs=[tick([a,b],0),tick([a],20000)];await delay(8);const started=[...calls];finish();await Promise.all(jobs);return eq(started.sort(),['api','docs'])&&out.length===2`,
      ),
      s(
        'A rejected check does not hide its sibling or poison a retry',
        fixture +
          `let first=true;const tick=api.createWorker(async key=>{if(key==='api'&&first)throw Error('down');return key==='docs'?299:200},r=>out.push(r));await tick([a,b],0);first=false;await tick([a],15000);return eq(out.sort((x,y)=>x.at-y.at||x.id.localeCompare(y.id)).map(x=>[x.id,x.ok]),[['a',false],['b',true],['a',true]])`,
      ),
      s(
        'An overdue probe is aborted once and the next interval can recover',
        fixture +
          `let aborted=0;const tick=api.createWorker((key,signal)=>new Promise((resolve,reject)=>{if(aborted)return resolve(200);signal.addEventListener('abort',()=>{aborted++;reject(Error('slow'))})}),r=>out.push(r),12);await Promise.race([tick([a],0),delay(150)]);await Promise.race([tick([a],15000),delay(150)]);return aborted===1&&eq(out.map(r=>r.ok),[false,true])`,
      ),
      s(
        'A completed probe’s timer never fires and only 2xx succeeds',
        fixture +
          `const signals=[];const tick=api.createWorker(async (key,signal)=>{signals.push(signal);return key==='api'?301:404},r=>out.push(r),8);await tick([a,b],0);await delay(25);return eq(out.map(x=>x.ok),[false,false])&&signals.every(s=>s.aborted===false)`,
      ),
    ],
  }),
]

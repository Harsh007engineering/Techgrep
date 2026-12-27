import { lesson, check as c, scenario as s } from './author'
import { beacon } from './projects'
const post = `const submit=(extra={},auth=true)=>http('POST','/samples',{service:'Docs',seq:2,ok:false,ms:900,...extra},auth?{'x-demo-worker':'local'}:{});`
export const beaconRelease = [
  lesson({
    day: 90,
    project: beacon(7),
    title: 'Release the incident status console',
    style: 'Integration',
    runner: 'mern',
    xray: 'http',
    preset: { method: 'POST', auth: 'guest' },
    brief:
      'BeaconWatch is ready for its final release review. Replayed samples distort uptime and the public view leaks private probe details.',
    goal: 'Guard POST /samples with the supplied demo worker identity (401) and schema (422). Reject seq at or below the latest for that service (409). Store accepted rows and return 201. Publish one change after each write. GET /status must return only {service, checks, uptime, status} sorted by service. Use the supplied incident reducer. Refresh React on every change and unsubscribe on unmount.',
    experiment:
      'Compare a guest write with an authenticated POST in the tracer. In Studio simulate three API failures, a repeated packet and two recoveries. Compare the counts, uptime and incident badge.',
    predict: [
      'A duplicate sample has a valid shape and valid worker identity. Should it change the status page?',
      'No, because it was already accounted for',
      'Yes, because it passed authentication',
      0,
      'Authentication establishes who sent a packet. Sequence checks establish whether this service has already processed it. Reject a replay before storage, incident reduction or notification.',
    ],
    under: [
      'This release connects a local worker to Express, a document collection and a public React view. The supplied state machine consumes each service’s samples in order. The event bus carries an invalidation signal so the UI reads the same sanitized API as other clients.',
      'First verify list shape before generating failures. Watch one service while a second submits the same sequence number. Compare HTTP status, stored sample count and event count. Verify a fresh GET after a rejected attempt.',
      'A durable service should enforce sequence constraints atomically and couple event publication to the write. Keep worker credentials outside the public frontend. Here the worker and client share one sandbox solely to exercise the complete path.',
    ],
    hints: [
      'Keep the trusted worker boundary separate from the public projection. Handle each rejection before advancing state or publishing an event.',
      'Use sample.safeParse, then find the latest seq in that service. Aggregate by service with $avg of 1 or 0 and $sum:1, sort, map to the four public fields and call health(service). Subscribe the effect to change and clean up the same callback.',
      'The version check is scoped to each service. The write happens before emission so a refresh sees the new data. Only the public projection crosses the read boundary and React reuses it for first load and future changes.',
    ],
    offRails:
      'Start the BeaconWatch kit locally. Run a complete incident drill, record detection and recovery times, restart the service mid-incident, and write a short postmortem. Extend the outbox to support a second receiver without coupling it to the public dashboard.',
    starter: `import {useState,useEffect} from 'react'
import express from 'express'
import {EventEmitter} from 'node:events'
import {aggregate} from 'mingo'
import {z} from 'zod'
import {send} from 'lab:http'

export const app = express()
app.use(express.json())
export const bus = new EventEmitter()
export const samples = ['API','Docs'].map(service =>
  ({service,seq:1,ms:40,ok:true,internal:'worker-7'}))
const sample = z.strictObject({
  service:z.enum(['API','Docs']), seq:z.number().int().positive(),
  ok:z.boolean(), ms:z.number().nonnegative()
})
function health(service) {
  let up = true, run = 0
  for (const row of samples.filter(r => r.service === service)) {
    run = up === row.ok ? 0 : run + 1
    if (run === (up ? 3 : 2)) { up = !up; run = 0 }
  }
  return up ? 'Operational' : 'Incident'
}

app.post('/samples',(req,res) => {
  samples.push({...req.body,internal:'worker-7'})
  res.sendStatus(200)
})
app.get('/status',(req,res) => {
  res.json(samples)
})

// These controls represent a separate, verified worker in this lab.
let cursor = 1
async function probe(ok,replay=false) {
  const seq = replay ? cursor : ++cursor
  await send(app,{
    method:'POST', path:'/samples',
    headers:{'x-demo-worker':'local'},
    body:{service:'API',seq,ok,ms:ok?45:950}
  })
}

export default function Console() {
  const [rows,set] = useState([])
  useEffect(() => {
    const reload = async () => {
      const r = await send(app,{method:'GET',path:'/status'})
      set(r.body)
    }
    reload()
  },[])
  return <main>
    <h1 className="text-xl font-bold">BeaconWatch</h1>
    <div className="my-3 grid gap-3 sm:grid-cols-2">
      {rows.map(r =>
        <article className="rounded-xl border border-slate-200 p-4 shadow-sm"
          key={r.service} data-service={r.service}>
          <h2 className="font-bold">{r.service}</h2>
          <p role="status" className={r.status==='Incident'?'text-red-700':'text-green-700'}>
            {r.status}
          </p>
          <output>{Number(r.uptime).toFixed(1)}% · {r.checks} {r.checks === 1 ? 'check' : 'checks'}</output>
        </article>)}
    </div>
    <div className="flex flex-wrap gap-2">
      <button id="fail" onClick={() => probe(false)}
        className="rounded-lg bg-red-100 p-2 text-red-800">Fail API</button>
      <button id="replay" onClick={() => probe(false,true)}
        className="rounded-lg bg-slate-100 p-2">Replay</button>
      <button id="recover" onClick={() => probe(true)}
        className="rounded-lg bg-emerald-100 p-2 text-emerald-800">Recover</button>
    </div>
  </main>
}`,
    solution: [
      [
        `  samples.push({...req.body,internal:'worker-7'})
  res.sendStatus(200)`,
        `  if (req.get('x-demo-worker') !== 'local') return res.sendStatus(401)
  const result = sample.safeParse(req.body)
  if (!result.success) return res.sendStatus(422)
  const row = result.data
  const last = samples.findLast(s => s.service === row.service)
  if (last && row.seq <= last.seq) return res.sendStatus(409)
  samples.push({...row,internal:'worker-7'})
  bus.emit('change')
  res.sendStatus(201)`,
      ],
      [
        '  res.json(samples)',
        `  const summary = aggregate(samples,[
    {$group:{
      _id:'$service', checks:{$sum:1},
      fraction:{$avg:{$cond:['$ok',1,0]}}
    }},
    {$sort:{_id:1}}
  ])
  res.json(summary.map(({_id,checks,fraction}) => ({
    service:_id, checks, uptime:fraction*100, status:health(_id)
  })))`,
      ],
      [
        '    reload()\n  },[])',
        `    bus.on('change',reload)
    reload()
    return () => bus.off('change',reload)
  },[])`,
      ],
    ],
    checks: [
      s(
        'Public JSON contains two summary rows and no worker metadata',
        `const r=await http('GET','/status');return r.status===200&&eq(r.body,['API','Docs'].map(service=>({service,checks:1,uptime:100,status:'Operational'})))`,
      ),
      s(
        'Unknown workers and invalid measurements have no side effects',
        post +
          `const before=structuredClone(api.samples);let count=0;const fn=()=>count++;api.bus.on('change',fn);try{const statuses=[];for(const [body,auth] of [[{},false],[{ms:-5},true],[{service:'other'},true],[{internal:'private'},true],[{ok:'yes'},true]])statuses.push((await submit(body,auth)).status);return eq(statuses,[401,422,422,422,422])&&eq(before,api.samples)&&count===0}finally{api.bus.off('change',fn)}`,
      ),
      s(
        'One Docs sample stores once and publishes once across retries',
        post +
          `let events=0;const fn=()=>events++;api.bus.on('change',fn);try{const codes=[];for(const seq of [2,2,1])codes.push((await submit({seq})).status);return eq(codes,[201,409,409])&&events===1&&api.samples.length===3}finally{api.bus.off('change',fn)}`,
      ),
      s(
        'Three failed API checks update both the HTTP report and live UI',
        `for(let i=0;i<3;i++)await click('#fail');await until(()=>$('[data-service=API] [role=status]')?.textContent==='Incident');const r=await http('GET','/status');return eq(r.body,[{service:'API',checks:4,uptime:25,status:'Incident'},{service:'Docs',checks:2,uptime:50,status:'Operational'}])&&text('[data-service=API] [role=status]')==='Incident'&&text('[data-service=API] output').includes('25.0%')`,
      ),
      s(
        'Replaying the last packet does not move the count or alert',
        `const a=text('main');const n=api.samples.length;await click('#replay');await delay(20);return eq(text('main'),a)&&api.samples.length===n`,
      ),
      s(
        'Recovery needs two successes and recomputes public uptime',
        `await click('#recover');await delay(25);if(text('[data-service=API] [role=status]')!=='Incident')return false;await click('#recover');await until(()=>$('[data-service=API] output')?.textContent.includes('6 checks'));return text('[data-service=API] [role=status]')==='Operational'&&text('[data-service=API] output')==='50.0% · 6 checks'`,
      ),
      s(
        'Leaving the page frees the live subscription',
        `const n=api.bus.listenerCount('change');unmount();return n===1&&api.bus.listenerCount('change')===0`,
      ),
      c(
        'The status dashboard fits a small viewport',
        `all('article').length===2&&all('article')[1].offsetTop>all('article')[0].offsetTop&&document.documentElement.scrollWidth<=innerWidth`,
        360,
      ),
    ],
  }),
]

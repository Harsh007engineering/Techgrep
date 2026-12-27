import { lesson, check as c, scenario as s } from './author'
import { pulse } from './projects'
const patch = `const move=(user,body={lane:'done',version:1},id='A')=>http('PATCH','/issues/'+id,body,{'x-demo-user':user});`
export const pulseRelease = [
  lesson({
    day: 83,
    project: pulse(7),
    title: 'Review a concurrent sprint release',
    style: 'Integration',
    runner: 'mern',
    xray: 'http',
    preset: { method: 'POST', auth: 'editor' },
    brief:
      'PulseBoard’s final review found a race between two tabs. A late click overwrites the newer move, then the badge reports success.',
    goal: 'Scope GET /issues and PATCH /issues/:id to the session’s space. Editors can set open or done with an integer version. Reject readers (403), bad changes (422), absent cards (404) and stale versions (409). Increment an accepted version once. On 409, show an alert and reload the authoritative board. Stack lanes below 640px and use two columns above it.',
    experiment:
      'Change the role in the tracer from editor to reader. In Studio, select “Move in another tab” and then move the same card here. Follow the rejected write back to the UI.',
    predict: [
      'Both tabs send a write for card A at version 1. The first increments it to 2. Which response should the second get?',
      '200 with a second increment',
      '409 with the newer state preserved',
      1,
      'Matching the expected version inside the update lets only one request consume it. A conflict gives the other tab a chance to refresh before the user makes a new decision.',
    ],
    under: [
      'The same browser sandbox runs a React client, an actual Express router and a disposable document collection. The lab:http adapter carries serialized requests through Express. A tab holds a snapshot while the database owns the current version.',
      'Compare the version displayed before and after an external move. Inspect a fresh GET after a stale PATCH. Include both space and id in the read and write filters, then include version only in the conditional write.',
      'A release test should follow a real user path across boundaries. Server checks protect every client. A clear conflict message and a fresh read keep users from retrying the same stale action indefinitely.',
    ],
    hints: [
      'The UI can be behind the database even if both look right on initial load. Reproduce the two-tab case before changing the code.',
      'Use req.member.space in GET and PATCH. Check the role, validate the lane and version, then updateOne with $set and $inc against the scoped version. Send 409 when no row changes. Read version from the card in the client.',
      'One guarded write protects the stored state. Both the success and conflict paths reload. Only a rejected edit sets an alert. The responsive grid begins as one column.',
    ],
    offRails:
      'Run the local PulseBoard kit in two tabs. Add a small activity history and a conflict comparison that lets an editor intentionally reapply their change against the newer version. Write a release note with the exact recovery steps.',
    starter: `import {useState,useEffect} from 'react'
import express from 'express'
import {find,updateOne} from 'mingo'
import {send} from 'lab:http'

export const app = express()
export const issues = [
  {space:'sky',id:'A',title:'Audit labels',lane:'open',version:1},
  {space:'sky',id:'B',title:'Test cursors',lane:'open',version:1},
  {space:'bay',id:'A',title:'Private budget',lane:'done',version:4}
]
const members = new Map([
  ['ada',{space:'sky',role:'editor'}],
  ['lee',{space:'sky',role:'reader'}],
  ['kim',{space:'bay',role:'editor'}]
])
app.use(express.json())
app.use((req,res,next) => {
  req.member = members.get(req.get('x-demo-user'))
  if (!req.member) return res.sendStatus(401)
  next()
})
app.get('/issues', (req,res) => {
  res.json(find(issues,{}).all())
})
app.patch('/issues/:id', (req,res) => {
  const {lane,version} = req.body || {}
  const key = {id:req.params.id}
  if (!find(issues,key).next()) return res.sendStatus(404)
  updateOne(issues,key,{$set:{lane}})
  res.json(find(issues,key).next())
})

// In-process transport, with a verified demo identity.
const request = (method,path,body) => send(app,{
  method,path,body,headers:{'x-demo-user':'ada'}
})
export default function Sprint() {
  const [cards,set] = useState([])
  const [message,notify] = useState('')
  const load = async () => set((await request('GET','/issues')).body)
  useEffect(() => { load() },[])
  async function move(card,otherTab=false) {
    const lane = card.lane === 'open' ? 'done' : 'open'
    const r = await request('PATCH','/issues/'+card.id,{lane})
    if (otherTab) return
    notify('')
    if (r.status === 200) await load()
  }

  return <main className="text-slate-800">
    <h1 className="text-lg font-bold">PulseBoard · Skyline</h1>
    <button id="other" className="my-3 text-sm text-blue-700"
      disabled={!cards.length} onClick={() => move(cards[0],true)}>
      Move in another tab
    </button>
    {message && <p role="alert" className="mb-2 text-amber-800">{message}</p>}
    <div id="lanes" className="grid grid-cols-2 gap-3">
      {['open','done'].map(lane =>
        <section key={lane} data-lane={lane} className="rounded-xl bg-slate-100 p-3">
          <h2 className="font-bold capitalize">{lane}</h2>
          {cards.filter(c => c.lane===lane).map(c =>
            <article key={c.space+c.id} data-id={c.id} className="mt-2 rounded-lg bg-white p-3 shadow-sm">
              <h3>{c.title}</h3>
              <small>v{c.version}</small>
              <button className="mt-2 block rounded-lg bg-blue-700 px-3 py-1 text-white"
                onClick={() => move(c)}>Move</button>
            </article>)}
        </section>)}
    </div>
  </main>
}`,
    solution: [
      ['find(issues,{}).all()', 'find(issues,{space:req.member.space}).all()'],
      [
        '  const key = {id:req.params.id}',
        `  if (req.member.role !== 'editor') return res.sendStatus(403)
  if (!['open','done'].includes(lane) || !Number.isInteger(version)) {
    return res.sendStatus(422)
  }
  const key = {space:req.member.space, id:req.params.id}`,
      ],
      [
        '  updateOne(issues,key,{$set:{lane}})',
        `  const changed = updateOne(issues,{...key,version},{
    $set:{lane}, $inc:{version:1}
  })
  if (!changed.modifiedCount) return res.sendStatus(409)`,
      ],
      ["'/issues/'+card.id,{lane}", "'/issues/'+card.id,{lane,version:card.version}"],
      [
        "    notify('')\n    if (r.status === 200) await load()",
        `    notify(r.status===409 ? 'Changed in another tab. Board refreshed.' : '')
    await load()`,
      ],
      ['grid grid-cols-2', 'grid grid-cols-1 sm:grid-cols-2'],
    ],
    checks: [
      s(
        'Private cards stay out of the list and the rendered board',
        `const r=await http('GET','/issues',undefined,{'x-demo-user':'kim'});return eq(r.body.map(c=>c.space),['bay'])&&all('article').length===2&&!text('main').includes('Private budget')&&eq((await http('GET','/issues')).status,401)`,
      ),
      s(
        'A reader, malformed change and missing id produce no writes',
        patch +
          `const old=structuredClone(api.issues);return (await move('lee')).status===403&&(await move('ada',{lane:'later',version:1})).status===422&&(await move('ada',{lane:'done',version:'1'})).status===422&&(await move('ada',undefined,'X')).status===404&&eq(api.issues,old)`,
      ),
      s(
        'A Bay move changes exactly one version and refuses a replay',
        patch +
          `const body={lane:'open',version:4};const r=await move('kim',body);const again=await move('kim',body);return r.status===200&&r.body.version===5&&r.body.lane==='open'&&again.status===409&&eq(api.issues.map(c=>c.version),[1,1,5])`,
      ),
      s(
        'The stale tab shows a conflict and reloads the winning move',
        `await click('#other');await delay(25);await click('[data-id=A] button');await until(()=>$('[role=alert]')&&$('[data-lane=done] [data-id=A]'));const a=api.issues[0];return !!text('[role=alert]')&&a.version===2&&a.lane==='done'&&text('[data-lane=done] [data-id=A] small')==='v2'`,
      ),
      s(
        'The next move uses the refreshed version and clears the alert',
        `await click('[data-id=A] button');await until(()=>$('[data-lane=open] [data-id=A] small')?.textContent==='v3');return !$('[role=alert]')&&api.issues[0].version===3&&text('[data-lane=open] [data-id=A] small')==='v3'`,
      ),
      c(
        'Both columns share a wide layout',
        `all('section')[0].offsetTop===all('section')[1].offsetTop&&all('section')[1].offsetLeft>all('section')[0].offsetLeft`,
      ),
      c(
        'Phone lanes stack without horizontal overflow',
        `all('section')[1].offsetTop>all('section')[0].offsetTop&&document.documentElement.scrollWidth<=innerWidth`,
        375,
      ),
    ],
  }),
]

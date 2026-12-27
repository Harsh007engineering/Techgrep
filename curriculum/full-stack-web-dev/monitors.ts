import { lesson, scenario as s } from './author'
import { beacon } from './projects'
const tools = `const send=(method,path,user='ada',body)=>http(method,path,body,{'x-demo-user':user});
const add=(user,patch={})=>send('POST','/monitors',user,{name:'  Catalog ',target:'api',interval:60,...patch});`
export const monitors = [
  lesson({
    day: 84,
    project: beacon(1),
    title: 'Open a safe monitor registry',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { method: 'POST' },
    request: {
      method: 'POST',
      path: '/monitors',
      body: { name: 'Public API', target: 'api', interval: 60 },
      headers: { 'x-demo-user': 'ada' },
    },
    brief:
      'BeaconWatch checks a fixed set of approved services. The first API prototype accepts arbitrary destinations and lets clients choose the owner.',
    goal: 'Implement monitor CRUD under /monitors. Require the demo identity. POST must accept only {name, target, interval}, trim the name, use an approved target, and require 15–3600 integer seconds. Return 201 with Location. List, read, patch and delete only the caller’s records. PATCH accepts just {enabled:boolean}. Use 422 for bad data, 404 for missing or foreign ids and 204 on deletion.',
    experiment:
      'Send a POST with a blank title in the tracer. Relate the validation hop to checking a target before a background worker ever sees it.',
    predict: [
      'Which API input is easier to constrain to an approved list of fictional services?',
      'A short target key resolved by the server',
      'A full URL supplied by each client',
      0,
      'A small allowlist of keys keeps the network destination in trusted configuration. The browser lab runs only local fixtures and never contacts those services.',
    ],
    under: [
      'The registry stores desired checks. A separate worker resolves a target key from configuration. The API validates both identity and shape before a record becomes eligible for scheduling.',
      'First create a valid record. Follow its Location in the API client, then switch the identity and try the same path. If PATCH accepts an owner field, check whether the schema strips unexpected keys instead of rejecting them.',
      'Pin destinations and apply outbound network controls in a production monitoring service. Bind identity to a verified session, authorize every resource operation and keep sensitive target details out of public status data.',
    ],
    hints: [
      'Validate narrowly on the way in, then scope every lookup to the verified principal. The owner field is supplied by the server.',
      'Use z.strictObject, z.enum, a trimmed nonempty name and z.number().int().min(15).max(3600). Resolve the item by user and id in app.param. Use a separate strict schema for PATCH.',
      'The registry generates string ids and returns a followable Location. A single scoped lookup protects all item routes, while strict create and update schemas reject unexpected fields.',
    ],
    offRails:
      'Extend the local kit with an operator-managed allowlist and a pause schedule. Write a decision table for which properties may appear on the private monitor, worker job and public status view.',
    starter: `import express from 'express'
import {z} from 'zod'
export const rows = []
let nextId = 1
const app = express()
app.use(express.json())
app.use((req,res,next) => {
  req.user = req.get('x-demo-user')
  if (!req.user) return res.sendStatus(401)
  next()
})

const targets = ['api','search','docs']
const create = z.object({
  name:z.string(),target:z.string(),interval:z.number()
})
app.post('/monitors', (req,res) => {
  const parsed = create.safeParse(req.body)
  if (!parsed.success) return res.sendStatus(422)
  const row = {id:String(nextId++), enabled:true, ...req.body}
  rows.push(row)
  res.json(row)
})
app.get('/monitors', (req,res) => res.json(rows))
app.param('id', (req,res,next,id) => {
  req.row = rows.find(r => r.id === id)
  if (!req.row) return res.sendStatus(404)
  next()
})
app.get('/monitors/:id', (req,res) => res.json(req.row))
app.patch('/monitors/:id', (req,res) => {
  Object.assign(req.row, req.body)
  res.json(req.row)
})
app.delete('/monitors/:id', (req,res) => {
  rows.pop()
  res.sendStatus(200)
})
export default app`,
    solution: [
      [
        `const create = z.object({
  name:z.string(),target:z.string(),interval:z.number()
})`,
        `const create = z.strictObject({
  name:z.string().trim().min(1),
  target:z.enum(targets),
  interval:z.number().int().min(15).max(3600)
})`,
      ],
      ['enabled:true, ...req.body', 'enabled:true, owner:req.user, ...parsed.data'],
      ['  res.json(row)', "  res.status(201).location('/monitors/'+row.id).json(row)"],
      ['res.json(rows)', 'res.json(rows.filter(r => r.owner === req.user))'],
      ['r.id === id', 'r.id === id && r.owner === req.user'],
      [
        '  Object.assign(req.row, req.body)',
        `  const change = z.strictObject({enabled:z.boolean()}).safeParse(req.body)
  if (!change.success) return res.sendStatus(422)
  req.row.enabled = change.data.enabled`,
      ],
      [
        '  rows.pop()\n  res.sendStatus(200)',
        '  rows.splice(rows.indexOf(req.row),1)\n  res.status(204).end()',
      ],
    ],
    checks: [
      s(
        'Only complete approved monitors within the schedule range are admitted',
        tools +
          `for(const patch of [{name:'  '},{target:'unlisted'},{interval:14},{interval:3601},{interval:22.5},{owner:'lee'}]){const r=await add('ada',patch);if(r.status!==422)return false}return api.rows.length===0&&(await http('GET','/monitors')).status===401`,
      ),
      s(
        'The created monitor belongs to its caller and has a usable Location',
        tools +
          `const r=await add('ada',{interval:15});api.uri=r.headers.location;return r.status===201&&eq(api.uri,'/monitors/'+r.body.id)&&r.body.name==='Catalog'&&r.body.enabled===true&&r.body.owner==='ada'&&eq((await send('GET',api.uri)).body,r.body)`,
      ),
      s(
        'A different account cannot discover, change or delete the first monitor',
        tools +
          `const b=await add('lee',{interval:3600,name:'Search',target:'search'});const list=await send('GET','/monitors','lee');const before=structuredClone(api.rows);for(const m of ['GET','PATCH','DELETE'])if((await send(m,api.uri,'lee',{enabled:false})).status!==404)return false;return b.status===201&&eq(list.body,[b.body])&&eq(api.rows,before)`,
      ),
      s(
        'An owner may pause a monitor without rewriting protected fields',
        tools +
          `for(const patch of [{enabled:'no'},{enabled:true,owner:'other'},{}])if((await send('PATCH',api.uri,'ada',patch)).status!==422)return false;const r=await send('PATCH',api.uri,'ada',{enabled:false});return r.status===200&&r.body.enabled===false&&(await send('GET',api.uri)).body.enabled===false`,
      ),
      s(
        'Removal is precise, empty and returns 404 when repeated',
        tools +
          `const a=await send('DELETE',api.uri);return a.status===204&&a.text===''&&(await send('DELETE',api.uri)).status===404&&eq(api.rows.map(x=>x.owner),['lee'])`,
      ),
    ],
  }),
]

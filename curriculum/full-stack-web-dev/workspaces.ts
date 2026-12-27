import { lesson, check as c, scenario as s } from './author'

import { pulse } from './projects'
const move = `const patch=(s,u,lane='done',extra={},id='7')=>http('PATCH','/spaces/'+s+'/issues/'+id,{lane,...extra},{'x-demo-user':u});`
export const workspaces = [
  lesson({
    day: 77,
    project: pulse(1),
    title: 'Scope the workspace switcher',
    style: 'Build from spec',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 0 },
    brief:
      'PulseBoard hosts several engineering teams. The switcher must show only active memberships and keep billing details off the wire.',
    goal: 'Implement listSpaces(spaces, members, userId) using a MongoDB pipeline. Select active memberships for this user, join on workspace, ignore dangling rows and return exactly {id, name, role} sorted by name. Read from the supplied arrays without mutating them.',
    experiment:
      'Change $match to {"shop":"Bay","paid":true} and inspect how many rows reach $unwind. Decide which collection should filter by membership first.',
    predict: [
      'What happens if a membership lookup joins by workspace but never filters by user?',
      'Every workspace disappears',
      'Other users’ memberships can appear',
      1,
      'A join matches all qualifying pairs. Begin with the current user’s active memberships so the remainder of the pipeline only enriches their accessible spaces.',
    ],
    under: [
      'A membership is an edge between a user and a workspace with a role on that edge. A user can own one workspace and read another. Starting from the edges lets one match remove every irrelevant relationship.',
      'Inspect the result immediately after $lookup. It is an array even for a unique match. Unwind before projecting fields and omit unmatched edges. Use an inclusion projection so new private fields stay private.',
      'Enforce a unique compound key on user and workspace. Recheck membership at each API boundary because hiding a workspace in the selector never revokes access to its routes.',
    ],
    hints: [
      'The result needs fields from two collections. Narrow the membership list first, then enrich each edge with a single workspace.',
      'Use $match on user and active. In Mingo, pass spaces directly as $lookup.from, join workspace to _id, then $unwind the joined array.',
      'An explicit projection drops the membership id and copies just the workspace id, name and role. Sorting after the join uses the human-readable name.',
    ],
    offRails:
      'Add expiring guest memberships. Inject a clock and test the exact expiration boundary, including what happens when a workspace is archived.',
    starter: `import { aggregate } from 'mingo'
export const spaces = [
  {_id:'sky', name:'Skyline', billing:'private'},
  {_id:'bay', name:'Bay Studio', billing:'private'}
]
export const members = [
  {user:'ada', workspace:'sky', role:'owner', active:true},
  {user:'ada', workspace:'bay', role:'reader', active:true},
  {user:'lee', workspace:'sky', role:'editor', active:true},
  {user:'lee', workspace:'bay', role:'owner', active:false}
]

export function listSpaces(spaces, members, userId) {
  return aggregate(members, [
    { $match: { active:true } }
  ])
}`,
    solution: [
      [
        '    { $match: { active:true } }',
        `    { $match: { user:userId, active:true } },
    { $lookup: {
      from:spaces, localField:'workspace',
      foreignField:'_id', as:'space'
    }},
    { $unwind:'$space' },
    { $project: {
      _id:0, id:'$space._id', name:'$space.name', role:1
    }},
    { $sort:{name:1} }`,
      ],
    ],
    example: `return api.listSpaces(api.spaces,api.members,'ada')`,
    checks: [
      c(
        'The owner sees a sorted list with a separate role in each space',
        `eq(api.listSpaces(api.spaces,api.members,'ada'),[{id:'bay',name:'Bay Studio',role:'reader'},{id:'sky',name:'Skyline',role:'owner'}])`,
      ),
      c(
        'A suspended relationship is invisible even when the user owns it',
        `eq(api.listSpaces(api.spaces,api.members,'lee'),[{id:'sky',name:'Skyline',role:'editor'}])`,
      ),
      c('A new user gets an empty switcher', `eq(api.listSpaces(api.spaces,api.members,'new'),[])`),
      s(
        'Orphans are skipped and private fields stay out of results',
        `const a=[{_id:'p',name:'Paris',ledger:21}],b=['p','retired'].map(workspace=>({_id:workspace,user:'d',role:'editor',workspace,active:true}));const copy=structuredClone([a,b]);return eq(api.listSpaces(a,b,'d'),[{id:'p',name:'Paris',role:'editor'}])&&eq([a,b],copy)`,
      ),
    ],
  }),
  lesson({
    day: 78,
    project: pulse(2),
    title: 'Protect issue transitions by role',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { auth: 'reader' },
    request: {
      method: 'PATCH',
      path: '/spaces/sky/issues/7',
      body: { lane: 'done' },
      headers: { 'x-demo-user': 'lee' },
    },
    brief:
      'A reviewer spotted a role check that trusts the browser. A reader can currently move a card by submitting a different role.',
    goal: 'Protect PATCH /spaces/:space/issues/:id. Require the supplied demo identity (401 if absent), authorize only editor or owner in that exact space (403 otherwise), and accept only lanes open, active or done (422). Return the updated issue or 404. Rejections must leave both workspaces untouched.',
    experiment:
      'Send a POST as a reader in the tracer. Compare its last hop with a guest and then an editor. Name the decision behind each response code.',
    predict: [
      'Ada owns Skyline but reads Bay. Which role grants a move in Bay?',
      'Only her role in Bay can grant it',
      'Her highest role in any space',
      0,
      'A workspace permission is scoped to a single relationship. A role attached to Skyline conveys no authority in Bay.',
    ],
    under: [
      'Authentication supplies a trusted principal. Authorization combines that principal, the specific resource and the intended action. This local header stands in for an already verified identity.',
      'Probe with the same issue id in two tenants. Request a viewer move while the body claims owner and compare both records before and after. Keep authorization ahead of resource lookup.',
      'A production service must establish identity itself, such as from a verified session. Apply the tenant predicate to every write and record who changed an issue, its prior state and the new state.',
    ],
    hints: [
      'A request body describes the requested change. Determine the caller’s privileges independently from membership records.',
      'Look up both user and workspace in roles. Return early for a missing principal or insufficient role, then include the path workspace in the issue lookup.',
      'By separating access checks from the lane allowlist and write, no rejected request can mutate a record. String ids may repeat between workspaces.',
    ],
    offRails:
      'Add an audit log and a per-workspace permission for restoring archived issues. Write a table of all role, action and workspace combinations before adding routes.',
    starter: `import express from 'express'
const app = express()
app.use(express.json())
// Demo identity represents a verified session.
const roles = [
  ['ada','sky','owner'], ['ada','bay','reader'],
  ['lee','sky','editor'], ['kim','bay','owner']
]
export const issues = [
  {space:'sky', id:'7', lane:'open'},
  {space:'bay', id:'7', lane:'active'}
]
function canMove(req, res, next) {
  const user = req.get('x-demo-user')
  if (req.body.role === 'reader') return res.sendStatus(403)
  next()
}
app.patch('/spaces/:space/issues/:id', canMove, (req,res) => {
  const {space,id} = req.params
  const item = issues.find(i => i.id === id)
  if (!item) return res.sendStatus(404)
  item.lane = req.body.lane
  res.json(item)
})
export default app`,
    solution: [
      [
        "  if (req.body.role === 'reader') return res.sendStatus(403)",
        `  if (!user) return res.sendStatus(401)
  const edge = roles.find(([u,s]) => u === user && s === req.params.space)
  if (!['editor','owner'].includes(edge?.[2])) return res.sendStatus(403)`,
      ],
      [
        '  const item = issues.find(i => i.id === id)',
        `  if (!['open','active','done'].includes(req.body?.lane)) return res.sendStatus(422)
  const item = issues.find(i => i.id === id && i.space === space)`,
      ],
    ],
    checks: [
      s(
        'Missing identity and missing membership are distinct failures',
        move +
          `const old=structuredClone(api.issues);return (await patch('sky','')).status===401&&(await patch('bay','lee')).status===403&&eq(api.issues,old)`,
      ),
      s(
        'A reader cannot promote a request to owner',
        move +
          `const old=structuredClone(api.issues);return (await patch('bay','ada','done',{role:'owner'})).status===403&&eq(api.issues,old)`,
      ),
      s(
        'Invalid transitions and unknown cards fail before any write',
        move +
          `const old=structuredClone(api.issues);return (await patch('sky','ada','hidden')).status===422&&(await patch('sky','lee','open',{},'0')).status===404&&eq(old,api.issues)`,
      ),
      s(
        'An authorized move targets one space even when ids collide',
        move +
          `const r=await patch('bay','kim','done');return r.status===200&&eq(r.body,{space:'bay',id:'7',lane:'done'})&&eq(api.issues.map(i=>i.lane),['open','done'])`,
      ),
      s(
        'An editor and owner can both move the Skyline issue',
        move +
          `return (await patch('sky','lee','active')).body.lane==='active'&&(await patch('sky','ada','done')).body.lane==='done'&&api.issues[0].lane==='done'`,
      ),
    ],
  }),
  lesson({
    day: 79,
    project: pulse(3),
    title: 'Stabilize the sprint backlog cursor',
    style: 'Refactor',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 3, index: true },
    brief:
      'The backlog skips cards whenever two issues share a timestamp. A bulk import just created a hundred ties.',
    goal: 'Return {items, next} from page(rows, space, limit, after). Use a MongoDB pipeline ordered by created descending, then _id descending, scoped to space. The next cursor is {created, id} for the final visible row if more exist, otherwise null. New inserts above the cursor must not displace the next page.',
    experiment:
      'Inspect $sort and the scan comparison. Toggle the index and reason about how a workspace equality prefix can bound a sorted range.',
    predict: [
      'A page ends at (9, "c"). Which tied issue belongs on the following page in descending order?',
      '(9, "d")',
      '(9, "b")',
      1,
      'The timestamp is equal, so the secondary key decides order. The next range includes smaller ids at time 9 and every older time.',
    ],
    under: [
      'A cursor stores a position in a total ordering. A timestamp alone is a partial ordering when ties occur. A unique second field lets the next query continue immediately after the last returned pair.',
      'Read limit plus one records and hide the extra row. If you set the cursor to the extra record, that issue will never be shown. Try inserting a newer card between reads to expose offset bugs.',
      'Support this query with {space:1, created:-1, _id:-1}. Use immutable keys, validate the decoded cursor and separately verify the current user’s access to the requested space.',
    ],
    hints: [
      'The after predicate is a union of two non-overlapping ranges. Both must remain within the chosen workspace.',
      'Add $or with created less than the cursor or equal created and _id less than after.id. Sort by both fields, then request limit + 1.',
      'The surplus row tells the client whether another page exists. The visible tail supplies the cursor so the surplus item is first next time.',
    ],
    offRails:
      'Add a previous-page cursor by reversing both the comparison and sort direction. Test ties at both ends of a page and inspect the query plan on a seeded MongoDB collection.',
    starter: `import { aggregate } from 'mingo'
export const backlog = [
  {_id:'b', created:9, space:'sky'},
  {_id:'d', created:9, space:'sky'},
  {_id:'c', created:9, space:'sky'},
  {_id:'a', created:6, space:'sky'},
  {_id:'z', created:8, space:'bay'}
]
export function page(rows, space, limit, after = null) {
  const range = after ? {created:{$lt:after.created}} : {}
  const batch = aggregate(rows, [
    {$match:{space,...range}},
    {$sort:{created:-1}},
    {$limit:limit}
  ])
  return {items:batch, next:null}
}`,
    solution: [
      [
        '{created:{$lt:after.created}}',
        `{$or:[
    {created:{$lt:after.created}},
    {created:after.created, _id:{$lt:after.id}}
  ]}`,
      ],
      ['{$sort:{created:-1}}', '{$sort:{created:-1,_id:-1}}'],
      ['{$limit:limit}', '{$limit:limit + 1}'],
      [
        '  return {items:batch, next:null}',
        `  const items = batch.slice(0,limit)
  const tail = items.at(-1)
  const next = batch.length > limit
    ? {created:tail.created, id:tail._id}
    : null
  return {items,next}`,
      ],
    ],
    example: `const first=api.page(api.backlog,'sky',2);return [first,api.page(api.backlog,'sky',2,first.next)]`,
    checks: [
      s(
        'Page one orders ties and exposes the last visible pair',
        `const a=api.page(api.backlog,'sky',2);return eq(a.items.map(x=>x._id),['d','c'])&&eq(a.next,{created:9,id:'c'})`,
      ),
      s(
        'A newer insert does not push tied rows out of the next range',
        `const rows=[...api.backlog,{space:'sky',created:15,_id:'e'}];const b=api.page(rows,'sky',2,{created:9,id:'c'});return eq(b.items.map(x=>x._id),['b','a'])&&eq(b.next,null)`,
      ),
      c(
        'Empty workspaces do not leak another tenant’s cursor',
        `eq(api.page(api.backlog,'missing',1),{items:[],next:null})`,
      ),
      s(
        'Walking an uneven backlog visits every issue exactly once',
        `const rows=Array.from({length:17},(_,i)=>({_id:String(100+i),created:i%3,space:'new'}));const copy=structuredClone(rows);let cursor=null,ids=[];for(let n=0;n<8;n++){const r=api.page(rows,'new',4,cursor);if(r.items.length>4)return false;ids.push(...r.items.map(x=>x._id));cursor=r.next;if(cursor===null)break}return eq(copy,rows)&&eq(ids,copy.sort((a,b)=>b.created-a.created||b._id.localeCompare(a._id)).map(x=>x._id))&&cursor===null`,
      ),
    ],
  }),
]

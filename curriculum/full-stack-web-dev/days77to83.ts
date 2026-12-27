import type { Lesson } from '../../src/types'
import { pulse } from './projects'

export const days77to83: Lesson[] = [
  {
    day: 77,
    project: pulse(1),
    title: 'PulseBoard 1 — Workspace memberships & switcher pipeline',
    kind: 'Capstone',
    xray: 'mongo',
    topics: ['MongoDB', 'Aggregation', 'Multi-Tenancy', 'Data Modeling'],
    minutes: 25,
    overview:
      'PulseBoard hosts several engineering teams inside one shared database, and every user can hold a different role in each workspace. In this opening capstone milestone you model team access as membership edge documents and write a MongoDB aggregation pipeline that builds a clean, sorted workspace switcher without leaking private billing fields or dangling records.',
    objectives: [
      'Model user-to-workspace relationships as edge documents carrying role and active flags.',
      'Filter active memberships for the current user before joining workspaces with $lookup.',
      'Use $unwind to flatten single joins and automatically discard orphaned memberships.',
      'Apply an inclusion $project so private or future fields never leak onto the API response.',
    ],
    prerequisites:
      'Comfort with MongoDB aggregation stages ($match, $lookup, $unwind, $project, $sort) and basic multi-tenant data modeling.',
    sections: [
      {
        heading: 'Why memberships live as edge documents',
        body: [
          'Beginners often store an array of member objects inside each workspace document, or an array of workspace IDs inside each user document. That shortcut quickly hurts once roles change, teams grow, or you need to query from both directions. Instead, treat each relationship as its own membership edge document containing { user, workspace, role, active }.',
          'With edge documents, Ada can be owner of Skyline and reader of Bay Studio without duplicating workspace metadata. Deactivating Lee in Bay Studio flips one boolean (active: false) while leaving his Skyline editor access untouched. In production MongoDB, back this collection with a unique compound index on { user: 1, workspace: 1 } so a user can never accidentally receive two conflicting roles in the same space.',
        ],
        table: {
          columns: ['Field', 'Purpose', 'Example'],
          rows: [
            ['user', 'User identifier on the left side of the edge', "'ada'"],
            ['workspace', 'Workspace _id on the right side of the edge', "'sky'"],
            ['role', 'Permission scoped strictly to this pair', "'owner' | 'editor' | 'reader'"],
            ['active', 'Soft revocation flag for suspended access', 'true | false'],
          ],
        },
      },
      {
        heading: 'Narrow first with $match before calling $lookup',
        body: [
          'Every aggregation pipeline runs faster and stays easier to reason about when you cut down the working set as early as possible. If you ran $lookup across all memberships first and filtered by user afterward, MongoDB would join rows belonging to completely unrelated tenants—wasting work and risking accidental data leaks if a filter is later refactored.',
          'Starting from the members collection with { $match: { user: userId, active: true } } guarantees that only this user’s active edges enter the join. Suspended relationships disappear immediately, even if the suspended row had role: "owner".',
        ],
        code: {
          label: 'Filtering edges before joining workspaces',
          language: 'js',
          source: `const pipeline = [
  { $match: { user: userId, active: true } },
  {
    $lookup: {
      from: spaces,
      localField: 'workspace',
      foreignField: '_id',
      as: 'space',
    },
  },
]`,
          explanation:
            'In Mingo (used in the browser lab), from receives the spaces array directly. In real MongoDB with Mongoose or the native driver, from is the collection name string such as "spaces".',
        },
      },
      {
        heading: 'Flatten with $unwind and protect private fields with $project',
        body: [
          'Even though workspace _id values are unique, $lookup always returns an array in the target field (space: [{ _id, name, billing }]). If a workspace was deleted or archived while an edge still pointed to it, $lookup produces an empty array: space: [].',
          'Passing "$space" to $unwind does two useful jobs at once. First, it unwraps the one-element array so downstream stages can reference "$space._id" and "$space.name" cleanly. Second, by default $unwind drops documents whose array is empty—silently skipping orphaned memberships instead of crashing or emitting half-blank switcher items.',
          'Finally, finish with an inclusion projection that sets _id: 0 and names only the exact keys the switcher expects: id, name, and role. An inclusion allowlist beats an exclusion list ({ billing: 0 }) because when a teammate adds a new field like ledger or stripeCustomerId next quarter, an exclusion list accidentally exposes it while an inclusion list keeps it private automatically.',
        ],
        points: [
          'Sort by { name: 1 } after $project so the UI displays "Bay Studio" before "Skyline" in predictable alphabetical order.',
          'Read from the supplied spaces and members arrays without mutating them, returning a brand-new result array.',
          'Remember the security boundary: hiding a workspace from the switcher is only UX. Every API route must still recheck membership on the server.',
        ],
      },
    ],
    workedExample: {
      title: 'Trace Ada’s workspace switcher step by step',
      scenario:
        'Given two workspaces (sky with billing: "private", bay with billing: "private") and four membership edges, compute listSpaces(spaces, members, "ada") plus verify orphan removal.',
      steps: [
        {
          label: 'Start from active edges for Ada',
          detail:
            'Lee’s edges and any inactive records are removed immediately, leaving two edges for Ada.',
          code: `{ $match: { user: userId, active: true } }`,
          language: 'js',
        },
        {
          label: 'Join matching workspace documents',
          detail:
            'Each edge attaches its workspace inside a space array. A dangling workspace id yields space: [].',
          code: `{ $lookup: { from: spaces, localField: 'workspace', foreignField: '_id', as: 'space' } }`,
          language: 'js',
        },
        {
          label: 'Unwind and drop orphan edges',
          detail:
            'Flattening removes the array wrapper and discards any edge whose space array is empty.',
          code: `{ $unwind: '$space' }`,
          language: 'js',
        },
        {
          label: 'Project the allowlist and sort by name',
          detail:
            'Drop the membership _id, rename space._id to id, keep role, exclude billing/ledger, and sort ascending by name.',
          code: `{ $project: { _id: 0, id: '$space._id', name: '$space.name', role: 1 } },\n{ $sort: { name: 1 } }`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete listSpaces function',
        language: 'js',
        source: `import { aggregate } from 'mingo'

export function listSpaces(spaces, members, userId) {
  return aggregate(members, [
    { $match: { user: userId, active: true } },
    {
      $lookup: {
        from: spaces,
        localField: 'workspace',
        foreignField: '_id',
        as: 'space',
      },
    },
    { $unwind: '$space' },
    {
      $project: {
        _id: 0,
        id: '$space._id',
        name: '$space.name',
        role: 1,
      },
    },
    { $sort: { name: 1 } },
  ])
}`,
      },
      result:
        'For "ada" it returns [{ id: "bay", name: "Bay Studio", role: "reader" }, { id: "sky", name: "Skyline", role: "owner" }]. For "lee" his inactive owner edge on Bay Studio is omitted. For a brand-new user it returns [].',
    },
    mistakes: [
      {
        title: 'Filtering active without filtering user',
        why: 'Every user’s active memberships enter $lookup, exposing workspaces belonging to other teams.',
        wrong: `{ $match: { active: true } }`,
        right: `{ $match: { user: userId, active: true } }`,
        language: 'js',
        fix: 'Scope $match to both the authenticated userId and active: true before any join stage.',
      },
      {
        title: 'Using an exclusion projection to hide billing',
        why: 'New sensitive fields such as ledger or invoiceEmail will leak automatically because they were not listed for exclusion.',
        wrong: `{ $project: { 'space.billing': 0 } }`,
        right: `{ $project: { _id: 0, id: '$space._id', name: '$space.name', role: 1 } }`,
        language: 'js',
        fix: 'Switch to an explicit inclusion projection listing only public switcher keys and suppressing _id.',
      },
    ],
    recap: [
      'Represent multi-tenant access as { user, workspace, role, active } edge documents with a unique { user, workspace } index.',
      'Always place $match on user and active before $lookup so other users’ edges are never joined.',
      'Use $unwind to flatten the array returned by $lookup and drop orphaned references automatically.',
      'Prefer inclusion $project allowlists so private fields like billing and future internal fields stay off the wire.',
      'Treat the switcher as navigation UI only; enforce membership again on every backend route.',
    ],
    tasks: [
      {
        title: 'Audit PulseBoard’s workspace switcher query',
        prompt:
          'Verify how your pipeline behaves with suspended owners, new users, and orphaned workspace references in the local PulseBoard kit (kits/pulseboard/project.mjs) or a quick Node script using mingo.',
        steps: [
          'Start with the spaces and members fixtures containing private fields like billing and ledger.',
          'Add an active edge pointing to a retired workspace id that does not exist in spaces.',
          'Run listSpaces for Ada, Lee, and an unknown user id and inspect each output array.',
          'Confirm neither billing nor ledger appears anywhere, and that the source arrays stay identical to a structuredClone snapshot.',
        ],
        expected:
          'Ada sees Bay Studio (reader) then Skyline (owner); Lee sees only Skyline (editor); unknown users get []; the retired orphan is omitted; zero private keys leak.',
        reference: {
          label: 'Quick verification script',
          language: 'js',
          source: `const spaces = [
  { _id: 'p', name: 'Paris', ledger: 21 },
]
const members = [
  { _id: '1', user: 'd', workspace: 'p', role: 'editor', active: true },
  { _id: '2', user: 'd', workspace: 'retired', role: 'editor', active: true },
]
const copy = structuredClone([spaces, members])
const out = listSpaces(spaces, members, 'd')
console.log(out) // [{ id: 'p', name: 'Paris', role: 'editor' }]
console.log(JSON.stringify([spaces, members]) === JSON.stringify(copy)) // true`,
          note: 'Try adding preserveNullAndEmptyArrays: true to $unwind momentarily to observe what happens when orphans are not dropped.',
        },
      },
    ],
    questions: [
      {
        question: 'Why does listSpaces run $unwind: "$space" after $lookup even when workspace _id values are unique?',
        options: [
          'Because $lookup always outputs an array, and $unwind both flattens it and drops orphaned edges with empty arrays.',
          'Because MongoDB cannot execute $match before $lookup unless $unwind appears afterward.',
          'Because $unwind automatically enforces a unique compound index on user and workspace.',
          'Because $unwind removes all fields named billing or ledger.',
        ],
        correct: 0,
        explanation:
          '$lookup always produces an array field. Default $unwind unwraps the single element so $project can read "$space._id" and "$space.name", and discards rows where the array is empty.',
      },
      {
        question: 'A teammate adds a secret field called taxId to every workspace document next month. Why does an inclusion $project stay safe?',
        options: [
          'MongoDB automatically encrypts any field that looks like a tax identifier.',
          'Inclusion projections only emit the fields explicitly named, so unlisted new fields are excluded by default.',
          'Exclusion projections cannot be used inside aggregation pipelines.',
          '$sort strips unknown fields before sending results over HTTP.',
        ],
        correct: 1,
        explanation:
          'Allowlisting fields with { _id: 0, id: "$space._id", name: "$space.name", role: 1 } guarantees newly added internal fields never leak accidentally.',
      },
      {
        question: 'What happens if you filter only { active: true } in the initial $match stage?',
        options: [
          'Every workspace disappears from the switcher.',
          'Orphaned workspaces are included with null names.',
          'Other users’ active memberships enter the pipeline and can appear in the switcher.',
          'The pipeline throws a syntax error because user is required.',
        ],
        correct: 2,
        explanation:
          'Without filtering user: userId, $lookup enriches every active membership in the collection rather than just the signed-in user’s relationships.',
      },
    ],
    nextPreview:
      'Tomorrow in PulseBoard 2 you lock down PATCH /spaces/:space/issues/:id so a reader cannot forge a role in the request body or mutate another tenant’s colliding issue ID.',
    xrayNote:
      'Switch Mongo X-Ray stage by stage from $match to $sort and watch how document count shrinks before $lookup, drops orphans at $unwind, and trims keys at $project.',
  },
  {
    day: 78,
    project: pulse(2),
    title: 'PulseBoard 2 — Role-protected issue transitions',
    kind: 'Capstone',
    xray: 'http',
    topics: ['Express', 'Authorization', 'Multi-Tenancy', 'HTTP Status Codes'],
    minutes: 25,
    overview:
      'Yesterday you hid unauthorized workspaces from the PulseBoard switcher. Today you enforce that rule where security actually lives: on the Express route that moves issues between lanes. You will eliminate a client-trusted role bug, order 401/403/422/404 checks cleanly, and scope issue lookups by both workspace and ID when IDs collide across tenants.',
    objectives: [
      'Derive caller permissions from server-side membership records instead of trusting req.body.role.',
      'Order HTTP failure checks cleanly: 401 authentication, 403 authorization, 422 validation, 404 lookup.',
      'Scope database lookups by both tenant (space) and record ID to prevent cross-tenant mutations.',
      'Guarantee rejected requests produce zero state mutations across every workspace.',
    ],
    prerequisites:
      'Completion of PulseBoard 1 (membership edge model) and basic familiarity with Express middleware and status codes.',
    sections: [
      {
        heading: 'Never trust roles sent in the request body',
        body: [
          'The buggy starter middleware reads if (req.body.role === "reader") return res.sendStatus(403). Anyone with curl or browser DevTools can send { lane: "done", role: "owner" }—or simply omit role altogether—and bypass the check instantly.',
          'Think of a request body strictly as the user’s desired change, never as proof of who they are or what they may do. In our local Express lab, the x-demo-user header stands in for an already verified session cookie or JWT. Your middleware looks up that verified user paired with req.params.space inside the server’s roles records.',
          'Permissions are scoped to one relationship: Ada is owner in Skyline (sky) and reader in Bay Studio (bay). Her owner badge in Skyline grants zero write authority inside Bay Studio.',
        ],
        code: {
          label: 'Server-derived workspace authorization middleware',
          language: 'js',
          source: `function canMove(req, res, next) {
  const user = req.get('x-demo-user')
  if (!user) return res.sendStatus(401)
  const edge = roles.find(
    ([u, space]) => u === user && space === req.params.space
  )
  if (!['editor', 'owner'].includes(edge?.[2])) {
    return res.sendStatus(403)
  }
  next()
}`,
          explanation:
            'Missing identity returns 401 immediately. Any user with no edge in that space—or a role of reader—gets 403 before the route handler ever runs.',
        },
      },
      {
        heading: 'Why 401 → 403 → 422 → 404 order matters',
        body: [
          'Returning the right status code in the right sequence prevents both confusing API responses and information leaks. If you checked whether issue 7 exists before checking whether the caller belongs to that space, an outsider could probe which issue IDs exist by watching for 404 versus 403.',
          'Running checks from broadest trust boundary to narrowest resource operation keeps every rejection clean and side-effect free:',
        ],
        table: {
          columns: ['Order', 'Status', 'Condition', 'Why here'],
          rows: [
            ['1', '401 Unauthorized', 'No verified user identity', 'Unauthenticated callers should not trigger tenant lookups or validation'],
            ['2', '403 Forbidden', 'No editor/owner edge in req.params.space', 'Prevents outsiders and readers from probing payloads or issue IDs'],
            ['3', '422 Unprocessable', 'lane not in ["open", "active", "done"]', 'Rejects malformed state transitions before touching data'],
            ['4', '404 Not Found', 'No issue matches both space and id', 'Runs only after identity, permission, and payload shape pass'],
          ],
        },
      },
      {
        heading: 'Scope lookups by both space and id',
        body: [
          'Many teams assume IDs are globally unique, but imported issues, sequential ticket numbers (like #7), or multi-tenant migrations frequently create collisions. Both Skyline and Bay Studio contain an issue with id: "7".',
          'If your route writes issues.find(i => i.id === id), Kim (owner in Bay Studio) sending PATCH /spaces/bay/issues/7 will accidentally overwrite Skyline’s issue #7 because Skyline happens to sit first in the array! Matching both fields (i.id === id && i.space === space) binds the write to the exact tenant authorized in canMove.',
        ],
        points: [
          'Notice how middleware and route must agree on the tenant identifier: both read req.params.space.',
          'Use optional chaining req.body?.lane so a missing JSON body yields 422 rather than a 500 TypeError.',
          'In production, establish identity from a verified server session or signed token, and emit an audit log containing actor, space, issue id, previous lane, and new lane.',
        ],
      },
    ],
    workedExample: {
      title: 'Attack and patch PATCH /spaces/:space/issues/:id',
      scenario:
        'Test a forged reader request (Ada claiming owner in Bay), a missing identity, a bad lane, and Kim moving issue #7 in Bay while Skyline also has issue #7.',
      steps: [
        {
          label: 'Reject missing identity with 401',
          detail:
            'When x-demo-user is absent or empty, exit inside canMove before reading roles or issues.',
          code: `if (!user) return res.sendStatus(401)`,
          language: 'js',
        },
        {
          label: 'Resolve membership for the exact space',
          detail:
            'Find the [user, space, role] edge matching both the caller and req.params.space; allow only editor or owner.',
          code: `const edge = roles.find(([u, s]) => u === user && s === req.params.space)\nif (!['editor', 'owner'].includes(edge?.[2])) return res.sendStatus(403)`,
          language: 'js',
        },
        {
          label: 'Allowlist lane transitions with 422',
          detail:
            'Validate req.body?.lane before searching for the issue so invalid states like "hidden" never mutate records.',
          code: `if (!['open', 'active', 'done'].includes(req.body?.lane)) return res.sendStatus(422)`,
          language: 'js',
        },
        {
          label: 'Include space in the issue lookup',
          detail:
            'Match both id and space so colliding issue IDs across workspaces stay completely isolated.',
          code: `const item = issues.find(i => i.id === id && i.space === space)\nif (!item) return res.sendStatus(404)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Patched Express route',
        language: 'js',
        source: `import express from 'express'

const app = express()
app.use(express.json())

const roles = [
  ['ada', 'sky', 'owner'], ['ada', 'bay', 'reader'],
  ['lee', 'sky', 'editor'], ['kim', 'bay', 'owner'],
]
export const issues = [
  { space: 'sky', id: '7', lane: 'open' },
  { space: 'bay', id: '7', lane: 'active' },
]

function canMove(req, res, next) {
  const user = req.get('x-demo-user')
  if (!user) return res.sendStatus(401)
  const edge = roles.find(([u, s]) => u === user && s === req.params.space)
  if (!['editor', 'owner'].includes(edge?.[2])) return res.sendStatus(403)
  next()
}

app.patch('/spaces/:space/issues/:id', canMove, (req, res) => {
  const { space, id } = req.params
  if (!['open', 'active', 'done'].includes(req.body?.lane)) {
    return res.sendStatus(422)
  }
  const item = issues.find(i => i.id === id && i.space === space)
  if (!item) return res.sendStatus(404)
  item.lane = req.body.lane
  res.json(item)
})

export default app`,
      },
      result:
        'Missing headers return 401; Ada’s forged { role: "owner" } in Bay returns 403; "hidden" returns 422; unknown IDs return 404; Kim moving Bay #7 updates only Bay while Skyline #7 stays "open".',
    },
    mistakes: [
      {
        title: 'Checking req.body.role instead of server memberships',
        why: 'Clients control the entire JSON body and can send role: "owner" or leave it undefined to skip the guard.',
        wrong: `if (req.body.role === 'reader') return res.sendStatus(403)`,
        right: `const edge = roles.find(([u, s]) => u === user && s === req.params.space)\nif (!['editor', 'owner'].includes(edge?.[2])) return res.sendStatus(403)`,
        language: 'js',
        fix: 'Ignore role fields in req.body and compute authorization exclusively from server-side membership edges.',
      },
      {
        title: 'Looking up issues by id without space',
        why: 'When two tenants share id "7", a write authorized for Bay silently mutates Skyline’s first matching record.',
        wrong: `const item = issues.find(i => i.id === id)`,
        right: `const item = issues.find(i => i.id === id && i.space === space)`,
        language: 'js',
        fix: 'Always include the authorized tenant identifier in every read, update, and delete filter.',
      },
    ],
    recap: [
      'Treat req.body as untrusted input—derive permissions only from verified identity plus server membership records.',
      'Roles apply per workspace: owning Skyline confers zero rights in Bay Studio.',
      'Enforce checks in order: 401 (who are you?) → 403 (may you act in this space?) → 422 (is the change valid?) → 404 (does the scoped item exist?).',
      'Always include space alongside id in database filters whenever tenant IDs can collide.',
      'Verify that every rejection leaves all workspaces byte-for-byte unchanged.',
    ],
    tasks: [
      {
        title: 'Probe role boundaries in PulseBoard',
        prompt:
          'Exercise every status code path against your patched route (or inside the local PulseBoard kit by switching between Ada and Lee on Bay Studio).',
        steps: [
          'Send PATCH /spaces/sky/issues/7 without x-demo-user and verify 401.',
          'Send PATCH /spaces/bay/issues/7 as Ada with body { lane: "done", role: "owner" } and verify 403.',
          'Send PATCH /spaces/sky/issues/7 as Ada with { lane: "hidden" } (expect 422) and id "0" (expect 404).',
          'Send PATCH /spaces/bay/issues/7 as Kim with { lane: "done" } and verify Skyline’s issue #7 stays "open".',
        ],
        expected:
          'All four rejection paths return the exact expected status code with no mutations, and Kim’s move changes only the Bay Studio document.',
        reference: {
          label: 'Check matrix',
          language: 'js',
          source: `// Expected responses:
// 1. no header       -> 401
// 2. ada on bay      -> 403 (even with { role: 'owner' })
// 3. lane: 'hidden'  -> 422
// 4. id: '0' on sky  -> 404
// 5. kim on bay #7   -> 200 { space: 'bay', id: '7', lane: 'done' }`,
          note: 'Notice that an audit table listing every role × workspace × action combination catches missing checks before you write new endpoints.',
        },
      },
    ],
    questions: [
      {
        question: 'Ada owns Skyline (sky) and is a reader in Bay Studio (bay). She sends PATCH /spaces/bay/issues/7 with { lane: "done", role: "owner" }. What must the server return?',
        options: [
          '200 OK because Ada is an owner in at least one workspace.',
          '403 Forbidden because her server-side role in Bay Studio is reader.',
          '422 Unprocessable Entity because role is a string.',
          '404 Not Found because issue 7 is locked.',
        ],
        correct: 1,
        explanation:
          'Authorization checks the caller’s server-stored role for the specific target workspace (bay), ignoring any role claimed in req.body.',
      },
      {
        question: 'Why should 403 Forbidden run before 404 Not Found on a protected route?',
        options: [
          'To avoid revealing whether an issue ID exists to callers who lack permission in that workspace.',
          'Because Express cannot parse req.params.id inside middleware.',
          'Because 404 responses automatically skip CORS headers.',
          'Because MongoDB requires a role field in every find query.',
        ],
        correct: 0,
        explanation:
          'Checking access before lookup stops unauthorized users from enumerating valid resource IDs by distinguishing 404 from 403.',
      },
      {
        question: 'What breaks if PATCH /spaces/:space/issues/:id looks up issues.find(i => i.id === id) without checking space?',
        options: [
          'The response omits the HTTP Content-Type header.',
          'An editor authorized in Bay Studio can accidentally modify Skyline’s issue if both spaces have the same id.',
          'Validation accepts invalid lanes automatically.',
          'Express returns 401 for every authenticated user.',
        ],
        correct: 1,
        explanation:
          'Authorization passes for Bay Studio, but an unscoped lookup matches the first issue with that id regardless of workspace—causing a cross-tenant write.',
      },
    ],
    nextPreview:
      'In PulseBoard 3 you fix a subtle pagination bug where backlogs skip issues that share the same timestamp by introducing a stable compound cursor.',
    xrayNote:
      'Send a request as a guest, then a reader, then an editor in HTTP X-Ray. Watch how each guard halts the request one hop earlier without touching the store.',
  },
  {
    day: 79,
    project: pulse(3),
    title: 'PulseBoard 3 — Stable compound cursor for sprint backlog',
    kind: 'Capstone',
    xray: 'mongo',
    topics: ['MongoDB', 'Pagination', 'Indexing', 'Query Design'],
    minutes: 25,
    overview:
      'After a bulk import assigns identical timestamps to a hundred sprint issues, PulseBoard’s timestamp-only cursor silently skips records between pages. Today you build keyset pagination with a compound { created, _id } cursor, an $or range predicate, limit + 1 lookahead detection, and the matching compound index.',
    objectives: [
      'Explain why timestamp-only cursors skip tied records and why offset pagination drifts under inserts.',
      'Construct a deterministic descending total order using { created: -1, _id: -1 }.',
      'Write the compound $or range predicate and limit + 1 lookahead to compute { items, next } accurately.',
      'Pair the query with the compound index { space: 1, created: -1, _id: -1 }.',
    ],
    prerequisites:
      'Familiarity with MongoDB aggregation pipelines, comparison operators ($lt, $or), and basic B-tree index ordering.',
    sections: [
      {
        heading: 'Why timestamp-only cursors skip tied rows',
        body: [
          'Offset pagination (skip/limit) breaks the moment someone inserts a new issue above page 2: every older row shifts down one slot and reappears as a duplicate. Timestamp cursors solve inserts, using { created: { $lt: after.created } }, until two records share the exact same created timestamp.',
          'Suppose Skyline holds three issues created at time 9—_id values "d", "c", and "b"—plus one at time 6 ("a"). Page 1 with limit 2 returns ["d", "c"] and sets the cursor to created: 9. Page 2 asks for created < 9 and gets only ["a"]. Issue "b" vanishes forever because 9 is not strictly less than 9! A timestamp alone is only a partial ordering.',
        ],
        table: {
          columns: ['Approach', 'Handles new inserts?', 'Handles tied timestamps?', 'Deep-page speed'],
          rows: [
            ['Offset (skip/limit)', 'No (duplicates/shifts)', 'Yes if sorted uniquely', 'Slow (scans skipped rows)'],
            ['Timestamp-only cursor', 'Yes', 'No (skips ties silently)', 'Fast with index'],
            ['Compound { created, _id } cursor', 'Yes', 'Yes (strict total order)', 'Fast with compound index'],
          ],
        },
      },
      {
        heading: 'Total ordering with $or and descending { created, _id }',
        body: [
          'To turn a partial ordering into a strict total ordering, pair created with an immutable unique tie-breaker such as _id. Now every row has a unique coordinate pair (created, _id). In descending order, page 1 ends at (9, "c"). What belongs strictly after (9, "c")?',
          'Two disjoint ranges: either an older timestamp (created < 9), OR the exact same timestamp with a smaller ID (created === 9 AND _id < "c"). Putting both branches inside $or ensures tied row (9, "b") appears first on page 2 while (9, "d") and (9, "c") are never repeated. Keep space outside $or so every branch remains strictly inside the caller’s workspace.',
        ],
        code: {
          label: 'Compound range predicate and sort',
          language: 'js',
          source: `const range = after
  ? {
      $or: [
        { created: { $lt: after.created } },
        { created: after.created, _id: { $lt: after.id } },
      ],
    }
  : {}

const batch = aggregate(rows, [
  { $match: { space, ...range } },
  { $sort: { created: -1, _id: -1 } },
  { $limit: limit + 1 },
])`,
          explanation:
            'When after is null (page 1), range is empty so the query starts at the newest (created, _id) pair in space. On subsequent pages, $or selects strictly smaller pairs.',
        },
      },
      {
        heading: 'Use limit + 1 lookahead and a matching compound index',
        body: [
          'How do you know whether a "Load older issues" button should appear without issuing a separate count query? Fetch limit + 1 rows. If the query returns more than limit rows, another page exists—even if the extra row is the final one in the collection. Slice batch.slice(0, limit) for the client.',
          'Crucial detail: derive the next cursor from tail = items.at(-1) (the last visible row), NOT from batch.at(-1) (the hidden lookahead row). If you built the cursor from the hidden row, page 2 would start strictly after it and skip that issue completely.',
          'To keep this fast as a backlog grows to hundreds of thousands of cards, create the compound index { space: 1, created: -1, _id: -1 }. The equality prefix space: 1 jumps straight to one tenant’s slice, and created: -1, _id: -1 matches the exact $sort direction so MongoDB walks straight down the index without an in-memory sort.',
        ],
        points: [
          'Remember: inserting a brand-new card at created: 15 between page 1 and page 2 leaves the cursor (9, "c") unaffected—page 2 still returns ["b", "a"].',
          'For an empty workspace or missing space, items is [] and next is null, leaking zero rows from other tenants.',
          'Validate decoded cursors from clients and recheck workspace membership before returning any page.',
        ],
      },
    ],
    workedExample: {
      title: 'Walk a tied backlog with page(rows, space, limit, after)',
      scenario:
        'Skyline has (_id: "b", 9), ("d", 9), ("c", 9), and ("a", 6); Bay has ("z", 8). Walk Skyline two rows at a time, inserting ("e", 15) before requesting page 2.',
      steps: [
        {
          label: 'Replace the timestamp-only filter with $or',
          detail:
            'Include both strictly older timestamps and tied timestamps with strictly smaller _id.',
          code: `const range = after\n  ? { $or: [{ created: { $lt: after.created } }, { created: after.created, _id: { $lt: after.id } }] }\n  : {}`,
          language: 'js',
        },
        {
          label: 'Sort by both keys descending',
          detail:
            'Pair created: -1 with _id: -1 so order matches the cursor predicate exactly.',
          code: `{ $sort: { created: -1, _id: -1 } }`,
          language: 'js',
        },
        {
          label: 'Fetch one extra lookahead row',
          detail:
            'Ask for limit + 1 records (3 when limit is 2) to detect whether more rows follow.',
          code: `{ $limit: limit + 1 }`,
          language: 'js',
        },
        {
          label: 'Trim visible items and compute next from tail',
          detail:
            'Slice the first limit items, read items.at(-1), and return next only when batch.length > limit.',
          code: `const items = batch.slice(0, limit)\nconst tail = items.at(-1)\nconst next = batch.length > limit ? { created: tail.created, id: tail._id } : null`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete page function',
        language: 'js',
        source: `import { aggregate } from 'mingo'

export function page(rows, space, limit, after = null) {
  const range = after
    ? {
        $or: [
          { created: { $lt: after.created } },
          { created: after.created, _id: { $lt: after.id } },
        ],
      }
    : {}

  const batch = aggregate(rows, [
    { $match: { space, ...range } },
    { $sort: { created: -1, _id: -1 } },
    { $limit: limit + 1 },
  ])

  const items = batch.slice(0, limit)
  const tail = items.at(-1)
  const next = batch.length > limit
    ? { created: tail.created, id: tail._id }
    : null

  return { items, next }
}`,
      },
      result:
        'Page 1 fetches 3 rows (d, c, b), shows [d, c], and returns next: { created: 9, id: "c" }. Even after inserting ("e", 15), page 2 starts strictly after (9, "c"), returning [b, a] with next: null.',
    },
    mistakes: [
      {
        title: 'Using the hidden lookahead row as the next cursor',
        why: 'The next page uses strict $lt after the cursor, so putting the hidden (limit + 1)th row in next skips it permanently.',
        wrong: `const tail = batch.at(-1)`,
        right: `const items = batch.slice(0, limit)\nconst tail = items.at(-1)`,
        language: 'js',
        fix: 'Always build the next cursor from the last visible row in items, not from the extra row in batch.',
      },
      {
        title: 'Sorting only by { created: -1 }',
        why: 'Without _id: -1 in $sort, databases may return tied records in arbitrary order that disagrees with your $or predicate.',
        wrong: `{ $sort: { created: -1 } }`,
        right: `{ $sort: { created: -1, _id: -1 } }`,
        language: 'js',
        fix: 'Include every cursor key in $sort with the same direction used in the range comparison and index.',
      },
    ],
    recap: [
      'Offset pagination drifts on inserts; timestamp-only cursors skip tied records.',
      'A compound { created, _id } pair forms a strict total order using immutable keys.',
      'Express "after cursor" in descending order with $or: strictly smaller created, or equal created and strictly smaller _id.',
      'Fetch limit + 1 rows to detect another page, then point next at the final visible row (items.at(-1)).',
      'Back the query with the compound index { space: 1, created: -1, _id: -1 }.',
    ],
    tasks: [
      {
        title: 'Stress-test uneven ties in PulseBoard',
        prompt:
          'Generate 17 synthetic backlog items with heavy timestamp collisions (created: i % 3) and walk every page from start to finish. You can also test "Load older issues" in kits/pulseboard by adding more than nine issues.',
        steps: [
          'Create 17 records in space "new" where several records share created values 0, 1, and 2.',
          'Loop page(rows, "new", 4, cursor) until next === null, accumulating every returned _id.',
          'Insert a fresh record with created: 99 after page 1 and verify page 2 still starts cleanly after page 1’s cursor.',
          'Confirm every original record appeared exactly once in strict descending (created, _id) order.',
        ],
        expected:
          'All 17 IDs appear exactly once across 5 pages (sizes 4, 4, 4, 4, 1) and the final call returns next: null.',
        reference: {
          label: 'Cursor walk check',
          language: 'js',
          source: `const rows = Array.from({ length: 17 }, (_, i) => ({
  _id: String(100 + i),
  created: i % 3,
  space: 'new',
}))
let cursor = null
const ids = []
do {
  const res = page(rows, 'new', 4, cursor)
  ids.push(...res.items.map(r => r._id))
  cursor = res.next
} while (cursor !== null)
console.log(ids.length, new Set(ids).size) // 17 17`,
          note: 'Notice that no record from space "bay" could ever leak because space stays outside $or.',
        },
      },
    ],
    questions: [
      {
        question: 'Page 1 ends at (created: 9, _id: "c") in descending order. Which tied record must appear on page 2?',
        options: [
          '(created: 9, _id: "d")',
          '(created: 9, _id: "b")',
          '(created: 9, _id: "c") again',
          'Neither; tied records are dropped.',
        ],
        correct: 1,
        explanation:
          'Descending order visits "d", then "c", then "b". After (9, "c"), the $or clause matches created === 9 with _id < "c", returning "b" before any older timestamp.',
      },
      {
        question: 'Why does page() fetch limit + 1 records and return items = batch.slice(0, limit)?',
        options: [
          'To detect whether a next page exists without running a separate count query.',
          'To replace the oldest record with a placeholder item.',
          'To make MongoDB skip using the compound index.',
          'To reserve room for newly inserted rows during the same query.',
        ],
        correct: 0,
        explanation:
          'If batch.length > limit, at least one more item exists after items.at(-1), so next is populated; otherwise next is null.',
      },
      {
        question: 'Which compound index directly supports space equality plus descending { created, _id } pagination?',
        options: [
          '{ _id: 1, created: 1, space: 1 }',
          '{ created: -1, space: 1 }',
          '{ space: 1, created: -1, _id: -1 }',
          '{ space: 1, _id: 1 }',
        ],
        correct: 2,
        explanation:
          'Leading with space: 1 narrows immediately to one workspace, and created: -1, _id: -1 matches both the $or range tie-breaker and the $sort order.',
      },
    ],
    nextPreview:
      'Next in PulseBoard 4 you move to React and make Kanban drag-and-drop feel instant with optimistic updates, per-card locks, and surgical rollbacks.',
    xrayNote:
      'In Mongo X-Ray, toggle the index on and inspect $sort to see how the equality prefix space: 1 bounds the descending index scan instead of sorting every workspace.',
  },
  {
    day: 80,
    project: pulse(4),
    title: 'PulseBoard 4 — Optimistic Kanban drag-and-drop & rollback',
    kind: 'Capstone',
    xray: 'react',
    topics: ['React', 'Optimistic UI', 'Drag and Drop', 'Accessibility'],
    minutes: 25,
    overview:
      'Waiting nearly a second after dropping a Kanban card makes the board feel sluggish. Yet naive optimistic UI introduces two nasty bugs: duplicate saves from rapid clicks, and whole-board rollback snapshots that erase other cards’ successful moves. Today you wire native HTML drag-and-drop alongside a keyboard Move button, add a per-card ref lock, and roll back only the card that failed.',
    objectives: [
      'Wire native dragstart, dragover, and drop events alongside a keyboard-accessible Move button.',
      'Prevent duplicate in-flight saves per card using useRef(new Set()) without blocking unrelated cards.',
      'Use functional state updaters so rolling back a failed card preserves every other card’s update.',
      'Announce save failures clearly using role="alert" so users know they can retry.',
    ],
    prerequisites:
      'Comfort with React useState, useRef, async/await error handling, and basic HTML accessibility attributes.',
    sections: [
      {
        heading: 'Native HTML drag-and-drop plus keyboard parity',
        body: [
          'You do not need a heavy third-party library for simple column moves. Set draggable on each <article> card and store its ID during onDragStart using e.dataTransfer.setData("text/plain", c.id).',
          'On each lane <section>, browsers reject drops by default—calling e.preventDefault() inside both onDragOver and onDrop tells the browser this column is a valid drop target. Inside drop(e, lane), read e.dataTransfer.getData("text/plain") and hand it to the exact same move(id, lane) handler used by the card’s keyboard-focusable Move button. One shared handler guarantees mouse, touch, and keyboard users obey identical locking and rollback rules.',
        ],
        code: {
          label: 'Shared drag and button wiring',
          language: 'jsx',
          source: `function drop(e, lane) {
  e.preventDefault()
  move(e.dataTransfer.getData('text/plain'), lane)
}

// On each lane:
onDragOver={e => e.preventDefault()}
onDrop={e => drop(e, lane)}

// On each card:
draggable
onDragStart={e => e.dataTransfer.setData('text/plain', c.id)}`,
          explanation:
            'Transferring only the card ID (text/plain) keeps the drag payload tiny and ensures move() reads the card’s current state directly from React.',
        },
      },
      {
        heading: 'Why a per-card ref lock beats React state flags',
        body: [
          'Suppose an impatient user double-clicks Move on card A before the first network request resolves. If you stored a single boolean isSaving in useState, two problems happen: first, React state updates are asynchronous, so two clicks inside the same tick can both see isSaving === false; second, a board-wide lock prevents moving card B while card A is still talking to the server.',
          'Holding a Set of in-flight card IDs inside useRef(new Set()) solves both issues. Adding id to pending.current mutates synchronously before the first await, immediately blocking duplicate writes for card A. Meanwhile, pending.current.has("B") is false, so card B moves concurrently. Always call pending.current.delete(id) inside finally so a failed move releases the lock for retries.',
        ],
        points: [
          'Guard early if !card, card.lane === lane, or pending.current.has(id).',
          'Clear any previous alert with warn("") right when a valid move begins.',
          'Never skip finally—a forgotten delete permanently freezes that card.',
        ],
      },
      {
        heading: 'Surgical rollback with a functional updater',
        body: [
          'Here is the classic optimistic UI bug: card A starts moving (snapshot says both A and B are in open). While A’s request is still in flight, the user moves card B to done and B succeeds! Now A’s request rejects. If A’s catch block calls setCards(initial) or setCards(snapshot), B snaps right back to open—silently losing a confirmed server write.',
          'Instead, remember only the minimal undo fact for this invocation: card.lane (A’s original column). Define a helper put = target => setCards(rows => rows.map(c => c.id === id ? { ...c, lane: target } : c)). Call put(lane) immediately before await save(id, lane). If save throws, call put(card.lane) and announce the error inside <p role="alert">. Because the functional updater runs against the latest rows array, card B stays safely in done.',
        ],
        code: {
          label: 'Optimistic update and isolated rollback',
          language: 'js',
          source: `const card = cards.find(c => c.id === id)
if (!card || card.lane === lane || pending.current.has(id)) return

pending.current.add(id)
warn('')
const put = target =>
  setCards(rows => rows.map(c => (c.id === id ? { ...c, lane: target } : c)))

put(lane)
try {
  await save(id, lane)
} catch {
  put(card.lane)
  warn('Move failed for ' + id + '. Try again.')
} finally {
  pending.current.delete(id)
}`,
          explanation:
            'Only the failed card’s lane is reverted. Using rows => rows.map(...) guarantees sibling updates that completed while awaiting are preserved intact.',
        },
      },
    ],
    workedExample: {
      title: 'Overlap a failing move on A with a succeeding move on B',
      scenario:
        'Cards A and B start in open. save("A") rejects after 900 ms; save("B") succeeds immediately. Move A, then immediately move B.',
      steps: [
        {
          label: 'Lock A and apply optimistic move',
          detail:
            'pending.current becomes {"A"}, A moves visually to done before save resolves, and a second click on A returns early.',
          code: `pending.current.add('A')\nput('done')`,
          language: 'js',
        },
        {
          label: 'Move B concurrently',
          detail:
            'Because "B" is not in pending.current, B locks independently, moves to done, saves, and releases "B".',
          code: `pending.current.has('B') // false -> proceeds independently`,
          language: 'js',
        },
        {
          label: 'Handle A’s rejection surgically',
          detail:
            'A’s catch calls put("open"), updating only id === "A" inside the latest rows array, and populates role="alert".',
          code: `put(card.lane)\nwarn('Move failed for ' + id + '. Try again.')`,
          language: 'js',
        },
        {
          label: 'Release A in finally for retries',
          detail:
            'pending.current.delete("A") unlocks card A so a retry from the Move button or drag works immediately.',
          code: `finally { pending.current.delete(id) }`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete move and drop handlers',
        language: 'jsx',
        source: `async function move(id, lane) {
  const card = cards.find(c => c.id === id)
  if (!card || card.lane === lane || pending.current.has(id)) return
  pending.current.add(id)
  warn('')
  const put = target =>
    setCards(rows => rows.map(c => (c.id === id ? { ...c, lane: target } : c)))
  put(lane)
  try {
    await save(id, lane)
  } catch {
    put(card.lane)
    warn('Move failed for ' + id + '. Try again.')
  } finally {
    pending.current.delete(id)
  }
}

function drop(e, lane) {
  e.preventDefault()
  move(e.dataTransfer.getData('text/plain'), lane)
}`,
      },
      result:
        'A returns to open with a visible role="alert" message while B remains in done. Both cards stay draggable and keyboard-movable on narrow screens too.',
    },
    mistakes: [
      {
        title: 'Restoring the whole board snapshot on failure',
        why: 'Calling setCards(initial) or setCards(previousBoard) overwrites unrelated cards that moved successfully while the failing request was in flight.',
        wrong: `catch {\n  setCards(initial)\n}`,
        right: `catch {\n  put(card.lane)\n  warn('Move failed for ' + id + '. Try again.')\n}`,
        language: 'js',
        fix: 'Undo only the specific card id against the latest state inside a functional setter.',
      },
      {
        title: 'Forgetting e.preventDefault() in onDragOver',
        why: 'Browsers cancel drop events unless the target signals acceptance during dragover.',
        wrong: `<section onDrop={e => drop(e, lane)}>`,
        right: `<section onDragOver={e => e.preventDefault()} onDrop={e => drop(e, lane)}>`,
        language: 'jsx',
        fix: 'Call e.preventDefault() in both onDragOver and onDrop so native drops fire reliably.',
      },
    ],
    recap: [
      'Reuse one move(id, lane) function across native HTML drag-and-drop and the keyboard Move button.',
      'Transfer only the card ID via text/plain and call e.preventDefault() in both dragover and drop.',
      'Use useRef(new Set()) to lock writes per card synchronously before awaiting while allowing distinct cards to move concurrently.',
      'Move and roll back individual cards via functional updaters so sibling changes are never erased.',
      'Announce errors in role="alert" and always release the lock in finally.',
    ],
    tasks: [
      {
        title: 'Test overlapping moves and retry behavior',
        prompt:
          'Verify optimistic rendering, duplicate blocking, isolated rollback, and keyboard retry using PulseBoard’s Board component (or compare with the override pattern in kits/pulseboard/client.jsx).',
        steps: [
          'Trigger Move on card A and confirm it appears in done immediately before the save promise settles.',
          'Click Move on card A a second time while it is pending and verify only one save call fired.',
          'Move card B to done before A rejects; after A fails, check that A is back in open, B is still in done, and role="alert" is displayed.',
          'Retry a transient failure on B using only the keyboard (Tab + Enter) and confirm it succeeds on the second try.',
        ],
        expected:
          'Card A rolls back cleanly with an alert, card B stays in done, duplicate requests never fire, and keyboard retry succeeds.',
        reference: {
          label: 'Note on real multi-tab rollback',
          language: 'text',
          source: `In a collaborative app (Day 83), rolling back blindly to card.lane can still
be stale if Tab 2 moved the card while Tab 1's save failed. Prefer reloading
the authoritative server state or reconciling by version number on 409.`,
          note: 'PulseBoard’s local kit uses a per-card optimistic override and reloads the board on any failed request.',
        },
      },
    ],
    questions: [
      {
        question: 'Card A and Card B both move to done. Card B saves successfully, then Card A rejects. What happens if A’s catch block calls setCards(initial)?',
        options: [
          'React merges the two snapshots by key so B stays in done.',
          'B is also reverted to open, losing its successful move.',
          'Only A rolls back because keys protect siblings.',
          'The browser throws a DragEvent exception.',
        ],
        correct: 1,
        explanation:
          'A state setter replaces the entire state value; restoring a whole-board snapshot overwrites B’s confirmed update. Use a functional updater targeting only card A.',
      },
      {
        question: 'Why store in-flight card IDs in useRef(new Set()) rather than useState?',
        options: [
          'Updates to a ref are synchronous, immediately blocking rapid duplicate clicks before the first await while keeping other cards unlocked.',
          'useState cannot hold strings or numbers.',
          'useRef automatically cancels failed fetch requests.',
          'useState clears itself inside finally blocks.',
        ],
        correct: 0,
        explanation:
          'React state updates do not take effect until the next render, whereas pending.current.add(id) takes effect immediately inside the current call frame.',
      },
      {
        question: 'Which native drag event must call e.preventDefault() so the browser allows a lane <section> to receive a drop?',
        options: [
          'dragstart',
          'dragend',
          'dragover (as well as drop)',
          'pointerenter',
        ],
        correct: 2,
        explanation:
          'HTML elements refuse drops by default; calling e.preventDefault() inside dragover signals that the lane accepts the dragged item, allowing drop to fire.',
      },
    ],
    nextPreview:
      'In PulseBoard 5 you reconcile live versioned updates coming from other engineers’ tabs without letting replayed events revert cards or leaking ghost subscriptions.',
    xrayNote:
      'Use React X-Ray to trace optimistic state transitions: observe how moving A triggers one render immediately, B moves independently, and A’s failure re-renders only A’s lane.',
  },
  {
    day: 81,
    project: pulse(5),
    title: 'PulseBoard 5 — Reconciling live versioned board updates',
    kind: 'Capstone',
    xray: 'react',
    topics: ['React', 'Effects', 'Subscriptions', 'Concurrency'],
    minutes: 25,
    overview:
      'Once two engineers work on the same sprint board, updates arrive asynchronously—and real networks deliver duplicates, out-of-order replays, and bursts of events inside one frame. Today you repair useBoard(space, feed) so it tracks monotonic versions per card, filters out foreign workspaces, avoids stale closures with functional updaters, and cleans up subscriptions cleanly.',
    objectives: [
      'Bridge an external subscription cleanly inside useEffect with [space, feed] dependencies.',
      'Ignore events belonging to other workspaces before updating state.',
      'Apply per-card monotonic version checks inside a functional updater to block replays.',
      'Unsubscribe the exact listener reference on workspace change or unmount.',
    ],
    prerequisites:
      'Understanding of React useEffect cleanup functions, closure capture, and immutable array updates.',
    sections: [
      {
        heading: 'One effect owns the subscription lifetime',
        body: [
          'A custom hook like useBoard(space, feed) connects React’s render cycle to an external push source. In the starter code, useEffect uses an empty dependency array [] and forgets to return a cleanup function. When the user switches from Skyline to Bay Studio, React never reloads the Bay snapshot and never removes the Skyline listener—leaving a ghost subscription leaking updates.',
          'Put [space, feed] in the dependency array so React subscribes once per active pair, loads the initial snapshot with feed.read(space), registers one receive callback with feed.on(space, receive), and returns () => feed.off(space, receive). Because rows is NOT in the dependency array, incoming card updates never tear down and recreate the subscription.',
        ],
        code: {
          label: 'Subscription lifecycle and cleanup',
          language: 'js',
          source: `useEffect(() => {
  setRows(feed.read(space))
  function receive(row) {
    if (row.space !== space) return
    setRows(current => { /* reconcile row */ })
  }
  feed.on(space, receive)
  return () => feed.off(space, receive)
}, [space, feed])`,
          explanation:
            'Passing the identical receive function reference to both feed.on and feed.off guarantees the Set removes the listener when space changes or the component unmounts.',
        },
      },
      {
        heading: 'Why versions are compared per card, never globally',
        body: [
          'Imagine a feed delivers a burst: A v5, then B v2, then a delayed replay A v4, then a duplicate A v5. A common mistake is storing one board-wide maxVersion number. After A v5 sets maxVersion = 5, the perfectly fresh B v2 gets thrown away because 2 <= 5!',
          'Each issue owns its own independent monotonic version counter. Inside the updater, search current for the matching card ID. If no card exists yet, append row immutably ([...current, row]). If prev exists and prev.version >= row.version, return current untouched (exact same reference—React even skips unnecessary work). Only when row.version > prev.version do you replace that card via current.map(...).',
        ],
        table: {
          columns: ['Incoming event', 'Existing state', 'Decision', 'Why'],
          rows: [
            ['{ space: "bay", id: "X", version: 15 }', 'Listening to "sky"', 'Ignore before setRows', 'Foreign workspace'],
            ['{ space: "sky", id: "A", version: 5 }', 'A v1', 'Replace A with v5', '5 > 1 (newer)'],
            ['{ space: "sky", id: "B", version: 2 }', 'No B yet', 'Append B v2', 'Unseen card'],
            ['{ space: "sky", id: "A", version: 4 }', 'A v5', 'Return current', '4 <= 5 (stale replay)'],
            ['{ space: "sky", id: "A", version: 5 }', 'A v5', 'Return current', '5 <= 5 (duplicate)'],
          ],
        },
      },
      {
        heading: 'Functional updaters survive synchronous event bursts',
        body: [
          'In the broken starter, receive writes setRows([...rows, row]). Because receive is created once when the effect runs, rows is frozen forever at []—the stale closure from mount! If the feed fires A v5 and B v2 in the same tick before React paints, the second call overwrites the first and you lose card A (and duplicate IDs instead of replacing).',
          'Passing a function current => ... lets React feed each queued update the output of the previous update, even if ten events arrive before a single render commits. It also works cleanly when feed.read(space) returns Object.freeze(...) snapshots because neither append nor map ever mutates the input array or objects.',
        ],
        points: [
          'Always filter row.space !== space before calling setRows to prevent cross-board contamination.',
          'Never mutate current.push(row) or prev.version = row.version; frozen snapshots will throw in strict mode.',
          'In production delete flows, emit a versioned tombstone record so a replayed older event cannot resurrect a deleted card.',
        ],
      },
    ],
    workedExample: {
      title: 'Repair useBoard(space, feed) for bursts and board switches',
      scenario:
        'Start on Skyline with [{ space: "sky", id: "A", version: 1, lane: "open" }], emit A v5, B v2, A v4, A v5, then a foreign Bay event X v15, then switch to Bay and finally unmount.',
      steps: [
        {
          label: 'Reject foreign-space events immediately',
          detail:
            'Drop any message tagged for a different workspace before entering setRows.',
          code: `if (row.space !== space) return`,
          language: 'js',
        },
        {
          label: 'Reconcile per-card version inside setRows(current => ...)',
          detail:
            'Append unseen cards, ignore equal or lower versions, and replace strictly newer versions immutably.',
          code: `const prev = current.find(c => c.id === row.id)\nif (!prev) return [...current, row]\nif (prev.version >= row.version) return current\nreturn current.map(c => (c.id === row.id ? row : c))`,
          language: 'js',
        },
        {
          label: 'Return cleanup using the same callback reference',
          detail:
            'Unsubscribe receive on space/feed changes and on unmount so listener counts return to zero.',
          code: `return () => feed.off(space, receive)`,
          language: 'js',
        },
        {
          label: 'Declare [space, feed] dependencies',
          detail:
            'Resubscribe only when the user picks a different workspace or the source object changes.',
          code: `}, [space, feed])`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Repaired useBoard hook',
        language: 'js',
        source: `function useBoard(space, feed) {
  const [rows, setRows] = useState([])

  useEffect(() => {
    setRows(feed.read(space))

    function receive(row) {
      if (row.space !== space) return
      setRows(current => {
        const prev = current.find(c => c.id === row.id)
        if (!prev) return [...current, row]
        if (prev.version >= row.version) return current
        return current.map(c => (c.id === row.id ? row : c))
      })
    }

    feed.on(space, receive)
    return () => feed.off(space, receive)
  }, [space, feed])

  return rows
}`,
      },
      result:
        'After the burst, Skyline shows exactly A v5 (done) and B v2 (open); foreign X v15 is ignored; switching to Bay leaves feed.count("sky") === 0 and feed.count("bay") === 1; unmounting leaves 0 active listeners.',
    },
    mistakes: [
      {
        title: 'Capturing rows in a long-lived listener closure',
        why: 'The receive callback reads whatever rows was when the effect mounted, overwriting earlier burst updates and losing cards.',
        wrong: `function receive(row) {\n  setRows([...rows, row])\n}`,
        right: `function receive(row) {\n  if (row.space !== space) return\n  setRows(current => { /* compare against current */ })\n}`,
        language: 'js',
        fix: 'Always read the latest snapshot from the parameter of a functional state updater.',
      },
      {
        title: 'Omitting cleanup or dependencies in useEffect',
        why: 'Switching spaces keeps old listeners attached (ghost updates) while never reading the new workspace snapshot.',
        wrong: `useEffect(() => {\n  feed.on(space, receive)\n}, [])`,
        right: `useEffect(() => {\n  setRows(feed.read(space))\n  feed.on(space, receive)\n  return () => feed.off(space, receive)\n}, [space, feed])`,
        language: 'js',
        fix: 'Include [space, feed] in the dependency array and return () => feed.off(space, receive).',
      },
    ],
    recap: [
      'A single useEffect with [space, feed] owns reading the initial snapshot, subscribing, and unsubscribing.',
      'Filter events by row.space === space before updating React state.',
      'Compare version numbers per card ID—never globally—and treat prev.version >= row.version as a no-op.',
      'Use functional state updaters so synchronous event bursts compose cleanly without stale closures or mutations.',
      'Unsubscribe the exact same callback reference in the cleanup function to prevent ghost listeners.',
    ],
    tasks: [
      {
        title: 'Verify burst replay and cleanup behavior',
        prompt:
          'Run a burst test against your useBoard hook and compare with PulseBoard’s SSE invalidation pattern inside kits/pulseboard/server.mjs.',
        steps: [
          'Feed A v5, B v2, A v4, A v5 synchronously in one turn before React repaints.',
          'Emit a high-version card tagged for space "bay" while viewing "sky" and verify the DOM stays untouched.',
          'Switch the space prop from "sky" to "bay" and inspect feed.count("sky") and feed.count("bay").',
          'Pass a frozen snapshot from Object.freeze([...]) and confirm an update succeeds before unmounting drops listener count to 0.',
        ],
        expected:
          'Skyline converges to A v5 and B v2; foreign Bay card is dropped; switching drops Sky listeners to 0; unmounting drops all listeners to 0.',
        reference: {
          label: 'Burst sequence check',
          language: 'js',
          source: `for (const [id, version] of [['A', 5], ['B', 2], ['A', 4], ['A', 5]]) {
  feed.emit('sky', { space: 'sky', id, version, lane: version >= 5 ? 'done' : 'open' })
}
// Expected board state: A v5 (done), B v2 (open)
// Expected feed.count('sky'): 1`,
          note: 'Notice that PulseBoard’s local kit uses SSE invalidation signals so the client refetches authorized snapshots; both patterns share the same cleanup rule.',
        },
      },
    ],
    questions: [
      {
        question: 'The feed delivers A v5, then B v2, then A v4. Which versions belong on the board?',
        options: [
          'Only A v5, because 2 and 4 are lower than 5.',
          'A v5 and B v2, because versions are monotonic per card.',
          'A v4 and B v2, because A v4 arrived most recently.',
          'A v5, A v4, and B v2 as three separate rows.',
        ],
        correct: 1,
        explanation:
          'Versions belong to individual entities. A v4 is older than A v5 and must be discarded, while B v2 is a brand-new card and must be appended.',
      },
      {
        question: 'Why must receive call setRows(current => ...) instead of setRows([...rows, row])?',
        options: [
          'Because feed.on rejects functions that reference state variables directly.',
          'Because receive closes over a stale rows snapshot from when the effect ran, losing updates during bursts.',
          'Because functional updaters automatically sort cards alphabetically.',
          'Because Object.freeze disables the spread operator.',
        ],
        correct: 1,
        explanation:
          'A functional updater always receives the most recently committed or queued array, letting multiple events inside one render turn build on one another accurately.',
      },
      {
        question: 'What happens if useEffect forgets return () => feed.off(space, receive)?',
        options: [
          'feed.read(space) runs twice on mount.',
          'Old workspace listeners stay registered after switching spaces or unmounting, leaking memory and firing ghost updates.',
          'React automatically replaces the old listener with the new one.',
          'Version numbers reset to 0.',
        ],
        correct: 1,
        explanation:
          'External event emitters know nothing about React component lifetimes. Without cleanup, every space switch or remount leaks another active listener.',
      },
    ],
    nextPreview:
      'In PulseBoard 6 you package the web app and MongoDB into a reproducible Docker Compose stack and merge your work through a protected-branch pull request.',
    xrayNote:
      'Toggle Functional updater off and on in React X-Ray while queuing rapid events. Watch how stale closures overwrite earlier updates whereas functional updaters preserve every step.',
  },
  {
    day: 82,
    project: pulse(6),
    title: 'PulseBoard 6 — Docker Compose review stack & PR merge',
    kind: 'Capstone',
    xray: 'git',
    topics: ['Docker Compose', 'Networking', 'Volumes', 'Git Workflow'],
    minutes: 25,
    overview:
      'A working app on your laptop is not yet a reviewable team build. Right now PulseBoard tries to reach MongoDB at localhost, starts before the database is ready, wipes sprint data whenever containers recreate, and commits straight past review. Today you fix the four Docker Compose contracts and ship the stack via a feature-branch pull request.',
    objectives: [
      'Use Compose internal DNS service names instead of localhost inside container connection strings.',
      'Gate app startup on MongoDB readiness with healthcheck and depends_on.condition: service_healthy.',
      'Persist /data/db in a named volume and restrict exposed host ports to loopback web traffic only.',
      'Sync main, commit release notes on a feature branch, and merge via an approved pull request.',
    ],
    prerequisites:
      'Basic familiarity with YAML syntax, Docker containers, and branching/PR commands in Git.',
    sections: [
      {
        heading: 'Service discovery and least-privilege ports',
        body: [
          'Inside Docker Compose, every container has its own isolated network loopback (127.0.0.1). When web connects to mongodb://localhost:27017/pulseboard, it knocks on its own empty port 27017 and immediately fails with ECONNREFUSED. Compose registers each service name on an internal DNS network, so switching the hostname to mongo (mongodb://mongo:27017/pulseboard) reaches the database container reliably.',
          'At the same time, look closely at ports. Exposing "27017:27017" publishes the database to your host network unnecessarily, and bare "3080:3000" binds on 0.0.0.0 (every network interface, such as coffee-shop Wi-Fi). Bind only the web service to loopback ("127.0.0.1:3080:3000") and delete the ports block on mongo so only internal Compose containers can talk to it.',
        ],
        table: {
          columns: ['Concern', 'Broken setting', 'Fixed setting'],
          rows: [
            ['Service DNS', 'mongodb://localhost:27017/pulseboard', 'mongodb://mongo:27017/pulseboard'],
            ['Startup order', 'depends_on: [mongo]', 'depends_on: { mongo: { condition: service_healthy } }'],
            ['Data durability', 'No volume (ephemeral layer)', 'volumes: [data:/data/db] + top-level volumes.data'],
            ['Host exposure', 'web 3080:3000 + mongo 27017:27017', 'web 127.0.0.1:3080:3000 only (mongo internal)'],
          ],
        },
      },
      {
        heading: 'Healthchecks beat plain depends_on',
        body: [
          'Plain depends_on: [mongo] waits only for the MongoDB container to be created and started—not for the mongod process inside to finish initializing and accept TCP commands. During a cold boot, web starts 500 ms too early and crashes on its first query.',
          'Adding condition: service_healthy tells Compose to run the database healthcheck command (mongosh --quiet --eval "db.adminCommand(\'ping\')") repeatedly until it exits 0. Only then does Compose launch web. Note that in production, processes should still include connection retries in case a database restarts *after* initial startup.',
        ],
        code: {
          label: 'Readiness gate and named volume',
          language: 'yaml',
          source: `    depends_on:
      mongo:
        condition: service_healthy
  mongo:
    image: mongo:8
    volumes:
      - data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]
      interval: 5s
      timeout: 5s
      retries: 12
volumes:
  data: {}`,
          explanation:
            'The top-level volumes block declares the named volume data. Mounting data:/data/db keeps sprint issues intact when you run docker compose down or recreate the mongo container.',
        },
      },
      {
        heading: 'Ship the stack through a protected main branch',
        body: [
          'Container configuration affects every teammate’s local machine and CI pipeline, so changes go through review instead of direct pushes to main. First pull origin/main so your local main includes upstream commits (such as README.md). Then branch off onto deploy, add release.md, commit, push the branch, open a pull request, approve, and merge.',
          'Merging a synchronized feature branch preserves upstream history alongside your new files—and in kits/pulseboard, .github/workflows/checks.yml automatically runs lint, tests, the client build, and the Docker image build on every pull request.',
        ],
        code: {
          label: 'Feature-branch PR workflow',
          language: 'bash',
          source: `git pull origin main
git switch -c deploy
write release.md "Local stack"
git add release.md
git commit -m "Document local stack"
git push origin deploy
gh pr create --title "Review local containers"
gh pr review --approve
gh pr merge`,
          explanation:
            'Syncing main before branching ensures the PR merge preserves both the upstream README.md and your new release.md cleanly.',
        },
      },
    ],
    workedExample: {
      title: 'Fix all four Compose settings and merge deploy into main',
      scenario:
        'Convert the starter docker-compose.yml so a cold database holds web until ping passes, data survives container replacement, and only loopback 127.0.0.1:3080 is exposed.',
      steps: [
        {
          label: 'Point web at the mongo service DNS name',
          detail:
            'Change localhost to mongo so web resolves the database container inside the Compose network.',
          code: `MONGO_URL: mongodb://mongo:27017/pulseboard`,
          language: 'yaml',
        },
        {
          label: 'Lock web port to loopback and wait for healthy mongo',
          detail:
            'Prefix 3080:3000 with 127.0.0.1: and switch depends_on to mapping syntax with service_healthy.',
          code: `ports:\n  - "127.0.0.1:3080:3000"\ndepends_on:\n  mongo:\n    condition: service_healthy`,
          language: 'yaml',
        },
        {
          label: 'Keep mongo internal and persist /data/db',
          detail:
            'Replace mongo’s host port mapping with volumes: data:/data/db and declare top-level volumes.data.',
          code: `volumes:\n  - data:/data/db\n# top-level:\nvolumes:\n  data: {}`,
          language: 'yaml',
        },
        {
          label: 'Publish and merge the deploy PR',
          detail:
            'Pull origin/main, create deploy, commit release.md, push, create/approve/merge the PR.',
          code: `git pull origin main && git switch -c deploy`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete docker-compose.yml',
        language: 'yaml',
        source: `services:
  web:
    build: .
    environment:
      MONGO_URL: mongodb://mongo:27017/pulseboard
    ports:
      - "127.0.0.1:3080:3000"
    depends_on:
      mongo:
        condition: service_healthy
  mongo:
    image: mongo:8
    volumes:
      - data:/data/db
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]
      interval: 5s
      timeout: 5s
      retries: 12
volumes:
  data: {}`,
      },
      result:
        'A cold mongo holds web in waiting until the ping healthcheck passes; once ready, web connects to pulseboard on the internal network; recreating mongo preserves saved issues; only 127.0.0.1:3080 is published on the host; and main merges deploy while keeping README.md intact.',
    },
    mistakes: [
      {
        title: 'Using localhost inside MONGO_URL',
        why: 'Inside the web container, localhost refers to web itself—not the sibling mongo container.',
        wrong: `MONGO_URL: mongodb://localhost:27017/pulseboard`,
        right: `MONGO_URL: mongodb://mongo:27017/pulseboard`,
        language: 'yaml',
        fix: 'Use the Compose service name (mongo) as the hostname for inter-container traffic.',
      },
      {
        title: 'Publishing database port 27017 and skipping a named volume',
        why: 'Exposing 27017 widens the attack surface unnecessarily, and omitting a named volume destroys all sprint data when containers recreate.',
        wrong: `  mongo:\n    image: mongo:8\n    ports:\n      - "27017:27017"`,
        right: `  mongo:\n    image: mongo:8\n    volumes:\n      - data:/data/db\nvolumes:\n  data: {}`,
        language: 'yaml',
        fix: 'Keep mongo internal without host ports and mount a top-level named volume at /data/db.',
      },
    ],
    recap: [
      'Use Compose service DNS names (mongo) instead of localhost for container-to-container URLs.',
      'Combine healthcheck with depends_on.mongo.condition: service_healthy to gate startup on database readiness.',
      'Persist /data/db inside a declared named volume so data survives container replacement.',
      'Bind local demo ports to loopback (127.0.0.1:3080:3000) and keep database ports internal.',
      'Sync main before branching, commit focused release notes, and merge through an approved PR.',
    ],
    tasks: [
      {
        title: 'Boot and recreate the local PulseBoard stack',
        prompt:
          'Run the downloadable kit in kits/pulseboard with Docker Compose v2 to prove database readiness and persistence firsthand.',
        steps: [
          'Extract the entire kits/pulseboard folder and run docker compose up --build.',
          'Open http://127.0.0.1:3080 and create a new sprint issue in Skyline.',
          'Run docker compose down (without -v) to remove the containers while keeping the named volume.',
          'Run docker compose up again and verify your created issue is still present on the board.',
        ],
        expected:
          'The web service waits for healthy MongoDB on startup, listens exclusively on 127.0.0.1:3080, and retains your saved issue across container recreation.',
        reference: {
          label: 'Cleanup warning',
          language: 'bash',
          source: `# Stops and removes containers, PRESERVES named volumes:
docker compose down

# Stops containers AND DELETES named volumes (wipes data):
docker compose down -v`,
          note: 'Only pass -v when you intentionally want to reset your local database to a blank state.',
        },
      },
    ],
    questions: [
      {
        question: 'Both containers start running, yet web fails its first MongoDB connection. Which setting delays web until MongoDB responds to ping?',
        options: [
          'Publishing port 27017:27017 on the host.',
          'Setting depends_on.mongo.condition to service_healthy alongside mongo’s healthcheck.',
          'Adding a top-level volumes section.',
          'Changing the web port to 127.0.0.1:3080:3000.',
        ],
        correct: 1,
        explanation:
          'Plain depends_on only waits for container start. condition: service_healthy waits until the healthcheck ping succeeds.',
      },
      {
        question: 'Why does mongodb://localhost:27017/pulseboard fail when web runs inside Docker Compose?',
        options: [
          'MongoDB 8 disables TCP connections on port 27017.',
          'Each container has its own loopback address, so localhost inside web points to web itself rather than mongo.',
          'Compose requires https:// for all local connections.',
          'localhost only works when a named volume is attached.',
        ],
        correct: 1,
        explanation:
          'Containers communicate over the Compose network using service DNS names such as mongo.',
      },
      {
        question: 'Which port mapping exposes PulseBoard only on the local machine while leaving MongoDB unreachable from outside the Compose network?',
        options: [
          'web: "3080:3000" and mongo: "27017:27017"',
          'web: "127.0.0.1:3080:3000" and no ports on mongo',
          'web: "0.0.0.0:3080:3000" and mongo: "127.0.0.1:27017:27017"',
          'No ports on either service',
        ],
        correct: 1,
        explanation:
          'Prefixing with 127.0.0.1 restricts web to local loopback, and omitting ports on mongo keeps database access strictly internal to Compose.',
      },
    ],
    nextPreview:
      'In the PulseBoard finale (Day 83), you wire React, Express, and MongoDB together to defeat a two-tab lost-update race using atomic versioned updates and 409 Conflict recovery.',
    xrayNote:
      'Inspect the Git graph in X-Ray before and after git pull origin main. Notice how branching off the updated main produces a clean merge commit preserving both README.md and release.md.',
  },
  {
    day: 83,
    project: pulse(7),
    title: 'PulseBoard 7 — Concurrent sprint release review',
    kind: 'Capstone',
    xray: 'http',
    topics: ['Full-Stack', 'Optimistic Concurrency', 'MongoDB', 'Responsive UI'],
    minutes: 30,
    overview:
      'In the final PulseBoard milestone you connect every layer—React UI, Express authorization and validation, and MongoDB conditional updates—to close a classic two-tab lost-update race. When two tabs try to move the same card from version 1, exactly one wins and increments to 2; the stale tab receives 409 Conflict, shows an alert, and refreshes the authoritative board.',
    objectives: [
      'Scope both GET /issues and PATCH /issues/:id strictly to req.member.space.',
      'Execute an atomic conditional write matching { space, id, version } with $inc: { version: 1 }.',
      'Return 409 Conflict when no document matches the expected version and preserve the winner’s move.',
      'Reload authoritative board state on both 200 and 409 responses while keeping lanes responsive (1 col → 2 col).',
    ],
    prerequisites:
      'Completion of PulseBoard milestones 1–6 (memberships, role checks, cursors, optimistic UI, versioned sync, and Compose).',
    sections: [
      {
        heading: 'How two tabs silently overwrite each other',
        body: [
          'Suppose Ada opens Skyline in Tab 1 and Tab 2. Both load card A at lane: "open", version: 1. Tab 1 moves card A to done (no version check yet), saving lane: "done". Two seconds later Tab 2 moves card A back or edits it based on its stale snapshot. Without a version check, Tab 2 wins blindly and reports 200 OK—even though Tab 1’s work vanished!',
          'That bug is called a lost update. Optimistic concurrency control solves it without holding slow database locks: every issue carries an integer version, every edit includes the version the user actually saw, and the database accepts the write only if the stored version still matches.',
        ],
        table: {
          columns: ['Step', 'Tab 1', 'Tab 2', 'Database (card A)'],
          rows: [
            ['1', 'Loads A (open, v1)', 'Loads A (open, v1)', 'open, v1'],
            ['2', 'PATCH { lane: "done", version: 1 }', 'Idle (stale)', '200 OK → done, v2'],
            ['3', 'Shows done, v2', 'PATCH { lane: "done", version: 1 }', '409 Conflict (stays done, v2)'],
            ['4', 'Shows done, v2', 'Alert + GET /issues → done, v2', 'done, v2'],
          ],
        },
      },
      {
        heading: 'One atomic updateOne guards the whole cluster',
        body: [
          'Notice why reading the card first in JavaScript and checking card.version === version in an if statement is NOT enough under true concurrency: two requests can both read v1 before either writes v2. Instead, push the version condition into the database write filter itself: updateOne(issues, { space, id, version }, { $set: { lane }, $inc: { version: 1 } }).',
          'Because we checked find(issues, { space, id }).next() first (after 401/403/422), reaching updateOne proves the card exists in the caller’s workspace. Therefore, if changed.modifiedCount is 0, the only possible cause is a stale version—so return res.sendStatus(409). On success, $inc atomically bumps version from 1 to 2 so no replay of version 1 can ever succeed again.',
        ],
        code: {
          label: 'Scoped read and versioned atomic write',
          language: 'js',
          source: `app.get('/issues', (req, res) => {
  res.json(find(issues, { space: req.member.space }).all())
})

app.patch('/issues/:id', (req, res) => {
  const { lane, version } = req.body || {}
  if (req.member.role !== 'editor') return res.sendStatus(403)
  if (!['open', 'done'].includes(lane) || !Number.isInteger(version)) {
    return res.sendStatus(422)
  }
  const key = { space: req.member.space, id: req.params.id }
  if (!find(issues, key).next()) return res.sendStatus(404)
  const changed = updateOne(
    issues,
    { ...key, version },
    { $set: { lane }, $inc: { version: 1 } }
  )
  if (!changed.modifiedCount) return res.sendStatus(409)
  res.json(find(issues, key).next())
})`,
          explanation:
            'GET /issues filters by req.member.space so Bay Studio’s private budget card never appears on Skyline. PATCH validates role (403), shape (422), scoped existence (404), and version match (409).',
        },
      },
      {
        heading: 'Recovering gracefully in the React client and responsive lanes',
        body: [
          'When the user clicks Move, the client sends both lane and the version displayed on that card ({ lane, version: card.version }). When the response comes back 409, show a clear alert ("Changed in another tab. Board refreshed.") and call await load() so the stale tab immediately pulls the authoritative version (v2). Notice that calling await load() on both 200 and 409 keeps the UI truthful, while setting notify("") on the next accepted move clears the alert.',
          'Finally, keep the board usable on every screen width by changing grid grid-cols-2 to grid grid-cols-1 sm:grid-cols-2. Below 640px the Open and Done lanes stack cleanly without horizontal overflow; at 640px and wider they sit side by side.',
        ],
        points: [
          'Verify !Number.isInteger(version) so strings like "1", floats, or null return 422 instead of silently failing version matching with 409.',
          'In the "Move in another tab" test button, both tabs share the same collection just like two browser windows hitting one MongoDB cluster.',
          'Run the local kits/pulseboard integration suite with MONGO_TEST_URL to test true simultaneous writers against real MongoDB.',
        ],
      },
    ],
    workedExample: {
      title: 'Trace the two-tab race end to end',
      scenario:
        'Click "Move in another tab" (which advances card A in Skyline from open v1 to done v2 behind the scenes), then click Move on the stale card A (still showing open v1), then move A again once refreshed.',
      steps: [
        {
          label: 'Scope GET /issues to req.member.space',
          detail:
            'Ensure Ada (sky) never receives Bay Studio’s "Private budget" card.',
          code: `find(issues, { space: req.member.space }).all()`,
          language: 'js',
        },
        {
          label: 'Guard PATCH with role, integer version, and scoped key',
          detail:
            'Return 403 for readers, 422 for bad lane or non-integer version, and 404 for unknown IDs in that space.',
          code: `if (req.member.role !== 'editor') return res.sendStatus(403)\nif (!['open', 'done'].includes(lane) || !Number.isInteger(version)) return res.sendStatus(422)\nconst key = { space: req.member.space, id: req.params.id }`,
          language: 'js',
        },
        {
          label: 'Match version inside updateOne and return 409 on zero changes',
          detail:
            'Only one concurrent caller can match version: 1 and increment it to 2.',
          code: `const changed = updateOne(issues, { ...key, version }, { $set: { lane }, $inc: { version: 1 } })\nif (!changed.modifiedCount) return res.sendStatus(409)`,
          language: 'js',
        },
        {
          label: 'Send version, handle 409 alert + reload, and stack lanes on phones',
          detail:
            'Attach version: card.version, show the conflict alert on 409, reload unconditionally, and use grid-cols-1 sm:grid-cols-2.',
          code: `const r = await request('PATCH', '/issues/' + card.id, { lane, version: card.version })\nnotify(r.status === 409 ? 'Changed in another tab. Board refreshed.' : '')\nawait load()`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Client move handler & responsive container',
        language: 'jsx',
        source: `async function move(card, otherTab = false) {
  const lane = card.lane === 'open' ? 'done' : 'open'
  const r = await request('PATCH', '/issues/' + card.id, {
    lane,
    version: card.version,
  })
  if (otherTab) return
  notify(r.status === 409 ? 'Changed in another tab. Board refreshed.' : '')
  await load()
}

// Responsive lane container:
// <div id="lanes" className="grid grid-cols-1 sm:grid-cols-2 gap-3">`,
      },
      result:
        'Clicking Move on the stale tab returns 409, displays the alert, and reloads card A as done v2. Clicking Move again sends version: 2, returns 200 (open v3), and clears the alert. Phones stack lanes cleanly; wider screens show two columns.',
    },
    mistakes: [
      {
        title: 'Leaving version out of the updateOne filter',
        why: 'Checking version in memory before calling updateOne({ space, id }) leaves a race window where two requests both pass the check and overwrite each other.',
        wrong: `updateOne(issues, key, { $set: { lane } })`,
        right: `const changed = updateOne(\n  issues,\n  { ...key, version },\n  { $set: { lane }, $inc: { version: 1 } }\n)\nif (!changed.modifiedCount) return res.sendStatus(409)`,
        language: 'js',
        fix: 'Put version inside the updateOne query predicate and atomically increment it with $inc.',
      },
      {
        title: 'Reloading the board only on HTTP 200',
        why: 'If the client skips load() on 409, the user stays stuck staring at v1 and every retry hits 409 forever.',
        wrong: `if (r.status === 200) await load()`,
        right: `notify(r.status === 409 ? 'Changed in another tab. Board refreshed.' : '')\nawait load()`,
        language: 'js',
        fix: 'Refresh authoritative state after a 409 conflict so the next user decision sees the latest version.',
      },
    ],
    recap: [
      'Scope both reads (GET /issues) and writes (PATCH /issues/:id) to the session’s workspace.',
      'Validate role (403), lane + integer version (422), and scoped existence (404) before writing.',
      'Include expected version inside updateOne and increment with $inc: { version: 1 }; return 409 when modifiedCount is 0.',
      'On 409, announce the conflict in role="alert" and reload authoritative state so the user can retry cleanly.',
      'Start mobile-first with grid-cols-1 sm:grid-cols-2 so lanes stack below 640px without horizontal overflow.',
    ],
    tasks: [
      {
        title: 'Reproduce the full two-tab release review locally',
        prompt:
          'Run kits/pulseboard in two real browser tabs to observe conflict recovery, cross-workspace isolation, and role checks across real HTTP and SSE.',
        steps: [
          'Open http://127.0.0.1:3080 in two tabs on Skyline as Ada and create one unique issue.',
          'Pause live sync in Tab 1; in Tab 2 move that issue to In progress.',
          'In Tab 1 drag the stale card to Done and verify the conflict warning plus automatic refresh to In progress.',
          'Switch Tab 1 to Bay Studio as Ada (reader) and confirm she can view cards but cannot move them; then narrow the window below 640px to verify stacked lanes.',
        ],
        expected:
          'Tab 1 catches 409 without clobbering Tab 2, refreshes to the winning lane and version, enforces Bay Studio read-only access, and stacks lanes cleanly on mobile width.',
        reference: {
          label: 'PulseBoard extension idea',
          language: 'text',
          source: `In kits/pulseboard, run:
  npm run lint && npm test
With a local MongoDB instance, also set MONGO_TEST_URL=mongodb://127.0.0.1:27017
to execute the simultaneous-writer integration suite.`,
          note: 'Congratulations on completing PulseBoard! Next you start BeaconWatch—a full-stack uptime monitoring, alerting, and public status platform.',
        },
      },
    ],
    questions: [
      {
        question: 'Two tabs both send PATCH /issues/A with version: 1. The first succeeds and bumps version to 2. What must the second receive?',
        options: [
          '200 OK with version bumped to 3.',
          '409 Conflict with version 2 and the winning lane preserved.',
          '404 Not Found because version 1 was deleted.',
          '422 Unprocessable Entity because version is an integer.',
        ],
        correct: 1,
        explanation:
          'Putting version inside the atomic updateOne predicate lets only the first request match v1 and increment to v2; the second matches 0 documents and returns 409.',
      },
      {
        question: 'Why does PATCH validate !Number.isInteger(version) before calling updateOne?',
        options: [
          'So bad payloads like version: "1" fail loudly with 422 instead of masquerading as a stale-version 409.',
          'Because MongoDB stores all versions as strings.',
          'To let readers bypass the role check.',
          'Because $inc only works when version equals 0.',
        ],
        correct: 0,
        explanation:
          'A string "1" is a malformed request shape (422), not a legitimate optimistic concurrency collision (409).',
      },
      {
        question: 'Why does the client call await load() inside the 409 conflict path as well as the 200 success path?',
        options: [
          'To trigger a second PATCH request automatically.',
          'To fetch the winning version and lane so the user sees reality and can intentionally reapply a move against the fresh version.',
          'To reset the role back to reader.',
          'Because React unmounts components on HTTP 409.',
        ],
        correct: 1,
        explanation:
          'Without reloading on 409, the stale card stays stuck on the outdated version number and keeps colliding on every subsequent click.',
      },
    ],
    nextPreview:
      'PulseBoard is shipped! Tomorrow begins your second capstone, BeaconWatch (Days 84–90), starting with a safe, allowlisted monitor registry CRUD API.',
    xrayNote:
      'Use HTTP X-Ray to compare a reader’s 403, a malformed 422, and the stale tab’s 409 followed immediately by GET /issues reloading version 2.',
  },
]

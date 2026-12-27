import type { Lesson } from '../../src/types'
import { beacon } from './projects'

export const days84to90: Lesson[] = [
  {
    day: 84,
    project: beacon(1),
    title: 'BeaconWatch 1 — Safe monitor registry CRUD API',
    kind: 'Capstone',
    xray: 'http',
    topics: ['Express', 'Zod', 'Security', 'REST API'],
    minutes: 25,
    overview:
      'Welcome to BeaconWatch, your second capstone: a full-stack uptime monitoring, alerting, and public status console. Milestone 1 locks down the monitor registry CRUD API. You will replace arbitrary client URLs with a safe target allowlist, reject unexpected fields with strict Zod schemas, assign owners strictly on the server, and scope every lookup with app.param.',
    objectives: [
      'Prevent SSRF by accepting allowlisted target keys instead of arbitrary client-supplied URLs.',
      'Use z.strictObject for both create and patch payloads so unexpected keys like owner return 422.',
      'Scope list and item routes via app.param returning 404 for both missing and foreign records.',
      'Return proper REST semantics: 201 with Location on create, 204 empty body on delete, 422 on bad input.',
    ],
    prerequisites:
      'Comfort with Express routing, app.param middleware, Zod schema validation, and REST status codes.',
    sections: [
      {
        heading: 'Target allowlists stop SSRF before a worker ever runs',
        body: [
          'If a monitoring API lets users submit any URL string (for example http://169.254.169.254/latest/meta-data/ or http://127.0.0.1:6379), attackers can coerce your backend worker into probing private internal services—a vulnerability known as Server-Side Request Forgery (SSRF).',
          'BeaconWatch avoids that entire class of bugs at the API boundary. Clients submit a short target key from a fixed allowlist (["api", "search", "docs"]). Only the worker resolves that key to a trusted destination from server configuration. Even in production monitoring services that must allow external URLs, strict outbound firewall rules and IP pinning remain mandatory.',
        ],
        code: {
          label: 'Strict Zod create schema with target allowlist',
          language: 'js',
          source: `const targets = ['api', 'search', 'docs']

const create = z.strictObject({
  name: z.string().trim().min(1),
  target: z.enum(targets),
  interval: z.number().int().min(15).max(3600),
})`,
          explanation:
            'trim().min(1) rejects whitespace-only names while normalizing "  Catalog " to "Catalog". z.enum(targets) blocks unlisted keys. z.number().int().min(15).max(3600) rejects decimals, too-fast polls, and extreme intervals.',
        },
      },
      {
        heading: 'Why z.strictObject beats z.object and req.body spreading',
        body: [
          'Default z.object silently strips unknown keys instead of rejecting them. Worse, the starter handler spreads ...req.body directly into the saved object! That lets a caller submit { name: "Catalog", target: "api", interval: 60, owner: "lee" } and create monitors owned by someone else (mass assignment).',
          'Switching to z.strictObject makes unexpected fields such as owner fail validation with 422—exposing tampering loudly instead of hiding it. Then construct the row exclusively from server-assigned defaults plus parsed.data: { id: String(nextId++), enabled: true, owner: req.user, ...parsed.data }. Use a separate z.strictObject({ enabled: z.boolean() }) schema for PATCH so callers can pause or resume without rewriting name, target, or owner.',
        ],
        table: {
          columns: ['Endpoint', 'Success', 'Validation / Auth', 'Scoping'],
          rows: [
            ['POST /monitors', '201 + Location: /monitors/:id', '401 no user, 422 invalid/extra keys', 'Server assigns owner: req.user'],
            ['GET /monitors', '200 JSON array', '401 no user', 'Filter r.owner === req.user'],
            ['GET /monitors/:id', '200 JSON object', '401 no user', '404 if missing or foreign'],
            ['PATCH /monitors/:id', '200 updated JSON', '422 unless strictly { enabled: boolean }', '404 if missing or foreign'],
            ['DELETE /monitors/:id', '204 empty body', '401 no user', '404 if missing/foreign/repeated'],
          ],
        },
      },
      {
        heading: 'Protect all item routes in one place with app.param',
        body: [
          'When GET, PATCH, and DELETE all operate on /monitors/:id, duplicating ownership checks in three handlers invites drift—sooner or later one route forgets the check. Express’s app.param("id", ...) runs automatically once for every route declaring :id.',
          'Inside app.param, look up rows.find(r => r.id === id && r.owner === req.user). Returning 404 for *both* nonexistent IDs and another user’s IDs prevents Lee from learning whether monitor 1 even exists. And watch out for the classic deletion bug in the starter code: rows.pop() always removes the *last* monitor instead of req.row! Use rows.splice(rows.indexOf(req.row), 1) and return res.status(204).end().',
        ],
        points: [
          'Always return Location: "/monitors/" + row.id on 201 Created so API clients can follow the newly created resource.',
          'Confirm a second DELETE on the same ID returns 404.',
          'Keep the response body genuinely empty on 204 (text === "").',
        ],
      },
    ],
    workedExample: {
      title: 'Harden all five /monitors endpoints',
      scenario:
        'Ada creates "  Catalog " targeting "api" every 15 s; Lee tries to read, patch, or delete Ada’s monitor URL and list all monitors; Ada pauses her monitor and finally deletes it twice.',
      steps: [
        {
          label: 'Lock down create schema and server ownership',
          detail:
            'Replace z.object with z.strictObject and build row from parsed.data with owner: req.user.',
          code: `const row = { id: String(nextId++), enabled: true, owner: req.user, ...parsed.data }\nres.status(201).location('/monitors/' + row.id).json(row)`,
          language: 'js',
        },
        {
          label: 'Filter GET /monitors by owner',
          detail:
            'Each authenticated caller sees only the monitors they own.',
          code: `app.get('/monitors', (req, res) => res.json(rows.filter(r => r.owner === req.user)))`,
          language: 'js',
        },
        {
          label: 'Scope app.param("id") to req.user',
          detail:
            'Match both id and owner so missing and foreign records share one 404 exit.',
          code: `req.row = rows.find(r => r.id === id && r.owner === req.user)\nif (!req.row) return res.sendStatus(404)`,
          language: 'js',
        },
        {
          label: 'Validate PATCH strictly and fix DELETE',
          detail:
            'Reject anything other than { enabled: boolean } with 422; splice the exact item and send 204.',
          code: `const change = z.strictObject({ enabled: z.boolean() }).safeParse(req.body)\nif (!change.success) return res.sendStatus(422)\nreq.row.enabled = change.data.enabled`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Hardened monitor registry',
        language: 'js',
        source: `const targets = ['api', 'search', 'docs']
const create = z.strictObject({
  name: z.string().trim().min(1),
  target: z.enum(targets),
  interval: z.number().int().min(15).max(3600),
})
const patchSchema = z.strictObject({ enabled: z.boolean() })

app.post('/monitors', (req, res) => {
  const parsed = create.safeParse(req.body)
  if (!parsed.success) return res.sendStatus(422)
  const row = { id: String(nextId++), enabled: true, owner: req.user, ...parsed.data }
  rows.push(row)
  res.status(201).location('/monitors/' + row.id).json(row)
})

app.get('/monitors', (req, res) => {
  res.json(rows.filter(r => r.owner === req.user))
})

app.param('id', (req, res, next, id) => {
  req.row = rows.find(r => r.id === id && r.owner === req.user)
  if (!req.row) return res.sendStatus(404)
  next()
})

app.get('/monitors/:id', (req, res) => res.json(req.row))

app.patch('/monitors/:id', (req, res) => {
  const change = patchSchema.safeParse(req.body)
  if (!change.success) return res.sendStatus(422)
  req.row.enabled = change.data.enabled
  res.json(req.row)
})

app.delete('/monitors/:id', (req, res) => {
  rows.splice(rows.indexOf(req.row), 1)
  res.status(204).end()
})`,
      },
      result:
        'Ada’s POST returns 201 with Location: /monitors/1 and trimmed name "Catalog". Lee gets [] on list and 404 on GET/PATCH/DELETE of /monitors/1. Invalid patches return 422. DELETE returns 204 once and 404 on retry.',
    },
    mistakes: [
      {
        title: 'Spreading raw req.body into the saved monitor',
        why: 'Even after safeParse succeeds, spreading req.body bypasses validation and lets clients inject owner or overwrite enabled.',
        wrong: `const row = { id: String(nextId++), enabled: true, ...req.body }`,
        right: `const row = { id: String(nextId++), enabled: true, owner: req.user, ...parsed.data }`,
        language: 'js',
        fix: 'Always persist parsed.data from a strict schema and set protected fields like owner on the server.',
      },
      {
        title: 'Deleting with rows.pop() instead of removing req.row',
        why: 'rows.pop() deletes whichever monitor was created last—potentially belonging to a completely different user.',
        wrong: `rows.pop()\nres.sendStatus(200)`,
        right: `rows.splice(rows.indexOf(req.row), 1)\nres.status(204).end()`,
        language: 'js',
        fix: 'Remove the exact resolved record req.row and send HTTP 204 No Content with an empty body.',
      },
    ],
    recap: [
      'Accept short allowlisted target keys (api, search, docs) instead of raw URLs to stop SSRF at the registry boundary.',
      'Use z.strictObject on POST and PATCH so unexpected keys like owner fail loudly with 422.',
      'Persist parsed.data only and assign owner: req.user and enabled: true on the server.',
      'Centralize ownership checks in app.param("id"), returning 404 for both missing and foreign records.',
      'Return 201 + Location on create, 200 on read/patch, and 204 (empty body) on delete.',
    ],
    tasks: [
      {
        title: 'Test registry boundaries against tampering',
        prompt:
          'Verify all negative security cases and lifecycle headers against your hardened /monitors API (and inspect the fixture targets in kits/beaconwatch/README.md).',
        steps: [
          'Send POST /monitors with bad name ("  "), unlisted target, interval 14/3601/22.5, and extra owner: "lee" — confirm all six return 422 and rows stays empty.',
          'Create a valid monitor as Ada and follow the Location header with GET.',
          'Switch x-demo-user to "lee" and confirm GET, PATCH, and DELETE against Ada’s Location all return 404.',
          'Pause Ada’s monitor via PATCH { enabled: false }, delete it (expect 204, empty body), then delete again (expect 404).',
        ],
        expected:
          'Every invalid/tampered payload yields 422; every cross-user item request yields 404; create emits 201 + Location; delete emits 204 once then 404.',
        reference: {
          label: 'Smoke check sequence',
          language: 'bash',
          source: `# Expect 422 for extra field "owner":
# POST /monitors { "name": "Catalog", "target": "api", "interval": 60, "owner": "lee" }
# Expect 201 + Location: /monitors/1:
# POST /monitors { "name": "  Catalog ", "target": "api", "interval": 60 }
# Expect 404 for Lee touching /monitors/1:
# GET/PATCH/DELETE /monitors/1 (x-demo-user: lee)`,
          note: 'In production, separate the private monitor config, the worker job payload, and the public status projection.',
        },
      },
    ],
    questions: [
      {
        question: 'Why does BeaconWatch require target: z.enum(["api", "search", "docs"]) instead of accepting any client-provided URL?',
        options: [
          'Express cannot parse strings containing colons or slashes.',
          'Allowlisting short keys resolved by server configuration prevents clients from tricking the worker into probing arbitrary internal addresses (SSRF).',
          'Zod does not support URL strings.',
          'Short keys reduce the JSON size enough to skip gzip.',
        ],
        correct: 1,
        explanation:
          'Accepting arbitrary URLs lets attackers point your worker at loopback or cloud metadata endpoints. Allowlisted keys keep destinations in trusted server configuration.',
      },
      {
        question: 'What is the difference between z.object(...) and z.strictObject(...) when a client sends { enabled: false, owner: "lee" } to PATCH?',
        options: [
          'z.object rejects it with 403 while z.strictObject returns 401.',
          'z.object strips unknown keys silently and succeeds, whereas z.strictObject rejects the unexpected owner field with 422.',
          'z.strictObject automatically updates owner.',
          'There is no difference; they are aliases.',
        ],
        correct: 1,
        explanation:
          'z.strictObject catches unexpected fields immediately so tampering attempts fail validation loudly instead of silently passing.',
      },
      {
        question: 'Lee sends DELETE /monitors/1, which belongs to Ada. Why should app.param return 404 rather than 403?',
        options: [
          'HTTP forbids 403 on DELETE routes.',
          'Returning 404 for both missing and foreign monitors avoids leaking whether monitor 1 exists for another user.',
          '404 automatically deletes the record for safety.',
          'Express converts 403 to 204 inside app.param.',
        ],
        correct: 1,
        explanation:
          'When scoping records per owner, treating nonexistent and foreign IDs identically as 404 prevents ID enumeration across accounts.',
      },
    ],
    nextPreview:
      'Tomorrow in BeaconWatch 2 you build the background health-check worker that probes due monitors concurrently with per-probe AbortController timeouts and zero overlapping runs.',
    xrayNote:
      'In HTTP X-Ray, send a POST with a blank name and watch validation stop the request before storage—protecting the worker you build tomorrow from bad definitions.',
  },
  {
    day: 85,
    project: beacon(2),
    title: 'BeaconWatch 2 — Bounded health-check worker & timeouts',
    kind: 'Capstone',
    xray: 'loop',
    topics: ['Node.js', 'Concurrency', 'AbortController', 'Scheduling'],
    minutes: 25,
    overview:
      'Now that BeaconWatch stores validated monitors, it needs a scheduler worker that runs checks reliably. A naive Promise.all(rows.map(probe)) hammers slow endpoints with overlapping calls, leaks timers, counts 404s as healthy, and aborts the entire batch if one service throws. Today you fix createWorker with synchronous ownership locks, start-time scheduling, AbortController deadlines, and per-probe error isolation.',
    objectives: [
      'Filter due enabled monitors and reserve ownership in an active Set before the first await.',
      'Schedule the next check from the attempt’s start time in milliseconds (nowMs + interval * 1000).',
      'Enforce per-probe deadlines with AbortController + setTimeout and clear timers in finally.',
      'Treat only HTTP 2xx as healthy and isolate single probe rejections from healthy siblings.',
    ],
    prerequisites:
      'Familiarity with JavaScript async/await, event loop ticks, Promise.all, Set/Map, and AbortController.',
    sections: [
      {
        heading: 'Reserve active ownership synchronously before awaiting',
        body: [
          'Suppose the scheduler calls tick([a, b], 0) and then, while target "api" is still hanging, calls tick([a], 20000). Even though 20 seconds have elapsed, monitor a’s previous probe is still running! If you added a to active *after* awaiting probe, both ticks would see active.has("a") === false and launch duplicate probes against an already struggling service.',
          'Track two separate facts inside createWorker’s closure: active (a Set of IDs currently in flight) and next (a Map of earliest next start time in ms). Check !enabled || active.has(id) || nowMs < (next.get(id) ?? 0) synchronously inside rows.map *before* the first await. Immediately call active.add(id) and next.set(id, nowMs + interval * 1000). Scheduling from nowMs keeps probe cadence steady instead of drifting by probe duration.',
        ],
        code: {
          label: 'Eligibility check and synchronous reservation',
          language: 'js',
          source: `const active = new Set()
const next = new Map()

return async function tick(rows, nowMs) {
  await Promise.all(rows.map(async row => {
    const { id, target, interval, enabled } = row
    if (!enabled || active.has(id) || nowMs < (next.get(id) ?? 0)) return
    active.add(id)
    next.set(id, nowMs + interval * 1000)
    // ... first await happens only after reservation
  }))
}`,
          explanation:
            'Because JavaScript runs synchronously until the first await expression, both active.add(id) and next.set(...) execute atomically relative to any second tick call.',
        },
      },
      {
        heading: 'Enforce per-probe timeouts and clean up in finally',
        body: [
          'A hung TCP socket can tie up a worker forever if you await probe(target) with no deadline. Create a fresh AbortController and timer for each individual attempt: const timer = setTimeout(() => controller.abort(), timeoutMs). Pass controller.signal as the second argument to probe(target, controller.signal).',
          'Cleaning up inside finally is mandatory: clearTimeout(timer) cancels the countdown as soon as a fast probe finishes so no stray timer fires later or holds the Node.js event loop open, and active.delete(id) frees the monitor lock whether the probe succeeded, timed out, or threw.',
        ],
        table: {
          columns: ['Probe outcome', 'status / error', 'ok value', 'Cleanup in finally'],
          rows: [
            ['Healthy response', '200, 204, 299', 'true', 'clearTimeout + active.delete'],
            ['Redirect or client/server error', '301, 404, 503', 'false', 'clearTimeout + active.delete'],
            ['Timeout exceeded', 'signal aborted → rejects', 'false', 'clearTimeout + active.delete'],
            ['Network exception', 'throws Error("down")', 'false', 'clearTimeout + active.delete'],
          ],
        },
      },
      {
        heading: 'Isolate failures and judge health by 2xx only',
        body: [
          'In the starter code, ok: status < 500 mistakenly treats 301 redirects and 404 Not Found pages as "up"! Strict uptime monitoring accepts only 2xx responses: ok = status >= 200 && status < 300.',
          'Also notice what happens when Promise.all wraps async callbacks with no try/catch: if monitor a throws Error("down"), Promise.all rejects immediately and drops the recorded sample for monitor b! Wrapping each probe inside its own try/catch sets ok = false, cleans up in finally, and calls record({ id, at: nowMs, ok }) so healthy neighbors always report on time.',
        ],
        points: [
          'Notice interval is stored in seconds (15–3600), so multiply by 1000 when comparing against nowMs.',
          'A process-local Set coordinates only one Node process; multi-worker clusters need leases or a durable queue with idempotency keys.',
          'For latency measurement in real Node workers, prefer a monotonic clock such as performance.now() rather than wall-clock Date.now().',
        ],
      },
    ],
    workedExample: {
      title: 'Harden createWorker for overlapping ticks, errors, and timeouts',
      scenario:
        'Monitor a polls every 15 s (enabled), monitor b polls every 60 s (paused or enabled). Test duplicate ticks, a rejected probe on a alongside b returning 299, and an overdue probe aborting after timeoutMs.',
      steps: [
        {
          label: 'Create closure-scoped active Set and next Map',
          detail:
            'Track running probes separately from scheduled timestamps across ticks.',
          code: `const active = new Set()\nconst next = new Map()`,
          language: 'js',
        },
        {
          label: 'Skip disabled, busy, or not-yet-due monitors',
          detail:
            'Reserve ownership and schedule next using interval * 1000 before awaiting.',
          code: `if (!enabled || active.has(id) || nowMs < (next.get(id) ?? 0)) return\nactive.add(id)\nnext.set(id, nowMs + interval * 1000)`,
          language: 'js',
        },
        {
          label: 'Create per-probe AbortController and timeout',
          detail:
            'Pass controller.signal to probe and check strictly for 2xx status codes.',
          code: `const controller = new AbortController()\nconst timer = setTimeout(() => controller.abort(), timeoutMs)\nlet ok = false\ntry {\n  const status = await probe(target, controller.signal)\n  ok = status >= 200 && status < 300\n} catch {\n  ok = false\n}`,
          language: 'js',
        },
        {
          label: 'Release timer and lock in finally, then record',
          detail:
            'Always clearTimeout and remove id from active before emitting the sample.',
          code: `finally {\n  clearTimeout(timer)\n  active.delete(id)\n}\nrecord({ id, at: nowMs, ok })`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete createWorker implementation',
        language: 'js',
        source: `export function createWorker(probe, record, timeoutMs = 5000) {
  const active = new Set()
  const next = new Map()

  return async function tick(rows, nowMs) {
    await Promise.all(
      rows.map(async row => {
        const { id, target, interval, enabled } = row
        if (!enabled || active.has(id) || nowMs < (next.get(id) ?? 0)) return
        active.add(id)
        next.set(id, nowMs + interval * 1000)
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), timeoutMs)
        let ok = false
        try {
          const status = await probe(target, controller.signal)
          ok = status >= 200 && status < 300
        } catch {
          ok = false
        } finally {
          clearTimeout(timer)
          active.delete(id)
        }
        record({ id, at: nowMs, ok })
      })
    )
  }
}`,
      },
      result:
        'Paused monitors stay idle; concurrent ticks launch a single probe per monitor while running distinct monitors in parallel; a throwing probe records ok: false without hiding siblings; timed-out probes abort once and recover cleanly next interval.',
    },
    mistakes: [
      {
        title: 'Adding id to active after await probe(...)',
        why: 'Yielding at await lets a second scheduler tick enter and see active.has(id) === false, spawning overlapping probes.',
        wrong: `const status = await probe(target)\nactive.add(id)`,
        right: `active.add(id)\nnext.set(id, nowMs + interval * 1000)\nconst status = await probe(target, controller.signal)`,
        language: 'js',
        fix: 'Add the monitor id to active and schedule next synchronously before the first await.',
      },
      {
        title: 'Forgetting clearTimeout(timer) on fast completion',
        why: 'Even after probe resolves in 10 ms, an uncancelled timeout fires later, aborting an already finished signal and holding memory.',
        wrong: `setTimeout(() => controller.abort(), timeoutMs)\nawait probe(target, controller.signal)`,
        right: `const timer = setTimeout(() => controller.abort(), timeoutMs)\ntry { ... } finally {\n  clearTimeout(timer)\n  active.delete(id)\n}`,
        language: 'js',
        fix: 'Store the timer handle and call clearTimeout(timer) plus active.delete(id) inside finally.',
      },
    ],
    recap: [
      'Separate ownership (active Set) from eligibility (next Map): an overdue monitor might still be running.',
      'Reserve active.add(id) and compute next from start time (nowMs + interval * 1000) before the first await.',
      'Wrap every probe with its own AbortController and timer, releasing both in finally.',
      'Count only HTTP 2xx responses (200–299) as healthy; 301, 404, and 503 are all ok: false.',
      'Catch failures inside each probe task so one broken endpoint never cancels healthy neighbors inside Promise.all.',
    ],
    tasks: [
      {
        title: 'Verify overlap, timeout, and recovery boundaries',
        prompt:
          'Exercise createWorker deterministically by injecting a fake probe function and explicit nowMs timestamps.',
        steps: [
          'Call tick([a, { ...b, enabled: false }], t) at t = 0, 14999, and 15000 (a has interval 15) — confirm a runs at 0 and 15000 only.',
          'Fire tick([a, b], 0) and tick([a], 20000) without awaiting the first; confirm a and b start once each.',
          'Make a hang until signal aborts with timeoutMs = 12, then recover on the next tick at 15000.',
          'Return 301 and 404 with timeoutMs = 8 and wait 25 ms; confirm both record ok: false and neither signal aborted.',
        ],
        expected:
          'Zero duplicate concurrent probes, exact 15 s boundaries, single abort on timeout, clean recovery on next interval, and no stray post-completion aborts.',
        reference: {
          label: 'Deterministic boundary check',
          language: 'js',
          source: `const a = { id: 'a', target: 'api', interval: 15, enabled: true }
const out = []
const tick = createWorker(async () => 204, r => out.push(r))
for (const t of [0, 14999, 15000]) await tick([a], t)
console.log(out) // [{ id: 'a', at: 0, ok: true }, { id: 'a', at: 15000, ok: true }]`,
          note: 'Injecting probe, record, and nowMs makes async schedulers fast and deterministic to unit test without real sleeps.',
        },
      },
    ],
    questions: [
      {
        question: 'When must createWorker insert a monitor’s id into the active Set?',
        options: [
          'Inside finally after the probe settles.',
          'Right after await probe(...) returns.',
          'Synchronously before the first await expression.',
          'Only after a probe fails.',
        ],
        correct: 2,
        explanation:
          'Because a second tick can execute while the first probe is awaiting, reserving the id before yielding prevents overlapping probes.',
      },
      {
        question: 'A monitor responds with HTTP 301 or 404 in 5 ms (timeoutMs is 8 ms). What should happen?',
        options: [
          'ok is true because status < 500, and the timer fires after 8 ms.',
          'ok is false because only 2xx is healthy, and clearTimeout cancels the timer so signal.aborted stays false.',
          'Promise.all throws immediately and skips all other monitors.',
          'The monitor is automatically deleted from active without recording a sample.',
        ],
        correct: 1,
        explanation:
          'Only 200–299 responses count as up, and finally clears the timeout immediately upon completion so the signal never aborts afterward.',
      },
      {
        question: 'Why compute next.set(id, nowMs + interval * 1000) using start time rather than completion time?',
        options: [
          'To convert seconds into milliseconds and keep scheduling cadence steady instead of drifting by probe duration.',
          'Because completion time is always zero.',
          'Because AbortController requires start time.',
          'To allow overlapping probes on the same service.',
        ],
        correct: 0,
        explanation:
          'Scheduling from start time preserves consistent intervals (0 s, 15 s, 30 s) even when probes take varying durations, while active prevents overlaps if one runs past its interval.',
      },
    ],
    nextPreview:
      'In BeaconWatch 3 you aggregate those stored samples in MongoDB to compute exact uptime percentages and nearest-rank p95 latency without dropping timeouts.',
    xrayNote:
      'Run a slow response scene in Event Loop X-Ray and compare initiation vs completion order. Watch how marking the monitor busy synchronously keeps overlapping ticks serialized per id.',
  },
  {
    day: 86,
    project: beacon(3),
    title: 'BeaconWatch 3 — Uptime & nearest-rank p95 latency metrics',
    kind: 'Capstone',
    xray: 'mongo',
    topics: ['MongoDB', 'Aggregation', 'Metrics', 'Percentiles'],
    minutes: 25,
    overview:
      'Two classic reporting bugs plague monitoring dashboards: filtering out failed probes at the top (making uptime permanently read 100%) and summarizing latency with an average (hiding painful slow spikes). Today you build summarize(samples, from, to) using a half-open [from, to) window, separate uptime and latency denominators, and exact nearest-rank p95 in MongoDB aggregation.',
    objectives: [
      'Filter time ranges with half-open intervals [from, to) so boundary samples are never counted twice.',
      'Keep failed and timed-out probes in the uptime denominator while filtering null ms out of latency.',
      'Compute exact nearest-rank p95 via ceil(n * 0.95) - 1, preserving valid 0 ms values.',
      'Return null for p95 when a monitor has zero numeric latency durations.',
    ],
    prerequisites:
      'Comfort with MongoDB aggregation stages ($match, $sort, $group, $set, $project) and array operators ($filter, $isNumber, $arrayElemAt).',
    sections: [
      {
        heading: 'Half-open windows [from, to) prevent boundary double-counting',
        body: [
          'Suppose hourly reports run from 0 to 10 and 10 to 20. If your query uses inclusive bounds { $gte: from, $lte: to }, a probe recorded at exactly timestamp 10 appears in *both* hourly reports—inflating total check counts.',
          'Always use a half-open interval: { at: { $gte: from, $lt: to } }. Timestamp 10 belongs exclusively to [10, 20), never to [0, 10). Adjacent windows tile the timeline cleanly with zero gaps and zero overlaps.',
        ],
        points: [
          'An empty reporting window simply produces []—never invent synthetic 100% uptime rows.',
          'Do NOT add ok: true or ms: { $ne: null } inside $match; doing so deletes outages from the uptime denominator!',
        ],
      },
      {
        heading: 'Separate availability and latency denominators',
        body: [
          'Availability (uptime) asks: "Out of every scheduled probe in this window, what percentage succeeded?" A timed-out probe has ok: false and ms: null—it MUST count toward checks and lower uptime. Computing ratio: { $avg: { $cond: ["$ok", 1, 0] } } averages 1s and 0s across every check; multiplying by 100 yields the exact unrounded uptime percentage.',
          'Latency (p95) asks: "Of the probes that produced a numeric duration, what duration were 95% of them at or below?" Note two subtleties: an HTTP 500 error still has a numeric duration (so keep it in latency), and a fast local probe can legitimately measure 0 ms (never filter truthiness with if (ms)!). Sort { ms: 1 } before $group + $push: "$ms", then filter the pushed array with $isNumber: "$$time" so nulls disappear while 0 stays.',
        ],
        code: {
          label: 'Sorting, grouping, and filtering numeric durations',
          language: 'js',
          source: `{ $match: { at: { $gte: from, $lt: to } } },
{ $sort: { ms: 1 } },
{
  $group: {
    _id: '$monitor',
    checks: { $sum: 1 },
    ratio: { $avg: { $cond: ['$ok', 1, 0] } },
    raw: { $push: '$ms' },
  },
},
{
  $set: {
    times: {
      $filter: { input: '$raw', as: 'time', cond: { $isNumber: '$$time' } },
    },
  },
}`,
          explanation:
            'Because $sort orders documents by ms ascending before $group runs, $push preserves sorted order inside raw. $filter keeps only numeric entries (including 0) and removes null timeouts.',
        },
      },
      {
        heading: 'Why nearest-rank p95 beats average',
        body: [
          'Suppose 19 requests finish in 10–19 ms and 1 outlier takes 9,000 ms. The average reports ~464 ms—a number representing *nobody’s* real experience! Nearest-rank p95 sorts the n measured durations ascending and selects the element at 1-based rank ceil(n × 0.95).',
          'Because MongoDB array indices are zero-based, subtract 1: index = ceil(n × 0.95) − 1. For n = 20, ceil(20 × 0.95) = 19, so index 18 (the 19th smallest value, 19 ms) is returned—ignoring the single 9,000 ms outlier above it. Always guard n > 0 with $cond so all-null timeout groups return p95: null rather than throwing or returning undefined.',
        ],
        table: {
          columns: ['Sample count (n)', 'n × 0.95', 'ceil(n × 0.95)', 'Zero-based index'],
          rows: [
            ['0 (all null)', '—', '—', 'Return null'],
            ['1', '0.95', '1', '0 (1st element)'],
            ['3', '2.85', '3', '2 (3rd / largest element)'],
            ['20', '19.0', '19', '18 (19th smallest element)'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Build summarize(samples, from, to)',
      scenario:
        'Verify boundary handling on [1, 3) vs [3, 4), exact p95 on 20 reversed durations containing one 9000 ms spike, null timeouts paired with 0 ms, and empty windows.',
      steps: [
        {
          label: 'Filter strictly to [from, to) and sort ascending by ms',
          detail:
            'Keep failed and timed-out probes so uptime includes them; sort ms before pushing.',
          code: `{ $match: { at: { $gte: from, $lt: to } } },\n{ $sort: { ms: 1 } }`,
          language: 'js',
        },
        {
          label: 'Group checks, success ratio, and raw durations',
          detail:
            'Average 1 for ok true and 0 for ok false across every check in the group.',
          code: `{ $group: { _id: '$monitor', checks: { $sum: 1 }, ratio: { $avg: { $cond: ['$ok', 1, 0] } }, raw: { $push: '$ms' } } }`,
          language: 'js',
        },
        {
          label: 'Filter numeric latencies and record n',
          detail:
            'Use $isNumber so null timeouts are excluded while valid 0 ms measurements stay.',
          code: `{ $set: { times: { $filter: { input: '$raw', as: 'time', cond: { $isNumber: '$$time' } } } } },\n{ $set: { n: { $size: '$times' } } }`,
          language: 'js',
        },
        {
          label: 'Project uptime, guarded nearest-rank p95, and sort by monitor',
          detail:
            'Multiply ratio by 100, guard n > 0 before $arrayElemAt, and return sorted results.',
          code: `p95: { $cond: [{ $gt: ['$n', 0] }, { $arrayElemAt: ['$times', { $subtract: [{ $ceil: { $multiply: ['$n', 0.95] } }, 1] }] }, null] }`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete summarize pipeline',
        language: 'js',
        source: `import { aggregate } from 'mingo'

export function summarize(samples, from, to) {
  return aggregate(samples, [
    { $match: { at: { $gte: from, $lt: to } } },
    { $sort: { ms: 1 } },
    {
      $group: {
        _id: '$monitor',
        checks: { $sum: 1 },
        ratio: { $avg: { $cond: ['$ok', 1, 0] } },
        raw: { $push: '$ms' },
      },
    },
    {
      $set: {
        times: {
          $filter: { input: '$raw', as: 'time', cond: { $isNumber: '$$time' } },
        },
      },
    },
    { $set: { n: { $size: '$times' } } },
    {
      $project: {
        _id: 0,
        monitor: '$_id',
        checks: 1,
        uptime: { $multiply: ['$ratio', 100] },
        p95: {
          $cond: [
            { $gt: ['$n', 0] },
            {
              $arrayElemAt: [
                '$times',
                { $subtract: [{ $ceil: { $multiply: ['$n', 0.95] } }, 1] },
              ],
            },
            null,
          ],
        },
      },
    },
    { $sort: { monitor: 1 } },
  ])
}`,
      },
      result:
        'Adjacent windows [1, 3) and [3, 4) never double-count timestamp 3; 20 values (1..19 plus 9000) yield p95: 19; all-null groups yield p95: null while 0 ms stays p95: 0; failed HTTP probes keep their duration and lower uptime.',
    },
    mistakes: [
      {
        title: 'Filtering ok: true in $match',
        why: 'Dropping failed probes before $group erases outages from checks and turns uptime into 100% permanently.',
        wrong: `{ $match: { at: { $gte: from, $lte: to }, ok: true } }`,
        right: `{ $match: { at: { $gte: from, $lt: to } } }`,
        language: 'js',
        fix: 'Filter only the half-open time window [from, to) in $match, then separate uptime and latency inside $group/$set.',
      },
      {
        title: 'Dropping zero-millisecond latencies with a truthiness check',
        why: '0 is falsy in JavaScript, so checking truthiness discards fast local probes alongside null timeouts.',
        wrong: `cond: '$$time'`,
        right: `cond: { $isNumber: '$$time' }`,
        language: 'js',
        fix: 'Use $isNumber so null is excluded while numeric 0 remains a valid latency sample.',
      },
    ],
    recap: [
      'Always use half-open intervals [from, to) ($gte and $lt) so adjacent reporting windows never double-count edge timestamps.',
      'Never drop failed or timed-out probes at $match; count them in checks and average 1/0 for exact uptime.',
      'Sort ms ascending before $group + $push, then filter with $isNumber to drop nulls while retaining 0 ms.',
      'Compute nearest-rank p95 with zero-based index ceil(n × 0.95) − 1 and return null when n === 0.',
      'On very large production datasets, switch from exact pushed arrays to bounded histogram buckets or approximate percentiles.',
    ],
    tasks: [
      {
        title: 'Compare exact p95 against approximate percentiles',
        prompt:
          'Verify all edge cases on summarize() and inspect kits/beaconwatch/project.mjs, which caps local history at 96 checks per monitor so exact p95 stays tiny.',
        steps: [
          'Feed rows at timestamps 0, 1, 2, 3 into summarize(rows, 1, 3) and summarize(rows, 3, 4) and confirm timestamp 3 appears only once.',
          'Pass 20 latencies (1–19 plus one 9000 ms outlier) and confirm p95 is 19, not 9000 or 464.',
          'Pass two null-timeout rows for monitor "a" and [null, 0] for "b"; confirm a gives p95: null and b gives p95: 0.',
          'Pass an empty array [] and confirm the output is [].',
        ],
        expected:
          'Half-open windows match cleanly, p95 equals 19 for the 20-sample spike test, null vs 0 ms are handled accurately, and empty input returns [].',
        reference: {
          label: 'All-null vs 0 ms check',
          language: 'js',
          source: `const rows = [
  { monitor: 'a', at: 0, ok: false, ms: null },
  { monitor: 'a', at: 1, ok: false, ms: null },
  { monitor: 'b', at: 2, ok: false, ms: null },
  { monitor: 'b', at: 3, ok: true, ms: 0 },
]
console.log(summarize(rows, 0, 8))
// [{ monitor: 'a', checks: 2, uptime: 0, p95: null },
//  { monitor: 'b', checks: 2, uptime: 50, p95: 0 }]`,
          note: 'Notice MongoDB also offers an approximate $percentile operator for massive streams; always document which method and check frequency your SLA uses.',
        },
      },
    ],
    questions: [
      {
        question: 'A monitor records 20 sorted numeric latencies. Which value is the nearest-rank 95th percentile?',
        options: [
          'The 19th smallest (zero-based index 18).',
          'The 20th smallest (zero-based index 19).',
          'The mean of all 20 values.',
          'The median (index 9).',
        ],
        correct: 0,
        explanation:
          'ceil(20 × 0.95) = 19, which maps to zero-based index 18. A single massive outlier at index 19 sits above p95.',
      },
      {
        question: 'Why must summarize keep timed-out samples (ok: false, ms: null) past the initial $match stage?',
        options: [
          'Because $arrayElemAt crashes if no nulls are present.',
          'Because timeouts still count as failed checks in the uptime denominator even though they are filtered out of latency p95.',
          'Because MongoDB treats null as 0 ms during p95 calculation.',
          'To keep half-open intervals balanced.',
        ],
        correct: 1,
        explanation:
          'Availability and latency measure different things: dropping timeouts at $match inflates uptime falsely.',
      },
      {
        question: 'Sample timestamp 3 sits on the boundary between [1, 3) and [3, 4). Which window includes it?',
        options: [
          'Both windows.',
          'Only [1, 3).',
          'Only [3, 4).',
          'Neither window.',
        ],
        correct: 2,
        explanation:
          'Half-open intervals use $gte: from and $lt: to, placing the boundary strictly in the next window so every sample counts once.',
      },
    ],
    nextPreview:
      'In BeaconWatch 4 you prevent alert flapping and duplicate outage notifications by turning raw probe streams into a pure hysteresis state machine.',
    xrayNote:
      'In Mongo X-Ray, inspect how document counts change across $group: one row per monitor remains, carrying full checks count plus sorted durations before $project emits p95.',
  },
  {
    day: 87,
    project: beacon(4),
    title: 'BeaconWatch 4 — Incident hysteresis state machine',
    kind: 'Capstone',
    xray: 'react',
    topics: ['State Machines', 'React', 'useReducer', 'Alerting'],
    minutes: 25,
    overview:
      'A single dropped packet should never wake an engineer at 3 a.m., and replaying an old sample should never emit a duplicate outage page. Today you write the pure reducer transition(state, sample) using hysteresis—3 consecutive failures to open an incident, 2 consecutive successes to resolve it—plus a monotonic sequence guard and transition-only event records.',
    objectives: [
      'Explain why asymmetric hysteresis thresholds dampen alert flapping without hiding sustained outages.',
      'Guard against duplicate and out-of-order samples with seq <= state.last.',
      'Write a pure, immutable reducer compatible with React useReducer.',
      'Emit { seq, type: "opened" | "resolved" } records only on actual status transitions.',
    ],
    prerequisites:
      'Comfort with React useReducer, pure functions, and immutable object/array updates.',
    sections: [
      {
        heading: 'Why hysteresis prevents flapping alerts',
        body: [
          'If a monitor flips straight from up to down on one failed probe and back up on one success, a flaky Wi-Fi blip or momentary restart produces a storm of open/resolve pages—called alert flapping. Engineers quickly mute noisy alerts, causing them to miss real outages.',
          'Hysteresis introduces memory via an opposing streak counter (run). BeaconWatch starts up with run: 0. To open an incident, it demands 3 consecutive failures (ok: false). Once down, it refuses to resolve on a lucky single pass—it requires 2 consecutive successes (ok: true). Any sample that agrees with the current status immediately resets run back to 0.',
        ],
        table: {
          columns: ['Current status', 'Sample ok', 'Matches status?', 'Next run', 'Transition threshold'],
          rows: [
            ['up', 'true', 'Yes (agreement)', '0', 'Stay up'],
            ['up', 'false', 'No (opposing)', 'state.run + 1', 'Open incident at run === 3'],
            ['down', 'false', 'Yes (agreement)', '0', 'Stay down'],
            ['down', 'true', 'No (opposing)', 'state.run + 1', 'Resolve incident at run === 2'],
          ],
        },
      },
      {
        heading: 'Replay protection with seq <= state.last',
        body: [
          'Monitoring streams deliver retries and delayed packets. Suppose failure #18 was already processed and pushed run to 2. If sample #18 arrives a second time—or a delayed packet #12 shows up late—feeding it into the streak counter would trigger a bogus outage.',
          'Begin transition(state, { seq, ok }) with if (seq <= state.last) return state. Returning the exact previous state reference keeps counters untouched, skips creating any new event, and lets React bail out with zero extra work.',
        ],
        code: {
          label: 'Pure hysteresis transition reducer',
          language: 'js',
          source: `export const initial = { status: 'up', run: 0, last: 0, events: [] }

export function transition(state, { seq, ok }) {
  if (seq <= state.last) return state
  const up = state.status === 'up'
  const run = up === ok ? 0 : state.run + 1
  if (run < (up ? 3 : 2)) {
    return { ...state, last: seq, run }
  }
  const status = up ? 'down' : 'up'
  const event = { seq, type: up ? 'opened' : 'resolved' }
  return { status, run: 0, last: seq, events: [...state.events, event] }
}`,
          explanation:
            'Notice how up === ok neatly detects agreement in both directions: (up && ok) or (!up && !ok). When run reaches the threshold (3 when up, 2 when down), status flips, run resets to 0, and exactly one immutable event is appended.',
        },
      },
      {
        heading: 'Events mark transitions, not ongoing states',
        body: [
          'A sustained outage of five straight failures [0, 0, 0, 0, 0] produces exactly ONE event: { seq: 3, type: "opened" }. Failures #4 and #5 agree with status: "down", so they reset run to 0 and advance last without paging the team again.',
          'Keeping transition pure—returning brand-new objects and arrays rather than calling state.events.push(...)—makes it trivial to test with Object.freeze snapshots, replay deterministically on the server, and plug directly into React’s useReducer(transition, initial). In production, persist the updated monitor state and its notification outbox record inside the same database transaction.',
        ],
        points: [
          'In the interactive UI, sending sample(false) passes { seq: state.last + 1, ok: false } into dispatch.',
          'Add aria-live="polite" on the event list so screen readers announce opened and resolved transitions automatically.',
          'Pick thresholds intentionally: higher thresholds cut false positives but increase detection delay.',
        ],
      },
    ],
    workedExample: {
      title: 'Fold a flapping sequence through transition()',
      scenario:
        'Trace [0, 0, 0, 1, 0, 1, 1, 0, 0, 0] (0 = fail, 1 = pass) starting from initial = { status: "up", run: 0, last: 0, events: [] }.',
      steps: [
        {
          label: 'Samples 1–3 (0, 0, 0): open incident',
          detail:
            'Opposing failure streak rises 1 → 2 → 3; at seq 3 status flips to down, run resets to 0, emitting { seq: 3, type: "opened" }.',
          code: `{ status: 'down', run: 0, last: 3, events: [{ seq: 3, type: 'opened' }] }`,
          language: 'js',
        },
        {
          label: 'Samples 4–5 (1, 0): broken recovery streak',
          detail:
            'seq 4 (pass) raises recovery run to 1; seq 5 (fail) agrees with down and resets run back to 0!',
          code: `seq 4 -> run: 1 (still down)\nseq 5 -> run: 0 (still down)`,
          language: 'js',
        },
        {
          label: 'Samples 6–7 (1, 1): resolve incident',
          detail:
            'Two consecutive passes hit the down → up threshold, flipping status to up and emitting { seq: 7, type: "resolved" }.',
          code: `{ status: 'up', run: 0, last: 7, events: [..., { seq: 7, type: 'resolved' }] }`,
          language: 'js',
        },
        {
          label: 'Samples 8–10 (0, 0, 0): reopen cleanly',
          detail:
            'Three fresh failures open a second incident at seq 10.',
          code: `[{ seq: 3, type: 'opened' }, { seq: 7, type: 'resolved' }, { seq: 10, type: 'opened' }]`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete timeline component using useReducer',
        language: 'jsx',
        source: `import { useReducer } from 'react'

export const initial = { status: 'up', run: 0, last: 0, events: [] }

export function transition(state, { seq, ok }) {
  if (seq <= state.last) return state
  const up = state.status === 'up'
  const run = up === ok ? 0 : state.run + 1
  if (run < (up ? 3 : 2)) return { ...state, last: seq, run }
  const status = up ? 'down' : 'up'
  const event = { seq, type: up ? 'opened' : 'resolved' }
  return { status, run: 0, last: seq, events: [...state.events, event] }
}

export default function Timeline() {
  const [state, send] = useReducer(transition, initial)
  const sample = ok => send({ seq: state.last + 1, ok })
  return (
    <main>
      <output>{state.status}</output>
      <p>Sample {state.last} · Opposing streak {state.run}</p>
      <button onClick={() => sample(false)}>Failure</button>
      <button onClick={() => sample(true)}>Success</button>
      <ol aria-live="polite">
        {state.events.map(e => <li key={e.seq}>#{e.seq} · Incident {e.type}</li>)}
      </ol>
    </main>
  )
}`,
      },
      result:
        'A brief [0, 0, 1, 0] blip stays up with 0 events; five failures open once; a broken recovery resets run; replaying seq <= state.last leaves frozen snapshots untouched.',
    },
    mistakes: [
      {
        title: 'Mutating state.events with push()',
        why: 'Mutating incoming state breaks React change detection, corrupts time-travel debugging, and throws on frozen snapshots.',
        wrong: `state.events.push(event)\nreturn state`,
        right: `return { status, run: 0, last: seq, events: [...state.events, event] }`,
        language: 'js',
        fix: 'Return a new object and a new events array on every transition.',
      },
      {
        title: 'Forgetting to guard seq <= state.last',
        why: 'A replayed failure packet gets counted twice, prematurely opening an incident on two failures instead of three.',
        wrong: `const up = state.status === 'up'`,
        right: `if (seq <= state.last) return state\nconst up = state.status === 'up'`,
        language: 'js',
        fix: 'Check the sequence high-water mark before updating run or status.',
      },
    ],
    recap: [
      'Hysteresis dampens alert flapping with asymmetric thresholds: 3 consecutive failures to open, 2 consecutive successes to resolve.',
      'Return state immediately whenever seq <= state.last to ignore duplicate or delayed samples.',
      'Agreement with the current status (up === ok) resets run back to 0.',
      'Emit { seq, type: "opened" | "resolved" } only on status transitions, never on repeated ongoing states.',
      'Write reducers purely with immutable spreads so React useReducer and server tests stay predictable.',
    ],
    tasks: [
      {
        title: 'Run the BeaconWatch incident drill',
        prompt:
          'Test your reducer against flapping and replay sequences, then compare with the 3-fail / 2-pass drill described in kits/beaconwatch/README.md.',
        steps: [
          'Fold [0, 0, 1, 0] through transition() and verify status stays "up", run is 1, and events is [].',
          'Fold [0, 0, 0, 0, 0] and confirm exactly one "opened" event at seq 3.',
          'Freeze { status: "up", run: 2, last: 18, events: Object.freeze([]) } and feed seq 18 and 12 (no change), then seq 21 (opens at 21 without mutating old).',
          'In the interactive Timeline, click Failure 3 times (down, 1 event), Success once (still down), then Success again (up, 2 events).',
        ],
        expected:
          'Brief blips never page, sustained outages open once, replays are ignored safely, and recovery requires two consecutive successes.',
        reference: {
          label: 'Reducer test helper',
          language: 'js',
          source: `const play = bits =>
  bits.reduce((state, n, i) => transition(state, { seq: i + 1, ok: !!n }), initial)

console.log(play([0, 0, 1, 0]).events)          // []
console.log(play([0, 0, 0, 0, 0]).events)       // [{ seq: 3, type: 'opened' }]
console.log(play([0, 0, 0, 1, 0, 1, 1]).events) // opened #3, resolved #7`,
          note: 'In the local kit, every transition writes an outbox record alongside the new state—the exact bridge into Day 88’s webhook dispatcher.',
        },
      },
    ],
    questions: [
      {
        question: 'An open incident (status: "down") receives success, failure, success. What is its resulting state?',
        options: [
          'Resolved (up), because it received two total successes.',
          'Still down with recovery streak run: 1.',
          'Still down with run: 0.',
          'Opened a second incident event.',
        ],
        correct: 1,
        explanation:
          'The intervening failure agrees with status: "down" and resets run to 0, so the final success starts a fresh recovery streak of 1.',
      },
      {
        question: 'Sample #18 was already applied (status: "up", run: 2, last: 18). Sample #18 arrives again with ok: false. What must transition return?',
        options: [
          'Open an incident at seq 18.',
          'The exact unchanged state (run remains 2, no event emitted).',
          'Reset run to 0.',
          'Throw a RangeError.',
        ],
        correct: 1,
        explanation:
          'The seq <= state.last guard stops replayed or late samples before any counter or event changes.',
      },
      {
        question: 'When should BeaconWatch append an event object to state.events?',
        options: [
          'On every failed probe.',
          'On every incoming sample.',
          'Only when status actually crosses a threshold between up and down.',
          'Only when seq is an even number.',
        ],
        correct: 2,
        explanation:
          'Events mark state transitions (opened / resolved); ongoing unchanged failures should not generate repeat outage notifications.',
      },
    ],
    nextPreview:
      'In BeaconWatch 5 you deliver those transition events reliably over HTTP webhooks using Idempotency-Key headers, concurrent deduplication, and bounded exponential backoff.',
    xrayNote:
      'In React X-Ray, queue consecutive updates and observe how functional reducers read the preceding streak rather than a stale closure snapshot.',
  },
  {
    day: 88,
    project: beacon(5),
    title: 'BeaconWatch 5 — Idempotent webhook delivery & retries',
    kind: 'Capstone',
    xray: 'loop',
    topics: ['Node.js', 'Idempotency', 'Retries', 'Backoff'],
    minutes: 25,
    overview:
      'Yesterday’s state machine emitted crisp { seq, type } transition events. Today you build createDispatcher(send, wait) to deliver those webhooks reliably across flaky networks without paging on-call twice. You will attach an Idempotency-Key header, deduplicate both concurrent and completed deliveries, retry only transient errors with backoff honoring retryAfterMs, and never cache final failures.',
    objectives: [
      'Pass event.id as the Idempotency-Key header on every attempt so receivers can deduplicate lost replies.',
      'Share in-flight work across concurrent callers with a pending Map and remember completions with a delivered Set.',
      'Retry only thrown transport errors, 429, and 5xx up to 3 attempts with 100/200 ms exponential backoff respecting retryAfterMs.',
      'Never sleep after the final attempt and never cache exhausted failures.',
    ],
    prerequisites:
      'Comfort with async/await, Promises, Map/Set, try/catch, and HTTP 4xx vs 5xx status semantics.',
    sections: [
      {
        heading: 'Why Idempotency-Key prevents double paging',
        body: [
          'When a webhook POST times out or drops mid-flight, you face an unknowable outcome: did the receiver crash before saving the alert, or did it page the engineer and lose the HTTP response on the way back? Retrying with a fresh random key destroys the link between the two attempts—causing a duplicate page.',
          'Sending the stable event.id (such as "api:7") as the HTTP Idempotency-Key header on every retry lets a cooperating receiver remember processed keys and return the prior success response instead of paging twice.',
        ],
        code: {
          label: 'Sending stable Idempotency-Key and classifying errors',
          language: 'js',
          source: `for (let i = 0; i < 3; i++) {
  let r
  try {
    r = await send(event, { 'Idempotency-Key': event.id })
  } catch {
    r = { status: 503 } // treat transport errors as retryable
  }
  if (r.status >= 200 && r.status < 300) {
    delivered.add(event.id)
    return true
  }
  const transient = r.status === 429 || (r.status >= 500 && r.status < 600)
  if (!transient || i === 2) return false
  await wait(Math.max(100 * 2 ** i, r.retryAfterMs ?? 0))
}`,
          explanation:
            'Only 2xx marks delivery complete. Permanent client rejections such as 422 stop immediately with zero sleeps. Exhausting attempt i === 2 returns false immediately without sleeping afterward.',
        },
      },
      {
        heading: 'Exponential backoff honoring Retry-After',
        body: [
          'Hammering an overloaded webhook receiver with zero delay turns a minor hiccup into a full outage. Exponential backoff doubles the wait after each retryable failure: 100 ms after attempt 0 (100 × 2^0), 200 ms after attempt 1 (100 × 2^1), and no wait after the third and final attempt (i === 2).',
          'If the receiver responds 429 Too Many Requests with retryAfterMs: 800, obey the longer delay via Math.max(100 * 2 ** i, r.retryAfterMs ?? 0). In production systems, also add random jitter, cap maximum delay, and route permanently failed messages to a dead-letter queue.',
        ],
        table: {
          columns: ['Outcome', 'Retryable?', 'Sleep before next try', 'Return / cache'],
          rows: [
            ['2xx (200, 202, 204)', 'Done', 'None', 'Add to delivered, return true'],
            ['4xx (except 429, e.g. 422)', 'No (permanent)', 'None', 'Return false (do NOT cache)'],
            ['Thrown transport error / 5xx', 'Yes (if i < 2)', '100 ms then 200 ms', 'If i === 2, return false (do NOT cache)'],
            ['429 with retryAfterMs: 800', 'Yes (if i < 2)', 'max(backoff, 800)', 'Wait at least 800 ms'],
          ],
        },
      },
      {
        heading: 'Deduplicate concurrent callers with pending Map',
        body: [
          'Two worker paths often call dispatch(event) for "api:7" at the exact same millisecond. If you only checked delivered.has(event.id), both would see false and send two simultaneous POSTs before the first finishes.',
          'Hold a pending Map mapping event.id to its in-flight Promise. Synchronously check delivered.has(id) first, then check pending.has(id). If absent, create task = deliver(event).finally(() => pending.delete(event.id)) and store it immediately in pending. Both concurrent callers return and await that exact same Promise. Because .finally removes the entry once settled, an exhausted failure is NEVER stuck in pending or cached in delivered—a later dispatch call gets a clean fresh 3-attempt budget.',
        ],
        points: [
          'Always attach .finally(() => pending.delete(event.id)) when creating task so failed entries clean up automatically.',
          'Process-local Sets and Maps protect one running instance; crash-safe deduplication across restarts pairs a persistent outbox with a receiver that stores keys durably.',
          'Injecting send and wait makes retry timing unit-testable in milliseconds.',
        ],
      },
    ],
    workedExample: {
      title: 'Trace retry delays and concurrent deduplication',
      scenario:
        'Test [0, 503, 202] (transport throw then 503 then 202), [429 with retryAfterMs: 800, 204], [422, 200], [500, 500, 502, 201], and Promise.all([d(event), d({ ...event })]).',
      steps: [
        {
          label: 'Allocate delivered Set and pending Map in closure',
          detail:
            'Remember succeeded IDs forever in-process and share active promises temporarily.',
          code: `const delivered = new Set()\nconst pending = new Map()`,
          language: 'js',
        },
        {
          label: 'Retry up to 3 attempts with Idempotency-Key',
          detail:
            'Convert thrown errors to { status: 503 }, accept 2xx, stop on permanent 4xx or attempt 2.',
          code: `if (!transient || i === 2) return false\nawait wait(Math.max(100 * 2 ** i, r.retryAfterMs ?? 0))`,
          language: 'js',
        },
        {
          label: 'Record successes only in delivered',
          detail:
            'Add event.id only inside the 2xx branch so failed budgets can recover on a later call.',
          code: `if (r.status >= 200 && r.status < 300) {\n  delivered.add(event.id)\n  return true\n}`,
          language: 'js',
        },
        {
          label: 'Store and clean up the shared pending task',
          detail:
            'Both concurrent callers join one deliver() call; finally removes the map entry on either true or false.',
          code: `if (delivered.has(event.id)) return true\nif (!pending.has(event.id)) {\n  const task = deliver(event).finally(() => pending.delete(event.id))\n  pending.set(event.id, task)\n}\nreturn pending.get(event.id)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete createDispatcher',
        language: 'js',
        source: `export function createDispatcher(send, wait) {
  const delivered = new Set()
  const pending = new Map()

  async function deliver(event) {
    for (let i = 0; i < 3; i++) {
      let r
      try {
        r = await send(event, { 'Idempotency-Key': event.id })
      } catch {
        r = { status: 503 }
      }
      if (r.status >= 200 && r.status < 300) {
        delivered.add(event.id)
        return true
      }
      const transient = r.status === 429 || (r.status >= 500 && r.status < 600)
      if (!transient || i === 2) return false
      await wait(Math.max(100 * 2 ** i, r.retryAfterMs ?? 0))
    }
  }

  return async function dispatch(event) {
    if (delivered.has(event.id)) return true
    if (!pending.has(event.id)) {
      const task = deliver(event).finally(() => pending.delete(event.id))
      pending.set(event.id, task)
    }
    return pending.get(event.id)
  }
}`,
      },
      result:
        '[0, 503, 202] sleeps [100, 200] with key "api:7" all three times and returns true. [429 (800), 204] sleeps [800]. [422, 200] stops after 1 call and 0 sleeps. [500, 500, 502, 201] returns false after 3 calls, then a later dispatch retries and returns true. Concurrent calls send exactly 1 HTTP request.',
    },
    mistakes: [
      {
        title: 'Leaving failed promises inside pending',
        why: 'If you forget .finally(() => pending.delete(event.id)), every future dispatch returns the cached false forever and never retries.',
        wrong: `pending.set(event.id, deliver(event))`,
        right: `const task = deliver(event).finally(() => pending.delete(event.id))\npending.set(event.id, task)`,
        language: 'js',
        fix: 'Remove event.id from pending inside finally so completed or failed runs release the slot.',
      },
      {
        title: 'Sleeping after the final failed attempt or retrying 422',
        why: 'Retrying permanent 4xx errors wastes quota, and sleeping after attempt 3 adds pointless latency before returning false.',
        wrong: `await wait(100 * 2 ** i)\nif (!transient) return false`,
        right: `if (!transient || i === 2) return false\nawait wait(Math.max(100 * 2 ** i, r.retryAfterMs ?? 0))`,
        language: 'js',
        fix: 'Check !transient || i === 2 before awaiting wait().',
      },
    ],
    recap: [
      'Attach event.id as Idempotency-Key on every attempt so receivers deduplicate ambiguous retries.',
      'Combine a delivered Set (completed successes) with a pending Map (in-flight promises) to deduplicate concurrent and repeat callers.',
      'Retry only thrown transport errors, 429, and 5xx up to 3 attempts total; stop immediately on permanent 4xx.',
      'Wait 100 ms then 200 ms, using Math.max with retryAfterMs, and never sleep after the final attempt.',
      'Never cache exhausted failures in delivered or pending so a later call can retry cleanly.',
    ],
    tasks: [
      {
        title: 'Exercise BeaconWatch’s webhook retry policy',
        prompt:
          'Verify all five retry/deduplication cases and explore the local /receiver endpoint described in kits/beaconwatch/README.md.',
        steps: [
          'Simulate [0, 503, 202] and assert sleeps === [100, 200] and all three headers carried Idempotency-Key: "api:7".',
          'Simulate [429 with retryAfterMs: 800, 204] and assert sleeps === [800].',
          'Simulate [422, 200] and assert 1 call and 0 sleeps.',
          'Fire Promise.all([d(event), d({ ...event })]), then call d(event) again, then d({ ...event, id: "docs:8" }); confirm only 2 network calls fired.',
        ],
        expected:
          'Exact sleep schedules, immediate stop on 422, recovery after exhausted 5xx budget, and strict deduplication by event.id.',
        reference: {
          label: 'Local kit drill tip',
          language: 'text',
          source: `In kits/beaconwatch, temporarily return HTTP 503 from /receiver,
trigger 3 failures on Public API to emit an outage event, watch the
outbox retry, restore 200 on /receiver, and confirm the receiver stores
exactly one row for that event id.`,
          note: 'Always pair retries with a receiver-side unique constraint on the idempotency key for end-to-end exactly-once effects.',
        },
      },
    ],
    questions: [
      {
        question: 'A webhook receiver commits an alert, but the HTTP reply is dropped by the network. How should the dispatcher retry?',
        options: [
          'Generate a brand-new UUID for Idempotency-Key on each retry.',
          'Resend using the original event.id as Idempotency-Key so the receiver can recognize and deduplicate it.',
          'Stop permanently because timeouts are never retryable.',
          'Send a DELETE request first.',
        ],
        correct: 1,
        explanation:
          'Because the outcome is ambiguous, reusing the original Idempotency-Key lets the receiver return its saved result instead of paging twice.',
      },
      {
        question: 'Attempt 0 returns status 429 with retryAfterMs: 800. How long must the dispatcher sleep before attempt 1?',
        options: [
          '100 ms (the default backoff).',
          '800 ms (Math.max of 100 and 800).',
          '900 ms (sum of both delays).',
          '0 ms (retry immediately).',
        ],
        correct: 1,
        explanation:
          'Respecting a longer Retry-After delay prevents hammering a rate-limited receiver before its cooldown window expires.',
      },
      {
        question: 'Why must createDispatcher NOT cache an exhausted 3-attempt failure in delivered or pending?',
        options: [
          'So a later dispatch(event) call (such as an outbox replay after recovery) can try again.',
          'Because JavaScript Sets cannot hold more than 3 strings.',
          'Because 500 responses return true.',
          'To skip sending the Idempotency-Key header next time.',
        ],
        correct: 0,
        explanation:
          'Caching a failure permanently prevents future replay jobs from delivering the notification once the downstream webhook recovers.',
      },
    ],
    nextPreview:
      'In BeaconWatch 6 you build a fluid, accessible live SVG status page that handles bursts safely, scales cleanly to phones, and announces status independently of color.',
    xrayNote:
      'Trace nested async jobs slowly in Event Loop X-Ray. Watch the microtask gap between timer callbacks and confirm pending.set runs synchronously before deliver yields.',
  },
  {
    day: 89,
    project: beacon(6),
    title: 'BeaconWatch 6 — Accessible live SVG status page',
    kind: 'Capstone',
    xray: 'layout',
    topics: ['SVG', 'Accessibility', 'React', 'Responsive Layout'],
    minutes: 25,
    overview:
      'During an outage, customers check your status page from phones, laptops, and screen readers alike. Today you fix BeaconWatch’s live status cards: a fluid SVG latency chart with bottom-anchored proportional bars, a bounded latest-8 sliding window guarded by monotonic seq numbers, text status independent of color, and a responsive 1-column to 2-column grid.',
    objectives: [
      'Use a fixed SVG viewBox="0 0 320 100" with w-full so charts scale cleanly across viewports.',
      'Scale bars as r.ms / peak * 100 anchored to baseline y = 100 - height, guarding against zero peaks.',
      'Keep a bounded latest-8 window per service using functional updaters and a monotonic seq check.',
      'Add role="img" + aria-label, live role="status" text, and grid-cols-1 md:grid-cols-2 responsive layout.',
    ],
    prerequisites:
      'Familiarity with SVG coordinate systems, Tailwind responsive breakpoints, React effects, and basic ARIA roles.',
    sections: [
      {
        heading: 'Fluid SVG coordinates and baseline-anchored bars',
        body: [
          'Hard-coded pixel widths break on a 360px phone. Giving <svg> className="my-3 w-full" and viewBox="0 0 320 100" separates internal drawing math from physical screen size: the browser scales the entire 320×100 canvas to fit whatever width its parent card provides.',
          'In SVG coordinates, y = 0 is the TOP edge and y = 100 is the BOTTOM edge. That trips up almost every beginner! To make taller bars rise upward from the bottom baseline, compute peak = Math.max(1, ...rows.map(r => r.ms)) (preventing 0 / 0 = NaN on an all-zero window!), height = r.ms / peak * 100, and y = 100 - height. Check the invariant: y + height === 100 for every single bar. For 0 ms, height is 0 and y sits cleanly at 100.',
        ],
        code: {
          label: 'Proportional bottom-anchored bars',
          language: 'jsx',
          source: `const peak = Math.max(1, ...rows.map(r => r.ms))

<svg
  role="img"
  aria-label={name + ' latency in milliseconds'}
  className="my-3 w-full"
  viewBox="0 0 320 100"
>
  {rows.map((r, i) => {
    const height = (r.ms / peak) * 100
    return (
      <rect
        key={r.seq}
        x={i * 40}
        y={100 - height}
        rx="3"
        width="32"
        height={height}
        fill={r.ok ? '#047857' : '#b91c1c'}
      />
    )
  })}
</svg>`,
          explanation:
            'Up to 8 bars fit comfortably inside viewBox width 320: bar 0 starts at x = 0 and bar 7 runs from x = 280 to 312 (312 <= 320).',
        },
      },
      {
        heading: 'Bounded latest-8 window and monotonic seq guard',
        body: [
          'Every Card subscribes to the shared EventTarget bus. Without filtering by row.service !== name, an API spike overwrites the Docs chart! And in the broken starter, set([...rows, e.detail]) suffers from stale closures during bursts and lets the DOM grow without bound.',
          'Inside receive(e), exit early if e.detail.service !== name. Then pass a functional updater: set(prev => row.seq <= prev.at(-1).seq ? prev : [...prev, row].slice(-8)). That single expression prevents late replays from replacing the latest peak or status, handles synchronous bursts cleanly, and caps the DOM at exactly 8 SVG <rect> nodes.',
        ],
        table: {
          columns: ['Concern', 'Fix', 'Invariant'],
          rows: [
            ['Cross-service leak', 'if (row.service !== name) return', 'Docs ignores API events'],
            ['Late packet replay', 'row.seq <= prev.at(-1).seq ? prev : ...', 'Status and peak never regress'],
            ['Unbounded DOM growth', '[...prev, row].slice(-8)', 'bars.length <= 8'],
            ['All-zero latency', 'Math.max(1, ...rows.map(r => r.ms))', 'height = 0, y = 100 (finite)'],
          ],
        },
      },
      {
        heading: 'Color-independent accessibility and responsive breakpoints',
        body: [
          'Red and green bars alone fail colorblind users and screen readers. Add role="img" and a service-specific aria-label (name + " latency in milliseconds") on each <svg>. Even more important, replace the hard-coded <p>Operational</p> with <p role="status">{rows.at(-1).ok ? "Operational" : "Degraded"}</p> so assistive technologies announce state changes live in plain text.',
          'For layout, swap grid-cols-2 for grid-cols-1 md:grid-cols-2. Below 768px the cards stack vertically with full width so charts stay legible without horizontal overflow; at 768px and above they sit side by side.',
        ],
        points: [
          'A relative peak scale highlights trends within one service; if users compare two services side by side, display each card’s Peak label explicitly (or offer a shared-axis toggle).',
          'Return () => bus.removeEventListener("sample", receive) inside useEffect to clean up on unmount or name change.',
        ],
      },
    ],
    workedExample: {
      title: 'Fix the live SVG status card',
      scenario:
        'Start API and Docs with samples { seq: 1, ms: 20, ok: true } and { seq: 2, ms: 40, ok: true }. Flush 12 synchronous API samples, send a late seq: 1 spike (850 ms), then send eight 0 ms samples, and test 360px vs 768px layouts.',
      steps: [
        {
          label: 'Filter by service, guard seq, and slice latest 8',
          detail:
            'Run all three checks inside a functional updater so synchronous flushes preserve every new point.',
          code: `const row = e.detail\nif (row.service !== name) return\nset(prev => (row.seq <= prev.at(-1).seq ? prev : [...prev, row].slice(-8)))`,
          language: 'js',
        },
        {
          label: 'Announce live status and label the SVG',
          detail:
            'Use role="status" for Operational/Degraded text and role="img" + aria-label on the chart.',
          code: `<p role="status">{rows.at(-1).ok ? 'Operational' : 'Degraded'}</p>\n<svg role="img" aria-label={name + ' latency in milliseconds'} className="my-3 w-full" viewBox="0 0 320 100">`,
          language: 'jsx',
        },
        {
          label: 'Compute bottom-aligned bar geometry',
          detail:
            'Scale height as r.ms / peak * 100 and anchor top edge at y = 100 - height.',
          code: `const height = (r.ms / peak) * 100\ny={100 - height}`,
          language: 'jsx',
        },
        {
          label: 'Switch grid to mobile-first md:grid-cols-2',
          detail:
            'Stack cards below 768px and place them in two columns at 768px and wider.',
          code: `<div className="grid grid-cols-1 md:grid-cols-2 gap-4">`,
          language: 'jsx',
        },
      ],
      solution: {
        label: 'Complete accessible Card component',
        language: 'jsx',
        source: `function Card({ name }) {
  const [rows, set] = useState([
    { seq: 1, ms: 20, ok: true },
    { seq: 2, ms: 40, ok: true },
  ])

  useEffect(() => {
    function receive(e) {
      const row = e.detail
      if (row.service !== name) return
      set(prev => (row.seq <= prev.at(-1).seq ? prev : [...prev, row].slice(-8)))
    }
    bus.addEventListener('sample', receive)
    return () => bus.removeEventListener('sample', receive)
  }, [name])

  const peak = Math.max(1, ...rows.map(r => r.ms))
  return (
    <article data-service={name} className="rounded-xl border border-slate-200 p-4">
      <h2 className="font-bold">{name}</h2>
      <p role="status">{rows.at(-1).ok ? 'Operational' : 'Degraded'}</p>
      <svg
        role="img"
        aria-label={name + ' latency in milliseconds'}
        className="my-3 w-full"
        viewBox="0 0 320 100"
      >
        {rows.map((r, i) => {
          const height = (r.ms / peak) * 100
          return (
            <rect
              key={r.seq}
              x={i * 40}
              y={100 - height}
              rx="3"
              width="32"
              height={height}
              fill={r.ok ? '#047857' : '#b91c1c'}
            />
          )
        })}
      </svg>
      <small>Peak {peak} ms · Last {rows.at(-1).ms} ms</small>
    </article>
  )
}`,
      },
      result:
        'Initial API bars measure heights [50, 100] anchored at y + height === 100. After 12 flushed pushes, API shows 8 bars (Degraded) while Docs keeps 2. Late seq: 1 is ignored. Eight 0 ms samples keep height === 0 and y === 100. Cards stack at 360px and sit side by side at 768px.',
    },
    mistakes: [
      {
        title: 'Anchoring SVG bars at y = 0',
        why: 'In SVG the origin is at the top-left corner, so y = 0 hangs bars upside down like icicles from the ceiling.',
        wrong: `y={0}`,
        right: `y={100 - height}`,
        language: 'jsx',
        fix: 'Compute y = 100 - height inside viewBox="0 0 320 100" so every bar grows upward from baseline 100.',
      },
      {
        title: 'Computing peak without a minimum of 1',
        why: 'When all 8 samples have ms === 0, r.ms / 0 yields NaN, breaking SVG height and y attributes.',
        wrong: `const peak = Math.max(...rows.map(r => r.ms))`,
        right: `const peak = Math.max(1, ...rows.map(r => r.ms))`,
        language: 'js',
        fix: 'Clamp peak to at least 1 so zero-latency windows render clean finite heights of 0 at y = 100.',
      },
    ],
    recap: [
      'Pair viewBox="0 0 320 100" with w-full so SVG charts scale fluidly without recalculating bar math.',
      'Clamp peak with Math.max(1, ...), set height = r.ms / peak * 100, and anchor bars with y = 100 - height.',
      'Filter by service, reject seq <= prev.at(-1).seq, and slice(-8) inside a functional state updater.',
      'Communicate health via role="status" text and describe each chart with role="img" + aria-label.',
      'Use grid-cols-1 md:grid-cols-2 so cards stack cleanly below 768px and share one row at desktop widths.',
    ],
    tasks: [
      {
        title: 'Inspect accessibility and viewport scaling',
        prompt:
          'Verify your status page geometry, replay defense, and responsive breakpoints at 360px and 768px (compare with the 20-sample SVG chart in kits/beaconwatch/client.jsx).',
        steps: [
          'Check that initial API bar heights equal [50, 100] and every rect satisfies y + height === 100.',
          'Dispatch 12 rapid API samples and verify API renders 8 bars while Docs stays at 2.',
          'Dispatch an out-of-order seq: 1 sample with ms: 850 and verify the card text and peak remain unchanged.',
          'Resize from 360px (stacked, no overflow) to 768px (two columns side by side) and confirm every SVG fits inside its card.',
        ],
        expected:
          'Bars anchor cleanly at baseline 100, bursts stay bounded at 8 bars, late replays are dropped, all-zero windows stay finite, and ARIA roles expose live text.',
        reference: {
          label: 'Geometry sanity check',
          language: 'js',
          source: `// With viewBox="0 0 320 100" and 8 bars (i = 0..7):
// x={i * 40}, width="32"
// Bar 7 right edge = 7 * 40 + 32 = 312 <= 320 (fits inside viewBox!)
// Bar baseline check: y + height === 100`,
          note: 'As an extra milestone, add a keyboard-accessible data table of recent timestamps and latencies right below the SVG chart.',
        },
      },
    ],
    questions: [
      {
        question: 'Inside viewBox="0 0 320 100", what does setting y = 100 - height achieve for each bar?',
        options: [
          'It flips the bar horizontally.',
          'It anchors every bar’s bottom edge to the baseline y = 100 so bars grow upward from the floor of the chart.',
          'It limits the chart to 8 bars automatically.',
          'It makes the SVG responsive on mobile devices.',
        ],
        correct: 1,
        explanation:
          'Because SVG y coordinates increase downward, placing the top edge at 100 - height guarantees y + height === 100 along the bottom baseline.',
      },
      {
        question: 'Why does Card also render <p role="status">Operational / Degraded</p> when bars are already colored green or red?',
        options: [
          'Because SVG rect fills do not render on mobile Safari.',
          'So status is conveyed in plain text and announced live by screen readers independently of color.',
          'To force React to re-render when peak changes.',
          'To satisfy the CSS grid-cols-1 rule.',
        ],
        correct: 1,
        explanation:
          'Relying on red/green alone excludes colorblind and non-visual users; role="status" provides accessible, live-announced text independent of color.',
      },
      {
        question: 'How does viewBox="0 0 320 100" combined with className="w-full" help on a 360px phone?',
        options: [
          'It forces the phone screen to zoom out to 320px.',
          'It defines an internal coordinate system that scales fluidly to fill the card’s available width without rewriting bar math.',
          'It hides every second bar on small screens.',
          'It converts SVG bars into HTML div elements.',
        ],
        correct: 1,
        explanation:
          'viewBox fixes the logical canvas while w-full lets the browser scale the rendered graphic cleanly to match its parent container.',
      },
    ],
    nextPreview:
      'Tomorrow is Day 90—the final lesson of the entire 90-day track! You assemble the complete BeaconWatch incident console end to end and wrap up the full-stack architecture arc.',
    xrayNote:
      'Drag the viewport across 768px in Layout X-Ray and watch grid-cols-1 switch to md:grid-cols-2 while the fluid SVG shrinks smoothly inside each card.',
  },
  {
    day: 90,
    project: beacon(7),
    title: 'BeaconWatch 7 — Full incident status console release review',
    kind: 'Capstone',
    xray: 'http',
    topics: ['Full-Stack', 'Security', 'Event Bus', 'Observability'],
    minutes: 30,
    overview:
      'Day 90 brings the entire 90-day full-stack curriculum together inside BeaconWatch’s final release review. You guard worker ingestion with 401/422/409 replay rejection, expose a sanitized public GET /status projection backed by MongoDB aggregation and hysteresis reduction, publish invalidation events so the React console stays live, and clean up listeners on unmount.',
    objectives: [
      'Protect POST /samples with worker authentication (401), strict Zod validation (422), and per-service seq replay rejection (409).',
      'Return a sanitized public GET /status projection hiding worker metadata and raw probe rows.',
      'Combine aggregation uptime summaries with the 3-fail / 2-pass hysteresis reducer inside GET /status.',
      'Wire EventEmitter invalidation and React listener cleanup so dashboards update live without leaking.',
    ],
    prerequisites:
      'Completion of BeaconWatch milestones 1–6 and PulseBoard’s full-stack request, persistence, and concurrency patterns.',
    sections: [
      {
        heading: 'Guard POST /samples before storing or publishing',
        body: [
          'Two boundaries meet inside BeaconWatch: a trusted worker writes raw probe samples to POST /samples, while anonymous visitors read public summaries from GET /status. In the broken starter, POST /samples accepts unauthenticated requests, skips validation, accepts replayed sequence numbers, and never emits change events.',
          'Put every guard strictly in front of storage and event emission: first check req.get("x-demo-worker") === "local" (401 otherwise); next validate with sample.safeParse(req.body) using z.strictObject (422 if negative ms, unknown service, non-boolean ok, or extra keys like internal); finally check samples.findLast(s => s.service === row.service) and return 409 when last && row.seq <= last.seq. Only after all three pass do you push { ...row, internal: "worker-7" }, emit bus.emit("change"), and return 201.',
        ],
        code: {
          label: 'Protected ingestion pipeline',
          language: 'js',
          source: `app.post('/samples', (req, res) => {
  if (req.get('x-demo-worker') !== 'local') return res.sendStatus(401)
  const result = sample.safeParse(req.body)
  if (!result.success) return res.sendStatus(422)
  const row = result.data
  const last = samples.findLast(s => s.service === row.service)
  if (last && row.seq <= last.seq) return res.sendStatus(409)
  samples.push({ ...row, internal: 'worker-7' })
  bus.emit('change')
  res.sendStatus(201)
})`,
          explanation:
            'Because bus.emit("change") runs strictly AFTER samples.push(...), any client reacting to the invalidation event reads the newly stored row immediately—and rejected 401/422/409 calls emit zero events.',
        },
      },
      {
        heading: 'Sanitize GET /status with aggregation + hysteresis',
        body: [
          'Returning the raw samples array from GET /status leaks internal worker metadata ("worker-7") and transfers unnecessary probe history to every public visitor. Instead, aggregate samples per service using $sum: 1 and $avg: { $cond: ["$ok", 1, 0] }, sort by _id ascending, and map strictly to the four public fields: { service, checks, uptime: fraction * 100, status: health(_id) }.',
          'The helper health(_id) replays that service’s stored samples through the exact 3-fail / 2-pass hysteresis rule from Day 87, returning "Operational" or "Incident". Remember: keep worker credentials completely out of browser bundles in real deployments—this lab puts the probe button and console together only so you can walk the entire path end to end.',
        ],
        table: {
          columns: ['API route', 'Caller', 'Guards / transform', 'Response'],
          rows: [
            ['POST /samples', 'Trusted worker', '401 auth → 422 strict Zod → 409 seq replay', '201, emits "change" after write'],
            ['GET /status', 'Public visitor', 'Aggregate uptime + hysteresis reducer + projection', '200 [{ service, checks, uptime, status }]'],
          ],
        },
      },
      {
        heading: 'Invalidation bus in React and 90-day wrap-up',
        body: [
          'Inside Console, register bus.on("change", reload), invoke reload() immediately for the initial fetch, and return () => bus.off("change", reload) so leaving the page drops bus.listenerCount("change") right back to 0. Notice the elegance of invalidation events: the UI refetches GET /status from the exact same sanitized boundary every external visitor uses, so public projections stay consistent.',
          'Step back and look at what you built over 90 days! Phase by phase you progressed from HTML/CSS/JavaScript fundamentals into Node.js event-loop discipline, Express authorization and Zod validation, MongoDB aggregation and indexes, React optimistic UI and live effects, Docker Compose and Git PR workflows—and finally shipped two complete full-stack capstones: PulseBoard (multi-tenant collaborative sprint board) and BeaconWatch (uptime monitoring, hysteresis alerting, idempotent webhooks, and accessible public status console).',
        ],
        points: [
          'Always enforce sequence uniqueness atomically in the database in multi-instance production services.',
          'Keep worker auth tokens in server secrets, never inside frontend JavaScript.',
          'Where to go next: add real session/OIDC auth, distributed job queues, automated CI/CD deploys, and structured observability (logs, metrics, traces).',
        ],
      },
    ],
    workedExample: {
      title: 'Walk the complete BeaconWatch incident drill end to end',
      scenario:
        'Start with API and Docs at seq 1 (Operational, 100%). Reject guest/invalid/replayed POSTs, fail API 3 times, replay the last failure, then recover API twice, and verify unmount cleanup.',
      steps: [
        {
          label: 'Guard POST /samples (401, 422, 409) and emit after write',
          detail:
            'Authenticate worker header, strict-parse body, reject seq <= last per service, push, emit "change", return 201.',
          code: `if (last && row.seq <= last.seq) return res.sendStatus(409)\nsamples.push({ ...row, internal: 'worker-7' })\nbus.emit('change')\nres.sendStatus(201)`,
          language: 'js',
        },
        {
          label: 'Aggregate sanitized GET /status rows',
          detail:
            'Group by service, compute checks and uptime ratio, sort alphabetically, and attach health(_id).',
          code: `const summary = aggregate(samples, [\n  { $group: { _id: '$service', checks: { $sum: 1 }, fraction: { $avg: { $cond: ['$ok', 1, 0] } } } },\n  { $sort: { _id: 1 } },\n])\nres.json(summary.map(({ _id, checks, fraction }) => ({ service: _id, checks, uptime: fraction * 100, status: health(_id) })))`,
          language: 'js',
        },
        {
          label: 'Subscribe React Console and unsubscribe on unmount',
          detail:
            'Attach reload to bus "change", run the initial fetch, and return the matching bus.off cleanup.',
          code: `bus.on('change', reload)\nreload()\nreturn () => bus.off('change', reload)`,
          language: 'js',
        },
        {
          label: 'Verify 3-fail, replay, and 2-pass recovery flow',
          detail:
            'API hits Incident at 4 checks (25.0%); replay returns 409 with zero change; 2 passes restore Operational at 6 checks (50.0%).',
          code: `// 1 pass (seq 1) + 3 fails (seq 2..4) = 1/4 -> 25.0% Incident\n// replay (seq 4) -> 409, ignored\n// + 2 passes (seq 5..6) = 3/6 -> 50.0% Operational`,
          language: 'text',
        },
      ],
      solution: {
        label: 'Complete Console effect & sanitized status route',
        language: 'jsx',
        source: `app.get('/status', (req, res) => {
  const summary = aggregate(samples, [
    {
      $group: {
        _id: '$service',
        checks: { $sum: 1 },
        fraction: { $avg: { $cond: ['$ok', 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ])
  res.json(
    summary.map(({ _id, checks, fraction }) => ({
      service: _id,
      checks,
      uptime: fraction * 100,
      status: health(_id),
    }))
  )
})

// Inside Console component:
useEffect(() => {
  const reload = async () => {
    const r = await send(app, { method: 'GET', path: '/status' })
    set(r.body)
  }
  bus.on('change', reload)
  reload()
  return () => bus.off('change', reload)
}, [])`,
      },
      result:
        'GET /status exposes only { service, checks, uptime, status } with zero worker metadata. Invalid or replayed POSTs cause 0 writes and 0 events. Three API failures switch the UI live to Incident (25.0% · 4 checks), replay is rejected cleanly, two recoveries restore Operational (50.0% · 6 checks), and unmount frees the listener.',
    },
    mistakes: [
      {
        title: 'Returning raw sample documents from GET /status',
        why: 'Raw documents expose internal metadata ("worker-7") and push unbounded probe history over a public endpoint.',
        wrong: `app.get('/status', (req, res) => res.json(samples))`,
        right: `res.json(summary.map(({ _id, checks, fraction }) => ({\n  service: _id, checks, uptime: fraction * 100, status: health(_id),\n})))`,
        language: 'js',
        fix: 'Project only the four public summary fields computed from aggregation plus the hysteresis reducer.',
      },
      {
        title: 'Publishing bus.emit("change") before writing or on rejected requests',
        why: 'Emitting early causes subscribers to refetch stale data, and emitting on 401/422/409 triggers wasted refreshes and race noise.',
        wrong: `bus.emit('change')\nif (last && row.seq <= last.seq) return res.sendStatus(409)`,
        right: `if (last && row.seq <= last.seq) return res.sendStatus(409)\nsamples.push({ ...row, internal: 'worker-7' })\nbus.emit('change')\nres.sendStatus(201)`,
        language: 'js',
        fix: 'Reject invalid and replayed samples first, persist the accepted row, and emit the invalidation event strictly afterward.',
      },
    ],
    recap: [
      'Separate write and read trust boundaries: authenticated POST /samples vs sanitized public GET /status.',
      'Reject unauthenticated (401), invalid/extra-field (422), and replayed per-service seq (409) writes before persistence or event emission.',
      'Emit invalidation events strictly after state commits so UI refreshes always read the new data.',
      'Combine MongoDB aggregation summaries with the hysteresis reducer and unsubscribe React listeners on unmount.',
      'You have completed the full 90-day Techgrep arc—carry these invariants (scope by tenant, validate strictly, bound concurrency, guard replays, project allowlists, clean up effects) into every production system you build.',
    ],
    tasks: [
      {
        title: 'Run the full BeaconWatch operator + public drill',
        prompt:
          'Launch kits/beaconwatch locally to experience separate operator and public tabs, real MongoDB persistence, the local notification receiver, and automated tests.',
        steps: [
          'Run docker compose up --build in kits/beaconwatch and open http://127.0.0.1:3081 plus http://127.0.0.1:3081/?view=public side by side.',
          'Add a Docs monitor, then click Fail check 3 times on Public API and verify both tabs transition to Incident.',
          'Click Pass check 2 times and verify the timeline records exactly one opening and one resolution while the local receiver deduplicates by event id.',
          'Pause or remove the new monitor, refresh the public view, and run npm run lint && npm test.',
        ],
        expected:
          'Both tabs stay synchronized via invalidation events, public view hides operator controls and internal metadata, incidents follow 3-fail / 2-pass hysteresis, and tests pass.',
        reference: {
          label: 'Course capstone portfolio checklist',
          language: 'text',
          source: `PulseBoard (kits/pulseboard):
  - Multi-tenant membership edges + role-protected PATCH
  - Compound cursor pagination { space: 1, created: -1, _id: -1 }
  - Optimistic Kanban DnD + live versioned sync + 409 conflict reload
  - Docker Compose readiness gate, named volume, loopback port, PR workflow

BeaconWatch (kits/beaconwatch):
  - SSRF-safe allowlisted CRUD registry + strict Zod schemas
  - Bounded AbortController worker + exact nearest-rank p95 metrics
  - Hysteresis reducer + idempotent retry dispatcher with backoff
  - Accessible live SVG status page + sanitized public status console`,
          note: 'Save a short postmortem for your BeaconWatch drill noting detection time, recovery time, and one extension you plan to build next (such as a second webhook receiver with independent delivery state).',
        },
      },
    ],
    questions: [
      {
        question: 'A duplicate sample arrives with a valid worker header and valid schema shape, matching the last seq for Docs. What must POST /samples do?',
        options: [
          'Accept it with 201 because authentication and validation passed.',
          'Reject it with 409 Conflict before storing, advancing uptime, running the reducer, or emitting a change event.',
          'Overwrite the previous sample and emit two change events.',
          'Return 401 Unauthorized.',
        ],
        correct: 1,
        explanation:
          'Authentication proves sender identity and Zod proves shape; sequence checks prove freshness. Replays must be rejected with 409 with zero side effects.',
      },
      {
        question: 'Why does GET /status map aggregation output to { service, checks, uptime, status } instead of returning samples?',
        options: [
          'Because JSON arrays cannot exceed 10 elements.',
          'To hide internal metadata like "worker-7" and raw probe records behind a minimal public projection.',
          'Because Express strips fields named ms automatically.',
          'To bypass the hysteresis reducer.',
        ],
        correct: 1,
        explanation:
          'Exposing only the four public summary fields protects internal operational details and keeps public status payloads compact and fast.',
      },
      {
        question: 'What happens if Console forgets return () => bus.off("change", reload) inside useEffect?',
        options: [
          'Initial GET /status never runs.',
          'Leaving the page leaves a stale listener attached to bus, leaking memory and calling state setters after unmount.',
          'POST /samples begins returning 404.',
          'The hysteresis reducer changes its thresholds to 1 and 1.',
        ],
        correct: 1,
        explanation:
          'External EventEmitters retain references to callbacks until explicitly removed via off/removeListener during effect cleanup.',
      },
    ],
    xrayNote:
      'Compare a guest POST (401), bad payload (422), and replayed seq (409) against an accepted 201 in HTTP X-Ray—then watch GET /status return only the sanitized four-field projection.',
  },
]

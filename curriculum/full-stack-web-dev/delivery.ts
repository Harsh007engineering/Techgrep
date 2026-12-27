import { lesson, scenario as s } from './author'
const socketSetup = `
 const socket=Object.assign(new EventTarget(),{readyState:1,send:msg=>acks.push(JSON.parse(msg))})
 const seen=[],acks=[]
 const emit=x=>socket.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(x)}))
 const dispose=api.attach(socket,t=>seen.push(t))
`
export const delivery = [
  lesson({
    day: 72,
    title: 'Separate preflight from authentication',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { handshake: true, method: 'OPTIONS', auth: 'cookie' },
    request: {
      method: 'OPTIONS',
      path: '/settings',
      headers: { origin: 'https://studio.local', 'access-control-request-method': 'POST' },
    },
    brief:
      'The dashboard’s browser preflight receives 401, but the API also sends permissive headers to unapproved origins. Make the two gates independent.',
    goal: 'For /settings allow only https://studio.local when Origin is present. Reflect the exact allowed origin with credentials and Vary: Origin. Answer OPTIONS with 204 and allow POST plus Content-Type before session checks. Require a valid session on POST even without Origin.',
    experiment:
      'Run Preflight with both available origins. Return to the allowed origin, choose POST and cookie, then compare the effect of Include cookies.',
    predict: [
      'Should a credentialed cross-origin preflight require the session cookie?',
      'Yes, all requests include it',
      'No, authorize the actual operation separately',
      1,
      'A CORS preflight asks whether the browser may send the planned request. Requiring a session on that check can prevent the actual authenticated request from being sent.',
    ],
    under: [
      'The browser compares CORS response headers with the requesting origin and intended method. Credentialed responses need a specific allowed origin. Vary tells caches the response depends on that header.',
      'Use OPTIONS in the API client and inspect the raw headers. Test the same POST without a valid session. CORS is a browser access policy, not proof of identity.',
      'Use a precise allowlist and independent authentication. Protect state-changing requests against CSRF, and remember that server-to-server clients need independent access checks too.',
    ],
    hints: [
      'Which question can be answered without knowing the user?',
      'Check req.get("origin") before session logic. Use res.vary("Origin"), res.set for allowed headers and return res.status(204).end() for OPTIONS.',
      'The early preflight return bypasses session validation for capability discovery only. POST still passes through the session check. The fixture header stands in for verified server state.',
    ],
    starter: `import express from 'express'
const app = express()
app.use('/settings', (req,res,next) => {
  if (req.get('x-session') !== 'lab') return res.sendStatus(401)
  res.set('Access-Control-Allow-Origin','*')
  next()
})
app.post('/settings', (req,res) => res.json({saved:true}))
export default app`,
    solution: [
      [
        `  if (req.get('x-session') !== 'lab') return res.sendStatus(401)
  res.set('Access-Control-Allow-Origin','*')`,
        `  const origin = req.get('origin')
  res.vary('Origin')
  if (origin && origin !== 'https://studio.local') {
    return res.sendStatus(403)
  }
  if (origin) {
    res.set('Access-Control-Allow-Origin', origin)
    res.set('Access-Control-Allow-Credentials','true')
  }
  if (req.method === 'OPTIONS') {
    res.set('Access-Control-Allow-Methods','POST')
    res.set('Access-Control-Allow-Headers','Content-Type')
    return res.status(204).end()
  }
  if (req.get('x-session') !== 'lab') return res.sendStatus(401)`,
      ],
    ],
    checks: [
      s(
        'Allowed OPTIONS succeeds without a session',
        `const r=await http('OPTIONS','/settings',undefined,{origin:'https://studio.local','access-control-request-method':'POST'});const h=r.headers;return r.status===204&&r.text===''&&h['access-control-allow-methods'].includes('POST')&&h['access-control-allow-headers'].toLowerCase().includes('content-type')`,
      ),
      s(
        'Credentials use a specific origin and vary the cache',
        `const origin='https://studio.local';const r=await http('POST','/settings',{}, {origin,'x-session':'lab'});return r.status===200&&r.body.saved&&r.headers['access-control-allow-origin']===origin&&r.headers['access-control-allow-credentials']==='true'&&r.headers.vary.toLowerCase().includes('origin')`,
      ),
      s(
        'Foreign origins never receive an allow header',
        `const r=await http('POST','/settings',{}, {origin:'https://other.local','x-session':'lab'});return r.status===403&&!r.headers['access-control-allow-origin']`,
      ),
      s(
        'Authentication remains mandatory for actual requests',
        `return (await http('POST','/settings',{})).status===401&&(await http('POST','/settings',{}, {origin:'https://studio.local'})).status===401`,
      ),
    ],
  }),
  lesson({
    day: 73,
    title: 'Test and enforce a rate budget',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { method: 'POST' },
    request: { method: 'POST', path: '/reports', headers: { 'x-lab-account': 'a' } },
    brief:
      'One busy account exhausts a shared report queue. A weak test suite still passes when the limiter is disabled.',
    goal: 'Allow two reports per account per 1,000ms window. Return 429 with Retry-After: 1 thereafter. Reset exactly at the boundary. Write audit(factory) that returns true only for a correct limiter, catching both unlimited and shared-counter regressions.',
    experiment:
      'Send the same request under reader and editor identities. Identify where to apply a per-account budget, after identity resolution and before expensive work.',
    predict: [
      'A test accepts both a correct limiter and one that always allows requests. What is missing?',
      'An assertion after the allowed budget is exhausted',
      'A larger request body',
      0,
      'A positive example alone cannot distinguish these implementations. Exercise the first forbidden request, another account, and the first request in a new window.',
    ],
    under: [
      'A fixed window groups usage by an identity and a time bucket. Injecting time makes a boundary reproducible. Mutation testing checks the tests themselves by feeding them known incorrect implementations.',
      'Start at time zero. Test two successes, a rejection, an independent user and a request at 1,000ms. Confirm the HTTP response advertises how long the caller should wait.',
      'A distributed deployment needs atomic state shared across replicas, expiration of idle keys and a policy for trusted identity sources. Fixed windows can admit bursts around adjacent boundaries.',
    ],
    hints: [
      'Build a per-account counter and separately test the behavior of a candidate counter.',
      'Use a Map with a bucket Math.floor(ms / 1000). audit receives a factory that returns allow(account, ms). Exercise more than one account and compare boolean results.',
      'Only allowed calls consume this budget. The regression test asks four different policy questions. Removing the rejection, account separation or reset makes that test fail.',
    ],
    starter: `import express from 'express'
export function limiter() {
  let used = 0
  return (account, ms) => ++used <= 2
}
export function audit(factory) {
  const allow = factory()
  return allow('a',0)
}
const allow = limiter()
const app = express()
export let clock = 0
export function advance(ms) { clock += ms }
app.post('/reports', (req,res) => {
  const id = req.get('x-lab-account') || 'demo'
  if (!allow(id,clock)) return res.sendStatus(400)
  res.status(202).json({queued:true})
})
export default app`,
    solution: [
      [
        '  let used = 0\n  return (account, ms) => ++used <= 2',
        `  const users = new Map()
  return (account, ms) => {
    const bucket = Math.floor(ms / 1000)
    const old = users.get(account)
    const used = old?.bucket === bucket ? old.used : 0
    if (used >= 2) return false
    users.set(account, {bucket, used:used + 1})
    return true
  }`,
      ],
      [
        "  return allow('a',0)",
        `  return allow('a',0) && allow('a',1) &&
    !allow('a',999) && allow('b',999) && allow('a',1000)`,
      ],
      ['return res.sendStatus(400)', "return res.set('Retry-After','1').sendStatus(429)"],
    ],
    checks: [
      s(
        'The third request is throttled with a retry hint',
        `const request=()=>http('POST','/reports',{});const a=await request(),b=await request(),c=await request();return eq([a.status,b.status,c.status],[202,202,429])&&c.headers['retry-after']==='1'`,
      ),
      s(
        'A different account and the exact boundary are admitted',
        `const r=api.limiter();return r('x',0)&&r('x',1)&&!r('x',999)&&r('y',999)&&r('x',1000)`,
      ),
      s(
        'The audit accepts a valid implementation',
        `const valid=()=>{const m=new Map();return (id,t)=>{const k=id+':'+Math.floor(t/1000);const n=(m.get(k)||0)+1;m.set(k,n);return n<=2}};return api.audit(valid)===true`,
      ),
      s(
        'The audit catches unlimited, shared and non-resetting regressions',
        `const shared=()=>{let n=0;return ()=>++n<=2};const stale=()=>{const m=new Map();return id=>{const n=(m.get(id)||0)+1;m.set(id,n);return n<=2}};return [()=>()=>true,shared,stale].every(f=>api.audit(f)===false)`,
      ),
    ],
  }),
  lesson({
    day: 74,
    title: 'Bridge live WebSocket messages',
    style: 'Build from spec',
    runner: 'node',
    xray: 'loop',
    preset: { scene: 1 },
    brief:
      'A live price ticker receives JSON messages on a WebSocket-style EventTarget. Reconnects duplicate ticks and replay old sequence numbers.',
    goal: 'In attach(socket, onTick), listen for message events, parse event.data, accept only numeric prices and increasing integer seq values starting at 1 or later. Ignore invalid data, acknowledge accepted seq values with JSON {ack:seq} on open sockets and return cleanup.',
    experiment:
      'Run Nested jobs and watch discrete callbacks. Think about where to store the latest accepted sequence between independent messages.',
    predict: [
      'Which transport supports sending acknowledgments back over the same connection?',
      'EventSource server-sent events',
      'WebSocket',
      1,
      'WebSockets permit messages in both directions. EventSource receives an HTTP stream from a server, so client writes need a separate request.',
    ],
    under: [
      'A WebSocket emits message events. Transport delivers frames, while the application defines sequencing, message validation and acknowledgments. This lab uses an in-memory EventTarget implementing that message contract.',
      'Send malformed JSON, repeat a sequence and detach before sending a fresh tick. Check readyState before send. Closing a connection and removing one consumer are different ownership decisions.',
      'On reconnect, resume from an acknowledged sequence or request a fresh snapshot. Production sockets also need origin checks, authenticated subscriptions and a bound on buffered messages.',
    ],
    hints: [
      'Keep the sequence state private to this one attachment.',
      'Guard JSON.parse, check Number.isInteger(seq) and Number.isFinite(price), and compare with the last accepted sequence. WebSocket.OPEN is 1.',
      'Advance last only after validation. The same listener identity is removed during cleanup, and the consumer does not close a socket that may be shared.',
    ],
    starter: `export function attach(socket, onTick) {
  function receive(event) {
    let tick
    try { tick = JSON.parse(event.data) } catch { return }
    onTick(tick)
  }
  socket.addEventListener('message', receive)
  return () => {}
}`,
    solution: [
      ['  function receive(event)', '  let last = 0\n  function receive(event)'],
      [
        '    onTick(tick)',
        `    if (!Number.isInteger(tick?.seq) || tick.seq <= last ||
        !Number.isFinite(tick.price)) return
    last = tick.seq
    onTick(tick)
    if (socket.readyState === 1) socket.send(JSON.stringify({ack:last}))`,
      ],
      ['  return () => {}', "  return () => socket.removeEventListener('message', receive)"],
    ],
    example:
      socketSetup +
      `emit({seq:1,price:15});emit({seq:1,price:17});emit({seq:2,price:18});return {seen,acks}`,
    checks: [
      s(
        'Old and duplicate ticks never reach the view',
        socketSetup +
          `for(const seq of [1,3,3,2,7])emit({seq,price:10});return eq(seen.map(x=>x.seq),[1,3,7])&&eq(acks,[{ack:1},{ack:3},{ack:7}])`,
      ),
      s(
        'Malformed messages cannot consume sequence numbers',
        socketSetup +
          `socket.dispatchEvent(new MessageEvent('message',{data:'{'}));emit({seq:4,price:'bad'});emit({seq:1.5,price:2});emit({seq:2,price:0});return eq(seen,[{seq:2,price:0}])`,
      ),
      s(
        'No sends on closed sockets and no updates after cleanup',
        socketSetup +
          `socket.readyState=3;emit({seq:1,price:1});const n=seen.length;dispose();emit({seq:2,price:4});return acks.length===0&&seen.length===n`,
      ),
    ],
  }),
  lesson({
    day: 75,
    title: 'Repair the pull-request pipeline',
    style: 'Incident',
    runner: 'yaml',
    xray: 'git',
    preset: { scenario: 'play' },
    brief:
      'CI runs on pushes but skips pull requests. It also advertises a successful release before testing the application.',
    goal: 'Write a GitHub Actions job for pull_request targeting main. Use checkout and setup-node with Node 24, then npm ci, npm run lint, npm test, npm run build and docker build -t app . in order. A failed test must prevent build and image creation.',
    experiment:
      'In the Git model publish a feature branch and open a PR. Request changes, then compare the review gate with the automatic checks you are about to add.',
    predict: [
      'For pull_request with branches: [main], what does main specify?',
      'The target branch of the PR',
      'The source branch containing the commits',
      0,
      'The branches filter applies to the PR base. The head can be a feature branch with any name unless additional conditions restrict it.',
    ],
    under: [
      'An event selects a workflow. A job starts with a clean runner and executes steps in sequence. The image build reads a Dockerfile from the build context. A built image can later start isolated containers.',
      'Check YAML indentation, the event filter and whether setup runs before npm ci. The console interprets this single-job subset locally, including dependency and failure behavior. No shell command or actual image build is executed here.',
      'Use minimum job permissions and review action versions. Keep credentials out of pull-request jobs. Build a reproducible image using a lockfile, a narrow build context and a non-root runtime.',
    ],
    hints: [
      'Think in terms of prerequisites. The worker needs repository files, Node and dependencies before it can run checks.',
      'Change the trigger to pull_request with branches: [main]. Under one job use actions/checkout@v4 and actions/setup-node@v4 with node-version: 24. Give each command its own run step.',
      'The parser simulates matching and running a PR event. Normal sequential steps stop on failure, so a failed test prevents both application and Docker builds.',
    ],
    starter: `name: Review
on:
  push:
    branches: [main]
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm run build
      - run: npm test`,
    solution: `name: Review
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  checks:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
      - run: docker build -t app .`,
    example: `return {mainPR:workflow(api),brokenTests:workflow(api,{fail:'test'})}`,
    checks: [
      s(
        'A PR to main starts a complete successful job',
        `const r=workflow(api);return eq(r.status,'passed')&&eq(r.steps.map(s=>s.task),['checkout','node','install','lint','test','build','image'])`,
      ),
      s(
        'An unrelated base is skipped and a main PR is admitted',
        `return workflow(api,{base:'docs'}).status==='skipped'&&workflow(api,{base:'main'}).status!=='skipped'`,
      ),
      s(
        'Test failure blocks application and image builds',
        `const r=workflow(api,{fail:'test'});return r.status==='failed'&&['build','image'].every(task=>r.steps.some(s=>s.task===task&&s.status==='skipped'))`,
      ),
      s(
        'An install failure cannot reach the lint and test tasks',
        `const r=workflow(api,{fail:'install'});return r.status==='failed'&&['lint','test'].every(task=>r.steps.some(s=>s.task===task&&s.status==='skipped'))`,
      ),
    ],
  }),
]

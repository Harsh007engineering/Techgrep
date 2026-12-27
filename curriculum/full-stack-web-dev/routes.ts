import { lesson, check as c, scenario as s } from './author'

export const routes = [
  lesson({
    day: 55,
    title: 'Separate collection and detail routes',
    style: 'Build from spec',
    runner: 'express',
    xray: 'http',
    preset: { method: 'GET' },
    request: { method: 'GET', path: '/books/b2' },
    brief:
      'A bookstore client needs a small collection response and a separate detail URL. It currently receives all records even when asking for one.',
    goal: 'Serve GET /books as a JSON array, optionally filtered by ?shelf=. Serve GET /books/:id as one exact match or 404 with {error:"Book not found"}. Other methods must not return the collection.',
    experiment:
      'Send a GET request in the tracer. Change /notes to /unknown and compare the route result with a missing credential.',
    predict: [
      'For GET /books/b2?shelf=web, where is b2 available?',
      'req.params.id on /books/:id',
      'req.query.id',
      0,
      'A route parameter comes from a named segment of the matched path. The query parser handles values after the question mark.',
    ],
    under: [
      'Express registers method and path pairs in order. A collection has a stable resource URL, a detail route selects a member, and query parameters modify a representation. The API client calls the actual Express router in memory.',
      'Log req.params and req.query separately. Try an unknown id and an unknown shelf. The first is a missing resource while the second can be a successful empty list.',
      'Document collection shapes and error bodies. Clients should be able to distinguish an empty search from a missing object without guessing from the payload.',
    ],
    hints: [
      'A list and a single result are different resources, even when they use the same dataset.',
      'Use app.get twice. Filter only when shelf is present. For detail use find, then return the 404 response early if there is no match.',
      'The method-specific routes leave unrelated verbs unmatched. An empty filtered collection retains its array shape and a detail miss has a clear error code.',
    ],
    starter: `import express from 'express'
const app = express()
const books = [
  {id:'b1', title:'Networks', shelf:'systems'},
  {id:'b2', title:'Forms', shelf:'web'},
  {id:'b3', title:'CSS', shelf:'web'}
]
app.all('/books', (req,res) => res.json(books))
app.get('/books/:id', (req,res) => res.json(books))
export default app`,
    solution: [
      [
        `app.all('/books', (req,res) => res.json(books))
app.get('/books/:id', (req,res) => res.json(books))`,
        `app.get('/books', (req,res) => {
  const {shelf} = req.query
  res.json(shelf === undefined ? books :
    books.filter(book => book.shelf === shelf))
})
app.get('/books/:id', (req,res) => {
  const book = books.find(b => b.id === req.params.id)
  if (!book) return res.status(404).json({error:'Book not found'})
  res.json(book)
})`,
      ],
    ],
    checks: [
      s(
        'A list filter narrows results and admits an empty collection',
        `const full=await http('GET','/books'),web=await http('GET','/books?shelf=web'),empty=await http('GET','/books?shelf=art');return full.status===200&&full.body.length===3&&eq(web.body.map(b=>b.id),['b2','b3'])&&empty.status===200&&eq(empty.body,[])`,
      ),
      s(
        'The requested item is a single JSON document',
        `const r=await http('GET','/books/b2');return r.status===200&&r.headers['content-type'].includes('application/json')&&eq(r.body,{id:'b2',title:'Forms',shelf:'web'})`,
      ),
      s(
        'Unknown resources have an explicit 404',
        `const r=await http('GET','/books/no');return eq(r.status,404)&&eq(r.body,{error:'Book not found'})`,
      ),
      c(
        'Unregistered write verbs cannot read the collection',
        `(await http('POST','/books',{})).status===404`,
      ),
    ],
  }),
  lesson({
    day: 56,
    title: 'Create and remove resources consistently',
    style: 'Incident',
    runner: 'express',
    xray: 'http',
    request: { method: 'POST', path: '/labels', body: { name: 'Urgent' } },
    brief:
      'A client cannot follow a newly created label, and deleting one sometimes removes the wrong row. Repair both ends of its lifecycle.',
    goal: 'POST /labels with a nonblank name returns 201, a trimmed name and a numeric id plus a Location header. Invalid input returns 400. DELETE /labels/:id removes only that record with empty 204 and returns 404 for an unknown id.',
    experiment:
      'Send a POST with a title, then clear the body. Compare the final status and whether the controller ran.',
    predict: [
      'Can a 204 response carry a JSON confirmation object?',
      'Yes, a short object is allowed',
      'No, the response has no content',
      1,
      '204 signals success with no response body. Return 200 with a representation if a client needs a JSON payload.',
    ],
    under: [
      'The resource URL identifies the result of a create. Location tells the client where to retrieve it, while an id lets stateful clients reconcile their local copy.',
      'req.params values are strings. Convert the id before comparing it with numeric records. Avoid passing -1 to splice because it selects the final element.',
      'Idempotent deletion describes server state. A repeated delete may return 404 even though the final state is unchanged.',
    ],
    hints: [
      'Test the full sequence create, follow Location, delete, read again.',
      'Guard the name before incrementing the id. Chain status(201).location(...).json(...). In DELETE, check findIndex before splicing one element.',
      'Each successful create allocates a distinct id. Unknown deletes take an early return, and the 204 branch ends with no payload.',
    ],
    starter: `import express from 'express'
const app = express()
app.use(express.json())
export const labels = []
let nextId = 1
app.post('/labels', (req,res) => {
  const item = {id:nextId++, name:req.body.name}
  labels.push(item)
  res.json(item)
})
app.get('/labels/:id', (req,res) => {
  const item = labels.find(x => x.id === Number(req.params.id))
  if (!item) return res.sendStatus(404)
  res.json(item)
})
app.delete('/labels/:id', (req,res) => {
  labels.pop()
  res.json({ok:true})
})
export default app`,
    solution: [
      [
        '  const item = {id:nextId++, name:req.body.name}',
        `  const name = req.body?.name
  if (typeof name !== 'string' || !name.trim()) return res.sendStatus(400)
  const item = {id:nextId++, name:name.trim()}`,
      ],
      [
        '  labels.push(item)\n  res.json(item)',
        `  labels.push(item)
  res.status(201).location('/labels/' + item.id).json(item)`,
      ],
      [
        '  labels.pop()\n  res.json({ok:true})',
        `  const i = labels.findIndex(x => x.id === Number(req.params.id))
  if (i < 0) return res.sendStatus(404)
  labels.splice(i,1)
  res.status(204).end()`,
      ],
    ],
    checks: [
      s(
        'A rejected create does not change storage',
        `const r=await http('POST','/labels',{name:' '});return eq(r.status,400)&&api.labels.length===0`,
      ),
      s(
        'Location resolves to the new label with normalized name',
        `const r=await http('POST','/labels',{name:'  work '});api.uri='/labels/'+r.body.id;return r.status===201&&typeof r.body.id==='number'&&eq(r.headers.location,api.uri)&&r.body.name==='work'&&eq((await http('GET',api.uri)).body,r.body)`,
      ),
      s(
        'Deleting by id preserves the neighboring label',
        `const b=await http('POST','/labels',{name:'other'});const r=await http('DELETE',api.uri);return eq(r.status,204)&&r.text===''&&eq((await http('GET','/labels/'+b.body.id)).body,b.body)`,
      ),
      s(
        'Repeated deletion returns 404 without collateral writes',
        `const count=api.labels.length;return (await http('DELETE',api.uri)).status===404&&api.labels.length===count`,
      ),
    ],
  }),
  lesson({
    day: 57,
    title: 'Restore the middleware pipeline',
    style: 'Incident',
    runner: 'express',
    xray: 'http',
    preset: { stop: true },
    request: {
      method: 'POST',
      path: '/echo',
      body: { note: 'Ready' },
      headers: { 'x-request-id': 'lab-4' },
    },
    brief:
      'Requests stall before reaching a diagnostics endpoint. When they do complete, the API loses its correlation id.',
    goal: 'Parse JSON before the route. Reflect x-request-id in the response header or use “local” when missing. Attach req.trace with the same value and continue exactly once. Respond to POST /echo with {trace, note}.',
    experiment:
      'Send with Forget next() enabled. Find the stalled hop, clear the toggle and trace a complete request.',
    predict: [
      'Middleware returns without sending a response or calling next(). What happens?',
      'The request waits for a continuation',
      'Express assumes success and sends 200',
      0,
      'Middleware calls are explicit handoffs. Returning undefined only ends the JavaScript function and leaves the HTTP response open.',
    ],
    under: [
      'Express walks an ordered list of handlers. A handler can finish the response, continue with next(), or forward a failure. A promise resolving by itself is not an instruction to continue.',
      'Trace entry and exit of each layer. If req.body is empty, verify content type and middleware order. This lab times out an individual stalled request instead of hanging the session.',
      'Correlation ids let teams connect service logs across a request lifetime. In production validate the shape and length of any client-supplied identifier.',
    ],
    hints: [
      'Who owns the handoff after recording the trace?',
      'Move express.json() before the route. In the trace middleware, use req.get and res.set, set req.trace, then return next().',
      'The parser creates req.body first. One explicit continuation makes the trace available to the controller and all routes receive the same response header.',
    ],
    starter: `import express from 'express'
const app = express()
app.use((req,res,next) => {
  req.trace = 'missing'
  if (req.get('x-request-id')) return
  next()
})
app.post('/echo', (req,res) => {
  res.json({trace:req.trace, note:req.body?.note})
})
app.use(express.json())
export default app`,
    solution: [
      ['app.use(express.json())\n', ''],
      ['app.use((req', 'app.use(express.json())\napp.use((req'],
      [
        `  req.trace = 'missing'
  if (req.get('x-request-id')) return`,
        `  req.trace = req.get('x-request-id') || 'local'
  res.set('x-request-id', req.trace)`,
      ],
    ],
    checks: [
      s(
        'Requests with a trace header reach the controller',
        `const r=await http('POST','/echo',{note:'sent'},{'X-Request-Id':'abc'});return eq(r.status,200)&&eq(r.body,{trace:'abc',note:'sent'})&&r.headers['x-request-id']==='abc'`,
      ),
      s(
        'Missing ids get a fresh default and parsed JSON',
        `const r=await http('POST','/echo',{note:'next'});return eq(r.body,{trace:'local',note:'next'})&&eq(r.headers['x-request-id'],'local')`,
      ),
      c(
        'An unmatched route also carries the trace header',
        `(await http('GET','/none',undefined,{'x-request-id':'no-route'})).headers['x-request-id']==='no-route'`,
      ),
    ],
  }),
  lesson({
    day: 58,
    title: 'Map rejected handlers to safe errors',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { failure: true },
    request: { method: 'GET', path: '/profiles/offline' },
    brief:
      'An asynchronous lookup sends internal error details back to a caller. A missing profile also returns the same status as a service failure.',
    goal: 'Use Express 5 error middleware after the routes. Return 404 {error:"Profile missing"} for code MISSING and 500 {error:"Service error"} for other failures. Preserve successful responses and log the original errors in audit.',
    experiment:
      'Enable Reject promise and send. Compare the controller’s failed step with the error handler’s public response.',
    predict: [
      'In Express 5, an async route throws after await. Who receives it?',
      'Only a manual catch inside that route',
      'The next error-handling middleware',
      1,
      'Express 5 forwards a rejected handler promise into the error pipeline. Detached asynchronous work outside that returned promise needs its own error handling.',
    ],
    under: [
      'The router matches an error middleware function by its four parameters. Error handling translates internal failures to a stable client contract without exposing stack traces or implementation details.',
      'Inspect the handler arity and registration order. If a response already started, delegate to next(error) rather than attempting to write headers twice.',
      'Keep a stable public message, a correlation id and restricted diagnostics. Production logging also needs a redaction policy for private data.',
    ],
    hints: [
      'The private diagnostic and the public payload have different audiences.',
      'Remove the local catch. Use app.use((err, req, res, next) => …) after the handler, record err, then branch on err.code.',
      'The returned route promise carries the original error to one boundary. Only known domain misses map to 404, and the general response contains no raw exception text.',
    ],
    starter: `import express from 'express'
const app = express()
export const audit = []
async function lookup(id) {
  await Promise.resolve()
  if (id === 'none') throw Object.assign(Error('No entry'), {code:'MISSING'})
  if (id === 'offline') throw Error('internal pool unavailable')
  return {id}
}
app.get('/profiles/:id', async (req,res) => {
  try { res.json(await lookup(req.params.id)) }
  catch (err) { res.status(500).json({error:err.message}) }
})
export default app`,
    solution: [
      [
        `  try { res.json(await lookup(req.params.id)) }
  catch (err) { res.status(500).json({error:err.message}) }`,
        `  res.json(await lookup(req.params.id))
})
app.use((err,req,res,next) => {
  audit.push(err)
  if (res.headersSent) return next(err)
  if (err.code === 'MISSING') {
    return res.status(404).json({error:'Profile missing'})
  }
  res.status(500).json({error:'Service error'})`,
      ],
    ],
    checks: [
      s(
        'A valid profile passes through untouched',
        `const r=await http('GET','/profiles/12');return r.status===200&&eq(r.body,{id:'12'})&&api.audit.length===0`,
      ),
      s(
        'A domain miss becomes a stable 404',
        `const r=await http('GET','/profiles/none');return eq(r.status,404)&&eq(r.body,{error:'Profile missing'})`,
      ),
      s(
        'The 500 response hides internal details while retaining diagnostics',
        `const r=await http('GET','/profiles/offline');return r.status===500&&eq(r.body,{error:'Service error'})&&api.audit.length===2&&api.audit.at(-1) instanceof Error&&api.audit.at(-1).message==='internal pool unavailable'`,
      ),
    ],
  }),
]

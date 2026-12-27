import { lesson, scenario as s } from './author'

export const contracts = [
  lesson({
    day: 59,
    title: 'Validate the write boundary with Zod',
    style: 'Attack & patch',
    runner: 'express',
    xray: 'http',
    preset: { method: 'POST' },
    request: { method: 'POST', path: '/tickets', body: { title: '  Fix mobile  ', priority: 2 } },
    brief:
      'The ticket service stores blank titles and trusts unexpected client fields. Give the create route an explicit contract before it mutates storage.',
    goal: 'Use a strict Zod object with a trimmed title of 3–60 characters and an integer priority of 1–3 defaulting to 2. Reject unknown fields or invalid types with 422 {error:"Invalid ticket"}. Persist and return only the parsed data with 201.',
    experiment:
      'Send an empty title in the tracer. Inspect the validation response and confirm the controller stays inactive.',
    predict: [
      'A Zod schema trims a title. Where is that normalized title after safeParse succeeds?',
      'In result.data',
      'Automatically written back into req.body',
      0,
      'Parsing produces an output value. If a controller stores the original body, it can lose defaults, transformations and field selection.',
    ],
    under: [
      'Validation belongs where data crosses a trust boundary. safeParse returns either a success record with normalized data or a structured failure. A strict object rejects fields outside the contract.',
      'Test whitespace after trimming, a numeric string, an extra field and a missing optional value. Inspect storage as well as the HTTP error to catch writes made too early.',
      'Use the validated representation consistently. A schema specifies shape and basic constraints while domain logic handles permissions and business rules.',
    ],
    hints: [
      'Separate parsing from persistence and stop before the write if parsing fails.',
      'Use z.strictObject with z.string().trim().min(3).max(60) and z.number().int().min(1).max(3).default(2). Inspect safeParse.success.',
      'The response and saved record both use the parsed data. An early 422 return ensures no invalid ticket is appended.',
    ],
    starter: `import express from 'express'
import {z} from 'zod'
const app = express()
app.use(express.json())
export const tickets = []
const schema = z.object({title:z.string()})
app.post('/tickets', (req,res) => {
  schema.safeParse(req.body)
  tickets.push(req.body)
  res.status(201).json(req.body)
})
export default app`,
    solution: [
      [
        'z.object({title:z.string()})',
        `z.strictObject({
  title:z.string().trim().min(3).max(60),
  priority:z.number().int().min(1).max(3).default(2)
})`,
      ],
      [
        `  schema.safeParse(req.body)
  tickets.push(req.body)
  res.status(201).json(req.body)`,
        `  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(422).json({error:'Invalid ticket'})
  tickets.push(result.data)
  res.status(201).json(result.data)`,
      ],
    ],
    checks: [
      s(
        'A valid title is trimmed and a missing priority receives 2',
        `const r=await http('POST','/tickets',{title:'  fix nav  '});return r.status===201&&eq(r.body,{title:'fix nav',priority:2})&&eq(api.tickets,[r.body])`,
      ),
      s(
        'Short, oversized and blank titles receive 422',
        `for(const title of ['  a  ','  ','x'.repeat(61)]){const r=await http('POST','/tickets',{title});if(r.status!==422||r.body.error!=='Invalid ticket')return false}return true`,
      ),
      s(
        'Unsupported fields and wrong priority types never reach storage',
        `const n=api.tickets.length;for(const v of [{priority:'1'},{priority:0},{priority:1.5},{priority:4},{owner:'someone'}]){const r=await http('POST','/tickets',{title:'Issue',...v});if(r.status!==422)return false}return api.tickets.length===n`,
      ),
      s(
        'Boundary priorities and a 60-character title are accepted',
        `for(const priority of [1,3]){const r=await http('POST','/tickets',{title:'x'.repeat(60),priority});if(r.status!==201||r.body.priority!==priority)return false}return true`,
      ),
    ],
  }),
  lesson({
    day: 60,
    title: 'Page a changing feed by cursor',
    style: 'Refactor',
    runner: 'express',
    xray: 'http',
    preset: { method: 'GET' },
    request: { method: 'GET', path: '/feed?limit=2' },
    brief:
      'A feed uses an array offset for its second page. An insertion at the front repeats the last item the reader already saw.',
    goal: 'GET /feed in descending numeric id order. Accept limit 1–3 (default 2) and an optional positive integer before. Return {items, next} with a strict cursor equal to the last returned id only when more exist. Invalid parameters return 400.',
    experiment:
      'Trace a list request, then change the URL to a missing path. Think about where query validation should run before reading data.',
    predict: [
      'A newer row arrives above page one. Which predicate prevents duplicates on page two?',
      'id less than or equal to the last id',
      'id strictly less than the last id',
      1,
      'The cursor records an item that has already been returned. An exclusive boundary avoids replaying it, even if the length of the dataset changes.',
    ],
    under: [
      'Keyset pagination uses an ordered key to resume traversal. Read one extra record to discover whether another page exists without counting the entire dataset.',
      'Test a removed cursor row and an insertion between requests. If your cursor uses timestamps, add a unique secondary key to break ties.',
      'Align pagination predicates with an index. For public APIs consider opaque cursors so clients do not depend on the database’s choice of identifier.',
    ],
    hints: [
      'Use the last visible id as a boundary, not a row number.',
      'Validate with Number.isInteger. Filter ids below before, sort a copy, take limit + 1 rows and expose only the first limit.',
      'The lookahead row proves that another page exists. The cursor points to the last delivered item, so that extra row is still available on the next request.',
    ],
    starter: `import express from 'express'
const app = express()
export const feed = [10, 8, 7, 4, 1].map(id => ({id}))
app.get('/feed', (req,res) => {
  const limit = Number(req.query.limit ?? 2)
  const offset = Number(req.query.before ?? 0)
  const items = feed.slice(offset, offset + limit)
  res.json({items, next:offset + limit})
})
export default app`,
    solution: [
      [
        `  const offset = Number(req.query.before ?? 0)
  const items = feed.slice(offset, offset + limit)
  res.json({items, next:offset + limit})`,
        `  const before = Number(req.query.before ?? Number.MAX_SAFE_INTEGER)
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 3 ||
      !Number.isSafeInteger(before) || before < 1) return res.sendStatus(400)
  const rows = feed.filter(r => r.id < before)
    .sort((a,b) => b.id-a.id).slice(0,limit+1)
  const items = rows.slice(0,limit)
  const next = rows.length > limit ? items.at(-1).id : null
  res.json({items,next})`,
      ],
    ],
    checks: [
      s(
        'Default first page exposes the last delivered id',
        `const r=await http('GET','/feed');return r.status===200&&eq(r.body,{items:[{id:10},{id:8}],next:8})`,
      ),
      s(
        'Inserting a newer item cannot duplicate a page boundary',
        `api.feed.push({id:14});const r=await http('GET','/feed?before=8&limit=2');return eq(r.body,{items:[{id:7},{id:4}],next:4})`,
      ),
      s(
        'Final page and a missing cursor value are safe',
        `const r=await http('GET','/feed?before=6&limit=3');return eq(r.body,{items:[{id:4},{id:1}],next:null})`,
      ),
      s(
        'Invalid sizes and cursors return 400',
        `for(const q of ['limit=0','limit=4','limit=1.2','before=oops','before=-2'])if((await http('GET','/feed?'+q)).status!==400)return false;return true`,
      ),
    ],
  }),
  lesson({
    day: 61,
    title: 'Model an immutable purchase snapshot',
    style: 'Build from spec',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 1 },
    brief:
      'A customer’s old invoice changes when a catalog editor adjusts today’s price. Separate historical facts from live references.',
    goal: 'Return {customerId, lines, total} from order(customer, cart). Each line embeds sku, unitCents and qty from {product, qty}. Keep only customer.id, never copy its profile. Use integer cents, reject nonpositive or fractional quantities and preserve old prices.',
    experiment:
      'Select $unwind and inspect how one embedded items array becomes multiple rows. Which fields must travel with each purchased line?',
    predict: [
      'If an invoice stores only a product id, where will its historical price come from?',
      'It is missing unless a price history is also stored',
      'MongoDB automatically versions referenced products',
      0,
      'An id connects records. It does not capture the state of a referenced document at a point in time. Store the facts required to reconstruct the transaction.',
    ],
    under: [
      'Embed bounded data that belongs to the parent and is read together. Reference independently changing entities. An order can store its customer id and embed a compact set of purchased lines.',
      'Mutate the catalog price after placing an order. If a prior total changes, inspect object references and the read path. Avoid copying an entire customer document into every purchase.',
      'Model data around read patterns, ownership, growth and historical requirements. High-cardinality relationships can outgrow a single embedded array.',
    ],
    hints: [
      'Which fields must keep their checkout-time values after a product changes?',
      'Map each cart item to a fresh object of primitives. Validate qty, then reduce unitCents times qty. Missing or fractional units should throw RangeError.',
      'The new line objects contain only purchase facts. The customer reference avoids redundant personal data and an empty cart has a well-defined zero total.',
    ],
    starter: `export function order(customer, cart) {
  return {
    customer,
    lines: cart,
    total: cart.length
  }
}`,
    solution: `export function order(customer, cart) {
  const lines = cart.map(({product, qty}) => {
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new RangeError('Invalid quantity')
    }
    return {sku:product.sku, unitCents:product.unitCents, qty}
  })
  const total = lines.reduce((n,line) => n+line.unitCents*line.qty, 0)
  return {customerId:customer.id, lines, total}
}`,
    example: `return api.order({id:4,name:'Sam'},[{product:{sku:'p',unitCents:250},qty:3}])`,
    checks: [
      s(
        'A purchase captures price without retaining live objects',
        `const product={sku:'ink',unitCents:490},customer={id:42,name:'A'};const r=api.order(customer,[{product,qty:2}]);product.unitCents=990;return eq(r,{customerId:42,lines:[{sku:'ink',unitCents:490,qty:2}],total:980})`,
      ),
      s(
        'Multiple lines and empty carts have exact totals',
        `const rows=[{product:{sku:'r',unitCents:11},qty:3},{product:{sku:'s',unitCents:5},qty:4}];return eq(api.order({id:2},rows).total,53)&&eq(api.order({id:3},[]).total,0)`,
      ),
      s(
        'Invalid quantities fail before a purchase is returned',
        `for(const qty of [0,-1,1.2])try{api.order({id:4},[{product:{sku:'x',unitCents:2},qty}]);return false}catch(e){if(!(e instanceof RangeError))return false}return true`,
      ),
    ],
  }),
  lesson({
    day: 62,
    title: 'Reserve stock with one guarded update',
    style: 'Incident',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 0, index: true },
    brief:
      'A flash sale oversells stock because an update matches the wrong warehouse and accepts insufficient quantities. Repair the conditional write.',
    goal: 'Implement reserve(stock, shop, sku, qty) with Mingo updateOne. Match shop and sku only when available >= qty. Atomically decrement available and increment held, changing one record. Return true for a successful reservation and false otherwise.',
    experiment:
      'Select $match and compare the input and output counts. Toggle the index model for the same store and notice that selectivity and correctness are separate concerns.',
    predict: [
      'Two orders each request four of the last five units. What should the second guarded update match?',
      'One document with a negative balance',
      'No documents',
      1,
      'A single-document write evaluates its match against the current document. After the first reservation, the second predicate no longer holds.',
    ],
    under: [
      'A conditional update combines the decision and mutation. $gte checks current stock and $inc applies a signed change to each counter. The lab uses the MongoDB query language over a disposable in-memory collection.',
      'Check matchedCount separately from modifiedCount. Test repeated SKUs in different shops and attempt to reserve exactly the remaining quantity. Reject nonpositive inputs before building an update.',
      'A guarded update is a useful single-document invariant. Multi-document reservations may require a transaction and retry handling in a real database.',
    ],
    hints: [
      'Move the availability decision into the filter that owns the write.',
      'Use {shop, sku, available:{$gte:qty}} and a single $inc object with available:-qty and held:qty. Return result.modifiedCount === 1.',
      'The update changes both counters together. The strict positive-integer guard prevents a negative reservation from accidentally restocking inventory.',
    ],
    starter: `import {updateOne} from 'mingo'
export function reserve(stock, shop, sku, qty) {
  updateOne(stock, {sku}, {$inc:{available:-qty}})
  return true
}`,
    solution: [
      [
        `  updateOne(stock, {sku}, {$inc:{available:-qty}})
  return true`,
        `  if (!Number.isInteger(qty) || qty < 1) return false
  const result = updateOne(stock,
    {shop, sku, available:{$gte:qty}},
    {$inc:{available:-qty, held:qty}}
  )
  return result.modifiedCount === 1`,
      ],
    ],
    example: `const rows=[{shop:'Bay',sku:'map',available:5,held:0}];console.log(api.reserve(rows,'Bay','map',4),api.reserve(rows,'Bay','map',4));return rows`,
    checks: [
      s(
        'A repeated SKU changes only the requested warehouse',
        `const a=[{shop:'A',sku:'x',available:4,held:0},{shop:'B',sku:'x',available:9,held:2}];return api.reserve(a,'B','x',3)===true&&eq(a.map(x=>[x.available,x.held]),[[4,0],[6,5]])`,
      ),
      s(
        'Exact depletion succeeds and the next claim fails',
        `const a=[{shop:'A',sku:'z',available:3,held:0}];return api.reserve(a,'A','z',3)&&api.reserve(a,'A','z',1)===false&&eq(a[0].available,0)&&eq(a[0].held,3)`,
      ),
      s(
        'Invalid amounts and missing ids cannot write',
        `const a=[{shop:'A',sku:'q',available:3,held:2}];for(const n of [-1,0,1.5])if(api.reserve(a,'A','q',n)!==false)return false;return api.reserve(a,'A','unknown',1)===false&&a[0].available===3`,
      ),
    ],
  }),
]

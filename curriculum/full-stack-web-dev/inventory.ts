import { lesson, check as c, scenario as s } from './author'

export const inventory = [
  lesson({
    day: 66,
    title: 'Join suppliers without losing products',
    style: 'Incident',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 4 },
    brief:
      'An operations report silently drops discontinued suppliers and counts only its first page. Analysts still need those products in the result.',
    goal: 'Return {rows, total} from report(products, suppliers, limit). Join supplierId to id, display {sku, supplier} with the name or “Unassigned”, sort by sku, limit only rows and count all products. Use Mingo’s collectionResolver for suppliers.',
    experiment:
      'Remove $unwind in the conveyor and inspect what reaches the next stage. Then restore the model and inspect the difference between grouping and projection.',
    predict: [
      'A $lookup finds no match. What does the output field contain before any unwind?',
      'An empty array',
      'A missing parent document',
      0,
      'A lookup preserves the incoming document and attaches the matching array. A later default unwind can drop an empty array, turning that pipeline into an inner join.',
    ],
    under: [
      'The lookup stage builds a left outer join. A projection can select the first matched name or a fallback. A facet splits one input into separate pipelines for page data and metadata.',
      'Test both a missing supplier and an empty product list. $count can yield no document for empty input, so guard the first count result. Keep $limit out of the totals path.',
      'Bound lookup cardinality with a unique foreign key. For frequently requested fields, weigh denormalization against the cost of propagating supplier changes.',
    ],
    hints: [
      'Keep every incoming product even if the set of matching suppliers is empty.',
      'Use $arrayElemAt on $vendor.name and $ifNull for the fallback. Use $facet with rows and a separate metadata count.',
      'The first match is sufficient for a unique supplier id. Only the rows branch sorts and limits, so total remains independent of page size.',
    ],
    starter: `import {aggregate} from 'mingo'
export function report(products, suppliers, limit) {
  const rows = aggregate(products, [
    {$lookup:{
      from:'suppliers', localField:'supplierId',
      foreignField:'id', as:'vendor'
    }},
    {$unwind:'$vendor'},
    {$limit:limit}
  ], {collectionResolver: () => suppliers})
  return {rows,total:rows.length}
}`,
    solution: [
      ['const rows = aggregate', 'const [result] = aggregate'],
      [
        `    {$unwind:'$vendor'},
    {$limit:limit}`,
        `    {$project:{
      _id:0, sku:1,
      supplier:{$ifNull:[{$arrayElemAt:['$vendor.name',0]},'Unassigned']}
    }},
    {$facet:{
      rows:[{$sort:{sku:1}},{$limit:limit}],
      counts:[{$count:'total'}]
    }}`,
      ],
      ['return {rows,total:rows.length}', 'return {rows:result.rows,total:result.counts[0]?.total ?? 0}'],
    ],
    example: `return api.report([{sku:'tea',supplierId:1},{sku:'oats',supplierId:2}],[{id:1,name:'Bay'}],4)`,
    checks: [
      s(
        'Missing suppliers produce a named fallback row',
        `const r=api.report([{sku:'x',supplierId:1}],[],4);return eq(r,{total:1,rows:[{sku:'x',supplier:'Unassigned'}]})`,
      ),
      s(
        'Sorting precedes page selection and totals count the full input',
        `const r=api.report(['c','a','b'].map(sku=>({sku,supplierId:7})),[{id:7,name:'Mill'}],1);return eq(r,{total:3,rows:[{sku:'a',supplier:'Mill'}]})`,
      ),
      c('The empty dataset still has a defined shape', `eq(api.report([],[],3),{total:0,rows:[]})`),
    ],
  }),
  lesson({
    day: 67,
    title: 'Reject stale inventory writes',
    style: 'Integration',
    runner: 'express',
    xray: 'http',
    preset: { method: 'GET' },
    request: { method: 'GET', path: '/item' },
    brief:
      'Two editors load version 1 of an item. The later write erases the earlier correction without warning.',
    goal: 'GET /item returns a strong quoted ETag for its version. PATCH /item requires If-Match (428 if absent, 412 if stale) and an integer stock ≥ 0 (422 otherwise). Advance version once on success, returning the new document and tag.',
    experiment:
      'Send one valid and one rejected request. Identify the earliest middleware stage where a stale precondition should prevent the write.',
    predict: [
      'Both editors send If-Match: "1" after one edit has already committed. What should the next write receive?',
      '200 and a silent overwrite',
      '412 Precondition Failed',
      1,
      'The validator represents a version. A stale If-Match precondition fails even if the supplied payload would otherwise be valid.',
    ],
    under: [
      'HTTP validators allow a client to say which representation it edited. Here a single synchronous in-memory update compares that version and changes the record without yielding.',
      'Use the live client to GET, copy the quoted ETag into a PATCH header, and repeat the same PATCH. Inspect the final GET. The first write should survive the second attempt.',
      'A real database must compare and update the version in one atomic operation. An application read followed by an unconditional asynchronous write leaves a race.',
    ],
    hints: [
      'Separate required precondition, version match, validation and mutation in that order.',
      'Use req.get("if-match") and a helper that wraps the numeric version in double quotes. Express res.set can send the same validator on reads and writes.',
      'The mutation appears only after every failure branch has returned. Incrementing before sending the response gives the next editor a usable validator.',
    ],
    starter: `import express from 'express'
const app = express()
app.use(express.json())
export const item = {sku:'tea',stock:7,version:1}
app.get('/item', (req,res) => res.json(item))
app.patch('/item', (req,res) => {
  Object.assign(item, req.body)
  res.json(item)
})
export default app`,
    solution: [
      [
        "app.get('/item', (req,res) => res.json(item))",
        `const tag = () => '"' + item.version + '"'
app.get('/item', (req,res) => res.set('ETag',tag()).json(item))`,
      ],
      [
        '  Object.assign(item, req.body)\n  res.json(item)',
        `  const expected = req.get('if-match')
  if (!expected) return res.sendStatus(428)
  if (expected !== tag()) return res.sendStatus(412)
  const n = req.body?.stock
  if (!Number.isInteger(n) || n < 0) return res.sendStatus(422)
  item.stock = n
  item.version++
  res.set('ETag',tag()).json(item)`,
      ],
    ],
    checks: [
      s(
        'Initial reads expose the quoted version',
        `const r=await http('GET','/item');return eq(r.headers.etag,'"1"')&&r.body.stock===7`,
      ),
      s(
        'Omitted and malformed writes leave the document unchanged',
        `const a=await http('PATCH','/item',{stock:1}),b=await http('PATCH','/item',{stock:-5},{'if-match':'"1"'});return eq([a.status,b.status],[428,422])&&api.item.stock===7`,
      ),
      s(
        'Valid writes change only stock and advance the ETag',
        `const r=await http('PATCH','/item',{stock:0,sku:'other'},{'If-Match':'"1"'});return eq(r.status,200)&&eq(r.headers.etag,'"2"')&&eq(r.body,{sku:'tea',stock:0,version:2})`,
      ),
      s(
        'The second writer cannot overwrite a newer edit',
        `const r=await http('PATCH','/item',{stock:9},{'if-match':'"1"'});return eq(r.status,412)&&eq((await http('GET','/item')).body.stock,0)&&api.item.version===2`,
      ),
    ],
  }),
  lesson({
    day: 68,
    title: 'Harden the Inventory & Orders API',
    style: 'Boss lab',
    runner: 'express',
    xray: 'mongo',
    preset: { stage: 2 },
    request: { method: 'POST', path: '/orders', body: { sku: 'tea', qty: 2 } },
    brief:
      'An inventory service accepts invalid quantities, oversells and reports revenue from rejected orders. Repair the API and prove the persisted counts match the report.',
    goal: 'GET /inventory/:sku must return its document or 404. Accept only {sku, qty} with a positive integer on POST /orders (422 invalid, 404 unknown, 409 insufficient). Reserve once, create a 201 order with server-priced cents and return GET /revenue totals as [{sku,cents}] sorted by sku.',
    experiment:
      'Compare $match before and after $unwind, then inspect how $group collapses repeated products. Decide which orders may reach the revenue collection.',
    predict: [
      'A conditional stock update matches zero records. Is creating the order still valid?',
      'No, a reservation was not made',
      'Yes, calculate revenue and repair stock later',
      0,
      'Order creation depends on successful reservation. Branch on the write result before recording a sale, and distinguish missing products from exhausted stock.',
    ],
    under: [
      'Validation establishes shape. Lookup distinguishes unknown products. A guarded conditional update reserves units, and only a completed reservation contributes a server-priced order. Aggregation reads the accepted orders.',
      'Use the API client to order tea twice, inspect GET /inventory/tea, then GET /revenue. Try a zero quantity and an unknown SKU. Check that failed attempts change neither collection.',
      'The lab models one synchronous in-memory write path. In MongoDB, use a transaction or a design with a single atomic boundary when inventory and order writes must commit together.',
    ],
    hints: [
      'Make every rejection return before either collection is mutated. The client cannot supply the price.',
      'Use a strict Zod object, find the SKU and call updateOne with an available $gte predicate. Aggregate the order cents by sku, project and sort.',
      'The guard handles insufficient stock without partial orders. The final pipeline groups only accepted line totals. The client can repeat requests in the same in-memory session.',
    ],
    starter: `import express from 'express'
import {z} from 'zod'
import {updateOne, aggregate} from 'mingo'
const app = express()
app.use(express.json())
export const inventory = [
  {sku:'tea',available:5,price:150},
  {sku:'cake',available:3,price:425}
]
export const orders = []

app.get('/inventory/:sku', (req,res) => res.json(inventory))
app.post('/orders', (req,res) => {
  const {sku,qty} = req.body
  const order = {sku,qty,cents:0}
  orders.push(order)
  res.json(order)
})
app.get('/revenue', (req,res) => res.json(orders))
export default app`,
    solution: [
      [
        `app.get('/inventory/:sku', (req,res) => res.json(inventory))
app.post('/orders', (req,res) => {
  const {sku,qty} = req.body
  const order = {sku,qty,cents:0}
  orders.push(order)
  res.json(order)
})
app.get('/revenue', (req,res) => res.json(orders))`,
        `const input = z.strictObject({
  sku:z.string().min(1), qty:z.number().int().positive()
})
app.get('/inventory/:sku', (req,res) => {
  const item = inventory.find(i => i.sku === req.params.sku)
  if (!item) return res.sendStatus(404)
  res.json(item)
})
app.post('/orders', (req,res) => {
  const parsed = input.safeParse(req.body)
  if (!parsed.success) return res.sendStatus(422)
  const {sku,qty} = parsed.data
  const item = inventory.find(i => i.sku === sku)
  if (!item) return res.sendStatus(404)
  const result = updateOne(inventory,
    {sku, available:{$gte:qty}},
    {$inc:{available:-qty}}
  )
  if (!result.modifiedCount) return res.sendStatus(409)
  const order = {sku,qty,cents:item.price*qty}
  orders.push(order)
  res.status(201).json(order)
})
app.get('/revenue', (req,res) => {
  res.json(aggregate(orders, [
    {$group:{_id:'$sku',cents:{$sum:'$cents'}}},
    {$project:{_id:0,sku:'$_id',cents:1}},
    {$sort:{sku:1}}
  ]))
})`,
      ],
    ],
    checks: [
      s(
        'Inventory lookup distinguishes present and absent products',
        `const ok=await http('GET','/inventory/tea');return ok.status===200&&ok.body.available===5&&(await http('GET','/inventory/other')).status===404`,
      ),
      s(
        'Invalid or unknown inputs create no ledger entries',
        `for(const body of [{sku:'tea',qty:0},{sku:'cake',qty:0.5},{sku:'tea',qty:1,price:1}])eq((await http('POST','/orders',body)).status,422);return (await http('POST','/orders',{sku:'paper',qty:1})).status===404&&api.orders.length===0`,
      ),
      s(
        'Confirmed sales reserve inventory and use the server price',
        `const r=await http('POST','/orders',{sku:'tea',qty:2});return r.status===201&&eq(r.body,{sku:'tea',qty:2,cents:300})&&api.inventory[0].available===3&&api.orders.length===1`,
      ),
      s(
        'Competing claims cannot oversell the remaining units',
        `const r=await Promise.all([2,2].map(qty=>http('POST','/orders',{sku:'tea',qty})));return eq(r.map(x=>x.status).sort(),[201,409])&&api.inventory[0].available===1&&api.orders.length===2`,
      ),
      s(
        'Revenue includes repeated sales and excludes all failures',
        `await http('POST','/orders',{sku:'cake',qty:1});const out=await http('GET','/revenue');return out.status===200&&eq(out.body,[{sku:'cake',cents:425},{sku:'tea',cents:600}])`,
      ),
    ],
    offRails:
      'Add idempotency keys and a transaction boundary for the order and stock writes. Inject a failure between writes and explain how a retried client can discover the original result.',
  }),
]

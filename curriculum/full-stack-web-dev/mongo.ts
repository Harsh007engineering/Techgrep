import { lesson, check as c, scenario as s } from './author'
const indexRows = `const rows=Array.from({length:120},(_,id)=>({shop:id<30?'A':'B',paid:id%3!==0,id,created:id}));`
export const mongo = [
  lesson({
    day: 63,
    title: 'Design a compound index for a feed',
    style: 'Refactor',
    runner: 'mongo',
    xray: 'mongo',
    preset: { index: true, stage: 3 },
    brief:
      'The newest paid orders for one shop sit behind thousands of unrelated orders. The dashboard needs the first five without a full scan.',
    goal: 'Build one orderedIndex(rows, spec) using MongoDB-style directions. Return a reader that calls scan({shop, paid:true}, limit). Sort by created descending then id descending. Examine only the returned data rows after the key seek.',
    experiment:
      'Toggle the compound index, then switch shops. Compare examined and returned counts without changing the match rules.',
    predict: [
      'A compound key starts with created, then shop. Can an equality seek on shop alone select one contiguous prefix here?',
      'Yes, every field is equally searchable',
      'No, time divides the shop’s entries',
      1,
      'This model can seek directly only through a constrained leading prefix. Grouping by shop and payment state first makes the ordered suffix useful for early stopping.',
    ],
    under: [
      'Equality fields narrow a contiguous range. Sort fields control the order within it. The lab index sorts composite keys, seeks by binary search and counts examined rows after that seek. It does not model a MongoDB planner.',
      'Read the examined count for a shop whose newest order is old globally. Insert tied timestamps to expose an unstable tie-break. In MongoDB compare executionStats with the actual data distribution.',
      'Index the access pattern. An extra index consumes space and slows writes, so compare the read improvement against real traffic.',
    ],
    hints: [
      'Find the fields with fixed equality conditions before choosing any sort fields.',
      'Use shop:1 and paid:1 at the front. A direction of -1 orders larger created values first. Finish with a unique descending id.',
      'A shared equality prefix narrows the seek. The ordered suffix makes it safe to stop exactly at the requested number of rows.',
    ],
    starter: `import {orderedIndex} from 'lab:index'
export function reader(rows) {
  const index = orderedIndex(rows, {created:-1})
  return (shop, limit) => index.scan({shop, paid:true}, limit)
}`,
    solution: [['{created:-1}', '{\n    shop:1, paid:1, created:-1, id:-1\n  }']],
    example: `const rows=Array.from({length:100},(_,i)=>({shop:i%5?'Bay':'Hill',id:i,created:i,paid:true}));return api.reader(rows)('Hill',3)`,
    checks: [
      s(
        'Selective requests stop after the three returned rows',
        indexRows +
          `const r=api.reader(rows)('A',3);return eq(r.items.map(x=>x.id),[29,28,26])&&eq(r.examined,3)`,
      ),
      s(
        'A missing shop visits zero data rows',
        indexRows + `return eq(api.reader(rows)('Z',3),{items:[],examined:0})`,
      ),
      s(
        'Tied creation times use the descending id without reordering the source',
        `const a=[1,4,3].map(id=>({shop:'X',paid:true,id,created:8}));const r=api.reader(a)('X',2);return eq(r.items.map(x=>x.id),[4,3])&&eq(a.map(x=>x.id),[1,4,3])`,
      ),
      s(
        'A large request excludes unpaid rows with no residual scan',
        indexRows +
          `const r=api.reader(rows)('A',100);return r.items.every(x=>x.paid)&&eq(r.examined,20)&&r.items.length===20`,
      ),
    ],
  }),
  lesson({
    day: 64,
    title: 'Define a Mongoose document contract',
    style: 'Build from spec',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 4 },
    brief:
      'Catalog imports contain inconsistent SKU casing and invalid stock counts. Capture stable invariants in the document model.',
    goal: 'Configure Product with a required trimmed uppercase sku, required nonnegative integer stock and a virtual available that is true for positive stock. Prevent unknown keys from appearing in toObject().',
    experiment:
      'Select $project to inspect the final document shape. Compare a derived display field with a field that needs to be stored.',
    predict: [
      'A virtual reads this.stock. Does it need a second stored boolean?',
      'No, a getter can derive it from the current document',
      'Yes, a virtual is an extra database column',
      0,
      'A virtual computes a value on access. A regular getter function receives the document as this, so a stock change is visible immediately.',
    ],
    under: [
      'Mongoose casts assigned values, applies setters and runs validators. The browser build supports schema and document validation. This lab validates in memory and does not open a database connection.',
      'Use validateSync() and inspect errors by field. A minimum permits fractions, so add Number.isInteger. Avoid arrow functions when a virtual depends on the document receiver.',
      'Separate schema validation from concurrency constraints. In a real deployment enforce unique keys with an index and handle duplicate-key errors at write time.',
    ],
    hints: [
      'Normalize identifiers as they enter the model and derive availability when reading it.',
      'Use trim, uppercase and required for sku, and min:0 with validate:Number.isInteger for stock. Set strict:true and attach a virtual getter before compiling the model.',
      'One schema centralizes normalization and validation. The getter reads current stock, avoiding stale flags when another operation changes the count.',
    ],
    starter: `import mongoose from 'mongoose'
const product = new mongoose.Schema({
  sku: String,
  stock: Number
}, {strict:false})

export const Product = mongoose.model('Product', product)`,
    solution: [
      [
        '  sku: String,\n  stock: Number',
        `  sku: {type:String, required:true, trim:true, uppercase:true},
  stock: {type:Number, required:true, min:0, validate:Number.isInteger}`,
      ],
      [
        '{strict:false})',
        `{strict:true})

product.virtual('available').get(function() {
  return this.stock > 0
})`,
      ],
    ],
    example: `const p=new api.Product({sku:'  ab-2 ',stock:6});return {sku:p.sku,available:p.available,errors:p.validateSync()?.message}`,
    checks: [
      s(
        'SKU is normalized and unexpected keys are removed',
        `const p=new api.Product({sku:'  paper-2 ',stock:3,noise:true});return !p.validateSync()&&eq(p.sku,'PAPER-2')&&!Object.hasOwn(p.toObject(),'noise')`,
      ),
      s(
        'Required fields, minimum and integer rules run on real documents',
        `for(const item of [{stock:4},{sku:' ' ,stock:2},{sku:'AB'},{sku:'X',stock:-1},{sku:'Z',stock:0.5}])if(!new api.Product(item).validateSync())return false;return true`,
      ),
      s(
        'The virtual reflects changing stock including zero',
        `const p=new api.Product({sku:'A',stock:0});const before=p.available;p.stock=2;return before===false&&p.available===true`,
      ),
    ],
  }),
  lesson({
    day: 65,
    title: 'Rank products by paid revenue',
    style: 'Build from spec',
    runner: 'mongo',
    xray: 'mongo',
    preset: { stage: 2 },
    brief:
      'Top sellers are ranked by number of orders, which hides multi-unit lines and includes unpaid carts. Rebuild the report as a MongoDB aggregation.',
    goal: 'Use aggregate to match paid orders, unwind items and sum qty × cents per sku. Return [{sku, revenue}] descending by revenue with alphabetical ties, omitting _id. Drop empty orders.',
    experiment:
      'Follow one paid order through $unwind and $group. Compare the number of input orders, item rows and unique product groups.',
    predict: [
      'After unwinding an order with three items, how many documents reach group?',
      'One document with a longer list',
      'Three documents carrying one item each',
      1,
      'Unwind fans the array into separate rows. Each row retains its order-level fields and contributes one line to its product group.',
    ],
    under: [
      'Each aggregation stage consumes the preceding output. After $unwind, items.qty and items.cents name scalar values on one line. $group can accumulate their product with $sum.',
      'Inspect a two-item order before grouping. If totals are too high, look for an order-level amount that gets repeated per line. Sort after fields have their final names.',
      'Define the unit of a report before writing stages. Revenue per product and order count use different grains, especially after joining or unwinding.',
    ],
    hints: [
      'First shrink the input, then expand only the array whose entries contribute to the total.',
      'Inside $group use _id:"$items.sku" and revenue:{$sum:{$multiply:["$items.qty","$items.cents"]}}. Project the key to sku.',
      'Matching early excludes failed carts. Projection removes Mongo’s group key and the secondary sort makes equal totals deterministic.',
    ],
    starter: `import {aggregate} from 'mingo'
export function sales(orders) {
  return aggregate(orders, [
    {$group:{_id:'$items.sku', revenue:{$sum:1}}}
  ])
}`,
    solution: [
      [
        `    {$group:{_id:'$items.sku', revenue:{$sum:1}}}`,
        `    {$match:{paid:true}},
    {$unwind:'$items'},
    {$group:{
      _id:'$items.sku',
      revenue:{$sum:{$multiply:['$items.qty','$items.cents']}}
    }},
    {$project:{_id:0,sku:'$_id',revenue:1}},
    {$sort:{revenue:-1,sku:1}}`,
      ],
    ],
    example: `return api.sales([{paid:true,items:[{sku:'tea',qty:2,cents:125},{sku:'cake',qty:1,cents:340}]}])`,
    checks: [
      s(
        'Multi-line orders and repeated products accumulate cents',
        `const a={sku:'x',qty:2,cents:40},b={sku:'y',qty:1,cents:130};return eq(api.sales([{paid:true,items:[a,b]},{paid:true,items:[a]}]),[{sku:'x',revenue:160},{sku:'y',revenue:130}])`,
      ),
      c(
        'Unpaid and empty carts contribute no rows',
        `eq(api.sales([{paid:false,items:[{sku:'p',qty:2,cents:4}]},{paid:true,items:[]}]),[])`,
      ),
      s(
        'Equal totals resolve to stable SKU order with no group id',
        `const items=['Z','A'].map(sku=>({sku,qty:3,cents:2}));return eq(api.sales([{paid:true,items}]),[{sku:'A',revenue:6},{sku:'Z',revenue:6}])`,
      ),
    ],
  }),
]

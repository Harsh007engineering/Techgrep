import type { Lesson } from '../../src/types'

export const days61to68: Lesson[] = [
  {
    day: 61,
    title: 'Data Modeling: Embedding vs. Referencing & Atomic Writes',
    kind: 'Concept',
    topics: [
      'Access-pattern-first modeling',
      'Embedding vs referencing',
      'Order snapshots & integer cents',
      'Atomic conditional writes',
      'Multi-document transactions',
    ],
    minutes: 30,
    overview:
      'In relational databases, you start by splitting data into neat tables so nothing is repeated. In MongoDB, you flip that habit around and start from how your app actually reads and writes data. In this lesson, you will learn when to embed related data inside a single document versus referencing another collection, why historical orders snapshot prices in integer cents, how atomic conditional writes prevent overselling, and when multi-document transactions earn their keep.',
    objectives: [
      'Choose between embedding and referencing based on read patterns, data growth, and update frequency.',
      'Snapshot mutable fields like `sku`, `title`, and integer `unitCents` inside historical order documents.',
      'Eliminate read-then-write stock race conditions with conditional `updateOne` and `$inc`.',
      'Identify when a workflow genuinely requires a multi-document MongoDB transaction.',
    ],
    prerequisites:
      'Basic familiarity with MongoDB collections, documents, `insertOne`, `findOne`, and async/await in Node.js from Phase 4A.',
    sections: [
      {
        heading: 'Design from access patterns, not abstract diagrams',
        body: [
          'Imagine packing for a trip. If you always use your toothbrush, toothpaste, and floss together in the bathroom, putting them in one toiletry bag makes every morning fast. You do not store each item in a separate closet and leave sticky notes pointing from one room to the next.',
          'Document modeling in MongoDB follows the same rule: **data that is read together should usually live together**. Before deciding what a collection looks like, list the top queries your API runs—fetching a product page, listing a shopper’s receipts, or checking current stock—and optimize for those shapes.',
          'The biggest guardrail is **growth**. A document in MongoDB has a hard 16 MB size limit, and huge arrays slow down every read and rewrite. Small, bounded groups (like 1–20 line items on a receipt) embed beautifully. Unbounded or frequently updated records (like a product’s reviews or a user’s profile across thousands of orders) belong in their own collection with a reference ID.',
        ],
        table: {
          columns: ['Signal', 'Prefer Embedding', 'Prefer Referencing'],
          rows: [
            ['Cardinality', '1-to-1 or 1-to-few (bounded max size)', '1-to-many or many-to-many (unbounded)'],
            ['Read pattern', 'Almost always fetched with its parent', 'Often queried independently'],
            ['Update frequency', 'Rarely changes after creation (snapshots)', 'Updated often from many places'],
            ['Shop example', 'Line items inside an `orders` document', 'Catalog `products` and `users` collections'],
          ],
        },
        points: [
          'Ask three questions for every nested field: Does it grow forever? Do I need it alone? When it changes, must every old copy update too?',
          'If you answer “yes” to any of those questions, referencing usually saves you painful migrations later.',
        ],
      },
      {
        heading: 'Historical snapshots and integer cents',
        body: [
          'Suppose a customer buys a mechanical keyboard (`MECH-KB-87`) for $89.00 in January. In June, your store raises the price to $99.00. If the January order only stored a reference to `productId`, generating a tax receipt in June would suddenly claim the customer paid $99.00—corrupting your accounting history.',
          'That is why historical records **snapshot** the exact facts from the moment of purchase: `sku`, `title`, `qty`, and `unitCents`. Duplicating those few bytes is not a mistake—it is an immutable audit trail. You still store `productId` or `sku` as a reference if you want to link back to the live catalog page.',
          'Notice the field name `unitCents`, not `price`. Computers represent decimals in binary floating point, where `0.1 + 0.2` evaluates to `0.30000000000000004`. Storing money as **integer cents** (`8900` instead of `89.00`) keeps every addition and multiplication exact. You only divide by `100` when formatting a string for human eyes in the UI.',
        ],
        code: {
          label: 'Catalog document vs. immutable order snapshot',
          language: 'js',
          source: `// products collection (live, mutable source of truth)
const product = {
  _id: 'prod_kb87',
  sku: 'MECH-KB-87',
  title: 'Tactile 87-Key Keyboard',
  unitCents: 8900, // $89.00 stored as exact integer cents
  available: 12,
  updatedAt: new Date('2026-06-01T10:00:00Z'),
}

// orders collection (immutable snapshot at purchase time)
const order = {
  _id: 'ord_1042',
  customerId: 'user_77', // referenced: user profile changes over time
  status: 'paid',
  lines: [
    {
      sku: 'MECH-KB-87', // copied so receipt stays accurate forever
      title: 'Tactile 87-Key Keyboard',
      qty: 2,
      unitCents: 8900, // even if catalog changes to 9900 later
    },
  ],
  totalCents: 17800,
  createdAt: new Date('2026-01-15T14:22:00Z'),
}

// Format cents only at display boundaries
const formatUsd = (cents) => \`$\${(cents / 100).toFixed(2)}\`
console.log(formatUsd(order.totalCents))`,
          explanation:
            'The `orders` document mixes both strategies deliberately: `customerId` is a reference because users update addresses and emails, while `lines` is an embedded array of snapshots so receipts stay frozen in time.',
          output: `$178.00`,
        },
      },
      {
        heading: 'Preventing oversells with single-document atomic writes',
        body: [
          'Imagine only **one** lamp (`DESK-LAMP-01`) remains in stock. Alice and Bob both hit “Buy Now” at the exact same millisecond. If your route runs `findOne` first, sees `available: 1`, and then runs `updateOne` to subtract `1`, both requests pass the `if` check before either write finishes. You just sold two lamps you do not own.',
          'This bug is called a **read-then-write race condition** (or check-then-act bug). Between your read and your write, another request can slip in and change the world. Adding more `if` statements in JavaScript never fixes it because Node.js servers handle concurrent requests and multiple server processes run in parallel.',
          'MongoDB guarantees that every write to a **single document** is completely atomic—no other request can interrupt it halfway. By moving the guard condition right into the `updateOne` filter (`{ sku, available: { $gte: qty } }`) and decrementing with `$inc`, MongoDB checks and updates in one indivisible step. Only one shopper gets `matchedCount: 1`; the second sees `matchedCount: 0`.',
        ],
        code: {
          label: 'Atomic conditional stock reservation (Node.js MongoDB driver)',
          language: 'js',
          source: `async function reserveStock(db, sku, qty) {
  const result = await db.collection('products').updateOne(
    {
      sku,
      available: { $gte: qty }, // guard evaluated atomically with the write
    },
    {
      $inc: { available: -qty },
      $set: { updatedAt: new Date() },
    }
  )

  return result.matchedCount === 1
}

// Two concurrent calls when only 1 lamp is left:
const [aliceWon, bobWon] = await Promise.all([
  reserveStock(db, 'DESK-LAMP-01', 1),
  reserveStock(db, 'DESK-LAMP-01', 1),
])

console.log({ aliceWon, bobWon })`,
          explanation:
            'Because the filter check and the `$inc` decrement happen inside a single document write lock in MongoDB, one promise receives `true` (`matchedCount: 1`, stock drops from `1` to `0`) and the other receives `false` (`matchedCount: 0`, stock stays `0`).',
          output: `{ aliceWon: true, bobWon: false }`,
        },
      },
      {
        heading: 'When you need multi-document transactions',
        body: [
          'Single-document atomic writes solve stock reservation, wallet debits, and counter bumps—all without extra ceremony. What if your checkout must decrement `products.available` **and** insert a brand-new `orders` document, and the process crashes between those two calls?',
          'That is what **multi-document ACID transactions** are for. Starting a `ClientSession` and running `session.withTransaction(...)` groups multiple reads and writes across collections so they either **all commit together** or **all roll back** if any step throws an error.',
          'Transactions carry a small cost: they require a MongoDB replica set (MongoDB Atlas gives you one by default, and local Docker setups can enable `--replSet`) and hold locks slightly longer under heavy contention. Good modeling keeps transactions rare and short—never call external APIs like Stripe or send emails inside a transaction callback.',
        ],
        code: {
          label: 'Coordinating stock reservation and order creation in a transaction',
          language: 'js',
          source: `async function createOrderInTx(client, db, { sku, qty, customerId }) {
  const session = client.startSession()
  try {
    let createdOrder
    await session.withTransaction(async () => {
      const product = await db.collection('products').findOneAndUpdate(
        { sku, available: { $gte: qty } },
        { $inc: { available: -qty } },
        { returnDocument: 'after', session }
      )
      if (!product) {
        throw new Error('OUT_OF_STOCK_OR_MISSING')
      }

      createdOrder = {
        customerId,
        status: 'paid',
        lines: [{ sku: product.sku, title: product.title, qty, unitCents: product.unitCents }],
        totalCents: product.unitCents * qty,
        createdAt: new Date(),
      }
      await db.collection('orders').insertOne(createdOrder, { session })
    })
    return createdOrder
  } finally {
    await session.endSession()
  }
}`,
          explanation:
            'Every database call inside the callback must receive `{ session }`, or it runs outside the transaction. If `insertOne` fails after stock was decremented, MongoDB automatically rolls `available` back to its previous count.',
        },
        points: [
          'Always prefer single-document atomic writes first; reach for transactions only when two separate documents must stay strictly in sync.',
          'Never leave `session` open—always call `await session.endSession()` in a `finally` block.',
          'Keep transaction callbacks fast and retry-safe: do network calls (payments, email, webhooks) outside the transaction.',
        ],
      },
    ],
    workedExample: {
      title: 'Modeling & reserving a multi-item desk bundle',
      scenario:
        'Your hardware store sells a desk lamp (`DESK-LAMP-01`, 4900 cents) and a USB hub (`USB-HUB-04`, 3200 cents). Design the `products` and `orders` documents and write a single-item reservation helper that never oversells or trusts a client-supplied price.',
      steps: [
        {
          label: 'List access patterns',
          detail:
            'We need fast SKU lookups on the product page, atomic stock decrements at checkout, and complete historical receipts per customer without joining back to mutable catalog prices.',
        },
        {
          label: 'Split mutable catalog from immutable receipts',
          detail:
            'Keep `products` in its own collection with live `unitCents` and `available`. Embed bounded `lines` snapshots inside each `orders` document, storing only `customerId` as a reference.',
          code: `const orderLine = {
  sku: product.sku,
  title: product.title,
  qty,
  unitCents: product.unitCents, // copied from DB, never from req.body
}`,
          language: 'js',
        },
        {
          label: 'Move the stock guard into the write filter',
          detail:
            'Use `findOneAndUpdate` with `{ sku, available: { $gte: qty } }` and `{ $inc: { available: -qty } }` so reservation and price lookup happen atomically in one trip.',
          code: `const reserved = await db.collection('products').findOneAndUpdate(
  { sku, available: { $gte: qty } },
  { $inc: { available: -qty }, $set: { updatedAt: new Date() } },
  { returnDocument: 'after' }
)`,
          language: 'js',
        },
        {
          label: 'Compute totalCents on the server',
          detail:
            'Multiply integer `reserved.unitCents * qty` to avoid floating-point rounding bugs and client price tampering.',
        },
      ],
      solution: {
        label: 'reserveAndBuildOrder.js',
        language: 'js',
        source: `export async function reserveAndBuildOrder(db, { sku, qty, customerId }) {
  if (!Number.isInteger(qty) || qty < 1) {
    throw new Error('Quantity must be a positive integer')
  }

  const reserved = await db.collection('products').findOneAndUpdate(
    { sku, available: { $gte: qty } },
    { $inc: { available: -qty }, $set: { updatedAt: new Date() } },
    { returnDocument: 'after' }
  )

  if (!reserved) {
    return { ok: false, reason: 'unavailable' }
  }

  const order = {
    customerId,
    status: 'paid',
    lines: [
      {
        sku: reserved.sku,
        title: reserved.title,
        qty,
        unitCents: reserved.unitCents,
      },
    ],
    totalCents: reserved.unitCents * qty,
    createdAt: new Date(),
  }

  const { insertedId } = await db.collection('orders').insertOne(order)
  return { ok: true, order: { _id: insertedId, ...order } }
}`,
      },
      result:
        'Concurrent buyers racing for the last item can never push `available` below zero. Every stored receipt preserves the exact integer `unitCents` charged at checkout even after future catalog price updates.',
    },
    mistakes: [
      {
        title: 'Embedding unbounded arrays like reviews or activity logs',
        why: 'Every new comment grows the parent document. Eventually you hit slow rewrites, bloated RAM usage, and MongoDB’s hard 16 MB document limit.',
        wrong: `// Bad: grows forever inside one product document
await products.updateOne(
  { sku: 'DESK-LAMP-01' },
  { $push: { reviews: { userId, rating: 5, text } } }
)`,
        right: `// Good: store unbounded reviews in their own collection
await reviews.insertOne({
  productId: product._id,
  userId,
  rating: 5,
  text,
  createdAt: new Date(),
})`,
        language: 'js',
        fix: 'Keep embedded arrays strictly bounded (like order lines or 2–3 shipping addresses). Move unbounded sequences to a separate collection with a parent ID reference.',
      },
      {
        title: 'Storing prices as floating-point dollars',
        why: 'Binary floats introduce tiny rounding drift (`0.1 + 0.2 === 0.30000000000000004`), causing penny discrepancies on invoices, refunds, and revenue totals.',
        wrong: `const line = { sku: 'USB-HUB-04', qty: 3, price: 19.99 }
const total = line.price * line.qty // 59.970000000000006 in some ops`,
        right: `const line = { sku: 'USB-HUB-04', qty: 3, unitCents: 1999 }
const totalCents = line.unitCents * line.qty // exact integer 5997`,
        language: 'js',
        fix: 'Persist money as integer minor units (`unitCents`, `totalCents`) and format to `$59.97` only when rendering for humans.',
      },
      {
        title: 'Using read-then-write for stock checks',
        why: 'Between `findOne` and `updateOne`, a competing request can claim the same inventory, driving `available` negative and overselling.',
        wrong: `const item = await products.findOne({ sku })
if (item.available >= qty) {
  await products.updateOne({ sku }, { $inc: { available: -qty } })
}`,
        right: `const res = await products.updateOne(
  { sku, available: { $gte: qty } },
  { $inc: { available: -qty } }
)
if (res.matchedCount === 0) return res.status(409).json({ error: 'Insufficient stock' })`,
        language: 'js',
        fix: 'Fold the precondition directly into the `updateOne` or `findOneAndUpdate` filter so MongoDB checks and decrements atomically.',
      },
    ],
    recap: [
      'Start data modeling from your app’s concrete read/write access patterns, not abstract table rules.',
      'Embed small, bounded data that is read together; reference unbounded or frequently updated entities.',
      'Snapshot `sku`, `title`, and integer `unitCents` inside historical orders so past receipts never mutate or suffer float drift.',
      'Eliminate overselling races by putting `{ available: { $gte: qty } }` inside the `updateOne` filter alongside `$inc`.',
      'Use multi-document transactions (`session.withTransaction`) sparingly when multiple documents must commit or roll back together.',
    ],
    tasks: [
      {
        title: 'Design collections for an online bookstore',
        prompt:
          'Draft sample MongoDB documents for `books`, `orders`, and `reviews` so popular books with 10,000+ reviews stay fast and historical receipts never change when a book price rises.',
        steps: [
          'Define a `books` document with `isbn`, `title`, integer `unitCents`, and `available` stock count.',
          'Define an `orders` document referencing `customerId` while embedding `lines` snapshots with `isbn`, `title`, `qty`, and `unitCents`.',
          'Place `reviews` in a separate collection with `bookId` and `createdAt` so the `books` document never grows unbounded.',
          'Verify total order price uses exact integer math (`totalCents`) and include a formatter helper for display.',
        ],
        expected:
          'Three clean JSON/JS document shapes where `books` remains fixed-size, `reviews` scales independently, and `orders` preserves immutable pricing in cents.',
        reference: {
          label: 'Bookstore document shapes',
          language: 'js',
          source: `const book = {
  _id: 'book_clean_arch',
  isbn: '978-0134494166',
  title: 'Clean Architecture',
  unitCents: 3500,
  available: 24,
}

const order = {
  _id: 'ord_9001',
  customerId: 'user_42',
  lines: [
    { isbn: '978-0134494166', title: 'Clean Architecture', qty: 1, unitCents: 3500 },
  ],
  totalCents: 3500,
  status: 'paid',
  createdAt: new Date(),
}

const review = {
  _id: 'rev_88412',
  bookId: 'book_clean_arch',
  customerId: 'user_42',
  rating: 5,
  comment: 'Clear mental models for backend boundaries.',
  createdAt: new Date(),
}`,
          note: 'Notice that even if `book.unitCents` rises to `4200` next month, `order.lines[0].unitCents` still reads `3500`.',
        },
      },
      {
        title: 'Write an atomic restock and reserve module',
        prompt:
          'Create two small functions using the MongoDB driver: `restockProduct(db, sku, qty)` and `reserveProduct(db, sku, qty)`.',
        steps: [
          'Validate that `qty` is a positive integer before querying MongoDB.',
          'In `restockProduct`, atomically increment `available` by `qty` and update `updatedAt`.',
          'In `reserveProduct`, match `{ sku, available: { $gte: qty } }` and atomically decrement `available` by `-qty`.',
          'Return a boolean or updated document indicating whether the reservation succeeded.',
        ],
        expected:
          'Both helpers execute single-document atomic writes with no prior `findOne` check, preventing negative stock under concurrency.',
        reference: {
          label: 'inventoryOps.js',
          language: 'js',
          source: `export async function restockProduct(db, sku, qty) {
  if (!Number.isInteger(qty) || qty < 1) throw new Error('qty must be >= 1')
  const res = await db.collection('products').updateOne(
    { sku },
    { $inc: { available: qty }, $set: { updatedAt: new Date() } }
  )
  return res.matchedCount === 1
}

export async function reserveProduct(db, sku, qty) {
  if (!Number.isInteger(qty) || qty < 1) throw new Error('qty must be >= 1')
  const updated = await db.collection('products').findOneAndUpdate(
    { sku, available: { $gte: qty } },
    { $inc: { available: -qty }, $set: { updatedAt: new Date() } },
    { returnDocument: 'after' }
  )
  return updated // null if missing or insufficient stock
}`,
          note: 'In MongoDB Node driver v6, `findOneAndUpdate` returns the document directly (or `null` when unmatched).',
        },
      },
    ],
    questions: [
      {
        question: 'A product on your storefront can accumulate 50,000 customer reviews over its lifetime. How should you model reviews in MongoDB?',
        options: [
          'Embed all reviews inside a `reviews` array on the product document for fastest reads.',
          'Store reviews in a separate `reviews` collection referencing `productId`.',
          'Store reviews as comma-separated text in a single `reviewText` field.',
          'Duplicate the entire product document for each new review.',
        ],
        correct: 1,
        explanation:
          'Reviews grow without bound. Embedding them bloats the product document and risks hitting MongoDB’s 16 MB limit, so storing them in their own collection with a `productId` reference is the right choice.',
      },
      {
        question: 'Why should an order line item store `unitCents: 8900` instead of referencing the live product’s `price: 89.00`?',
        options: [
          'MongoDB cannot store decimal numbers inside documents.',
          'Copying integer cents keeps historical receipts unchanged when catalog prices update and avoids floating-point rounding drift.',
          'Embedded integers are automatically encrypted at rest by MongoDB.',
          'String formatting is faster when fields end with the word `Cents`.',
        ],
        correct: 1,
        explanation:
          'Snapshotting `unitCents` protects historical receipts from future catalog price changes, and integer cents eliminate binary floating-point rounding errors.',
      },
      {
        question: 'You run `products.updateOne({ sku, available: { $gte: 3 } }, { $inc: { available: -3 } })` and get `{ matchedCount: 0, modifiedCount: 0 }`. What does that tell you?',
        options: [
          'MongoDB crashed before executing the write.',
          'Either no product has that `sku`, or its current `available` count is less than 3—and nothing was changed.',
          'Stock was decremented to 0 and clamped automatically.',
          'You must call `save()` to commit the update.',
        ],
        correct: 1,
        explanation:
          'When no document matches both `sku` and `available >= 3`, MongoDB modifies zero documents and leaves inventory completely untouched—preventing overselling.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Inspect how conditional single-document writes (`{ available: { $gte: qty } }` + `$inc`) execute atomically inside the storage layer without a separate read lock.',
    nextPreview:
      'Now that your documents are modeled cleanly, Day 62 shows how to keep queries blazing fast as collections grow into millions of rows using B-tree indexes, the ESR rule, `explain()`, and cursor pagination.',
  },
  {
    day: 62,
    title: 'Indexes, Query Plans & Cursor Pagination',
    kind: 'Concept',
    topics: [
      'Collection scans vs B-tree indexes',
      'Compound indexes & ESR rule',
      'Reading explain(executionStats)',
      'Index write & storage trade-offs',
      'Keyset cursor pagination',
    ],
    minutes: 30,
    overview:
      'Without an index, MongoDB answers every query by opening every single document in a collection—just like flipping through a 900-page textbook from page 1 to find one term. In this lesson, you will learn how B-tree indexes jump straight to matching keys, how the ESR rule guides compound index order, how to read `explain("executionStats")`, and why cursor pagination outperforms `skip()` on live feeds.',
    objectives: [
      'Explain the difference between a `COLLSCAN` and an `IXSCAN` using the book-index analogy.',
      'Order compound index fields using the Equality → Sort → Range (ESR) rule plus a unique tie-breaker.',
      'Diagnose slow queries by comparing `totalDocsExamined`, `totalKeysExamined`, and `nReturned` in `explain("executionStats")`.',
      'Replace offset/`skip` pagination with keyset cursor pagination using `limit + 1` lookahead.',
    ],
    prerequisites:
      'Completed Day 61 data modeling and familiar with MongoDB `find()`, `sort()`, and `limit()`.',
    sections: [
      {
        heading: 'Collection scans vs. B-tree indexes',
        body: [
          'Think about finding every mention of “pagination” inside a 900-page reference book. Without an index, you start on page 1 and read every page until page 900. MongoDB does the exact same thing during a **`COLLSCAN`** (collection scan): it reads every document from disk/memory to check if it matches your filter.',
          'An **index** works like the alphabetical index at the back of the book. MongoDB stores selected field values in a sorted **B-tree** structure alongside tiny pointers to the matching documents. When your query filters on an indexed field, MongoDB performs an **`IXSCAN`** (index scan), jumping straight to the matching range in a handful of hops—typically `O(log n)` instead of `O(n)`.',
          'Indexes are not free, though. Every index consumes RAM and disk space, and every time you insert, update, or delete a document, MongoDB must update every affected B-tree too. Great backend engineers index the queries their app actually runs—never every field “just in case.”',
        ],
        table: {
          columns: ['Index Type', 'Example Definition', 'Best Used For'],
          rows: [
            ['Single-field', '`{ customerId: 1 }`', 'Filtering or sorting by one field'],
            ['Unique', '`{ sku: 1 }, { unique: true }`', 'Fast lookup plus hard uniqueness guarantee'],
            ['Compound', '`{ status: 1, createdAt: -1, _id: -1 }`', 'Queries combining filter, sort, and range'],
            ['Default `_id`', '`{ _id: 1 }` (created automatically)', 'Direct primary-key lookups'],
          ],
        },
      },
      {
        heading: 'Compound indexes, the ESR rule & tie-breakers',
        body: [
          'When a query filters on one field, sorts on another, and applies a range (`$gte`, `$lt`) on a third, field order inside a compound index matters enormously. Imagine a printed phone book sorted by `(lastName, firstName)`: looking up “all Patels sorted by first name” is instant, while finding “everyone named Maya” requires scanning the whole book.',
          'MongoDB’s **ESR rule** gives you the winning order almost every time: **Equality → Sort → Range**. Put exact-match filters first (`status: "paid"`), sort fields next (`createdAt: -1, _id: -1`), and inequality ranges last (`totalCents: { $gte: 5000 }`). Placing Range before Sort forces MongoDB to gather matching records and sort them manually in RAM.',
          'Always append a unique **tie-breaker** like `_id: -1` after timestamp sorts. Two orders created within the same millisecond share an identical `createdAt`. Without `_id`, MongoDB can return tied items in arbitrary order across consecutive pages, causing duplicates or vanished rows.',
        ],
        code: {
          label: 'Designing an ESR compound index for the orders feed',
          language: 'js',
          source: `// Query our API runs constantly:
// Find paid orders worth >= $50, newest first
const filter = { status: 'paid', totalCents: { $gte: 5000 } }
const sort = { createdAt: -1, _id: -1 }

// E = status (equality match)
// S = createdAt, _id (sort order + unique tie-breaker)
// R = totalCents (range: $gte)
await db.collection('orders').createIndex(
  { status: 1, createdAt: -1, _id: -1, totalCents: 1 },
  { name: 'orders_status_created_id_total' }
)

// Also enforce unique SKUs on products
await db.collection('products').createIndex(
  { sku: 1 },
  { unique: true, name: 'products_sku_unique' }
)`,
          explanation:
            'Because `status` narrows the B-tree to paid orders, MongoDB walks the keys already sorted by `createdAt: -1, _id: -1` and skips any entries whose `totalCents` falls below `5000`—zero in-memory sort needed.',
        },
      },
      {
        heading: 'Reading explain("executionStats") like a pro',
        body: [
          'Never guess whether an index worked—measure it. Calling `.explain("executionStats")` runs your query through MongoDB’s planner and prints the exact winning plan plus real numbers showing how hard the database worked.',
          'Watch three metrics first: **`nReturned`** (documents sent back to your app), **`totalKeysExamined`** (index entries read), and **`totalDocsExamined`** (full documents pulled from storage). Ideally, `totalDocsExamined` is close to `nReturned`. If you return 20 orders after examining 180,000 documents, you are missing or mis-ordering an index.',
          'Also check `winningPlan.stage` and nested input stages. Seeing `COLLSCAN` means MongoDB scanned the entire collection. Seeing an extra `SORT` stage above `IXSCAN` means the sort could not be satisfied by index order—a sign to double-check your ESR field sequence.',
        ],
        code: {
          label: 'Inspecting query plans before and after adding the index',
          language: 'js',
          source: `const plan = await db
  .collection('orders')
  .find({ status: 'paid' })
  .sort({ createdAt: -1, _id: -1 })
  .limit(20)
  .explain('executionStats')

console.log({
  stage: plan.queryPlanner.winningPlan.stage,
  nReturned: plan.executionStats.nReturned,
  totalKeysExamined: plan.executionStats.totalKeysExamined,
  totalDocsExamined: plan.executionStats.totalDocsExamined,
  executionTimeMillis: plan.executionStats.executionTimeMillis,
})`,
          explanation:
            'On a 100,000-order collection, a `COLLSCAN` examines all 100,000 documents and sorts them in memory just to return 20. With `{ status: 1, createdAt: -1, _id: -1 }`, MongoDB examines just 20 keys and 20 documents.',
          output: `// BEFORE index:
{ stage: 'SORT', nReturned: 20, totalKeysExamined: 0, totalDocsExamined: 100000, executionTimeMillis: 94 }

// AFTER index:
{ stage: 'LIMIT', nReturned: 20, totalKeysExamined: 20, totalDocsExamined: 20, executionTimeMillis: 1 }`,
        },
        points: [
          'Healthy ratio: `totalDocsExamined / nReturned` close to `1.0`.',
          'Watch out for “index bloat”: run `db.collection.getIndexes()` periodically and drop unused indexes so writes stay snappy.',
        ],
      },
      {
        heading: 'Why skip() breaks live feeds & how cursor pagination fixes it',
        body: [
          'Offset pagination (`skip((page - 1) * limit).limit(limit)`) looks friendly until real traffic arrives. First, it gets slower on deep pages: `skip(50000)` still walks past 50,000 entries and throws them in the trash. Second, **new writes shift page boundaries**.',
          'Suppose a user reads page 1 (orders 100 down to 81). One second later, order 101 arrives. When the user clicks “Next page,” `skip(20)` starts at order 81 again—showing order 81 a **second time**! If an order was deleted instead, an order gets **silently skipped**.',
          '**Keyset (cursor) pagination** remembers the last item the user actually saw—its `(createdAt, _id)` pair—and asks MongoDB for items strictly older than that bookmark. Fetch **`limit + 1`** rows (the lookahead trick): if you receive 21 rows for a page size of 20, you know `hasMore` is `true`, trim the 21st row, and hand back the 20th row’s cursor.',
        ],
        code: {
          label: 'Keyset cursor pagination with limit + 1 lookahead',
          language: 'js',
          source: `import { ObjectId } from 'mongodb'

export async function listOrdersPage(db, { status = 'paid', limit = 20, cursor = null }) {
  const filter = { status }

  if (cursor) {
    // Ask strictly for rows OLDER than the last seen (createdAt, _id) pair
    const cursorDate = new Date(cursor.createdAt)
    const cursorId = new ObjectId(cursor.id)
    filter.$or = [
      { createdAt: { $lt: cursorDate } },
      { createdAt: cursorDate, _id: { $lt: cursorId } },
    ]
  }

  // Request one extra document to know if another page exists
  const rows = await db
    .collection('orders')
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(limit + 1)
    .toArray()

  const hasMore = rows.length > limit
  const items = hasMore ? rows.slice(0, limit) : rows
  const last = items[items.length - 1]
  const nextCursor = hasMore
    ? { createdAt: last.createdAt.toISOString(), id: String(last._id) }
    : null

  return { items, nextCursor, hasMore }
}`,
          explanation:
            'No matter how many new orders arrive at the top of the feed, the user’s bookmark `(createdAt, _id)` stays rock-solid. And the `limit + 1` lookahead avoids a separate slow `countDocuments()` call just to decide whether to enable the “Next” button.',
        },
      },
    ],
    workedExample: {
      title: 'Optimizing a slow live orders dashboard',
      scenario:
        'An admin dashboard requests `GET /orders?status=pending&minCents=2500&limit=25` newest-first. Previously it used `skip()`, took 180 ms on 200,000 orders, and showed duplicate rows whenever new orders rolled in.',
      steps: [
        {
          label: 'Classify each query clause with ESR',
          detail:
            '`status` is Equality (`E`), `(createdAt: -1, _id: -1)` is Sort (`S`) with a unique tie-breaker, and `totalCents: { $gte: 2500 }` is Range (`R`).',
        },
        {
          label: 'Create the matching compound index',
          detail:
            'Place equality first, sort fields next matching exact direction, and range last so MongoDB avoids an in-memory `SORT`.',
          code: `await db.collection('orders').createIndex({
  status: 1,
  createdAt: -1,
  _id: -1,
  totalCents: 1,
})`,
          language: 'js',
        },
        {
          label: 'Verify with explain("executionStats")',
          detail:
            'Confirm there is no `COLLSCAN` and no blocking `SORT` stage, and check that `totalDocsExamined` drops from ~200,000 to close to 26 (`limit + 1`).',
        },
        {
          label: 'Encode the cursor into an opaque Base64URL token',
          detail:
            'Encode `{ createdAt, id }` into a URL-safe string so clients pass `?cursor=eyJ...` without crafting raw MongoDB queries.',
        },
      ],
      solution: {
        label: 'cursorHelpers.js',
        language: 'js',
        source: `export function encodeCursor(doc) {
  const payload = JSON.stringify({
    t: doc.createdAt.toISOString(),
    id: String(doc._id),
  })
  return Buffer.from(payload, 'utf8').toString('base64url')
}

export function decodeCursor(token) {
  if (!token) return null
  const parsed = JSON.parse(Buffer.from(token, 'base64url').toString('utf8'))
  if (typeof parsed.t !== 'string' || typeof parsed.id !== 'string') {
    throw new Error('Malformed cursor')
  }
  return { createdAt: parsed.t, id: parsed.id }
}`,
      },
      result:
        'Deep pagination latency stays flat (~1–3 ms) at page 1 or page 5,000, and live incoming orders never trigger duplicate or skipped rows across pages.',
    },
    mistakes: [
      {
        title: 'Putting a Range field before Sort in a compound index',
        why: 'Once MongoDB scans a range on `totalCents`, matching keys are no longer ordered by `createdAt`, forcing an expensive in-memory `SORT`.',
        wrong: `// Range before Sort breaks index ordering
orders.createIndex({ status: 1, totalCents: 1, createdAt: -1 })`,
        right: `// Follow ESR: Equality -> Sort -> Range
orders.createIndex({ status: 1, createdAt: -1, _id: -1, totalCents: 1 })`,
        language: 'js',
        fix: 'Reorder compound index keys to match Equality → Sort → Range, and verify with `explain("executionStats")` that no `SORT` stage appears.',
      },
      {
        title: 'Sorting by createdAt alone without a unique tie-breaker',
        why: 'Batch inserts or busy traffic produce identical timestamps. Without `_id: -1`, cursor comparisons can skip or repeat tied orders.',
        wrong: `.sort({ createdAt: -1 })
// filter: { createdAt: { $lt: lastDate } }`,
        right: `.sort({ createdAt: -1, _id: -1 })
// filter: { $or: [{ createdAt: { $lt: lastDate } }, { createdAt: lastDate, _id: { $lt: lastId } }] }`,
        language: 'js',
        fix: 'Always pair timestamps with a unique field like `_id` in both your index, your `.sort()`, and your cursor comparison.',
      },
      {
        title: 'Indexing every column “for safety”',
        why: 'Each index adds disk storage, consumes RAM working-set cache, and forces extra B-tree writes on every insert, update, and delete.',
        wrong: `// 12 separate single-field indexes added without checking queries`,
        right: `// 2–4 targeted indexes covering real hot endpoints, verified by explain()`,
        language: 'js',
        fix: 'Create indexes intentionally for verified query shapes and prune unused ones after checking stats.',
      },
    ],
    recap: [
      'A `COLLSCAN` reads every document; a B-tree `IXSCAN` jumps straight to matching entries in logarithmic time.',
      'Follow the **ESR rule** for compound indexes: **Equality → Sort → Range**, plus a unique tie-breaker like `_id: -1`.',
      'Always verify indexes with `.explain("executionStats")` and compare `totalDocsExamined` against `nReturned`.',
      'Every index speeds reads while adding storage overhead and slowing writes, so index selectively.',
      'Replace `skip()` with keyset cursor pagination and `limit + 1` lookahead so live feeds never duplicate, skip, or slow down on deep pages.',
    ],
    tasks: [
      {
        title: 'Design ESR indexes for three shop queries',
        prompt:
          'Write the exact `createIndex` specification for each query below and explain the letter (`E`, `S`, or `R`) assigned to each field.',
        steps: [
          'Query A: active products in a `category`, sorted by `unitCents` ascending.',
          'Query B: orders for a `customerId`, sorted newest-first, where `totalCents >= 10000`.',
          'Query C: unique product lookup by `sku` preventing duplicate catalog codes.',
          'Include `_id` tie-breakers where non-unique sort keys could collide.',
        ],
        expected:
          'Three well-ordered indexes obeying ESR, including `{ unique: true }` on `sku`.',
        reference: {
          label: 'ESR index definitions',
          language: 'js',
          source: `// Query A: E(active, category) -> S(unitCents, _id)
await db.collection('products').createIndex({ active: 1, category: 1, unitCents: 1, _id: 1 })

// Query B: E(customerId) -> S(createdAt, _id) -> R(totalCents)
await db.collection('orders').createIndex({ customerId: 1, createdAt: -1, _id: -1, totalCents: 1 })

// Query C: unique exact lookup
await db.collection('products').createIndex({ sku: 1 }, { unique: true })`,
          note: 'Notice that `active` and `category` are both Equality fields, so either can lead before the sort keys.',
        },
      },
      {
        title: 'Upgrade a skip endpoint to cursor pagination',
        prompt:
          'Write an Express-friendly pagination function `fetchPage(collection, { limit, cursorToken })` using `limit + 1` lookahead and Base64URL cursor encoding.',
        steps: [
          'Clamp `limit` to a safe range (e.g., default `20`, max `100`).',
          'Decode `cursorToken` safely and construct the `(createdAt, _id)` `$or` filter when present.',
          'Query `limit + 1` docs sorted by `{ createdAt: -1, _id: -1 }`.',
          'Compute `hasMore`, slice to `limit`, and return `{ items, nextCursor, hasMore }`.',
        ],
        expected:
          'Stable cursor pages that detect whether another page exists without issuing a separate count query.',
        reference: {
          label: 'fetchPage.js',
          language: 'js',
          source: `import { ObjectId } from 'mongodb'

export async function fetchPage(orders, { limit = 20, cursorToken = null } = {}) {
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100)
  const filter = {}

  if (cursorToken) {
    const { t, id } = JSON.parse(Buffer.from(cursorToken, 'base64url').toString('utf8'))
    const dt = new Date(t)
    const oid = new ObjectId(id)
    filter.$or = [{ createdAt: { $lt: dt } }, { createdAt: dt, _id: { $lt: oid } }]
  }

  const docs = await orders
    .find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .limit(safeLimit + 1)
    .toArray()

  const hasMore = docs.length > safeLimit
  const items = hasMore ? docs.slice(0, safeLimit) : docs
  const tail = items[items.length - 1]
  const nextCursor = hasMore
    ? Buffer.from(JSON.stringify({ t: tail.createdAt.toISOString(), id: String(tail._id) })).toString('base64url')
    : null

  return { items, nextCursor, hasMore }
}`,
          note: 'In production, wrap `JSON.parse` and `new ObjectId(id)` in a `try/catch` to return HTTP `400`/`422` on malformed client cursors.',
        },
      },
    ],
    questions: [
      {
        question: 'Following the ESR rule, what is the best compound index for `.find({ status: "paid", totalCents: { $gte: 5000 } }).sort({ createdAt: -1, _id: -1 })`?',
        options: [
          '`{ totalCents: 1, createdAt: -1, status: 1 }`',
          '`{ createdAt: -1, totalCents: 1, status: 1 }`',
          '`{ status: 1, createdAt: -1, _id: -1, totalCents: 1 }`',
          '`{ status: 1, totalCents: 1, createdAt: -1, _id: -1 }`',
        ],
        correct: 2,
        explanation:
          'ESR places Equality (`status`) first, Sort (`createdAt: -1, _id: -1`) next in matching order, and Range (`totalCents`) last so MongoDB avoids an in-memory sort.',
      },
      {
        question: 'In `explain("executionStats")`, your query returns `nReturned: 20` and `totalDocsExamined: 50000`. What does that indicate?',
        options: [
          'The index is working perfectly because it returned 20 items.',
          'MongoDB had to inspect 50,000 full documents to find 20 matches—an index is missing or poorly ordered.',
          'Your database contains exactly 50,020 total documents.',
          'You should increase `limit()` to 50,000 to fix the ratio.',
        ],
        correct: 1,
        explanation:
          'A healthy indexed query examines roughly as many documents as it returns. Examining 50,000 docs to return 20 signals wasted I/O and CPU.',
      },
      {
        question: 'Why can `skip(20).limit(20)` show the same order twice on a live feed?',
        options: [
          'MongoDB caches random results across pages.',
          'When a new order is inserted at the top between page 1 and page 2, every older row shifts down one slot.',
          '`skip()` ignores `.sort()` on collections larger than 100 items.',
          'JSON responses cannot hold more than 20 items safely.',
        ],
        correct: 1,
        explanation:
          'Offset pagination counts positions from the start of the list. A new row inserted before your offset shifts the last item of page 1 into position 21—the first item of page 2.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Compare `COLLSCAN` vs `IXSCAN` stages and watch how the `limit + 1` cursor query touches only one page of B-tree entries.',
    nextPreview:
      'With data modeling and indexing under your belt, Day 63 introduces Mongoose—adding schemas, validators, virtuals, timestamps, and duplicate-key handling right on top of MongoDB.',
  },
  {
    day: 63,
    title: 'Mongoose Schemas, Models & Validation',
    kind: 'Concept',
    topics: [
      'Mongoose vs native MongoDB driver',
      'Schema types, validators & strict mode',
      'validateSync() & error inspection',
      'Virtual getters with function()',
      'Unique index error 11000',
    ],
    minutes: 30,
    overview:
      'MongoDB happily saves `{ sku: 42, unitCents: "free", mystery: true }` without complaining. Sometimes that flexibility helps, but in a production backend you usually want a firm contract. Mongoose wraps the native MongoDB driver with schemas, sanitizers, validators, timestamps, virtual properties, and model helpers. In this lesson, you will learn how to build rock-solid Mongoose models and catch both validation failures and duplicate-key errors cleanly.',
    objectives: [
      'Explain what Mongoose adds on top of the native MongoDB driver (and when the raw driver is still fine).',
      'Configure schema types, built-in validators, custom `Number.isInteger` checks, `strict: true`, and `timestamps: true`.',
      'Inspect `validateSync()` errors and define virtual getters using regular `function()` syntax.',
      'Distinguish schema validation from MongoDB’s unique index error `11000` and map it to HTTP `409`.',
    ],
    prerequisites:
      'Comfort with MongoDB collections, indexes (Day 62), and basic JavaScript classes and `this` binding.',
    sections: [
      {
        heading: 'What Mongoose adds on top of the MongoDB driver',
        body: [
          'Think of the native `mongodb` driver as buying loose lumber and nails: maximum control, zero guardrails. Think of **Mongoose** as building with a stamped architectural blueprint: before anything reaches the database, Mongoose checks field types, trims strings, applies defaults, strips stray keys, and manages timestamps.',
          'Under the hood, Mongoose still uses the official MongoDB driver to talk over the wire. A **`Schema`** defines the blueprint of a document, and a **`Model`** (`mongoose.model("Product", productSchema)`) compiles that blueprint into a class bound to a collection (`products`) with helpers like `.create()`, `.find()`, and `.findOneAndUpdate()`.',
          'You do not *have* to use Mongoose on every project—on Day 68 we will use the native driver alongside Zod for a lean Express 5 API. Knowing both lets you pick the right tool and read any Node.js codebase effortlessly.',
        ],
        table: {
          columns: ['Capability', 'Native `mongodb` Driver', 'Mongoose ODM'],
          rows: [
            ['Schema enforcement', 'None (pair with Zod / JSON Schema)', 'Built into `Schema` definitions'],
            ['Casting & sanitizing', 'Manual in your route handler', 'Automatic `trim`, `uppercase`, defaults'],
            ['Timestamps', 'Set `createdAt`/`updatedAt` yourself', 'Automatic via `{ timestamps: true }`'],
            ['Virtual computed fields', 'Helper function after query', 'Defined via `schema.virtual(...).get(...)`'],
            ['Runtime overhead', 'Minimal, raw objects', 'Slightly heavier (hydrated document instances)'],
          ],
        },
      },
      {
        heading: 'Defining schemas, validators, strict mode & timestamps',
        body: [
          'Every field in a Mongoose schema can combine type, coercion, sanitization, and validation rules. For a SKU, `{ type: String, required: true, trim: true, uppercase: true }` strips accidental spaces and normalizes `"desk-lamp-01"` into `"DESK-LAMP-01"` automatically. For money, `validate: Number.isInteger` stops fractional cents like `1999.5` from sneaking in.',
          'Two schema options are especially valuable in security-conscious backends. First, **`strict: true`** (the default) silently drops any unknown properties not listed in the schema—so if an attacker posts `{ sku: "USB-1", isAdmin: true }`, `isAdmin` never gets saved. Second, **`timestamps: true`** instructs Mongoose to manage `createdAt` and `updatedAt` automatically on every insert and update.',
        ],
        code: {
          label: 'models/Product.js — validated schema with strict mode and timestamps',
          language: 'js',
          source: `import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    sku: {
      type: String,
      required: [true, 'SKU is required'],
      trim: true,
      uppercase: true,
      minlength: 3,
      maxlength: 32,
      unique: true, // builds a MongoDB unique index (NOT a JS validator!)
    },
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 120,
    },
    category: {
      type: String,
      enum: ['lighting', 'keyboards', 'cables', 'audio'],
      required: true,
    },
    unitCents: {
      type: Number,
      required: true,
      min: [1, 'Price must be at least 1 cent'],
      max: [10_000_000, 'Price exceeds catalog cap'],
      validate: {
        validator: Number.isInteger,
        message: '{VALUE} must be an integer number of cents',
      },
    },
    available: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: 'Stock count must be a whole number',
      },
    },
  },
  {
    strict: true, // ignore unexpected fields not declared above
    timestamps: true, // auto-adds createdAt & updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

export const Product = mongoose.model('Product', productSchema)`,
          explanation:
            'Notice how sanitizers (`trim`, `uppercase`) run **before** validators (`minlength`, `validate`). If a user sends `"  desk-lamp-01  "`, Mongoose trims and uppercases it first, then saves `"DESK-LAMP-01"`.',
        },
      },
      {
        heading: 'Testing rules with validateSync() & writing virtual getters',
        body: [
          'You can test Mongoose validation rules in memory **without connecting to MongoDB** using `doc.validateSync()`. If the document passes every rule, it returns `undefined`. If anything fails, it returns a `ValidationError` whose `errors` map holds one entry per broken field (`err.errors.unitCents.message`).',
          'Sometimes you want a derived property—like `displayPrice` returning `"$49.00"`—without duplicating it inside MongoDB. That is a **virtual getter**. Define it with `productSchema.virtual("displayPrice").get(function () { ... })`. Always use a regular **`function()`**, never an arrow function: arrow functions capture the outer lexical `this`, making `this.unitCents` evaluate to `undefined`.',
        ],
        code: {
          label: 'Inspecting validateSync() errors and using a virtual getter',
          language: 'js',
          source: `productSchema.virtual('displayPrice').get(function () {
  // Regular function() so "this" points to the Product document
  return \`$\${(this.unitCents / 100).toFixed(2)}\`
})

const invalid = new Product({
  sku: '  kb-87 ',
  title: 'Mini Keyboard',
  category: 'furniture', // not in enum!
  unitCents: 49.99, // not an integer!
  hackedField: 'ignored', // stripped by strict: true
})

const err = invalid.validateSync()
if (err) {
  const details = Object.fromEntries(
    Object.entries(err.errors).map(([field, info]) => [field, info.message])
  )
  console.log({ sku: invalid.sku, hackedField: invalid.hackedField, details })
}

const valid = new Product({
  sku: 'desk-lamp-01',
  title: 'Architect Desk Lamp',
  category: 'lighting',
  unitCents: 4900,
  available: 8,
})
console.log(valid.displayPrice)`,
          explanation:
            '`validateSync()` lets unit tests verify schema rules in milliseconds. And because `toJSON: { virtuals: true }` is enabled on the schema, Express `res.json(valid)` includes `displayPrice: "$49.00"` automatically.',
          output: `{
  sku: 'KB-87',
  hackedField: undefined,
  details: {
    category: '\`furniture\` is not a valid enum value for path \`category\`.',
    unitCents: '49.99 must be an integer number of cents'
  }
}
$49.00`,
        },
      },
      {
        heading: 'Unique indexes & duplicate-key error 11000',
        body: [
          'Here is the #1 surprise for Mongoose beginners: **`unique: true` is NOT a validator**. Running `validateSync()` on two products with the same SKU passes completely! Instead, `unique: true` tells Mongoose to create a MongoDB **unique index** on that field.',
          'Why? Because two Node.js servers checking “does this SKU already exist?” at the same moment would hit a race condition. Only the database index can enforce global uniqueness atomically across all writers. When a duplicate insert collides with that unique index, MongoDB rejects it with error code **`11000`** (`E11000 duplicate key error`).',
          'In your Express error handler, detect `err?.code === 11000` and translate it into HTTP **`409 Conflict`** with a friendly message naming the duplicate field from `err.keyValue`. Also remember: `findOneAndUpdate` and `updateOne` **skip** schema validators unless you pass `{ runValidators: true }`.',
        ],
        code: {
          label: 'Catching duplicate-key error 11000 and mapping HTTP status codes',
          language: 'js',
          source: `export function mapMongooseError(err) {
  if (err?.name === 'ValidationError') {
    const fields = Object.fromEntries(
      Object.entries(err.errors).map(([key, val]) => [key, val.message])
    )
    return { status: 422, body: { error: 'Validation failed', fields } }
  }

  if (err?.code === 11000) {
    const duplicateKey = Object.keys(err.keyValue || {})[0] || 'field'
    return {
      status: 409,
      body: { error: \`Duplicate value for \${duplicateKey}\`, keyValue: err.keyValue },
    }
  }

  return { status: 500, body: { error: 'Internal server error' } }
}

// Don't forget runValidators: true on updates!
const updated = await Product.findOneAndUpdate(
  { sku: 'DESK-LAMP-01' },
  { $set: { unitCents: 5200 } },
  { new: true, runValidators: true }
)`,
          explanation:
            'Validation errors (`422`) mean the shape or rules of one request were wrong; duplicate-key errors (`409`) mean the database already holds a record with that unique key.',
        },
        points: [
          'Always await `Product.syncIndexes()` or ensure indexes are built in tests before asserting `11000` errors.',
          'Use `.lean()` on read-only endpoints when you want plain fast JS objects instead of full hydrated Mongoose documents (note: `.lean()` skips virtuals).',
        ],
      },
    ],
    workedExample: {
      title: 'Building a Coupon model with validation & error mapping',
      scenario:
        'Create a Mongoose `Coupon` model supporting uppercase promo codes, integer `discountCents` or percent limits, expiration dates, a virtual `isExpired` getter, and clean `422`/`409` handling.',
      steps: [
        {
          label: 'Declare schema fields with sanitizers and validators',
          detail:
            'Trim and uppercase `code`, enforce integer `discountCents >= 50`, and set `unique: true` so two admins cannot create colliding codes.',
        },
        {
          label: 'Enable strict mode, timestamps, and JSON virtuals',
          detail:
            'Keep stray body fields out of the database and expose computed properties automatically in API responses.',
        },
        {
          label: 'Add the virtual getter using regular function()',
          detail:
            'Compute `isExpired` dynamically from `this.expiresAt.getTime() < Date.now()` so it never drifts stale in storage.',
        },
        {
          label: 'Verify in memory with validateSync()',
          detail:
            'Instantiate bad and good documents in a fast unit test before touching a real MongoDB instance.',
        },
      ],
      solution: {
        label: 'models/Coupon.js',
        language: 'js',
        source: `import mongoose from 'mongoose'

const couponSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      minlength: 4,
      maxlength: 20,
      unique: true,
    },
    discountCents: {
      type: Number,
      required: true,
      min: [50, 'Discount must be at least 50 cents'],
      validate: {
        validator: Number.isInteger,
        message: 'discountCents must be an integer',
      },
    },
    maxUses: {
      type: Number,
      required: true,
      min: 1,
      validate: {
        validator: Number.isInteger,
        message: 'maxUses must be an integer',
      },
    },
    expiresAt: { type: Date, required: true },
  },
  {
    strict: true,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
)

couponSchema.virtual('isExpired').get(function () {
  return this.expiresAt.getTime() < Date.now()
})

export const Coupon = mongoose.model('Coupon', couponSchema)

// Quick offline sanity check
const bad = new Coupon({ code: 'hi', discountCents: 12.5, maxUses: 0, expiresAt: new Date() })
console.log(Object.keys(bad.validateSync().errors))`,
      },
      result:
        'The offline check prints `["code", "discountCents", "maxUses"]`. Valid coupons automatically normalize `"save10"` to `"SAVE10"`, expose `isExpired`, and reject duplicate codes with MongoDB error `11000`.',
    },
    mistakes: [
      {
        title: 'Using an arrow function for a virtual getter',
        why: 'Arrow functions do not bind their own `this`, so `this.unitCents` is `undefined` and formatting throws or returns `"$NaN"`.',
        wrong: `productSchema.virtual('displayPrice').get(() => {
  return \`$\${(this.unitCents / 100).toFixed(2)}\`
})`,
        right: `productSchema.virtual('displayPrice').get(function () {
  return \`$\${(this.unitCents / 100).toFixed(2)}\`
})`,
        language: 'js',
        fix: 'Always declare Mongoose virtual getters, methods, and middleware hooks with regular `function () { ... }` syntax.',
      },
      {
        title: 'Assuming `unique: true` throws a ValidationError inside validateSync()',
        why: '`unique: true` only instructs MongoDB to create a unique index. Uniqueness cannot be checked reliably in memory without asking the database.',
        wrong: `if (err.name === 'ValidationError') {
  // Never catches duplicate SKU inserts!
}`,
        right: `if (err.code === 11000) {
  return res.status(409).json({ error: 'SKU already exists' })
}`,
        language: 'js',
        fix: 'Handle `err.code === 11000` separately and return HTTP `409 Conflict` when a unique index blocks a duplicate insert.',
      },
      {
        title: 'Forgetting `runValidators: true` on update queries',
        why: 'Unlike `.save()` and `.create()`, Mongoose skips schema validators on `updateOne` and `findOneAndUpdate` by default, letting negative stock or invalid enums sneak in.',
        wrong: `await Product.findOneAndUpdate({ sku }, { $set: { unitCents: -500 } })`,
        right: `await Product.findOneAndUpdate(
  { sku },
  { $set: { unitCents: -500 } },
  { new: true, runValidators: true }
)`,
        language: 'js',
        fix: 'Always pass `{ runValidators: true }` on Mongoose update operations that write user-supplied values.',
      },
    ],
    recap: [
      'Mongoose layers schemas, type casting, defaults, timestamps, and virtuals right on top of the native MongoDB driver.',
      'Use `strict: true` to silently strip unexpected fields, and `timestamps: true` to auto-manage `createdAt`/`updatedAt`.',
      'Validate numbers representing money with `validate: { validator: Number.isInteger }` and test schemas offline using `validateSync()`.',
      'Write virtual getters with regular `function()` syntax so `this` binds to the current document.',
      'Remember `unique: true` creates a MongoDB unique index that raises error code `11000`—map it to HTTP `409 Conflict`, and pass `runValidators: true` on updates.',
    ],
    tasks: [
      {
        title: 'Build and test a WarehouseBin Mongoose schema',
        prompt:
          'Define a `WarehouseBin` schema with `code` (trimmed, uppercase, unique), `aisle` (enum A–D), `capacity` (positive integer), and a virtual `label` returning `"<aisle>-<code>"`.',
        steps: [
          'Declare `code`, `aisle`, and `capacity` with appropriate validators and `Number.isInteger`.',
          'Enable `strict: true`, `timestamps: true`, and `toJSON: { virtuals: true }`.',
          'Add the `label` virtual getter using a regular `function()`.',
          'Call `validateSync()` on one invalid instance and one valid instance to inspect errors and `valid.label`.',
        ],
        expected:
          'Invalid instance returns `ValidationError` listing broken paths; valid instance returns `undefined` from `validateSync()` and formats `label` properly.',
        reference: {
          label: 'WarehouseBin.js',
          language: 'js',
          source: `import mongoose from 'mongoose'

const binSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true, uppercase: true, unique: true },
    aisle: { type: String, required: true, enum: ['A', 'B', 'C', 'D'] },
    capacity: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'capacity must be an integer' },
    },
  },
  { strict: true, timestamps: true, toJSON: { virtuals: true } }
)

binSchema.virtual('label').get(function () {
  return \`\${this.aisle}-\${this.code}\`
})

export const WarehouseBin = mongoose.model('WarehouseBin', binSchema)

const ok = new WarehouseBin({ code: '  b12 ', aisle: 'B', capacity: 40 })
console.log(ok.validateSync(), ok.label) // undefined 'B-B12'`,
          note: 'Try passing `aisle: "Z"` and `capacity: 2.5` to verify both validators trigger before any database call.',
        },
      },
    ],
    questions: [
      {
        question: 'What happens when `strict: true` is set on a Mongoose schema and you construct `new Product({ sku: "USB-1", title: "Hub", category: "cables", unitCents: 1900, isAdmin: true })`?',
        options: [
          'Mongoose saves `isAdmin: true` to MongoDB anyway.',
          'Mongoose silently drops `isAdmin` because it is not declared in the schema.',
          'MongoDB shuts down the connection for security.',
          'Mongoose automatically converts `isAdmin` into a virtual getter.',
        ],
        correct: 1,
        explanation:
          'With `strict: true` (the default), Mongoose strips undeclared properties so unexpected fields from client payloads do not pollute your collection.',
      },
      {
        question: 'Why must Mongoose virtual getters use `function () {}` instead of an arrow function `() => {}`?',
        options: [
          'Arrow functions are not supported in ES modules.',
          'Arrow functions do not bind their own `this`, so `this` would not point to the document instance.',
          'MongoDB only accepts functions written with the `function` keyword over BSON.',
          'Arrow functions automatically make database writes asynchronous.',
        ],
        correct: 1,
        explanation:
          'Mongoose invokes virtual getters with `this` set to the document. An arrow function ignores that binding and leaves `this.unitCents` undefined.',
      },
      {
        question: 'Your API tries to save a second product with an existing `sku` that has `unique: true` on the schema. Which error occurs?',
        options: [
          'A `ValidationError` caught during `validateSync()`.',
          'A MongoDB duplicate-key error with `err.code === 11000`, which should map to HTTP `409 Conflict`.',
          'A `TypeError` because strings cannot repeat.',
          'No error; MongoDB silently overwrites the first product.',
        ],
        correct: 1,
        explanation:
          '`unique: true` creates a unique B-tree index in MongoDB. Colliding inserts fail at the database level with `err.code === 11000`.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Trace which checks run locally inside Mongoose (`validateSync`, sanitizers, `strict: true`) versus which ones enforce globally inside MongoDB (`11000` unique index).',
    nextPreview:
      'Next on Day 64, you will step beyond simple reads and build MongoDB aggregation pipelines—turning raw orders into live paid-revenue leaderboards inside the database itself.',
  },
  {
    day: 64,
    title: 'MongoDB Aggregation Pipelines',
    kind: 'Concept',
    topics: [
      'Assembly-line stage thinking',
      'Early $match filtering',
      '$project vs $set reshaping',
      '$unwind empty-array trap',
      '$group & revenue leaderboards',
    ],
    minutes: 30,
    overview:
      'When your manager asks “Which five products generated the most paid revenue last month?”, downloading 500,000 orders into Node.js to sum them with `.reduce()` wastes RAM and network bandwidth. MongoDB’s aggregation pipeline solves that inside the database like a factory assembly line. In this lesson, you will master `$match`, `$project`, `$set`, `$unwind`, `$group`, and `$sort` to build fast, accurate analytics reports.',
    objectives: [
      'Reason about aggregation pipelines as a sequence of transforming stages passing documents forward.',
      'Place `$match` as early as possible to leverage indexes and shrink downstream work.',
      'Use `$project`, `$set`, and `$unwind` safely—preventing orders with empty arrays from disappearing silently.',
      'Build a deterministic paid-revenue product leaderboard using `$group`, `$multiply`, `$sum`, `$avg`, and `$sort`.',
    ],
    prerequisites:
      'Completed Days 61–62 (order line snapshots, integer cents, and indexes).',
    sections: [
      {
        heading: 'Thinking in assembly-line stages',
        body: [
          'Picture a bottling factory conveyor belt. Empty bottles enter on the left. Station 1 tosses out cracked bottles. Station 2 fills them. Station 3 attaches labels. Station 4 packs boxes of 12 and counts them. Every station receives the **output** of the previous station—never the original crate.',
          'A MongoDB **aggregation pipeline** (`collection.aggregate([...stages])`) works the exact same way. Each stage is an object starting with a `$` operator. Documents flow through the array in order, shrinking, reshaping, flattening, and summarizing as they go.',
          'Your golden performance rule is **filter early**: put `$match` right at the start of the pipeline whenever possible. At stage 0, MongoDB can use your regular B-tree indexes to discard cancelled or refunded orders before spending CPU unwinding arrays or grouping totals.',
        ],
        table: {
          columns: ['Stage', 'Assembly-Line Role', 'Changes Document Count?'],
          rows: [
            ['`$match`', 'Discard rows that do not meet criteria (uses indexes early)', 'Yes (fewer)'],
            ['`$project`', 'Pick, rename, hide, or compute specific fields (allow-list)', 'No'],
            ['`$set`', 'Add or overwrite computed fields while keeping the rest', 'No'],
            ['`$unwind`', 'Emit one document per element in an array', 'Yes (often more—or zero!)'],
            ['`$group`', 'Collapse docs sharing `_id` into sums, counts, averages', 'Yes (fewer)'],
            ['`$sort` / `$limit`', 'Order results and keep only the top N', '`$limit` reduces'],
          ],
        },
      },
      {
        heading: 'Reshaping documents with $project and $set',
        body: [
          'Once `$match` filters down to the documents you care about, you often want to compute new values—like `lineCents = qty * unitCents`—or strip sensitive fields before returning results.',
          'Use **`$set`** (an alias for `$addFields`) when you want to **keep every existing field** and tack on or replace a couple of computed ones. Use **`$project`** when you want an explicit allow-list that drops everything you did not mention (remember `_id` stays included unless you write `_id: 0`).',
          'Inside expressions, field references are strings prefixed with **`$`** (like `"$qty"`). Forgetting that `$` turns the value into the literal text `"qty"` instead of reading the document’s number—a classic gotcha you will spot quickly once you know it.',
        ],
        code: {
          label: 'Adding computed fields with $set vs. shaping output with $project',
          language: 'js',
          source: `const sample = await db
  .collection('orders')
  .aggregate([
    { $match: { status: 'paid' } },
    {
      $set: {
        // Keeps all existing fields, adds itemCount
        itemCount: { $sum: '$lines.qty' },
      },
    },
    {
      $project: {
        // Explicit output shape (allow-list)
        _id: 0,
        orderId: '$_id',
        itemCount: 1,
        totalCents: 1,
      },
    },
    { $limit: 2 },
  ])
  .toArray()

console.log(sample)`,
          explanation:
            '`$set` computes `itemCount` by summing `qty` inside the `lines` array while keeping `totalCents` untouched. Then `$project` renames `_id` to `orderId` and returns only the three public fields.',
          output: `[
  { totalCents: 17800, itemCount: 2, orderId: 'ord_1042' },
  { totalCents: 4900, itemCount: 1, orderId: 'ord_1043' }
]`,
        },
      },
      {
        heading: 'Expanding arrays with $unwind (and the empty-array trap)',
        body: [
          'Our `orders` documents contain a `lines` array so one receipt can hold multiple SKUs—for instance, 1 keyboard and 2 USB hubs. To tally revenue **per SKU**, we need each line item to become its own document on the conveyor belt. That is exactly what **`$unwind`** does.',
          'Here is the trap that catches almost every beginner: **by default, a bare `$unwind: "$lines"` silently deletes any order where `lines` is `[]`, `null`, or missing!** If you are counting total orders—or later unwrapping a `$lookup` join—rows disappear without a single error message.',
          'Whenever you want to keep parent documents even if their array is empty, switch to the object form: `{ $unwind: { path: "$lines", preserveNullAndEmptyArrays: true } }`. For a strict per-SKU product leaderboard, dropping empty arrays is intentional; for customer audit logs, losing an empty record is a bug.',
        ],
        code: {
          label: 'Comparing bare $unwind vs. preserveNullAndEmptyArrays',
          language: 'js',
          source: `// Suppose ord_1 has 2 lines and ord_2 has lines: []
const bare = await db
  .collection('orders')
  .aggregate([{ $unwind: '$lines' }, { $project: { _id: 1, sku: '$lines.sku' } }])
  .toArray()

const preserved = await db
  .collection('orders')
  .aggregate([
    { $unwind: { path: '$lines', preserveNullAndEmptyArrays: true } },
    { $project: { _id: 1, sku: '$lines.sku' } },
  ])
  .toArray()

console.log({ bare, preserved })`,
          explanation:
            'Bare `$unwind` drops `ord_2` silently because it has zero array elements to expand. Passing `preserveNullAndEmptyArrays: true` keeps `ord_2` moving down the pipeline with no `sku` field.',
          output: `{
  bare: [
    { _id: 'ord_1', sku: 'MECH-KB-87' },
    { _id: 'ord_1', sku: 'USB-HUB-04' }
  ],
  preserved: [
    { _id: 'ord_1', sku: 'MECH-KB-87' },
    { _id: 'ord_1', sku: 'USB-HUB-04' },
    { _id: 'ord_2' }
  ]
}`,
        },
      },
      {
        heading: 'Grouping & building a paid-revenue product leaderboard',
        body: [
          'The **`$group`** stage collects incoming documents into buckets defined by `_id`. Setting `_id: "$lines.sku"` creates one bucket per SKU. Setting `_id: null` puts **every** document into one grand-total bucket.',
          'Inside `$group`, accumulators summarize each bucket: `$sum: 1` counts documents, `$sum: "$lines.qty"` adds quantities, `$sum: { $multiply: ["$lines.qty", "$lines.unitCents"] }` computes exact revenue in cents, and `$avg` computes the mean.',
          'Finish your leaderboard with a **deterministic `$sort`**: `{ revenueCents: -1, _id: 1 }`. Just like cursor pagination on Day 62, adding `_id: 1` guarantees two SKUs tied at identical revenue appear in the exact same order on every run.',
        ],
        code: {
          label: 'Paid-revenue product leaderboard pipeline',
          language: 'js',
          source: `export async function getPaidRevenueLeaderboard(db, limit = 10) {
  return db
    .collection('orders')
    .aggregate([
      // 1. Filter early so indexes discard unpaid/cancelled orders right away
      { $match: { status: 'paid' } },
      // 2. Flatten order lines so each SKU purchase is one row
      { $unwind: '$lines' },
      // 3. Bucket by SKU and sum exact integer cents
      {
        $group: {
          _id: '$lines.sku',
          unitsSold: { $sum: '$lines.qty' },
          orderLines: { $sum: 1 },
          avgUnitCents: { $avg: '$lines.unitCents' },
          revenueCents: {
            $sum: { $multiply: ['$lines.qty', '$lines.unitCents'] },
          },
        },
      },
      // 4. Sort highest revenue first with deterministic SKU tie-breaker
      { $sort: { revenueCents: -1, _id: 1 } },
      { $limit: limit },
      // 5. Rename _id to sku for a cleaner API response
      {
        $project: {
          _id: 0,
          sku: '$_id',
          unitsSold: 1,
          orderLines: 1,
          avgUnitCents: { $round: ['$avgUnitCents', 0] },
          revenueCents: 1,
        },
      },
    ])
    .toArray()
}`,
          explanation:
            'Every calculation runs inside MongoDB using integer cents, returning a compact JSON array of top products instead of shipping raw order history across the network.',
          output: `[
  { sku: 'MECH-KB-87', unitsSold: 14, orderLines: 11, avgUnitCents: 8900, revenueCents: 124600 },
  { sku: 'DESK-LAMP-01', unitsSold: 18, orderLines: 15, avgUnitCents: 4900, revenueCents: 88200 },
  { sku: 'USB-HUB-04', unitsSold: 22, orderLines: 12, avgUnitCents: 3200, revenueCents: 70400 }
]`,
        },
        points: [
          'Only fields you list inside `$group` survive past that stage—if you want a product title too, add `title: { $first: "$lines.title" }`.',
          'You can attach `.explain("executionStats")` to `collection.aggregate([...])` too to verify your leading `$match` hits an index.',
        ],
      },
    ],
    workedExample: {
      title: 'Computing overall daily revenue & average order value',
      scenario:
        'Your finance page needs paid order count, total revenue in cents, and average order value (AOV) grouped by calendar day (`YYYY-MM-DD`) for orders placed in the last 30 days.',
      steps: [
        {
          label: 'Match status and date window first',
          detail:
            'Filter `status: "paid"` and `createdAt: { $gte: since }` right at stage 0 so MongoDB reads only one month of paid receipts.',
        },
        {
          label: 'Extract the day string with $set',
          detail:
            'Use `$dateToString` to derive `day` without mutating stored timestamps.',
          code: `{ $set: { day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } } } }`,
          language: 'js',
        },
        {
          label: 'Group by $day with count, sum, and avg',
          detail:
            'Use `$sum: 1` for orders, `$sum: "$totalCents"` for daily revenue, and `$avg: "$totalCents"` for average order value.',
        },
        {
          label: 'Sort chronologically and round average cents',
          detail:
            'Sort `{ _id: 1 }` for easy charting and round `avgOrderCents` to whole cents.',
        },
      ],
      solution: {
        label: 'dailyRevenueReport.js',
        language: 'js',
        source: `export async function getDailyRevenue(db, daysBack = 30) {
  const since = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000)

  return db
    .collection('orders')
    .aggregate([
      { $match: { status: 'paid', createdAt: { $gte: since } } },
      {
        $set: {
          day: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        },
      },
      {
        $group: {
          _id: '$day',
          orderCount: { $sum: 1 },
          revenueCents: { $sum: '$totalCents' },
          avgOrderCents: { $avg: '$totalCents' },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          _id: 0,
          day: '$_id',
          orderCount: 1,
          revenueCents: 1,
          avgOrderCents: { $round: ['$avgOrderCents', 0] },
        },
      },
    ])
    .toArray()
}`,
      },
      result:
        'Returns one compact summary object per day (`{ day, orderCount, revenueCents, avgOrderCents }`) sorted chronologically, ready to feed directly into a dashboard chart.',
    },
    mistakes: [
      {
        title: 'Putting $match at the end instead of the beginning',
        why: 'Unwinding and grouping cancelled or refunded orders only to discard them later wastes memory and prevents MongoDB from using your index.',
        wrong: `[
  { $unwind: '$lines' },
  { $group: { _id: '$status', total: { $sum: '$lines.qty' } } },
  { $match: { _id: 'paid' } },
]`,
        right: `[
  { $match: { status: 'paid' } },
  { $unwind: '$lines' },
  { $group: { _id: '$lines.sku', total: { $sum: '$lines.qty' } } },
]`,
        language: 'js',
        fix: 'Filter as aggressively as possible in your very first `$match` stage so every later stage touches less data.',
      },
      {
        title: 'Forgetting the leading $ inside field expressions',
        why: 'Inside `$multiply`, `$sum`, or `$project`, a bare string `"qty"` is treated as literal text instead of referencing the document field `"$qty"`.',
        wrong: `{ $sum: { $multiply: ['lines.qty', 'lines.unitCents'] } }`,
        right: `{ $sum: { $multiply: ['$lines.qty', '$lines.unitCents'] } }`,
        language: 'js',
        fix: 'Prefix every field path used on the right-hand side of an aggregation expression with `$`.',
      },
      {
        title: 'Using $sort without a deterministic tie-breaker',
        why: 'When two SKUs tie at exact revenue, MongoDB may flip their order across requests, causing shaky UI leaderboards and flaky tests.',
        wrong: `{ $sort: { revenueCents: -1 } }`,
        right: `{ $sort: { revenueCents: -1, _id: 1 } }`,
        language: 'js',
        fix: 'Always add a unique secondary sort key like `_id: 1` (since `_id` is unique after `$group`).',
      },
    ],
    recap: [
      'An aggregation pipeline is a sequential assembly line where each stage transforms the stream emitted by the previous stage.',
      'Place `$match` first so MongoDB leverages indexes and shrinks the volume entering later stages.',
      'Use `$set` to add/update fields while keeping everything else, and `$project` for explicit output shaping.',
      'Remember bare `$unwind` drops documents with empty or missing arrays—add `preserveNullAndEmptyArrays: true` when you want to keep them.',
      'Pair `$group` (`$sum`, `$multiply`, `$avg`) with a deterministic `$sort: { metric: -1, _id: 1 }` to build stable revenue leaderboards.',
    ],
    tasks: [
      {
        title: 'Add a top-5 SKU revenue summary route helper',
        prompt:
          'Write `topProductsByRevenue(db)` returning the top 5 paid SKUs with `sku`, `unitsSold`, `revenueCents`, and `lineTitle` (`$first`).',
        steps: [
          'Start with `$match: { status: "paid" }` and `$unwind: "$lines"`.',
          'Group by `$lines.sku`, accumulating `unitsSold`, `lineTitle: { $first: "$lines.title" }`, and `revenueCents`.',
          'Sort by `{ revenueCents: -1, _id: 1 }` and cap at `$limit: 5`.',
          'Use `$project` with `_id: 0` and `sku: "$_id"` to return clean objects.',
        ],
        expected:
          'At most 5 clean product summary objects sorted from highest paid revenue down with deterministic ties.',
        reference: {
          label: 'topProductsByRevenue.js',
          language: 'js',
          source: `export async function topProductsByRevenue(db) {
  return db
    .collection('orders')
    .aggregate([
      { $match: { status: 'paid' } },
      { $unwind: '$lines' },
      {
        $group: {
          _id: '$lines.sku',
          lineTitle: { $first: '$lines.title' },
          unitsSold: { $sum: '$lines.qty' },
          revenueCents: { $sum: { $multiply: ['$lines.qty', '$lines.unitCents'] } },
        },
      },
      { $sort: { revenueCents: -1, _id: 1 } },
      { $limit: 5 },
      { $project: { _id: 0, sku: '$_id', lineTitle: 1, unitsSold: 1, revenueCents: 1 } },
    ])
    .toArray()
}`,
          note: 'Try swapping `$match: { status: "paid" }` with `{ status: "paid", createdAt: { $gte: startOfMonth } }` for a monthly view.',
        },
      },
    ],
    questions: [
      {
        question: 'Why should `$match` usually be the very first stage in an aggregation pipeline?',
        options: [
          'MongoDB rejects pipelines that put `$match` anywhere after `$group`.',
          'Filtering first lets MongoDB use B-tree indexes and cuts the number of documents flowing into expensive stages like `$unwind` and `$group`.',
          '`$match` only works on raw strings before `$project` converts them.',
          '`$match` sorts documents automatically so you do not need `$sort`.',
        ],
        correct: 1,
        explanation:
          'An early `$match` uses collection indexes and drastically trims the working set before unwinding arrays or building hash groups in memory.',
      },
      {
        question: 'You run `orders.aggregate([{ $unwind: "$lines" }])` on 10 orders, where 2 orders have `lines: []`. What happens to those 2 empty orders?',
        options: [
          'They stay in the output with `lines: null`.',
          'MongoDB throws a runtime exception.',
          'They are silently dropped from the pipeline output.',
          'They are duplicated once with `lines: {}`.',
        ],
        correct: 2,
        explanation:
          'Bare `$unwind` excludes documents whose array is empty, null, or missing unless you explicitly pass `{ preserveNullAndEmptyArrays: true }`.',
      },
      {
        question: 'Inside a `$group` stage, what is the difference between `orderLines: { $sum: 1 }` and `unitsSold: { $sum: "$lines.qty" }`?',
        options: [
          'There is no difference; both add `1` for each order.',
          '`$sum: 1` counts how many documents entered the bucket, while `$sum: "$lines.qty"` adds each document’s `qty` value.',
          '`$sum: 1` only works on the first document of each group.',
          '`$sum: "$lines.qty"` counts distinct SKUs instead of summing quantities.',
        ],
        correct: 1,
        explanation:
          '`$sum: 1` adds 1 per incoming document (acting as a row count), whereas `$sum: "$lines.qty"` totals the numeric `qty` field across all documents in that bucket.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Step through each pipeline stage and watch document counts shrink at `$match`, expand at `$unwind`, and collapse cleanly at `$group`.',
    nextPreview:
      'Single-collection aggregations are only half the story. On Day 65, you will join collections safely with `$lookup`, run parallel pagination + totals with `$facet`, and stop lost updates using strong HTTP `ETag` and `If-Match` headers.',
  },
  {
    day: 65,
    title: 'Joins, Facets & Conditional Optimistic Writes',
    kind: 'Concept',
    topics: [
      '$lookup left outer join',
      '$arrayElemAt & $ifNull fallbacks',
      '$facet one-pass pagination',
      'Lost-update concurrency problem',
      'ETag, If-Match (428 / 412)',
    ],
    minutes: 32,
    overview:
      'Sometimes one collection genuinely needs details from another—like showing each order alongside its assigned fulfillment specialist. And once multiple staff members edit the same inventory record in parallel, you need a way to stop one person’s save from silently erasing another’s work. In this lesson, you will master safe `$lookup` joins, single-pass `$facet` pagination, and HTTP optimistic concurrency using strong quoted `ETag` and `If-Match` headers.',
    objectives: [
      'Join related collections with `$lookup` without letting a bare `$unwind` silently drop unmatched rows.',
      'Unwrap joined single matches cleanly using `$arrayElemAt` and `$ifNull` (defaulting to `"Unassigned"`).',
      'Return paginated `rows` and total `count` in one round trip using `$facet`.',
      'Prevent lost updates with strong quoted `ETag` headers, `If-Match` checks (`428` / `412`), and versioned conditional updates.',
    ],
    prerequisites:
      'Completed Days 61 and 64 (referencing, atomic conditional writes, and aggregation pipelines).',
    sections: [
      {
        heading: 'Left outer joins with $lookup (and the bare $unwind trap)',
        body: [
          'Suppose `orders` references `assigneeId`, which points to a document in the `staff` collection. Some brand-new orders have `assigneeId: null` because nobody has picked them up yet. When you run **`$lookup`**, MongoDB performs a **left outer join**: every order stays on the conveyor belt, and MongoDB attaches a new array field (`assigneeDocs`) holding all matching `staff` documents (or `[]` when none match).',
          'Notice `$lookup` **always** emits an array, even when only one staff member can ever match. Naturally, developers reach for `$unwind: "$assigneeDocs"` to turn that 1-element array into a plain object.',
          'Watch what happens next: remember Day 64! A **bare `$unwind`** deletes every document whose array is empty. That means `$lookup` followed immediately by bare `$unwind` silently transforms a left outer join into an **inner join**—hiding every unassigned order from your warehouse queue!',
        ],
        code: {
          label: 'Why bare $unwind breaks an unassigned orders queue',
          language: 'js',
          source: `// Order 1 has assigneeId: 'staff_1'; Order 2 has assigneeId: null
const pipelineWithBug = [
  {
    $lookup: {
      from: 'staff',
      localField: 'assigneeId',
      foreignField: '_id',
      as: 'assigneeDocs',
    },
  },
  // BUG: silently drops Order 2 because assigneeDocs is []!
  { $unwind: '$assigneeDocs' },
]

// Result: Order 2 disappears completely from the warehouse dashboard.`,
          explanation:
            'Because `assigneeDocs` is empty for unassigned orders, bare `$unwind` throws those orders away with no error or warning. An urgent customer shipment can vanish off the screen.',
        },
      },
      {
        heading: 'Safe unwrapping with $arrayElemAt and $ifNull',
        body: [
          'When you know at most one related document matches (like a single order owner or fulfillment agent), you do not even need `$unwind`. Instead, pair **`$arrayElemAt`** with **`$ifNull`** inside a `$set` stage.',
          '`{ $arrayElemAt: ["$assigneeDocs", 0] }` extracts the first element of the array—or evaluates to missing if the array is empty—while keeping the parent order completely intact. Wrapping that expression inside `$ifNull: [..., "Unassigned"]` gives the frontend a guaranteed, readable string every single time.',
          'Always project out the raw `assigneeDocs` helper array (or select only `name` and avoid pulling sensitive fields like `passwordHash` or `email` if the UI does not need them).',
        ],
        code: {
          label: 'Safe left join returning "Unassigned" fallback',
          language: 'js',
          source: `const safeJoin = await db
  .collection('orders')
  .aggregate([
    { $match: { status: 'paid' } },
    {
      $lookup: {
        from: 'staff',
        localField: 'assigneeId',
        foreignField: '_id',
        as: 'assigneeDocs',
      },
    },
    {
      $set: {
        assigneeName: {
          $ifNull: [
            { $arrayElemAt: ['$assigneeDocs.name', 0] },
            'Unassigned',
          ],
        },
      },
    },
    {
      $project: {
        _id: 1,
        status: 1,
        totalCents: 1,
        assigneeName: 1,
      },
    },
  ])
  .toArray()

console.log(safeJoin)`,
          explanation:
            'Using `assigneeDocs.name` inside `$arrayElemAt` extracts just the name field from the first match without keeping the whole joined user document. Unmatched orders stay visible labeled `"Unassigned"`.',
          output: `[
  { _id: 'ord_101', status: 'paid', totalCents: 8900, assigneeName: 'Maya' },
  { _id: 'ord_102', status: 'paid', totalCents: 4900, assigneeName: 'Unassigned' }
]`,
        },
      },
      {
        heading: 'Running rows and total count in one pass with $facet',
        body: [
          'Admin tables often ask for two things at once: “Give me page 2 of filtered orders (20 rows) **and** tell me the total matching count so I can render `Showing 21–40 of 137`.” Without `$facet`, you must run your `$match` pipeline twice—once with `$skip`/`$limit`, and once with `$count`.',
          'The **`$facet`** stage forks the already-filtered stream into parallel sub-pipelines inside a **single database command**. One branch (`rows`) sorts, skips, limits, and joins display data; a second branch (`meta`) runs `{ $count: "total" }`.',
          'One small detail to catch: when zero orders match your `$match`, `meta` comes back as an empty array `[]`, not `[{ total: 0 }]`. Always unwrap it safely in JavaScript with `result.meta[0]?.total ?? 0`.',
        ],
        table: {
          columns: ['Approach', 'Round Trips', 'Best For'],
          rows: [
            ['Cursor pagination (`limit + 1`, Day 62)', '1', 'Infinite scroll & huge live feeds (fastest)'],
            ['Separate `find()` + `countDocuments()`', '2', 'Simple tables without heavy joins'],
            ['`$facet` (`rows` + `meta` count)', '1', 'Admin dashboards needing exact filtered page + total'],
          ],
        },
        code: {
          label: 'One-pass admin pagination with $facet',
          language: 'js',
          source: `export async function listOrdersFacet(db, { status = 'paid', page = 1, limit = 10 }) {
  const skip = (Math.max(page, 1) - 1) * limit

  const [bucket] = await db
    .collection('orders')
    .aggregate([
      { $match: { status } },
      {
        $facet: {
          rows: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: skip },
            { $limit: limit },
            { $project: { _id: 1, totalCents: 1, status: 1, createdAt: 1 } },
          ],
          meta: [{ $count: 'total' }],
        },
      },
    ])
    .toArray()

  return {
    rows: bucket?.rows ?? [],
    total: bucket?.meta[0]?.total ?? 0,
    page,
    limit,
  }
}`,
          explanation:
            '`$facet` guarantees both `rows` and `total` come from the exact same filtered `$match` stream in one database trip, while `?.total ?? 0` handles empty search results gracefully.',
          output: `{
  rows: [
    { _id: 'ord_142', status: 'paid', totalCents: 8900, createdAt: '2026-06-05T12:00:00.000Z' }
  ],
  total: 137,
  page: 1,
  limit: 10
}`,
        },
      },
      {
        heading: 'Stopping lost updates with HTTP ETag & If-Match',
        body: [
          'Picture two store managers opening the edit form for `DESK-LAMP-01` at the same time. Both load `unitCents: 4900, version: 1`. Alice updates the price to `5200` and saves—the database bumps `version` to `2`. Ten seconds later, Bob (still looking at his stale tab from `version: 1`) updates the title and hits Save—silently overwriting Alice’s `5200` back to `4900`! That silent clobbering is the **lost-update problem**.',
          'Optimistic concurrency fixes this without locking records while humans stare at a form. Every `GET` returns a strong, **quoted** HTTP **`ETag`** header tied to the document’s version (e.g., `ETag: "v1"`). When updating via `PATCH` or `PUT`, the client must echo that token back in the **`If-Match`** header.',
          'Your server enforces two clear HTTP status codes: if `If-Match` is missing, return **`428 Precondition Required`**. If the version inside `If-Match` no longer matches the database, return **`412 Precondition Failed`** so the UI asks Bob to refresh and review Alice’s change. Crucially, put `version` directly inside the `updateOne` filter alongside `$inc: { version: 1 }` so the version advances **exactly once** even under simultaneous saves.',
        ],
        code: {
          label: 'Optimistic concurrency with strong quoted ETag and If-Match',
          language: 'js',
          source: `const makeEtag = (version) => \`"v\${version}"\` // strong ETag MUST be quoted

function parseVersionHeader(ifMatch) {
  if (!ifMatch) return null
  const match = /^"v(\\d+)"$/.exec(ifMatch.trim())
  return match ? Number(match[1]) : NaN
}

app.get('/inventory/:sku', async (req, res) => {
  const doc = await db.collection('products').findOne({ sku: req.params.sku.toUpperCase() })
  if (!doc) return res.status(404).json({ error: 'SKU not found' })

  res.setHeader('ETag', makeEtag(doc.version))
  return res.json(doc)
})

app.patch('/inventory/:sku', async (req, res) => {
  const expectedVersion = parseVersionHeader(req.get('If-Match'))
  if (expectedVersion === null) {
    return res.status(428).json({ error: 'If-Match header is required' })
  }
  if (Number.isNaN(expectedVersion)) {
    return res.status(412).json({ error: 'Malformed ETag; expected quoted "v<number>"' })
  }

  const sku = req.params.sku.toUpperCase()
  const updated = await db.collection('products').findOneAndUpdate(
    { sku, version: expectedVersion }, // atomic guard!
    {
      $set: { unitCents: req.body.unitCents, updatedAt: new Date() },
      $inc: { version: 1 }, // advances version once on success
    },
    { returnDocument: 'after' }
  )

  if (!updated) {
    const exists = await db.collection('products').findOne({ sku }, { projection: { _id: 1 } })
    if (!exists) return res.status(404).json({ error: 'SKU not found' })
    return res.status(412).json({ error: 'Version mismatch—reload and retry' })
  }

  res.setHeader('ETag', makeEtag(updated.version))
  return res.json(updated)
})`,
          explanation:
            'If Alice and Bob both submit `If-Match: "v1"`, MongoDB matches only one of them, advances `version` to `2`, and sends back `ETag: "v2"`. The losing request sees `!updated` (while `exists` is truthy) and receives HTTP `412 Precondition Failed` instead of erasing Alice’s edit.',
        },
        points: [
          'HTTP requires strong ETags to be wrapped in double quotes (`"v1"`, not `v1` and not `W/"v1"`).',
          'Returning `428` vs `412` tells clients immediately whether they forgot the header (`428`) or hold stale data (`412`).',
        ],
      },
    ],
    workedExample: {
      title: 'Building a safe order assignment queue endpoint',
      scenario:
        'A fulfillment supervisor needs `GET /admin/orders?page=1&limit=10` showing every paid order—even unassigned ones labeled `"Unassigned"`—plus the exact total count of paid orders in a single database query.',
      steps: [
        {
          label: 'Filter paid orders first',
          detail:
            'Start with `$match: { status: "paid" }` so indexes narrow the working set before any join or facet runs.',
        },
        {
          label: 'Join staff inside the rows facet branch only',
          detail:
            'Do `$lookup` *after* `$skip` and `$limit` inside `rows` so MongoDB only joins the 10 visible orders—not all 50,000!',
          code: `{ $lookup: { from: 'staff', localField: 'assigneeId', foreignField: '_id', as: 'staffMatches' } }`,
          language: 'js',
        },
        {
          label: 'Unwrap with $arrayElemAt and $ifNull',
          detail:
            'Convert `staffMatches` into a clean string `assigneeName` defaulting to `"Unassigned"` without dropping unmatched orders.',
        },
        {
          label: 'Unwrap facet totals safely',
          detail:
            'Read `result.meta[0]?.total ?? 0` so an empty queue returns `{ rows: [], total: 0 }` instead of throwing.',
        },
      ],
      solution: {
        label: 'adminOrdersQueue.js',
        language: 'js',
        source: `export async function getAdminOrdersQueue(db, { page = 1, limit = 10 } = {}) {
  const safePage = Math.max(Number(page) || 1, 1)
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 50)
  const skip = (safePage - 1) * safeLimit

  const [res] = await db
    .collection('orders')
    .aggregate([
      { $match: { status: 'paid' } },
      {
        $facet: {
          rows: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: skip },
            { $limit: safeLimit },
            {
              $lookup: {
                from: 'staff',
                localField: 'assigneeId',
                foreignField: '_id',
                as: 'staffMatches',
              },
            },
            {
              $set: {
                assigneeName: {
                  $ifNull: [{ $arrayElemAt: ['$staffMatches.name', 0] }, 'Unassigned'],
                },
              },
            },
            { $project: { _id: 1, totalCents: 1, assigneeName: 1, createdAt: 1 } },
          ],
          meta: [{ $count: 'total' }],
        },
      },
    ])
    .toArray()

  return {
    rows: res?.rows ?? [],
    total: res?.meta[0]?.total ?? 0,
    page: safePage,
    limit: safeLimit,
  }
}`,
      },
      result:
        'Putting `$lookup` after `$limit` inside `$facet.rows` executes only 10 joins per page instead of scanning every paid order, keeps unassigned orders visible, and returns exact pagination totals in one round trip.',
    },
    mistakes: [
      {
        title: 'Using a bare $unwind after $lookup',
        why: 'When no related document exists, `$lookup` outputs `[]`. Bare `$unwind` drops that parent document completely, silently changing a left outer join into an inner join.',
        wrong: `[
  { $lookup: { from: 'staff', localField: 'assigneeId', foreignField: '_id', as: 'staff' } },
  { $unwind: '$staff' },
]`,
        right: `[
  { $lookup: { from: 'staff', localField: 'assigneeId', foreignField: '_id', as: 'staff' } },
  { $set: { assigneeName: { $ifNull: [{ $arrayElemAt: ['$staff.name', 0] }, 'Unassigned'] } } },
]`,
        language: 'js',
        fix: 'Use `$arrayElemAt` + `$ifNull` (or `$unwind` with `preserveNullAndEmptyArrays: true`) to keep unmatched rows.',
      },
      {
        title: 'Sending unquoted or missing ETag checks',
        why: 'Per RFC 9110, strong ETags must be enclosed in double quotes (`"v1"`). Returning `400` or skipping missing headers lets buggy clients silently overwrite concurrent edits.',
        wrong: `res.setHeader('ETag', String(doc.version)) // unquoted!
// and no 428 check when If-Match is omitted`,
        right: `res.setHeader('ETag', \`"v\${doc.version}"\`)
if (!req.get('If-Match')) return res.status(428).json({ error: 'If-Match required' })`,
        language: 'js',
        fix: 'Always emit quoted strong ETags, require `If-Match` (`428` if missing), and reject mismatches with `412`.',
      },
      {
        title: 'Checking version in JavaScript before calling updateOne',
        why: 'Reading `doc.version`, comparing in Node.js, and then calling `updateOne({ sku }, ...)` reintroduces the read-then-write race condition—two concurrent saves both pass.',
        wrong: `if (doc.version !== expectedVersion) return res.status(412).end()
await products.updateOne({ sku }, { $set: patch, $inc: { version: 1 } })`,
        right: `const updated = await products.findOneAndUpdate(
  { sku, version: expectedVersion },
  { $set: patch, $inc: { version: 1 } },
  { returnDocument: 'after' }
)`,
        language: 'js',
        fix: 'Include `version: expectedVersion` directly inside the MongoDB update filter so checking and incrementing happen atomically.',
      },
    ],
    recap: [
      '`$lookup` performs a left outer join returning an array; bare `$unwind` right after it silently drops unmatched rows.',
      'Unwrap single-match lookups safely with `$arrayElemAt` and `$ifNull` (e.g., falling back to `"Unassigned"`).',
      '`$facet` runs parallel sub-pipelines (`rows` + `meta` count) in one round trip; guard empty counts with `meta[0]?.total ?? 0`.',
      'Strong quoted `ETag` (`"v1"`) + `If-Match` prevents lost updates without holding locks while users edit forms.',
      'Return `428` when `If-Match` is missing, `412` when stale, and always check `version` atomically inside the `findOneAndUpdate` filter alongside `$inc: { version: 1 }`.',
    ],
    tasks: [
      {
        title: 'Add a safe $lookup + $ifNull report pipeline',
        prompt:
          'Write an aggregation returning all orders with `customerName` from `users` (defaulting to `"Guest"`) and preserving guest orders whose `customerId` is `null`.',
        steps: [
          'Start with `$lookup` from `users` matching `customerId` to `_id`.',
          'Use `$set` with `$ifNull` and `$arrayElemAt` to compute `customerName`.',
          'Project only `_id`, `totalCents`, `status`, and `customerName` (never leak user passwords/emails).',
          'Confirm a guest order with `customerId: null` appears with `customerName: "Guest"`.',
        ],
        expected:
          'Every order appears in the output—registered users show their name and guest orders show `"Guest"`.',
        reference: {
          label: 'ordersWithCustomer.js',
          language: 'js',
          source: `export async function listOrdersWithCustomer(db) {
  return db
    .collection('orders')
    .aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'customerId',
          foreignField: '_id',
          as: 'customerDocs',
        },
      },
      {
        $set: {
          customerName: {
            $ifNull: [{ $arrayElemAt: ['$customerDocs.name', 0] }, 'Guest'],
          },
        },
      },
      { $project: { _id: 1, status: 1, totalCents: 1, customerName: 1 } },
    ])
    .toArray()
}`,
          note: 'Putting `$lookup` on large collections benefits from an index on the `foreignField` (`_id` is always indexed automatically).',
        },
      },
    ],
    questions: [
      {
        question: 'Why is placing a bare `$unwind: "$assigneeDocs"` directly after `$lookup` usually a bug for an unassigned-orders view?',
        options: [
          'MongoDB forbids `$unwind` inside aggregation pipelines containing `$lookup`.',
          'Orders with zero matching staff produce `assigneeDocs: []`, so bare `$unwind` drops them—turning a left outer join into an inner join.',
          '`$unwind` reverses the sort order of the orders.',
          '`$unwind` duplicates every matched staff member twice.',
        ],
        correct: 1,
        explanation:
          'Bare `$unwind` filters out empty arrays, silently erasing every unmatched order instead of keeping it with a fallback like `"Unassigned"`.',
      },
      {
        question: 'On an optimistic-concurrency `PATCH /inventory/:sku` endpoint, what HTTP status codes correspond to (1) missing `If-Match` header and (2) stale `If-Match` version?',
        options: [
          '404 and 500',
          '401 and 403',
          '428 Precondition Required and 412 Precondition Failed',
          '200 and 204',
        ],
        correct: 2,
        explanation:
          '`428` tells the client a required precondition header (`If-Match`) was omitted; `412` tells the client the resource changed since it was last read.',
      },
      {
        question: 'Why must `version: expectedVersion` be placed inside MongoDB’s `findOneAndUpdate` filter instead of checked with an `if` statement in Node.js first?',
        options: [
          'JavaScript cannot compare numbers parsed from HTTP headers.',
          'Checking in Node.js and updating separately creates a race condition where two concurrent edits both pass and one overwrites the other.',
          'MongoDB refuses `$inc` unless `version` is present in the filter.',
          'ETag headers are only sent when `version` is inside the filter.',
        ],
        correct: 1,
        explanation:
          'Placing `version` inside the single-document update filter makes MongoDB check and increment atomically—guaranteeing only one concurrent writer succeeds.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Watch how `$facet` forks one stream into `rows` + `meta`, and how a stale `If-Match: "v1"` fails the atomic filter with `412` once `version` moves to `2`.',
    nextPreview:
      'You now have serious MongoDB superpowers. On Day 66, we connect the dots across the whole stack—wiring a React 19 + Vite frontend directly to an Express 5 + MongoDB backend.',
  },
  {
    day: 66,
    title: 'Connecting React & Express Full-Stack',
    kind: 'Walkthrough',
    topics: [
      'client/ + server/ layout',
      'Vite dev proxy vs CORS',
      'Reusable api.js fetch wrapper',
      'Dual-side .env configuration',
      'Loading, empty & error UI states',
    ],
    minutes: 30,
    overview:
      'Up to now, your React frontend and your Express + MongoDB backend have lived in separate lessons. Today you stitch them into one seamless full-stack application. You will organize a clean `client/` and `server/` workspace, eliminate local CORS headaches with Vite’s dev proxy, build a tiny reusable `api.js` wrapper, keep secrets strictly on the server side of `.env`, and wire React 19 forms and lists to real CRUD endpoints.',
    objectives: [
      'Structure a full-stack repository with isolated `client/` and `server/` packages and separate `.env` files.',
      'Configure Vite’s `server.proxy["/api"]` for smooth local development and understand when CORS is needed instead.',
      'Write a clean `api.js` helper that sets JSON headers, checks `res.ok`, handles `204` responses, and surfaces server error messages.',
      'Wire a React inventory view to Express + MongoDB CRUD with explicit loading, empty, error, and ready states.',
    ],
    prerequisites:
      'React 19 hooks (`useState`, `useEffect`) from Phase 3 and Express 5 JSON routes from Phase 4A.',
    sections: [
      {
        heading: 'A clean full-stack folder layout',
        body: [
          'The cleanest way to organize a React + Express app is two sibling folders at the repo root: **`client/`** (Vite + React 19, shipped to browsers) and **`server/`** (Express 5 + MongoDB, running strictly on Node.js). Each folder gets its own `package.json`, dependencies, and `.env` file.',
          'Why separate them instead of dumping everything in one `src/`? Because **browser code can never import server packages** like `mongodb` or `dotenv`, and keeping separate `package.json` files ensures database drivers never accidentally leak into your Vite bundle.',
          'A tiny root `package.json` can still give you convenient scripts (or you can run two terminals side by side: `npm run dev` in `server/` on port `3000`, and `npm run dev` in `client/` on port `5173`).',
        ],
        code: {
          label: 'Recommended client/ + server/ directory layout',
          language: 'text',
          source: `inventory-app/
├── client/
│   ├── .env                 # VITE_* public config only!
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js       # proxies /api -> http://localhost:3000
│   └── src/
│       ├── lib/api.js       # single reusable fetch wrapper
│       ├── pages/InventoryPage.jsx
│       └── main.jsx
└── server/
    ├── .env                 # MONGODB_URI, PORT, secrets (NEVER commit!)
    ├── .env.example         # safe template with placeholder values
    ├── package.json
    └── src/
        ├── db.js            # MongoClient connection & indexes
        ├── app.js           # Express 5 routes & error middleware
        └── server.js        # reads env, connects DB, calls app.listen()`,
          explanation:
            'Every file inside `client/` is public once built and sent to the user’s browser. Every file inside `server/` stays private on your backend host.',
        },
      },
      {
        heading: 'Vite dev proxy vs. CORS (and dual .env setup)',
        body: [
          'In development, Vite serves React from `http://localhost:5173` while Express listens on `http://localhost:3000`. Because the **ports differ**, the browser treats them as **different origins** and blocks direct `fetch("http://localhost:3000/api/inventory")` calls unless CORS headers allow it.',
          'During local development, Vite’s **`server.proxy`** solves this elegantly: React simply calls `fetch("/api/inventory")` (same origin!), and Vite’s dev server quietly forwards that request to `http://localhost:3000` behind the scenes. In production—if your frontend lives on `app.example.com` and your API on `api.example.com`—you configure **CORS** (with an explicit allow-list origin, covered in depth in Phase 5) or place both behind the same reverse proxy.',
          'Pay fierce attention to **`.env` boundaries**. Vite only exposes variables starting with `VITE_` to browser code—and **every `VITE_` variable gets baked directly into public JavaScript**. Database URIs and API secrets belong strictly in `server/.env`, never `client/.env`!',
        ],
        table: {
          columns: ['File', 'Example Key', 'Visible to Browser?', 'Purpose'],
          rows: [
            ['`client/.env`', '`VITE_API_BASE=/api`', 'YES (public bundle)', 'API base path (override in prod if separate host)'],
            ['`server/.env`', '`PORT=3000`', 'NO (server only)', 'Port Express listens on'],
            ['`server/.env`', '`MONGODB_URI=mongodb://...`', 'NO (secret!)', 'Database credentials & connection string'],
            ['`server/.env`', '`CLIENT_ORIGIN=http://localhost:5173`', 'NO (server only)', 'Explicit CORS allow-list if needed'],
          ],
        },
        code: {
          label: 'client/vite.config.js — proxying /api to Express in dev',
          language: 'js',
          source: `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      // Requests to http://localhost:5173/api/* forward to Express
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})`,
          explanation:
            'Your Express routes mount under `/api/...` (e.g., `/api/inventory`). React calls `/api/inventory` identically in both local dev (via Vite proxy) and same-origin production deploys (via Nginx/reverse proxy).',
        },
      },
      {
        heading: 'Building a tiny reusable api.js client wrapper',
        body: [
          'Scattering raw `fetch()` calls across every component leads to repeated headers, forgotten error checks, and inconsistent JSON parsing. Remember the classic browser trap: **`fetch()` does NOT reject on HTTP `404`, `409`, `422`, or `500`!** It only rejects when the network itself breaks.',
          'A 25-line **`api.js`** helper centralizes everything once: prepending `BASE_URL`, adding `Content-Type: application/json` when a body is sent, parsing JSON safely (skipping parsing on `204 No Content`), checking `res.ok`, and throwing a real `Error` carrying `err.status` and the server’s message.',
          'It also lets you attach optional headers like `If-Match` for Day 65’s optimistic concurrency—or `Authorization` once Phase 5 adds login tokens—without touching a single component.',
        ],
        code: {
          label: 'client/src/lib/api.js — clean fetch wrapper',
          language: 'js',
          source: `const API_BASE = import.meta.env.VITE_API_BASE || '/api'

async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const res = await fetch(\`\${API_BASE}\${path}\`, {
    method,
    signal,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (res.status === 204) return null

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const payload = isJson ? await res.json() : await res.text()

  if (!res.ok) {
    const message =
      (isJson && (payload?.error || payload?.message)) ||
      \`Request failed (\${res.status})\`
    const error = new Error(message)
    error.status = res.status
    error.payload = payload
    throw error
  }

  return { data: payload, etag: res.headers.get('ETag') }
}

export const api = {
  get: (path, opts) => request(path, { ...opts, method: 'GET' }),
  post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
  patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
  del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),
}`,
          explanation:
            'Returning `{ data, etag }` makes both everyday CRUD and Day 65’s `ETag`/`If-Match` flows effortless while turning every `4xx`/`5xx` response into a structured JavaScript `Error`.',
        },
      },
      {
        heading: 'Wiring React CRUD with loading, empty & error states',
        body: [
          'Real networks take time and fail occasionally. Every data-driven React component should intentionally model **four UI states**: **`loading`** (fetch in flight), **`error`** (request failed—show message and a Retry button), **`empty`** (request succeeded with `items.length === 0`—invite the user to add the first item), and **`ready`** (render the list).',
          'Inside `useEffect`, pass an `AbortController` signal and abort on cleanup so React 19 Strict Mode’s double effect mount or fast page navigation never sets state from an outdated request.',
          'When submitting a form (`POST /api/inventory`), disable the button while `saving` is true, clear the inputs on success, prepend or reload the list from the server response, and render inline error text if Express returns `422` (bad input) or `409` (duplicate SKU).',
        ],
        code: {
          label: 'client/src/pages/InventoryPage.jsx',
          language: 'jsx',
          source: `import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export function InventoryPage() {
  const [items, setItems] = useState([])
  const [status, setStatus] = useState('loading') // 'loading' | 'ready' | 'error'
  const [errorMsg, setErrorMsg] = useState('')
  const [sku, setSku] = useState('')
  const [title, setTitle] = useState('')
  const [unitCents, setUnitCents] = useState('2900')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadInventory(signal) {
    setStatus('loading')
    setErrorMsg('')
    try {
      const { data } = await api.get('/inventory', { signal })
      setItems(data.items ?? data)
      setStatus('ready')
    } catch (err) {
      if (err.name === 'AbortError') return
      setErrorMsg(err.message)
      setStatus('error')
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    loadInventory(controller.signal)
    return () => controller.abort()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setFormError('')
    setSaving(true)
    try {
      const { data } = await api.post('/inventory', {
        sku: sku.trim().toUpperCase(),
        title: title.trim(),
        unitCents: Number(unitCents),
        available: 10,
      })
      setItems((prev) => [data, ...prev])
      setSku('')
      setTitle('')
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <main>
      <h1>Inventory</h1>
      <form onSubmit={handleCreate}>
        <input value={sku} onChange={(e) => setSku(e.target.value)} placeholder="SKU (e.g. DESK-LAMP-01)" required />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Product title" required />
        <input value={unitCents} onChange={(e) => setUnitCents(e.target.value)} type="number" min="1" step="1" required />
        <button disabled={saving}>{saving ? 'Saving...' : 'Add product'}</button>
        {formError && <p role="alert">{formError}</p>}
      </form>

      {status === 'loading' && <p>Loading inventory...</p>}
      {status === 'error' && (
        <div role="alert">
          <p>Could not load inventory: {errorMsg}</p>
          <button onClick={() => loadInventory()}>Retry</button>
        </div>
      )}
      {status === 'ready' && items.length === 0 && (
        <p>No products yet. Add your first SKU above.</p>
      )}
      {status === 'ready' && items.length > 0 && (
        <ul>
          {items.map((item) => (
            <li key={item.sku}>
              <strong>{item.sku}</strong> — {item.title} — \${(item.unitCents / 100).toFixed(2)} ({item.available} in stock)
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}`,
          explanation:
            'Every network state is visibly handled, `AbortController` prevents race conditions during unmount, and server error messages from Express surface right beside the form.',
        },
      },
    ],
    workedExample: {
      title: 'Tracing one full-stack "Add product" click end to end',
      scenario:
        'A user types `USB-HUB-04`, `"4-Port USB Hub"`, and `3200` cents into React and clicks **Add product**. Trace every hop across browser, Vite proxy, Express, and MongoDB.',
      steps: [
        {
          label: 'React calls api.post("/inventory", body)',
          detail:
            'The wrapper prepends `/api`, serializes JSON, attaches `Content-Type: application/json`, and sends `POST http://localhost:5173/api/inventory`.',
        },
        {
          label: 'Vite dev proxy forwards to Express',
          detail:
            'Matching `server.proxy["/api"]`, Vite forwards the request to `http://localhost:3000/api/inventory` so the browser never hits a cross-origin CORS block.',
        },
        {
          label: 'Express validates, writes to MongoDB, and responds 201',
          detail:
            '`express.json()` parses the body, Zod validates integer `unitCents`, MongoDB inserts the product (returning `11000` -> `409` on duplicate SKU), and Express replies `201 Created` with the saved JSON document.',
        },
        {
          label: 'React updates local state safely',
          detail:
            '`res.ok` is `true`, so `handleCreate` prepends the server-returned product to `items`, clears inputs, and flips `saving` back to `false` inside `finally`.',
        },
      ],
      solution: {
        label: 'Matching Express 5 endpoints (server/src/app.js excerpt)',
        language: 'js',
        source: `import express from 'express'

export function createApp(db) {
  const app = express()
  app.use(express.json())

  app.get('/api/inventory', async (req, res) => {
    const items = await db
      .collection('products')
      .find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .toArray()
    res.json({ items })
  })

  app.post('/api/inventory', async (req, res) => {
    const { sku, title, unitCents, available = 0 } = req.body ?? {}
    if (!sku || !title || !Number.isInteger(unitCents) || unitCents < 1) {
      return res.status(422).json({ error: 'Provide sku, title, and positive integer unitCents' })
    }

    const doc = {
      sku: String(sku).trim().toUpperCase(),
      title: String(title).trim(),
      unitCents,
      available: Number.isInteger(available) && available >= 0 ? available : 0,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.collection('products').insertOne(doc)
    return res.status(201).json(doc)
  })

  return app
}`,
      },
      result:
        'React and Express talk cleanly through relative `/api` paths, errors like duplicate SKUs show inline without crashing the UI, and reloading the page reads persisted data straight from MongoDB.',
    },
    mistakes: [
      {
        title: 'Putting database secrets inside a VITE_ environment variable',
        why: 'Every `VITE_*` variable is statically embedded into the JavaScript bundle downloaded by every visitor’s browser—anyone can inspect it in DevTools.',
        wrong: `# client/.env
VITE_MONGODB_URI=mongodb+srv://admin:supersecret@cluster.mongodb.net/shop`,
        right: `# server/.env (never imported by React, never committed to Git)
MONGODB_URI=mongodb+srv://admin:supersecret@cluster.mongodb.net/shop
# client/.env
VITE_API_BASE=/api`,
        language: 'bash',
        fix: 'Keep database credentials, API keys, and signing secrets strictly inside `server/.env` and add `.env` to `.gitignore`.',
      },
      {
        title: 'Forgetting to check res.ok on fetch()',
        why: 'A `404`, `409`, or `422` HTTP response still resolves the `fetch()` promise! Without `if (!res.ok) throw ...`, React thinks the save succeeded and corrupts local state.',
        wrong: `const res = await fetch('/api/inventory', { method: 'POST', body: JSON.stringify(item) })
const data = await res.json()
setItems((prev) => [data, ...prev]) // pushes { error: 'Duplicate SKU' }!`,
        right: `const { data } = await api.post('/inventory', item)
// api.post throws on !res.ok so catch block shows inline formError
setItems((prev) => [data, ...prev])`,
        language: 'js',
        fix: 'Route all requests through a shared `api.js` helper that inspects `res.ok` and throws a descriptive `Error` on `4xx`/`5xx`.',
      },
      {
        title: 'Hardcoding http://localhost:3000 inside React components',
        why: 'The moment you deploy to staging or production, hardcoded localhost URLs break for every real user.',
        wrong: `fetch('http://localhost:3000/api/inventory')`,
        right: `api.get('/inventory') // uses VITE_API_BASE || '/api' + Vite dev proxy`,
        language: 'js',
        fix: 'Use relative `/api` paths backed by Vite’s dev proxy locally and `VITE_API_BASE` or a reverse proxy in production.',
      },
    ],
    recap: [
      'Split full-stack projects into isolated `client/` (browser) and `server/` (Node.js) folders with separate `package.json` and `.env` files.',
      'Use Vite’s `server.proxy["/api"]` in local dev so React stays same-origin and skips local CORS friction.',
      'Never store secrets in `VITE_*` variables—they are compiled into public browser bundles.',
      'Centralize `fetch()` inside `api.js` to set JSON headers, skip parsing on `204`, check `res.ok`, and expose server error messages.',
      'Explicitly handle `loading`, `error`, `empty`, and `ready` UI states and abort stale fetches on unmount with `AbortController`.',
    ],
    tasks: [
      {
        title: 'Wire Vite proxy, .env.example files, and api.js',
        prompt:
          'Create the configuration trio for a full-stack app: `client/vite.config.js`, `client/.env.example`, `server/.env.example`, and `client/src/lib/api.js`.',
        steps: [
          'Configure `server.proxy["/api"]` targeting `http://localhost:3000` with `changeOrigin: true`.',
          'Put only `VITE_API_BASE=/api` in `client/.env.example` and server secrets (`PORT`, `MONGODB_URI`) in `server/.env.example`.',
          'Implement `api.js` supporting `get`, `post`, `patch`, and `del`, plus custom headers like `If-Match`.',
          'Verify `request()` handles `204 No Content` and throws `Error` carrying `err.status` on HTTP `422`.',
        ],
        expected:
          'Clean separation of public client config vs. private server config, plus one reusable API wrapper ready for any React page.',
        reference: {
          label: 'Smoke-check snippet for api.js',
          language: 'js',
          source: `// Inside a React component handler:
try {
  const { data, etag } = await api.get('/inventory/DESK-LAMP-01')
  console.log('Loaded:', data.title, 'Version tag:', etag)
  await api.patch(
    '/inventory/DESK-LAMP-01',
    { unitCents: data.unitCents + 100 },
    { headers: { 'If-Match': etag } }
  )
} catch (err) {
  console.error(err.status, err.message)
}`,
          note: 'Notice how `api.js` carries `etag` out of `GET` and forwards `If-Match` straight into `PATCH`—zero boilerplate in your components.',
        },
      },
    ],
    questions: [
      {
        question: 'Why should `MONGODB_URI` never be placed in `client/.env` as `VITE_MONGODB_URI`?',
        options: [
          'Vite cannot parse strings containing `mongodb://`.',
          'Variables prefixed with `VITE_` are compiled directly into public browser JavaScript where anyone can read them.',
          '`VITE_` variables only work inside CSS files.',
          'Node.js automatically deletes `client/.env` on startup.',
        ],
        correct: 1,
        explanation:
          'Anything exposed to Vite’s client bundle ships to every user’s browser. Database URIs and secrets must stay strictly on the backend in `server/.env`.',
      },
      {
        question: 'What happens when `fetch("/api/inventory/MISSING")` receives HTTP `404 Not Found` from Express?',
        options: [
          '`fetch()` automatically rejects and jumps into `catch`.',
          '`fetch()` resolves normally with `res.ok === false`, so your wrapper must explicitly check `!res.ok` and throw.',
          'The browser automatically retries the request three times.',
          'React turns the 404 JSON into an empty array.',
        ],
        correct: 1,
        explanation:
          '`fetch()` only rejects on network failures or aborts. HTTP `4xx`/`5xx` responses resolve with `res.ok === false`.',
      },
      {
        question: 'How does Vite’s `server.proxy["/api"]` avoid CORS errors during local development?',
        options: [
          'It disables all browser security permanently.',
          'React sends requests to the same origin (`localhost:5173/api`), and Vite forwards them server-to-server to Express (`localhost:3000`).',
          'It converts HTTP requests into WebSockets automatically.',
          'It merges `client/` and `server/` into a single SQLite file.',
        ],
        correct: 1,
        explanation:
          'CORS is enforced by browsers across different origins. Because Vite forwards `/api` requests server-side, the browser only ever sees requests to its own origin.',
      },
    ],
    xray: 'http',
    xrayNote:
      'Follow the request hop across Browser (`:5173/api/inventory`) → Vite Proxy → Express 5 (`:3000/api/inventory`) → JSON `201 Created` back to React state.',
    nextPreview:
      'Before we assemble our full Phase 4 project, Day 67 steps sideways for an essential career skill: relational databases and SQL—comparing PostgreSQL directly with everything you learned in MongoDB.',
  },
  {
    day: 67,
    title: 'Relational Databases & SQL Essentials',
    kind: 'Foundation',
    topics: [
      'Tables, primary & foreign keys',
      'Core SQL CRUD queries',
      'INNER JOIN vs LEFT JOIN',
      'GROUP BY aggregations',
      'Parameterized queries ($1) & Mongo vs SQL',
    ],
    minutes: 35,
    overview:
      'Every full-stack developer eventually meets a PostgreSQL, MySQL, or SQLite database—and often in the very same job where MongoDB is used. Relational databases shine when data is tightly linked and strict invariants matter most. In this foundation lesson, you will learn tables, keys, core SQL queries, joins, `GROUP BY`, SQL-injection-safe parameterized queries (`$1`), and a clear framework for deciding when PostgreSQL beats MongoDB and vice versa.',
    objectives: [
      'Define tables with primary keys, foreign keys, `CHECK` constraints, and `NOT NULL` rules.',
      'Write core SQL `INSERT`, `SELECT`, `UPDATE`, and `DELETE` queries plus `INNER JOIN`, `LEFT JOIN`, and `GROUP BY`.',
      'Prevent SQL injection using parameterized placeholders (`$1, $2`) instead of string concatenation.',
      'Decide pragmatically whether a project fits PostgreSQL or MongoDB better.',
    ],
    prerequisites:
      'Completed Days 61–65 (MongoDB modeling, `$group`, and `$lookup` make SQL click immediately!).',
    sections: [
      {
        heading: 'Tables, rows, columns, primary keys & foreign keys',
        body: [
          'If MongoDB feels like neatly labeled filing folders holding JSON documents, a **relational database** (like **PostgreSQL**, **SQLite**, or **MySQL**) feels like a workbook of strictly typed spreadsheets linked by IDs. Every **table** fixes its **columns** and data types up front; every **row** is one record.',
          'Two rules give SQL databases their legendary integrity. A **`PRIMARY KEY`** uniquely identifies every row in a table (just like `_id`). A **`FOREIGN KEY`** guarantees that a column like `order_lines.sku` **must** exist in `products.sku`—the database itself refuses to insert an orphan row referencing a nonexistent product.',
          'You can even encode invariants like `unit_cents INTEGER NOT NULL CHECK (unit_cents > 0)` and `available INTEGER NOT NULL CHECK (available >= 0)` directly in the table definition, making negative stock mathematically impossible even if someone writes a buggy script.',
        ],
        code: {
          label: 'PostgreSQL schema for products, orders, and order_lines',
          language: 'text',
          source: `CREATE TABLE products (
  sku         TEXT PRIMARY KEY,
  title       TEXT NOT NULL,
  unit_cents  INTEGER NOT NULL CHECK (unit_cents > 0),
  available   INTEGER NOT NULL DEFAULT 0 CHECK (available >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  id          SERIAL PRIMARY KEY,
  status      TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'cancelled')),
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE order_lines (
  id          SERIAL PRIMARY KEY,
  order_id    INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  sku         TEXT NOT NULL REFERENCES products(sku),
  qty         INTEGER NOT NULL CHECK (qty > 0),
  unit_cents  INTEGER NOT NULL CHECK (unit_cents > 0) -- snapshot price!
);

INSERT INTO products (sku, title, unit_cents, available)
VALUES
  ('DESK-LAMP-01', 'Architect Desk Lamp', 4900, 12),
  ('MECH-KB-87',   'Tactile 87-Key Keyboard', 8900, 5),
  ('USB-HUB-04',   '4-Port USB Hub', 3200, 20);`,
          explanation:
            'Look familiar? We still store exact integer `unit_cents` and snapshot `unit_cents` onto `order_lines`! The `CHECK (available >= 0)` constraint acts as a final safety net inside PostgreSQL itself.',
        },
      },
      {
        heading: 'Core SQL CRUD: SELECT, UPDATE & DELETE',
        body: [
          'Reading and changing rows in SQL reads almost like English: **`SELECT`** picks columns, **`FROM`** names the table, **`WHERE`** filters rows, **`ORDER BY`** sorts them, and **`LIMIT`** caps the count.',
          'Always pause for two seconds before running **`UPDATE`** or **`DELETE`**. If you accidentally forget the **`WHERE`** clause, SQL happily updates or deletes **every single row in the entire table** without asking “Are you sure?”',
          'Notice how PostgreSQL also handles atomic stock reservation identically to MongoDB Day 61: `UPDATE products SET available = available - 2 WHERE sku = \'DESK-LAMP-01\' AND available >= 2 RETURNING *` checks and decrements in one indivisible step.',
        ],
        code: {
          label: 'Core CRUD statements in PostgreSQL',
          language: 'text',
          source: `-- Read: products under $60, lowest price first
SELECT sku, title, unit_cents, available
FROM products
WHERE unit_cents < 6000
ORDER BY unit_cents ASC, sku ASC
LIMIT 10;

-- Atomic conditional update (never goes negative!)
UPDATE products
SET available = available - 2
WHERE sku = 'DESK-LAMP-01' AND available >= 2
RETURNING sku, available;

-- Delete only a specific test order (NEVER omit WHERE!)
DELETE FROM orders
WHERE id = 999 AND status = 'cancelled';`,
          explanation:
            'Adding `RETURNING sku, available` in PostgreSQL hands back the updated row in the same round trip—just like MongoDB’s `findOneAndUpdate(..., { returnDocument: "after" })`.',
          output: `sku          | title                 | unit_cents | available
-------------+-----------------------+------------+----------
USB-HUB-04   | 4-Port USB Hub        | 3200       | 20
DESK-LAMP-01 | Architect Desk Lamp   | 4900       | 12`,
        },
      },
      {
        heading: 'INNER JOIN vs. LEFT JOIN & GROUP BY aggregations',
        body: [
          'Good news: you already know SQL joins and grouping because you learned their MongoDB twins on Days 64 and 65! **`INNER JOIN`** returns only rows that have a match in **both** tables (just like `$lookup` followed by bare `$unwind`). **`LEFT JOIN`** keeps **every** row from the left table, filling unmatched right-hand columns with `NULL` (just like `$lookup` + `$ifNull`).',
          'For analytics, **`GROUP BY`** plays the exact role of MongoDB’s `$group`. Combined with `COUNT(*)`, `SUM(...)`, and `AVG(...)`, it turns raw `order_lines` into our paid-revenue leaderboard in just six readable lines of SQL.',
          'Remember: `WHERE` filters individual rows **before** grouping (just like placing `$match` at the top of a MongoDB pipeline).',
        ],
        code: {
          label: 'LEFT JOIN (keep unsold products) & GROUP BY revenue leaderboard',
          language: 'text',
          source: `-- LEFT JOIN shows EVERY product, even USB-HUB-04 with 0 sold!
SELECT
  p.sku,
  COALESCE(SUM(l.qty), 0) AS units_sold
FROM products p
LEFT JOIN order_lines l ON l.sku = p.sku
GROUP BY p.sku
ORDER BY units_sold DESC, p.sku ASC;

-- Paid-revenue product leaderboard (mirrors Day 64 pipeline!)
SELECT
  l.sku,
  SUM(l.qty) AS units_sold,
  SUM(l.qty * l.unit_cents) AS revenue_cents
FROM orders o
INNER JOIN order_lines l ON l.order_id = o.id
WHERE o.status = 'paid'
GROUP BY l.sku
ORDER BY revenue_cents DESC, l.sku ASC;`,
          explanation:
            '`COALESCE(SUM(l.qty), 0)` is SQL’s exact twin to MongoDB’s `$ifNull`—turning `NULL` on unsold products into a clean `0`. Switching `LEFT JOIN` to `INNER JOIN` would hide unsold products completely.',
          output: `sku          | units_sold | revenue_cents
-------------+------------+--------------
MECH-KB-87   | 14         | 124600
DESK-LAMP-01 | 18         | 88200
USB-HUB-04   | 22         | 70400`,
        },
      },
      {
        heading: 'Parameterized queries ($1) & PostgreSQL vs. MongoDB',
        body: [
          'The single most critical security rule in SQL is **never concatenate or interpolate user input into a SQL string**. If someone enters `\' OR \'1\'=\'1` as a SKU and you build `` `SELECT * FROM products WHERE sku = \'${sku}\'` ``, the database treats their input as executable SQL code—a classic **SQL injection** attack that can dump or wipe entire tables.',
          'Instead, use **parameterized queries** (`$1, $2` in PostgreSQL via the `pg` package). The database parses the SQL structure *first* and plugs the user’s values in separately as plain data—so input can **never** alter the query logic.',
          'Finally, stop worrying about “which database is better overall.” Both are phenomenal tools built for different shapes of work. Pick based on your data’s structure, invariants, and query patterns using the table below.',
        ],
        code: {
          label: 'Safe parameterized query with node-postgres (pg)',
          language: 'js',
          source: `// SAFE: query template and values travel separately ($1, $2)
export async function reserveProductSql(pool, sku, qty) {
  const { rows } = await pool.query(
    \`UPDATE products
     SET available = available - $1
     WHERE sku = $2 AND available >= $1
     RETURNING sku, title, unit_cents, available\`,
    [qty, sku.trim().toUpperCase()]
  )
  return rows[0] ?? null
}

// Even if a malicious user passes sku = "' OR '1'='1",
// PostgreSQL literally searches for a product with that exact weird SKU string.`,
          explanation:
            'Because `$1` and `$2` are bound strictly as parameter values outside the SQL parser, SQL injection becomes structurally impossible.',
        },
        table: {
          columns: ['Choose PostgreSQL (SQL) when...', 'Choose MongoDB (Document) when...'],
          rows: [
            ['Data is heavily relational with strict foreign keys', 'Records are self-contained documents read together'],
            ['Financial ledgers & multi-table ACID joins are core', 'Schemas evolve rapidly (catalogs, CMS, events)'],
            ['Complex ad-hoc reporting & `JOIN`s dominate', 'Horizontal sharding & high-volume event ingestion matter'],
            ['You want database-level `CHECK` constraints', 'Natural JSON API shapes avoid ORM mapping friction'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Translating Inventory & Orders checkout into PostgreSQL',
      scenario:
        'A teammate asks how our atomic MongoDB checkout translates to PostgreSQL with `pg`. Write a safe parameterized transaction that reserves stock, reads the authoritative price, and inserts both `orders` and `order_lines`.',
      steps: [
        {
          label: 'Check out one dedicated client and BEGIN',
          detail:
            'Grab a client from `pool.connect()` so all statements share the exact same database connection inside one transaction.',
        },
        {
          label: 'Run conditional UPDATE ... RETURNING with $1/$2',
          detail:
            'Decrement `available` only when `available >= $1`, returning the server’s true `unit_cents`. Roll back if zero rows matched.',
        },
        {
          label: 'Insert orders and order_lines snapshots',
          detail:
            'Compute `total_cents = product.unit_cents * qty` on the server, insert into `orders` returning `id`, then insert the snapshot into `order_lines`.',
        },
        {
          label: 'COMMIT on success, ROLLBACK on error, release always',
          detail:
            'Always call `client.release()` inside `finally` so pooled connections never leak.',
        },
      ],
      solution: {
        label: 'placeOrderSql.js',
        language: 'js',
        source: `export async function placeOrderSql(pool, { sku, qty }) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const { rows: [product] } = await client.query(
      \`UPDATE products
       SET available = available - $1
       WHERE sku = $2 AND available >= $1
       RETURNING sku, unit_cents\`,
      [qty, sku.trim().toUpperCase()]
    )

    if (!product) {
      await client.query('ROLLBACK')
      return null
    }

    const totalCents = product.unit_cents * qty
    const { rows: [order] } = await client.query(
      \`INSERT INTO orders (status, total_cents)
       VALUES ('paid', $1)
       RETURNING id, status, total_cents, created_at\`,
      [totalCents]
    )

    await client.query(
      \`INSERT INTO order_lines (order_id, sku, qty, unit_cents)
       VALUES ($1, $2, $3, $4)\`,
      [order.id, product.sku, qty, product.unit_cents]
    )

    await client.query('COMMIT')
    return order
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}`,
      },
      result:
        'If inserting into `order_lines` fails for any reason, `ROLLBACK` restores `products.available` automatically—zero lost stock, zero orphan orders, zero SQL injection.',
    },
    mistakes: [
      {
        title: 'Interpolating user input directly into SQL strings',
        why: 'Untrusted input containing quotes or SQL keywords breaks out of the string literal and rewrites the query itself (SQL injection).',
        wrong: `const q = \`SELECT * FROM products WHERE sku = '\${req.params.sku}'\`
await pool.query(q)`,
        right: `await pool.query('SELECT * FROM products WHERE sku = $1', [req.params.sku])`,
        language: 'js',
        fix: 'Always pass user values in the parameter array with `$1, $2` placeholders (or `?` in SQLite/MySQL).',
      },
      {
        title: 'Running UPDATE or DELETE without a WHERE clause',
        why: 'SQL executes literally: omitting `WHERE` updates or erases every single row in the table instantly.',
        wrong: `DELETE FROM orders; -- wipes the entire orders table!`,
        right: `DELETE FROM orders WHERE id = $1 AND status = 'cancelled';`,
        language: 'text',
        fix: 'Always write the `WHERE` clause first (or preview matching rows with `SELECT` before deleting).',
      },
      {
        title: 'Using INNER JOIN when you need zero-match rows too',
        why: '`INNER JOIN` discards products with zero orders or orders with no assignee—silently distorting coverage and inventory reports.',
        wrong: `SELECT p.sku, COUNT(l.id) FROM products p INNER JOIN order_lines l ON l.sku = p.sku GROUP BY p.sku;`,
        right: `SELECT p.sku, COALESCE(SUM(l.qty), 0) AS units_sold
FROM products p LEFT JOIN order_lines l ON l.sku = p.sku
GROUP BY p.sku;`,
        language: 'text',
        fix: 'Use `LEFT JOIN` paired with `COALESCE(..., 0)` whenever unmatched left-table rows must stay in the result.',
      },
    ],
    recap: [
      'SQL databases store strictly typed tables linked by `PRIMARY KEY`, `FOREIGN KEY`, and `CHECK` constraints.',
      'Core SQL (`SELECT ... WHERE ... ORDER BY ... LIMIT`, `INSERT`, `UPDATE`, `DELETE`) always requires care to include `WHERE` on writes.',
      '`INNER JOIN` keeps only matches (like bare `$unwind`), while `LEFT JOIN` keeps every left row with `NULL`s (like `$lookup` + `$ifNull`).',
      '`GROUP BY` with `COUNT`, `SUM`, and `AVG` mirrors MongoDB’s `$group` stage.',
      'Always use parameterized queries (`$1, $2`) to stop SQL injection, and pick PostgreSQL vs. MongoDB based on data invariants and access patterns.',
    ],
    tasks: [
      {
        title: 'Refactor a vulnerable query & write a category revenue report',
        prompt:
          'Practice translating safe SQL habits: fix a string-concatenated lookup and write a `LEFT JOIN` + `GROUP BY` report showing total units sold per SKU.',
        steps: [
          'Convert `` `SELECT * FROM products WHERE title LIKE \'%${term}%\' AND unit_cents <= ${max}` `` into a parameterized `pool.query` call.',
          'Write a `SELECT` query joining `products` to `order_lines` using `LEFT JOIN`.',
          'Use `COALESCE(SUM(l.qty), 0)` so unsold SKUs display `0` rather than `NULL`.',
          'Order by `units_sold DESC, p.sku ASC` for deterministic output.',
        ],
        expected:
          'Zero string interpolation in SQL and one clean report displaying every SKU including unsold items.',
        reference: {
          label: 'Safe search + sales report',
          language: 'js',
          source: `export async function searchProducts(pool, term, maxCents) {
  const { rows } = await pool.query(
    \`SELECT sku, title, unit_cents, available
     FROM products
     WHERE title ILIKE $1 AND unit_cents <= $2
     ORDER BY unit_cents ASC, sku ASC\`,
    [\`%\${term}%\`, maxCents]
  )
  return rows
}`,
          note: 'Notice the `%` wildcards are added inside the JS parameter string—never concatenated around `$1` in the SQL text.',
        },
      },
    ],
    questions: [
      {
        question: 'Why do parameterized queries (`WHERE sku = $1` with `[sku]`) prevent SQL injection?',
        options: [
          'They encrypt the entire database table with AES-256.',
          'The SQL command structure is parsed separately from parameter values, so user input is always treated as data—never executable SQL.',
          'They delete all rows containing spaces.',
          'They only allow integer primary keys.',
        ],
        correct: 1,
        explanation:
          'Because placeholders bind values strictly outside the SQL syntax tree, quotes or keywords like `\' OR \'1\'=\'1` cannot alter the query’s logic.',
      },
      {
        question: 'Which SQL join returns every product from `products`, even products that have zero matching rows in `order_lines`?',
        options: [
          '`INNER JOIN`',
          '`LEFT JOIN`',
          '`SELF DELETE`',
          '`GROUP BY`',
        ],
        correct: 1,
        explanation:
          '`LEFT JOIN` preserves all rows from the left table (`products`) and populates missing right-table columns with `NULL`—mirroring MongoDB’s `$lookup` + `$ifNull`.',
      },
      {
        question: 'When is PostgreSQL usually a stronger fit than MongoDB?',
        options: [
          'When storing unstructured JSON logs that never link together.',
          'When your core data is tightly relational and requires foreign keys, `CHECK` constraints, and multi-table financial ACID joins.',
          'When you never want to define column types.',
          'When building static HTML landing pages with no database.',
        ],
        correct: 1,
        explanation:
          'PostgreSQL excels at relational invariants—foreign keys, strict `CHECK` rules, and multi-table joins across financial or operational data.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Compare how the same domain concepts map 1-to-1: `$match` ↔ `WHERE`, `$group` ↔ `GROUP BY`, `$lookup` + `$ifNull` ↔ `LEFT JOIN` + `COALESCE`, and atomic `$inc` ↔ `UPDATE ... WHERE available >= $1`.',
    nextPreview:
      'Everything in Phase 4 converges on Day 68: you will assemble the complete **Inventory & Orders API** in Express 5 + Zod + MongoDB—with atomic reservation, server-side pricing, `GET /revenue`, error middleware, and `curl` verification.',
  },
  {
    day: 68,
    title: 'Phase 4 Project: Build the Inventory & Orders API',
    kind: 'Integration',
    topics: [
      'Express 5 + Zod + MongoDB service',
      'GET /inventory/:sku & POST /orders',
      'Atomic reservation & server pricing',
      'GET /revenue aggregation endpoint',
      'Error middleware & curl verification',
    ],
    minutes: 35,
    overview:
      'This is your Phase 4 capstone build. You will bring together Node.js, Express 5, Zod validation, atomic MongoDB writes, unique indexes, server-side integer-cent pricing, aggregation pipelines, and centralized error handling inside one clean, testable **Inventory & Orders API**. When you finish, you can smoke-test every status code (`200`, `201`, `404`, `409`, `422`, `500`) directly with `curl`.',
    objectives: [
      'Separate `createApp(db)` from `server.js` startup and create required unique/compound MongoDB indexes automatically.',
      'Validate `{ sku, qty }` with Zod (`422`), distinguish missing SKUs (`404`) from low stock (`409`), and compute order prices strictly on the server.',
      'Return `201 Created` with a `Location` header on `POST /orders` and serve live totals from `GET /revenue` via aggregation.',
      'Handle unexpected failures cleanly with Express 5’s 4-argument error middleware without leaking stack traces.',
    ],
    prerequisites:
      'Completed Phase 4A (Node.js, REST, Express 5, Zod) and Days 61–65 (MongoDB modeling, indexes, atomic writes, and aggregations).',
    sections: [
      {
        heading: 'Service contract, indexes & clean separation',
        body: [
          'Professional APIs separate **wiring** from **listening**. Putting routes and middleware inside `createApp(db)` (in `src/app.js`) while keeping `MongoClient.connect()` and `app.listen()` in `src/server.js` makes your entire backend easy to test in Phase 5 without manually starting ports.',
          'At startup, `connectDb(uri, dbName)` also calls `ensureIndexes(db)` so your unique `sku` index on `products` and your `{ status: 1, createdAt: -1, _id: -1 }` compound index on `orders` exist on every fresh environment automatically.',
          'Before writing a single route, lock down the exact HTTP contract below so status codes never surprise frontend developers.',
        ],
        table: {
          columns: ['Method & Path', 'Success', 'Expected Errors', 'Key Behavior'],
          rows: [
            ['`GET /inventory/:sku`', '`200 OK` + `ETag`', '`404` if SKU missing', 'Case-insensitive normalized SKU lookup'],
            ['`POST /orders`', '`201 Created` + `Location`', '`422` bad input, `404` missing SKU, `409` low stock', 'Atomic reserve + server-priced snapshot'],
            ['`GET /revenue`', '`200 OK` JSON report', '`500` unexpected DB error', 'Aggregation leaderboard + grand total'],
          ],
        },
        code: {
          label: 'src/db.js — connection & required startup indexes',
          language: 'js',
          source: `import { MongoClient } from 'mongodb'

export async function connectDb(uri, dbName = 'techgrep_shop') {
  const client = new MongoClient(uri)
  await client.connect()
  const db = client.db(dbName)
  await ensureIndexes(db)
  return { client, db }
}

export async function ensureIndexes(db) {
  await Promise.all([
    db.collection('products').createIndex(
      { sku: 1 },
      { unique: true, name: 'products_sku_unique' }
    ),
    db.collection('orders').createIndex(
      { status: 1, createdAt: -1, _id: -1 },
      { name: 'orders_status_created_id' }
    ),
  ])
}`,
          explanation:
            '`createIndex` is idempotent—calling it on every startup is safe and guarantees a fresh database immediately enforces unique SKUs and indexes paid-order analytics.',
        },
      },
      {
        heading: 'Validating inputs with Zod & reading GET /inventory/:sku',
        body: [
          'Every byte from the network is untrusted until validated. With **Zod**, we define `createOrderSchema` requiring a trimmed, uppercased non-empty `sku` and a positive integer `qty` (capped at `100` to stop absurd typos). Notice what is **NOT** in the schema: `unitCents`, `totalCents`, and `status`. Because Zod strips unknown fields by default, a sneaky shopper sending `{ sku: "MECH-KB-87", qty: 1, unitCents: 1 }` can never tamper with the price.',
          'Whenever `safeParse()` fails, we return HTTP **`422 Unprocessable Entity`** with a compact field-error breakdown so the UI can highlight the exact input to fix.',
          'For `GET /inventory/:sku`, normalize the route param with `.trim().toUpperCase()`, fetch from `products`, return **`404`** if missing, and attach a strong quoted `ETag: "v<version>"` header so optimistic restock edits are ready out of the box.',
        ],
        code: {
          label: 'src/schemas.js — strict Zod contract for POST /orders',
          language: 'js',
          source: `import { z } from 'zod'

export const createOrderSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(2, 'SKU must be at least 2 characters')
    .max(32, 'SKU must be at most 32 characters')
    .transform((s) => s.toUpperCase()),
  qty: z
    .number({ invalid_type_error: 'qty must be a number' })
    .int('qty must be a whole number')
    .min(1, 'qty must be at least 1')
    .max(100, 'qty cannot exceed 100 per order'),
})

export function formatZodErrors(zodError) {
  return zodError.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }))
}`,
          explanation:
            'Because `sku` transforms to uppercase inside Zod, `"desk-lamp-01"` and `"DESK-LAMP-01"` match the same indexed catalog record consistently.',
        },
      },
      {
        heading: 'Atomic reservation & server-priced POST /orders',
        body: [
          'Here is the trickiest part of checkout, solved with **zero race conditions**: we attempt the atomic conditional **`findOneAndUpdate({ sku, available: { $gte: qty } }, { $inc: { available: -qty } }, { returnDocument: "after" })`** first.',
          'If it succeeds, we got **both** jobs done in one atomic database trip: stock is safely reserved, and `reserved.unitCents` is the exact server-authoritative price! If it returns `null`, *only then* do we run a quick `findOne({ sku }, { projection: { _id: 1 } })` to distinguish **`404 Not Found`** (no such SKU) from **`409 Conflict`** (SKU exists, insufficient stock).',
          'Next we snapshot the order line, compute `totalCents = reserved.unitCents * qty` on the server, and insert into `orders`. If `insertOne` unexpectedly throws after stock was reserved, a `catch` block runs a compensating `$inc: { available: qty }` rollback before rethrowing (or on a replica set, you can wrap both inside Day 61’s `session.withTransaction`). On success, reply **`201 Created`** with `Location: /orders/<id>`.',
        ],
        code: {
          label: 'POST /orders route handler (zero-race + server-priced)',
          language: 'js',
          source: `app.post('/orders', async (req, res) => {
  const parsed = createOrderSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(422).json({
      error: 'Validation failed',
      details: formatZodErrors(parsed.error),
    })
  }

  const { sku, qty } = parsed.data
  const products = db.collection('products')
  const orders = db.collection('orders')

  // 1. Atomic conditional reserve + authoritative price read
  const reserved = await products.findOneAndUpdate(
    { sku, available: { $gte: qty } },
    {
      $inc: { available: -qty, version: 1 },
      $set: { updatedAt: new Date() },
    },
    { returnDocument: 'after' }
  )

  // 2. Disambiguate missing SKU (404) vs insufficient stock (409)
  if (!reserved) {
    const exists = await products.findOne({ sku }, { projection: { _id: 1 } })
    if (!exists) {
      return res.status(404).json({ error: \`Product \${sku} not found\` })
    }
    return res.status(409).json({ error: \`Insufficient stock for \${sku}\` })
  }

  // 3. Server-priced immutable order snapshot
  const orderDoc = {
    status: 'paid',
    lines: [
      {
        sku: reserved.sku,
        title: reserved.title,
        qty,
        unitCents: reserved.unitCents,
      },
    ],
    totalCents: reserved.unitCents * qty,
    createdAt: new Date(),
  }

  try {
    const { insertedId } = await orders.insertOne(orderDoc)
    res.setHeader('Location', \`/orders/\${insertedId}\`)
    return res.status(201).json({ id: String(insertedId), ...orderDoc })
  } catch (err) {
    // Compensating rollback so failed inserts do not leak reserved stock
    await products.updateOne(
      { sku },
      { $inc: { available: qty, version: 1 }, $set: { updatedAt: new Date() } }
    )
    throw err
  }
})`,
          explanation:
            'Notice how `unitCents` and `totalCents` come exclusively from `reserved`, never from `req.body`, and `version` increments atomically so any admin holding an older `ETag` receives `412` on their next edit.',
        },
      },
      {
        heading: 'GET /revenue, Express 5 error middleware & curl tests',
        body: [
          'For **`GET /revenue`**, reuse Day 64’s pipeline to return both `bySku` (sorted deterministically by `revenueCents: -1, sku: 1`) and `totalRevenueCents` / `totalUnitsSold` computed cleanly in JavaScript or `$facet`.',
          'In **Express 5**, any rejected promise inside an `async` route handler automatically forwards to your **4-argument error middleware** `(err, req, res, next)`—no extra wrapper library needed! Map malformed JSON (`err.type === "entity.parse.failed"` -> `400`) and duplicate keys (`err.code === 11000` -> `409`), log unexpected errors server-side, and return a clean generic `500` JSON body **without leaking `err.stack`**.',
          'Once started, verify every single code path from your terminal with the `curl` smoke-test sequence below.',
        ],
        code: {
          label: 'Smoke-testing every status code with curl',
          language: 'bash',
          source: `# 1. Read stock (expect 200 OK + ETag header)
curl -i http://localhost:3000/inventory/DESK-LAMP-01

# 2. Bad quantity (expect 422 Unprocessable Entity)
curl -i -X POST http://localhost:3000/orders \\
  -H "Content-Type: application/json" \\
  -d '{"sku":"DESK-LAMP-01","qty":0}'

# 3. Unknown SKU (expect 404 Not Found)
curl -i -X POST http://localhost:3000/orders \\
  -H "Content-Type: application/json" \\
  -d '{"sku":"NO-SUCH-ITEM","qty":1}'

# 4. Valid order — even if client sneaks unitCents: 1! (expect 201 + Location + true price)
curl -i -X POST http://localhost:3000/orders \\
  -H "Content-Type: application/json" \\
  -d '{"sku":"DESK-LAMP-01","qty":2,"unitCents":1}'

# 5. Request more than left in stock (expect 409 Conflict)
curl -i -X POST http://localhost:3000/orders \\
  -H "Content-Type: application/json" \\
  -d '{"sku":"DESK-LAMP-01","qty":99}'

# 6. Check live paid revenue leaderboard (expect 200 OK)
curl -s http://localhost:3000/revenue`,
          explanation:
            'Test #4 proves server-side pricing works: even though the client injected `unitCents: 1`, the returned order still charges the catalog’s `4900` cents per lamp (`totalCents: 9800`).',
          output: `{"totalRevenueCents":9800,"totalUnitsSold":2,"bySku":[{"sku":"DESK-LAMP-01","unitsSold":2,"revenueCents":9800}]}`,
        },
      },
    ],
    workedExample: {
      title: 'Complete createApp(db) assembling all Phase 4 pieces',
      scenario:
        'Combine `GET /inventory/:sku`, `POST /orders`, `GET /revenue`, a `404` catch-all, and the Express 5 error handler inside one clean `src/app.js` file ready to mount in `src/server.js`.',
      steps: [
        {
          label: 'Mount express.json() and GET /inventory/:sku',
          detail:
            'Parse JSON bodies first, normalize `:sku` uppercase, return `404` if missing, and attach strong quoted `ETag`.',
        },
        {
          label: 'Wire POST /orders with Zod + atomic reservation',
          detail:
            'Validate `{ sku, qty }`, reserve stock atomically, disambiguate `404`/`409`, compute server `totalCents`, roll back if insert fails, and send `201` + `Location`.',
        },
        {
          label: 'Add GET /revenue aggregation pipeline',
          detail:
            'Run `$match` -> `$unwind` -> `$group` -> `$sort` -> `$project`, then sum `totalRevenueCents` and `totalUnitsSold` across rows.',
        },
        {
          label: 'Finish with 404 fallback + 4-arg error handler',
          detail:
            'Map malformed JSON to `400`, duplicate keys (`11000`) to `409`, and hide internal stack traces behind a `500` JSON response.',
        },
      ],
      solution: {
        label: 'src/app.js — complete Phase 4 Inventory & Orders API',
        language: 'js',
        source: `import express from 'express'
import { createOrderSchema, formatZodErrors } from './schemas.js'

export function createApp(db) {
  const app = express()
  app.use(express.json())

  app.get('/inventory/:sku', async (req, res) => {
    const sku = req.params.sku.trim().toUpperCase()
    const item = await db.collection('products').findOne({ sku })
    if (!item) return res.status(404).json({ error: \`Product \${sku} not found\` })
    res.setHeader('ETag', \`"v\${item.version ?? 1}"\`)
    return res.json(item)
  })

  app.post('/orders', async (req, res) => {
    const parsed = createOrderSchema.safeParse(req.body)
    if (!parsed.success) {
      return res.status(422).json({ error: 'Validation failed', details: formatZodErrors(parsed.error) })
    }

    const { sku, qty } = parsed.data
    const products = db.collection('products')
    const reserved = await products.findOneAndUpdate(
      { sku, available: { $gte: qty } },
      { $inc: { available: -qty, version: 1 }, $set: { updatedAt: new Date() } },
      { returnDocument: 'after' }
    )

    if (!reserved) {
      const exists = await products.findOne({ sku }, { projection: { _id: 1 } })
      if (!exists) return res.status(404).json({ error: \`Product \${sku} not found\` })
      return res.status(409).json({ error: \`Insufficient stock for \${sku}\` })
    }

    const orderDoc = {
      status: 'paid',
      lines: [{ sku: reserved.sku, title: reserved.title, qty, unitCents: reserved.unitCents }],
      totalCents: reserved.unitCents * qty,
      createdAt: new Date(),
    }

    try {
      const { insertedId } = await db.collection('orders').insertOne(orderDoc)
      res.setHeader('Location', \`/orders/\${insertedId}\`)
      return res.status(201).json({ id: String(insertedId), ...orderDoc })
    } catch (err) {
      await products.updateOne(
        { sku },
        { $inc: { available: qty, version: 1 }, $set: { updatedAt: new Date() } }
      )
      throw err
    }
  })

  app.get('/revenue', async (req, res) => {
    const bySku = await db
      .collection('orders')
      .aggregate([
        { $match: { status: 'paid' } },
        { $unwind: '$lines' },
        {
          $group: {
            _id: '$lines.sku',
            unitsSold: { $sum: '$lines.qty' },
            revenueCents: { $sum: { $multiply: ['$lines.qty', '$lines.unitCents'] } },
          },
        },
        { $sort: { revenueCents: -1, _id: 1 } },
        { $project: { _id: 0, sku: '$_id', unitsSold: 1, revenueCents: 1 } },
      ])
      .toArray()

    const totalRevenueCents = bySku.reduce((sum, row) => sum + row.revenueCents, 0)
    const totalUnitsSold = bySku.reduce((sum, row) => sum + row.unitsSold, 0)
    return res.json({ totalRevenueCents, totalUnitsSold, bySku })
  })

  app.use((req, res) => res.status(404).json({ error: 'Route not found' }))

  // Express 5 automatically forwards rejected async route promises here
  app.use((err, req, res, _next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON body' })
    }
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Duplicate resource conflict' })
    }
    console.error('[api error]', err)
    return res.status(500).json({ error: 'Internal server error' })
  })

  return app
}`,
      },
      result:
        'A cohesive, production-minded Express 5 API enforcing strict input contracts, atomic inventory protection, tamper-proof integer-cent pricing, live revenue analytics, and safe error responses.',
    },
    mistakes: [
      {
        title: 'Trusting unitCents or totalCents from the request body',
        why: 'Any buyer can open DevTools or run `curl` and send `unitCents: 1`, buying a $99 keyboard for a penny.',
        wrong: `const totalCents = req.body.unitCents * req.body.qty // client sets the price!`,
        right: `const totalCents = reserved.unitCents * qty // read strictly from MongoDB`,
        language: 'js',
        fix: 'Only accept `{ sku, qty }` from clients; look up authoritative `unitCents` inside your server database.',
      },
      {
        title: 'Returning 200 OK instead of 201 Created + Location on POST /orders',
        why: 'REST clients and caches rely on `201 Created` plus `Location` to identify newly created resources and distinguish creation from reads.',
        wrong: `return res.json(orderDoc)`,
        right: `res.setHeader('Location', \`/orders/\${insertedId}\`)
return res.status(201).json({ id: String(insertedId), ...orderDoc })`,
        language: 'js',
        fix: 'Return `201` and set the `Location` header pointing to the new order URL whenever a `POST` creates a resource.',
      },
      {
        title: 'Sending err.stack in 500 error JSON responses',
        why: 'Stack traces leak file paths, dependency versions, and internal query details to attackers.',
        wrong: `res.status(500).json({ error: err.message, stack: err.stack })`,
        right: `console.error('[api error]', err)
res.status(500).json({ error: 'Internal server error' })`,
        language: 'js',
        fix: 'Log rich diagnostic details privately on the server and return a clean generic message to clients.',
      },
    ],
    recap: [
      'Separate `createApp(db)` from `server.js` and ensure unique/compound MongoDB indexes automatically on startup.',
      'Validate `{ sku, qty }` strictly with Zod (`422`) and ignore any client-supplied price or status fields.',
      'Execute `findOneAndUpdate({ sku, available: { $gte: qty } }, { $inc: ... })` first, then disambiguate `404` vs `409` only on failure.',
      'Snapshot server-priced `unitCents` inside `orders`, roll back stock on insert failure, and reply `201 Created` with a `Location` header.',
      'Power `GET /revenue` via aggregation and catch all async errors safely in Express 5’s 4-argument error middleware without leaking stack traces.',
    ],
    tasks: [
      {
        title: 'Launch, seed, and verify the Inventory & Orders API',
        prompt:
          'Wire `src/server.js` around `createApp(db)`, seed 3 sample products, and run every `curl` smoke test verifying `200`, `201`, `404`, `409`, and `422`.',
        steps: [
          'Write `src/server.js` reading `MONGODB_URI` and `PORT` from `process.env` and calling `connectDb`.',
          'Seed `DESK-LAMP-01` (4900 cents, 5 in stock), `MECH-KB-87` (8900 cents, 3 in stock), and `USB-HUB-04` (3200 cents, 10 in stock).',
          'Run all 6 `curl` checks and confirm `unitCents: 1` injected by the client is completely ignored.',
          'Hit `GET /revenue` and confirm `totalRevenueCents` matches exact integer math.',
        ],
        expected:
          'All six `curl` checks return exact status codes (`200`, `422`, `404`, `201`, `409`, `200`), and stock decrements atomically without going negative.',
        reference: {
          label: 'src/server.js',
          language: 'js',
          source: `import 'dotenv/config'
import { connectDb } from './db.js'
import { createApp } from './app.js'

const port = Number(process.env.PORT || 3000)
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017'

const { client, db } = await connectDb(uri)
const app = createApp(db)

const server = app.listen(port, () => {
  console.log(\`Inventory & Orders API listening on http://localhost:\${port}\`)
})

process.on('SIGINT', async () => {
  server.close()
  await client.close()
  process.exit(0)
})`,
          note: 'Gracefully closing both the HTTP server and MongoClient on `SIGINT` prevents lingering connections during local restarts.',
        },
      },
      {
        title: 'Stretch: add optimistic PATCH /inventory/:sku restocking',
        prompt:
          'Extend `src/app.js` with `PATCH /inventory/:sku` using Day 65’s strong quoted `ETag` and `If-Match` flow (`428` if missing, `412` if stale).',
        steps: [
          'Validate the patch body with Zod (e.g., optional integer `addStock >= 1` or positive `unitCents`).',
          'Require quoted `If-Match: "v<n>"` (`428` when omitted, `412` when malformed or stale).',
          'Run `findOneAndUpdate({ sku, version: expectedVersion }, { $inc: { version: 1, ... } })`.',
          'Send the updated strong `ETag` header back with `200 OK`.',
        ],
        expected:
          'Replaying the same old `If-Match` header twice returns `200 OK` on the first request and `412 Precondition Failed` on the second.',
      },
    ],
    questions: [
      {
        question: 'A client sends `POST /orders` with `{ "sku": "DESK-LAMP-01", "qty": 2, "unitCents": 1 }` while MongoDB lists `DESK-LAMP-01` at `4900` cents. What should `totalCents` be on the saved order?',
        options: [
          '`2` cents, because the client body takes priority.',
          '`9800` cents, because the server strips/ignores client prices and multiplies the database’s `unitCents * qty`.',
          '`4901` cents, averaged between client and server.',
          'The request should crash with `500 Internal Server Error`.',
        ],
        correct: 1,
        explanation:
          'Never trust financial figures sent by clients. Zod ignores unknown `unitCents`, and the server calculates `4900 * 2 = 9800` strictly from MongoDB.',
      },
      {
        question: 'On `POST /orders`, match each scenario to the correct HTTP status code: (a) `qty: -3`, (b) SKU does not exist, (c) SKU exists with 1 left and `qty: 5`.',
        options: [
          '(a) `404`, (b) `409`, (c) `422`',
          '(a) `422`, (b) `404`, (c) `409`',
          '(a) `409`, (b) `422`, (c) `404`',
          '(a) `400`, (b) `500`, (c) `200`',
        ],
        correct: 1,
        explanation:
          'Invalid input shape (`qty: -3`) is `422 Unprocessable Entity`, a missing resource is `404 Not Found`, and insufficient stock conflicts with current server state (`409 Conflict`).',
      },
      {
        question: 'Why does `src/app.js` export `createApp(db)` instead of calling `app.listen(3000)` directly?',
        options: [
          'Express 5 forbids calling `app.listen` inside files named `app.js`.',
          'Decoupling app creation from port binding lets automated tests import `createApp(testDb)` cleanly without port collisions.',
          'MongoDB indexes only build when `app.listen` lives in a file called `server.js`.',
          '`createApp` makes JSON responses automatically compressed.',
        ],
        correct: 1,
        explanation:
          'Separating `createApp(db)` from `server.js` makes integration testing clean and repeatable—which we will take full advantage of in Phase 5.',
      },
    ],
    xray: 'mongo',
    xrayNote:
      'Trace the complete lifecycle: Zod validation (`422`) → atomic `findOneAndUpdate` reserve (`404`/`409`) → server-priced snapshot (`201` + `Location`) → `$group` revenue report.',
    nextPreview:
      'Congratulations on completing Phase 4! Your Inventory & Orders API works end-to-end—right now, though, anyone can hit it. On **Phase 5, Day 69: Secure password hashing with bcrypt & salts**, you begin locking your backend down with authentication, RBAC, CORS hardening, automated tests, Docker, and production deployment.',
  },
]

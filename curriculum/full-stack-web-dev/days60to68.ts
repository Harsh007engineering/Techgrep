import type { Lesson } from '../../src/types'

export const days60to68: Lesson[] = [
  {
    day: 60,
    title: 'Cursor (Keyset) Pagination for Changing Feeds',
    kind: 'Concept',
    topics: ['Cursor Pagination', 'Keyset Queries', 'Lookahead limit + 1', 'Query Validation', 'Feed Stability'],
    minutes: 25,
    overview:
      'Offset pagination—skipping N items to grab page 2—breaks the moment new items arrive in a live feed. Rows shift downward, causing users to see duplicates or skip posts entirely. Cursor (keyset) pagination anchors every next page to the last item’s ordered key instead of a fragile row number, keeping feeds accurate even while new data streams in.',
    objectives: [
      'Explain why offset/page-number pagination duplicates or skips items when new rows are inserted',
      'Query descending feeds using an exclusive cursor boundary (id < before)',
      'Use the limit + 1 lookahead trick to compute { items, next } without counting the whole dataset',
      'Validate query integer bounds (limit and before) and return 400 for invalid input',
    ],
    prerequisites: 'Days 55 and 59 (Express req.query, HTTP status codes, validating untrusted inputs).',
    sections: [
      {
        heading: 'Why Offset Pagination Fails on Live Feeds',
        body: [
          'Suppose a feed holds IDs [10, 8, 7, 4, 1] newest-first. Page 1 requests offset=0, limit=2 and receives [10, 8]. Before the reader clicks "Next", a new post with ID 14 arrives at the top: [14, 10, 8, 7, 4, 1].',
          'Now page 2 asks for offset=2, limit=2. Position 2 is no longer 7—it is 8! The reader sees 8 a second time. Conversely, if item 10 were deleted before page 2 loaded, item 7 would shift into index 1 and be silently skipped forever.',
          'Deep offsets are also slow in real databases: skipping 50,000 rows often forces the database to walk and discard all 50,000 entries before returning 20.',
        ],
        table: {
          columns: ['Behavior', 'Offset pagination (?offset=2)', 'Cursor pagination (?before=8)'],
          rows: [
            ['New row inserted at top', 'Shifts indexes; repeats item 8', 'Still starts at item 7 (no duplicate)'],
            ['Row deleted above page', 'Shifts indexes; skips item 7', 'Still starts at item 7 (no skip)'],
            ['Cursor row itself deleted', 'N/A', 'id < 8 still yields [7, 4] safely'],
            ['Database efficiency', 'Scans and discards skipped rows', 'Seeks directly using an index on the key'],
          ],
        },
      },
      {
        heading: 'Exclusive Boundaries: id < before',
        body: [
          'Cursor pagination replaces row counts with a value boundary from the last item already delivered. When page 1 returns [{ id: 10 }, { id: 8 }], the cursor is next: 8.',
          'Page 2 sends ?before=8. Using a strict less-than filter (r.id < before) guarantees item 8 is never replayed, while every older item below 8 remains eligible—even if item 14 arrived at the top or item 8 itself was deleted afterward. For the very first page when before is omitted, defaulting before to Number.MAX_SAFE_INTEGER keeps one unified code path.',
          'If your real-world sort key is a timestamp where two rows can tie, combine it with a unique secondary key (such as created_at plus id) so the cursor always breaks ties deterministically.',
        ],
      },
      {
        heading: 'The limit + 1 Lookahead Trick',
        body: [
          'How do you know whether to return next: 8 or next: null without running a second expensive COUNT(*) query? Fetch one extra row: slice(0, limit + 1) (or .limit(limit + 1) in SQL/MongoDB).',
          'If the query returns more than limit rows, another page definitely exists—discard the extra row from items and set next to items.at(-1).id. Notice the cursor points to the last item actually returned, NOT the lookahead row, so that lookahead row appears first on the next request. If rows.length <= limit, you reached the end and return next: null.',
        ],
        code: {
          label: 'Keyset slicing with lookahead',
          language: 'js',
          source: `const rows = feed
  .filter((r) => r.id < before)
  .sort((a, b) => b.id - a.id)
  .slice(0, limit + 1)

const items = rows.slice(0, limit)
const next = rows.length > limit ? items.at(-1).id : null`,
          explanation:
            'If limit is 2 and 3 rows match, items holds the first 2 rows, and next holds the 2nd row’s id. The 3rd row stays ready for the next request.',
        },
      },
      {
        heading: 'Validating Query Parameters Safely',
        body: [
          'Values in req.query arrive as strings. Calling Number("oops") gives NaN, Number("1.2") gives a float, and Number("-2") gives a negative cursor. Checking Number.isSafeInteger() alongside explicit bounds (limit between 1 and 3, before >= 1) catches every bad query string cleanly and returns 400 before reading the dataset.',
          'In public APIs, teams often encode cursors as opaque base64url strings so clients pass next back verbatim without coupling themselves to raw numeric database IDs.',
        ],
      },
    ],
    workedExample: {
      title: 'Switching a Live Feed from Offset to Cursor Pagination',
      scenario:
        'GET /feed currently slices the array by offset and returns { items, next: offset + limit }, duplicating rows whenever a new item is pushed. Refactor it to return descending id order with optional positive integer before, limit 1–3 (default 2), and 400 on invalid parameters.',
      steps: [
        {
          label: 'Parse and validate limit and before',
          detail: 'Default limit to 2 and before to Number.MAX_SAFE_INTEGER. Reject floats, NaN, non-positive values, or limit > 3 with 400.',
          code: `const limit = Number(req.query.limit ?? 2)
const before = Number(req.query.before ?? Number.MAX_SAFE_INTEGER)
if (
  !Number.isSafeInteger(limit) || limit < 1 || limit > 3 ||
  !Number.isSafeInteger(before) || before < 1
) {
  return res.sendStatus(400)
}`,
          language: 'js',
        },
        {
          label: 'Filter strictly below before and sort descending',
          detail: 'filter() creates a fresh array so sort() never mutates the shared feed store.',
          code: `const rows = feed
  .filter((r) => r.id < before)
  .sort((a, b) => b.id - a.id)
  .slice(0, limit + 1)`,
          language: 'js',
        },
        {
          label: 'Trim to limit and compute next',
          detail: 'Set next to the last returned item’s id only when the lookahead row proves more items remain.',
          code: `const items = rows.slice(0, limit)
const next = rows.length > limit ? items.at(-1).id : null
res.json({ items, next })`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Cursor-paginated GET /feed',
        language: 'js',
        source: `import express from 'express'

const app = express()
export const feed = [10, 8, 7, 4, 1].map((id) => ({ id }))

app.get('/feed', (req, res) => {
  const limit = Number(req.query.limit ?? 2)
  const before = Number(req.query.before ?? Number.MAX_SAFE_INTEGER)
  if (
    !Number.isSafeInteger(limit) || limit < 1 || limit > 3 ||
    !Number.isSafeInteger(before) || before < 1
  ) {
    return res.sendStatus(400)
  }

  const rows = feed
    .filter((r) => r.id < before)
    .sort((a, b) => b.id - a.id)
    .slice(0, limit + 1)

  const items = rows.slice(0, limit)
  const next = rows.length > limit ? items.at(-1).id : null
  res.json({ items, next })
})

export default app`,
      },
      result:
        'GET /feed returns { items: [{ id: 10 }, { id: 8 }], next: 8 }. After pushing { id: 14 }, GET /feed?before=8&limit=2 still returns { items: [{ id: 7 }, { id: 4 }], next: 4 }. Requesting ?before=6&limit=3 returns [{ id: 4 }, { id: 1 }] with next: null. Invalid values like limit=0 or before=oops return 400.',
    },
    mistakes: [
      {
        title: 'Using <= instead of < for the cursor filter',
        why: 'Because next is the last item already delivered, <= repeats that exact boundary item at the top of the next page.',
        wrong: `const rows = feed.filter((r) => r.id <= before)`,
        right: `const rows = feed.filter((r) => r.id < before)`,
        language: 'js',
        fix: 'Use an exclusive comparison (id < before) so already-seen items never repeat.',
      },
      {
        title: 'Setting next to the lookahead row’s id',
        why: 'With an exclusive < cursor, pointing next to the unseen lookahead row skips that row on the next request.',
        wrong: `const next = rows.length > limit ? rows.at(-1).id : null`,
        right: `const items = rows.slice(0, limit)
const next = rows.length > limit ? items.at(-1).id : null`,
        language: 'js',
        fix: 'Always derive next from the last item actually included in items (items.at(-1).id).',
      },
      {
        title: 'Sorting the backing array in place',
        why: 'Calling feed.sort() directly mutates global state; calling filter() first produces a new array copy safely.',
        wrong: `const rows = feed.sort((a, b) => b.id - a.id).filter((r) => r.id < before)`,
        right: `const rows = feed.filter((r) => r.id < before).sort((a, b) => b.id - a.id)`,
        language: 'js',
        fix: 'Filter into a fresh array before sorting so shared storage order stays untouched.',
      },
    ],
    recap: [
      'Offset pagination breaks on changing feeds because inserts and deletes shift item indexes between requests.',
      'Keyset/cursor pagination anchors each page to an exclusive key boundary (id < before) in a deterministic sort order.',
      'Fetching limit + 1 rows reveals whether another page exists without executing a full dataset count.',
      'Point next to the last delivered item (items.at(-1).id), or null when no lookahead row came back.',
      'Validate limit and cursor strings with Number.isSafeInteger() and explicit bounds before querying.',
    ],
    tasks: [
      {
        title: 'Reject empty query strings like ?before=',
        prompt:
          'Notice a subtle JavaScript quirk: Number("") evaluates to 0, while Number("   ") is also 0! Verify that ?before= and ?limit= both return 400 and handle repeated query keys safely.',
        steps: [
          'Read const rawLimit = req.query.limit and const rawBefore = req.query.before.',
          'When defined, verify typeof raw === "string" && /^\\d+$/.test(raw) before calling Number(raw).',
          'Check bounds (1 <= limit <= 3 and before >= 1) with Number.isSafeInteger().',
          'Test ?before=, ?limit=1.5, and ?limit=2&limit=3.',
        ],
        expected:
          'Every blank, decimal, negative, alphabetic, or repeated query parameter returns 400 Bad Request.',
        reference: {
          label: 'Strict integer query parser',
          language: 'js',
          source: `function parsePosInt(raw, fallback) {
  if (raw === undefined) return fallback
  if (typeof raw !== 'string' || !/^\\d+$/.test(raw)) return null
  const n = Number(raw)
  return Number.isSafeInteger(n) && n >= 1 ? n : null
}

// Inside route:
const limit = parsePosInt(req.query.limit, 2)
const before = parsePosInt(req.query.before, Number.MAX_SAFE_INTEGER)
if (limit === null || limit > 3 || before === null) {
  return res.sendStatus(400)
}`,
          note: 'Using /^\\d+$/ rejects "1.0", "1e2", "", whitespace, and arrays produced by repeated keys.',
        },
      },
    ],
    questions: [
      {
        question: 'A newer post arrives above page 1 (which returned IDs 10 and 8). Which filter prevents duplicates on page 2 when before=8?',
        options: ['id <= before', 'id < before', 'offset = 2', 'id !== 10'],
        correct: 1,
        explanation:
          'The cursor marks the last item already seen. An exclusive id < before filter guarantees item 8 is not returned again even when newer items appear above it.',
      },
      {
        question: 'Why does keyset pagination fetch limit + 1 rows instead of just limit rows?',
        options: [
          'To reserve an extra backup row in case one is deleted',
          'To discover whether another page exists without counting the entire dataset',
          'Because JavaScript slice() ignores the last element',
          'To sort ascending and descending simultaneously',
        ],
        correct: 1,
        explanation:
          'If limit + 1 rows come back, you return only the first limit items and know for certain there is at least one more row for the next page.',
      },
      {
        question: 'If feed has 3 rows [7, 4, 1], limit is 2, and before is 8, what should next be?',
        options: ['7', '4', '1', 'null'],
        correct: 1,
        explanation:
          'The lookahead returns [7, 4, 1] (length 3 > 2). items is [7, 4], and next is items.at(-1).id, which is 4—leaving row 1 for the next page.',
      },
    ],
    nextPreview:
      'In Day 61, you switch from HTTP mechanics to MongoDB data modeling—deciding when to embed immutable snapshots versus referencing live entities.',
    xray: 'http',
    xrayNote:
      'Trace GET /feed?limit=2 in the HTTP tracer and follow query parameters entering the handler before data filtering runs.',
  },
  {
    day: 61,
    title: 'MongoDB Data Modeling: Embedding vs. Referencing',
    kind: 'Concept',
    topics: ['MongoDB', 'Data Modeling', 'Embedding vs Referencing', 'Immutable Snapshots', 'Integer Cents'],
    minutes: 25,
    overview:
      'MongoDB is a document database: instead of splitting every entity across rigid tables, it stores rich JSON-like documents (BSON under the hood). That flexibility raises your most important modeling question—should data live inside the parent document (embedding) or in its own collection linked by ID (referencing)? Getting this wrong turns yesterday’s invoice into today’s altered price.',
    objectives: [
      'Choose between embedding bounded snapshots and referencing independently changing entities',
      'Model immutable purchase line items so catalog price edits never alter past orders',
      'Store money as integer cents rather than floating-point dollars',
      'Validate purchase quantities strictly and throw RangeError before creating an order',
    ],
    prerequisites: 'JavaScript objects, map/reduce, immutability, and basic database concepts.',
    sections: [
      {
        heading: 'Embedding vs. Referencing: The Core Trade-off',
        body: [
          'In a document database, related data can sit right inside a document as nested objects or arrays (embedding), or live in another collection linked by an ID (referencing). Neither is universally better—model around how data is read, owned, and updated.',
          'Embed data when it belongs strictly to one parent, has a bounded size, is read together with the parent, or represents a historical snapshot that must never change. Reference data when it is shared across many documents, updated independently (like a customer’s email or shipping address), or could grow without bound (MongoDB caps a single document at 16 MB).',
        ],
        table: {
          columns: ['Data', 'Strategy', 'Why'],
          rows: [
            ['Order line items (sku, unitCents, qty)', 'Embed snapshot', 'Bounded per order, always read together, price must freeze at checkout'],
            ['Customer profile (name, email, address)', 'Reference (customerId)', 'Changes independently; copying into every order creates stale duplicates and privacy sprawl'],
            ['Live product catalog description', 'Reference (sku / id)', 'Editors update descriptions in one place'],
            ['Unbounded activity logs / comments', 'Separate collection (ref)', 'Can exceed 16 MB document limit if embedded forever'],
          ],
        },
      },
      {
        heading: 'Why Historical Facts Need Fresh Snapshots',
        body: [
          'Suppose an order stores only { productId: "ink", qty: 2 }—or worse, keeps a live JavaScript reference to the product object. Next week, an editor raises the price of ink from $4.90 to $9.90. Suddenly, last month’s invoice reports double the amount the customer actually paid!',
          'A reference links two records; it does not remember what the target looked like in the past. When constructing an order, copy only primitive purchase facts—sku, unitCents, and qty—into brand-new line objects. Keep customerId as a lightweight reference so you do not duplicate personal profile data across thousands of orders.',
        ],
        code: {
          label: 'Copying primitives breaks live object references',
          language: 'js',
          source: `const lines = cart.map(({ product, qty }) => {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError('Invalid quantity')
  }
  return { sku: product.sku, unitCents: product.unitCents, qty }
})`,
          explanation:
            'Even if product.unitCents mutates immediately after checkout, the newly created line object keeps the original checkout price.',
        },
      },
      {
        heading: 'Always Store Money as Integer Cents',
        body: [
          'JavaScript uses binary floating-point numbers (IEEE 754), where 0.1 + 0.2 evaluates to 0.30000000000000004. Adding up floats across invoice lines produces mysterious penny discrepancies.',
          'Store prices and totals as integer cents (490 instead of 4.90, 980 instead of 9.80). Integer arithmetic is exact up to Number.MAX_SAFE_INTEGER (over $90 trillion in cents), and converting to formatted currency happens strictly at the UI display layer.',
        ],
      },
    ],
    workedExample: {
      title: 'Modeling an Immutable Purchase Snapshot',
      scenario:
        'A naive order(customer, cart) function stores the entire customer object, keeps live cart/product references, and sets total to cart.length. Rebuild it to store customerId, embedded immutable lines { sku, unitCents, qty }, and exact total in integer cents—throwing RangeError for non-positive or fractional quantities.',
      steps: [
        {
          label: 'Validate each quantity and snapshot primitives',
          detail: 'Check Number.isInteger(qty) && qty > 0, throwing RangeError before returning anything.',
          code: `const lines = cart.map(({ product, qty }) => {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError('Invalid quantity')
  }
  return { sku: product.sku, unitCents: product.unitCents, qty }
})`,
          language: 'js',
        },
        {
          label: 'Compute exact total in cents',
          detail: 'Reduce over the snapshot lines multiplying unitCents by qty; an empty cart naturally totals 0.',
          code: `const total = lines.reduce((n, line) => n + line.unitCents * line.qty, 0)`,
          language: 'js',
        },
        {
          label: 'Reference the customer by ID only',
          detail: 'Return { customerId: customer.id, lines, total } without copying name, email, or other profile fields.',
          code: `return { customerId: customer.id, lines, total }`,
          language: 'js',
        },
      ],
      solution: {
        label: 'order(customer, cart)',
        language: 'js',
        source: `export function order(customer, cart) {
  const lines = cart.map(({ product, qty }) => {
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new RangeError('Invalid quantity')
    }
    return { sku: product.sku, unitCents: product.unitCents, qty }
  })
  const total = lines.reduce((n, line) => n + line.unitCents * line.qty, 0)
  return { customerId: customer.id, lines, total }
}`,
      },
      result:
        'Ordering 2 units of ink at 490 cents yields { customerId: 42, lines: [{ sku: "ink", unitCents: 490, qty: 2 }], total: 980 }. Raising product.unitCents to 990 afterward leaves the saved order untouched. Empty carts total 0; quantities 0, -1, and 1.2 throw RangeError.',
    },
    mistakes: [
      {
        title: 'Embedding the full customer object inside every order',
        why: 'Copying personal details into thousands of orders wastes storage, drifts out of date when a user updates their profile, and complicates GDPR/data-deletion workflows.',
        wrong: `return { customer, lines, total }`,
        right: `return { customerId: customer.id, lines, total }`,
        language: 'js',
        fix: 'Reference independently changing entities by their ID.',
      },
      {
        title: 'Retaining live product object references in lines',
        why: 'Future edits to product.unitCents silently rewrite historical invoices.',
        wrong: `return { customerId: customer.id, lines: cart, total }`,
        right: `const lines = cart.map(({ product, qty }) => ({
  sku: product.sku,
  unitCents: product.unitCents,
  qty,
}))`,
        language: 'js',
        fix: 'Construct brand-new objects containing only immutable primitive checkout values.',
      },
      {
        title: 'Accepting float or non-positive quantities',
        why: 'A negative quantity can subtract from an order total, turning a checkout into an accidental refund.',
        wrong: `if (qty === 0) throw new Error('bad qty')`,
        right: `if (!Number.isInteger(qty) || qty <= 0) throw new RangeError('Invalid quantity')`,
        language: 'js',
        fix: 'Require whole numbers strictly greater than zero and throw RangeError.',
      },
    ],
    recap: [
      'Embed bounded, owned data read together with its parent—especially point-in-time historical snapshots.',
      'Reference shared or independently changing entities (like customers) by ID to avoid stale duplicates.',
      'Copy primitive checkout facts (sku, unitCents, qty) so later catalog price changes never rewrite past invoices.',
      'Represent prices and totals as integer cents to eliminate floating-point rounding drift.',
      'Validate quantities with Number.isInteger(qty) && qty > 0 before constructing the order.',
    ],
    tasks: [
      {
        title: 'Include a line subtotal and frozen currency',
        prompt:
          'Extend each snapshot line with lineTotalCents (unitCents * qty) and include currency: "USD" at the order level while ensuring mutating the input cart array afterward has zero effect.',
        steps: [
          'Validate each item’s qty with Number.isInteger(qty) && qty > 0.',
          'Compute const lineTotalCents = product.unitCents * qty and embed it in each new line object.',
          'Sum line.lineTotalCents for total.',
          'Return { customerId: customer.id, currency: "USD", lines, total }.',
        ],
        expected:
          'Pushing a new item into cart or mutating product.unitCents after calling order() leaves the returned order unchanged.',
        reference: {
          label: 'Extended order snapshot',
          language: 'js',
          source: `export function orderWithTotals(customer, cart) {
  const lines = cart.map(({ product, qty }) => {
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new RangeError('Invalid quantity')
    }
    const lineTotalCents = product.unitCents * qty
    return { sku: product.sku, unitCents: product.unitCents, qty, lineTotalCents }
  })
  const total = lines.reduce((n, line) => n + line.lineTotalCents, 0)
  return { customerId: customer.id, currency: 'USD', lines, total }
}`,
          note: 'Storing lineTotalCents simplifies reporting later, as long as it is always computed server-side during checkout.',
        },
      },
    ],
    questions: [
      {
        question: 'If an invoice document stores only productId instead of unitCents, where does its historical price come from later?',
        options: [
          'MongoDB automatically keeps previous versions of referenced documents',
          'It is missing unless you also maintain a separate price-history ledger',
          'The customerId carries the original price',
          'The database infers it from _id timestamps',
        ],
        correct: 1,
        explanation:
          'A reference points only to the current state of the target document. To preserve historical facts like purchase price, snapshot them onto the order at checkout.',
      },
      {
        question: 'Why should an order store customerId instead of embedding the entire customer profile object?',
        options: [
          'MongoDB forbids nested objects with more than two fields',
          'Customer profiles change independently and copying them everywhere creates stale duplicates and redundant personal data',
          'customerId automatically recalculates order totals',
          'Strings cannot be embedded inside orders',
        ],
        correct: 1,
        explanation:
          'Reference independently changing, shared entities by ID so updates live in one place and personal data is not needlessly duplicated.',
      },
      {
        question: 'Why store unitCents as 490 instead of unitDollars as 4.90?',
        options: [
          'Integer arithmetic avoids binary floating-point rounding errors like 0.1 + 0.2 = 0.30000000000000004',
          'JSON does not support decimal numbers',
          'MongoDB cannot sort floating-point fields',
          'Positive integers skip validation automatically',
        ],
        correct: 0,
        explanation:
          'Storing exact integer cents ensures invoice sums stay penny-accurate; format to dollars only when displaying to users.',
      },
    ],
    nextPreview:
      'In Day 62, you move from document shape to write safety—preventing flash-sale overselling with atomic conditional updates in MongoDB.',
    xray: 'mongo',
    xrayNote:
      'Select $unwind in the MongoDB visualizer to see how an embedded items array expands into individual line documents during reporting—confirm each line carries the fields it needs.',
  },
  {
    day: 62,
    title: 'Atomic Conditional Updates in MongoDB',
    kind: 'Concept',
    topics: ['Atomic Updates', 'Race Conditions', '$gte', '$inc', 'updateOne'],
    minutes: 25,
    overview:
      'During a flash sale, two buyers click "Buy" on the last five shirts at the exact same millisecond. Code that reads available stock, checks if (available >= 4) in JavaScript, and then writes available - 4 will sell eight shirts out of five! Atomic conditional updates push the check and mutation together into one indivisible database operation so overselling becomes impossible.',
    objectives: [
      'Identify the check-then-act race condition in read-then-write inventory code',
      'Combine a filter guard ({ available: { $gte: qty } }) and counter updates ($inc) inside one updateOne call',
      'Distinguish matchedCount from modifiedCount and return success only when modifiedCount === 1',
      'Reject non-positive or fractional quantities before building the update query',
    ],
    prerequisites: 'Day 61 (MongoDB documents) and basic JavaScript functions.',
    sections: [
      {
        heading: 'The Read-Then-Write Race Condition',
        body: [
          'Imagine stock holds { shop: "Bay", sku: "map", available: 5, held: 0 }. Request A and Request B both want 4 units:',
          '1. Request A reads available: 5. 5 >= 4 passes in JavaScript.',
          '2. Request B also reads available: 5 before A writes back. 5 >= 4 passes for B too!',
          '3. Request A writes available: 1. Then Request B writes available: 1 (or -3 if decrementing). Both customers got a confirmation email, and the warehouse is oversold.',
          'That gap between reading and writing is a classic check-then-act race condition. JavaScript if-statements cannot protect shared database state across concurrent requests.',
        ],
      },
      {
        heading: 'One Guarded updateOne Operation',
        body: [
          'MongoDB guarantees single-document atomicity: a single updateOne() locks, evaluates the filter predicate, and applies the update without letting another writer slip in between. Move the availability rule straight into the filter predicate: { shop, sku, available: { $gte: qty } }.',
          'At the same time, use $inc with signed deltas inside one update object to move stock between fields atomically: { $inc: { available: -qty, held: qty } }. Never write available: item.available - qty from a stale read. When Request A finishes, available is 1 and held is 4. When Request B’s updateOne runs next, available: { $gte: 4 } evaluates against 1 and matches zero documents!',
        ],
        code: {
          label: 'Atomic reservation query (same shape in Mingo & MongoDB driver)',
          language: 'js',
          source: `if (!Number.isInteger(qty) || qty < 1) return false

const result = updateOne(
  stock,
  { shop, sku, available: { $gte: qty } },
  { $inc: { available: -qty, held: qty } }
)
return result.modifiedCount === 1`,
          explanation:
            'In production MongoDB, call await db.collection("stock").updateOne(filter, update) with the exact same filter and $inc document. Mingo provides the same query language synchronously for in-memory practice.',
        },
      },
      {
        heading: 'Guard Inputs and Read modifiedCount',
        body: [
          'Always validate qty before constructing $inc. If qty were -5, available >= -5 would match every document and { $inc: { available: 5, held: -5 } } would silently manufacture fake stock out of thin air!',
          'Also note the difference between matchedCount and modifiedCount in updateOne’s result: matchedCount tells you how many documents passed the filter, while modifiedCount tells you how many actually changed values. Checking result.modifiedCount === 1 confirms one reservation genuinely happened. (For multi-document changes across two separate collections or items, real MongoDB uses multi-document transactions with retry handling.)',
        ],
        table: {
          columns: ['Field in result', 'Meaning', 'When they can differ'],
          rows: [
            ['matchedCount', 'Documents matching filter predicate', '1 if document matched even when update was a no-op (e.g., setting a field to its existing value)'],
            ['modifiedCount', 'Documents whose values actually changed', '0 on a no-op update or when filter matched 0 documents'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Fixing Flash-Sale Overselling with One Guarded Update',
      scenario:
        'reserve(stock, shop, sku, qty) currently calls updateOne(stock, { sku }, { $inc: { available: -qty } }) and always returns true—matching the wrong shop, allowing negative stock, forgetting held, and ignoring invalid quantities. Repair it.',
      steps: [
        {
          label: 'Reject non-positive or fractional quantities first',
          detail: 'Stop negative, zero, or float amounts before running any database update.',
          code: `if (!Number.isInteger(qty) || qty < 1) return false`,
          language: 'js',
        },
        {
          label: 'Scope the filter to shop, sku, and sufficient stock',
          detail: 'Prevent touching another warehouse’s SKU and enforce available >= qty inside the match predicate.',
          code: `{ shop, sku, available: { $gte: qty } }`,
          language: 'js',
        },
        {
          label: 'Move units atomically and return modifiedCount === 1',
          detail: 'Decrement available and increment held in a single $inc, then report whether one record changed.',
          code: `const result = updateOne(
  stock,
  { shop, sku, available: { $gte: qty } },
  { $inc: { available: -qty, held: qty } }
)
return result.modifiedCount === 1`,
          language: 'js',
        },
      ],
      solution: {
        label: 'reserve(stock, shop, sku, qty)',
        language: 'js',
        source: `import { updateOne } from 'mingo'

export function reserve(stock, shop, sku, qty) {
  if (!Number.isInteger(qty) || qty < 1) return false
  const result = updateOne(
    stock,
    { shop, sku, available: { $gte: qty } },
    { $inc: { available: -qty, held: qty } }
  )
  return result.modifiedCount === 1
}`,
      },
      result:
        'With { shop: "Bay", sku: "map", available: 5, held: 0 }, the first reserve(..., 4) returns true and leaves { available: 1, held: 4 }. The second reserve(..., 4) returns false and leaves stock unchanged. Other shops with the same SKU are untouched, and -1, 0, or 1.5 all return false.',
    },
    mistakes: [
      {
        title: 'Checking availability in JavaScript before calling updateOne',
        why: 'Between your read and your write, another concurrent request can buy the remaining units, causing overselling.',
        wrong: `const doc = stock.find((r) => r.shop === shop && r.sku === sku)
if (!doc || doc.available < qty) return false
updateOne(stock, { shop, sku }, { $inc: { available: -qty, held: qty } })`,
        right: `const result = updateOne(
  stock,
  { shop, sku, available: { $gte: qty } },
  { $inc: { available: -qty, held: qty } }
)
return result.modifiedCount === 1`,
        language: 'js',
        fix: 'Put available: { $gte: qty } inside the updateOne filter so check and write are atomic.',
      },
      {
        title: 'Omitting shop from the filter',
        why: 'Multiple warehouses often carry the same SKU; matching only { sku } reserves stock from whichever document happens to sit first.',
        wrong: `updateOne(stock, { sku, available: { $gte: qty } }, { $inc: { available: -qty } })`,
        right: `updateOne(stock, { shop, sku, available: { $gte: qty } }, { $inc: { available: -qty, held: qty } })`,
        language: 'js',
        fix: 'Include every key that uniquely identifies the inventory bucket (shop and sku).',
      },
      {
        title: 'Forgetting to validate qty > 0',
        why: 'Negative qty passes available >= qty and turns -$inc into a restock!',
        wrong: `updateOne(stock, { shop, sku, available: { $gte: qty } }, { $inc: { available: -qty, held: qty } })`,
        right: `if (!Number.isInteger(qty) || qty < 1) return false
updateOne(stock, { shop, sku, available: { $gte: qty } }, { $inc: { available: -qty, held: qty } })`,
        language: 'js',
        fix: 'Require a positive integer qty before executing $inc.',
      },
    ],
    recap: [
      'Read-then-write checks in application code leave a race window that lets concurrent requests oversell.',
      'Combine the filter guard ({ shop, sku, available: { $gte: qty } }) and $inc mutation inside one atomic updateOne call.',
      'Update both available (-qty) and held (+qty) inside the same $inc object so counters never drift apart.',
      'Return result.modifiedCount === 1 to confirm exactly one reservation committed.',
      'Validate Number.isInteger(qty) && qty >= 1 first so negative quantities cannot restock inventory.',
    ],
    tasks: [
      {
        title: 'Write a matching release() function',
        prompt:
          'When a checkout times out, release held units back into available stock safely using the same atomic conditional pattern.',
        steps: [
          'Reject non-positive or fractional qty by returning false.',
          'Match { shop, sku, held: { $gte: qty } } so held can never drop below zero.',
          'Use { $inc: { available: qty, held: -qty } } in one updateOne call.',
          'Return result.modifiedCount === 1.',
        ],
        expected:
          'Releasing 2 of 4 held units leaves held: 2 and adds 2 to available; releasing 5 returns false with zero changes.',
        reference: {
          label: 'Atomic release(stock, shop, sku, qty)',
          language: 'js',
          source: `import { updateOne } from 'mingo'

export function release(stock, shop, sku, qty) {
  if (!Number.isInteger(qty) || qty < 1) return false
  const result = updateOne(
    stock,
    { shop, sku, held: { $gte: qty } },
    { $inc: { available: qty, held: -qty } }
  )
  return result.modifiedCount === 1
}`,
          note: 'Symmetrical guarded updates enforce invariants in both directions—neither available nor held can ever turn negative.',
        },
      },
    ],
    questions: [
      {
        question: 'Two orders simultaneously request 4 of the last 5 units. What should the second atomic guarded update match?',
        options: [
          'One document, driving available to -3',
          'Zero documents, because available is already 1 after the first update commits',
          'One document, overwriting the first order’s reservation',
          'Two documents across different shops',
        ],
        correct: 1,
        explanation:
          'MongoDB evaluates the filter against the latest committed document. After the first order drops available to 1, { available: { $gte: 4 } } matches zero documents.',
      },
      {
        question: 'What happens in reserve() if you skip checking qty >= 1 and a caller passes qty = -5?',
        options: [
          'MongoDB rejects negative values passed to $inc',
          'available >= -5 passes and $inc with -(-5) adds 5 fake units to available',
          'modifiedCount becomes -1',
          'updateOne automatically clamps qty to 1',
        ],
        correct: 1,
        explanation:
          '$inc happily accepts negative and positive numbers, so negating a negative qty accidentally increases available stock and shrinks held stock.',
      },
      {
        question: 'Why update both available and held inside a single $inc object?',
        options: [
          'So both counters transition together atomically in one document write',
          'Because MongoDB forbids calling updateOne twice on the same collection',
          'To avoid needing a filter predicate',
          'Because held must always be larger than available',
        ],
        correct: 0,
        explanation:
          'Placing both fields in one $inc guarantees no reader ever observes a unit that vanished from available before appearing in held.',
      },
    ],
    nextPreview:
      'In Day 63, you move from write correctness to read performance—designing compound B-tree indexes using the ESR prefix rule.',
    xray: 'mongo',
    xrayNote:
      'In the MongoDB visualizer, select $match to see input vs. output counts, and toggle the index option to see how selectivity differs from write correctness.',
  },
  {
    day: 63,
    title: 'Compound Indexes & Prefix Sorting Rules',
    kind: 'Concept',
    topics: ['Compound Indexes', 'B-Tree Prefix', 'ESR Rule', 'Tie-Breakers', 'Read vs Write Trade-off'],
    minutes: 25,
    overview:
      'Without the right index, finding the five newest paid orders for a single shop forces MongoDB to inspect every order in the database and sort the matches in memory. A compound index arranges multiple fields together in one sorted B-tree so the database jumps straight to the shop’s slice and stops after reading just five documents.',
    objectives: [
      'Explain how a B-tree compound index sorts documents by composite keys from left to right',
      'Apply the ESR (Equality, Sort, Range) rule to choose the optimal field order',
      'Add a unique tie-breaker field (like id: -1) so sorting stays deterministic',
      'Weigh read speedups against extra index storage and slower write overhead',
    ],
    prerequisites: 'Day 60 (cursor sorting) and Day 62 (MongoDB query filters).',
    sections: [
      {
        heading: 'How a Compound Index Orders Keys',
        body: [
          'Think of a compound index like a printed phone book sorted by (lastName, firstName). All entries with the same lastName sit together in one contiguous block, and inside that block they are already sorted by firstName. You can jump straight to "Patel" using binary search in logarithmic time.',
          'Now try looking up everyone whose firstName is "Priya" regardless of last name: Priya entries are scattered throughout the entire book! That is the B-tree prefix rule. A query can seek directly only through a contiguous leading prefix of the index’s fields, from left to right.',
        ],
      },
      {
        heading: 'The ESR Rule: Equality, Sort, Range',
        body: [
          'When designing a compound index for a query, order fields according to ESR:',
          '1. Equality (E): fields filtered with exact values (=), like shop: 1 and paid: 1. Putting them first groups all matching rows into one contiguous slice.',
          '2. Sort (S): fields listed in .sort(), with matching directions—here created: -1, id: -1. Because entries inside the (shop, paid) slice are already ordered newest-first, MongoDB reads the top N rows directly and stops early with zero in-memory sort!',
          '3. Range (R): inequality filters like $gte, $lt, or $ne. Placing range filters last prevents them from splitting up the ordered slice needed for sorting.',
        ],
        table: {
          columns: ['Index spec', 'Query: { shop, paid: true } sort created desc, id desc', 'Why'],
          rows: [
            ['{ created: -1 }', 'Poor — scans unrelated shops/unpaid rows', 'Time splits every shop across the whole tree'],
            ['{ shop: 1, created: -1 }', 'Partial — skips unpaid rows after seeking', 'Must still scan unpaid entries inside the shop'],
            ['{ shop: 1, paid: 1, created: -1, id: -1 }', 'Optimal — seeks straight to slice, stops at limit', 'Follows ESR with deterministic unique tie-breaker'],
          ],
        },
      },
      {
        heading: 'Tie-Breakers and Real-World Costs',
        body: [
          'If two orders share the exact same created timestamp, sorting by created: -1 alone produces an arbitrary order that can shuffle across calls or skip items during pagination. Appending a unique field like id: -1 locks down a 100% deterministic order.',
          'Indexes are not free, though. Every index consumes RAM and disk space, and every insert, update (on indexed fields), or delete must update each index’s B-tree. Index real access patterns, and in MongoDB verify with query.explain("executionStats")—comparing totalDocsExamined against nReturned. Ideally they are nearly equal.',
        ],
      },
    ],
    workedExample: {
      title: 'Indexing the Newest Paid Orders Feed',
      scenario:
        'A dashboard runs scan({ shop, paid: true }, limit) sorted by created descending, then id descending. The starter uses { created: -1 }, causing unrelated shops and unpaid orders to be scanned. Fix the compound index spec so selective queries examine only returned rows.',
      steps: [
        {
          label: 'Place equality predicates first',
          detail: 'Start with shop: 1 and paid: 1 so every matching order for one shop sits in a contiguous range.',
          code: `shop: 1, paid: 1`,
          language: 'js',
        },
        {
          label: 'Append the sort direction',
          detail: 'Add created: -1 so the newest orders sit right at the front of that slice.',
          code: `created: -1`,
          language: 'js',
        },
        {
          label: 'Finish with a unique tie-breaker',
          detail: 'Add id: -1 so identical created timestamps return in a stable descending ID order without re-sorting.',
          code: `const index = orderedIndex(rows, {
  shop: 1,
  paid: 1,
  created: -1,
  id: -1,
})`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Compound-indexed reader(rows)',
        language: 'js',
        source: `import { orderedIndex } from 'lab:index'

export function reader(rows) {
  const index = orderedIndex(rows, {
    shop: 1,
    paid: 1,
    created: -1,
    id: -1,
  })
  return (shop, limit) => index.scan({ shop, paid: true }, limit)
}`,
      },
      result:
        'Requesting 3 newest paid orders for shop "A" (among 120 rows where shop A holds older IDs) returns [29, 28, 26] with examined: 3. A missing shop "Z" examines 0 rows. Tied timestamps order stably by descending id without mutating the source array.',
    },
    mistakes: [
      {
        title: 'Leading with the sort field instead of equality fields',
        why: 'Ordering by created first interleaves all shops and unpaid carts, destroying the contiguous prefix seek.',
        wrong: `orderedIndex(rows, { created: -1, shop: 1, paid: 1 })`,
        right: `orderedIndex(rows, { shop: 1, paid: 1, created: -1, id: -1 })`,
        language: 'js',
        fix: 'Follow ESR: put exact-match equality fields (shop, paid) ahead of sort fields (created, id).',
      },
      {
        title: 'Omitting a unique tie-breaker after created',
        why: 'Orders created in the same millisecond have ambiguous order, causing unstable pages and duplicate/missing items.',
        wrong: `orderedIndex(rows, { shop: 1, paid: 1, created: -1 })`,
        right: `orderedIndex(rows, { shop: 1, paid: 1, created: -1, id: -1 })`,
        language: 'js',
        fix: 'Append a unique key (like id: -1) at the end of sort fields.',
      },
    ],
    recap: [
      'Compound indexes sort composite keys left to right, enabling fast seeks on constrained leading prefixes.',
      'Use the ESR rule: Equality fields first, Sort fields next, Range fields last.',
      'In { shop: 1, paid: 1, created: -1, id: -1 }, equality narrows one contiguous slice and the suffix allows early stopping.',
      'Always append a unique tie-breaker when sorting by timestamps or other non-unique fields.',
      'Every extra index costs storage and slows writes—verify real queries with explain("executionStats").',
    ],
    tasks: [
      {
        title: 'Choose the ESR index for a price-range catalog query',
        prompt:
          'Given a query db.products.find({ category: "books", inStock: true, priceCents: { $lte: 2000 } }).sort({ rating: -1, sku: 1 }), write the optimal MongoDB createIndex() call and explain why each field sits where it does.',
        steps: [
          'List equality fields first (category, inStock).',
          'List sort fields next with matching directions (rating: -1, sku: 1).',
          'Place the range filter (priceCents: 1) last.',
          'Remember: you can verify in MongoDB using .explain("executionStats").',
        ],
        expected:
          'A single compound index matching E → S → R so MongoDB avoids an in-memory blocking sort.',
        reference: {
          label: 'ESR compound index definition',
          language: 'js',
          source: `db.products.createIndex({
  category: 1,
  inStock: 1,
  rating: -1,
  sku: 1,
  priceCents: 1,
})`,
          note: 'Putting priceCents before rating would satisfy the range filter first, breaking the contiguous rating order and forcing an in-memory sort.',
        },
      },
    ],
    questions: [
      {
        question: 'A compound index starts with { created: -1, shop: 1 }. Can an equality query on shop alone jump straight to one contiguous block?',
        options: [
          'Yes—every field in a compound index is equally seekable regardless of position',
          'No—leading with created scatters each shop’s entries across the index tree',
          'Yes, as long as limit is under 10',
          'No, unless shop uses -1 direction too',
        ],
        correct: 1,
        explanation:
          'B-tree compound indexes can seek directly only on a leading prefix. Because created comes first, rows for one shop are divided by timestamp.',
      },
      {
        question: 'What does the ESR rule stand for when ordering fields in a MongoDB compound index?',
        options: [
          'Errors, Sorting, Retries',
          'Equality, Sort, Range',
          'Exact, String, Reference',
          'Embed, Schema, Read',
        ],
        correct: 1,
        explanation:
          'Put exact-match Equality predicates first, Sort keys next (matching direction), and Range inequalities ($gte, $lt) last.',
      },
      {
        question: 'What is the main downside of adding an index for every possible query?',
        options: [
          'MongoDB rejects collections with more than one index',
          'Reads become slower when indexes exist',
          'Indexes consume extra disk/RAM and add maintenance overhead on every write',
          'Indexes disable $gte queries',
        ],
        correct: 2,
        explanation:
          'Each index must be stored and updated whenever indexed documents are inserted, updated, or deleted, so index selectively for real read patterns.',
      },
    ],
    nextPreview:
      'In Day 64, you add application-level structure on top of MongoDB documents using Mongoose schemas, strict validation, and virtual properties.',
    xray: 'mongo',
    xrayNote:
      'Toggle the compound index in the visualizer and switch between shops to compare examined versus returned counts without changing the query filter.',
  },
  {
    day: 64,
    title: 'Mongoose Schemas, Validation & Virtuals',
    kind: 'Concept',
    topics: ['Mongoose', 'Schema Validation', 'strict Mode', 'validateSync', 'Virtual Getters'],
    minutes: 25,
    overview:
      'MongoDB itself accepts almost any JSON shape in a collection—which means messy imports can quietly save lowercase "paper-2" alongside "  PAPER-2 ", negative stock counts, or bogus fields. Mongoose is an ODM (Object Data Modeling library) that sits in your Node.js app, letting you declare one clean schema for normalization, validation, strict field filtering, and derived virtual properties.',
    objectives: [
      'Define a Mongoose schema with required, trim, uppercase, min, and custom integer validators',
      'Enforce strict: true so unexpected keys are stripped from stored documents and toObject()',
      'Run synchronous in-memory validation using doc.validateSync()',
      'Create computed virtual getters using a regular function() so this binds to the document',
    ],
    prerequisites: 'Day 61 (MongoDB document modeling) and JavaScript this binding / regular vs. arrow functions.',
    sections: [
      {
        heading: 'Schemas Define Your Document Contract',
        body: [
          'A Mongoose Schema describes the fields, types, normalizers (setters), and validation rules for every document in a model. Passing { sku: { type: String, required: true, trim: true, uppercase: true } } automatically cleans up whitespace and casing the moment a document is constructed—no repeated formatting logic scattered across routes.',
          'Pay close attention to numeric validators: min: 0 allows 0.5! To guarantee whole units, pair min: 0 with validate: Number.isInteger. Also note that required: true on a String rejects "" (and after trim: true, rejects "   " too).',
        ],
        code: {
          label: 'Normalized, validated Product schema',
          language: 'js',
          source: `import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  },
  { strict: true }
)`,
          explanation:
            'Setting trim and uppercase normalizes "  paper-2 " into "PAPER-2" before validation runs. min: 0 blocks negatives and Number.isInteger blocks fractions like 0.5.',
        },
      },
      {
        heading: 'How strict: true Protects Document Shape',
        body: [
          'By default (strict: true), Mongoose silently strips any property not declared in the schema—so passing { sku: "AB", stock: 3, noise: true } drops noise before saving and keeps it out of p.toObject(). Changing it to strict: false lets arbitrary unvalidated fields leak straight into your database.',
          'Remember the boundary difference from Day 59: Zod’s strictObject rejects unknown fields at the HTTP boundary (422), while Mongoose’s strict: true strips unknown keys at the model layer. Using both together gives you defense in depth.',
        ],
      },
      {
        heading: 'Virtuals: Derived Fields Without Stale Flags',
        body: [
          'Should a product store an extra boolean column inStock: true alongside stock: 6? Usually no! Every time stock hits 0 or gets restocked, forgetting to update inStock creates contradictory data (stock: 0, inStock: true).',
          'A Mongoose virtual computes a value on the fly when accessed, without storing anything in MongoDB. Attach it to the schema before calling mongoose.model(), and ALWAYS pass a regular function () { ... }—never an arrow function—because Mongoose binds this to the current document instance. Arrow functions capture the outer lexical this (undefined in ES modules) and crash.',
        ],
        table: {
          columns: ['Feature', 'Stored field (stock)', 'Virtual (available)'],
          rows: [
            ['Saved in MongoDB?', 'Yes', 'No — computed on access'],
            ['Can drift out of sync?', 'N/A (source of truth)', 'Never — always reads current this.stock'],
            ['Function style', 'Schema type definition', 'Regular function() for document this binding'],
          ],
        },
      },
      {
        heading: 'Validating In Memory with validateSync()',
        body: [
          'Before writing to a database (or inside unit tests without a DB connection), calling doc.validateSync() runs every validator synchronously and returns either undefined (valid!) or a ValidationError listing failures by field. Schema validation checks single-document shape, whereas uniqueness across documents still requires a MongoDB unique index and handling duplicate-key errors at write time.',
        ],
      },
    ],
    workedExample: {
      title: 'Building the Product Mongoose Contract',
      scenario:
        'A catalog model uses loose String/Number types and strict: false, letting dirty SKU casing, negative/fractional stock, and unexpected keys through. Harden the schema and add a live available virtual.',
      steps: [
        {
          label: 'Add normalization and validation rules',
          detail: 'Require trimmed uppercase sku and required nonnegative integer stock.',
          code: `sku: { type: String, required: true, trim: true, uppercase: true },
stock: { type: Number, required: true, min: 0, validate: Number.isInteger }`,
          language: 'js',
        },
        {
          label: 'Enable strict mode',
          detail: 'Switch { strict: false } to { strict: true } so unknown keys like noise never appear in toObject().',
          code: `{ strict: true }`,
          language: 'js',
        },
        {
          label: 'Register virtual before compiling the model',
          detail: 'Use a regular function() getter returning this.stock > 0, then compile with mongoose.model().',
          code: `productSchema.virtual('available').get(function () {
  return this.stock > 0
})

export const Product = mongoose.model('Product', productSchema)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Product model definition',
        language: 'js',
        source: `import mongoose from 'mongoose'

const product = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  },
  { strict: true }
)

product.virtual('available').get(function () {
  return this.stock > 0
})

export const Product = mongoose.model('Product', product)`,
      },
      result:
        'new Product({ sku: "  paper-2 ", stock: 3, noise: true }) passes validateSync(), normalizes sku to "PAPER-2", and omits noise from toObject(). Missing fields, blank SKUs, stock: -1, and stock: 0.5 all return a ValidationError. Changing stock from 0 to 2 flips p.available from false to true immediately.',
    },
    mistakes: [
      {
        title: 'Using an arrow function for a virtual getter',
        why: 'Arrow functions do not receive dynamic this binding, so this.stock throws TypeError or reads undefined.',
        wrong: `product.virtual('available').get(() => this.stock > 0)`,
        right: `product.virtual('available').get(function () {
  return this.stock > 0
})`,
        language: 'js',
        fix: 'Use a regular function expression inside .get(function () { ... }).',
      },
      {
        title: 'Assuming min: 0 blocks decimal numbers',
        why: '0.5 is greater than 0, so Mongoose accepts fractional stock unless you add an integer validator.',
        wrong: `stock: { type: Number, required: true, min: 0 }`,
        right: `stock: { type: Number, required: true, min: 0, validate: Number.isInteger }`,
        language: 'js',
        fix: 'Attach validate: Number.isInteger alongside min: 0.',
      },
      {
        title: 'Defining virtuals after mongoose.model()',
        why: 'Compiling the model snapshots the schema; virtuals added afterward are not wired onto model instances.',
        wrong: `export const Product = mongoose.model('Product', product)
product.virtual('available').get(function () { return this.stock > 0 })`,
        right: `product.virtual('available').get(function () { return this.stock > 0 })
export const Product = mongoose.model('Product', product)`,
        language: 'js',
        fix: 'Attach all virtuals, hooks, and methods before calling mongoose.model().',
      },
    ],
    recap: [
      'Mongoose schemas centralize casting, normalization (trim, uppercase), and validation rules in one place.',
      'Pair min: 0 with validate: Number.isInteger so fractional counts cannot pass.',
      'Keep strict: true enabled to strip undeclared fields from documents and toObject().',
      'Use virtual getters with a regular function() to derive live fields like available without storing stale booleans.',
      'Enforce cross-document uniqueness with MongoDB unique indexes rather than schema validators alone.',
    ],
    tasks: [
      {
        title: 'Add a priceCents field and formatted priceLabel virtual',
        prompt:
          'Extend the Product schema with a required nonnegative integer priceCents field and a virtual priceLabel returning formatted dollars like "$4.90".',
        steps: [
          'Add priceCents: { type: Number, required: true, min: 0, validate: Number.isInteger }.',
          'Define product.virtual("priceLabel").get(function () { ... }) before mongoose.model().',
          'Return "$" + (this.priceCents / 100).toFixed(2).',
          'Test validateSync() with priceCents: 490 and priceCents: 4.9.',
        ],
        expected:
          '490 passes validation and exposes "$4.90" without storing a redundant string; 4.9 fails validateSync().',
        reference: {
          label: 'Product with priceCents virtual',
          language: 'js',
          source: `const product = new mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
    priceCents: { type: Number, required: true, min: 0, validate: Number.isInteger },
  },
  { strict: true }
)

product.virtual('priceLabel').get(function () {
  return '$' + (this.priceCents / 100).toFixed(2)
})`,
          note: 'Formatting happens strictly at read time via the virtual; the database stores only exact integer cents.',
        },
      },
    ],
    questions: [
      {
        question: 'A virtual getter available reads this.stock > 0. Does Mongoose create an extra available column in MongoDB?',
        options: [
          'Yes—every virtual is persisted alongside normal fields',
          'No—a virtual derives its value on access from the current document',
          'Yes, whenever strict: true is enabled',
          'Only after validateSync() runs',
        ],
        correct: 1,
        explanation:
          'Virtuals are never persisted. Because they compute directly from this.stock whenever read, they can never drift out of sync.',
      },
      {
        question: 'Why must a virtual getter use function () {} instead of an arrow function () => {}?',
        options: [
          'Arrow functions cannot return booleans',
          'A regular function receives the document instance as this, whereas an arrow function inherits the outer lexical this',
          'Mongoose strips arrow functions during JSON serialization',
          'Arrow functions bypass Number.isInteger',
        ],
        correct: 1,
        explanation:
          'Mongoose calls the getter with the document bound to this. Arrow functions ignore dynamic this binding, making this.stock undefined or crashing.',
      },
      {
        question: 'What does doc.validateSync() return when a Mongoose document passes every validation rule?',
        options: ['true', 'An empty array []', 'undefined', 'The raw JSON string'],
        correct: 2,
        explanation:
          'validateSync() returns a ValidationError when rules fail, and undefined when the document is valid.',
      },
    ],
    nextPreview:
      'In Day 65, you unlock analytics inside MongoDB itself by chaining aggregation pipeline stages—$match, $unwind, $group, $project, and $sort.',
    xray: 'mongo',
    xrayNote:
      'Select $project in the MongoDB visualizer to compare stored fields with derived display shapes before learning full aggregation pipelines next.',
  },
  {
    day: 65,
    title: 'MongoDB Aggregation Pipelines',
    kind: 'Concept',
    topics: ['Aggregation Pipeline', '$match', '$unwind', '$group', '$project'],
    minutes: 30,
    overview:
      'Simple find() queries return matching documents as stored, which falls short when you need totals, rankings, or sales reports. MongoDB’s aggregation pipeline works like a factory assembly line—an array of stages where each stage transforms documents and hands the output to the next stage until your exact report emerges.',
    objectives: [
      'Trace how documents flow and change shape through sequential aggregation stages',
      'Place $match early to drop irrelevant documents before expanding arrays',
      'Use $unwind and $group with $sum and $multiply to compute revenue at the line-item grain',
      'Rename _id with $project and sort deterministically with a secondary tie-breaker',
    ],
    prerequisites: 'Day 61 (embedded order line items) and basic array map/filter/reduce intuition.',
    sections: [
      {
        heading: 'Thinking in Pipeline Stages',
        body: [
          'An aggregation pipeline is an array of stage objects passed to aggregate(collection, [stage1, stage2, ...]). Just like piping Linux commands or chaining .filter().flatMap().reduce() in JavaScript, each stage reads the documents emitted by the previous stage and outputs a new stream of documents.',
          'Before writing any stage, decide the grain (what one row represents). Order count has one row per order; revenue per product has one row per SKU computed from individual line items. Mixing grains causes inflated double-counted totals.',
        ],
        table: {
          columns: ['Stage', 'What it does', 'Effect on document count'],
          rows: [
            ['$match', 'Filters documents using query predicates', 'Same or fewer (put early!)'],
            ['$unwind', 'Turns an array of N items into N documents', 'Multiplies by array length; drops empty arrays'],
            ['$group', 'Collapses documents sharing _id and computes accumulators', 'One document per unique group key'],
            ['$project', 'Selects, renames, or hides fields (like _id: 0)', 'Same'],
            ['$sort', 'Orders documents (1 asc, -1 desc)', 'Same'],
          ],
        },
      },
      {
        heading: 'Filter Early ($match) Before Expanding ($unwind)',
        body: [
          'Suppose your orders collection contains paid orders, abandoned unpaid carts, and empty carts. Starting with { $match: { paid: true } } immediately discards every unpaid cart so later stages never waste CPU or memory unwinding them.',
          'Next, { $unwind: "$items" } fans each order’s items array out into separate documents—one order with 3 items becomes 3 documents, each holding a single scalar items object (so $items.sku, $items.qty, and $items.cents are single values). By default, $unwind also drops documents whose items array is empty, which naturally excludes empty carts from revenue!',
        ],
      },
      {
        heading: 'Accumulating Revenue with $group',
        body: [
          'In $group, _id defines the grouping bucket—here _id: "$items.sku". Inside accumulators like $sum, you can nest expressions such as { $multiply: ["$items.qty", "$items.cents"] }. Every field reference beginning with $ tells MongoDB to read that value from the incoming document rather than treating it as a literal string.',
          'Notice how tempting—and wrong—it would be to sum an order-level total after $unwind: a 3-item order would add its entire total three times! Multiplying line-level qty × cents sums exactly the revenue contributed by that single line.',
        ],
        code: {
          label: 'Revenue per SKU pipeline',
          language: 'js',
          source: `[
  { $match: { paid: true } },
  { $unwind: '$items' },
  {
    $group: {
      _id: '$items.sku',
      revenue: { $sum: { $multiply: ['$items.qty', '$items.cents'] } },
    },
  },
  { $project: { _id: 0, sku: '$_id', revenue: 1 } },
  { $sort: { revenue: -1, sku: 1 } },
]`,
          explanation:
            'After $group outputs { _id, revenue }, $project renames _id to sku and hides _id. Finally, $sort orders by highest revenue first with alphabetical sku tie-breaking.',
        },
      },
      {
        heading: 'Clean Output Shapes and Deterministic Sorting',
        body: [
          'MongoDB’s $group always names the group key _id. Calling { $project: { _id: 0, sku: "$_id", revenue: 1 } } turns that internal name into a clean API contract: { sku, revenue }. Always place $sort after fields have their final names, and include a secondary key (sku: 1) so tied totals return in the exact same order every time.',
        ],
      },
    ],
    workedExample: {
      title: 'Ranking Products by Paid Revenue',
      scenario:
        'sales(orders) currently runs a single $group summing 1 per order—counting unpaid carts, ignoring quantities and prices, and keeping _id. Rebuild it to return [{ sku, revenue }] sorted by revenue descending, then sku ascending, dropping unpaid and empty carts.',
      steps: [
        {
          label: 'Filter to paid orders and unwind items',
          detail: 'Drop unpaid orders immediately, then fan each order’s items array into one document per line (dropping empty carts).',
          code: `{ $match: { paid: true } },
{ $unwind: '$items' },`,
          language: 'js',
        },
        {
          label: 'Group by SKU and sum qty × cents',
          detail: 'Multiply line quantity by unit cents inside $sum so multi-unit lines count accurately.',
          code: `{
  $group: {
    _id: '$items.sku',
    revenue: { $sum: { $multiply: ['$items.qty', '$items.cents'] } },
  },
},`,
          language: 'js',
        },
        {
          label: 'Reshape and sort deterministically',
          detail: 'Hide _id, expose sku, and sort revenue descending with alphabetical sku ties.',
          code: `{ $project: { _id: 0, sku: '$_id', revenue: 1 } },
{ $sort: { revenue: -1, sku: 1 } }`,
          language: 'js',
        },
      ],
      solution: {
        label: 'sales(orders) aggregation pipeline',
        language: 'js',
        source: `import { aggregate } from 'mingo'

export function sales(orders) {
  return aggregate(orders, [
    { $match: { paid: true } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.sku',
        revenue: { $sum: { $multiply: ['$items.qty', '$items.cents'] } },
      },
    },
    { $project: { _id: 0, sku: '$_id', revenue: 1 } },
    { $sort: { revenue: -1, sku: 1 } },
  ])
}`,
      },
      result:
        'Unpaid and empty carts yield []. Multi-line paid orders accumulate qty × cents across orders accurately: [{ sku: "x", revenue: 160 }, { sku: "y", revenue: 130 }]. Tied totals sort alphabetically (A before Z) with no _id field.',
    },
    mistakes: [
      {
        title: 'Using $sum: 1 instead of qty × cents',
        why: 'Counting 1 per row measures order/line appearances, completely ignoring multi-unit quantities and product prices.',
        wrong: `{ $group: { _id: '$items.sku', revenue: { $sum: 1 } } }`,
        right: `{
  $group: {
    _id: '$items.sku',
    revenue: { $sum: { $multiply: ['$items.qty', '$items.cents'] } },
  },
}`,
        language: 'js',
        fix: 'Accumulate the line revenue expression { $multiply: ["$items.qty", "$items.cents"] } inside $sum.',
      },
      {
        title: 'Forgetting the leading $ on field paths',
        why: 'Without $, MongoDB treats "items.sku" as a literal string rather than reading the field—putting every row into one giant group.',
        wrong: `{ $group: { _id: 'items.sku', revenue: { $sum: '$items.cents' } } }`,
        right: `{ $group: { _id: '$items.sku', revenue: { $sum: { $multiply: ['$items.qty', '$items.cents'] } } } }`,
        language: 'js',
        fix: 'Prefix every referenced document field name in expressions with $.',
      },
      {
        title: 'Putting $match after $unwind',
        why: 'Filtering after unwinding wastes work expanding arrays for unpaid orders that are about to be thrown away.',
        wrong: `[{ $unwind: '$items' }, { $match: { paid: true } }]`,
        right: `[{ $match: { paid: true } }, { $unwind: '$items' }]`,
        language: 'js',
        fix: 'Move document-level $match filters as early as possible in the pipeline.',
      },
    ],
    recap: [
      'Aggregation pipelines transform data step by step through an ordered array of stages.',
      'Place $match early to eliminate irrelevant documents (like unpaid orders) before doing heavier work.',
      '$unwind expands each array element into its own document and drops empty arrays by default.',
      'Combine $group with $sum and $multiply to compute exact revenue from line-level values.',
      'Rename _id via $project ({ _id: 0, sku: "$_id" }) and add a tie-breaker to $sort.',
    ],
    tasks: [
      {
        title: 'Add total units sold and top-N limit',
        prompt:
          'Extend sales(orders) to return the top 5 SKUs along with unitsSold (sum of qty) alongside revenue.',
        steps: [
          'Inside $group, add unitsSold: { $sum: "$items.qty" }.',
          'Include unitsSold: 1 inside $project.',
          'Keep $sort: { revenue: -1, sku: 1 }.',
          'Append { $limit: 5 } as the final stage after sorting.',
        ],
        expected:
          'Output contains at most 5 objects shaped { sku, revenue, unitsSold } sorted by highest revenue first.',
        reference: {
          label: 'Top 5 revenue + unitsSold pipeline',
          language: 'js',
          source: `export function topSales(orders, topN = 5) {
  return aggregate(orders, [
    { $match: { paid: true } },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.sku',
        revenue: { $sum: { $multiply: ['$items.qty', '$items.cents'] } },
        unitsSold: { $sum: '$items.qty' },
      },
    },
    { $project: { _id: 0, sku: '$_id', revenue: 1, unitsSold: 1 } },
    { $sort: { revenue: -1, sku: 1 } },
    { $limit: topN },
  ])
}`,
          note: 'Always put $limit after $sort; placing it before $sort grabs 5 arbitrary products and sorts only those 5.',
        },
      },
    ],
    questions: [
      {
        question: 'After unwinding one paid order that contains 3 items, how many documents reach the $group stage?',
        options: [
          '1 document with a longer items array',
          '3 documents, each carrying one item and the order’s top-level fields',
          '0 documents unless $project runs first',
          '4 documents (the parent plus 3 items)',
        ],
        correct: 1,
        explanation:
          '$unwind flattens the array into separate documents—one per array element—so each line item can contribute to its own product group.',
      },
      {
        question: 'Why does { $match: { paid: true } } belong before { $unwind: "$items" }?',
        options: [
          '$unwind deletes the paid field from every document',
          'Filtering early avoids wasting work unwinding items from unpaid orders that will be discarded anyway',
          'MongoDB forbids $match after $unwind',
          '$match only works on arrays',
        ],
        correct: 1,
        explanation:
          'Shrinking the dataset as early as possible reduces memory and CPU work across every downstream stage (and lets MongoDB use an index on paid).',
      },
      {
        question: 'What does { $project: { _id: 0, sku: "$_id", revenue: 1 } } accomplish after $group?',
        options: [
          'It sorts rows alphabetically by sku',
          'It deletes every document with revenue equal to 0',
          'It hides MongoDB’s _id field, renames it to sku, and keeps revenue',
          'It groups again by revenue',
        ],
        correct: 2,
        explanation:
          '$group always stores the group key under _id. $project shapes the public output cleanly by suppressing _id and aliasing it to sku.',
      },
    ],
    nextPreview:
      'In Day 66, you join across collections using $lookup without dropping unmatched rows, and use $facet to return paginated rows plus the true total count in one pass.',
    xray: 'mongo',
    xrayNote:
      'Trace one multi-item paid order through $unwind and $group in the visualizer, comparing input order count, expanded line rows, and final SKU groups.',
  },
  {
    day: 66,
    title: 'Joins & Metadata with $lookup and $facet',
    kind: 'Concept',
    topics: ['$lookup', 'Left Outer Join', '$arrayElemAt / $ifNull', '$facet', '$count'],
    minutes: 25,
    overview:
      'Even in MongoDB, some entities like suppliers live in their own collection so updates happen in one place. When building a report, you join them back with $lookup—but a careless $unwind turns a safe left join into a silent inner join that drops discontinued suppliers! Adding $facet lets you return both the current page of rows and the full un-limited total count in one pipeline pass.',
    objectives: [
      'Explain how $lookup performs a left outer join and attaches an array of matches',
      'Explain why a default $unwind after $lookup silently drops unmatched documents',
      'Extract a joined field safely using $arrayElemAt and $ifNull fallback',
      'Use $facet to compute sorted, limited page rows separately from the full $count total',
    ],
    prerequisites: 'Day 65 (MongoDB aggregation pipelines: $project, $sort, $unwind, $limit).',
    sections: [
      {
        heading: '$lookup Is a Left Outer Join',
        body: [
          'The $lookup stage matches each incoming document’s localField against another collection’s foreignField and stores all matching documents in an array named by as. Notice that every incoming product survives—if no supplier matches, the product still moves forward with vendor: []. That makes $lookup a left outer join.',
          'When running in-memory with Mingo instead of a live MongoDB server, pass { collectionResolver: () => suppliers } as the third argument to aggregate() so Mingo knows where to find the "suppliers" array. In real MongoDB, the database resolves from: "suppliers" directly against the suppliers collection.',
        ],
        code: {
          label: 'Joining products to suppliers',
          language: 'js',
          source: `{
  $lookup: {
    from: 'suppliers',
    localField: 'supplierId',
    foreignField: 'id',
    as: 'vendor',
  },
}`,
          explanation:
            'Matched products get vendor: [{ id: 1, name: "Bay" }]. Products whose supplier was removed get vendor: [].',
        },
      },
      {
        heading: 'The Default $unwind Trap & Safe Fallbacks',
        body: [
          'Beginners often follow $lookup immediately with { $unwind: "$vendor" } just to turn that 1-element array into an object. Remember what $unwind does to an empty array: it DROPS the entire parent document! Suddenly every product with a deleted or unassigned supplier vanishes from your operations report.',
          'When you only need a single field from a unique foreign key, skip $unwind entirely (or remember preserveNullAndEmptyArrays: true when you genuinely need unwinding). Dot notation "$vendor.name" on an array extracts an array of names; $arrayElemAt takes index 0 (missing when empty), and $ifNull substitutes a clear fallback like "Unassigned".',
        ],
        code: {
          label: 'Safe extraction without dropping unmatched rows',
          language: 'js',
          source: `{
  $project: {
    _id: 0,
    sku: 1,
    supplier: {
      $ifNull: [{ $arrayElemAt: ['$vendor.name', 0] }, 'Unassigned'],
    },
  },
}`,
          explanation:
            'When vendor is [], $arrayElemAt returns missing/null, so $ifNull cleanly outputs "Unassigned" and keeps the product row.',
        },
      },
      {
        heading: 'Splitting Rows and Totals with $facet',
        body: [
          'Putting $limit before counting causes a second bug: total reports the page size (say 1 or 4) instead of how many products actually exist! The $facet stage solves this by feeding the exact same input documents into multiple independent sub-pipelines at once.',
          'One branch (rows) runs [$sort, $limit] to build the requested page. A second branch (counts) runs [{ $count: "total" }] across ALL products, untouched by $limit. Watch out for one classic edge case: on an empty dataset, $count emits zero documents—so result.counts is []. Always guard with result.counts[0]?.total ?? 0.',
        ],
        table: {
          columns: ['Sub-pipeline', 'Stages', 'Result on empty input []'],
          rows: [
            ['rows', '[{ $sort: { sku: 1 } }, { $limit: limit }]', '[]'],
            ['counts', '[{ $count: "total" }]', '[] (guard with counts[0]?.total ?? 0)'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Supplier Report Without Lost Rows or Wrong Totals',
      scenario:
        'report(products, suppliers, limit) joins suppliers with $lookup, drops unmatched products via $unwind, skips sorting, and sets total to rows.length after $limit. Fix it so every product appears (with "Unassigned" fallback), rows are sorted by sku and limited, and total counts all products.',
      steps: [
        {
          label: 'Keep the $lookup, remove $unwind, and project safely',
          detail: 'Replace $unwind with $project using $arrayElemAt and $ifNull.',
          code: `{
  $project: {
    _id: 0,
    sku: 1,
    supplier: { $ifNull: [{ $arrayElemAt: ['$vendor.name', 0] }, 'Unassigned'] },
  },
}`,
          language: 'js',
        },
        {
          label: 'Fork rows and counts using $facet',
          detail: 'Keep $sort and $limit strictly inside the rows branch so counts sees every product.',
          code: `{
  $facet: {
    rows: [{ $sort: { sku: 1 } }, { $limit: limit }],
    counts: [{ $count: 'total' }],
  },
}`,
          language: 'js',
        },
        {
          label: 'Destructure and guard the empty count',
          detail: '$facet always returns a single-element array; use optional chaining and nullish coalescing for total.',
          code: `return { rows: result.rows, total: result.counts[0]?.total ?? 0 }`,
          language: 'js',
        },
      ],
      solution: {
        label: 'report(products, suppliers, limit)',
        language: 'js',
        source: `import { aggregate } from 'mingo'

export function report(products, suppliers, limit) {
  const [result] = aggregate(
    products,
    [
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplierId',
          foreignField: 'id',
          as: 'vendor',
        },
      },
      {
        $project: {
          _id: 0,
          sku: 1,
          supplier: {
            $ifNull: [{ $arrayElemAt: ['$vendor.name', 0] }, 'Unassigned'],
          },
        },
      },
      {
        $facet: {
          rows: [{ $sort: { sku: 1 } }, { $limit: limit }],
          counts: [{ $count: 'total' }],
        },
      },
    ],
    { collectionResolver: () => suppliers }
  )
  return { rows: result.rows, total: result.counts[0]?.total ?? 0 }
}`,
      },
      result:
        'A missing supplier yields { total: 1, rows: [{ sku: "x", supplier: "Unassigned" }] }. Three products with limit 1 return { total: 3, rows: [{ sku: "a", supplier: "Mill" }] }. An empty product list safely returns { total: 0, rows: [] }.',
    },
    mistakes: [
      {
        title: 'Using default $unwind after $lookup',
        why: 'Empty vendor arrays are dropped, silently turning a left join into an inner join and hiding unassigned products.',
        wrong: `{ $unwind: '$vendor' }`,
        right: `{
  $project: {
    _id: 0,
    sku: 1,
    supplier: { $ifNull: [{ $arrayElemAt: ['$vendor.name', 0] }, 'Unassigned'] },
  },
}`,
        language: 'js',
        fix: 'Use $arrayElemAt + $ifNull (or preserveNullAndEmptyArrays: true if you truly need $unwind).',
      },
      {
        title: 'Computing total after $limit',
        why: 'Taking rows.length after limiting reports only the page size instead of the real total matching rows.',
        wrong: `return { rows, total: rows.length }`,
        right: `// inside $facet:
counts: [{ $count: 'total' }]
// after aggregate:
return { rows: result.rows, total: result.counts[0]?.total ?? 0 }`,
        language: 'js',
        fix: 'Split $limit and $count into separate $facet branches.',
      },
      {
        title: 'Reading result.counts[0].total without guarding empty arrays',
        why: 'When products is empty, $count produces [], so result.counts[0] is undefined and accessing .total throws TypeError.',
        wrong: `return { rows: result.rows, total: result.counts[0].total }`,
        right: `return { rows: result.rows, total: result.counts[0]?.total ?? 0 }`,
        language: 'js',
        fix: 'Guard with optional chaining (?.) and nullish coalescing (?? 0).',
      },
    ],
    recap: [
      '$lookup performs a left outer join and attaches matches as an array—empty [] when no match exists.',
      'A default $unwind drops empty arrays, silently deleting unmatched products from reports.',
      'Use { $ifNull: [{ $arrayElemAt: ["$vendor.name", 0] }, "Unassigned"] } to extract the first match with a fallback.',
      '$facet forks one stream into parallel sub-pipelines so page rows ($sort + $limit) and total ($count) stay independent.',
      'Guard $count results with counts[0]?.total ?? 0 because empty input produces an empty counts array.',
    ],
    tasks: [
      {
        title: 'Support page offset inside $facet',
        prompt:
          'Add an optional page parameter (1-based, default 1) to report(products, suppliers, limit, page = 1) using $skip inside the rows facet while keeping total unchanged.',
        steps: [
          'Calculate const skip = (page - 1) * limit.',
          'Place { $skip: skip } after { $sort: { sku: 1 } } and before { $limit: limit } inside rows.',
          'Leave the counts branch completely untouched.',
          'Verify that page 2 of 3 products with limit 2 returns 1 row and total: 3.',
        ],
        expected:
          'Page 2 returns the remaining sorted row while total still reports the full catalog count.',
        reference: {
          label: 'Paginated $facet rows branch',
          language: 'js',
          source: `$facet: {
  rows: [
    { $sort: { sku: 1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit },
  ],
  counts: [{ $count: 'total' }],
}`,
          note: 'Always apply $sort before $skip and $limit so pages never overlap or shuffle.',
        },
      },
    ],
    questions: [
      {
        question: 'When $lookup finds zero matching suppliers for a product, what is the value of the output field vendor before any $unwind?',
        options: ['null', 'An empty array []', 'The product document is deleted', 'undefined'],
        correct: 1,
        explanation:
          '$lookup is a left outer join: it always preserves the incoming document and sets the target field to [] when nothing matches.',
      },
      {
        question: 'Why does result.counts[0]?.total ?? 0 matter after a $facet stage with { $count: "total" }?',
        options: [
          '$count returns a string instead of a number',
          'When zero documents enter $count, the counts branch emits an empty array [] instead of [{ total: 0 }]',
          '$facet randomly omits counts on small collections',
          'JavaScript arrays start at index 1 in MongoDB',
        ],
        correct: 1,
        explanation:
          'On empty input, $count outputs zero documents, so counts[0] is undefined. Guarding with ?.total ?? 0 guarantees a clean numeric 0.',
      },
      {
        question: 'In a $facet pipeline returning paginated rows and total count, where should $limit be placed?',
        options: [
          'Before $facet so both branches are faster',
          'Only inside the rows sub-pipeline after $sort',
          'Only inside the counts sub-pipeline',
          'After $lookup and before $project',
        ],
        correct: 1,
        explanation:
          'Putting $limit before $facet caps the total count at the page size. Keeping it strictly inside rows lets counts see every matching document.',
      },
    ],
    nextPreview:
      'In Day 67, you return to the HTTP layer to stop silent overwrites between two concurrent editors using ETags and If-Match optimistic concurrency.',
    xray: 'mongo',
    xrayNote:
      'Remove $unwind in the pipeline visualizer to verify that unmatched products survive into the next stage, then compare $project against grouping.',
  },
  {
    day: 67,
    title: 'Optimistic Concurrency with HTTP ETags & If-Match',
    kind: 'Concept',
    topics: ['ETag', 'If-Match', 'Optimistic Concurrency', '428 Precondition Required', '412 Precondition Failed'],
    minutes: 25,
    overview:
      'Imagine two warehouse editors both open the same item at version 1. Editor A updates stock from 7 to 0 and saves. A minute later, Editor B—still looking at the stale version 1 screen—saves stock: 9 and silently erases Editor A’s correction. That is the lost-update problem. HTTP solves it cleanly using strong ETag version headers paired with If-Match preconditions.',
    objectives: [
      'Describe the lost-update problem when two editors overwrite the same resource',
      'Expose a strong double-quoted ETag header on both reads (GET) and writes (PATCH)',
      'Enforce If-Match preconditions returning 428 when missing and 412 when stale',
      'Connect HTTP optimistic concurrency to atomic version-guarded database updates',
    ],
    prerequisites: 'Days 56–59 (Express headers, status codes, early returns, validation) and Day 62 (atomic updates).',
    sections: [
      {
        heading: 'The Lost-Update Problem vs. Optimistic Locking',
        body: [
          'Pessimistic locking forbids anyone else from opening a record while one user edits it—awkward over HTTP, where users close tabs without unlocking anything. Optimistic concurrency assumes conflicts are rare: everyone reads freely alongside a version tag, and writes succeed only if the version has not changed since they read it.',
          'In HTTP, the server publishes that version in the ETag response header as a quoted string—for example, ETag: "1" (the double quotes are required by RFC 9110 for a strong ETag validator). A strong tag changes on every edit that alters the resource.',
        ],
      },
      {
        heading: '428 vs. 412 vs. 422: Ordering Your Guards',
        body: [
          'When a client submits PATCH /item, it sends back the version it edited in the If-Match request header (e.g., If-Match: "1"). Evaluate guards in a clear order before touching a single field:',
          '1. Missing If-Match → 428 Precondition Required. The endpoint refuses blind overwrites from clients that did not pass a version.',
          '2. Stale If-Match (expected !== tag()) → 412 Precondition Failed. Someone else saved a newer version first! Reject even if the JSON payload looks valid, so the client can reload and reconcile.',
          '3. Invalid payload (stock not an integer >= 0) → 422 Unprocessable Content. Do not increment version on a failed write.',
          '4. Valid match → update ONLY allowed fields (never Object.assign(item, req.body)!), increment version once, and return the updated document along with the new ETag header (e.g., "2").',
        ],
        table: {
          columns: ['Condition', 'HTTP Status', 'Item modified?', 'Version bumped?'],
          rows: [
            ['If-Match header missing', '428 Precondition Required', 'No', 'No'],
            ['If-Match does not match current ETag', '412 Precondition Failed', 'No', 'No'],
            ['Payload stock invalid (e.g., -5 or 1.2)', '422 Unprocessable Content', 'No', 'No'],
            ['Valid If-Match + valid integer stock >= 0', '200 OK + new ETag header', 'Yes (stock only)', 'Yes (+1)'],
          ],
        },
      },
      {
        heading: 'The Database Counterpart',
        body: [
          'In a single synchronous in-memory Node.js handler, checking expected !== tag() and running item.version++ cannot be interleaved. In a real database with multiple servers running asynchronously, reading version first and writing later leaves the exact race condition from Day 62!',
          'Always combine the version check and increment inside one atomic database operation—for example in MongoDB: updateOne({ sku, version: expectedVersion }, { $set: { stock: n }, $inc: { version: 1 } }). Check modifiedCount === 1 to decide between 200 and 412.',
        ],
        code: {
          label: 'Strong ETag helper and guarded PATCH flow',
          language: 'js',
          source: `const tag = () => '"' + item.version + '"'

app.get('/item', (req, res) => {
  res.set('ETag', tag()).json(item)
})

app.patch('/item', (req, res) => {
  const expected = req.get('if-match')
  if (!expected) return res.sendStatus(428)
  if (expected !== tag()) return res.sendStatus(412)
  const n = req.body?.stock
  if (!Number.isInteger(n) || n < 0) return res.sendStatus(422)
  item.stock = n
  item.version++
  res.set('ETag', tag()).json(item)
})`,
          explanation:
            'Notice only item.stock is assigned—never Object.assign(item, req.body)—so a caller cannot overwrite sku or manually forge version.',
        },
      },
    ],
    workedExample: {
      title: 'Preventing Stale Inventory Overwrites',
      scenario:
        'GET /item returns JSON with no ETag, and PATCH /item runs Object.assign(item, req.body) blindly. Repair both routes so reads send a quoted version ETag and writes enforce If-Match (428/412), validate integer stock >= 0 (422), change only stock, and advance version once.',
      steps: [
        {
          label: 'Format a strong quoted ETag helper',
          detail: 'Wrap item.version in double quotes and send it on GET /item.',
          code: `const tag = () => '"' + item.version + '"'
app.get('/item', (req, res) => res.set('ETag', tag()).json(item))`,
          language: 'js',
        },
        {
          label: 'Reject missing or stale preconditions first',
          detail: 'Use req.get("if-match") for case-insensitive lookup; return 428 when absent and 412 when mismatched.',
          code: `const expected = req.get('if-match')
if (!expected) return res.sendStatus(428)
if (expected !== tag()) return res.sendStatus(412)`,
          language: 'js',
        },
        {
          label: 'Validate stock, update safely, and return new ETag',
          detail: 'Allow 0 (out of stock), block negatives and floats, increment version once, and return the new tag.',
          code: `const n = req.body?.stock
if (!Number.isInteger(n) || n < 0) return res.sendStatus(422)
item.stock = n
item.version++
res.set('ETag', tag()).json(item)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'ETag-protected inventory item routes',
        language: 'js',
        source: `import express from 'express'

const app = express()
app.use(express.json())
export const item = { sku: 'tea', stock: 7, version: 1 }

const tag = () => '"' + item.version + '"'

app.get('/item', (req, res) => res.set('ETag', tag()).json(item))

app.patch('/item', (req, res) => {
  const expected = req.get('if-match')
  if (!expected) return res.sendStatus(428)
  if (expected !== tag()) return res.sendStatus(412)
  const n = req.body?.stock
  if (!Number.isInteger(n) || n < 0) return res.sendStatus(422)
  item.stock = n
  item.version++
  res.set('ETag', tag()).json(item)
})

export default app`,
      },
      result:
        'GET /item returns ETag: "1". Missing If-Match returns 428. Invalid stock returns 422 with stock still 7. PATCH { stock: 0, sku: "other" } with If-Match: "1" returns 200, ETag: "2", and { sku: "tea", stock: 0, version: 2 }. A second PATCH with If-Match: "1" fails with 412.',
    },
    mistakes: [
      {
        title: 'Using Object.assign(item, req.body)',
        why: 'Clients can silently overwrite protected fields like sku or reset version back to 1.',
        wrong: `Object.assign(item, req.body)`,
        right: `item.stock = n
item.version++`,
        language: 'js',
        fix: 'Explicitly assign only the validated mutable fields.',
      },
      {
        title: 'Returning an unquoted ETag',
        why: 'HTTP requires strong ETags to be wrapped in double quotes ("1", not 1). Unquoted headers fail strict clients and comparisons.',
        wrong: `res.set('ETag', String(item.version))`,
        right: `res.set('ETag', '"' + item.version + '"')`,
        language: 'js',
        fix: 'Always wrap strong ETag values in double quotes.',
      },
      {
        title: 'Incrementing version before validation passes',
        why: 'Bumping version on a rejected 422 write forces valid clients holding the real tag to hit spurious 412 conflicts.',
        wrong: `item.version++
if (!Number.isInteger(n) || n < 0) return res.sendStatus(422)`,
        right: `if (!Number.isInteger(n) || n < 0) return res.sendStatus(422)
item.stock = n
item.version++`,
        language: 'js',
        fix: 'Mutate fields and increment version only after every failure guard has returned.',
      },
    ],
    recap: [
      'Optimistic concurrency prevents lost updates by rejecting writes built on stale versions.',
      'Return a strong double-quoted ETag header on reads and successful writes.',
      'Check If-Match before mutating: 428 Precondition Required when omitted, 412 Precondition Failed when stale.',
      'Validate payload fields (422), assign only permitted fields, and increment version once on success.',
      'In real databases, combine the version filter and increment inside one atomic updateOne call.',
    ],
    tasks: [
      {
        title: 'Support ETag conditional reads (304 Not Modified)',
        prompt:
          'Add If-None-Match handling to GET /item so a client that already cached version "1" receives 304 Not Modified with an empty body and the ETag header.',
        steps: [
          'Compute const current = tag() and call res.set("ETag", current).',
          'Check if (req.get("if-none-match") === current).',
          'If equal, return res.status(304).end().',
          'Otherwise return res.json(item).',
        ],
        expected:
          'GET /item with If-None-Match: "1" returns 304 and no body while version is 1, then returns 200 with full JSON once version advances to "2".',
        reference: {
          label: 'GET /item with 304 support',
          language: 'js',
          source: `app.get('/item', (req, res) => {
  const current = tag()
  res.set('ETag', current)
  if (req.get('if-none-match') === current) {
    return res.status(304).end()
  }
  res.json(item)
})`,
          note: 'If-Match guards writes (412 on mismatch); If-None-Match optimizes reads (304 on match).',
        },
      },
    ],
    questions: [
      {
        question: 'Two editors send PATCH /item with If-Match: "1". After Editor A succeeds and bumps version to 2, what should Editor B receive?',
        options: [
          '200 OK overwriting Editor A’s edit',
          '412 Precondition Failed',
          '204 No Content',
          '428 Precondition Required',
        ],
        correct: 1,
        explanation:
          'Editor B sent a precondition (so it is not 428), and that precondition no longer matches the current ETag "2" (so it fails with 412).',
      },
      {
        question: 'When should a server return 428 Precondition Required instead of 412 Precondition Failed?',
        options: [
          'When the request omits the required If-Match header entirely',
          'When stock is negative',
          'When If-Match is quoted',
          'When the resource was deleted',
        ],
        correct: 0,
        explanation:
          '428 signals that the required precondition header is missing. 412 signals that a precondition was supplied but evaluated to false.',
      },
      {
        question: 'In a multi-server app backed by MongoDB, how do you avoid a race between checking version and updating stock?',
        options: [
          'Store version in a global JavaScript variable',
          'Use one atomic updateOne({ sku, version: expected }, { $set: { stock: n }, $inc: { version: 1 } })',
          'Read twice before writing',
          'Return 422 on every second request',
        ],
        correct: 1,
        explanation:
          'Combining the version match and increment in a single atomic database write closes the gap between checking and updating.',
      },
    ],
    nextPreview:
      'In Day 68—the Phase 4 Integration lesson—you tie together Express 5, Zod validation, atomic updates, server-side pricing, and MongoDB aggregation into one hardened Inventory & Orders API.',
    xray: 'http',
    xrayNote:
      'Use the HTTP tracer to send GET /item, copy the quoted ETag into If-Match on PATCH /item, then repeat the exact PATCH to watch the second request fail with 412.',
  },
  {
    day: 68,
    title: 'Integrating Phase 4: Hardened Inventory & Orders API',
    kind: 'Integration',
    topics: ['Express 5', 'Zod Validation', 'Atomic updateOne', 'Server-Side Pricing', 'Aggregation Report'],
    minutes: 30,
    overview:
      'Every concept from Phase 4 works together in a real backend API. In this integration lesson, you harden an Inventory & Orders service end to end: strict Zod validation rejects bad writes (422), lookup distinguishes missing SKUs (404), one guarded update prevents overselling (409), the server computes prices from trusted inventory (201), and an aggregation pipeline reports revenue strictly from accepted orders.',
    objectives: [
      'Sequence validation (422), lookup (404), atomic reservation (409), and creation (201) with zero partial writes',
      'Compute order prices strictly on the server from trusted inventory records',
      'Serve GET /inventory/:sku cleanly as a single document or 404',
      'Aggregate accepted orders into a sorted [{ sku, cents }] revenue report via /revenue',
    ],
    prerequisites: 'Days 55–67 (Express routing, Zod strictObject, MongoDB snapshots, atomic updates, aggregation pipelines).',
    sections: [
      {
        heading: 'The Five-Step Defense Order on POST /orders',
        body: [
          'When a client submits POST /orders, never jump straight to pushing an order. Route every request through five ordered gates—each returning early before either collection (inventory or orders) is mutated:',
          '1. Shape validation (Zod → 422): accept only { sku, qty } where sku is a non-empty string and qty is a positive integer. Using z.strictObject() blocks clients from sneaking in { price: 1 } or { cents: 0 }.',
          '2. Resource lookup (404): verify the requested SKU exists in inventory. Separating 404 (unknown product) from 409 (out of stock) lets clients show the right message.',
          '3. Atomic reservation (updateOne → 409): match { sku, available: { $gte: qty } } and apply { $inc: { available: -qty } }. If modifiedCount is 0, return 409 Conflict—never create an order!',
          '4. Server-side pricing (201): compute cents: item.price * qty from the trusted inventory item, append the snapshot order, and return 201 Created.',
        ],
        table: {
          columns: ['Gate', 'Failure check', 'Status', 'Inventory / Orders mutated?'],
          rows: [
            ['1. Zod strictObject', 'Bad qty (0, 0.5) or extra key (price)', '422', 'Neither'],
            ['2. Inventory lookup', 'SKU not found in catalog', '404', 'Neither'],
            ['3. Atomic updateOne', 'modifiedCount === 0 (insufficient stock)', '409', 'Neither'],
            ['4. Order creation', 'All gates passed; server computes cents', '201', 'Both updated together'],
          ],
        },
      },
      {
        heading: 'Why Clients Never Supply Prices',
        body: [
          'One of the oldest e-commerce security bugs is trusting a client-supplied price or cents field. Any user with browser DevTools can change $4.25 to $0.01 before submitting checkout.',
          'By validating POST /orders with z.strictObject({ sku, qty })—rejecting any price field with 422—and reading item.price exclusively from your server’s inventory record, you guarantee every recorded order reflects the genuine catalog price at checkout time.',
        ],
      },
      {
        heading: 'Consistent Reporting from Accepted Orders Only',
        body: [
          'Because every rejected attempt (422, 404, 409) returned before pushing to orders, the orders collection acts as a clean ledger of confirmed, server-priced sales. GET /revenue simply runs a focused three-stage aggregation pipeline—$group by $sku summing $cents, $project to hide _id and rename to sku, and $sort by sku: 1—so repeated sales combine accurately and zero failed requests leak into revenue.',
          'Note on real production MongoDB: the synchronous in-memory demo cannot fail halfway between decrementing inventory and pushing the order. In a distributed MongoDB deployment, wrap both writes inside a multi-document transaction (with retries) and accept an Idempotency-Key header so retried network requests never charge a customer twice.',
        ],
      },
    ],
    workedExample: {
      title: 'Hardening the Inventory & Orders API',
      scenario:
        'GET /inventory/:sku dumps the whole array, POST /orders stores unvalidated orders with cents: 0 without deducting stock, and GET /revenue dumps raw orders. Harden all three endpoints together.',
      steps: [
        {
          label: 'Define the strict Zod schema and fix GET /inventory/:sku',
          detail: 'Accept only non-empty sku and positive integer qty. Return the single matched inventory item or 404.',
          code: `const input = z.strictObject({
  sku: z.string().min(1),
  qty: z.number().int().positive(),
})

app.get('/inventory/:sku', (req, res) => {
  const item = inventory.find((i) => i.sku === req.params.sku)
  if (!item) return res.sendStatus(404)
  res.json(item)
})`,
          language: 'js',
        },
        {
          label: 'Guard POST /orders with 422 → 404 → 409 → 201',
          detail: 'Validate input, find item, reserve atomically with updateOne, then push the server-priced order only after reservation succeeds.',
          code: `const parsed = input.safeParse(req.body)
if (!parsed.success) return res.sendStatus(422)
const { sku, qty } = parsed.data
const item = inventory.find((i) => i.sku === sku)
if (!item) return res.sendStatus(404)
const result = updateOne(
  inventory,
  { sku, available: { $gte: qty } },
  { $inc: { available: -qty } }
)
if (!result.modifiedCount) return res.sendStatus(409)
const order = { sku, qty, cents: item.price * qty }
orders.push(order)
res.status(201).json(order)`,
          language: 'js',
        },
        {
          label: 'Aggregate confirmed revenue sorted by sku',
          detail: 'Sum $cents per $sku, hide _id, and sort alphabetically.',
          code: `app.get('/revenue', (req, res) => {
  res.json(
    aggregate(orders, [
      { $group: { _id: '$sku', cents: { $sum: '$cents' } } },
      { $project: { _id: 0, sku: '$_id', cents: 1 } },
      { $sort: { sku: 1 } },
    ])
  )
})`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Complete hardened Inventory & Orders API',
        language: 'js',
        source: `import express from 'express'
import { z } from 'zod'
import { updateOne, aggregate } from 'mingo'

const app = express()
app.use(express.json())

export const inventory = [
  { sku: 'tea', available: 5, price: 150 },
  { sku: 'cake', available: 3, price: 425 },
]
export const orders = []

const input = z.strictObject({
  sku: z.string().min(1),
  qty: z.number().int().positive(),
})

app.get('/inventory/:sku', (req, res) => {
  const item = inventory.find((i) => i.sku === req.params.sku)
  if (!item) return res.sendStatus(404)
  res.json(item)
})

app.post('/orders', (req, res) => {
  const parsed = input.safeParse(req.body)
  if (!parsed.success) return res.sendStatus(422)
  const { sku, qty } = parsed.data
  const item = inventory.find((i) => i.sku === sku)
  if (!item) return res.sendStatus(404)
  const result = updateOne(
    inventory,
    { sku, available: { $gte: qty } },
    { $inc: { available: -qty } }
  )
  if (!result.modifiedCount) return res.sendStatus(409)
  const order = { sku, qty, cents: item.price * qty }
  orders.push(order)
  res.status(201).json(order)
})

app.get('/revenue', (req, res) => {
  res.json(
    aggregate(orders, [
      { $group: { _id: '$sku', cents: { $sum: '$cents' } } },
      { $project: { _id: 0, sku: '$_id', cents: 1 } },
      { $sort: { sku: 1 } },
    ])
  )
})

export default app`,
      },
      result:
        'Invalid inputs (qty: 0, qty: 0.5, extra price key) return 422; unknown SKUs return 404; ordering 2 tea reserves stock down to 3 and returns 201 { sku: "tea", qty: 2, cents: 300 }. Two competing orders for 2 tea when 3 remain produce exactly [201, 409] with available: 1. Adding 1 cake makes GET /revenue return [{ sku: "cake", cents: 425 }, { sku: "tea", cents: 600 }].',
    },
    mistakes: [
      {
        title: 'Creating the order before checking result.modifiedCount',
        why: 'When stock runs out, the order still enters orders and inflates /revenue despite the failed reservation.',
        wrong: `updateOne(inventory, { sku, available: { $gte: qty } }, { $inc: { available: -qty } })
orders.push({ sku, qty, cents: item.price * qty })`,
        right: `const result = updateOne(inventory, { sku, available: { $gte: qty } }, { $inc: { available: -qty } })
if (!result.modifiedCount) return res.sendStatus(409)
orders.push({ sku, qty, cents: item.price * qty })`,
        language: 'js',
        fix: 'Branch on !result.modifiedCount and return 409 before pushing to orders.',
      },
      {
        title: 'Returning 404 for both missing SKU and out-of-stock SKU',
        why: 'An existing product with 0 units left is a state conflict (409), not a missing catalog entry (404).',
        wrong: `const result = updateOne(inventory, { sku, available: { $gte: qty } }, { $inc: { available: -qty } })
if (!result.modifiedCount) return res.sendStatus(404)`,
        right: `const item = inventory.find((i) => i.sku === sku)
if (!item) return res.sendStatus(404)
const result = updateOne(inventory, { sku, available: { $gte: qty } }, { $inc: { available: -qty } })
if (!result.modifiedCount) return res.sendStatus(409)`,
        language: 'js',
        fix: 'Look up the SKU first (404 if absent), then reserve atomically (409 if insufficient stock).',
      },
      {
        title: 'Allowing price fields in POST /orders',
        why: 'Clients could tamper with prices unless rejected by z.strictObject and recomputed server-side.',
        wrong: `const input = z.object({ sku: z.string(), qty: z.number(), price: z.number() })`,
        right: `const input = z.strictObject({ sku: z.string().min(1), qty: z.number().int().positive() })`,
        language: 'js',
        fix: 'Reject unknown keys with z.strictObject and calculate cents strictly from item.price * qty.',
      },
    ],
    recap: [
      'Order your write endpoint guards: Zod strict validation (422) → lookup (404) → atomic conditional update (409) → server-priced creation (201).',
      'Never trust client-supplied prices; always multiply server inventory price by validated qty.',
      'Ensure zero partial writes so failed attempts touch neither inventory nor orders.',
      'Run GET /revenue through $group → $project → $sort so repeated orders aggregate cleanly without _id.',
      'In distributed MongoDB deployments, wrap inventory + order writes in a transaction and add Idempotency-Key support for safe retries.',
    ],
    tasks: [
      {
        title: 'Add Idempotency-Key protection for safe retries',
        prompt:
          'When a client loses its network connection after POST /orders commits, retrying sends the same request twice. Add an in-memory idempotency Map keyed by the Idempotency-Key header so retries return the original 201 order without deducting stock again.',
        steps: [
          'Create const seen = new Map() outside the route.',
          'Read const key = req.get("idempotency-key") inside POST /orders.',
          'If key && seen.has(key), return res.status(201).json(seen.get(key)) immediately before reserving stock.',
          'After creating a new order, save seen.set(key, order) when key is present.',
        ],
        expected:
          'Sending the same POST /orders twice with Idempotency-Key: "ord-1" reserves stock only once, creates one ledger entry, and returns the exact same 201 order both times.',
        reference: {
          label: 'Idempotent POST /orders extension',
          language: 'js',
          source: `const seen = new Map()

app.post('/orders', (req, res) => {
  const key = req.get('idempotency-key')
  if (key && seen.has(key)) {
    return res.status(201).json(seen.get(key))
  }
  const parsed = input.safeParse(req.body)
  if (!parsed.success) return res.sendStatus(422)
  const { sku, qty } = parsed.data
  const item = inventory.find((i) => i.sku === sku)
  if (!item) return res.sendStatus(404)
  const result = updateOne(
    inventory,
    { sku, available: { $gte: qty } },
    { $inc: { available: -qty } }
  )
  if (!result.modifiedCount) return res.sendStatus(409)
  const order = { sku, qty, cents: item.price * qty }
  orders.push(order)
  if (key) seen.set(key, order)
  res.status(201).json(order)
})`,
          note: 'In production, persist idempotency keys with a unique index in the same transaction as the order and stock update.',
        },
      },
    ],
    questions: [
      {
        question: 'A conditional stock updateOne matches zero records because available < qty. Is creating the order still valid?',
        options: [
          'Yes—record the sale and backfill inventory later',
          'No—return 409 Conflict without creating an order or inflating revenue',
          'Yes, with cents set to 0',
          'No—return 204 No Content',
        ],
        correct: 1,
        explanation:
          'Order creation depends strictly on a successful reservation. Returning 409 before pushing to orders prevents overselling and keeps /revenue accurate.',
      },
      {
        question: 'Why does POST /orders return 404 when the SKU does not exist, rather than 409?',
        options: [
          '404 distinguishes a missing resource from an existing product that simply lacks sufficient stock (409)',
          'Express 5 forbids 409 on POST routes',
          '409 is only for JSON syntax errors',
          'Zod returns 404 automatically',
        ],
        correct: 0,
        explanation:
          'Clear status codes tell clients how to recover: 422 means fix the payload, 404 means the product does not exist, and 409 means retry with less quantity.',
      },
      {
        question: 'Why should POST /orders use z.strictObject({ sku, qty }) and compute cents as item.price * qty?',
        options: [
          'To skip running the revenue aggregation pipeline',
          'To prevent clients from forging prices or injecting unexpected fields into the order ledger',
          'Because MongoDB cannot multiply numbers',
          'To make GET /inventory/:sku return faster',
        ],
        correct: 1,
        explanation:
          'Pricing is a server responsibility. Rejecting extra fields like price and calculating cents from trusted server records eliminates price-tampering bugs.',
      },
    ],
    nextPreview:
      'You have completed Phase 4—Node.js core internals, hardened Express 5 APIs, and MongoDB modeling, indexing, and aggregation. Next, Phase 5 builds production architecture, testing, authentication, and deployment.',
    xray: 'mongo',
    xrayNote:
      'Inspect $match and $group in the MongoDB visualizer to verify that only accepted, reserved orders reach the revenue ledger and repeated SKUs collapse cleanly.',
  },
]

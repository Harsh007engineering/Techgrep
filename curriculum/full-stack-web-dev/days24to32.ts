import type { Lesson } from '../../src/types'

export const days24to32: Lesson[] = [
  {
    day: 24,
    title: 'Promises, chaining & error propagation',
    kind: 'Concept',
    topics: ['Promise states', '.then() chaining', 'Detached promises', 'Error propagation'],
    minutes: 22,
    overview:
      'Asynchronous work—reading a draft, uploading a file, or querying a server—finishes later, not on the next line. A Promise represents that eventual outcome so your code can sequence steps and forward failures reliably. When you forget to return an inner promise or add a catch that returns a fake success value, your UI lies to the user by declaring "done" too early or hiding real errors. Today you will master promise states, chaining, and honest error propagation.',
    objectives: [
      'Describe the three states of a Promise (pending, fulfilled, rejected) and why settlement is one-way.',
      'Explain how every .then() returns a brand-new promise that adopts a returned value or nested promise.',
      'Spot detached promises that finish after the outer chain has already resolved.',
      'Let rejections propagate unchanged instead of swallowing errors inside a misleading .catch().',
    ],
    prerequisites: 'Days 16–18: functions, callbacks, and scope.',
    sections: [
      {
        heading: 'Three states and one-way settlement',
        body: [
          'A Promise starts in the pending state while an operation is still in flight. Once the operation finishes, the promise settles permanently into exactly one of two final states: fulfilled (with a value) or rejected (with a reason, usually an Error).',
          'After a promise settles, its state and value can never change again. Calling resolve or reject a second time does nothing, which makes promises much safer than raw callbacks that might accidentally fire twice.',
        ],
        table: {
          columns: ['State', 'Meaning', 'Handlers triggered'],
          rows: [
            ['pending', 'Operation is still running', 'None yet'],
            ['fulfilled', 'Finished successfully with a value', 'Next .then(onFulfilled)'],
            ['rejected', 'Failed with an error reason', 'Next .catch(onRejected) or second arg of .then'],
          ],
        },
      },
      {
        heading: 'Every .then() creates a new link in the chain',
        body: [
          'The secret to promise chaining is simple: calling p.then(fn) always returns a brand-new promise. What happens to that new promise depends strictly on what fn returns or throws.',
          'If fn returns a plain value (like receipt.id), the next link fulfills with that value. If fn throws an error, the next link rejects with that error. Crucially, if fn returns another promise (like upload(draft)), the next link waits and adopts that inner promise’s eventual outcome.',
        ],
        code: {
          label: 'Returning an inner promise vs detaching it',
          language: 'js',
          source: `function step(name, value) {
  return new Promise(resolve => {
    setTimeout(() => {
      console.log('Finished:', name)
      resolve(value)
    }, 20)
  })
}

// Detached: the chain does NOT wait for step('upload')!
step('read (bad)', 'notes')
  .then(draft => {
    step('upload (bad)', 'id-7') // Missing return!
  })
  .then(result => console.log('Bad chain received:', result))

// Connected: returning the promise links the chain properly
step('read (good)', 'notes')
  .then(draft => step('upload (good)', 'id-7'))
  .then(result => console.log('Good chain received:', result))`,
          explanation:
            'Without return, the callback finishes immediately with undefined, so "Bad chain received: undefined" logs before upload (bad) even finishes.',
          output: `Finished: read (bad)
Bad chain received: undefined
Finished: read (good)
Finished: upload (bad)
Finished: upload (good)
Good chain received: id-7`,
        },
      },
      {
        heading: 'Stop swallowing errors with .catch()',
        body: [
          'When an error happens in any .then() link, JavaScript skips every subsequent fulfilled-only .then() and jumps straight to the nearest .catch(). That makes error handling clean and centralized.',
          'However, a .catch() callback behaves just like a .then() callback: if it returns a normal value like "done", the chain recovers and looks FULFILLED to whoever awaits it! A service helper like publish(read, upload) should usually leave errors alone so the UI can decide whether to show a retry button or an offline banner.',
        ],
        code: {
          label: 'Swallowing vs propagating an error',
          language: 'js',
          source: `const readFail = () => Promise.reject(new Error('offline'))

// Bad: converts rejection into a fake success string
readFail()
  .catch(() => 'done')
  .then(val => console.log('Caller thinks it succeeded:', val))

// Good: preserve the rejection so the caller handles it
readFail()
  .then(draft => draft.trim())
  .catch(err => console.log('Caller saw real error:', err.message))`,
          explanation:
            'Removing the premature .catch(() => "done") lets the original Error object reach the caller with its identity and message intact.',
          output: `Caller thinks it succeeded: done
Caller saw real error: offline`,
        },
      },
    ],
    workedExample: {
      title: 'Preserve a promise chain',
      scenario:
        'A save banner says "done" before the upload finishes, and failed uploads appear successful. Repair publish(read, upload) so it passes the trimmed draft to upload only after read resolves, waits for the upload receipt, returns receipt.id, and propagates either failure unchanged.',
      steps: [
        {
          label: 'Find the two bugs in the starter code',
          detail:
            'upload(draft) is missing a return (so it runs detached) and .trim() is missing; meanwhile .then(() => "done") discards the receipt and .catch(() => "done") hides every rejection.',
          code: `export function publish(read, upload) {
  return read()
    .then(draft => {
      upload(draft)
    })
    .then(() => 'done')
    .catch(() => 'done')
}`,
          language: 'js',
        },
        {
          label: 'Return upload(draft.trim()) from the first .then()',
          detail:
            'Using a concise arrow function draft => upload(draft.trim()) implicitly returns the inner upload promise, keeping the outer promise pending until upload settles.',
        },
        {
          label: 'Extract receipt.id in the second .then()',
          detail:
            'Replace .then(() => "done") with .then(receipt => receipt.id) so the caller receives the real receipt id.',
        },
        {
          label: 'Remove the swallowing .catch()',
          detail:
            'Without .catch(() => "done"), rejections from either read() or upload() bypass the mapping step and propagate with their original Error instance.',
        },
      ],
      solution: {
        label: 'Connected publish(read, upload) promise chain',
        language: 'js',
        source: `export function publish(read, upload) {
  return read()
    .then(draft => upload(draft.trim()))
    .then(receipt => receipt.id)
}

publish(
  async () => '  notes  ',
  async text => {
    console.log('Uploading:', JSON.stringify(text))
    return { id: 'a13' }
  }
).then(id => console.log('Receipt ID:', id))`,
      },
      result: 'Logs Uploading: "notes" and then Receipt ID: a13. While upload is still pending, publish’s returned promise remains pending; any read or upload error rejects unchanged.',
    },
    mistakes: [
      {
        title: 'Using curly braces without return inside .then()',
        why: 'Adding braces turns an arrow function into a block body that returns undefined unless you write return explicitly.',
        wrong: `.then(draft => {
  upload(draft.trim())
})`,
        right: `.then(draft => {
  return upload(draft.trim())
})`,
        language: 'js',
        fix: 'Always write return (or remove the curly braces) whenever you launch a promise inside .then().',
      },
      {
        title: 'Adding .catch(() => "done") inside a data-layer helper',
        why: 'Returning a normal value from .catch() flips a rejected promise back into a fulfilled one, hiding outages from the caller.',
        wrong: `return upload(data).catch(() => 'done')`,
        right: `return upload(data)`,
        language: 'js',
        fix: 'Let failures reject to the UI or boundary that can show an accurate message or retry control.',
      },
    ],
    recap: [
      'A Promise transitions once from pending to either fulfilled or rejected.',
      'Every .then() creates and returns a brand-new promise representing that step’s outcome.',
      'Returning an inner promise from .then() makes the outer chain wait for and adopt its result.',
      'Forgetting return starts detached background work and passes undefined to the next link.',
      'A .catch() that returns a value swallows errors; omit it in service helpers so rejections propagate cleanly.',
    ],
    tasks: [
      {
        title: 'Add a precondition check to the chain',
        prompt:
          'Write publishNonEmpty(read, upload) that trims the draft, throws new Error("Empty draft") without calling upload if the trimmed string is empty, and otherwise uploads and returns receipt.id.',
        steps: [
          'Start with return read().then(draft => { ... }).',
          'Trim draft; if !clean, throw new Error("Empty draft") inside the .then() callback.',
          'Otherwise return upload(clean).',
          'Chain .then(receipt => receipt.id) and test both "   " and "  hi  ".',
        ],
        expected: 'Blank input rejects with Error("Empty draft") without calling upload; valid input trims, uploads, and resolves to receipt.id.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function publishNonEmpty(read, upload) {
  return read()
    .then(draft => {
      const clean = draft.trim()
      if (!clean) throw new Error('Empty draft')
      return upload(clean)
    })
    .then(receipt => receipt.id)
}`,
          note: 'Throwing synchronously inside .then() cleanly turns the returned promise into a rejection.',
        },
      },
    ],
    questions: [
      {
        question: 'A .then() callback starts an async upload() promise inside curly braces but forgets the return keyword. What does the next .then() receive?',
        options: [
          'The resolved value of upload()',
          'undefined, immediately after the callback finishes',
          'A SyntaxError from JavaScript',
          'The pending upload promise object',
        ],
        correct: 1,
        explanation:
          'A promise chain adopts a nested promise only when the handler returns it. Without return, the callback returns undefined and the next link runs immediately.',
      },
      {
        question: 'What happens if .catch(() => "done") sits at the end of a failing promise chain?',
        options: [
          'The returned promise still rejects with the original error',
          'The chain retries upload automatically',
          'The returned promise fulfills with "done", hiding the failure from the caller',
          'The browser displays an error popup automatically',
        ],
        correct: 2,
        explanation:
          'A .catch() handler that returns a normal value converts the rejection into a fulfilled promise carrying that return value.',
      },
      {
        question: 'Can a fulfilled Promise later switch to rejected if a second reject() call runs inside the executor?',
        options: [
          'Yes, the latest call always wins',
          'No, once a Promise settles its state and result are permanent',
          'Only inside a microtask',
          'Only if .catch() is attached',
        ],
        correct: 1,
        explanation:
          'Promise settlement is strictly one-way: pending → fulfilled OR pending → rejected.',
      },
    ],
    nextPreview:
      'Next, in Day 25, you will write cleaner asynchronous code with async/await—and avoid accidentally serializing independent requests that should run in parallel.',
    xray: 'loop',
    xrayNote:
      'Open Microtask drain in the visualizer and advance until job one schedules job three. Watch why job two still executes before job three.',
  },
  {
    day: 25,
    title: 'async/await, concurrency & Promise.allSettled',
    kind: 'Concept',
    topics: ['async/await execution', 'Serial vs concurrent', 'Promise.all vs allSettled', 'Partial failures'],
    minutes: 22,
    overview:
      'async and await make promise chains read like top-to-bottom synchronous code, which is wonderful for clarity—until you drop await inside a for...of loop and accidentally force independent requests to wait in single file. On a dashboard loading weather, local time, and news, one slow or broken panel should neither stall the others nor wipe out the entire screen. Today you will start work concurrently and join mixed outcomes safely with Promise.allSettled.',
    objectives: [
      'Explain why await inside a for...of loop serializes independent async operations.',
      'Start independent promises together first, then await their combined result.',
      'Compare Promise.all, Promise.allSettled, and Promise.race to pick the right combinator.',
      'Preserve input order and falsy values (0, false, "") while mapping rejected loaders to null.',
    ],
    prerequisites: 'Day 24 promise states and chaining.',
    sections: [
      {
        heading: 'How async/await actually executes',
        body: [
          'Marking a function async means it always returns a Promise. When you call it, its body runs synchronously right up until the first await expression. At that await, the function pauses, returns a pending promise to its caller, and schedules the remainder of the function as a microtask once the awaited promise settles.',
          'Because await pauses the surrounding function, putting await directly inside a for...of loop prevents iteration 2 from even starting until iteration 1 finishes. If three panels each take 200 ms, serial awaiting takes 600 ms instead of 200 ms.',
        ],
        code: {
          label: 'Serial loop vs starting promises together',
          language: 'js',
          source: `async function wait(label, ms) {
  console.log('Start:', label)
  await new Promise(r => setTimeout(r, ms))
  return label
}

async function loadConcurrent(loaders) {
  const pending = loaders.map(load => load()) // Starts ALL right now!
  return Promise.all(pending)
}

loadConcurrent([
  () => wait('weather', 30),
  () => wait('time', 10),
]).then(values => console.log('Order preserved:', values))`,
          explanation:
            'Calling loaders.map(load => load()) invokes every loader in the same synchronous turn. Even though time finishes first, the output keeps input order: ["weather", "time"].',
          output: `Start: weather
Start: time
Order preserved: [ 'weather', 'time' ]`,
        },
      },
      {
        heading: 'Choosing between Promise.all, Promise.allSettled, and Promise.race',
        body: [
          'Once you have an array of already-started promises, JavaScript offers built-in combinators to wait for them. Each combinator matches a different failure policy—there is no one-size-fits-all choice.',
          'For independent dashboard panels where a broken news feed should not blank out weather and clock, Promise.allSettled is ideal: it waits for every promise to finish and returns an array of status objects in input order.',
        ],
        table: {
          columns: ['Combinator', 'Resolves when', 'If one promise rejects', 'Return shape'],
          rows: [
            ['Promise.all(list)', 'ALL fulfill', 'Rejects immediately (fail-fast)', 'Array of values in input order'],
            ['Promise.allSettled(list)', 'ALL finish (fulfill or reject)', 'Never rejects; records the failure', '[{ status: "fulfilled", value } | { status: "rejected", reason }]'],
            ['Promise.race(list)', 'FIRST settles', 'Rejects if the first to settle rejected', 'Single value or rejection of winner'],
          ],
        },
      },
      {
        heading: 'Preserving falsy values and empty inputs',
        body: [
          'When converting Promise.allSettled records back to panel data, check row.status === "fulfilled" explicitly—never rely on truthiness like row.value || null. Valid panel values like 0 (freezing temperature), "" (empty alert), or false (rain flag) are falsy and would be wrongly turned into null!',
          'Promise.allSettled([]) also resolves immediately to [], making empty input lists clean with zero special-case code. Note that in huge production systems with thousands of URLs, you would bound concurrency (e.g., 5–10 at a time) to avoid overwhelming servers.',
        ],
        code: {
          label: 'Explicit status check preserves 0 and false',
          language: 'js',
          source: `function unwrap(rows) {
  return rows.map(row => (row.status === 'fulfilled' ? row.value : null))
}

const sample = [
  { status: 'fulfilled', value: 0 },
  { status: 'rejected', reason: new Error('timeout') },
  { status: 'fulfilled', value: false },
]

console.log(unwrap(sample))`,
          explanation:
            'Checking row.status keeps 0 and false untouched while turning only the rejected entry into null.',
          output: `[ 0, null, false ]`,
        },
      },
    ],
    workedExample: {
      title: 'Load independent panels concurrently',
      scenario:
        'A travel page loads weather, local time, and news sequentially using await inside for...of. Worse, if news throws, the whole page crashes. Refactor panels(loaders) to call every loader immediately, wait for all of them, and return values in input order with null for any rejected loader.',
      steps: [
        {
          label: 'Identify the serial loop and missing error isolation',
          detail:
            'In the starter, each iteration pauses at await load(), and a single rejection aborts the whole function.',
          code: `export async function panels(loaders) {
  const result = []
  for (const load of loaders) {
    result.push(await load())
  }
  return result
}`,
          language: 'js',
        },
        {
          label: 'Invoke every loader upfront with map()',
          detail:
            'const pending = loaders.map(load => load()) calls each loader once right away in the same turn so all work overlaps.',
        },
        {
          label: 'Join with Promise.allSettled(pending)',
          detail:
            'await Promise.allSettled(pending) waits until every loader finishes—even if one throws—and preserves the original slot order.',
        },
        {
          label: 'Map each record to value or null',
          detail:
            'Return rows.map(row => row.status === "fulfilled" ? row.value : null). Empty input [] naturally returns [].',
        },
      ],
      solution: {
        label: 'Concurrent panels() loader',
        language: 'js',
        source: `export async function panels(loaders) {
  const pending = loaders.map(load => load())
  const rows = await Promise.allSettled(pending)
  return rows.map(row =>
    row.status === 'fulfilled' ? row.value : null
  )
}

panels([
  async () => 0,
  async () => { throw new Error('out') },
  async () => false,
]).then(console.log)`,
      },
      result: 'All three loaders start before any finishes, and the logged output is [0, null, false].',
    },
    mistakes: [
      {
        title: 'Using await inside a for...of loop for independent tasks',
        why: 'Each await pauses the loop until that single promise settles, turning concurrent work into a slow queue.',
        wrong: `for (const load of loaders) {
  results.push(await load())
}`,
        right: `const rows = await Promise.allSettled(loaders.map(load => load()))`,
        language: 'js',
        fix: 'Start all independent promises first with map(), then await their combinator once.',
      },
      {
        title: 'Using row.value || null when unwrapping results',
        why: 'Legitimate falsy values like 0, false, or "" get wrongly overwritten with null.',
        wrong: `rows.map(row => row.value || null)`,
        right: `rows.map(row => (row.status === 'fulfilled' ? row.value : null))`,
        language: 'js',
        fix: 'Branch on row.status === "fulfilled" rather than testing value truthiness.',
      },
    ],
    recap: [
      'Calling an async function runs synchronously up to its first await, then suspends and returns a Promise.',
      'Placing await inside for...of serializes iterations; map functions to promises first for concurrency.',
      'Promise.all fails fast; Promise.allSettled waits for every outcome; Promise.race follows the first to settle.',
      'Promise.allSettled preserves input order regardless of which request arrives first.',
      'Check row.status === "fulfilled" so valid falsy values like 0 and false are never coerced to null.',
    ],
    tasks: [
      {
        title: 'Return both data and failure count',
        prompt:
          'Write loadSummary(loaders) that starts all loaders concurrently, uses Promise.allSettled, and returns { values, failed } where values maps rejections to null and failed counts how many loaders rejected.',
        steps: [
          'Start all loaders using loaders.map(load => load()).',
          'Await Promise.allSettled(pending).',
          'Compute values using row.status === "fulfilled" ? row.value : null.',
          'Compute failed with rows.filter(row => row.status === "rejected").length and return { values, failed }.',
        ],
        expected: 'For [ok("a"), fail(), ok(0)], returns { values: ["a", null, 0], failed: 1 }.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `async function loadSummary(loaders) {
  const rows = await Promise.allSettled(loaders.map(load => load()))
  const values = rows.map(row =>
    row.status === 'fulfilled' ? row.value : null
  )
  const failed = rows.filter(row => row.status === 'rejected').length
  return { values, failed }
}`,
          note: 'Reporting failed alongside values lets the UI show a subtle warning banner while keeping working panels visible.',
        },
      },
    ],
    questions: [
      {
        question: 'What happens when you write await inside a for...of loop over independent network loaders?',
        options: [
          'JavaScript automatically runs all iterations in parallel',
          'Each iteration starts only after the previous awaited promise settles',
          'Promise.allSettled is invoked implicitly',
          'Only the first loader runs and the rest are skipped',
        ],
        correct: 1,
        explanation:
          'The loop cannot advance past await until the current promise resolves or rejects, forcing sequential execution.',
      },
      {
        question: 'Three panels start together: news (10 ms, rejects), weather (40 ms, returns "18°C"), clock (5 ms, returns "12:00"). What does Promise.allSettled return?',
        options: [
          'It rejects immediately with the news error',
          'Only ["12:00", "18°C"] in arrival order',
          'Three status records in input order: news rejected, weather fulfilled, clock fulfilled',
          'Only the first promise to finish',
        ],
        correct: 2,
        explanation:
          'Promise.allSettled never rejects, waits for every promise to finish, and always aligns its output array with the input array order.',
      },
      {
        question: 'Why should you check row.status === "fulfilled" instead of Boolean(row.value)?',
        options: [
          'Fulfilled promises can legitimately hold falsy values like 0, false, or ""',
          'Rejected promises always store true in row.value',
          'Boolean() throws on objects',
          'row.value is a Promise until awaited again',
        ],
        correct: 0,
        explanation:
          'Checking status avoids accidentally treating a valid value like 0°C or false as a missing/failed panel.',
      },
    ],
    nextPreview:
      'Next, in Day 26, you will peek under the hood of the JavaScript event loop—seeing why microtasks beat setTimeout(..., 0) and how to batch bursts of updates into a single redraw.',
    xray: 'loop',
    xrayNote:
      'Run Await a value in the visualizer. Find the point where the caller continues running synchronously while the async function stays suspended until its promise resolves.',
  },
  {
    day: 26,
    title: 'The event loop, microtasks & batching',
    kind: 'Concept',
    topics: ['Call stack', 'Microtask vs task queue', 'queueMicrotask', 'Reentrancy snapshots'],
    minutes: 22,
    overview:
      'JavaScript runs your code on a single main thread, yet handles timers, clicks, and promises smoothly thanks to the event loop. Not all queued callbacks share the same line: promise callbacks and queueMicrotask run in the high-priority microtask queue, which drains completely before the browser grabs the next timer task. Understanding that order lets you batch a rapid burst of cart updates into one efficient redraw—safely, even if the redraw triggers another update.',
    objectives: [
      'Contrast the synchronous call stack, microtask queue, and task (macrotask) queue.',
      'Predict execution order between synchronous code, queueMicrotask / Promise.then, and setTimeout(..., 0).',
      'Batch synchronous updates into one scheduled flush using queueMicrotask.',
      'Detach a snapshot array before invoking user callbacks so reentrant updates start a clean new batch.',
    ],
    prerequisites: 'Days 24–25 promises and async/await.',
    sections: [
      {
        heading: 'Three places work happens: stack, microtasks, and tasks',
        body: [
          'First, synchronous code executes line by line on the call stack until the stack is empty. Nothing queued can interrupt code currently running on the stack.',
          'The instant the call stack empties, the event loop drains the entire microtask queue—including any new microtasks queued while draining—before picking up a single task (macrotask) like setTimeout(..., 0) or a click handler. That is why a microtask always beats a zero-delay timer, even if the timer was registered earlier!',
        ],
        table: {
          columns: ['Queue / Area', 'When it runs', 'Common sources', 'Pitfall'],
          rows: [
            ['Call stack', 'Immediately, to completion', 'Regular function calls', 'Long loops freeze the UI'],
            ['Microtask queue', 'Right after stack empties; drains completely', 'Promise.then/await, queueMicrotask', 'Infinite self-queuing starves rendering/timers'],
            ['Task queue', 'One task per turn, after microtasks clear', 'setTimeout, setInterval, DOM events', 'Minimum delay / extra turn before running'],
          ],
        },
        code: {
          label: 'Predict the event loop log order',
          language: 'js',
          source: `console.log('1: sync start')
setTimeout(() => console.log('4: timer task'), 0)
queueMicrotask(() => console.log('3: microtask'))
console.log('2: sync end')`,
          explanation:
            'Synchronous logs finish first (1, 2). When the stack clears, the microtask drains (3) before the event loop ever runs the timer task (4).',
          output: `1: sync start
2: sync end
3: microtask
4: timer task`,
        },
      },
      {
        heading: 'Batching a synchronous burst into one microtask',
        body: [
          'Suppose adding three items to a cart in one click calls enqueue(1), enqueue(2), and enqueue(3) synchronously. Without batching, each call triggers an expensive DOM redraw. With setTimeout(..., 0) on every call, you still fire three redraws on the next task.',
          'Instead, keep a pending array inside a closure. Every call pushes its item onto pending. Only when pending.length === 1 (meaning no flush is scheduled yet) do you call queueMicrotask to flush the batch. Calls 2 and 3 just append to the existing array.',
        ],
        code: {
          label: 'Scheduling exactly one flush per burst',
          language: 'js',
          source: `function makeBatcher(draw) {
  let pending = []
  return value => {
    pending.push(value)
    if (pending.length !== 1) return // Flush already scheduled
    queueMicrotask(() => {
      const snapshot = pending
      pending = [] // Detach BEFORE calling draw!
      draw(snapshot)
    })
  }
}

const put = makeBatcher(values => console.log('Draw:', values))
put('one')
put('two')
put('three')`,
          explanation:
            'All three calls happen on the same stack, so only the first sees pending.length === 1 and schedules queueMicrotask. draw runs once with ["one", "two", "three"].',
          output: `Draw: [ 'one', 'two', 'three' ]`,
        },
      },
      {
        heading: 'Detaching the snapshot for reentrancy and safety',
        body: [
          'Look closely at the two lines inside queueMicrotask: const snapshot = pending; pending = []; draw(snapshot). Why swap in a brand-new empty array instead of running draw(pending); pending.length = 0?',
          'Two huge reasons: first, if the caller keeps a reference to snapshot (for logging or diffing), pending.length = 0 would silently wipe out their array! Second, if draw() itself calls enqueue(4) (reentrancy), pending is already empty, so pending.length becomes 1 and cleanly schedules a fresh follow-up microtask with [4].',
        ],
        points: [
          'Swapping pending = [] guarantees each snapshot array is never mutated after delivery.',
          'Be careful with microtask chains: a callback that unconditionally enqueues another item every flush will starve timers and painting forever.',
        ],
      },
    ],
    workedExample: {
      title: 'Batch a burst into one microtask',
      scenario:
        'A shopping cart redraws once per synchronous update via setTimeout(() => draw(pending), 0), causing repeated redraws that share a single mutable array. Rewrite batch(draw) to schedule one microtask per burst and detach each snapshot before invoking draw.',
      steps: [
        {
          label: 'Inspect the broken starter batcher',
          detail:
            'It uses const pending = [] (cannot swap reference) and calls setTimeout on every enqueue, firing draw once per item with the same array.',
          code: `export function batch(draw) {
  const pending = []
  return value => {
    pending.push(value)
    setTimeout(() => draw(pending), 0)
  }
}`,
          language: 'js',
        },
        {
          label: 'Switch pending to let and guard scheduling',
          detail:
            'Change const pending = [] to let pending = []. After pending.push(value), return early if pending.length !== 1.',
        },
        {
          label: 'Schedule the flush with queueMicrotask',
          detail:
            'Use queueMicrotask so the burst flushes immediately after the current stack empties—before any timer tasks.',
        },
        {
          label: 'Detach snapshot before calling draw',
          detail:
            'Save const snapshot = pending, reset pending = [], and then invoke draw(snapshot) so reentrant calls create a brand-new batch.',
        },
      ],
      solution: {
        label: 'Reentrant-safe microtask batcher',
        language: 'js',
        source: `export function batch(draw) {
  let pending = []
  return value => {
    pending.push(value)
    if (pending.length !== 1) return
    queueMicrotask(() => {
      const snapshot = pending
      pending = []
      draw(snapshot)
    })
  }
}

const seen = []
const put = batch(row => {
  seen.push(row)
  if (seen.length === 1) put(4) // Reentrant update
})
put(3)
Promise.resolve().then(() =>
  Promise.resolve().then(() => console.log('Batches:', seen))
)`,
      },
      result: 'First microtask receives [3] and triggers a reentrant put(4). The second microtask receives [4], logging Batches: [ [3], [4] ].',
    },
    mistakes: [
      {
        title: 'Clearing pending with pending.length = 0 after calling draw',
        why: 'If the consumer stores the array passed to draw(snapshot), setting length = 0 empties their saved array as well—and breaks reentrancy.',
        wrong: `queueMicrotask(() => {
  draw(pending)
  pending.length = 0
})`,
        right: `queueMicrotask(() => {
  const snapshot = pending
  pending = []
  draw(snapshot)
})`,
        language: 'js',
        fix: 'Reassign pending = [] to a fresh empty array BEFORE invoking draw(snapshot).',
      },
      {
        title: 'Scheduling queueMicrotask unconditionally on every enqueue',
        why: 'Even with pending swapped out, extra microtasks run needlessly (though empty) instead of exactly one flush per burst.',
        wrong: `pending.push(value)
queueMicrotask(flush)`,
        right: `pending.push(value)
if (pending.length !== 1) return
queueMicrotask(flush)`,
        language: 'js',
        fix: 'Check pending.length === 1 so only the first item in an idle batch schedules the flush.',
      },
    ],
    recap: [
      'Synchronous code finishes on the call stack before any queued callback runs.',
      'The microtask queue (Promise callbacks, queueMicrotask) drains completely before the next task (setTimeout).',
      'Guarding queueMicrotask with if (pending.length !== 1) return turns a burst into one asynchronous flush.',
      'Detach const snapshot = pending; pending = [] before calling draw to protect retained arrays and reentrancy.',
      'Avoid infinite microtask self-scheduling, which starves user input and browser painting.',
    ],
    tasks: [
      {
        title: 'Deduplicate values inside a single batch',
        prompt:
          'Write batchUnique(draw) that behaves like batch(draw) using queueMicrotask, except each burst keeps unique values in insertion order (hint: use a Set instead of an Array, convert to Array.from(snapshot) before passing to draw).',
        steps: [
          'Replace let pending = [] with let pending = new Set().',
          'Add value with pending.add(value) and track a boolean let scheduled = false (since duplicate adds keep size === 1!).',
          'Inside queueMicrotask, detach snapshot, assign pending = new Set(), reset scheduled = false, then call draw([...snapshot]).',
          'Test with put("a"); put("b"); put("a") and confirm draw receives ["a", "b"].',
        ],
        expected: 'Calling put("a"), put("b"), put("a") in one turn calls draw once with ["a", "b"].',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function batchUnique(draw) {
  let pending = new Set()
  let scheduled = false
  return value => {
    pending.add(value)
    if (scheduled) return
    scheduled = true
    queueMicrotask(() => {
      const snapshot = pending
      pending = new Set()
      scheduled = false
      draw([...snapshot])
    })
  }
}

const f = batchUnique(v => console.log(v))
f('a'); f('b'); f('a') // Logs: [ 'a', 'b' ]`,
          note: 'Notice why a boolean flag is safer with a Set: adding the same item twice leaves size at 1, which would double-schedule if you checked size === 1!',
        },
      },
    ],
    questions: [
      {
        question: 'A setTimeout(fn, 0) was registered BEFORE queueMicrotask(micro). Once the call stack empties, which runs first?',
        options: [
          'setTimeout, because it was registered earlier',
          'queueMicrotask, because microtasks always drain before the next task',
          'Whichever callback has fewer lines of code',
          'They run simultaneously on two threads',
        ],
        correct: 1,
        explanation:
          'The event loop drains the entire microtask queue at the checkpoint right after the stack clears, before starting the next task.',
      },
      {
        question: 'Why does batch(draw) check if (pending.length !== 1) return after pushing a value?',
        options: [
          'To throw away every item after the first',
          'To ensure only the first push in an idle burst schedules a microtask flush',
          'Because arrays can only hold one item inside a microtask',
          'To run draw synchronously on the second item',
        ],
        correct: 1,
        explanation:
          'When pending transitions from empty (0) to 1, no flush is pending yet; subsequent pushes in the same turn just append to that already-scheduled batch.',
      },
      {
        question: 'Why should pending = [] run BEFORE draw(snapshot)?',
        options: [
          'draw() cannot read arrays that are still assigned to pending',
          'If draw() calls enqueue() reentrantly, it must start a fresh batch instead of mixing into the old one',
          'It cancels pending timers automatically',
          'queueMicrotask requires all variables to be empty before finishing',
        ],
        correct: 1,
        explanation:
          'Resetting pending before running user code ensures reentrant updates start a brand-new batch and prevents mutation of the snapshot.',
      },
    ],
    nextPreview:
      'Next, in Day 27, you will talk to servers using fetch—learning why HTTP 404 and 500 do NOT reject promises and how to encode URL segments safely.',
    xray: 'loop',
    xrayNote:
      'In Nested jobs, step past timer A and watch the microtask run before timer B even though timer B was already registered in the queue.',
  },
  {
    day: 27,
    title: 'fetch, URL encoding & HTTP error handling',
    kind: 'Concept',
    topics: ['Two-step fetch', 'response.ok', 'encodeURIComponent', 'HTTP vs network errors'],
    minutes: 22,
    overview:
      'One of the biggest surprises in browser JavaScript is that fetch() does NOT reject when a server replies with 404 Not Found or 500 Internal Server Error. As long as the server sent a valid HTTP response, fetch fulfills—and if you blindly call response.json(), you end up crashing on HTML or displaying an error payload as if it were real data. Today you will handle both steps of fetch, encode URL path segments safely, and separate HTTP errors from network failures.',
    objectives: [
      'Explain the two-promise fetch lifecycle: receiving headers (Response) and decoding the single-use body stream.',
      'Check response.ok and response.status before calling response.json().',
      'Encode dynamic path segments with encodeURIComponent so characters like /, ?, and # cannot alter route structure.',
      'Distinguish HTTP errors (4xx/5xx) from transport/network errors (TypeError).',
    ],
    prerequisites: 'Days 24–25 promises and async/await.',
    sections: [
      {
        heading: 'Two steps: Response headers, then the body stream',
        body: [
          'Calling fetch(url) resolves in two distinct asynchronous stages. First, the fetch promise resolves as soon as the server sends HTTP status and headers, giving you a Response object. Second, calling response.json() (or response.text()) returns another promise that downloads and decodes the body stream.',
          'A Response body stream can normally be consumed only once—calling response.json() twice throws a TypeError. Checking response.ok BEFORE reading the body lets you bail out immediately on errors without wasting work parsing an HTML error page or consuming the body.',
        ],
        table: {
          columns: ['Server outcome', 'Does fetch() reject?', 'response.ok', 'Recommended action'],
          rows: [
            ['200 OK (valid JSON)', 'No (fulfills)', 'true (200–299)', 'Decode and return response.json()'],
            ['404 Not Found (HTML/text)', 'No (fulfills)', 'false (404)', 'Throw new Error("HTTP 404") before .json()'],
            ['500 Server Error', 'No (fulfills)', 'false (500)', 'Throw new Error("HTTP 500") before .json()'],
            ['Offline / DNS failure', 'Yes (rejects TypeError)', 'N/A', 'Let network error propagate cleanly'],
          ],
        },
      },
      {
        heading: 'Checking response.ok explicitly',
        body: [
          'response.ok is a boolean shorthand for status codes in the 200–299 range. On a 404 or 500 response, response.ok is false, yet fetch still fulfilled because HTTP successfully delivered a status message.',
          'Checking if (!response.ok) throw new Error("HTTP " + response.status) immediately turns non-2xx responses into explicit rejected errors while leaving true network rejections (like TypeError("Offline")) completely untouched.',
        ],
        code: {
          label: 'Separating HTTP errors from JSON parsing and offline errors',
          language: 'js',
          source: `async function fetchJSON(url, fetcher = fetch) {
  const response = await fetcher(url)
  if (!response.ok) {
    throw new Error('HTTP ' + response.status)
  }
  return response.json()
}

// Simulate a non-JSON 404 response
const mock404 = () => Promise.resolve(new Response('Missing', { status: 404 }))
fetchJSON('/articles/no', mock404)
  .catch(err => console.log('Caught:', err.message))`,
          explanation:
            'Because we checked response.ok first, the non-JSON "Missing" body is never parsed (response.bodyUsed stays false) and callers see the clear message "HTTP 404".',
          output: `Caught: HTTP 404`,
        },
      },
      {
        heading: 'Encoding single path segments with encodeURIComponent',
        body: [
          'Suppose an article slug contains a slash, space, question mark, or hash—like "a/b ?#". Concatenating "/articles/" + slug directly turns that into "/articles/a/b ?#", which changes the URL path, starts a query string at ?, and cuts off a fragment at #.',
          'Wrapping the dynamic segment in encodeURIComponent(slug) encodes /, space, ?, and # into %2F, %20, %3F, and %23 so the entire value stays safely inside one single path segment.',
        ],
        code: {
          label: 'Comparing raw concatenation vs encodeURIComponent',
          language: 'js',
          source: `const slug = 'a/b ?#'
console.log('Raw:    ', '/articles/' + slug)
console.log('Encoded:', '/articles/' + encodeURIComponent(slug))`,
          explanation:
            'Only the dynamic segment is encoded—never pass the whole "/articles/..." path to encodeURIComponent, or it would encode the leading slashes too!',
          output: `Raw:     /articles/a/b ?#
Encoded: /articles/a%2Fb%20%3F%23`,
        },
      },
    ],
    workedExample: {
      title: 'Handle HTTP failures explicitly',
      scenario:
        'An article reader displays a 404 error payload as if it were an article, and a title with a slash breaks the URL route. Fix getArticle(slug, fetcher) to encode one path segment, throw Error("HTTP " + status) on non-2xx responses without reading the body, parse JSON on success, and preserve network errors.',
      steps: [
        {
          label: 'Inspect the unsafe starter code',
          detail:
            'It skips encodeURIComponent(slug) and calls response.json() without checking response.ok.',
          code: `export async function getArticle(slug, fetcher) {
  const response = await fetcher('/articles/' + slug)
  return response.json()
}`,
          language: 'js',
        },
        {
          label: 'Encode the slug as a single path segment',
          detail:
            'Keep the literal prefix "/articles/" unencoded and append encodeURIComponent(slug).',
        },
        {
          label: 'Throw before decoding on non-2xx status',
          detail:
            'Add if (!response.ok) throw new Error("HTTP " + response.status) immediately before return response.json().',
        },
        {
          label: 'Avoid wrapping in a broad catch',
          detail:
            'Without a broad try/catch, any network TypeError thrown by fetcher reaches the caller with its exact original identity.',
        },
      ],
      solution: {
        label: 'Safe getArticle(slug, fetcher)',
        language: 'js',
        source: `export async function getArticle(slug, fetcher) {
  const response = await fetcher('/articles/' + encodeURIComponent(slug))
  if (!response.ok) throw new Error('HTTP ' + response.status)
  return response.json()
}

getArticle('one/two', async url => {
  console.log('Requested:', url)
  return Response.json({ title: 'Two routes' })
}).then(article => console.log('Article:', article))`,
      },
      result: 'Logs Requested: /articles/one%2Ftwo and Article: { title: "Two routes" }. A 404 throws Error("HTTP 404") with response.bodyUsed === false; offline TypeError propagates unchanged.',
    },
    mistakes: [
      {
        title: 'Calling encodeURIComponent on the entire URL path',
        why: 'Encoding the whole path converts the structural slashes in "/articles/" into "%2Farticles%2F", breaking the endpoint.',
        wrong: `fetcher(encodeURIComponent('/articles/' + slug))`,
        right: `fetcher('/articles/' + encodeURIComponent(slug))`,
        language: 'js',
        fix: 'Keep literal path separators unencoded and call encodeURIComponent() only on the dynamic segment.',
      },
      {
        title: 'Assuming fetch rejects on HTTP 404 or 500',
        why: 'HTTP error responses still fulfill fetch; skipping if (!response.ok) lets error bodies slip into your JSON parser or UI state.',
        wrong: `const response = await fetcher(url)
return response.json()`,
        right: `const response = await fetcher(url)
if (!response.ok) throw new Error('HTTP ' + response.status)
return response.json()`,
        language: 'js',
        fix: 'Always inspect response.ok (or response.status) before decoding the body.',
      },
    ],
    recap: [
      'fetch works in two promise steps: first the Response headers/status, then the single-use body stream.',
      'HTTP 404 and 500 are valid HTTP responses, so fetch fulfills with response.ok === false.',
      'Always check if (!response.ok) and throw an explicit Error before calling response.json().',
      'Use encodeURIComponent() on dynamic path segments so /, ?, and # cannot break the URL route.',
      'Avoid broad catch blocks so network errors (TypeError) stay distinguishable from HTTP status errors.',
    ],
    tasks: [
      {
        title: 'Build a reusable query-string helper',
        prompt:
          'Write buildSearchUrl(term, page = 1) using URLSearchParams to produce "/search?q=...&page=..." safely encoded, and write a companion getJson helper that rejects non-2xx responses with status included.',
        steps: [
          'Create const params = new URLSearchParams({ q: term, page: String(page) }).',
          'Return "/search?" + params.toString().',
          'Write async function getJson(url, fetcher) checking response.ok before response.json().',
          'Test with term = "a & b/c".',
        ],
        expected: 'URL encodes "&" and "/" cleanly inside q, and getJson throws Error("HTTP 503") on a 503 response.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function buildSearchUrl(term, page = 1) {
  const params = new URLSearchParams({ q: term, page: String(page) })
  return '/search?' + params.toString()
}

async function getJson(url, fetcher) {
  const response = await fetcher(url)
  if (!response.ok) throw new Error('HTTP ' + response.status)
  return response.json()
}

console.log(buildSearchUrl('a & b/c', 2)) // /search?q=a+%26+b%2Fc&page=2`,
          note: 'Use encodeURIComponent for path segments and URLSearchParams for query parameters.',
        },
      },
    ],
    questions: [
      {
        question: 'A server responds with HTTP 404 Not Found. What does fetch() normally do?',
        options: [
          'It rejects with a TypeError just like being offline',
          'It fulfills with a Response whose ok property is false',
          'It retries three times automatically',
          'It resolves directly to null',
        ],
        correct: 1,
        explanation:
          'A 404 is still a completed HTTP response. Only network-level failures (or aborts) reject fetch; check response.ok explicitly.',
      },
      {
        question: 'Why should you call encodeURIComponent(slug) when building "/articles/" + slug?',
        options: [
          'To encrypt the article title',
          'To keep characters like /, ?, and # inside one single path segment',
          'To convert JSON into text',
          'To prevent fetch from caching the response',
        ],
        correct: 1,
        explanation:
          'Unencoded /, ?, and # change the URL path, query string, or fragment boundaries.',
      },
      {
        question: 'Why should you check response.ok BEFORE calling response.json()?',
        options: [
          'response.ok becomes undefined after json() runs',
          'Error responses often contain non-JSON HTML or text, and checking first avoids consuming the body or throwing a confusing JSON parse error',
          'response.json() changes a 404 status into 200',
          'Checking response.ok cancels the network request',
        ],
        correct: 1,
        explanation:
          'Exiting early leaves response.bodyUsed false and preserves the clear HTTP status error.',
      },
    ],
    nextPreview:
      'Next, in Day 28, you will stop wasting work on outdated typeahead queries—canceling superseded async requests cleanly with AbortController.',
    xray: 'http',
    xrayNote:
      'Send GET /notes in the HTTP visualizer, then change the path to /missing. Contrast a completed 404 response with a stalled handler missing next().',
  },
  {
    day: 28,
    title: 'Cancel superseded searches with AbortController',
    kind: 'Concept',
    topics: ['AbortController', 'One-way AbortSignal', 'Ignoring AbortError', 'Safe finally cleanup'],
    minutes: 22,
    overview:
      'When a user types "n", "ne", "new" quickly into a search box, three requests fly out at once. The first two are already obsolete before they come back—and if they fail on abort, a naive catch block flashes a scary error banner! AbortController gives JavaScript a standard cooperative cancellation signal. Today you will cancel superseded searches, distinguish intentional cancellation from real errors, and protect the active controller slot during cleanup.',
    objectives: [
      'Explain the relationship between AbortController (owned by the caller) and its one-way AbortSignal (passed to work).',
      'Abort the previous in-flight request before creating a fresh controller for the new query.',
      'Return null for intentional AbortErrors while rethrowing unrelated failures.',
      'Guard finally cleanup with if (active === own) active = undefined so older completions never clear a newer controller.',
    ],
    prerequisites: 'Days 24–27 promises, async/await, and fetch.',
    sections: [
      {
        heading: 'AbortController and the one-way AbortSignal',
        body: [
          'JavaScript separates who triggers cancellation from who observes it. The caller constructs const controller = new AbortController() and keeps it private. The async loader (such as fetch(url, { signal })) receives only controller.signal—a read-only object it can inspect via signal.aborted, check with signal.throwIfAborted(), or listen to via abort events.',
          'Critically, an AbortSignal is one-way: once aborted, it stays aborted forever. You cannot reset or reuse a controller for the next search; every new operation requires a brand-new AbortController.',
        ],
        code: {
          label: 'One-way AbortSignal transition',
          language: 'js',
          source: `const controller = new AbortController()
console.log('Before abort:', controller.signal.aborted)

controller.abort()
console.log('After abort: ', controller.signal.aborted)

try {
  controller.signal.throwIfAborted()
} catch (err) {
  console.log('Error name:', err.name)
}`,
          explanation:
            'After calling abort(), signal.aborted stays true permanently, and throwIfAborted() raises an error whose name is "AbortError".',
          output: `Before abort: false
After abort:  true
Error name: AbortError`,
        },
      },
      {
        heading: 'Aborting the predecessor and handling AbortError cleanly',
        body: [
          'Inside a closure holding let active, each new search starts by calling active?.abort() to cancel the previous request, creates const own = new AbortController(), and assigns active = own. Both own (local to this call) and active (shared across calls) matter!',
          'When load(query, own.signal) rejects with an AbortError AND own.signal.aborted is true, cancellation was intentional—return null instead of surfacing a failure banner. If load throws any other error (or an unrelated AbortError when our signal was NOT aborted), rethrow it unchanged. Also check own.signal.aborted ? null : value after await in case a cached loader ignored the signal and resolved anyway.',
        ],
        points: [
          'Cancellation is cooperative: a library or cache can ignore the signal and still resolve, so checking own.signal.aborted protects correctness.',
          'Checking own.signal.aborted && error.name === "AbortError" ensures real failures are never disguised as cancellations.',
        ],
      },
      {
        heading: 'Why finally must check active === own',
        body: [
          'Imagine search A starts, then search B replaces active = ownB, then search C starts later. If search A’s finally block blindly ran active = undefined after B replaced it, B’s controller would be erased—so when C starts, C could NOT cancel B!',
          'Guarding cleanup with if (active === own) active = undefined ensures each call clears the shared slot only if it is still the active search. Completed queries are therefore never aborted when a later query starts.',
        ],
        code: {
          label: 'Safe identity check inside finally',
          language: 'js',
          source: `function lookup(load) {
  let active
  return async query => {
    active?.abort()
    const own = new AbortController()
    active = own
    try {
      const value = await load(query, own.signal)
      return own.signal.aborted ? null : value
    } catch (error) {
      if (own.signal.aborted && error.name === 'AbortError') return null
      throw error
    } finally {
      if (active === own) active = undefined
    }
  }
}`,
          explanation:
            'Every call keeps its own local controller reference. When call A settles late after call B began, active === ownA is false so call B remains cancellable.',
        },
      },
    ],
    workedExample: {
      title: 'Cancel superseded searches',
      scenario:
        'A typeahead creates one shared AbortController outside the search function and never aborts old requests. Refactor lookup(load) so every query receives a fresh signal, cancels its predecessor, resolves aborted calls to null, rethrows unrelated errors, and leaves completed calls un-aborted.',
      steps: [
        {
          label: 'Spot the reused controller bug',
          detail:
            'In the starter, one controller is shared across every call, so previous calls are never aborted and aborting once would poison all future queries.',
          code: `export function lookup(load) {
  const controller = new AbortController()
  return async query => {
    return load(query, controller.signal)
  }
}`,
          language: 'js',
        },
        {
          label: 'Store let active and abort before replacing',
          detail:
            'Keep let active in the factory closure. On each call, run active?.abort(), construct const own = new AbortController(), and set active = own.',
        },
        {
          label: 'Handle cooperative completion and AbortError',
          detail:
            'After await load(query, own.signal), return own.signal.aborted ? null : value. In catch, return null only if own.signal.aborted && error.name === "AbortError"; otherwise rethrow.',
        },
        {
          label: 'Clear active conditionally in finally',
          detail:
            'Run if (active === own) active = undefined so a late-finishing older call never erases a newer call’s controller.',
        },
      ],
      solution: {
        label: 'Race-safe lookup(load) with AbortController',
        language: 'js',
        source: `export function lookup(load) {
  let active
  return async query => {
    active?.abort()
    const own = new AbortController()
    active = own
    try {
      const value = await load(query, own.signal)
      return own.signal.aborted ? null : value
    } catch (error) {
      if (own.signal.aborted && error.name === 'AbortError') return null
      throw error
    } finally {
      if (active === own) active = undefined
    }
  }
}

const delay = ms => new Promise(r => setTimeout(r, ms))
const search = lookup(async (q, s) => {
  await delay(30)
  s.throwIfAborted()
  return q
})
Promise.all([search('a'), search('ab')]).then(console.log)`,
      },
      result: 'Logs [null, "ab"]. Search "a" was aborted cleanly, completed queries are never aborted later, and unrelated errors still reject.',
    },
    mistakes: [
      {
        title: 'Unconditionally clearing active = undefined in finally',
        why: 'When an older request finishes after a newer request replaced active, clearing blindly prevents the next search from aborting the newer one.',
        wrong: `finally {
  active = undefined
}`,
        right: `finally {
  if (active === own) active = undefined
}`,
        language: 'js',
        fix: 'Compare active === own before clearing the shared slot.',
      },
      {
        title: 'Swallowing every error inside catch instead of checking AbortError',
        why: 'Returning null for all errors hides genuine 500 server failures or offline errors from the user.',
        wrong: `catch {
  return null
}`,
        right: `catch (error) {
  if (own.signal.aborted && error.name === 'AbortError') return null
  throw error
}`,
        language: 'js',
        fix: 'Convert to null only when this call’s own signal was aborted and error.name === "AbortError".',
      },
    ],
    recap: [
      'AbortController triggers cancellation; its read-only AbortSignal is passed to cooperative async work.',
      'An AbortSignal makes a one-way transition and cannot be reset—create a fresh controller per request.',
      'Check own.signal.aborted after await in case a loader resolved despite being aborted.',
      'Return null only for own AbortError rejections and rethrow every unrelated failure.',
      'Guard cleanup with if (active === own) active = undefined inside finally.',
    ],
    tasks: [
      {
        title: 'Add a manual cancel() handle to lookup()',
        prompt:
          'Refactor lookup(load) so it returns a function search(query) that also exposes search.cancel() to abort the currently active search (for instance, when a modal closes).',
        steps: [
          'Save the async query runner in const search = async query => { ... }.',
          'Attach search.cancel = () => { active?.abort(); active = undefined }.',
          'Return search from lookup.',
          'Verify calling search.cancel() while a request is in flight causes that request to resolve to null.',
        ],
        expected: 'In-flight query resolves to null after search.cancel(), and a subsequent search works normally with a fresh controller.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function lookup(load) {
  let active
  const search = async query => {
    active?.abort()
    const own = new AbortController()
    active = own
    try {
      const value = await load(query, own.signal)
      return own.signal.aborted ? null : value
    } catch (error) {
      if (own.signal.aborted && error.name === 'AbortError') return null
      throw error
    } finally {
      if (active === own) active = undefined
    }
  }
  search.cancel = () => {
    active?.abort()
    active = undefined
  }
  return search
}`,
          note: 'Both new queries and manual UI teardown now share the exact same cancellation path.',
        },
      },
    ],
    questions: [
      {
        question: 'Can a previously aborted AbortSignal be reset and reused for the next request?',
        options: [
          'Yes, passing it to a new fetch resets signal.aborted to false',
          'No, AbortSignal transitions one way and stays aborted forever',
          'Yes, after calling controller.reset()',
          'Only after the microtask queue drains',
        ],
        correct: 1,
        explanation:
          'An AbortSignal cannot be un-aborted. Always construct a new AbortController for each new operation.',
      },
      {
        question: 'Why does lookup() write if (active === own) active = undefined inside finally?',
        options: [
          'To avoid throwing when active is already a string',
          'So a late-completing old request cannot wipe out a newer request’s active controller',
          'Because finally cannot modify outer variables otherwise',
          'To prevent garbage collection of completed responses',
        ],
        correct: 1,
        explanation:
          'If search B replaced active while search A was still running, A’s finally must leave B’s controller intact so search C can abort B.',
      },
      {
        question: 'What happens if a cached loader ignores signal and resolves after being aborted?',
        options: [
          'fetch automatically deletes the cached response',
          'Checking own.signal.aborted ? null : value ensures the superseded result is discarded',
          'finally cancels the resolved value automatically',
          'AbortController throws a SyntaxError',
        ],
        correct: 1,
        explanation:
          'Because cancellation is cooperative, checking own.signal.aborted on resolution protects against loaders that do not listen to the signal.',
      },
    ],
    nextPreview:
      'Next, in Day 29, you will walk step by step through building a trailing debounce utility—waiting for a quiet pause before triggering autosaves.',
    xray: 'loop',
    xrayNote:
      'Slow down the first request in the visualizer and step through Stale response. Compare what renders with and without the latest-request guard.',
  },
  {
    day: 29,
    title: 'Debouncing user input with timers',
    kind: 'Walkthrough',
    topics: ['Trailing debounce', 'clearTimeout / timer ID 0', 'Forwarding this & args', 'Injectable clock'],
    minutes: 20,
    overview:
      'In a document editor, saving to the server after every single keystroke wastes bandwidth and hammers the database—most drafts are already obsolete 50 milliseconds later. Trailing debounce solves this by waiting until typing pauses for a full quiet interval before firing once with the latest input. In this walkthrough, we will build a production-grade debounce(fn, wait, clock) step by step, avoiding the subtle timer ID 0 bug and forwarding this and arguments cleanly.',
    objectives: [
      'Trace the timeline of a trailing debounce when multiple calls arrive inside the wait window.',
      'Clear previous timers safely without falling for the falsy timer ID 0 pitfall.',
      'Forward both this and ...args into the wrapped function using a regular function and fn.apply.',
      'Expose a cancel() method and accept an injectable clock for deterministic testing.',
    ],
    prerequisites: 'Days 17–18 closures, this, and apply; Day 26 timers.',
    sections: [
      {
        heading: 'Step 1: Mental model of trailing debounce',
        body: [
          'Think of a trailing debounce like holding an elevator door open: every time someone walks in (a new call arrives), the closing countdown resets to the full wait time. Only when the hallway stays quiet for the entire wait interval does the door finally close and the callback run—with only the latest call’s arguments.',
          'Suppose wait is 300 ms. An edit arrives at 0 ms (scheduled for 300 ms). Another edit arrives at 200 ms, canceling the first timer and scheduling a new one for 500 ms. At 499 ms nothing has saved yet; at exactly 500 ms the latest edit saves once.',
        ],
        code: {
          label: 'Resetting the timer on every call',
          language: 'js',
          source: `function simpleDebounce(fn, wait) {
  let timer
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), wait)
  }
}`,
          explanation:
            'Every invocation cancels the previous pending timer before starting a brand-new countdown of wait milliseconds.',
        },
      },
      {
        heading: 'Step 2: Avoiding the timer ID 0 pitfall',
        body: [
          'A timer ID returned by setTimeout is just an opaque handle—in Node, browsers, or fake test clocks, the very first timer ID can easily be 0. Writing if (timer) clearTimeout(timer) silently skips canceling timer 0 because 0 is falsy!',
          'Calling clock.clearTimeout(timer) unconditionally is clean and safe: passing undefined or an already-fired ID is a documented no-op, and passing 0 cancels timer 0 properly.',
        ],
        points: [
          'Never guard clearTimeout with if (timer)—always call clearTimeout(timer) directly.',
          'Each debounce() invocation owns its own private let timer closure slot, so separate editors never collide.',
        ],
      },
      {
        heading: 'Step 3: Forwarding this, ...args, and attaching cancel()',
        body: [
          'Notice that the returned wrapper function save is a regular function (...args), NOT an arrow function. Why? Because if a caller attaches it as a method on an object (editor.save = debounce(...)) or invokes d.call({ name: "Ada" }, 4, 7), a regular function captures the dynamic this.',
          'Inside the timer callback, we DO use an arrow function () => fn.apply(this, args), so it inherits save’s captured this and passes every argument through intact. Finally, attaching save.cancel = () => clock.clearTimeout(timer) lets navigation handlers cancel a queued save cleanly while still allowing future calls afterward.',
        ],
      },
      {
        heading: 'Step 4: Injecting a clock for instant, deterministic tests',
        body: [
          'Real setTimeout tests are slow and flaky on busy laptops. By adding a default parameter clock = globalThis and calling clock.setTimeout / clock.clearTimeout, production callers omit the third argument while tests pass a tiny fake clock with tick(ms).',
          'For long, non-stop typing sessions where autosave should still happen occasionally, real editors often add a maximum-wait cap and flush any pending draft deliberately before closing a tab.',
        ],
        code: {
          label: 'Testing debounce instantly with a fake clock',
          language: 'js',
          source: `function makeFakeClock() {
  let time = 0, id = 0
  const jobs = new Map()
  return {
    setTimeout(fn, ms) { jobs.set(id, { fn, at: time + ms }); return id++ },
    clearTimeout(k) { jobs.delete(k) },
    tick(ms) {
      time += ms
      for (const [k, j] of jobs) {
        if (j.at <= time) { jobs.delete(k); j.fn() }
      }
    },
  }
}`,
          explanation:
            'Notice id starts at 0—instantly catching any buggy truthiness check like if (timer) clearTimeout(timer)!',
        },
      },
    ],
    workedExample: {
      title: 'Debounce an autosave draft',
      scenario:
        'An editor currently queues a server write after every keystroke with no cancellation. Build trailing debounce(fn, wait, clock = globalThis) that fires only after a full quiet interval, preserves receiver and all arguments, exposes cancel(), and works with a fake clock returning ID 0.',
      steps: [
        {
          label: 'Start from the broken starter',
          detail:
            'It never stores or clears the timer, accepts only one argument value, loses this, and has a no-op cancel().',
          code: `export function debounce(fn, wait, clock = globalThis) {
  function save(value) {
    clock.setTimeout(() => fn(value), wait)
  }
  save.cancel = () => {}
  return save
}`,
          language: 'js',
        },
        {
          label: 'Track let timer and clear before rescheduling',
          detail:
            'Add let timer inside debounce. Call clock.clearTimeout(timer) unconditionally before storing the new timer ID.',
        },
        {
          label: 'Forward all arguments and this',
          detail:
            'Change save(value) to save(...args) and invoke fn.apply(this, args) inside the arrow callback passed to clock.setTimeout.',
        },
        {
          label: 'Wire up save.cancel()',
          detail:
            'Assign save.cancel = () => clock.clearTimeout(timer). Calling cancel() clears the pending work and still lets future save() calls schedule normally.',
        },
      ],
      solution: {
        label: 'Complete debounce(fn, wait, clock)',
        language: 'js',
        source: `export function debounce(fn, wait, clock = globalThis) {
  let timer
  function save(...args) {
    clock.clearTimeout(timer)
    timer = clock.setTimeout(() => fn.apply(this, args), wait)
  }
  save.cancel = () => clock.clearTimeout(timer)
  return save
}

// Instant fake-clock check
let time = 0, id = 0
const jobs = new Map()
const clock = {
  setTimeout(fn, ms) { jobs.set(id, { fn, at: time + ms }); return id++ },
  clearTimeout(k) { jobs.delete(k) },
}
const tick = ms => {
  time += ms
  for (const [k, j] of jobs) if (j.at <= time) { jobs.delete(k); j.fn() }
}

const calls = []
const d = debounce(x => calls.push(x), 300, clock)
d('a'); tick(200); d('ab'); tick(299)
console.log('At 499ms:', calls)
tick(1)
console.log('At 500ms:', calls)`,
      },
      result: 'Logs At 499ms: [] and At 500ms: ["ab"]. Calling d.cancel() clears timer ID 0 properly, and d.call({ name: "Ada" }, 4, 7) preserves this and both arguments.',
    },
    mistakes: [
      {
        title: 'Checking if (timer) before clearTimeout(timer)',
        why: 'When a clock returns timer ID 0, 0 is falsy so cancellation is skipped and the stale callback fires anyway.',
        wrong: `if (timer) clock.clearTimeout(timer)`,
        right: `clock.clearTimeout(timer)`,
        language: 'js',
        fix: 'Call clock.clearTimeout(timer) unconditionally—clearing undefined is harmless, while skipping 0 causes bugs.',
      },
      {
        title: 'Returning an arrow function instead of a regular function',
        why: 'An arrow function ignores the caller’s this, breaking debounced object methods and .call() forwarding.',
        wrong: `const save = (...args) => {
  clock.clearTimeout(timer)
  timer = clock.setTimeout(() => fn.apply(this, args), wait)
}`,
        right: `function save(...args) {
  clock.clearTimeout(timer)
  timer = clock.setTimeout(() => fn.apply(this, args), wait)
}`,
        language: 'js',
        fix: 'Use a regular function declaration for save so this is captured from the call site, and an arrow inside setTimeout to inherit it.',
      },
    ],
    recap: [
      'Trailing debounce waits for a full quiet interval after the most recent call before running once.',
      'Each new call clears the previous timer and schedules a fresh countdown.',
      'Call clearTimeout(timer) without a truthiness check so timer ID 0 is always canceled properly.',
      'Use a regular outer function with fn.apply(this, args) to preserve receiver and arguments.',
      'Expose cancel() and accept an injectable clock = globalThis for fast, deterministic tests.',
    ],
    tasks: [
      {
        title: 'Add a flush() method for safe page exit',
        prompt:
          'Extend debounce so it tracks the pending callback args/receiver and exposes save.flush() to run the latest pending call immediately and clear the timer—doing nothing if nothing is pending.',
        steps: [
          'Keep let timer and let pending = null inside debounce.',
          'When save(...args) runs, store pending = () => fn.apply(this, args) and schedule clock.setTimeout to call save.flush().',
          'In save.flush(), return early if !pending; otherwise grab const run = pending, clear pending = null and clock.clearTimeout(timer), then call run().',
          'In save.cancel(), clear both timer and pending = null.',
        ],
        expected: 'Calling save("draft") then save.flush() saves "draft" immediately and does NOT fire a second time after wait ms.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function debounce(fn, wait, clock = globalThis) {
  let timer
  let pending = null
  function save(...args) {
    clock.clearTimeout(timer)
    pending = () => fn.apply(this, args)
    timer = clock.setTimeout(() => save.flush(), wait)
  }
  save.flush = () => {
    if (!pending) return
    const run = pending
    pending = null
    clock.clearTimeout(timer)
    run()
  }
  save.cancel = () => {
    pending = null
    clock.clearTimeout(timer)
  }
  return save
}`,
          note: 'Detaching pending = null before invoking run() protects against reentrant save() calls inside fn.',
        },
      },
    ],
    questions: [
      {
        question: 'With a 300 ms trailing debounce, edits arrive at 0 ms and 200 ms. When is the earliest the save runs?',
        options: ['300 ms', '500 ms', '200 ms', '600 ms'],
        correct: 1,
        explanation:
          'The edit at 200 ms cancels the first timer and restarts the full 300 ms quiet interval, so it fires at 200 + 300 = 500 ms.',
      },
      {
        question: 'Why is if (timer) clock.clearTimeout(timer) a subtle bug?',
        options: [
          'clearTimeout rejects strings',
          'Some clocks return 0 as the first timer ID, which is falsy and skips cancellation',
          'if (timer) throws a ReferenceError on undefined',
          'It cancels timers from other debounced functions',
        ],
        correct: 1,
        explanation:
          'Calling clearTimeout(timer) unconditionally handles 0 safely and ignores undefined.',
      },
      {
        question: 'Why must the inner callback passed to clock.setTimeout use fn.apply(this, args)?',
        options: [
          'Because setTimeout cannot accept arrow functions',
          'To pass along both the original call-site receiver (this) and every argument',
          'To run fn synchronously',
          'To cancel previous timers automatically',
        ],
        correct: 1,
        explanation:
          'apply forwards the captured receiver and the spread array of arguments directly to fn.',
      },
    ],
    nextPreview:
      'Next, in Day 30, you will build debounce’s sibling—a leading throttle that keeps updating steadily during a non-stop drag or scroll.',
    xray: 'loop',
    xrayNote:
      'Drag the wait interval across a gap in the input burst and watch which timer survives. Contrast trailing debounce with leading throttle.',
  },
  {
    day: 30,
    title: 'Throttling high-frequency events',
    kind: 'Walkthrough',
    topics: ['Leading throttle', 'Throttle vs debounce', 'Monotonic clocks', 'requestAnimationFrame'],
    minutes: 20,
    overview:
      'Pointer moves, wheel scrolls, and map drags can fire 60 to 120 times per second—even when the user never stops moving. If you used a trailing debounce during a 10-second map drag, the overlay would stay frozen the entire time until the user let go! Leading throttle solves that problem by running immediately on the first event, then admitting at most one event per interval while ignoring everything in between. Let’s walk through building an exact, rock-solid throttle.',
    objectives: [
      'Choose correctly between trailing debounce and leading throttle for a given user interaction.',
      'Initialize last = -Infinity so the very first event fires even at timestamp 0.',
      'Ignore early events without shifting the deadline window and accept exact boundary timestamps.',
      'Explain why monotonic clocks (performance.now()) and requestAnimationFrame suit UI updates.',
    ],
    prerequisites: 'Day 29 debouncing and closures.',
    sections: [
      {
        heading: 'Step 1: Leading throttle vs trailing debounce',
        body: [
          'Both debounce and throttle limit how often an expensive function runs, but they answer different questions. Debounce waits for silence; throttle enforces a steady maximum rate during continuous activity.',
          'For a live map drag lasting ten seconds straight, trailing debounce fires zero times during the drag. Leading throttle draws immediately at the start, ignores events arriving before interval ms have elapsed, and draws again as soon as the deadline arrives.',
        ],
        table: {
          columns: ['Behavior', 'Trailing debounce', 'Leading throttle'],
          rows: [
            ['Continuous 10 s drag', 'Waits until drag stops (0 updates during)', 'Updates steadily once per interval'],
            ['First event', 'Delayed by full wait time', 'Runs immediately'],
            ['Ignored event effect', 'Resets the wait timer', 'Does nothing (deadline stays fixed)'],
            ['Best fit', 'Search typeahead, autosave draft', 'Scroll, resize, drag, map position'],
          ],
        },
      },
      {
        heading: 'Step 2: Starting last at -Infinity',
        body: [
          'A leading throttle only needs to remember one number in its closure: the timestamp when the function was last allowed to run. If you initialize let last = 0 and a test or browser reports timestamp 0 for the very first event, 0 - 0 < interval rejects the first event!',
          'Initializing let last = -Infinity fixes that completely: for any finite timestamp (even 0 or negative offsets), time - (-Infinity) is Infinity, which is never less than interval. The very first event always gets through.',
        ],
        code: {
          label: 'Leading throttle tracing pointer timestamps',
          language: 'js',
          source: `function throttle(draw, interval, now = () => performance.now()) {
  let last = -Infinity
  return point => {
    const time = now()
    if (time - last < interval) return // Ignore without shifting last!
    last = time                        // Update BEFORE draw (reentrancy safe)
    draw(point)
  }
}

let t = 0
const drawn = []
const draw = throttle(v => drawn.push(v), 16, () => t)
for (t of [0, 4, 8, 16, 27, 32]) draw(t)
console.log('Drawn at:', drawn)`,
          explanation:
            'At t = 0 it draws (last = 0). 4 and 8 are ignored without touching last. At t = 16, 16 - 0 is 16 (not < 16), so the exact boundary draws! 27 is ignored; 32 draws.',
          output: `Drawn at: [ 0, 16, 32 ]`,
        },
      },
      {
        heading: 'Step 3: Do not shift the deadline—and guard reentrancy',
        body: [
          'If you accidentally place last = time outside the if-guard, every rejected event pushes the deadline forward—silently turning your throttle into a broken silence detector that never updates during a continuous drag.',
          'Also update last = time BEFORE invoking draw(point). If draw() synchronously triggers another pointer event at the same timestamp, the reentrant call sees the updated last and is cleanly blocked.',
        ],
      },
      {
        heading: 'Step 4: Monotonic clocks and requestAnimationFrame',
        body: [
          'For measuring elapsed intervals, prefer performance.now() over Date.now(). Date.now() reads wall-clock time, which can jump backward or forward when the user’s system clock syncs over NTP or daylight saving time changes. performance.now() is monotonic—it only ever ticks smoothly forward.',
          'When your throttled work is strictly visual animation (like redrawing a canvas or CSS transform), requestAnimationFrame(cb) is often an even better fit because the browser invokes it right before painting each screen frame (typically every ~16.7 ms on 60 Hz displays).',
        ],
        points: [
          'Keep the clock injectable (now = () => performance.now()) so tests step deterministically without sleeping.',
          'Each throttle() call owns its own let last, so two maps on the same page stay completely independent.',
        ],
      },
    ],
    workedExample: {
      title: 'Throttle map position updates',
      scenario:
        'A map overlay redraws on every pointer move and breaks on the first frame at t = 0 and during continuous drags. Fix throttle(draw, interval, now) so it draws immediately at 0, ignores early events without moving the deadline, accepts the exact boundary (>= interval), and keeps independent maps isolated.',
      steps: [
        {
          label: 'Find the three bugs in the starter code',
          detail:
            'last starts at 0 (blocks t = 0), > rejects the exact boundary instead of >=, and last = time sits outside the if so rejected events push the deadline forward.',
          code: `export function throttle(draw, interval, now = () => performance.now()) {
  let last = 0
  return point => {
    const time = now()
    if (time - last > interval) draw(point)
    last = time
  }
}`,
          language: 'js',
        },
        {
          label: 'Initialize last = -Infinity',
          detail:
            'With -Infinity, the first event passes regardless of whether the clock starts at 0, 1, or 100.',
        },
        {
          label: 'Return early when time - last < interval',
          detail:
            'Returning early leaves last untouched for rejected events and lets time - last === interval pass cleanly.',
        },
        {
          label: 'Update last = time before calling draw(point)',
          detail:
            'Setting last before user code prevents synchronous reentrant events from sneaking through in the same frame.',
        },
      ],
      solution: {
        label: 'Exact leading-only throttle()',
        language: 'js',
        source: `export function throttle(draw, interval, now = () => performance.now()) {
  let last = -Infinity
  return point => {
    const time = now()
    if (time - last < interval) return
    last = time
    draw(point)
  }
}

let t = 100
const log = []
const move = throttle(n => log.push(n), 8, () => t)
for (; t <= 120; t += 2) move(t)
console.log(log)`,
      },
      result: 'Logs [100, 108, 116]. Rejected ticks (102, 104, 106, ...) never push the deadline forward, and separate throttle instances stay independent.',
    },
    mistakes: [
      {
        title: 'Updating last = time on rejected events',
        why: 'Moving last forward on ignored events turns throttle into a silence detector that stays frozen throughout a continuous drag.',
        wrong: `if (time - last >= interval) draw(point)
last = time`,
        right: `if (time - last < interval) return
last = time
draw(point)`,
        language: 'js',
        fix: 'Return early before modifying last so ignored events remain invisible to the state machine.',
      },
      {
        title: 'Initializing last = 0 instead of -Infinity',
        why: 'When the first event arrives at timestamp 0 (or 5 ms with a 16 ms interval), time - 0 < interval drops the very first update.',
        wrong: `let last = 0`,
        right: `let last = -Infinity`,
        language: 'js',
        fix: 'Start last at -Infinity so the first event is always admitted immediately.',
      },
    ],
    recap: [
      'Leading throttle runs immediately and then at most once per interval during continuous activity.',
      'Use trailing debounce when waiting for silence; use leading throttle for drags, scrolls, and live feedback.',
      'Initialize last = -Infinity so the first event passes even when now() returns 0.',
      'Return early without updating last on rejected events, and update last before invoking draw().',
      'Use performance.now() for monotonic intervals and requestAnimationFrame for paint-aligned animations.',
    ],
    tasks: [
      {
        title: 'Forward this and multiple arguments',
        prompt:
          'Update throttle(fn, interval, now) so it works as a general-purpose throttled function forwarding both this and ...args via fn.apply(this, args).',
        steps: [
          'Change point => { ... } to a regular function (...args) { ... }.',
          'Keep let last = -Infinity and the early return if (time - last < interval) return.',
          'Record last = time before calling return fn.apply(this, args).',
          'Test with d.call({ label: "map" }, 10, 20) at t = 0, t = 5, and t = 10.',
        ],
        expected: 'Only t = 0 and t = 10 run, each receiving this.label === "map" and args (10, 20).',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function throttle(fn, interval, now = () => performance.now()) {
  let last = -Infinity
  return function (...args) {
    const time = now()
    if (time - last < interval) return
    last = time
    return fn.apply(this, args)
  }
}`,
          note: 'Combining Day 29’s forwarding rule with Day 30’s monotonic deadline guard produces a versatile utility.',
        },
      },
    ],
    questions: [
      {
        question: 'A pointer drag lasts 10 seconds with zero pauses. Which strategy continues updating the map throughout the drag?',
        options: [
          'Trailing-only debounce',
          'Leading throttle',
          'Neither strategy ever fires during a drag',
          'Wait for JSON.parse before drawing',
        ],
        correct: 1,
        explanation:
          'Leading throttle admits one update every interval even while input never pauses. Trailing-only debounce keeps resetting its timer until the drag stops.',
      },
      {
        question: 'Why should let last be initialized to -Infinity instead of 0?',
        options: [
          'JavaScript requires negative timestamps for performance.now()',
          'So the very first event is always admitted, even if the clock starts at 0',
          'To skip the first event and wait one full interval',
          'Because 0 - 0 throws a RangeError',
        ],
        correct: 1,
        explanation:
          'If last = 0 and the first event occurs at t = 0 (or t < interval), time - last < interval wrongly rejects the first event.',
      },
      {
        question: 'Why is performance.now() preferred over Date.now() for throttling intervals?',
        options: [
          'performance.now() returns formatted date strings',
          'performance.now() is monotonic and immune to system wall-clock jumps',
          'Date.now() cannot be injected into functions',
          'performance.now() runs automatically inside requestAnimationFrame',
        ],
        correct: 1,
        explanation:
          'Wall-clock time (Date.now()) can jump backward during clock syncs, breaking elapsed-time checks; performance.now() moves strictly forward.',
      },
    ],
    nextPreview:
      'Next, in Day 31, you will save and recover user preferences safely with Web Storage—treating stored JSON as untrusted external data.',
    xray: 'loop',
    xrayNote:
      'Change the throttle interval from 16 ms to 32 ms and inspect which events trigger a redraw. Switch to trailing debounce and compare when the first output appears.',
  },
  {
    day: 31,
    title: 'Web Storage, JSON parsing & safe defaults',
    kind: 'Concept',
    topics: ['localStorage strings', 'Versioned keys', 'JSON shape validation', 'try/catch & defaults'],
    minutes: 20,
    overview:
      'Your app saved { zoom: 12 } into localStorage yesterday, so reading it back today must be safe—right? Not at all! Users upgrade from older schemas, browser extensions or manual edits corrupt values, private/sandboxed frames throw SecurityError on access, and JSON.parse happily parses "null", "[]", or {"zoom":"12"} without throwing! Today you will treat persisted storage as untrusted external input using versioned keys, strict shape validation, try/catch, and clean fallback defaults.',
    objectives: [
      'Remember that localStorage stores strings only and can throw when access is denied or quota is full.',
      'Use versioned keys like map:v2 so schema changes do not break older clients.',
      'Explain why JSON.parse validates syntax only—not the shape, types, or value ranges your app expects.',
      'Recover gracefully with fallback defaults while preserving unrelated storage keys and reconstructing clean objects.',
    ],
    prerequisites: 'Day 23 Number.isInteger validation and basic JSON.',
    sections: [
      {
        heading: 'localStorage stores strings—and can throw',
        body: [
          'Web Storage (localStorage and sessionStorage) is a synchronous string-to-string key/value map in the browser. To store an object like { zoom: 12 }, you serialize it with JSON.stringify and deserialize with JSON.parse. (Never store passwords or sensitive auth tokens in localStorage—any script running on the page can read it.)',
          'Also, merely calling store.getItem or store.setItem can throw an exception in restricted iframes, privacy settings, or when storage quota is exceeded. Always wrap storage calls in try/catch so a denied browser policy never crashes the whole page.',
        ],
        points: [
          'Use versioned keys like "map:v2" when a preference format changes, so old v1 entries never collide with v2 expectations.',
          'Inject store = localStorage so tests can pass a disposable in-memory map or a throwing mock without touching real browser storage.',
        ],
      },
      {
        heading: 'JSON.parse validates grammar, NOT shape',
        body: [
          'A very common mistake is wrapping JSON.parse in try/catch and assuming the returned value is a valid { zoom: number } object. In reality, valid JSON includes null, booleans, numbers, arrays, and objects with completely wrong types or missing fields.',
          'Checking valid(data?.zoom) with Number.isInteger(n) && n >= 1 && n <= 18 handles null safely via optional chaining (?.) and rejects floats, strings like "12", out-of-range numbers like 19 or -1, and missing properties.',
        ],
        code: {
          label: 'Valid JSON strings that fail shape/range checks',
          language: 'js',
          source: `function validZoom(n) {
  return Number.isInteger(n) && n >= 1 && n <= 18
}

for (const raw of ['{', 'null', '[]', '{"zoom":-1}', '{"zoom":"12"}', '{"zoom":12}']) {
  let ok = false
  try {
    const data = JSON.parse(raw)
    ok = validZoom(data?.zoom)
  } catch {
    ok = false
  }
  console.log(raw.padEnd(15), '=> valid?', ok)
}`,
          explanation:
            'Only "{" throws a SyntaxError. Every other bad input parses without throwing and is caught only by our explicit validZoom check.',
          output: `{               => valid? false
null            => valid? false
[]              => valid? false
{"zoom":-1}     => valid? false
{"zoom":"12"}   => valid? false
{"zoom":12}     => valid? true`,
        },
      },
      {
        heading: 'Clean writes, safe defaults, and leaving other keys intact',
        body: [
          'When saving preferences, validate BEFORE calling setItem so a bad write never overwrites a previously valid setting. Reconstruct a fresh object { zoom: prefs.zoom } instead of stringifying prefs directly—that strips unexpected extra fields like { zoom: 12, notes: "ignore me" }.',
          'When loading, return the exact fallback { zoom: 8 } for every failure mode: missing key (getItem returns null, JSON.parse(null) returns null, validZoom(undefined) is false), corrupt JSON, wrong shape, out-of-range zoom, or denied storage. Never call localStorage.clear() inside a preference helper—leave unrelated keys untouched.',
        ],
      },
    ],
    workedExample: {
      title: 'Recover damaged browser preferences',
      scenario:
        'After an upgrade, an older layout preference crashes the map page. Implement save(prefs, store = localStorage) and load(store = localStorage) for key "map:v2". Persist only { zoom } as an integer 1–18, ignore invalid writes, fall back to { zoom: 8 } on any error, and never disturb other keys.',
      steps: [
        {
          label: 'Inspect the trusting starter code',
          detail:
            'It writes unvalidated extra fields straight to storage and crashes on missing, malformed, or denied storage.',
          code: `const key = 'map:v2'
export function save(prefs, store = localStorage) {
  store.setItem(key, JSON.stringify(prefs))
}
export function load(store = localStorage) {
  return JSON.parse(store.getItem(key))
}`,
          language: 'js',
        },
        {
          label: 'Extract one shared valid(n) helper',
          detail:
            'function valid(n) { return Number.isInteger(n) && n >= 1 && n <= 18 } keeps save and load consistent.',
        },
        {
          label: 'Guard save() with try/catch and reconstruct { zoom }',
          detail:
            'Only call store.setItem(key, JSON.stringify({ zoom: prefs.zoom })) when valid(prefs?.zoom) is true. Return false if setItem throws.',
        },
        {
          label: 'Guard load() and fall back to { zoom: 8 }',
          detail:
            'Wrap store.getItem(key) and JSON.parse together inside try/catch. Return { zoom: data.zoom } only if valid(data?.zoom); otherwise return { zoom: 8 }.',
        },
      ],
      solution: {
        label: 'Resilient preference save() and load()',
        language: 'js',
        source: `const key = 'map:v2'

function valid(n) {
  return Number.isInteger(n) && n >= 1 && n <= 18
}

export function save(prefs, store = localStorage) {
  try {
    if (valid(prefs?.zoom)) {
      store.setItem(key, JSON.stringify({ zoom: prefs.zoom }))
    }
  } catch {
    return false
  }
}

export function load(store = localStorage) {
  try {
    const data = JSON.parse(store.getItem(key))
    if (valid(data?.zoom)) return { zoom: data.zoom }
  } catch {
    // Missing permission and broken JSON recover identically.
  }
  return { zoom: 8 }
}`,
      },
      result: 'Valid writes round-trip cleanly without extra fields; invalid writes keep the old valid value; corrupt JSON, bad shapes, missing keys, and throwing stores all return { zoom: 8 } safely.',
    },
    mistakes: [
      {
        title: 'Trusting JSON.parse output inside try/catch without validating fields',
        why: 'JSON.parse("null") returns null without throwing, so immediately reading data.zoom crashes with TypeError.',
        wrong: `try {
  const data = JSON.parse(store.getItem(key))
  return { zoom: data.zoom }
} catch {
  return { zoom: 8 }
}`,
        right: `try {
  const data = JSON.parse(store.getItem(key))
  if (valid(data?.zoom)) return { zoom: data.zoom }
} catch {}
return { zoom: 8 }`,
        language: 'js',
        fix: 'Use optional chaining and verify both type and allowed range after parsing.',
      },
      {
        title: 'Storing raw prefs directly without reconstructing the allowed shape',
        why: 'Extra or accidental fields bloat storage and can leak stale keys into future migrations.',
        wrong: `store.setItem(key, JSON.stringify(prefs))`,
        right: `if (valid(prefs?.zoom)) {
  store.setItem(key, JSON.stringify({ zoom: prefs.zoom }))
}`,
        language: 'js',
        fix: 'Validate and serialize a fresh minimal object containing only expected preference properties.',
      },
    ],
    recap: [
      'localStorage maps strings to strings and can throw exceptions when restricted or full.',
      'Use versioned keys like "map:v2" to evolve stored schemas safely.',
      'JSON.parse checks syntax only—always validate shape, types, and ranges afterward.',
      'Wrap both storage reads/writes and JSON.parse in try/catch and fall back to safe defaults.',
      'Never store sensitive credentials or tokens in JavaScript-readable localStorage.',
    ],
    tasks: [
      {
        title: 'Add a validated theme preference',
        prompt:
          'Extend the schema to "map:v3" holding { zoom, theme } where zoom is an integer 1–18 and theme is "light" or "dark". If only one field is damaged when loading, recover that single field to its default (zoom: 8, theme: "light") instead of discarding the other.',
        steps: [
          'Define const defaults = { zoom: 8, theme: "light" } and allowed themes ["light", "dark"].',
          'Inside load(store), parse inside try/catch and pick each field independently if valid.',
          'Validate both fields inside save(prefs, store) before writing.',
          'Test with raw JSON {"zoom": 14, "theme": "neon"} and verify load returns { zoom: 14, theme: "light" }.',
        ],
        expected: 'Valid zoom is preserved even if theme is corrupted, and completely broken JSON returns { zoom: 8, theme: "light" }.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `const KEY = 'map:v3'
const THEMES = ['light', 'dark']
const validZoom = n => Number.isInteger(n) && n >= 1 && n <= 18
const validTheme = t => THEMES.includes(t)

function loadV3(store = localStorage) {
  try {
    const data = JSON.parse(store.getItem(KEY))
    return {
      zoom: validZoom(data?.zoom) ? data.zoom : 8,
      theme: validTheme(data?.theme) ? data.theme : 'light',
    }
  } catch {
    return { zoom: 8, theme: 'light' }
  }
}`,
          note: 'Recovering field-by-field gives users a smoother upgrade experience than wiping every preference.',
        },
      },
    ],
    questions: [
      {
        question: 'Does JSON.parse() guarantee that the returned object matches the fields your application expects?',
        options: [
          'Yes, invalid object shapes throw SyntaxError automatically',
          'No, it validates only JSON grammar; null, arrays, and wrong types all parse cleanly',
          'Yes, when wrapped in try/catch',
          'No, it always returns strings only',
        ],
        correct: 1,
        explanation:
          'Strings like "null", "[]", and \'{"zoom":"12"}\' are valid JSON. You must validate object shape, types, and ranges after parsing.',
      },
      {
        question: 'Why wrap store.getItem() AND JSON.parse() together inside try/catch?',
        options: [
          'Because localStorage.getItem can throw when storage access is denied or restricted',
          'Because try/catch speeds up JSON parsing',
          'To automatically convert strings to numbers',
          'To prevent other keys from being modified',
        ],
        correct: 0,
        explanation:
          'In restricted browsers, iframes, or privacy modes, accessing storage itself throws—not just parsing corrupt JSON.',
      },
      {
        question: 'Why do we write { zoom: prefs.zoom } instead of JSON.stringify(prefs) when saving?',
        options: [
          'JSON.stringify throws on objects with extra keys',
          'Reconstructing the object persists only the allowed schema and drops unexpected fields',
          'It lets localStorage store numbers without converting to strings',
          'It bypasses storage quota limits',
        ],
        correct: 1,
        explanation:
          'Allow-listing fields on save prevents stale or unintended properties from polluting persisted preferences.',
      },
    ],
    nextPreview:
      'Now for the Phase 2 integration lesson! In Day 32, you will combine closures, DOM events, async/await, and AbortController to stabilize a race-prone live search and save form.',
    xray: 'dom',
    xrayNote:
      'Select a saved value and reload the map in the DOM visualizer. Compare valid JSON holding a bad zoom value against malformed JSON.',
  },
  {
    day: 32,
    title: 'Integrating Phase 2 — race-free live search & safe saves',
    kind: 'Integration',
    topics: ['Generation counters', 'Duplicate-submit locks', 'AbortController cleanup', 'Async ownership'],
    minutes: 28,
    overview:
      'Everything you learned across Days 16–31 comes together right here. Real interfaces juggle three different asynchronous concerns at the exact same time: reads (live search queries arriving out of order), writes (rapid double-submits triggering duplicate saves), and component lifetime (tearing down listeners and silencing late responses on unmount). Trying to cram all three into one boolean loading flag breaks immediately. In this integration lesson, you will give each concern its own clear ownership rule.',
    objectives: [
      'Use a monotonically increasing request generation counter to defeat out-of-order responses even when abort is ignored.',
      'Serialize saves with a synchronous busy flag lock and release it reliably in try/finally.',
      'Attach and remove multiple DOM event listeners cleanly by passing { signal } from an AbortController.',
      'Invalidate pending generations and guard post-await DOM writes during unmount cleanup.',
    ],
    prerequisites: 'Days 16–31: closures, DOM events, forms, promises, async/await, and AbortController.',
    sections: [
      {
        heading: 'Three separate async concerns, three ownership rules',
        body: [
          'When users type "a" then quickly "ab" into a search box, response "a" might take 900 ms while response "ab" finishes in 120 ms. If you render unconditionally, "a" overwrites "ab" with stale results! Meanwhile, double-clicking Save fires two concurrent writes—unlike reads, you must NOT cancel a write halfway; you lock out the second click until the first settles.',
          'Separating reads, writes, and lifetime gives every async effect one unambiguous rule:',
        ],
        table: {
          columns: ['Concern', 'Failure mode', 'Ownership guard', 'Behavior on overlap / teardown'],
          rows: [
            ['Reads (input search)', 'Slow older reply overwrites newer result', 'Generation counter (own = ++version)', 'Latest wins; older completions are ignored'],
            ['Writes (form submit)', 'Double-click creates duplicate save', 'Busy flag lock (saving = true/false)', 'Serialize: ignore extra submits; unlock in finally'],
            ['Lifetime (mount/unmount)', 'Leaked listeners & late DOM writes', 'AbortController + version++', 'Remove listeners via { signal }; silence late writes'],
          ],
        },
      },
      {
        heading: 'Generation counters defeat out-of-order replies',
        body: [
          'A request generation counter is just a private integer let version = 0 inside mount(). Every time the input handler starts a search, it increments and captures its own constant: const own = ++version. Because own lives inside that handler invocation’s closure, it never changes while awaiting search(input.value).',
          'When search resolves or rejects, the handler checks if (own === version) before touching output.textContent. Even if search() ignores AbortSignal completely and finishes last, its captured own is smaller than the current version—so the stale result is quietly dropped!',
        ],
        code: {
          label: 'Capturing a private generation number per search',
          language: 'js',
          source: `let version = 0
async function onInput(query, search, output) {
  const own = ++version
  try {
    const result = await search(query)
    if (own === version) output.textContent = result
  } catch {
    if (own === version) output.textContent = 'Search failed'
  }
}`,
          explanation:
            'Even if query "one" resolves after query "two", own (1) !== version (2), so "two" stays safely on screen.',
        },
      },
      {
        heading: 'Serializing saves with a synchronous lock and try/finally',
        body: [
          'For writes, check if (saving) return synchronously and immediately set saving = true BEFORE the first await! Setting it after await would leave a window where two rapid submits both slip past the check.',
          'Wrap await save(input.value) in try / catch / finally: on failure, update output.textContent = "Save failed" (only if !signal.aborted); in finally, always set saving = false so the user can retry after an outage. Remember: client-side locks prevent accidental double-clicks, and critical server mutations should also be idempotent in case two browser tabs submit at once.',
        ],
        points: [
          'Check and flip the busy flag synchronously before any await.',
          'Always release saving = false inside finally so a failed save never locks the form forever.',
        ],
      },
      {
        heading: 'One-step listener cleanup with { signal }',
        body: [
          'Modern addEventListener accepts an options object with { signal } from an AbortController. Instead of keeping separate references to every listener function and calling removeEventListener repeatedly, calling lifetime.abort() removes ALL listeners registered with that signal in one line!',
          'In the returned cleanup function, also run version++ right alongside lifetime.abort(). That immediately invalidates any in-flight search whose promise resolves after unmount, ensuring zero stale writes hit the DOM after disposal.',
        ],
        code: {
          label: 'AbortController removes every listener at once',
          language: 'js',
          source: `const lifetime = new AbortController()
const { signal } = lifetime

input.addEventListener('input', handleInput, { signal })
form.addEventListener('submit', handleSubmit, { signal })

// One call detaches both listeners!
const dispose = () => {
  version++
  lifetime.abort()
}`,
          explanation:
            'Passing { signal } to both listeners guarantees atomic teardown, while version++ silences any already-running search promise.',
        },
      },
    ],
    workedExample: {
      title: 'Stabilize live search',
      scenario:
        'A live search form suffers from three bugs: slow older responses overwrite newer results, rapid submits create duplicate saves, and remounting adds duplicate listeners with empty cleanup. Implement mount(form, search, save) cleanly.',
      steps: [
        {
          label: 'Review the broken starter mount()',
          detail:
            'There is no generation check, no save lock, errors are swallowed silently, and the returned cleanup is () => {}.',
          code: `export function mount(form, search, save) {
  const input = form.elements.q
  const output = form.querySelector('output')
  input.addEventListener('input', async () => {
    output.textContent = await search(input.value)
  })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    await save(input.value).catch(() => {})
  })
  return () => {}
}`,
          language: 'js',
        },
        {
          label: 'Create lifetime, version, and saving state',
          detail:
            'Initialize const lifetime = new AbortController(), const { signal } = lifetime, let version = 0, and let saving = false inside mount().',
        },
        {
          label: 'Guard input search with own = ++version',
          detail:
            'Register the input listener with { signal }. Update output.textContent on success or "Search failed" on error ONLY when own === version.',
        },
        {
          label: 'Lock submit with saving and tear down cleanly',
          detail:
            'Register submit with { signal }. Call preventDefault(), check/set saving synchronously, show "Save failed" in catch if !signal.aborted, reset saving = false in finally. Return () => { version++; lifetime.abort() }.',
        },
      ],
      solution: {
        label: 'Complete race-free mount(form, search, save)',
        language: 'js',
        source: `export function mount(form, search, save) {
  const input = form.elements.q
  const output = form.querySelector('output')
  const lifetime = new AbortController()
  const { signal } = lifetime
  let version = 0
  let saving = false

  input.addEventListener(
    'input',
    async () => {
      const own = ++version
      try {
        const result = await search(input.value)
        if (own === version) output.textContent = result
      } catch {
        if (own === version) output.textContent = 'Search failed'
      }
    },
    { signal }
  )

  form.addEventListener(
    'submit',
    async event => {
      event.preventDefault()
      if (saving) return
      saving = true
      try {
        await save(input.value)
      } catch {
        if (!signal.aborted) output.textContent = 'Save failed'
      } finally {
        saving = false
      }
    },
    { signal }
  )

  return () => {
    version++
    lifetime.abort()
  }
}`,
      },
      result: 'Newest query always wins even if an old search finishes last; double-submit triggers one save and recovers after errors; calling the cleanup function detaches both listeners and silences late writes.',
    },
    mistakes: [
      {
        title: 'Using one shared loading boolean for both search and save',
        why: 'A single boolean cannot distinguish latest-wins reads from serialized writes—and cannot tell which overlapping request owns the output.',
        wrong: `let loading = false
input.addEventListener('input', async () => {
  loading = true
  output.textContent = await search(input.value)
  loading = false
})`,
        right: `const own = ++version
const result = await search(input.value)
if (own === version) output.textContent = result`,
        language: 'js',
        fix: 'Model reads with a generation counter, writes with a busy flag, and lifetime with an AbortController.',
      },
      {
        title: 'Clearing saving only inside the happy path (not finally)',
        why: 'If save() throws once, saving stays true permanently and the user can never retry saving.',
        wrong: `saving = true
await save(input.value)
saving = false`,
        right: `saving = true
try {
  await save(input.value)
} catch {
  if (!signal.aborted) output.textContent = 'Save failed'
} finally {
  saving = false
}`,
        language: 'js',
        fix: 'Always release the busy flag inside finally so the form recovers from failures.',
      },
    ],
    recap: [
      'Separate reads (latest-wins generation counter), writes (busy-flag lock), and lifetime (AbortController).',
      'Capturing const own = ++version blocks stale responses even when cancellation is ignored.',
      'Check and set saving = true synchronously before await, and always release it in finally.',
      'Pass { signal } to addEventListener so lifetime.abort() detaches every listener in one step.',
      'Combine client-side duplicate-submit locks with server-side idempotency for critical writes.',
    ],
    tasks: [
      {
        title: 'Add a "Saving…" status and success confirmation',
        prompt:
          'Extend the submit handler in mount() so it displays "Saving…" while save() is running and "Saved" when save() resolves—only if !signal.aborted—while keeping "Save failed" and retry recovery on error.',
        steps: [
          'Set output.textContent = "Saving…" right after saving = true.',
          'After await save(input.value), write if (!signal.aborted) output.textContent = "Saved".',
          'Also bump version++ right before saving so an older search finishing mid-save cannot overwrite "Saving…" or "Saved".',
          'Verify double-submit still runs only one save and failed saves unlock retry.',
        ],
        expected: 'Users see "Saving…" → "Saved" (or "Save failed"), stale searches never clobber save feedback, and cleanup silences late updates.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `form.addEventListener(
  'submit',
  async event => {
    event.preventDefault()
    if (saving) return
    saving = true
    version++
    output.textContent = 'Saving…'
    try {
      await save(input.value)
      if (!signal.aborted) output.textContent = 'Saved'
    } catch {
      if (!signal.aborted) output.textContent = 'Save failed'
    } finally {
      saving = false
    }
  },
  { signal }
)`,
          note: 'Bumping version++ ensures a lingering search cannot overwrite the save confirmation message.',
        },
      },
    ],
    questions: [
      {
        question: 'An old search ignores AbortSignal and resolves AFTER a newer search has already rendered. What still protects the UI?',
        options: [
          'A longer debounce delay',
          'Checking own === version using a monotonically increasing request generation counter',
          'Wrapping output.textContent in JSON.parse',
          'Adding event.stopPropagation() on the input listener',
        ],
        correct: 1,
        explanation:
          'Debounce only changes when requests start. A generation counter lets each completion check whether it still owns the output.',
      },
      {
        question: 'Why must saving = true happen synchronously BEFORE await save(input.value)?',
        options: [
          'Otherwise a rapid second submit enters the handler while the first is suspended and fires a duplicate save',
          'JavaScript forbids assigning booleans after await',
          'finally cannot reset a variable set after await',
          'preventDefault() only works when saving is true',
        ],
        correct: 0,
        explanation:
          'Locking before the first await closes the race window between checking if (saving) and flipping saving = true.',
      },
      {
        question: 'What do version++ and lifetime.abort() achieve together inside mount’s cleanup function?',
        options: [
          'They clear localStorage automatically',
          'lifetime.abort() removes both event listeners, and version++ silences any already-started search results',
          'They reload the form element',
          'They cancel server-side database transactions immediately',
        ],
        correct: 1,
        explanation:
          'abort() detaches listeners registered with { signal } and flags !signal.aborted checks, while version++ invalidates in-flight read generations.',
      },
    ],
    nextPreview:
      'Congratulations on completing Phase 2! Next, in Day 33, you begin Phase 3 (Modern React)—applying closures, purity, events, and async ownership directly inside React 19 components and hooks.',
    xray: 'loop',
    xrayNote:
      'Make the older response finish last in the visualizer and turn on the latest-request guard. Compare network arrival order with what is actually allowed onto the page.',
  },
]

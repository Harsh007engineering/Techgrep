import type { Lesson } from '../../src/types'

export const days52to59: Lesson[] = [
  {
    day: 52,
    title: 'Node.js EventEmitter & Listener Cleanup',
    kind: 'Foundation',
    topics: ['node:events', 'EventEmitter', 'Synchronous Dispatch', 'Listener Lifecycle', 'Memory Leaks'],
    minutes: 20,
    overview:
      'Many Node.js APIs—streams, HTTP servers, sockets, and background workers—communicate by emitting named events. EventEmitter is the built-in class that powers that publish-subscribe pattern inside a single Node.js process. Understanding how it dispatches listeners and how to remove only the listener you own prevents duplicate notifications, cross-customer data leaks, and slow memory leaks in long-running servers.',
    objectives: [
      'Register and emit named events using EventEmitter from node:events',
      'Explain why standard EventEmitter listeners execute synchronously in registration order',
      'Filter shared events by identifier and retain a handler reference for targeted removal',
      'Return an idempotent cleanup function instead of calling removeAllListeners',
    ],
    prerequisites: 'JavaScript functions, closures, callbacks, and basic familiarity with Node.js modules.',
    sections: [
      {
        heading: 'How EventEmitter Works Under the Hood',
        body: [
          'EventEmitter lives in the built-in node:events module. Conceptually, it holds an internal map from event names (strings or symbols) to arrays of listener functions. When you call emitter.on("progress", fn), Node appends fn to the array stored under "progress".',
          'A frequent beginner misconception is that events always run asynchronously on a later tick of the event loop. They do not. Calling emitter.emit("progress", payload) loops through that array right now, invoking every listener synchronously in the exact order it was registered, before emit() returns. Async behavior only happens if a listener itself kicks off a timer, promise, or I/O call.',
          'Because emit runs synchronously, code after emit() observes any side effects performed by listeners immediately, and an uncaught exception thrown inside a listener unwinds straight out of emit().',
        ],
        code: {
          label: 'Synchronous dispatch order',
          language: 'js',
          source: `import { EventEmitter } from 'node:events'

const bus = new EventEmitter()

bus.on('progress', (event) => console.log('first', event.percent))
bus.on('progress', (event) => console.log('second', event.percent))

console.log('before emit')
bus.emit('progress', { id: 1, percent: 50 })
console.log('after emit')`,
          explanation:
            'Every listener runs between the two outer log statements, in the order it was attached with on(). Nothing is deferred to a microtask or timer.',
          output: `before emit
first 50
second 50
after emit`,
        },
      },
      {
        heading: 'Sharing a Bus Safely with Filtering',
        body: [
          'Real services often broadcast events from a worker pool onto one shared EventEmitter. If two dashboards both subscribe to "progress" and blindly forward every event, customer A sees customer B’s job updates.',
          'To scope a subscription on a shared event name, wrap your callback in a handler that closes over the target ID and checks event.id === id before forwarding the value. Keeping the check inside the listener lets every subscriber listen to the same channel without leaking updates across jobs.',
        ],
        points: [
          'Strict equality (===) prevents numeric ID 2 from accidentally matching string "2" or unrelated objects.',
          'Pass only the data the consumer needs (for example, event.percent) rather than handing out the full internal event object.',
          'For one-shot events like "done", emitter.once(name, fn) automatically removes the listener after its first invocation.',
        ],
      },
      {
        heading: 'Targeted Removal vs. removeAllListeners',
        body: [
          'Every subscription must have a clear owner responsible for cleaning it up when a client disconnects or a task finishes. In Node.js, removing a specific listener requires passing the exact same function reference to off() or its alias removeListener().',
          'If you pass an inline arrow function to bus.on("progress", (e) => ...), you lose the reference and cannot remove that single listener later. Calling bus.removeAllListeners("progress") as a shortcut is dangerous on a shared emitter: it silently disconnects every other active dashboard listening to "progress".',
          'Returning a small unsubscribe function from your subscription helper solves both problems. Calling it twice is safe (idempotent): the first call removes your handler reference, and the second call is a harmless no-op because that reference is no longer in the listener list.',
        ],
        table: {
          columns: ['Method', 'Effect on listeners', 'When to use'],
          rows: [
            ['on(event, fn)', 'Adds fn to the end of the listener array', 'Ongoing notifications until disposed'],
            ['once(event, fn)', 'Runs fn once, then removes it automatically', 'One-time completion or shutdown signals'],
            ['off(event, fn) / removeListener', 'Removes one matching reference for fn', 'Standard cleanup when a client disconnects'],
            ['removeAllListeners(event)', 'Clears every listener for that event name', 'Only when tearing down an object you exclusively own'],
            ['listenerCount(event)', 'Returns how many listeners remain attached', 'Debugging leaks and verifying cleanup in tests'],
          ],
        },
      },
      {
        heading: 'Spotting Memory Leaks Early',
        body: [
          'Each retained listener keeps its closure alive in memory. If a dashboard reconnects every time a tab refreshes without calling its unsubscribe function, duplicate listeners pile up: the user receives two, three, then ten copies of every progress update, and memory grows steadily.',
          'By default, Node.js prints a MaxListenersExceededWarning once more than 10 listeners attach to the same event on a single emitter. Treat that warning as a prompt to check whether subscriptions are missing cleanup before ever raising the limit with setMaxListeners().',
        ],
        code: {
          label: 'Verifying cleanup with listenerCount',
          language: 'js',
          source: `import { EventEmitter } from 'node:events'

const bus = new EventEmitter()
const onJob = (event) => console.log('job', event.id)

bus.on('progress', onJob)
console.log('after attach:', bus.listenerCount('progress'))

bus.off('progress', onJob)
bus.off('progress', onJob)
console.log('after double off:', bus.listenerCount('progress'))`,
          explanation:
            'Calling off() with the same reference removes only that handler. Calling it a second time leaves the count unchanged and never throws.',
          output: `after attach: 1
after double off: 0`,
        },
      },
    ],
    workedExample: {
      title: 'Scoped Worker Progress Subscription',
      scenario:
        'A worker emits { id, percent } on a shared EventEmitter called bus. Reconnecting a customer dashboard currently doubles notifications and mixes two customers’ jobs. Build watch(bus, id, notify) so it forwards only matching percentages synchronously and returns an idempotent unsubscribe function.',
      steps: [
        {
          label: 'Define a named handler closing over id',
          detail: 'Create a single function reference so you can both register and later remove it.',
          code: `function progress(event) {
  if (event.id === id) notify(event.percent)
}`,
          language: 'js',
        },
        {
          label: 'Attach the handler to the shared event',
          detail: 'Register progress on "progress" so updates fire synchronously during emit().',
          code: `bus.on('progress', progress)`,
          language: 'js',
        },
        {
          label: 'Return an idempotent disposer',
          detail: 'Remove only the exact progress reference, leaving all other subscribers intact.',
          code: `return () => bus.removeListener('progress', progress)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'watch(bus, id, notify)',
        language: 'js',
        source: `import { EventEmitter } from 'node:events'

export const bus = new EventEmitter()

export function watch(bus, id, notify) {
  function progress(event) {
    if (event.id === id) notify(event.percent)
  }
  bus.on('progress', progress)
  return () => bus.removeListener('progress', progress)
}`,
      },
      result:
        'Emitting { id: 1, percent: 10 } does not notify a watcher for job 2. Emitting { id: 2, percent: 60 } calls notify(60) immediately before emit returns. Calling the returned unsubscribe function once or twice removes only job 2’s listener.',
    },
    mistakes: [
      {
        title: 'Using removeAllListeners on a shared bus',
        why: 'When one dashboard disconnects, it wipes out every other active client subscribed to the same event name.',
        wrong: `bus.on('progress', (event) => notify(event.percent))
return () => bus.removeAllListeners('progress')`,
        right: `function progress(event) {
  if (event.id === id) notify(event.percent)
}
bus.on('progress', progress)
return () => bus.off('progress', progress)`,
        language: 'js',
        fix: 'Keep a named reference to the exact handler you registered and pass it to off() or removeListener().',
      },
      {
        title: 'Passing a new inline function to off()',
        why: 'Two identical arrow functions are distinct objects in memory, so off() finds no match and leaves the original listener leaking.',
        wrong: `bus.on('progress', (e) => handle(e))
bus.off('progress', (e) => handle(e))`,
        right: `const onProgress = (e) => handle(e)
bus.on('progress', onProgress)
bus.off('progress', onProgress)`,
        language: 'js',
        fix: 'Store the listener in a variable or function declaration before calling on() so both calls receive the same reference.',
      },
      {
        title: 'Assuming emit() runs asynchronously',
        why: 'Developers sometimes register a listener after calling emit(), or expect local variables to update only on the next tick.',
        wrong: `bus.emit('progress', { id: 7, percent: 100 })
bus.on('progress', (e) => console.log(e.percent))`,
        right: `bus.on('progress', (e) => console.log(e.percent))
bus.emit('progress', { id: 7, percent: 100 })`,
        language: 'js',
        fix: 'Attach listeners before emitting events; EventEmitter invokes them synchronously during emit().',
      },
    ],
    recap: [
      'EventEmitter in node:events stores listener arrays per event name and invokes them synchronously in registration order.',
      'When multiple consumers share an event channel, filter inside each listener using strict equality on a job or client ID.',
      'Retain the exact handler reference and remove it with off() or removeListener() instead of calling removeAllListeners().',
      'Return an idempotent cleanup function from subscription helpers and check listenerCount() to confirm leaks cannot grow.',
      'Treat MaxListenersExceededWarning as a signal to fix missing cleanup rather than hiding it.',
    ],
    tasks: [
      {
        title: 'Build a once-only watcher with safe cancel',
        prompt:
          'Write watchDone(bus, id, onDone) that calls onDone(result) the first time a "done" event matches id, automatically unregisters afterward, and returns a cancel function that works safely even after completion.',
        steps: [
          'Create a named handler that checks event.id === id.',
          'Inside the matching branch, call bus.off("done", handler) before calling onDone(event.result).',
          'Attach handler with bus.on("done", handler) rather than once(), because non-matching IDs must not consume the subscription.',
          'Return () => bus.off("done", handler) so callers can cancel early or call cancel twice safely.',
        ],
        expected:
          'A "done" event for another job leaves the listener attached. The first matching "done" triggers onDone once and drops listenerCount("done") back to its starting count.',
        reference: {
          label: 'watchDone implementation',
          language: 'js',
          source: `export function watchDone(bus, id, onDone) {
  function handler(event) {
    if (event.id !== id) return
    bus.off('done', handler)
    onDone(event.result)
  }
  bus.on('done', handler)
  return () => bus.off('done', handler)
}`,
          note: 'Notice why bus.once() would fail here: once() removes the listener even when event.id does not match.',
        },
      },
    ],
    questions: [
      {
        question: 'When does a standard EventEmitter listener execute after bus.emit() is called?',
        options: [
          'During emit(), synchronously in registration order, before emit() returns',
          'On the next setTimeout(0) timer turn of the event loop',
          'In parallel across Node.js worker threads',
          'After the current Promise microtask queue finishes draining',
        ],
        correct: 0,
        explanation:
          'EventEmitter dispatches listeners synchronously in a loop in the order they were registered. Only work explicitly scheduled inside a listener becomes asynchronous.',
      },
      {
        question: 'Why is calling bus.removeAllListeners("progress") dangerous inside a single client’s unsubscribe function?',
        options: [
          'It throws an error when zero listeners remain',
          'It disconnects every other subscriber listening to "progress" on the shared bus',
          'It prevents future calls to bus.on("progress", ...)',
          'It only removes listeners added with once()',
        ],
        correct: 1,
        explanation:
          'removeAllListeners clears the entire array for that event name, silently breaking unrelated clients sharing the emitter.',
      },
      {
        question: 'What happens if you pass a fresh anonymous arrow function to bus.off("progress", (e) => fn(e))?',
        options: [
          'Node compares the function bodies and removes the matching listener',
          'Node removes the most recently registered listener',
          'Nothing is removed because the new arrow function is a different object reference',
          'Node throws a TypeError for anonymous functions',
        ],
        correct: 2,
        explanation:
          'off() matches listeners by reference identity. You must retain the exact function passed to on() to remove it later.',
      },
    ],
    nextPreview:
      'Next up, Day 53 moves from single in-memory events to Node.js streams, pipeline(), and backpressure for moving large exports without exhausting RAM.',
    xray: 'loop',
    xrayNote:
      'In the event loop view, compare synchronous log execution against timers and promises. Standard EventEmitter callbacks run in the synchronous call stack, right inside emit().',
  },
  {
    day: 53,
    title: 'Node.js Streams, Pipeline & Backpressure',
    kind: 'Concept',
    topics: ['Streams', 'Readable.from', 'Async Generators', 'pipeline', 'Backpressure'],
    minutes: 25,
    overview:
      'Loading an entire database export into an array before writing it to a file or HTTP response works on ten rows and crashes on ten million. Streams process data one chunk at a time so memory stays bounded. Just as important, streams solve backpressure—telling a fast producer to slow down when a slow destination cannot keep up.',
    objectives: [
      'Explain why buffering whole exports wastes memory and delays first-byte delivery',
      'Generate newline-delimited JSON lazily using an async generator and Readable.from',
      'Coordinate pausing, completion, and error propagation with pipeline from node:stream/promises',
      'Describe how writable.write() returning false and the drain event enforce backpressure',
    ],
    prerequisites: 'Day 52 (EventEmitter), async/await, and for-await-of loops over async iterables.',
    sections: [
      {
        heading: 'Why Buffering Breaks Large Exports',
        body: [
          'Consider an export endpoint that collects every row into const lines = [], joins them into one giant string, and passes the result to sink.end(). While that array is filling, the client receives zero bytes, memory spikes linearly with table size, and a slow disk or network socket forces Node.js to keep even more copies in RAM.',
          'Streaming flips that workflow. Instead of waiting for the entire dataset, a readable stream produces one chunk at a time and feeds it to a writable stream as soon as the destination has room. Memory stays proportional to the buffer size (highWaterMark), not the total size of the export.',
          'For row-oriented exports, Newline-Delimited JSON (NDJSON) is a natural format: every line is a complete, self-contained JSON value ending with \\n. Consumers can parse and store each line as it arrives rather than waiting for a closing array bracket ].',
        ],
        table: {
          columns: ['Approach', 'Peak memory', 'Time to first output', 'Error handling'],
          rows: [
            ['Buffer array + join()', 'Grows with full export size', 'After last row is fetched', 'Easy to swallow sink errors or resolve early'],
            ['Manual .pipe()', 'Bounded by highWaterMark', 'After first row is ready', 'Does not forward errors or destroy upstream streams'],
            ['stream/promises pipeline()', 'Bounded by highWaterMark', 'After first row is ready', 'Awaits full finish, destroys on failure, rejects promise'],
          ],
        },
      },
      {
        heading: 'What Backpressure Really Means',
        body: [
          'Every writable stream maintains an internal buffer with a threshold called highWaterMark. When a producer calls writable.write(chunk), the method returns a boolean. True means the buffer is still below highWaterMark and writing can continue. False means the buffer is full: the destination is slower than the producer.',
          'Returning false does not mean the chunk failed or was dropped. It is a polite stop sign—backpressure. A manual producer must pause and wait for the writable to emit the "drain" event before calling write() again. Ignoring false causes Node.js to queue chunks in RAM until the process runs out of memory.',
        ],
        code: {
          label: 'The manual write/drain rule',
          language: 'js',
          source: `import { once } from 'node:events'

async function writeWithBackpressure(writable, chunks) {
  for (const chunk of chunks) {
    const canContinue = writable.write(chunk)
    if (!canContinue) {
      await once(writable, 'drain')
    }
  }
  writable.end()
  await once(writable, 'finish')
}`,
          explanation:
            'If write() returns false, the loop pauses on the "drain" event before pulling the next chunk. It then waits for "finish" so the function does not resolve while buffered writes are still flushing.',
        },
      },
      {
        heading: 'Lazy Sources with Async Generators and Readable.from',
        body: [
          'In modern Node.js, you rarely need to implement manual write/drain loops yourself. An async generator (async function*) pulls rows one at a time using for await...of and pauses automatically at each yield until the consumer asks for the next item.',
          'Passing that generator to Readable.from(lines()) wraps it in a real Readable stream. Each yielded JSON string plus "\\n" is produced only when the pipeline demands another chunk—so if the downstream sink slows down or errors on row 2, rows 3 through 1,000,000 are never even serialized.',
        ],
        code: {
          label: 'Lazy NDJSON producer',
          language: 'js',
          source: `import { Readable } from 'node:stream'

async function* lines(rows) {
  for await (const row of rows) {
    yield JSON.stringify(row) + '\\n'
  }
}

const source = Readable.from(lines([{ id: 1 }, { id: 2 }]))`,
          explanation:
            'Readable.from works with both synchronous arrays and async iterables. No intermediate lines array is ever allocated.',
        },
      },
      {
        heading: 'Using pipeline from node:stream/promises',
        body: [
          'Classic source.pipe(sink) forwards data and pauses for backpressure, but it leaves a notorious trap: it does not propagate errors or destroy the other streams when one stage fails. That leads to silent data loss and leaked file descriptors.',
          'The promise-based pipeline() from node:stream/promises connects every stage cleanly. It pauses when a writable signals false, waits until the destination finishes flushing every buffered chunk (writableFinished is true), destroys every stream on error or abort, and rejects the returned promise with the exact failure.',
        ],
      },
    ],
    workedExample: {
      title: 'Streaming NDJSON Export Service',
      scenario:
        'An export function exportRows(rows, sink) buffers every row into an array, swallows destination errors with an empty error listener, and returns before a slow sink finishes writing. Rewrite it with Readable.from and pipeline.',
      steps: [
        {
          label: 'Wrap the source in an async generator',
          detail: 'Consume rows with for await...of so both arrays and async generators work lazily without buffering.',
          code: `async function* lines() {
  for await (const row of rows) {
    yield JSON.stringify(row) + '\\n'
  }
}`,
          language: 'js',
        },
        {
          label: 'Convert the generator into a Readable stream',
          detail: 'Pass lines()—the iterator returned by calling the generator—to Readable.from().',
          code: `const readable = Readable.from(lines())`,
          language: 'js',
        },
        {
          label: 'Await pipeline() to connect source and sink',
          detail: 'Let pipeline handle backpressure, sink.end(), waiting for finish, and error propagation.',
          code: `await pipeline(readable, sink)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'exportRows(rows, sink)',
        language: 'js',
        source: `import { Readable, Writable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
export { Writable }

export async function exportRows(rows, sink) {
  async function* lines() {
    for await (const row of rows) {
      yield JSON.stringify(row) + '\\n'
    }
  }
  await pipeline(Readable.from(lines()), sink)
}`,
      },
      result:
        'A slow sink with highWaterMark: 1 receives "{\\"id\\":1}\\n" immediately before row 2 is exhausted. exportRows resolves only after sink.writableFinished is true, and a write error like new Error("full") cleanly rejects the returned promise.',
    },
    mistakes: [
      {
        title: 'Calling sink.end() without awaiting completion',
        why: 'sink.end() only queues the final write. Returning right away reports success even if the sink is still flushing or fails later.',
        wrong: `sink.on('error', () => {})
sink.end(lines.join('\\n'))`,
        right: `await pipeline(Readable.from(lines()), sink)`,
        language: 'js',
        fix: 'Use await pipeline(...) so the promise settles only after the destination has finished writing or emitted an error.',
      },
      {
        title: 'Swallowing sink errors with an empty listener',
        why: 'Attaching sink.on("error", () => {}) hides disk-full and broken-pipe errors, tricking callers into thinking an incomplete export succeeded.',
        wrong: `sink.on('error', () => {})
source.pipe(sink)`,
        right: `await pipeline(source, sink)`,
        language: 'js',
        fix: 'Remove empty error handlers and let pipeline() capture, clean up, and reject with the underlying error.',
      },
      {
        title: 'Passing the generator function instead of calling it',
        why: 'Readable.from expects an iterable or async iterable, not a function object.',
        wrong: `await pipeline(Readable.from(lines), sink)`,
        right: `await pipeline(Readable.from(lines()), sink)`,
        language: 'js',
        fix: 'Invoke lines() so Readable.from receives the async iterator returned by the generator.',
      },
    ],
    recap: [
      'Buffering an entire export in memory scales poorly and delays the first byte sent to consumers.',
      'NDJSON terminates each JSON value with \\n so downstream readers can process records one line at a time.',
      'When writable.write() returns false, the buffer is full; producers must pause until the "drain" event fires.',
      'Combining an async generator with Readable.from() produces chunks lazily only when downstream demands them.',
      'await pipeline() from node:stream/promises handles backpressure, waits for finish, destroys streams on error, and rejects with failures.',
    ],
    tasks: [
      {
        title: 'Filter and export only valid records',
        prompt:
          'Extend exportRows to skip rows where row.active is false, while still streaming lazily and returning the count of exported lines.',
        steps: [
          'Declare let count = 0 inside the export function before defining the generator.',
          'Inside for await (const row of rows), continue when !row.active.',
          'Increment count and yield JSON.stringify(row) + "\\n" for active rows.',
          'Await pipeline(Readable.from(lines()), sink), then return count.',
        ],
        expected:
          'Inactive rows never reach the sink, memory stays flat, a sink error rejects instead of returning a count, and a successful run resolves to the number of written lines.',
        reference: {
          label: 'exportActiveRows helper',
          language: 'js',
          source: `import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'

export async function exportActiveRows(rows, sink) {
  let count = 0
  async function* lines() {
    for await (const row of rows) {
      if (!row.active) continue
      count++
      yield JSON.stringify(row) + '\\n'
    }
  }
  await pipeline(Readable.from(lines()), sink)
  return count
}`,
          note: 'Because count is incremented only right before yield and returned after await pipeline(), callers only receive the count if the sink truly finished.',
        },
      },
    ],
    questions: [
      {
        question: 'A writable stream returns false from write(chunk). What does that mean?',
        options: [
          'The chunk was corrupted and discarded',
          'Its internal buffer reached highWaterMark, so the producer should pause until "drain"',
          'The stream has already ended and closed permanently',
          'You must immediately call sink.destroy()',
        ],
        correct: 1,
        explanation:
          'Returning false is Node’s backpressure signal: the chunk was accepted, but the buffer is full. Producers wait for "drain" before sending more data.',
      },
      {
        question: 'What is the main advantage of stream/promises pipeline() over source.pipe(sink)?',
        options: [
          'pipeline() skips UTF-8 encoding',
          'pipeline() loads the entire source into memory first for speed',
          'pipeline() propagates errors, destroys all streams on failure, and returns a promise that resolves when the sink finishes',
          'pipeline() allows writing after sink.end() has been called',
        ],
        correct: 2,
        explanation:
          '.pipe() does not automatically forward errors or clean up upstream streams on failure, whereas pipeline() handles lifecycle, backpressure, and error rejection end to end.',
      },
      {
        question: 'Why does NDJSON end each record with a newline instead of wrapping all records in a single JSON array?',
        options: [
          'JSON arrays cannot hold objects with numeric fields',
          'Consumers can parse and process each line incrementally as it streams in',
          'NDJSON compresses text automatically without gzip',
          'Readable.from rejects strings that start with "["',
        ],
        correct: 1,
        explanation:
          'With one JSON value per line, readers do not have to wait for the entire export and final closing bracket before processing the first record.',
      },
    ],
    nextPreview:
      'In Day 54, you will see what happens on the receiving side when stream chunks split right through the middle of a multi-byte UTF-8 character or a line ending.',
    xray: 'loop',
    xrayNote:
      'In the event loop view, load the backpressure scene, write multiple chunks before consuming, and watch how waiting for drain prevents the buffer from growing without bound.',
  },
  {
    day: 54,
    title: 'Buffers, UTF-8 Decoding & Line Framing',
    kind: 'Concept',
    topics: ['Buffer', 'UTF-8', 'TextDecoder', 'Streaming Decode', 'Line Framing'],
    minutes: 25,
    overview:
      'When data arrives over a network socket or file stream, Node.js delivers raw bytes inside Buffer instances—not neat strings or complete lines. A chunk can slice straight through the middle of an accented character, an emoji, or a \\r\\n line ending. Learning to separate streaming UTF-8 decoding from line framing prevents silent data corruption in every importer and protocol parser you write.',
    objectives: [
      'Distinguish raw byte boundaries (Buffer) from UTF-8 characters and logical text lines',
      'Decode chunked bytes safely using a single TextDecoder with { stream: true } and a final flush',
      'Implement line framing that handles LF, CRLF split across chunks, blank lines, and unterminated final records',
      'Preserve intentional leading and trailing spaces inside each record',
    ],
    prerequisites: 'Day 53 (streams and chunked delivery), strings, arrays, and loops in JavaScript.',
    sections: [
      {
        heading: 'Bytes Are Not Characters',
        body: [
          'ASCII letters like "A" take 1 byte in UTF-8, which tricks many beginners into thinking one byte equals one character. Outside basic English, UTF-8 uses multiple bytes per character: accented letters like "ë" take 2 bytes, CJK characters like "東" take 3 bytes, and emojis like "🌊" take 4 bytes.',
          'TCP packets and disk reads do not know anything about UTF-8 characters or newline boundaries. A single chunk can end after byte 2 of a 4-byte emoji, leaving bytes 3 and 4 for the next chunk.',
          'If you call chunk.toString("utf8") independently on each chunk, Node cannot see the missing bytes yet. It replaces the incomplete sequence with the Unicode replacement character (, U+FFFD), permanently destroying the original bytes before the next chunk even arrives.',
        ],
        table: {
          columns: ['Character', 'Unicode code point', 'UTF-8 byte length', 'Example hex bytes'],
          rows: [
            ['A', 'U+0041', '1 byte', '41'],
            ['ë', 'U+00EB', '2 bytes', 'c3 ab'],
            ['東', 'U+6771', '3 bytes', 'e6 9d b1'],
            ['🌊', 'U+1F30A', '4 bytes', 'f0 9f 8c 8a'],
          ],
        },
      },
      {
        heading: 'Stateful Decoding with TextDecoder',
        body: [
          'The standard TextDecoder("utf-8") class solves split characters cleanly when reused across the whole stream. Calling decoder.decode(bytes, { stream: true }) tells the decoder that more chunks are coming: if the chunk ends in the middle of a multi-byte character, it holds those trailing bytes internally and prepends them to the next chunk.',
          'When the input stream ends, you must call decoder.decode() once with no arguments (or stream: false) to flush any buffered bytes. Even if the final bytes were truncated, flushing guarantees nothing stays trapped inside the decoder.',
        ],
        code: {
          label: 'Decoding a split 4-byte emoji',
          language: 'js',
          source: `import { Buffer } from 'node:buffer'

const full = Buffer.from('Zoë 🌊')
const firstHalf = full.subarray(0, 6)  // cuts inside 🌊
const secondHalf = full.subarray(6)

console.log('naive:', firstHalf.toString('utf8') + secondHalf.toString('utf8'))

const decoder = new TextDecoder('utf-8')
const safe =
  decoder.decode(firstHalf, { stream: true }) +
  decoder.decode(secondHalf, { stream: true }) +
  decoder.decode()
console.log('stream:', safe)`,
          explanation:
            'Independent toString() turns the severed emoji into replacement characters. Reusing one TextDecoder with { stream: true } holds the partial bytes until the rest arrive.',
          output: `naive: Zoë 
stream: Zoë 🌊`,
        },
      },
      {
        heading: 'Line Framing After Decoding',
        body: [
          'Once bytes become valid text, a second concern begins: line framing. One decoded chunk might contain half a record, five complete records, or end between "\\r" and "\\n" in a Windows CRLF line ending.',
          'Keep a string accumulator called rest. For each newly decoded piece of text, compute const parts = (rest + text).split("\\n"). Everything except the final element is a complete line terminated by "\\n". Save the final incomplete fragment back into rest with parts.pop().',
          'For each complete part, strip exactly one trailing "\\r" (part.endsWith("\\r") ? part.slice(0, -1) : part)—do not call trim(), because intentional spaces inside records like "  title  " must survive. Skip empty strings (line.length === 0) if blank lines should be ignored.',
        ],
      },
      {
        heading: 'Flushing the Final Unterminated Record',
        body: [
          'Files and network payloads frequently omit a trailing newline on the very last line. If you forget to flush rest at the end of the stream, the final record silently disappears.',
          'Feeding decoder.decode() + "\\n" into the exact same consume() helper handles both steps in one line: it flushes any leftover decoder bytes and forces the final buffered record through the normal line-ending and empty-line rules. On an empty stream, rest is "" so appending "\\n" yields an empty line that gets skipped, returning [].',
        ],
      },
    ],
    workedExample: {
      title: 'Safe Chunked Record Decoder',
      scenario:
        'A log importer calls Buffer.from(chunk).toString("utf8") per chunk, which corrupts "Zoë 🌊" and "東京" whenever chunks split multi-byte sequences and fails on CRLF or unterminated tails. Implement records(chunks) to handle every byte split cleanly.',
      steps: [
        {
          label: 'Initialize decoder and line buffer',
          detail: 'Keep one TextDecoder instance and one rest string outside the loop so state persists across chunks.',
          code: `const decoder = new TextDecoder('utf-8')
const lines = []
let rest = ''`,
          language: 'js',
        },
        {
          label: 'Write a consume() helper for line framing',
          detail: 'Join rest with incoming text, split on \\n, stash the incomplete tail, strip only a trailing \\r, and skip empty lines.',
          code: `function consume(text) {
  const parts = (rest + text).split('\\n')
  rest = parts.pop()
  for (const part of parts) {
    const line = part.endsWith('\\r') ? part.slice(0, -1) : part
    if (line.length) lines.push(line)
  }
}`,
          language: 'js',
        },
        {
          label: 'Decode each chunk and flush at EOF',
          detail: 'Use { stream: true } inside the loop, then flush remaining bytes plus a sentinel \\n.',
          code: `for (const bytes of chunks) {
  consume(decoder.decode(bytes, { stream: true }))
}
consume(decoder.decode() + '\\n')`,
          language: 'js',
        },
      ],
      solution: {
        label: 'records(chunks)',
        language: 'js',
        source: `export function records(chunks) {
  const decoder = new TextDecoder('utf-8')
  const lines = []
  let rest = ''

  function consume(text) {
    const parts = (rest + text).split('\\n')
    rest = parts.pop()
    for (const part of parts) {
      const line = part.endsWith('\\r') ? part.slice(0, -1) : part
      if (line.length) lines.push(line)
    }
  }

  for (const bytes of chunks) {
    consume(decoder.decode(bytes, { stream: true }))
  }
  consume(decoder.decode() + '\\n')
  return lines
}`,
      },
      result:
        'Splitting "Zoë 🌊\\n東京" at every single byte offset returns ["Zoë 🌊", "東京"]. Split CRLF ["a\\r", "\\n\\nb\\nc"] returns ["a", "b", "c"], "  title  \\n" stays "  title  ", and [] returns [].',
    },
    mistakes: [
      {
        title: 'Calling trim() instead of removing only trailing \\r',
        why: 'trim() destroys leading and trailing spaces that may be meaningful content inside a record.',
        wrong: `const line = part.trim()`,
        right: `const line = part.endsWith('\\r') ? part.slice(0, -1) : part`,
        language: 'js',
        fix: 'Strip only a single trailing carriage return so intentional spaces inside fields remain intact.',
      },
      {
        title: 'Creating a new TextDecoder inside the loop',
        why: 'A fresh decoder has no memory of the partial UTF-8 bytes left at the end of the previous chunk.',
        wrong: `for (const bytes of chunks) {
  const d = new TextDecoder('utf-8')
  consume(d.decode(bytes, { stream: true }))
}`,
        right: `const decoder = new TextDecoder('utf-8')
for (const bytes of chunks) {
  consume(decoder.decode(bytes, { stream: true }))
}
consume(decoder.decode() + '\\n')`,
        language: 'js',
        fix: 'Create one TextDecoder before the loop and flush it once after the loop ends.',
      },
      {
        title: 'Forgetting to flush the final tail',
        why: 'If the last record lacks a trailing newline, it stays stuck in rest and is silently dropped.',
        wrong: `for (const bytes of chunks) {
  consume(decoder.decode(bytes, { stream: true }))
}
return lines`,
        right: `for (const bytes of chunks) {
  consume(decoder.decode(bytes, { stream: true }))
}
consume(decoder.decode() + '\\n')
return lines`,
        language: 'js',
        fix: 'Call decoder.decode() + "\\n" at the end of input so the final record passes through consume().',
      },
    ],
    recap: [
      'Stream chunks split on arbitrary byte offsets, independent of UTF-8 character boundaries and line endings.',
      'UTF-8 characters range from 1 byte (ASCII) to 4 bytes (emojis); decoding split bytes independently loses data to .',
      'Reuse one TextDecoder("utf-8") with { stream: true } and finish with decoder.decode() to flush trailing bytes.',
      'Accumulate incomplete text in a rest string, split on \\n, pop the new tail, and strip only a trailing \\r for CRLF support.',
      'Flushing decoder.decode() + "\\n" captures unterminated final records while preserving empty-stream safety.',
    ],
    tasks: [
      {
        title: 'Stream records from an async byte source',
        prompt:
          'Convert records(chunks) into an async generator streamRecords(byteStream) that yields each complete line as soon as its newline arrives rather than collecting all lines in an array.',
        steps: [
          'Keep one TextDecoder("utf-8") and let rest = "" before the for-await-of loop.',
          'For each chunk, split rest + decoder.decode(chunk, { stream: true }) on "\\n" and pop the new tail into rest.',
          'Yield each non-empty line after stripping an optional trailing "\\r".',
          'After the loop, flush decoder.decode() and yield rest (without trailing "\\r") if non-empty.',
        ],
        expected:
          'Records arrive incrementally as chunks stream in, multi-byte characters stay intact across splits, and memory holds only one partial line at a time.',
        reference: {
          label: 'streamRecords async generator',
          language: 'js',
          source: `export async function* streamRecords(byteStream) {
  const decoder = new TextDecoder('utf-8')
  let rest = ''

  for await (const bytes of byteStream) {
    const parts = (rest + decoder.decode(bytes, { stream: true })).split('\\n')
    rest = parts.pop()
    for (const part of parts) {
      const line = part.endsWith('\\r') ? part.slice(0, -1) : part
      if (line.length) yield line
    }
  }

  const tail = (rest + decoder.decode()).replace(/\\r$/, '')
  if (tail.length) yield tail
}`,
          note: 'Combining Day 53’s async generator with Day 54’s streaming decoder keeps both character safety and memory bounds intact.',
        },
      },
    ],
    questions: [
      {
        question: 'A 4-byte emoji is split across two Buffer chunks. Can decoding each chunk separately and concatenating the strings restore it?',
        options: [
          'Yes, JavaScript strings automatically recombine partial UTF-8 bytes',
          'No—each isolated decode replaces incomplete bytes with , losing the original bytes',
          'Yes, as long as you use Buffer.concat on the strings afterward',
          'No, unless you replace \\n with \\r\\n first',
        ],
        correct: 1,
        explanation:
          'Once a standalone decode substitutes U+FFFD () for an incomplete byte sequence, the original byte information is gone. A stateful decoder must hold partial bytes across chunks.',
      },
      {
        question: 'Why does stripping a trailing \\r work even when "\\r" and "\\n" arrive in different chunks?',
        options: [
          'TextDecoder automatically removes all \\r characters',
          'The chunk ending in "\\r" stays in rest until "\\n" arrives in the next chunk, forming a line ending with "\\r"',
          'split("\\n") strips "\\r" automatically in JavaScript',
          'Buffer converts CRLF into LF during transmission',
        ],
        correct: 1,
        explanation:
          'Because the first chunk had no "\\n", "a\\r" remains in rest. When the next chunk starts with "\\n", rest + text becomes "a\\r\\n", which splits cleanly into "a\\r".',
      },
      {
        question: 'What happens to a line like "  title  \\n" if you use part.trim() during line framing?',
        options: [
          'It stays "  title  " because trim() only removes newlines',
          'Leading and trailing spaces are stripped, silently altering the record to "title"',
          'trim() throws an error on multi-byte characters',
          'It skips the line as empty',
        ],
        correct: 1,
        explanation:
          'trim() removes all whitespace including spaces and tabs. Checking endsWith("\\r") removes only the carriage return from CRLF line endings.',
      },
    ],
    nextPreview:
      'In Day 55, you leave low-level Node.js primitives behind and start building HTTP APIs with Express 5 routing, route parameters, and query strings.',
    xray: 'loop',
    xrayNote:
      'Use the byte-split scene to split a multi-byte character between chunks, then toggle stateful decoding to see how carrying partial bytes prevents replacement characters.',
  },
  {
    day: 55,
    title: 'Express 5 Routing, Params & Query Strings',
    kind: 'Foundation',
    topics: ['Express 5', 'HTTP Methods', 'req.params', 'req.query', 'Status Codes'],
    minutes: 20,
    overview:
      'An HTTP API organizes data around URLs and verbs. Express 5 lets you map each combination—like GET /books or GET /books/b2—to a focused handler function. Knowing the difference between collection routes, detail routes, path parameters, and query strings keeps your API predictable for every client that calls it.',
    objectives: [
      'Register method-specific Express routes with app.get instead of overly broad app.all',
      'Separate collection endpoints (/books) from single-resource detail endpoints (/books/:id)',
      'Read path segments from req.params and optional filters from req.query',
      'Distinguish an empty filtered collection (200 []) from a missing detail resource (404)',
    ],
    prerequisites: 'HTTP basics (methods, URLs, status codes, JSON) and JavaScript array methods (filter, find).',
    sections: [
      {
        heading: 'Method-Specific Routes vs. app.all',
        body: [
          'Express evaluates routes in registration order, checking both the HTTP method and the URL path. When you register app.get("/books", handler), Express runs that handler only for GET requests (and HEAD) to /books. A POST or DELETE to /books will not match it and falls through to Express’s default 404.',
          'By contrast, app.all("/books", handler) matches every HTTP verb—GET, POST, PUT, DELETE, PATCH. Using app.all for a read endpoint lets unexpected write requests return the full catalog with 200 OK instead of signaling that writes are unsupported.',
        ],
        code: {
          label: 'Minimal Express 5 app with method-specific routes',
          language: 'js',
          source: `import express from 'express'

const app = express()
const books = [
  { id: 'b1', title: 'Networks', shelf: 'systems' },
  { id: 'b2', title: 'Forms', shelf: 'web' },
]

app.get('/books', (req, res) => {
  res.json(books)
})`,
          explanation:
            'res.json() sets Content-Type: application/json and serializes the JavaScript value. Only GET /books matches this handler.',
        },
      },
      {
        heading: 'Collection URLs vs. Detail URLs',
        body: [
          'REST-style APIs give a list and a single item distinct URLs. The collection route (/books) always returns a JSON array. The detail route (/books/:id) identifies one specific resource and returns a JSON object—or a 404 error when that ID does not exist.',
          'The :id token is a route parameter. Express extracts whatever segment sits in that position and attaches it to req.params.id. Always return early on a missing item (if (!book) return res.status(404).json(...)) so you never attempt to send a second response afterward.',
        ],
      },
      {
        heading: 'req.params vs. req.query',
        body: [
          'A single request URL can carry both a route parameter and a query string, as in GET /books/b2?shelf=web. Express parses them into two separate objects: req.params holds named path segments before the question mark, while req.query holds key-value pairs after the question mark.',
          'In Express 5, req.query is a getter computed from the URL string, so treat it as read-only rather than reassigning properties on it. Also remember that a query parameter is missing when its value is undefined—if a user passes ?shelf=art and no book sits on that shelf, the right response is still 200 OK with an empty array [], not 404.',
        ],
        table: {
          columns: ['Example URL', 'Route pattern', 'req.params', 'req.query', 'Missing match'],
          rows: [
            ['GET /books', '/books', '{}', '{}', '200 []'],
            ['GET /books?shelf=web', '/books', '{}', "{ shelf: 'web' }", '200 []'],
            ['GET /books/b2', '/books/:id', "{ id: 'b2' }", '{}', '404 { error }'],
            ['GET /books/b2?shelf=web', '/books/:id', "{ id: 'b2' }", "{ shelf: 'web' }", '404 { error }'],
          ],
        },
      },
      {
        heading: 'Designing Consistent Response Shapes',
        body: [
          'Clients rely on stable shapes so they can handle results without guessing. A search that finds zero matching books is a valid query whose collection happens to be empty: return 200 and []. Asking directly for /books/missing-id asks for one specific record that does not exist: return 404 and a small JSON error object like { error: "Book not found" }.',
        ],
      },
    ],
    workedExample: {
      title: 'Separating Bookstore Collection and Detail Routes',
      scenario:
        'A bookstore API uses app.all("/books", ...) and returns the full books array from /books/:id. Fix both routes so GET /books supports optional ?shelf= filtering, GET /books/:id returns one book or 404, and other HTTP methods do not return the collection.',
      steps: [
        {
          label: 'Replace app.all with app.get on /books',
          detail: 'Restrict the route to GET and filter only when req.query.shelf is provided.',
          code: `app.get('/books', (req, res) => {
  const { shelf } = req.query
  res.json(
    shelf === undefined ? books : books.filter((book) => book.shelf === shelf)
  )
})`,
          language: 'js',
        },
        {
          label: 'Look up a single book in /books/:id',
          detail: 'Match book.id against req.params.id using find() instead of returning the entire array.',
          code: `const book = books.find((b) => b.id === req.params.id)`,
          language: 'js',
        },
        {
          label: 'Return 404 early when missing',
          detail: 'Send a clear JSON error body with status 404 and exit the handler immediately.',
          code: `if (!book) return res.status(404).json({ error: 'Book not found' })
res.json(book)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Bookstore Express 5 router',
        language: 'js',
        source: `import express from 'express'

const app = express()
const books = [
  { id: 'b1', title: 'Networks', shelf: 'systems' },
  { id: 'b2', title: 'Forms', shelf: 'web' },
  { id: 'b3', title: 'CSS', shelf: 'web' },
]

app.get('/books', (req, res) => {
  const { shelf } = req.query
  res.json(
    shelf === undefined ? books : books.filter((book) => book.shelf === shelf)
  )
})

app.get('/books/:id', (req, res) => {
  const book = books.find((b) => b.id === req.params.id)
  if (!book) return res.status(404).json({ error: 'Book not found' })
  res.json(book)
})

export default app`,
      },
      result:
        'GET /books?shelf=web returns [b2, b3]. GET /books?shelf=art returns 200 []. GET /books/b2 returns one object, GET /books/no returns 404 { error: "Book not found" }, and POST /books returns 404.',
    },
    mistakes: [
      {
        title: 'Using app.all() for a read-only collection',
        why: 'POST, PUT, and DELETE requests hit the GET handler and falsely receive 200 with the book list.',
        wrong: `app.all('/books', (req, res) => res.json(books))`,
        right: `app.get('/books', (req, res) => res.json(books))`,
        language: 'js',
        fix: 'Register each endpoint with the exact HTTP verb it supports.',
      },
      {
        title: 'Forgetting return after sending a 404',
        why: 'Execution falls through to res.json(book), crashing with ERR_HTTP_HEADERS_SENT because headers were already sent.',
        wrong: `if (!book) res.status(404).json({ error: 'Book not found' })
res.json(book)`,
        right: `if (!book) return res.status(404).json({ error: 'Book not found' })
res.json(book)`,
        language: 'js',
        fix: 'Always prefix early error responses with return.',
      },
      {
        title: 'Returning 404 for an empty filtered list',
        why: 'GET /books?shelf=art asks for a valid collection that currently contains zero matching items; turning that into 404 breaks list UIs.',
        wrong: `const list = books.filter((b) => b.shelf === req.query.shelf)
if (!list.length) return res.status(404).json({ error: 'None' })`,
        right: `res.json(shelf === undefined ? books : books.filter((b) => b.shelf === shelf))`,
        language: 'js',
        fix: 'Return 200 [] for empty collection queries and reserve 404 for missing single resources.',
      },
    ],
    recap: [
      'Use method-specific helpers (app.get, app.post, app.delete) so unsupported verbs cannot accidentally trigger reads.',
      'Collection routes return arrays (200 [] when empty); detail routes return a single object or 404 when not found.',
      'req.params extracts named path segments like :id; req.query reads optional filters after ?.',
      'In Express 5, treat req.query as read-only and return early whenever sending an error response.',
    ],
    tasks: [
      {
        title: 'Support case-insensitive title search',
        prompt:
          'Add an optional ?q= query parameter to GET /books that matches book titles case-insensitively and composes cleanly with ?shelf=.',
        steps: [
          'Destructure both shelf and q from req.query.',
          'Start with let result = books.',
          'If typeof shelf === "string", narrow result to matching shelf values.',
          'If typeof q === "string" && q.trim(), filter result where title.toLowerCase().includes(q.trim().toLowerCase()).',
        ],
        expected:
          'GET /books?shelf=web&q=form returns only b2. GET /books?shelf=web&q=rust returns 200 [].',
        reference: {
          label: 'Composable collection filters',
          language: 'js',
          source: `app.get('/books', (req, res) => {
  const { shelf, q } = req.query
  let result = books
  if (typeof shelf === 'string') {
    result = result.filter((book) => book.shelf === shelf)
  }
  if (typeof q === 'string' && q.trim()) {
    const term = q.trim().toLowerCase()
    result = result.filter((book) => book.title.toLowerCase().includes(term))
  }
  res.json(result)
})`,
          note: 'Checking typeof === "string" also protects against repeated query keys like ?shelf=web&shelf=art, which Express parses as an array.',
        },
      },
    ],
    questions: [
      {
        question: 'For the request GET /books/b2?shelf=web matched by /books/:id, where is "b2" stored?',
        options: ['req.query.id', 'req.params.id', 'req.body.id', 'req.headers.id'],
        correct: 1,
        explanation:
          'Named path segments like :id are parsed into req.params. Values after the question mark go into req.query.',
      },
      {
        question: 'Which response is best for GET /books?shelf=art when no books exist on the "art" shelf?',
        options: [
          '404 Not Found with an error object',
          '204 No Content with an empty body',
          '200 OK with []',
          '500 Internal Server Error',
        ],
        correct: 2,
        explanation:
          'The /books collection resource exists and simply has zero items matching the filter, so returning 200 with an empty array preserves the collection contract.',
      },
      {
        question: 'What happens in Express when you write app.all("/books", handler) instead of app.get("/books", handler)?',
        options: [
          'Express automatically rejects POST requests with 405',
          'Every HTTP method—including POST and DELETE—runs the handler',
          'Query strings stop being parsed',
          'Route parameters become numbers automatically',
        ],
        correct: 1,
        explanation:
          'app.all matches every HTTP method. Always use app.get for read-only endpoints so unrelated verbs do not execute read handlers.',
      },
    ],
    nextPreview:
      'In Day 56, you complete the REST lifecycle by creating resources with POST 201 + Location and deleting them cleanly with 204 No Content.',
    xray: 'http',
    xrayNote:
      'Send GET requests in the HTTP tracer and compare a matched route, a missing path (404), and how query parameters travel separately from the path segment.',
  },
  {
    day: 56,
    title: 'REST Lifecycle: POST 201, Location & DELETE 204',
    kind: 'Concept',
    topics: ['express.json()', '201 Created', 'Location Header', '204 No Content', 'findIndex Safety'],
    minutes: 20,
    overview:
      'Reading data is only half of an API. Creating and deleting resources consistently lets clients know where a newly created object lives, avoid corrupting server IDs with bad payloads, and remove exactly the record requested without hidden off-by-one bugs.',
    objectives: [
      'Parse incoming JSON request bodies with express.json() and validate fields before allocating IDs',
      'Return 201 Created with a Location header pointing to the newly created resource URL',
      'Convert req.params string values safely before comparing against numeric IDs',
      'Remove records safely with findIndex() and return an empty 204 No Content or 404 Not Found',
    ],
    prerequisites: 'Day 55 (Express routing, req.params, status codes) and array methods (findIndex, splice).',
    sections: [
      {
        heading: 'Parsing JSON and Validating Before Mutation',
        body: [
          'By default, Express does not read or parse HTTP request bodies. Adding app.use(express.json()) attaches middleware that parses requests with Content-Type: application/json and assigns the resulting object to req.body.',
          'When a client omits the body or sends invalid JSON, req.body may be undefined. Always read properties defensively (req.body?.name) and verify the input before incrementing counters or pushing to storage. If validation fails on a blank name like "   ", returning 400 immediately keeps nextId clean and ensures storage stays untouched.',
        ],
        code: {
          label: 'Guarding POST input before allocating an ID',
          language: 'js',
          source: `app.post('/labels', (req, res) => {
  const name = req.body?.name
  if (typeof name !== 'string' || !name.trim()) {
    return res.sendStatus(400)
  }
  const item = { id: nextId++, name: name.trim() }
  labels.push(item)
  res.status(201).location('/labels/' + item.id).json(item)
})`,
          explanation:
            'Validation runs before nextId++ and labels.push(item). Notice name.trim() normalizes leading and trailing spaces before saving.',
        },
      },
      {
        heading: 'Why 201 Created Includes a Location Header',
        body: [
          'Returning plain 200 OK after creating a resource works, but HTTP offers a more accurate status: 201 Created. Pair 201 with the Location response header set to the canonical URL of the new item, such as /labels/1.',
          'Clients can then follow Location directly with GET /labels/1 to reload the resource, cache it, or link to it without hard-coding URL templates. Express makes this concise: res.status(201).location("/labels/" + item.id).json(item).',
        ],
        table: {
          columns: ['Action', 'Success status', 'Response body', 'Key header / failure'],
          rows: [
            ['POST /labels (valid)', '201 Created', 'Created resource JSON', 'Location: /labels/{id}'],
            ['POST /labels (invalid)', '400 Bad Request', 'Error text or JSON', 'No ID allocated, nothing saved'],
            ['GET /labels/:id', '200 OK', 'Single resource JSON', '404 if ID does not exist'],
            ['DELETE /labels/:id', '204 No Content', 'Empty body (no bytes)', '404 if ID does not exist'],
          ],
        },
      },
      {
        heading: 'req.params Strings and the findIndex(-1) Trap',
        body: [
          'Every value in req.params is a string—even when the URL is /labels/42. Comparing numeric item.id (42) against "42" with strict equality (===) always returns false. Convert the parameter with Number(req.params.id) first; non-numeric strings like "abc" become NaN, which never matches any numeric ID.',
          'When deleting from an array, never blindly pass findIndex()’s return value to splice(). If no match exists, findIndex() returns -1—and in JavaScript, array.splice(-1, 1) deletes the last element in the array! Guard with if (i < 0) return res.sendStatus(404) before calling labels.splice(i, 1).',
        ],
      },
      {
        heading: '204 No Content Means Truly Empty',
        body: [
          'HTTP 204 No Content tells the client the deletion succeeded and there is no body to read. Calling res.status(204).json({ ok: true }) violates the HTTP specification: Express suppresses or strips the body because 204 responses must be empty. Use res.status(204).end() (or res.sendStatus(204)). If clients genuinely need a JSON summary after deleting, return 200 OK instead.',
          'Deleting an already-deleted resource leaves the server state identical. Returning 404 on the second DELETE tells the client the resource is no longer present while keeping storage safe from collateral edits.',
        ],
      },
    ],
    workedExample: {
      title: 'Repairing the Labels Resource Lifecycle',
      scenario:
        'POST /labels saves unvalidated names with status 200 and no Location header. DELETE /labels/:id ignores the id and calls labels.pop() while returning { ok: true }. Fix both routes cleanly.',
      steps: [
        {
          label: 'Validate and normalize on POST',
          detail: 'Check typeof name === "string" and non-empty after trim() before incrementing nextId.',
          code: `const name = req.body?.name
if (typeof name !== 'string' || !name.trim()) return res.sendStatus(400)
const item = { id: nextId++, name: name.trim() }`,
          language: 'js',
        },
        {
          label: 'Return 201 with Location',
          detail: 'Chain status(201), location(), and json(item) so callers can follow the new URL.',
          code: `labels.push(item)
res.status(201).location('/labels/' + item.id).json(item)`,
          language: 'js',
        },
        {
          label: 'Delete only the matched index and end with 204',
          detail: 'Convert req.params.id to Number, guard against -1, splice one item, and send an empty 204.',
          code: `const i = labels.findIndex((x) => x.id === Number(req.params.id))
if (i < 0) return res.sendStatus(404)
labels.splice(i, 1)
res.status(204).end()`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Labels CRUD routes',
        language: 'js',
        source: `import express from 'express'

const app = express()
app.use(express.json())

export const labels = []
let nextId = 1

app.post('/labels', (req, res) => {
  const name = req.body?.name
  if (typeof name !== 'string' || !name.trim()) return res.sendStatus(400)
  const item = { id: nextId++, name: name.trim() }
  labels.push(item)
  res.status(201).location('/labels/' + item.id).json(item)
})

app.get('/labels/:id', (req, res) => {
  const item = labels.find((x) => x.id === Number(req.params.id))
  if (!item) return res.sendStatus(404)
  res.json(item)
})

app.delete('/labels/:id', (req, res) => {
  const i = labels.findIndex((x) => x.id === Number(req.params.id))
  if (i < 0) return res.sendStatus(404)
  labels.splice(i, 1)
  res.status(204).end()
})

export default app`,
      },
      result:
        'POST { name: "  work " } returns 201, Location: /labels/1, and { id: 1, name: "work" }. Blank input returns 400 with empty storage. DELETE /labels/1 returns 204 with "" body while preserving label 2; repeating DELETE /labels/1 returns 404.',
    },
    mistakes: [
      {
        title: 'Passing -1 from findIndex() directly to splice()',
        why: 'splice(-1, 1) silently deletes the last item in the array when an ID is not found.',
        wrong: `const i = labels.findIndex((x) => x.id === Number(req.params.id))
labels.splice(i, 1)`,
        right: `const i = labels.findIndex((x) => x.id === Number(req.params.id))
if (i < 0) return res.sendStatus(404)
labels.splice(i, 1)`,
        language: 'js',
        fix: 'Always verify i >= 0 (return 404 when i < 0) before splicing.',
      },
      {
        title: 'Sending JSON with status 204',
        why: 'HTTP forbids a response body on 204 No Content, so clients parsing JSON fail or receive an empty string.',
        wrong: `res.status(204).json({ ok: true })`,
        right: `res.status(204).end()`,
        language: 'js',
        fix: 'End 204 responses with .end() or sendStatus(204); use 200 if returning a payload.',
      },
      {
        title: 'Comparing numeric IDs to raw req.params.id',
        why: 'req.params values are always strings, so 1 === "1" evaluates to false.',
        wrong: `const item = labels.find((x) => x.id === req.params.id)`,
        right: `const item = labels.find((x) => x.id === Number(req.params.id))`,
        language: 'js',
        fix: 'Convert the route parameter to a number (or validate it with Number.isInteger) before comparing.',
      },
    ],
    recap: [
      'Register app.use(express.json()) to populate req.body, and guard against undefined bodies or blank strings before allocating IDs.',
      'Return 201 Created with a Location header pointing to the newly created resource URL.',
      'Convert req.params strings to numbers before comparing against numeric IDs.',
      'Check findIndex() >= 0 before calling splice(), because splice(-1, 1) deletes the last element.',
      'Return an empty body with 204 No Content for successful deletes and 404 when the resource does not exist.',
    ],
    tasks: [
      {
        title: 'Prevent duplicate label names',
        prompt:
          'Update POST /labels so creating a label whose trimmed name matches an existing label (case-insensitively) returns 409 Conflict without inserting a duplicate or incrementing nextId.',
        steps: [
          'Validate and trim req.body?.name first, returning 400 on invalid input.',
          'Check labels.some((item) => item.name.toLowerCase() === trimmed.toLowerCase()).',
          'If found, return res.status(409).json({ error: "Label already exists" }).',
          'Otherwise increment nextId, push the new label, and respond 201 with Location.',
        ],
        expected:
          'Posting "Work" after "work" returns 409 and leaves labels.length and nextId unchanged.',
        reference: {
          label: 'Duplicate-safe POST /labels',
          language: 'js',
          source: `app.post('/labels', (req, res) => {
  const raw = req.body?.name
  if (typeof raw !== 'string' || !raw.trim()) return res.sendStatus(400)
  const name = raw.trim()
  const exists = labels.some((item) => item.name.toLowerCase() === name.toLowerCase())
  if (exists) return res.status(409).json({ error: 'Label already exists' })
  const item = { id: nextId++, name }
  labels.push(item)
  res.status(201).location('/labels/' + item.id).json(item)
})`,
          note: '409 Conflict signals that the request was well-formed (not 400) but conflicted with current server state.',
        },
      },
    ],
    questions: [
      {
        question: 'Can a 204 No Content response carry a JSON confirmation object like { ok: true }?',
        options: [
          'Yes, as long as it is smaller than 1 KB',
          'No—204 means success with no response body; use 200 if a JSON payload is needed',
          'Yes, only for DELETE requests',
          'Only when Location is also set',
        ],
        correct: 1,
        explanation:
          'By HTTP definition, 204 responses must not contain a message body. Use res.status(204).end() for empty confirmation or 200 OK with JSON.',
      },
      {
        question: 'What bug happens if labels.findIndex(...) returns -1 and you call labels.splice(i, 1) without checking?',
        options: [
          'JavaScript throws a RangeError',
          'Nothing is deleted because -1 is ignored',
          'The last label in the array is silently removed',
          'The first label in the array is removed',
        ],
        correct: 2,
        explanation:
          'Negative indexes in Array.prototype.splice count backward from the end of the array, so splice(-1, 1) removes the final element.',
      },
      {
        question: 'Why should POST /labels validate req.body.name before running nextId++?',
        options: [
          'Invalid requests should not mutate counters or pollute storage',
          'Express throws if nextId is incremented before res.status(201)',
          'JSON headers disappear after nextId++',
          'nextId++ converts strings to numbers',
        ],
        correct: 0,
        explanation:
          'Rejecting invalid input before mutating any state avoids wasted IDs, partial records, and inconsistent storage.',
      },
    ],
    nextPreview:
      'In Day 57, you step inside Express’s middleware pipeline—learning why handler order matters, why missing next() hangs requests, and how to propagate trace IDs.',
    xray: 'http',
    xrayNote:
      'Test a POST with a valid body and then with an empty body in the HTTP tracer. Watch whether the handler runs, and inspect the status code and Location header.',
  },
  {
    day: 57,
    title: 'Express Middleware Pipeline & Request Tracing',
    kind: 'Concept',
    topics: ['Middleware', 'next()', 'Pipeline Order', 'Correlation IDs', 'req.get / res.set'],
    minutes: 20,
    overview:
      'Every Express app is really an ordered assembly line of functions called middleware. Each function receives (req, res, next) and decides whether to finish the response or hand the request to the next step. Getting that order—and that handoff—right is essential for body parsing, logging, authentication, and tracing requests across services.',
    objectives: [
      'Trace how Express walks middleware and route handlers in registration order',
      'Explain why returning without sending a response or calling next() stalls an HTTP request',
      'Place express.json() and cross-cutting middleware ahead of route handlers',
      'Propagate a correlation/trace ID using req.get(), res.set(), and req.trace',
    ],
    prerequisites: 'Days 55–56 (Express routes, HTTP headers, express.json()).',
    sections: [
      {
        heading: 'The (req, res, next) Assembly Line',
        body: [
          'When a request enters Express, the framework walks down the list of handlers registered with app.use(), app.get(), app.post(), and so on, in the exact order they appear in your code.',
          'Each middleware has three options: end the request by sending a response (res.json, res.sendStatus), pass control to the next matching handler by calling next(), or jump to error handling by calling next(err). Returning undefined does not tell Express to continue—the JavaScript function simply ends while the client’s HTTP connection hangs open waiting for a response.',
        ],
        code: {
          label: 'Explicit handoff with next()',
          language: 'js',
          source: `app.use((req, res, next) => {
  console.log(req.method, req.path)
  next()
})`,
          explanation:
            'Logging happens first, then next() hands control to the next registered middleware or route. Without next(), every request stalls right here.',
        },
      },
      {
        heading: 'Why Registration Order Matters',
        body: [
          'Think of middleware order like water flowing downhill. A route registered on line 10 can only see changes made by middleware registered on lines 1–9—it never sees middleware registered on line 15.',
          'That explains one of the most common Express bugs: placing app.use(express.json()) after app.post("/echo", ...). The route runs while req.body is still undefined, then finishes the response without ever reaching express.json(). Cross-cutting middleware like body parsing and request tracing belongs at the top of the app so every route—and even unmatched 404 requests—receives the same headers.',
        ],
        table: {
          columns: ['Pipeline stage', 'Order', 'Job in the request lifecycle'],
          rows: [
            ['express.json()', '1st', 'Parses JSON body so later handlers can read req.body'],
            ['Trace middleware', '2nd', 'Reads/defaults x-request-id, sets req.trace and response header'],
            ['Route handlers', '3rd', 'Runs business logic using req.body and req.trace'],
            ['Error middleware', 'Last', 'Catches forwarded errors and sends a safe HTTP response'],
          ],
        },
      },
      {
        heading: 'Correlation IDs with req.get and res.set',
        body: [
          'When ten users hit your API at the same time, server logs interleave. A correlation (or trace) ID—often carried in the X-Request-Id header—tags every log line and response belonging to one request so engineers can trace it from gateway to database.',
          'HTTP header names are case-insensitive: X-Request-Id and x-request-id mean the same header. Express’s req.get("x-request-id") handles case-folding automatically, and res.set("x-request-id", trace) echoes the value back on the response—even if the request ends in a 404. Store the same value on req.trace so downstream routes can read it directly.',
          'In production, also validate or bound the length and characters of client-supplied trace IDs so callers cannot inject newlines or giant strings into your logs.',
        ],
      },
    ],
    workedExample: {
      title: 'Restoring a Stalled Trace Pipeline',
      scenario:
        'Requests with an x-request-id header hang forever because middleware returns early instead of calling next(). Meanwhile, express.json() is mounted after POST /echo, so req.body is empty. Fix the pipeline so every request gets req.trace (default "local"), the x-request-id response header, and parsed JSON.',
      steps: [
        {
          label: 'Move express.json() above the routes',
          detail: 'Place body parsing first so POST /echo can safely read req.body.note.',
          code: `app.use(express.json())`,
          language: 'js',
        },
        {
          label: 'Read, default, and echo the trace header',
          detail: 'Use req.get() for case-insensitive lookup, fall back to "local", store on req.trace, and set the response header.',
          code: `req.trace = req.get('x-request-id') || 'local'
res.set('x-request-id', req.trace)`,
          language: 'js',
        },
        {
          label: 'Continue exactly once with next()',
          detail: 'Remove the early bare return so requests carrying x-request-id proceed to the route.',
          code: `return next()`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Ordered Express pipeline with tracing',
        language: 'js',
        source: `import express from 'express'

const app = express()

app.use(express.json())
app.use((req, res, next) => {
  req.trace = req.get('x-request-id') || 'local'
  res.set('x-request-id', req.trace)
  next()
})

app.post('/echo', (req, res) => {
  res.json({ trace: req.trace, note: req.body?.note })
})

export default app`,
      },
      result:
        'POST /echo with X-Request-Id: abc returns 200 { trace: "abc", note: "sent" } with header x-request-id: abc. Omitting the header defaults both to "local". GET /none still returns 404 while echoing x-request-id.',
    },
    mistakes: [
      {
        title: 'Returning early without calling next() or sending a response',
        why: 'Returning undefined only exits the JS function—Express keeps waiting for a continuation or response until the client times out.',
        wrong: `app.use((req, res, next) => {
  if (req.get('x-request-id')) return
  next()
})`,
        right: `app.use((req, res, next) => {
  req.trace = req.get('x-request-id') || 'local'
  res.set('x-request-id', req.trace)
  next()
})`,
        language: 'js',
        fix: 'Ensure every execution path either sends a response or calls next() exactly once.',
      },
      {
        title: 'Registering express.json() after routes',
        why: 'Routes match and send their response before Express ever reaches middleware added below them.',
        wrong: `app.post('/echo', (req, res) => res.json({ note: req.body?.note }))
app.use(express.json())`,
        right: `app.use(express.json())
app.post('/echo', (req, res) => res.json({ note: req.body?.note }))`,
        language: 'js',
        fix: 'Mount body parsers and shared middleware before any route that depends on them.',
      },
    ],
    recap: [
      'Express executes middleware and routes sequentially in registration order.',
      'Every middleware must either finish the response, call next(), or call next(err)—never simply return undefined.',
      'Mount express.json() and tracing middleware before routes so req.body and req.trace are ready everywhere.',
      'Use req.get() for case-insensitive header reads and res.set() to echo x-request-id even on 404 responses.',
      'Validate client-supplied trace IDs in production to keep logs clean and safe.',
    ],
    tasks: [
      {
        title: 'Add request duration logging',
        prompt:
          'Add a middleware right after the trace middleware that logs method, path, status code, req.trace, and elapsed milliseconds once the response finishes.',
        steps: [
          'Record const start = Date.now() (or performance.now()) when the request enters.',
          'Attach a listener using res.on("finish", () => { ... }) so you log after the route has set res.statusCode.',
          'Inside the listener, print req.trace, req.method, req.originalUrl, res.statusCode, and elapsed ms.',
          'Call next() right away so the request continues to the route.',
        ],
        expected:
          'Every completed request—including 404s—logs one line containing its matching trace ID, final status code, and duration.',
        reference: {
          label: 'Trace-aware logger middleware',
          language: 'js',
          source: `app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    console.log(\`[\${req.trace}] \${req.method} \${req.originalUrl} -> \${res.statusCode} (\${ms}ms)\`)
  })
  next()
})`,
          note: 'Listening to "finish" runs after headers and body are sent, so res.statusCode reflects the real final status rather than the initial default 200.',
        },
      },
    ],
    questions: [
      {
        question: 'A middleware function returns without sending a response and without calling next(). What happens?',
        options: [
          'Express automatically moves to the next route handler',
          'Express sends 200 OK with an empty body',
          'The HTTP request hangs open waiting for a response or continuation',
          'Express restarts the server process',
        ],
        correct: 2,
        explanation:
          'Express relies on explicit handoffs. Returning from a middleware function leaves the request stalled until the client or proxy times out.',
      },
      {
        question: 'Why does req.body come back undefined in POST /echo if app.use(express.json()) is registered after app.post("/echo", ...)?',
        options: [
          'POST routes cannot use app.use middleware',
          'Express runs handlers in registration order, so the route runs before the parser ever executes',
          'express.json() only works for PUT requests',
          'req.body is only populated on 404 routes',
        ],
        correct: 1,
        explanation:
          'Handlers registered later in the file do not run before earlier matching routes finish the response.',
      },
      {
        question: 'Why use req.get("x-request-id") instead of reading req.headers["X-Request-Id"]?',
        options: [
          'req.get() encrypts the header value automatically',
          'req.get() performs case-insensitive lookup regardless of how the client capitalized the header',
          'req.headers is removed in Express 5',
          'req.get() generates a random UUID when missing',
        ],
        correct: 1,
        explanation:
          'HTTP headers are case-insensitive; req.get() normalizes casing so "X-Request-Id" and "x-request-id" both resolve reliably.',
      },
    ],
    nextPreview:
      'In Day 58, you add the final layer at the end of the pipeline: Express 5 async error forwarding and safe 4-argument error middleware.',
    xray: 'http',
    xrayNote:
      'Toggle Forget next() in the HTTP tracer to see the exact pipeline hop where the request stalls, then clear it to trace the full round trip with headers.',
  },
  {
    day: 58,
    title: 'Express 5 Async Errors & Safe Error Responses',
    kind: 'Concept',
    topics: ['Express 5', 'Error Middleware', 'res.headersSent', 'Safe Errors', 'Async Rejection'],
    minutes: 25,
    overview:
      'Production APIs fail—databases disconnect, timeouts fire, and requested records vanish. How you handle those failures shapes both reliability and security. Express 5 automatically forwards rejected promises from async routes into a centralized 4-argument error handler, letting you log rich private diagnostics while returning clean, safe messages to clients.',
    objectives: [
      'Explain how Express 5 automatically forwards rejected promises from async route handlers',
      'Write a 4-argument error middleware (err, req, res, next) registered after all routes',
      'Delegate to next(err) when res.headersSent is already true',
      'Map known domain errors to 404 while hiding internal details behind a generic 500 response',
    ],
    prerequisites: 'Day 57 (Express middleware pipeline), async/await, and Error objects.',
    sections: [
      {
        heading: 'Automatic Async Forwarding in Express 5',
        body: [
          'In Express 4, throwing an error after await inside an async route caused an unhandled promise rejection and could crash or hang the request unless you wrapped every handler in try/catch calling next(err).',
          'Express 5 eliminates that boilerplate. Whenever an async route or middleware returns a rejected promise, Express automatically catches the rejection and passes the error straight to your error-handling middleware—skipping all remaining normal routes and middleware along the way. Keep in mind that detached async work (such as a fire-and-forget setTimeout callback not awaited by the route) is outside that returned promise and still needs its own try/catch.',
        ],
        code: {
          label: 'Clean Express 5 async route',
          language: 'js',
          source: `app.get('/profiles/:id', async (req, res) => {
  const profile = await lookup(req.params.id)
  res.json(profile)
})`,
          explanation:
            'If lookup() rejects, Express 5 catches the rejection and routes it straight to the first 4-argument error middleware registered below.',
        },
      },
      {
        heading: 'The 4-Argument Error Middleware Signature',
        body: [
          'Express distinguishes normal middleware from error-handling middleware by checking the function’s parameter count (its arity, fn.length). Error middleware MUST declare exactly four parameters: (err, req, res, next). Even if you never call next inside the function, removing the fourth parameter silently turns it into normal middleware that Express skips whenever an error occurs.',
          'Registration order matters here too: mount error middleware after all routes so failures from every endpoint flow into one central boundary.',
        ],
      },
      {
        heading: 'Checking res.headersSent',
        body: [
          'Occasionally an error happens after your route has already started streaming a response—for example, midway through sending a large file. At that point HTTP status codes and headers are already on the wire, so attempting res.status(500).json(...) throws ERR_HTTP_HEADERS_SENT.',
          'Always guard the top of your error middleware with if (res.headersSent) return next(err). Passing the error to Express’s built-in default handler lets it close the broken socket safely without corrupting the response.',
        ],
      },
      {
        heading: 'Two Audiences: Logs vs. Clients',
        body: [
          'Internal stack traces, SQL queries, and connection pool errors like "internal pool unavailable" are gold for engineers—and dangerous leaks when sent to callers. Separate the two audiences at your error boundary:',
          '1. Private log / audit store: record the full Error object (along with req.trace when available), applying redaction for passwords or tokens in production.',
          '2. Public HTTP response: translate known domain error codes (such as err.code === "MISSING") into specific, predictable client responses like 404 { error: "Profile missing" }. Turn everything unexpected into a generic 500 { error: "Service error" } with zero raw exception text.',
        ],
        table: {
          columns: ['Failure type', 'Example err', 'HTTP response', 'Private audit log'],
          rows: [
            ['Domain miss', "{ code: 'MISSING' }", '404 { error: "Profile missing" }', 'Recorded with details'],
            ['Unexpected outage', 'Error("internal pool unavailable")', '500 { error: "Service error" }', 'Full Error + stack + trace ID'],
            ['Already streaming', 'res.headersSent === true', 'Delegated to next(err)', 'Recorded before delegating'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Centralized Safe Error Boundary',
      scenario:
        'An async GET /profiles/:id route wraps lookup() in a local catch that leaks err.message with status 500—turning missing profiles into 500s and exposing "internal pool unavailable" to clients. Refactor it to use Express 5 error middleware and push originals to audit.',
      steps: [
        {
          label: 'Remove the local try/catch',
          detail: 'Let lookup() rejections flow through the returned async route promise.',
          code: `app.get('/profiles/:id', async (req, res) => {
  res.json(await lookup(req.params.id))
})`,
          language: 'js',
        },
        {
          label: 'Register 4-arg middleware after routes and log privately',
          detail: 'Keep all four parameters (err, req, res, next), save err to audit, and guard res.headersSent.',
          code: `app.use((err, req, res, next) => {
  audit.push(err)
  if (res.headersSent) return next(err)`,
          language: 'js',
        },
        {
          label: 'Map domain codes vs. generic 500',
          detail: 'Return 404 only for recognized MISSING errors; hide all other exception messages behind a stable 500.',
          code: `  if (err.code === 'MISSING') {
    return res.status(404).json({ error: 'Profile missing' })
  }
  res.status(500).json({ error: 'Service error' })
})`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Express 5 error boundary',
        language: 'js',
        source: `import express from 'express'

const app = express()
export const audit = []

async function lookup(id) {
  await Promise.resolve()
  if (id === 'none') throw Object.assign(Error('No entry'), { code: 'MISSING' })
  if (id === 'offline') throw Error('internal pool unavailable')
  return { id }
}

app.get('/profiles/:id', async (req, res) => {
  res.json(await lookup(req.params.id))
})

app.use((err, req, res, next) => {
  audit.push(err)
  if (res.headersSent) return next(err)
  if (err.code === 'MISSING') {
    return res.status(404).json({ error: 'Profile missing' })
  }
  res.status(500).json({ error: 'Service error' })
})

export default app`,
      },
      result:
        'GET /profiles/12 returns 200 { id: "12" } with zero audit entries. GET /profiles/none returns 404 { error: "Profile missing" }. GET /profiles/offline returns 500 { error: "Service error" } while audit keeps the original Error instance and message privately.',
    },
    mistakes: [
      {
        title: 'Omitting the unused next parameter',
        why: 'Express checks fn.length === 4 to recognize error middleware. A 3-argument function is never invoked when an error is thrown.',
        wrong: `app.use((err, req, res) => {
  res.status(500).json({ error: 'Service error' })
})`,
        right: `app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  res.status(500).json({ error: 'Service error' })
})`,
        language: 'js',
        fix: 'Always declare all four parameters (err, req, res, next).',
      },
      {
        title: 'Returning err.message in 500 responses',
        why: 'Raw messages expose internal hostnames, file paths, database names, and query details to attackers.',
        wrong: `catch (err) {
  res.status(500).json({ error: err.message })
}`,
        right: `audit.push(err)
res.status(500).json({ error: 'Service error' })`,
        language: 'js',
        fix: 'Log full errors privately and send only static, safe public messages for unexpected 500 failures.',
      },
      {
        title: 'Registering error middleware above routes',
        why: 'Express only forwards errors downward to middleware registered after the failing route.',
        wrong: `app.use((err, req, res, next) => { ... })
app.get('/profiles/:id', async (req, res) => { ... })`,
        right: `app.get('/profiles/:id', async (req, res) => { ... })
app.use((err, req, res, next) => { ... })`,
        language: 'js',
        fix: 'Place error-handling middleware at the very bottom, after all routes.',
      },
    ],
    recap: [
      'Express 5 automatically forwards rejected promises from async route handlers into error-handling middleware.',
      'Error middleware must accept exactly four parameters (err, req, res, next) and be registered after routes.',
      'Check if (res.headersSent) return next(err) before attempting to send an error response.',
      'Separate internal diagnostics (logged privately with trace IDs) from public payloads (404 for domain misses, generic 500 otherwise).',
    ],
    tasks: [
      {
        title: 'Add a 400 handler for malformed JSON bodies',
        prompt:
          'When express.json() receives broken JSON, it forwards a SyntaxError with status 400 and body property. Extend the error middleware to return 400 { error: "Invalid JSON" } without leaking parser internals.',
        steps: [
          'Keep audit logging and the res.headersSent guard at the top.',
          'Check if (err instanceof SyntaxError && err.status === 400 && "body" in err).',
          'Return res.status(400).json({ error: "Invalid JSON" }).',
          'Keep the MISSING -> 404 branch and fallback 500 branch below it.',
        ],
        expected:
          'Sending invalid JSON returns 400 { error: "Invalid JSON" } instead of an HTML stack trace or 500 error.',
        reference: {
          label: 'Error middleware with malformed JSON branch',
          language: 'js',
          source: `app.use((err, req, res, next) => {
  audit.push(err)
  if (res.headersSent) return next(err)
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON' })
  }
  if (err.code === 'MISSING') {
    return res.status(404).json({ error: 'Profile missing' })
  }
  res.status(500).json({ error: 'Service error' })
})`,
          note: 'Checking "body" in err ensures only JSON-body parse failures become 400, not unrelated SyntaxErrors in application code.',
        },
      },
    ],
    questions: [
      {
        question: 'In Express 5, an async route throws an error after an await. Who receives it?',
        options: [
          'Only a local try/catch block inside that route',
          'The next registered 4-argument error-handling middleware',
          'The client immediately receives 200 OK',
          'The previous middleware runs again in reverse',
        ],
        correct: 1,
        explanation:
          'Express 5 catches rejected promises returned by async handlers and forwards them into the error-handling pipeline automatically.',
      },
      {
        question: 'Why must error middleware declare all four parameters (err, req, res, next) even if next is unused?',
        options: [
          'JavaScript forbids 3-argument arrow functions inside app.use',
          'Express identifies error middleware by checking function arity (4 parameters)',
          'Node’s garbage collector clears err otherwise',
          'res.status(500) requires next to be defined',
        ],
        correct: 1,
        explanation:
          'Express inspects fn.length. Removing next drops the count to 3, so Express treats the function as normal middleware and skips it on errors.',
      },
      {
        question: 'Why check if (res.headersSent) return next(err) inside error middleware?',
        options: [
          'To compress the JSON response automatically',
          'To avoid throwing ERR_HTTP_HEADERS_SENT when a response has already started writing',
          'To allow retrying the route handler once',
          'To clear req.body before logging',
        ],
        correct: 1,
        explanation:
          'Once headers are flushed to the socket, you cannot change the HTTP status code or send a second JSON body; delegating to next(err) lets Express close the stream safely.',
      },
    ],
    nextPreview:
      'In Day 59, you harden your write boundary with Zod schemas—validating shapes, trimming inputs, rejecting unknown keys, and never trusting raw req.body.',
    xray: 'http',
    xrayNote:
      'Enable Reject promise in the HTTP tracer and inspect how the rejected route skips normal handlers to reach the error boundary, transforming an internal error into a safe public response.',
  },
  {
    day: 59,
    title: 'Request Validation at the API Boundary with Zod',
    kind: 'Concept',
    topics: ['Zod', 'z.strictObject', 'safeParse', 'Trust Boundaries', '422 Validation'],
    minutes: 25,
    overview:
      'Every byte arriving in req.body comes from an untrusted network client. Without an explicit schema at the API boundary, bugs, blank strings, wrong types, and unexpected fields like role: "admin" sneak straight into storage. Zod lets you define one clear runtime contract that validates, normalizes, and returns clean data before your code touches a database.',
    objectives: [
      'Explain why API input validation belongs at the trust boundary before any write occurs',
      'Build strict schemas using z.strictObject, .trim().min().max(), and .int().min().max().default()',
      'Use safeParse() and persist result.data instead of raw req.body',
      'Return 422 with a clear error message when validation fails without mutating storage',
    ],
    prerequisites: 'Days 56–58 (Express JSON parsing, status codes, early returns).',
    sections: [
      {
        heading: 'Trust Boundaries and Explicit Contracts',
        body: [
          'Inside your own backend functions, you control what objects you pass around. At an HTTP endpoint, you do not. Clients send empty spaces, strings instead of numbers ("1"), floats where integers are expected (1.5), or extra properties your server never asked for.',
          'A trust boundary is the point where untrusted external data enters your system. Validating right at the route boundary stops bad input early, simplifies downstream logic, and prevents partial writes or mass-assignment vulnerabilities (where a client sneaks in fields like owner or isAdmin).',
        ],
      },
      {
        heading: 'Strict Objects and Chained Constraints',
        body: [
          'A plain z.object({ title: z.string() }) silently strips unknown properties by default. When you want unknown keys to fail loudly instead of being ignored, use z.strictObject({...}). Any unexpected field like { owner: "someone" } triggers a validation failure.',
          'Zod methods chain cleanly from left to right. Order matters for transformations like .trim(): putting .trim() before .min(3) ensures "  a  " trims down to "a" (length 1) and gets rejected, instead of sneaking past length checks as five characters of whitespace. Similarly, .default(2) supplies 2 only when priority is undefined (omitted).',
        ],
        code: {
          label: 'Strict Zod contract for ticket creation',
          language: 'js',
          source: `import { z } from 'zod'

const ticketSchema = z.strictObject({
  title: z.string().trim().min(3).max(60),
  priority: z.number().int().min(1).max(3).default(2),
})`,
          explanation:
            'Only title and priority are permitted. title is trimmed before checking 3–60 characters. priority must be an integer 1–3 and defaults to 2 if omitted.',
        },
        table: {
          columns: ['Incoming JSON', 'Result', 'Why'],
          rows: [
            ['{ title: "  fix nav  " }', 'Pass -> { title: "fix nav", priority: 2 }', 'Trimmed and default applied'],
            ['{ title: "  a  " }', 'Fail (422)', 'Length after trim is 1 (< 3)'],
            ['{ title: "Bug", priority: "1" }', 'Fail (422)', 'String is not a number'],
            ['{ title: "Bug", priority: 1.5 }', 'Fail (422)', 'Float fails .int()'],
            ['{ title: "Bug", owner: "me" }', 'Fail (422)', 'strictObject rejects unknown key'],
          ],
        },
      },
      {
        heading: 'safeParse() and Why You Must Use result.data',
        body: [
          'Zod offers two ways to validate: parse() throws an exception on invalid input, while safeParse() returns a discriminated result object—either { success: true, data } or { success: false, error }. Inside a route handler, safeParse() makes control flow obvious and avoids using exceptions for routine invalid requests.',
          'Crucially, Zod never mutates req.body. Trimmed strings, defaults, and filtered shapes live exclusively on result.data. If you call safeParse(req.body) and then save req.body anyway, you throw away every transformation and risk storing raw invalid fields.',
        ],
        code: {
          label: 'Inspecting safeParse before writing',
          language: 'js',
          source: `const result = ticketSchema.safeParse(req.body)
if (!result.success) {
  return res.status(422).json({ error: 'Invalid ticket' })
}
// Always use result.data, never req.body
tickets.push(result.data)
res.status(201).json(result.data)`,
          explanation:
            'Status 422 (Unprocessable Content) tells the client its JSON syntax was valid, but the payload failed semantic validation rules. No ticket is pushed on failure.',
        },
      },
    ],
    workedExample: {
      title: 'Validating the Ticket Write Boundary',
      scenario:
        'POST /tickets calls schema.safeParse(req.body) but ignores the return value and stores raw req.body. Tighten the schema with z.strictObject, return 422 { error: "Invalid ticket" } on failure, and store/return only result.data.',
      steps: [
        {
          label: 'Replace z.object with z.strictObject',
          detail: 'Enforce trimmed title (3–60 chars), integer priority (1–3, default 2), and reject extra keys.',
          code: `const schema = z.strictObject({
  title: z.string().trim().min(3).max(60),
  priority: z.number().int().min(1).max(3).default(2),
})`,
          language: 'js',
        },
        {
          label: 'Check result.success and return 422 early',
          detail: 'Capture the safeParse result and exit before mutating tickets if validation failed.',
          code: `const result = schema.safeParse(req.body)
if (!result.success) return res.status(422).json({ error: 'Invalid ticket' })`,
          language: 'js',
        },
        {
          label: 'Persist and return result.data',
          detail: 'Save the normalized output object with trimmed title and defaulted priority.',
          code: `tickets.push(result.data)
res.status(201).json(result.data)`,
          language: 'js',
        },
      ],
      solution: {
        label: 'Validated POST /tickets route',
        language: 'js',
        source: `import express from 'express'
import { z } from 'zod'

const app = express()
app.use(express.json())
export const tickets = []

const schema = z.strictObject({
  title: z.string().trim().min(3).max(60),
  priority: z.number().int().min(1).max(3).default(2),
})

app.post('/tickets', (req, res) => {
  const result = schema.safeParse(req.body)
  if (!result.success) return res.status(422).json({ error: 'Invalid ticket' })
  tickets.push(result.data)
  res.status(201).json(result.data)
})

export default app`,
      },
      result:
        'POST { title: "  fix nav  " } returns 201 { title: "fix nav", priority: 2 }. Blank titles, 61-char titles, string priorities, floats, out-of-range numbers, and unknown fields like owner all return 422 { error: "Invalid ticket" } with zero writes.',
    },
    mistakes: [
      {
        title: 'Calling safeParse() but saving req.body',
        why: 'Ignoring result.success fails to stop bad input, and saving req.body drops trimmed strings and default values.',
        wrong: `schema.safeParse(req.body)
tickets.push(req.body)
res.status(201).json(req.body)`,
        right: `const result = schema.safeParse(req.body)
if (!result.success) return res.status(422).json({ error: 'Invalid ticket' })
tickets.push(result.data)
res.status(201).json(result.data)`,
        language: 'js',
        fix: 'Check result.success, return 422 on failure, and exclusively use result.data afterward.',
      },
      {
        title: 'Checking .min(3) before .trim()',
        why: 'Validating length before trimming lets "   " pass as 3 characters even though it is empty after normalization.',
        wrong: `title: z.string().min(3).trim().max(60)`,
        right: `title: z.string().trim().min(3).max(60)`,
        language: 'js',
        fix: 'Place .trim() before .min() and .max() so bounds apply to the normalized string.',
      },
    ],
    recap: [
      'Validate every untrusted input at the route boundary before touching storage or ID counters.',
      'Use z.strictObject() when unknown keys should be rejected with 422 instead of silently stripped.',
      'Place .trim() before .min()/.max(), use .int() for whole numbers, and .default() for omitted optional fields.',
      'safeParse() never mutates req.body—always check result.success and read normalized output from result.data.',
      'Keep business rules (like permissions or stock availability) in domain logic after shape validation succeeds.',
    ],
    tasks: [
      {
        title: 'Return structured field errors for forms',
        prompt:
          'When ticket validation fails, include a field-level issues array alongside error: "Invalid ticket" using result.error.issues so frontend forms know which field failed.',
        steps: [
          'Keep the same z.strictObject schema and safeParse(req.body).',
          'Inside if (!result.success), map result.error.issues to { field: i.path.join("."), message: i.message }.',
          'Return status 422 with { error: "Invalid ticket", issues }.',
          'Verify that unknown keys also appear with a clear error message.',
        ],
        expected:
          'Sending { title: "a", priority: 9 } returns 422 with error and two actionable issue entries pointing to "title" and "priority".',
        reference: {
          label: 'Structured 422 error payload',
          language: 'js',
          source: `app.post('/tickets', (req, res) => {
  const result = schema.safeParse(req.body)
  if (!result.success) {
    const issues = result.error.issues.map((issue) => ({
      field: issue.path.join('.') || 'body',
      message: issue.message,
    }))
    return res.status(422).json({ error: 'Invalid ticket', issues })
  }
  tickets.push(result.data)
  res.status(201).json(result.data)
})`,
          note: 'Falling back to "body" when issue.path is empty handles root-level issues such as unrecognized keys or non-object JSON payloads.',
        },
      },
    ],
    questions: [
      {
        question: 'A Zod schema trims title. Where is the trimmed string after safeParse(req.body) succeeds?',
        options: [
          'Written back directly into req.body.title',
          'In result.data.title',
          'In req.params.title',
          'In schema.title',
        ],
        correct: 1,
        explanation:
          'Zod parsing is pure: it never mutates req.body. Normalized values, defaults, and filtered keys live on result.data.',
      },
      {
        question: 'How does z.strictObject() differ from z.object() when a request includes an unexpected field like { owner: "alice" }?',
        options: [
          'strictObject() automatically saves owner as a string',
          'strictObject() fails validation instead of silently stripping the extra field',
          'strictObject() converts extra keys to null',
          'They behave identically',
        ],
        correct: 1,
        explanation:
          'z.object() strips unknown properties by default, whereas z.strictObject() rejects the payload so unexpected fields surface as 422 validation errors.',
      },
      {
        question: 'Why should .trim() come before .min(3) on a string schema?',
        options: [
          'Zod throws a syntax error if .min() appears first',
          'Otherwise whitespace-only input like "   " satisfies .min(3) before being trimmed to ""',
          '.trim() converts numbers to strings',
          '.min(3) disables .max(60) when placed first',
        ],
        correct: 1,
        explanation:
          'Checks run in chain order. Trimming first ensures a blank or short string padded with spaces is properly rejected.',
      },
    ],
    nextPreview:
      'In Day 60, you apply query validation and ordering discipline to solve a classic feed bug: replacing fragile offset pagination with stable cursor (keyset) pagination.',
    xray: 'http',
    xrayNote:
      'Send an invalid ticket in the HTTP tracer and inspect the 422 response before the handler reaches storage—no ticket is created when validation fails.',
  },
]

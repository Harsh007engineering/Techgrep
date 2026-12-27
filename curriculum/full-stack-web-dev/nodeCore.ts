import { lesson, check as c, scenario as s } from './author'

export const nodeCore = [
  lesson({
    day: 52,
    title: 'Scope Node event listeners',
    style: 'Incident',
    runner: 'node',
    xray: 'loop',
    preset: { scene: 0 },
    brief:
      'A worker reports progress on a shared EventEmitter. Reconnecting a dashboard doubles its notifications and mixes two customers’ jobs.',
    goal: 'Implement watch(bus, id, notify). Forward only the matching job’s numeric percent, synchronously. Return an idempotent unsubscribe that removes only its own listener. The example uses Node’s EventEmitter API in a worker.',
    experiment:
      'Run Timer vs promise. Locate the synchronous log calls, then compare their timing to the EventEmitter example in the console.',
    predict: [
      'When does a normal EventEmitter listener run after emit is called?',
      'During emit, before it returns',
      'As a separate timer task',
      0,
      'EventEmitter calls registered listeners synchronously in registration order. A listener can schedule async work, but registration alone does not defer it.',
    ],
    under: [
      'Node coordinates many I/O completions through an event loop. EventEmitter is an in-process dispatch mechanism with named events and listener lists. The browser model illustrates scheduling, while this lab uses the events module.',
      'Check listenerCount before connecting, after a disconnect and after a second disconnect. removeAllListeners breaks unrelated subscribers on the same bus.',
      'Make the code that registers a subscription own its disposal. In a server, release per-client listeners when the client disconnects.',
    ],
    hints: [
      'Use the job id as a filter and keep a reference to the exact listener you create.',
      'Register one named function with bus.on("progress", handler). Remove it with removeListener or off in the returned function.',
      'The handler closes over one id. The disposer only touches that handler, so another dashboard can keep listening to the shared event.',
    ],
    starter: `import {EventEmitter} from 'node:events'
export const bus = new EventEmitter()
export function watch(bus, id, notify) {
  bus.on('progress', event => notify(event.percent))
  return () => bus.removeAllListeners('progress')
}`,
    solution: [
      [
        "  bus.on('progress', event => notify(event.percent))\n  return () => bus.removeAllListeners('progress')",
        `  function progress(event) {
    if (event.id === id) notify(event.percent)
  }
  bus.on('progress', progress)
  return () => bus.removeListener('progress', progress)`,
      ],
    ],
    example: `const off=api.watch(api.bus,2,p=>console.log('Worker 2',p));api.bus.emit('progress',{id:1,percent:10});api.bus.emit('progress',{id:2,percent:60});off()`,
    checks: [
      s(
        'Only the selected job dispatches synchronously',
        `const a=[];const off=api.watch(api.bus,7,n=>a.push(n));api.bus.emit('progress',{id:8,percent:35});api.bus.emit('progress',{id:7,percent:0});off();return eq(a,[0])`,
      ),
      s(
        'Disconnecting one dashboard keeps another connected',
        `let count=0;const a=api.watch(api.bus,'a',()=>{}),b=api.watch(api.bus,'b',()=>count++);a();api.bus.emit('progress',{id:'b',percent:60});b();return eq(count,1)`,
      ),
      s(
        'Repeated cleanup removes exactly one owned listener',
        `const fn=()=>{};api.bus.on('progress',fn);const n=api.bus.listenerCount('progress');const off=api.watch(api.bus,1,fn);off();off();return eq(api.bus.listenerCount('progress'),n)`,
      ),
    ],
  }),
  lesson({
    day: 53,
    title: 'Stream an export with backpressure',
    style: 'Refactor',
    runner: 'node',
    xray: 'loop',
    preset: { scene: 1, clock: 'pressure' },
    brief:
      'An export service buffers every row and reports completion before the destination has finished. A slow sink makes both defects visible.',
    goal: 'Use the promise-based stream pipeline in exportRows(rows, sink). Emit one JSON line per row, preserve order, wait for the final write and propagate destination errors. Work with an async iterable without buffering it first.',
    experiment:
      'Write five chunks before consuming one. Turn on Wait for drain and empty the buffer. When can the producer safely write again?',
    predict: [
      'A writable returns false from write. What should a manual producer do?',
      'Keep writing until the source is empty',
      'Pause until drain signals capacity',
      1,
      'A false result is the writable’s backpressure signal. pipeline coordinates that pause, stream closure and failure propagation for you.',
    ],
    under: [
      'Readable.from can pull from an iterable. A pipeline links its input to a writable while respecting capacity and propagating errors. Newline-delimited JSON allows downstream consumers to process individual records.',
      'Try a writable with highWaterMark set to one and delayed callbacks. Observe finish and destroy. If the export resolves while the sink is still open, a promise was lost.',
      'Streaming bounds memory for large exports. Measure buffer growth and cancellation behavior under a deliberately slow downstream consumer.',
    ],
    hints: [
      'Turn the input into a lazy sequence of serialized lines. Let the stream machinery manage the sink.',
      'Define an async generator with for await…of, yield JSON.stringify(row) plus a newline, then await pipeline(Readable.from(lines()), sink).',
      'The generator yields one row at a time. The returned pipeline promise settles on completion of the whole chain, including the destination.',
    ],
    starter: `import {Readable, Writable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
export {Writable}

export async function exportRows(rows, sink) {
  const lines = []
  for await (const row of rows) lines.push(JSON.stringify(row))
  sink.on('error', () => {})
  sink.end(lines.join('\\n'))
}`,
    solution: [
      [
        `  const lines = []
  for await (const row of rows) lines.push(JSON.stringify(row))
  sink.on('error', () => {})
  sink.end(lines.join('\\n'))`,
        `  async function* lines() {
    for await (const row of rows) {
      yield JSON.stringify(row) + '\\n'
    }
  }
  await pipeline(Readable.from(lines()), sink)`,
      ],
    ],
    example: `const sink=new api.Writable({write(chunk,enc,done){console.log(chunk.toString());done()}});await api.exportRows([{id:1},{id:2}],sink)`,
    checks: [
      s(
        'A slow sink sees one terminated JSON line per row before completion',
        `const chunks=[];const sink=new api.Writable({highWaterMark:1,write(c,e,done){setTimeout(()=>{chunks.push(c.toString());done()},6)}});await api.exportRows([{id:1},{id:2}],sink);return sink.writableFinished&&eq(chunks,['{"id":1}\\n','{"id":2}\\n'])`,
      ),
      s(
        'An async source starts writing before exhausting its input',
        `let first=false;const sink=new api.Writable({write(c,e,done){first=true;done()}});let streamed=false;async function* rows(){yield 'one';await delay(20);streamed=first;yield 'two'}await api.exportRows(rows(),sink);return streamed`,
      ),
      s(
        'Destination errors reject the returned promise',
        `const sink=new api.Writable({write(c,e,done){done(Error('full'))}});try{await api.exportRows([1],sink);return false}catch(e){return eq(e.message,'full')}`,
      ),
    ],
  }),
  lesson({
    day: 54,
    title: 'Decode split UTF-8 records',
    style: 'Incident',
    runner: 'node',
    xray: 'loop',
    preset: { scene: 5, clock: 'bytes' },
    brief:
      'A log importer corrupts accented names and splits a record whenever a network chunk ends. Byte boundaries are independent of characters and lines.',
    goal: 'Implement records(chunks) for byte chunks. Decode UTF-8 incrementally, handle CRLF and LF, skip empty lines, and include a final unterminated record. Preserve whitespace inside records.',
    experiment:
      'Split the leaf in the middle of its bytes. Toggle decoder state, then move the split between characters. Compare the emitted text.',
    predict: [
      'A four-byte character is divided between two chunks. Can decoding each chunk separately restore it reliably?',
      'No, the decoder must keep the partial bytes',
      'Yes, join the decoded strings later',
      0,
      'An independent decode may replace an incomplete sequence with a replacement character. The original bytes are then lost. A streaming decoder carries them forward.',
    ],
    under: [
      'A Buffer is a sequence of bytes. A TextDecoder translates those bytes into JavaScript text. A separate framing rule finds record boundaries after decoding.',
      'Split a name or emoji at every possible byte. Also split between carriage return and newline. Flush the decoder at end of input and avoid trimming intentional spaces.',
      'Protocols define their own framing. A data event can contain half a record or many records, so design consumers to handle both.',
    ],
    hints: [
      'Maintain state for incomplete characters and incomplete lines separately.',
      'Decode each chunk with {stream:true}. Split the accumulated string on newline and save its last fragment. Remove a final carriage return from complete lines.',
      'One decoder carries incomplete UTF-8 sequences through the loop. A final decode flushes remaining bytes and an extra newline commits the final fragment.',
    ],
    starter: `import {Buffer} from 'node:buffer'
export function records(chunks) {
  return chunks.map(chunk => Buffer.from(chunk).toString('utf8'))
}`,
    solution: [
      [
        `  return chunks.map(chunk => Buffer.from(chunk).toString('utf8'))`,
        `  const decoder = new TextDecoder('utf-8')
  const lines = []
  let rest = ''
  function consume(text) {
    const parts = (rest + text).split('\\n')
    rest = parts.pop()
    for (const part of parts) {
      const line = part.endsWith('\\r') ? part.slice(0,-1) : part
      if (line.length) lines.push(line)
    }
  }
  for (const bytes of chunks) {
    consume(decoder.decode(bytes, {stream:true}))
  }
  consume(decoder.decode() + '\\n')
  return lines`,
      ],
    ],
    example: `const data=Buffer.from('Zoë\\n東京');return api.records([data.subarray(0,3),data.subarray(3)])`,
    checks: [
      s(
        'Every possible byte split preserves names and emoji',
        `const buf=Buffer.from('Zoë 🌊\\n東京');for(let i=1;i<buf.length;i++){eq(api.records([buf.slice(0,i),buf.slice(i)]),['Zoë 🌊','東京'])}return true`,
      ),
      c(
        'CRLF, empty lines and an unterminated tail work together',
        `eq(api.records([Buffer.from('a\\r'),Buffer.from('\\n\\nb\\nc')]),['a','b','c'])`,
      ),
      c(
        'Whitespace survives and empty streams produce no rows',
        `eq(api.records([Buffer.from('  title  \\n')]),['  title  '])&&eq(api.records([]),[])`,
      ),
    ],
  }),
]

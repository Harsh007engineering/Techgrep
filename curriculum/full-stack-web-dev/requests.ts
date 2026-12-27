import { lesson, scenario as s } from './author'
const fakeClock = `
 let time=0,id=0;const jobs=new Map()
 const clock={setTimeout(fn,ms){jobs.set(id,{fn,at:time+ms});return id++},clearTimeout(k){jobs.delete(k)}}
 function tick(ms){time+=ms;for(const [k,j] of jobs)if(j.at<=time){jobs.delete(k);j.fn()}}
`
export const requests = [
  lesson({
    day: 27,
    title: 'Handle HTTP failures explicitly',
    style: 'Incident',
    runner: 'js',
    xray: 'http',
    preset: { method: 'GET' },
    brief:
      'The reader displays a 404 error payload as if it were a valid article. A title containing a slash also breaks the route.',
    goal: 'Implement getArticle(slug, fetcher). Request /articles/ plus one encoded path segment, parse JSON only on success, and throw Error("HTTP " + status) for non-2xx responses. Preserve network errors.',
    experiment:
      'Send GET /notes, then change the path to /missing. Compare a completed 404 response with the stalled request when next() is missing.',
    predict: [
      'A server responds with HTTP 404. What does fetch normally do?',
      'It fulfills with a Response whose ok is false',
      'It rejects just like a network failure',
      0,
      'HTTP errors are still valid HTTP responses. Check status or ok explicitly before interpreting the response body.',
    ],
    under: [
      'Fetch separates network completion from reading the body. The first promise gives a Response. A second promise decodes the body stream, which normally can be consumed only once.',
      'Log the status and URL before calling json(). Use encodeURIComponent for a single slug so punctuation cannot change the path structure. The lab injects a local fetcher with real Response objects.',
      'Define how your client represents HTTP failures, missing data and transport errors. Consumers can then distinguish an absent article from an offline device.',
    ],
    hints: [
      'A completed request can still be a failed operation.',
      'Build the URL from a literal prefix and encodeURIComponent(slug). Inspect response.ok before the call to json.',
      'The non-2xx branch exits before attempting to parse an error body. With no broad catch, a rejected fetcher reaches the caller unchanged.',
    ],
    starter: `export async function getArticle(slug, fetcher) {
  const response = await fetcher('/articles/' + slug)
  return response.json()
}`,
    solution: [
      ["'/articles/' + slug", "'/articles/' + encodeURIComponent(slug)"],
      [
        '  return response.json()',
        `  if (!response.ok) throw new Error('HTTP ' + response.status)
  return response.json()`,
      ],
    ],
    example: `return await api.getArticle('one/two',async url=>{console.log(url);return Response.json({title:'Two routes'})})`,
    checks: [
      s(
        'Special characters stay inside one path segment',
        `let url;const item=await api.getArticle('a/b ?#',async p=>{url=p;return Response.json({n:4})});return eq(url,'/articles/a%2Fb%20%3F%23')&&eq(item,{n:4})`,
      ),
      s(
        'A non-JSON 404 keeps the HTTP status and unread body',
        `const response=new Response('Missing',{status:404});try{await api.getArticle('no',async()=>response);return false}catch(e){return eq(e.message,'HTTP 404')&&!response.bodyUsed}`,
      ),
      s(
        'Transport failure preserves the original error',
        `const failure=new TypeError('Offline');try{await api.getArticle('ok',async()=>{throw failure});return false}catch(e){return e===failure}`,
      ),
    ],
  }),
  lesson({
    day: 28,
    title: 'Cancel superseded searches',
    style: 'Build from spec',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 4, clock: 'requests' },
    brief:
      'A typeahead starts another request on every edit. Old activity wastes resources, and cancellation appears as a failure banner.',
    goal: 'Make lookup(load) return an async search function. Give every call a fresh AbortSignal, abort its predecessor, resolve a canceled call to null and rethrow unrelated failures. Do not cancel a completed call.',
    experiment:
      'Slow down the first request. Compare the final display with and without the latest-request guard, then step through Stale response.',
    predict: [
      'Can a previously aborted signal be reused for the next request?',
      'Yes, a new fetch resets it',
      'No, it remains aborted',
      1,
      'An AbortSignal makes a one-way transition. Each operation needs its own controller, and cleanup should clear only the matching active reference.',
    ],
    under: [
      'The caller owns the controller. The loader receives its signal and can stop work on abort. Canceling is cooperative, so consumers should also guard against outdated results.',
      'Track the local controller in each call. If the first finally clears the shared active slot after a newer call starts, the third search cannot cancel the second.',
      'Cancellation saves work. Request identity protects correctness when a cache or a third-party library ignores the signal. These are complementary controls.',
    ],
    hints: [
      'Keep the current controller in a closure and capture a separate reference for each call.',
      'Call active?.abort(), construct a replacement, and pass its signal to load. In finally clear active only if it still belongs to this call.',
      'The identity check prevents an old completion from unregistering a newer operation. Only a genuinely aborted operation is translated to null.',
    ],
    starter: `export function lookup(load) {
  const controller = new AbortController()
  return async query => {
    return load(query, controller.signal)
  }
}`,
    solution: `export function lookup(load) {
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
    example: `const search=api.lookup(async(q,s)=>{await delay(30);s.throwIfAborted();return q});return await Promise.all([search('a'),search('ab')])`,
    checks: [
      s(
        'Starting a new query aborts the first signal',
        `const signals=[];const search=api.lookup(async(q,s)=>{signals.push(s);await delay(8);s.throwIfAborted();return q});const values=await Promise.all([search('n'),search('new')]);return signals[0].aborted&&!signals[1].aborted&&eq(values,[null,'new'])`,
      ),
      s(
        'A completed query is left intact',
        `const list=[];const f=api.lookup(async(q,s)=>{list.push(s);return q});await f('a');await f('b');return list[0]!==list[1]&&!list[0].aborted`,
      ),
      s(
        'A late completion cannot erase the active controller',
        `const list=[];const f=api.lookup(async(q,s)=>{list.push(s);await delay(q==='b'?25:2);return q});const a=f('a'),b=f('b');await a;const final=await Promise.all([b,f('c')]);return list[1].aborted&&eq(final,[null,'c'])`,
      ),
      s(
        'An unrelated failure is still visible',
        `const e=Error('bad service');try{await api.lookup(async()=>{throw e})('term');return false}catch(err){return err===e}`,
      ),
    ],
  }),
  lesson({
    day: 29,
    title: 'Debounce an autosave draft',
    style: 'Refactor',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 4, clock: 'debounce' },
    brief:
      'A document editor queues a write after every keystroke. Most writes are obsolete before they reach the server.',
    goal: 'Build a trailing debounce(fn, wait, clock). Only the latest call fires after a full quiet interval. Forward its arguments and receiver, expose cancel(), and allow new calls after cancellation.',
    experiment:
      'Drag the wait interval across a gap in the input burst. Which timer survives? Compare trailing debounce with leading throttle.',
    predict: [
      'With a 300ms debounce, edits arrive at 0ms and 200ms. When is the earliest save?',
      '500ms',
      '300ms',
      0,
      'The second edit resets the waiting period. A trailing debounce spends the whole delay waiting for silence after the most recent call.',
    ],
    under: [
      'A timer id is a handle for pending work. The returned function closes over the last id and replaces it on every invocation. Each debounce instance needs an independent slot.',
      'Use the injected clock’s setTimeout and clearTimeout. A fake clock may return zero as an id. Avoid a truthiness check that skips the first cancellation.',
      'Debounce text search and autosave when only the latest value matters. For prolonged input consider a maximum wait and a deliberate flush before navigation.',
    ],
    hints: [
      'What must be canceled before scheduling the next save?',
      'Return a normal function to capture its caller. Clear the previous handle and use a timer arrow with fn.apply(this, args). Attach cancel directly to that function.',
      'The timer retains the most recent receiver and arguments. Each new call clears the old handle, and cancel performs the same cleanup without creating a replacement.',
    ],
    starter: `export function debounce(fn, wait, clock = globalThis) {
  function save(value) {
    clock.setTimeout(() => fn(value), wait)
  }
  save.cancel = () => {}
  return save
}`,
    solution: `export function debounce(fn, wait, clock = globalThis) {
  let timer
  function save(...args) {
    clock.clearTimeout(timer)
    timer = clock.setTimeout(() => fn.apply(this, args), wait)
  }
  save.cancel = () => clock.clearTimeout(timer)
  return save
}`,
    example: `const save=api.debounce(console.log,50);save('a');save('ab');save('abc');await delay(80)`,
    checks: [
      s(
        'Only the latest call survives and waits the specified delay',
        fakeClock +
          `const calls=[];const d=api.debounce(x=>calls.push(x),300,clock);d('a');tick(200);d('ab');tick(299);if(calls.length)return false;tick(1);return eq(calls,['ab'])`,
      ),
      s(
        'Cancel clears a pending id of zero and permits reuse',
        fakeClock +
          `const a=[];const d=api.debounce(v=>a.push(v),20,clock);d(1);d.cancel();tick(20);d(2);tick(20);return eq(a,[2])`,
      ),
      s(
        'A method receives its original receiver and all arguments',
        fakeClock +
          `let result;const d=api.debounce(function(a,b){result=[this?.name,a,b]},5,clock);d.call({name:'Ada'},4,7);tick(5);return eq(result,['Ada',4,7])`,
      ),
    ],
  }),
  lesson({
    day: 30,
    title: 'Throttle map position updates',
    style: 'Incident',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 1, clock: 'throttle' },
    brief:
      'A location overlay redraws on every pointer event. Product wants immediate feedback during a long drag, even if movement never stops.',
    goal: 'Implement leading-only throttle(draw, interval, now). Draw the first position immediately, ignore early events without moving the deadline, accept the exact boundary and keep separate maps independent.',
    experiment:
      'Change the throttle interval from 16 to 32 ms. Compare which events cause a redraw. Switch to trailing debounce and find the first output.',
    predict: [
      'A drag lasts ten seconds with no pause. Which strategy can update throughout it?',
      'Trailing-only debounce',
      'Leading throttle',
      1,
      'A throttle admits the first event in each allowed interval. A trailing debounce can keep postponing the callback throughout a continuous drag.',
    ],
    under: [
      'A leading throttle remembers the last accepted timestamp. Rejected inputs are invisible to its state machine. A monotonic time source avoids jumps when the system clock changes.',
      'Test the first event at time zero, then one millisecond before and exactly at the deadline. Updating the timestamp on every event accidentally turns the rule into a silence detector.',
      'Choose the policy that fits the signal. For animation work, requestAnimationFrame can align drawing with browser paint opportunities.',
    ],
    hints: [
      'What initial timestamp lets the very first event through even at zero?',
      'Start last at negative infinity and update it only after the interval check passes. Read the injected clock once per call.',
      'The >= comparison admits the boundary. Recording the time before calling draw also blocks a synchronous reentrant event.',
    ],
    starter: `export function throttle(draw, interval, now = () => performance.now()) {
  let last = 0
  return point => {
    const time = now()
    if (time - last > interval) draw(point)
    last = time
  }
}`,
    solution: [
      ['let last = 0', 'let last = -Infinity'],
      [
        '    if (time - last > interval) draw(point)\n    last = time',
        '    if (time - last < interval) return\n    last = time\n    draw(point)',
      ],
    ],
    example: `let t = 0
const pointerTimes = [0, 4, 8, 16, 27, 32]
const drawTimes = []
const draw = api.throttle(time => drawTimes.push(time), 16, () => t)
for (t of pointerTimes) draw(t)
return { pointerTimes, drawTimes }`,
    checks: [
      s(
        'Draw at zero and at the exact boundary',
        `let t=0;const a=[];const f=api.throttle(x=>a.push(x),10,()=>t);for(t of [0,9,10])f(t);return eq(a,[0,10])`,
      ),
      s(
        'Rejected events do not shift a continuous window',
        `let t=100;const a=[];const f=api.throttle(n=>a.push(n),8,()=>t);for(;t<=120;t+=2)f(t);return eq(a,[100,108,116])`,
      ),
      s(
        'Independent maps accept their first pointer events',
        `const a=[];for(const id of ['a','b'])api.throttle(v=>a.push(v),500,()=>1)(id);return eq(a,['a','b'])`,
      ),
    ],
  }),
  lesson({
    day: 31,
    title: 'Recover damaged browser preferences',
    style: 'Attack & patch',
    runner: 'js',
    xray: 'dom',
    preset: { delegate: true, inspect: 'storage' },
    brief:
      'After an upgrade, an older layout preference crashes the app. A valid JSON string may still have the wrong shape.',
    goal: 'Implement save and load for key map:v2. Persist only {zoom}, an integer from 1 through 18. Ignore invalid writes and return {zoom: 8} on missing, corrupt, out-of-range or inaccessible storage. Keep other keys intact.',
    experiment:
      'Select a saved value and reload the map. Try valid JSON with a bad zoom and compare it with malformed JSON.',
    predict: [
      'Does JSON.parse guarantee the fields your application expects?',
      'No, it only parses the JSON grammar',
      'Yes, invalid shapes throw automatically',
      0,
      'null, a string and an object with the wrong fields can all be valid JSON. Shape and range checks belong after parsing.',
    ],
    under: [
      'Web Storage maps strings to strings. JSON preserves simple values but cannot enforce a schema. The sandbox gives each run a disposable Storage-compatible map so experiments never touch Techgrep progress.',
      'Try the missing key, broken JSON, null, a string zoom and a storage object that throws. Reading or writing may fail when storage access is restricted.',
      'Use versioned keys and validate data crossing a persistence boundary. Keep sensitive credentials out of JavaScript-readable preference stores.',
    ],
    hints: [
      'Treat stored data as external input, even if your own app normally writes it.',
      'Wrap getItem and JSON.parse together. Check Number.isInteger plus bounds before copying zoom into a fresh object. Use the same guard before setItem.',
      'The storage adapter is injected for testing. Reconstructing the object excludes extra fields, and a failed write leaves the previous valid value intact.',
    ],
    starter: `const key = 'map:v2'
export function save(prefs, store = localStorage) {
  store.setItem(key, JSON.stringify(prefs))
}
export function load(store = localStorage) {
  return JSON.parse(store.getItem(key))
}`,
    solution: `const key = 'map:v2'
function valid(n) {
  return Number.isInteger(n) && n >= 1 && n <= 18
}
export function save(prefs, store = localStorage) {
  try {
    if (valid(prefs?.zoom)) {
      store.setItem(key, JSON.stringify({zoom: prefs.zoom}))
    }
  } catch {
    return false
  }
}
export function load(store = localStorage) {
  try {
    const data = JSON.parse(store.getItem(key))
    if (valid(data?.zoom)) return {zoom: data.zoom}
  } catch {
    // Missing permission and broken JSON recover in the same way.
  }
  return {zoom: 8}
}`,
    example: `api.save({zoom:12,notes:'not a preference'});console.log('Stored',localStorage.getItem('map:v2'));return api.load()`,
    checks: [
      s(
        'A valid setting round-trips without unrelated data',
        `localStorage.setItem('other','keep');api.save({zoom:18,extra:'x'});return eq(JSON.parse(localStorage.getItem('map:v2')),{zoom:18})&&eq(api.load(),{zoom:18})&&eq(localStorage.getItem('other'),'keep')`,
      ),
      s(
        'Invalid writes never replace a good setting',
        `api.save({zoom:1});for(const zoom of [19,0,3.2,'8'])api.save({zoom});return eq(api.load(),{zoom:1})`,
      ),
      s(
        'Malformed JSON and wrong shapes fall back safely',
        `for(const raw of ['{','null','[]','{"zoom":-1}','{"zoom":"12"}']){localStorage.setItem('map:v2',raw);eq(api.load(),{zoom:8})}localStorage.clear();return eq(api.load(),{zoom:8})`,
      ),
      s(
        'Unavailable storage does not crash the page',
        `const locked={getItem(){throw Error('denied')},setItem(){throw Error('denied')}};api.save({zoom:9},locked);return eq(api.load(locked),{zoom:8})`,
      ),
    ],
  }),
]

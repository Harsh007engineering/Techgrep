import { lesson, scenario as s } from './author'
const searchHarness = `
const f=document.createElement('form')
f.innerHTML='<input name="q"><output></output>'
const input=f.elements.q,out=f.querySelector('output')
const enter=value=>{input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
const submit=()=>f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))
`
export const searchBoss = [
  lesson({
    day: 32,
    title: 'Stabilize live search',
    style: 'Boss lab',
    runner: 'dom',
    xray: 'loop',
    preset: { scene: 4, clock: 'requests' },
    brief:
      'Slow responses overwrite newer results, rapid submits duplicate saves, and reopening search adds listeners. Type “a” followed quickly by “ab” to reproduce the race.',
    goal: 'Repair mount(form, search, save). Only the newest query may update output. Allow one save at a time, recover after failure and show “Save failed”. The returned cleanup must remove both listeners and silence late results.',
    experiment:
      'Make the older response finish last. Turn on the latest-request guard. Compare the network order with the values allowed to reach the page.',
    predict: [
      'An old load ignores abort and resolves last. What still protects the UI?',
      'A longer debounce interval',
      'Check the request generation before rendering',
      1,
      'Debouncing changes when a request starts. A monotonically increasing generation tells each completion whether it still owns the output.',
    ],
    under: [
      'A generation is an increasing number captured by a request. Only the live generation may commit a result. A separate busy flag serializes saves, which have different semantics from reading.',
      'Start two loads, resolve the second first, then release the first. Double-submit while saving, reject the save and retry. After cleanup, dispatch another input and verify no callback runs.',
      'Interfaces need an ownership rule for every asynchronous effect. Also make important writes idempotent at the server because one browser lock cannot prevent every duplicate.',
    ],
    hints: [
      'Model reads, writes and lifetime separately. A single loading boolean cannot describe all three.',
      'Capture ++version before awaiting search. Guard save synchronously, release in finally, and remove the same named handlers that you added.',
      'Cleanup invalidates the last generation and aborts the listener signal. A late result no longer owns the output. The save lock releases after success or failure.',
    ],
    fixture: `<form><label>Search <input name="q" autocomplete="off"></label>
<button>Save</button><p><output aria-live="polite">Ready</output></p></form>`,
    starter: `export function mount(form, search, save) {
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
}

mount(document.querySelector('form'), async text => {
  await delay(text.length === 1 ? 950 : 120)
  return 'Results for ' + text
}, async text => {
  console.log('Saving', text)
  await delay(600)
  console.log('Saved')
})`,
    solution: [
      [
        `  input.addEventListener('input', async () => {
    output.textContent = await search(input.value)
  })
  form.addEventListener('submit', async event => {
    event.preventDefault()
    await save(input.value).catch(() => {})
  })
  return () => {}`,
        `  const lifetime = new AbortController()
  const {signal} = lifetime
  let version = 0
  let saving = false
  input.addEventListener('input', async () => {
    const own = ++version
    try {
      const result = await search(input.value)
      if (own === version) output.textContent = result
    } catch {
      if (own === version) output.textContent = 'Search failed'
    }
  }, {signal})
  form.addEventListener('submit', async event => {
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
  }, {signal})
  return () => {
    version++
    lifetime.abort()
  }`,
      ],
    ],
    checks: [
      s(
        'The newest result survives out-of-order completion',
        searchHarness +
          `const release={};api.mount(f,q=>new Promise(r=>release[q]=r),async()=>{});enter('one');enter('two');release.two('second');await delay(5);release.one('first');await delay(5);return eq(out.textContent,'second')`,
      ),
      s(
        'A double submit creates one write and later permits another',
        searchHarness +
          `let count=0,finish;const hold=new Promise(r=>finish=r);api.mount(f,async()=>'',async()=>{count++;await hold});submit();submit();const first=count;finish();await delay(5);submit();return eq(first,1)&&eq(count,2)`,
      ),
      s(
        'A failed save displays feedback and unlocks retry',
        searchHarness +
          `let calls=0;api.mount(f,async()=>'',async()=>{if(!calls++)throw Error('down')});submit();await delay(5);const note=out.textContent;submit();await delay(5);return eq(note,'Save failed')&&eq(calls,2)`,
      ),
      s(
        'Cleanup silences late writes and removes both listeners',
        searchHarness +
          `let calls=0,release;const pending=new Promise(r=>release=r);const dispose=api.mount(f,()=>{calls++;return pending},async()=>{calls++});enter('pending');dispose();submit();enter('later');release('stale');await delay(8);return eq(calls,1)&&eq(out.textContent,'')`,
      ),
    ],
    offRails:
      'Add keyboard navigation for suggestions, a tiny result cache with expiration and an offline mode. Write a regression that switches between cached and uncached results during a fast edit.',
  }),
]

import { lesson, check as c, scenario as s } from './author'

export const browser = [
  lesson({
    day: 21,
    title: 'Render comments as text',
    style: 'Attack & patch',
    runner: 'dom',
    xray: 'dom',
    preset: { inspect: 'text' },
    brief:
      'A reader typed a tag example in the comments, and the browser formatted it instead of displaying the original message. Treat every comment as plain text.',
    goal: 'Implement paint(list, messages). Create one li per message without parsing HTML, replace old rows in a single update and keep the list element itself. Try adding a comment in the preview.',
    experiment:
      'Toggle text and markup. Click the sample and compare the target. An extra element changes where an event can start.',
    predict: [
      'Assigning "<b>Hi</b>" to textContent creates what?',
      'A text node containing the angle brackets',
      'A bold element',
      0,
      'textContent stores the characters directly. An HTML parsing sink would interpret the tags and change the tree.',
    ],
    under: [
      'A DOM node and an HTML string are different kinds of input. createElement chooses the structure, while textContent supplies data. replaceChildren can swap a batch of nodes at once.',
      'Inspect childElementCount on each row. If the text contains an unexpected element, find where the code asked the HTML parser to interpret a message.',
      'Use text sinks for plain content. If rich text is a product requirement, define allowed markup and use a maintained sanitizer at the appropriate boundary.',
    ],
    hints: [
      'Choose the structure yourself. Let the visitor control only the text.',
      'Map messages to new li elements. Set textContent on each, then spread those elements into list.replaceChildren.',
      'Creating detached nodes avoids incremental live insertions. Replacing children keeps the original parent and its listeners intact.',
    ],
    fixture: `<h2>Field notes</h2><ul></ul><input aria-label="Comment" value="A &amp; B"><button>Add</button>`,
    starter: `export function paint(list, messages) {
  for (const message of messages) {
    list.insertAdjacentHTML('beforeend', '<li>' + message + '</li>')
  }
}

const notes = ['Learn <b>bold</b> tags']
const list = document.querySelector('ul')
paint(list, notes)
document.querySelector('button').onclick = () => {
  notes.push(document.querySelector('input').value)
  paint(list, notes)
}`,
    solution: [
      [
        `  for (const message of messages) {
    list.insertAdjacentHTML('beforeend', '<li>' + message + '</li>')
  }`,
        `  const rows = messages.map(message => {
    const row = document.createElement('li')
    row.textContent = message
    return row
  })
  list.replaceChildren(...rows)`,
      ],
    ],
    checks: [
      c(
        'Tag examples remain visible, inert characters',
        `!$('ul b')&&eq(text('li'),'Learn <b>bold</b> tags')`,
      ),
      s(
        'Repeated painting replaces old rows in one batch',
        `const el=$('ul');const records=new MutationObserver(()=>{});records.observe(el,{childList:true});api.paint(el,['A','B','C']);return el===$('ul')&&eq(records.takeRecords().length,1)&&eq(all('li').map(x=>x.textContent),['A','B','C'])`,
      ),
      s(
        'Empty input clears the list without replacing it',
        `const ul=$('ul');api.paint(ul,[]);return ul===$('ul')&&ul.children.length===0`,
      ),
    ],
  }),
  lesson({
    day: 22,
    title: 'Delegate actions on a changing list',
    style: 'Incident',
    runner: 'dom',
    xray: 'dom',
    preset: { delegate: true },
    brief:
      'New rows arrive after initial page load. Remove works only on the first button, and clicking its icon sometimes does nothing.',
    goal: 'Make connect(list) handle nested clicks on any current or future button[data-remove]. Remove only the containing li. Ignore other clicks and return a function that detaches the listener.',
    experiment:
      'Delegate to main, then click the button. Switch on Stop at target to see why the listener higher up stops receiving clicks.',
    predict: [
      'A span inside a button is clicked. Which node is event.target at the list handler?',
      'The list itself',
      'The inner span',
      1,
      'The target remains the original node. currentTarget is the element whose listener is running. closest finds a matching ancestor of the target.',
    ],
    under: [
      'A bubbling event visits ancestors on the way out. One stable ancestor can recognize a whole family of child controls, including children added after registration.',
      'Inspect both target and currentTarget. Use closest with an explicit selector, check the boundary, and retain the handler reference so removeEventListener can find it.',
      'Delegation reduces setup work for dynamic lists. Give each action a clear selector so unrelated controls never trigger a destructive change.',
    ],
    hints: [
      'Listen to the element that exists before and after the list changes.',
      'Call event.target.closest("button[data-remove]") inside a list click handler, then find its nearest li. Save that handler for cleanup.',
      'The returned function uses the identical listener and event type. Matching the nearest remove control keeps an icon click and a text click equivalent.',
    ],
    fixture: `<ul><li>Sprint <button data-remove>Remove <span>×</span></button></li></ul><button id="add">Add item</button>`,
    starter: `export function connect(list) {
  for (const button of list.querySelectorAll('button')) {
    button.onclick = e => e.target.parentElement.remove()
  }
  return () => {}
}

const list = document.querySelector('ul')
connect(list)
document.querySelector('#add').onclick = () => {
  const row = document.createElement('li')
  row.innerHTML = 'Review <button data-remove>Remove <span>×</span></button>'
  list.append(row)
}`,
    solution: [
      [
        `  for (const button of list.querySelectorAll('button')) {
    button.onclick = e => e.target.parentElement.remove()
  }
  return () => {}`,
        `  function handle(event) {
    const button = event.target.closest('button[data-remove]')
    if (button && list.contains(button)) button.closest('li')?.remove()
  }
  list.addEventListener('click', handle)
  return () => list.removeEventListener('click', handle)`,
      ],
    ],
    checks: [
      s(
        'A click on the nested icon removes the entire row',
        `await click('li span');return eq(all('li').length,0)`,
      ),
      s(
        'A row added after registration can be removed',
        `$('ul').replaceChildren();await click('#add');await click('li button');return eq(all('li').length,0)`,
      ),
      s(
        'Other buttons and disposed lists stay untouched',
        `const el=document.createElement('ul');el.innerHTML='<li><button>Other</button><button data-remove>remove</button></li>';const off=api.connect(el);el.querySelector('button').click();if(!el.firstChild)return false;off();el.querySelector('[data-remove]').click();return !!el.firstChild`,
      ),
    ],
  }),
  lesson({
    day: 23,
    title: 'Validate a booking at submit time',
    style: 'Build from spec',
    runner: 'dom',
    xray: 'dom',
    preset: { stop: true, inspect: 'default' },
    brief:
      'Keyboard users can bypass a validation handler attached only to a button click. A meeting room accepts groups of one to eight people.',
    goal: 'Handle submit on the form, prevent navigation and accept only whole numbers 1–8. Set aria-invalid and show “Choose 1 to 8” on failure. On success display “Reserved N” and clear the invalid state.',
    experiment:
      'Click the sample checkbox with Stop at target enabled. Now prevent the default action. Which switch changes the checkbox?',
    predict: [
      'Does preventDefault() stop the event reaching its parent?',
      'No, it cancels the default action',
      'Yes, it stops all listeners',
      0,
      'Navigation is a default behavior. Propagation is a separate mechanism, controlled with stopPropagation. A form listener covers both clicks and Enter.',
    ],
    under: [
      'The submit event belongs to the form. Form fields deliver strings, so convert and validate deliberately. An output with a live region can announce feedback without moving focus.',
      'Try blank input, decimals, both boundaries and a correction after failure. parseInt alone silently truncates fractions. Check Number.isInteger after conversion.',
      'A good validation rule explains the correction and lets a user recover. Mirror important invariants on the server before booking scarce inventory.',
    ],
    hints: [
      'Use a single event that represents the intent to submit.',
      'Use form.onsubmit and Number(input.value). Check Number.isInteger and both bounds before updating output.textContent.',
      'aria-invalid mirrors validity on every submission, including the first successful correction. One listener also covers keyboard submission.',
    ],
    fixture: `<form novalidate><label>Seats <input name="seats" inputmode="numeric" value="2"></label><button>Reserve</button><p><output aria-live="polite"></output></p></form>`,
    starter: `const form = document.querySelector('form')
const field = form.elements.seats
const result = form.querySelector('output')

form.querySelector('button').onclick = () => {
  result.textContent = 'Reserved ' + parseInt(field.value)
}`,
    solution: [
      [
        `form.querySelector('button').onclick = () => {
  result.textContent = 'Reserved ' + parseInt(field.value)
}`,
        `form.onsubmit = event => {
  event.preventDefault()
  const n = Number(field.value)
  const valid = Number.isInteger(n) && n >= 1 && n <= 8
  field.setAttribute('aria-invalid', String(!valid))
  result.textContent = valid ? 'Reserved ' + n : 'Choose 1 to 8'
}`,
      ],
    ],
    checks: [
      s(
        'Form submission is handled even without a button click',
        `let cancelled=false;$('form').addEventListener('submit',e=>cancelled=e.defaultPrevented);$('form').requestSubmit();return cancelled&&text('output')==='Reserved 2'`,
      ),
      s(
        'Empty, fractional and out-of-range input cannot reserve',
        `for(const n of ['','0','1.2','9','4seats']){$('input').value=n;$('form').requestSubmit();if(text('output')!=='Choose 1 to 8'||$('input').getAttribute('aria-invalid')!=='true')return false}return true`,
      ),
      s(
        'Both endpoints are accepted and errors clear',
        `for(const n of [1,8]){$('input').value=n;$('form').requestSubmit();if(text('output')!=='Reserved '+n||$('input').getAttribute('aria-invalid')==='true')return false}return true`,
      ),
    ],
  }),
  lesson({
    day: 24,
    title: 'Preserve a promise chain',
    style: 'Incident',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 5 },
    brief:
      'A save banner says “done” before the upload finishes. A failed upload also looks successful to the caller.',
    goal: 'Return a promise from publish(read, upload). Pass the trimmed draft to upload only after read resolves, await its receipt, return receipt.id and propagate either failure unchanged.',
    experiment:
      'In Microtask drain, advance until one schedules three. Find out why two still runs before three.',
    predict: [
      'A then callback starts a promise but returns nothing. What does the next then receive?',
      'The nested promise’s result',
      'undefined',
      1,
      'A chain adopts a promise only when a handler returns it. Starting detached work leaves the next link fulfilled with the handler’s own return value.',
    ],
    under: [
      'Every then creates a new promise. Returning a plain value fulfills it, returning a promise makes it follow that outcome, and throwing rejects it.',
      'Use a manually controlled promise to hold the upload open. If the UI says done before release, inspect the return path. A catch that returns a value converts rejection into success.',
      'A service method should settle only when its promised effect is known. Let the UI decide how to display errors instead of turning every failure into a fake receipt.',
    ],
    hints: [
      'What must the first handler return for the second to wait?',
      'Return upload(draft.trim()) from the first then. Map the resulting receipt to its id and remove the catch that swallows failures.',
      'The chain now adopts the upload promise and only extracts an id from its successful result. Rejections bypass the mapping callback.',
    ],
    starter: `export function publish(read, upload) {
  return read()
    .then(draft => {
      upload(draft)
    })
    .then(() => 'done')
    .catch(() => 'done')
}`,
    solution: `export function publish(read, upload) {
  return read()
    .then(draft => upload(draft.trim()))
    .then(receipt => receipt.id)
}`,
    example: `return await api.publish(async()=>'  guide  ',async name=>{console.log('Uploading',name);await delay(80);return {id:'file-42'}})`,
    checks: [
      s(
        'Trimmed content and actual receipt reach the caller',
        `let seen;const id=await api.publish(async()=>'  notes ',async x=>{seen=x;return {id:'a13'}});return eq(seen,'notes')&&eq(id,'a13')`,
      ),
      s(
        'An unfinished upload keeps the outer promise pending',
        `let release,done=false;const p=new Promise(r=>release=r);const result=api.publish(async()=>'draft',()=>p).then(()=>done=true);await delay(6);const early=done;release({id:2});await result;return !early&&done`,
      ),
      s(
        'Both failures propagate with their original identity',
        `const e=Error('offline');for(const when of ['read','upload']){const failure=Promise.reject(e);failure.catch(()=>{});try{await api.publish(()=>when==='read'?failure:Promise.resolve('ok'),()=>failure);return false}catch(err){if(err!==e)return false}}return true`,
      ),
    ],
  }),
  lesson({
    day: 25,
    title: 'Load independent panels concurrently',
    style: 'Refactor',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 2 },
    brief:
      'Loading weather, local time and news serially makes a travel page slow. A missing news feed should leave the other panels usable.',
    goal: 'Call each loader once immediately. Return its value in input order or null for a rejected loader. Accept an empty list and wait for every panel before returning.',
    experiment:
      'Run Await a value. Find where the caller continues before the suspended function resumes, then think through a loop with an await in its body.',
    predict: [
      'What does await inside a for…of loop do to independent network requests?',
      'It starts the next request only after the previous await settles',
      'It automatically runs all iterations in parallel',
      0,
      'A loop cannot advance while its current iteration is suspended. Create the promises first and join their results later.',
    ],
    under: [
      'Calling an async function starts its synchronous portion immediately. Promise.allSettled waits for every outcome and returns status records in the order the inputs were supplied.',
      'Use deferred loaders and check how many start before releasing any. Avoid timing thresholds tied to a particular laptop or network.',
      'Parallel work helps independent resources. For thousands of requests use bounded concurrency and explicit backpressure to protect the service.',
    ],
    hints: [
      'Separate the decision to start work from the decision to wait for it.',
      'Map the loader functions to promises first. Promise.allSettled lets one rejection coexist with successful neighbors.',
      'Mapping creates all requests in the same turn. The join preserves positions, so rendering does not depend on arrival order.',
    ],
    starter: `export async function panels(loaders) {
  const result = []
  for (const load of loaders) {
    result.push(await load())
  }
  return result
}`,
    solution: `export async function panels(loaders) {
  const pending = loaders.map(load => load())
  const rows = await Promise.allSettled(pending)
  return rows.map(row =>
    row.status === 'fulfilled' ? row.value : null
  )
}`,
    example: `return await api.panels([async()=>{await delay(30);return '18°C'},async()=> '12:00',async()=> 'Sunny'])`,
    checks: [
      s(
        'All three begin before any loader is released',
        `let count=0,release;const gate=new Promise(r=>release=r);const fn=()=>{count++;return gate};const result=api.panels([fn,fn,fn]);await Promise.resolve();const early=count;release('ok');await result;return eq(early,3)&&count===3`,
      ),
      s(
        'A rejected panel occupies its original slot',
        `return eq(await api.panels([async()=>{await delay(12);return 0},async()=>{throw Error('out')},async()=>false]),[0,null,false])`,
      ),
      c('No requests means no output slots', `eq(await api.panels([]),[])`),
    ],
  }),
  lesson({
    day: 26,
    title: 'Batch a burst into one microtask',
    style: 'Refactor',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 1 },
    brief:
      'Every synchronous cart update triggers its own expensive redraw. Bundle a burst into one callback before the next timer.',
    goal: 'Return enqueue(value) from batch(draw). Collect values in order and schedule exactly one microtask per burst. Detach the pending array before calling draw so a reentrant update starts a new batch.',
    experiment:
      'In Nested jobs step past timer A. Watch the microtask run before timer B, even though B was already registered.',
    predict: [
      'What runs first after the current stack empties?',
      'A zero-delay timer registered first',
      'A queued microtask',
      1,
      'Microtasks drain at the checkpoint before the browser takes another task. New microtasks added during that checkpoint run before the next task too.',
    ],
    under: [
      'Batching requires shared pending state plus a scheduling rule. The first enqueue schedules a flush. Later calls in the same turn only append data.',
      'Log both the number of draw calls and the reference passed to each. Clearing an array by setting length to zero can also erase a snapshot retained by the consumer.',
      'Microtasks suit small consistency work. A self-scheduling chain can block input and rendering, so move heavy work to another task or worker.',
    ],
    hints: [
      'Can the queue length itself tell you whether a flush was already requested?',
      'Schedule queueMicrotask only when pending.length becomes one. Swap in a new empty array before invoking user code.',
      'A captured snapshot remains stable after the flush. Reentrant enqueue sees an empty pending array and schedules the next microtask independently.',
    ],
    starter: `export function batch(draw) {
  const pending = []
  return value => {
    pending.push(value)
    setTimeout(() => draw(pending), 0)
  }
}`,
    solution: `export function batch(draw) {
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
}`,
    example: `const put=api.batch(values=>console.log('Draw',values));put('one');put('two');await delay(10);put('three')`,
    checks: [
      s(
        'A burst becomes one asynchronous draw',
        `const seen=[];const f=api.batch(v=>seen.push(v));f(1);f(2);if(seen.length)return false;await Promise.resolve();return eq(seen,[[1,2]])`,
      ),
      s(
        'A later turn cannot mutate an earlier snapshot',
        `const seen=[];const f=api.batch(v=>seen.push(v));f('a');await delay(10);f('b');await delay(10);return eq(seen,[['a'],['b']])`,
      ),
      s(
        'An enqueue during draw creates a separate batch',
        `const seen=[];const f=api.batch(row=>{seen.push(row);if(seen.length===1)f(4)});f(3);await Promise.resolve();await Promise.resolve();return eq(seen,[[3],[4]])`,
      ),
    ],
  }),
]

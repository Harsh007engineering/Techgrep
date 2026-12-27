import { lesson, check as c, scenario as s } from './author'

export const javascript = [
  lesson({
    day: 16,
    title: 'Isolate a checkout calculation',
    style: 'Incident',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 3 },
    brief:
      'Two customers see totals from the same shopping session. A running subtotal survives between calls, and the discount helper reads the wrong scope.',
    goal: 'Implement quote(prices, discount = 0). Compute a fresh subtotal per call, subtract a flat discount without going below zero and return the integer cents. Keep the input array unchanged.',
    experiment:
      'Step through Shared closure. Locate the moment a callback reads page and compare it with the earlier assignment.',
    predict: [
      'If a function writes a module-level let subtotal, when is it reset?',
      'Each time the function returns',
      'Only when some code reassigns it or the module reloads',
      1,
      'A call receives a new local environment. A variable declared outside the function belongs to its enclosing environment and survives the call.',
    ],
    under: [
      'Each call pushes a frame with parameters and local bindings. An identifier is looked up in the scope where the function was defined, then outward. A block-scoped let cannot be read before initialization.',
      'Log the subtotal before entering the loop, then call quote twice. If the second start is nonzero, move the accumulator inside the call. A missing discount should use the default parameter.',
      'A pure pricing calculation is easy to retry and test. Use integer minor units for this lab to avoid accumulating decimal display errors.',
    ],
    hints: [
      'Which value has the wrong lifetime for a single order?',
      'Initialize subtotal inside quote before the loop. Use Math.max on the discounted amount so a large voucher cannot create negative revenue.',
      'Each call now owns its subtotal. The loop reads the caller’s values without changing them, and Math.max enforces the lower bound at the return boundary.',
    ],
    starter: `let subtotal = 0
export function quote(prices, discount = 0) {
  for (const cents of prices) {
    subtotal += cents
  }
  return subtotal - discount
}`,
    solution: [
      ['let subtotal = 0\n', ''],
      ['  for (const', '  let subtotal = 0\n  for (const'],
      ['return subtotal - discount', 'return Math.max(0, subtotal - discount)'],
    ],
    example: `console.log('Order A',api.quote([300,75],50));console.log('Order B',api.quote([120]))`,
    checks: [
      c('The first quote applies its discount', `eq(api.quote(Object.freeze([425,75]),100),400)`),
      c('A second customer starts at zero', `eq(api.quote([200]),200) && eq(api.quote([]),0)`),
      c('A voucher cannot create a negative total', `eq(api.quote([35],1000),0)`),
    ],
  }),
  lesson({
    day: 17,
    title: 'Build private ticket counters',
    style: 'Build from spec',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 3 },
    brief:
      'Two service desks share one page. Each desk needs its own sequence of ticket numbers, even after the setup function returns.',
    goal: 'Return next(), peek() and reset() from createDesk(prefix, start). Format tickets like A-7. Peek must not advance, reset must restore start, and counters must stay private and independent.',
    experiment:
      'Predict the value read by the timer, then step until the callback starts. Notice that the binding still exists after the script returns.',
    predict: [
      'Two calls to a factory each declare let n. Do their returned closures share n?',
      'No, each invocation owns a separate binding',
      'Yes, closures with identical source share state',
      0,
      'Closures created during one call share that call’s bindings. Another invocation creates a fresh lexical environment.',
    ],
    under: [
      'A closure is a function plus access to its surrounding lexical environment. The object here exposes three operations that share one counter without exposing a writable field.',
      'Call next on one instance and peek on another. If both advance, look outside the factory. To keep reset reliable, preserve start and increment a separate local.',
      'Closures power memoization, request coordinators and hook factories. They can also retain large objects, so avoid holding a whole response when you need only its id.',
    ],
    hints: [
      'Make the counter live longer than one method call but shorter than the module.',
      'Create let n = start inside the factory. A small formatter can serve next and peek. Post-increment returns the old value before writing the next.',
      'Only next increments n. Reset copies the original parameter back into the same lexical binding, so existing methods see the new value.',
    ],
    starter: `let n = 0
export function createDesk(prefix, start = 1) {
  n = start
  return {
    next: () => prefix + '-' + n++,
    peek: () => prefix + '-' + n++,
    reset: () => { n = 1 }
  }
}`,
    solution: [
      ['let n = 0\n', ''],
      ['  n = start', '  let n = start'],
      ["peek: () => prefix + '-' + n++", "peek: () => prefix + '-' + n"],
      ['{ n = 1 }', '{ n = start }'],
    ],
    example: `const a=api.createDesk('A',7),b=api.createDesk('B');return [a.peek(),a.next(),b.next(),a.next()]`,
    checks: [
      s(
        'Peek is repeatable and next advances once',
        `const d=api.createDesk('K');return eq([d.peek(),d.peek(),d.next(),d.next()],['K-1','K-1','K-1','K-2'])`,
      ),
      s(
        'Interleaved desks never share a counter',
        `const a=api.createDesk('A',7),b=api.createDesk('B',42);return eq([a.next(),b.next(),a.next()],['A-7','B-42','A-8'])`,
      ),
      s(
        'Reset restores a custom start without public state',
        `const d=api.createDesk('Q',0);d.next();d.reset();return eq(d.peek(),'Q-0')&&Object.values(d).every(x=>typeof x==='function')`,
      ),
    ],
  }),
  lesson({
    day: 18,
    title: 'Keep this across callbacks',
    style: 'Incident',
    runner: 'js',
    xray: 'dom',
    preset: { delegate: true },
    brief:
      'A gallery passes its select method to a toolbar as a callback. The toolbar becomes the receiver and updates its own count instead of the gallery’s.',
    goal: 'Repair gallery(initial). Its select(delta) callback must always change the originating gallery, even when detached or invoked with another receiver. Return the updated count.',
    experiment:
      'Enable delegation and click the button. The original target is a button even when the handler runs on main. Compare the event target and listener owner.',
    predict: [
      'With toolbar.select = gallery.select, what is this in a normal unbound toolbar.select(1) call?',
      'The gallery that created the method',
      'The toolbar to the left of the dot',
      1,
      'For a normal method call the receiver is determined at the call site. bind permanently supplies the intended receiver for this callback.',
    ],
    under: [
      'A function value can move between objects. A regular function receives this when called. An arrow takes this from its surrounding scope instead.',
      'Call the callback using .call with a decoy object. Binding after the callback was already registered will leave the old listener unchanged.',
      'Bind handlers once when identity matters. Repeated bind calls produce different functions, which can make event cleanup fail.',
    ],
    hints: [
      'Who should own the count if a library calls the callback for you?',
      'Build the gallery object first, then bind its method to that object before returning it.',
      'The stored callback is the bound function. Its receiver stays fixed, but the method still reads the latest count on each invocation.',
    ],
    starter: `export function gallery(initial) {
  const model = {
    count: initial,
    select(delta = 1) {
      this.count += delta
      return this.count
    }
  }
  return model
}`,
    solution: [['  return model', '  model.select = model.select.bind(model)\n  return model']],
    example: `const g=api.gallery(4), toolbar={count:100,select:g.select};toolbar.select(2);return {gallery:g.count,toolbar:toolbar.count}`,
    checks: [
      s(
        'The original object still supports ordinary method calls',
        `const g=api.gallery(3);return eq(g.select(),4)&&eq(g.count,4)`,
      ),
      s(
        'A borrowed callback ignores a decoy receiver',
        `const g=api.gallery(10),d={count:0};return eq(g.select.call(d,-2),8)&&eq(d.count,0)&&eq(g.count,8)`,
      ),
      s(
        'A detached callback keeps reading live state',
        `const g=api.gallery(1),fn=g.select;g.count=20;return eq(fn(2),22)&&eq(fn(),23)`,
      ),
    ],
  }),
  lesson({
    day: 19,
    title: 'Share behavior through prototypes',
    style: 'Refactor',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 0 },
    brief:
      'A map creates thousands of pins. Every pin currently allocates a new move function and accidentally shares a mutable trail.',
    goal: 'Refactor Pin(x, y) so instances share one inherited move(dx, dy) method. Every pin owns its own trail of new coordinate pairs. Return the same pin for chained moves.',
    experiment:
      'Step through the first synchronous log. Notice that the function leaves the stack while objects it updated can still be referenced by later calls.',
    predict: [
      'If two objects inherit the same array and one calls push, who sees the new item?',
      'Both objects',
      'Only the object that called push',
      0,
      'Property lookup finds the same array on the prototype. push mutates that array without creating a new property on the receiver.',
    ],
    under: [
      'new links the fresh object to the constructor’s prototype, then calls the constructor with that object as this. A missing property is searched for along the prototype chain.',
      'Use Object.hasOwn for fields and compare a.move === b.move. If a trail appears on both instances, inspect where the array was allocated.',
      'Share stateless behavior on a prototype and allocate mutable data per instance. JavaScript class methods use the same delegation model.',
    ],
    hints: [
      'Separate the fields that change per pin from behavior that can be shared.',
      'Initialize this.trail inside Pin and assign a regular function to Pin.prototype.move. Move the final return inside that function.',
      'Each constructor call gets a fresh array. A single inherited method updates whichever instance receives the call and returns this for chaining.',
    ],
    starter: `export function Pin(x, y) {
  this.x = x
  this.y = y
  this.move = function(dx, dy) {
    this.x += dx
    this.y += dy
    this.trail.push([this.x, this.y])
  }
}
Pin.prototype.trail = []`,
    solution: `export function Pin(x, y) {
  this.x = x
  this.y = y
  this.trail = []
}
Pin.prototype.move = function(dx, dy) {
  this.x += dx
  this.y += dy
  this.trail.push([this.x, this.y])
  return this
}`,
    example: `const a=new api.Pin(0,0),b=new api.Pin(4,2);a.move(1,2);return {sharedMethod:a.move===b.move,a:a.trail,b:b.trail}`,
    checks: [
      s(
        'Instances inherit exactly the same move function',
        `const a=new api.Pin(0,0),b=new api.Pin(1,1);return !Object.hasOwn(a,'move')&&typeof a.move==='function'&&a.move===b.move`,
      ),
      s(
        'Each pin owns a separate trail',
        `const a=new api.Pin(2,3),b=new api.Pin(0,0);a.move(1,2);return Object.hasOwn(a,'trail')&&eq(b.trail,[])&&eq(a.trail,[[3,5]])`,
      ),
      s(
        'Chaining preserves identity and earlier positions',
        `const p=new api.Pin(-1,1);return p.move(2,-1).move(4,6)===p&&eq(p.trail,[[1,0],[5,6]])`,
      ),
    ],
  }),
  lesson({
    day: 20,
    title: 'Publish a small ES module',
    style: 'Build from spec',
    runner: 'js',
    xray: 'loop',
    preset: { scene: 2 },
    file: 'currency.js',
    brief:
      'Two storefronts need a common currency converter. Existing imports expect both a default formatter and a named setter, and the selected currency must remain observable.',
    goal: 'Export a live currency binding starting at USD, a named setCurrency(code) and a default function that formats integer cents as “USD 1.05”. Accept only USD, EUR and INR. Reject other codes with RangeError before changing state.',
    experiment:
      'Replay Await a value. Observe the moment the code after await runs. A consumer of a live export can observe a change made between those two turns.',
    predict: [
      'A module updates an exported let after a consumer imports it. What does a later read see?',
      'Only the original primitive',
      'The updated binding',
      1,
      'Named imports reference the exporter’s binding. A local const copied from that value is a snapshot and will not follow updates.',
    ],
    under: [
      'A module has its own scope and exposes a public surface through exports. Default imports choose a local name, while named imports use the exported name unless explicitly aliased.',
      'Log the module namespace and compare its default function and named fields. A missing export and a function returning undefined are different failures.',
      'Small modules make dependencies clear. For concurrent user requests, pass currency explicitly instead of changing shared process-wide state.',
    ],
    hints: [
      'The importer needs to observe the current currency even after it changes.',
      'Export let currency, export function setCurrency, and export default function format. Divide cents by 100 before using toFixed(2).',
      'Only a successful setter mutates the live export. The default formatter reads it on every call rather than closing over a separate copy.',
    ],
    starter: `let currency = 'USD'

export function setCurrency(code) {
  currency = code
}

export function format(cents) {
  return 'USD ' + cents
}`,
    solution: [
      ['let currency', 'export let currency'],
      [
        '  currency = code',
        `  if (!['USD', 'EUR', 'INR'].includes(code)) {
    throw new RangeError('Unsupported currency')
  }
  currency = code`,
      ],
      ['export function format', 'export default function format'],
      ["'USD ' + cents", "currency + ' ' + (cents / 100).toFixed(2)"],
    ],
    example: `const format=api.default||api.format;console.log(format(105));api.setCurrency('INR');console.log(format(500))`,
    checks: [
      c(
        'Default import formats cents and preserves leading zeros',
        `eq(api.currency,'USD')&&eq(api.default(105),'USD 1.05')&&eq(api.default(0),'USD 0.00')`,
      ),
      s(
        'The same formatter observes named export updates',
        `const f=api.default;api.setCurrency('INR');if(api.currency!=='INR'||f(1250)!=='INR 12.50')return false;api.setCurrency('EUR');return eq(f(999),'EUR 9.99')`,
      ),
      s(
        'An invalid currency throws without corrupting state',
        `api.setCurrency('USD');try{api.setCurrency('XYZ');return false}catch(e){return e instanceof RangeError&&api.currency==='USD'}`,
      ),
    ],
  }),
]

import type { Lesson } from '../../src/types'

export const days16to23: Lesson[] = [
  {
    day: 16,
    title: 'Function scope, block scope & pure functions',
    kind: 'Foundation',
    topics: ['Call frames', 'Block scope & TDZ', 'Default parameters', 'Pure functions'],
    minutes: 20,
    overview:
      'In JavaScript, bugs often happen when a variable lives longer than it should. When a checkout total is stored outside the function that calculates it, the second customer inherits the first customer’s bill. In this lesson, you will learn how call frames, lexical scope, block scope, and default parameters work together—and how to write pure functions using integer cents so every calculation is isolated, predictable, and safe to retry.',
    objectives: [
      'Trace how JavaScript pushes a fresh call frame and resolves identifiers from inner to outer scope.',
      'Explain how let and const enforce block scope and trigger the Temporal Dead Zone before initialization.',
      'Use default parameters and integer minor units (cents) to avoid undefined values and decimal drift.',
      'Refactor a leaky function into a pure function that does not mutate its inputs or outer variables.',
    ],
    prerequisites: 'Comfortable with basic JavaScript functions, loops, arrays, and const/let declarations.',
    sections: [
      {
        heading: 'Call frames and why outer variables leak',
        body: [
          'Every time you invoke a function, JavaScript creates a fresh call frame (execution context) on the call stack. That frame holds the function’s parameters and any variables declared inside its body. When the function returns, its frame is popped off the stack and those local variables normally disappear.',
          'Scope determines where JavaScript looks up a variable name. JavaScript uses lexical scope: a function searches its own frame first, then looks outward to the scope where the function was written—all the way up to module or global scope. Reading a shared variable from an outer scope is fine for constants, but writing to a mutable outer variable ties separate calls together.',
        ],
        code: {
          label: 'Shared mutable state vs isolated local state',
          language: 'js',
          source: `let leakySubtotal = 0

function leakyQuote(prices) {
  for (const cents of prices) {
    leakySubtotal += cents
  }
  return leakySubtotal
}

console.log(leakyQuote([300, 75])) // First customer
console.log(leakyQuote([120]))     // Second customer gets leftover state!`,
          explanation:
            'Because leakySubtotal is declared outside the function, it lives in the enclosing module scope and survives between calls. The second call starts from 375 instead of 0.',
          output: `375
495`,
        },
        points: [
          'Local variables created inside a function are born when the call starts and discarded when it returns.',
          'A variable declared outside a function is only reset when code explicitly reassigns it or the module reloads.',
          'Give every piece of state the shortest lifetime it actually needs.',
        ],
      },
      {
        heading: 'Block scope, let/const, and the Temporal Dead Zone',
        body: [
          'In addition to function scope, JavaScript gives let and const block scope: they only exist inside the nearest pair of curly braces { ... }, such as an if branch or a for loop. This prevents loop counters and temporary values from leaking into the rest of the function.',
          'Unlike var (which is function-scoped and starts initialized as undefined), let and const sit in the Temporal Dead Zone (TDZ) from the start of their block until execution reaches their declaration line. Reading or writing them earlier throws a ReferenceError, catching accidental use-before-define bugs immediately.',
        ],
        table: {
          columns: ['Keyword', 'Scope boundary', 'Before declaration line', 'Can reassign?'],
          rows: [
            ['var', 'Nearest function (or global)', 'Evaluates to undefined', 'Yes'],
            ['let', 'Nearest { } block', 'Throws ReferenceError (TDZ)', 'Yes'],
            ['const', 'Nearest { } block', 'Throws ReferenceError (TDZ)', 'No (contents of objects/arrays may still mutate)'],
          ],
        },
        code: {
          label: 'Block scope keeps loop variables contained',
          language: 'js',
          source: `function summarize(prices) {
  let total = 0
  if (prices.length > 0) {
    const first = prices[0]
    total += first
  }
  // console.log(first) // ReferenceError: first is not defined
  for (let i = 1; i < prices.length; i++) {
    total += prices[i]
  }
  return total
}

console.log(summarize([100, 250, 50]))`,
          explanation:
            'Both first and i belong strictly to their enclosing blocks. Trying to read first outside the if block fails fast instead of reading stale data.',
          output: `400`,
        },
      },
      {
        heading: 'Default parameters and integer cents',
        body: [
          'When a caller omits an optional argument (or explicitly passes undefined), a default parameter supplies a safe fallback right in the function signature. For example, discount = 0 ensures arithmetic never produces NaN from subtracting undefined.',
          'Money calculations also need care because binary floating-point math represents some decimal fractions inaccurately (0.1 + 0.2 evaluates to 0.30000000000000004). Storing prices as integer minor units—cents instead of dollars—keeps addition and subtraction exact.',
        ],
        code: {
          label: 'Default parameters and exact integer math',
          language: 'js',
          source: `console.log(0.1 + 0.2)           // Float drift in dollars
console.log(10 + 20)             // Exact in integer cents

function applyDiscount(subtotal, discount = 0) {
  return Math.max(0, subtotal - discount)
}

console.log(applyDiscount(400))       // Uses default discount = 0
console.log(applyDiscount(400, 100))  // Applies flat voucher
console.log(applyDiscount(35, 1000))  // Clamped to zero`,
          explanation:
            'Default parameters trigger only for omitted arguments or undefined (not null or 0). Math.max(0, ...) guarantees a large voucher never turns a checkout total negative.',
          output: `0.30000000000000004
30
400
300
0`,
        },
      },
      {
        heading: 'What makes a function pure',
        body: [
          'A pure function follows two rules: given the same inputs, it always returns the same output, and it causes no observable side effects—it does not modify outer variables, mutate its input arrays or objects, log to storage, or touch the network.',
          'Pure calculations are effortless to test, retry, and reason about. You can pass Object.freeze([425, 75]) into a pure pricing function and be certain it will never attempt to splice or sort your array.',
        ],
        points: [
          'Deterministic: quote([300, 75], 50) always returns 325 no matter what ran before it.',
          'No mutation: iterating with for...of reads each item without changing the caller’s array.',
          'Easy to compose: you can format, tax, or display the returned cents elsewhere without hidden coupling.',
        ],
      },
    ],
    workedExample: {
      title: 'Isolate a checkout calculation',
      scenario:
        'Two customers see totals from the same shopping session because a running subtotal survives between calls. You need to implement a pure quote(prices, discount = 0) function that returns integer cents clamped at 0 without changing the input array.',
      steps: [
        {
          label: 'Spot the wrong lifetime',
          detail:
            'In the buggy starter code, let subtotal = 0 sits at module scope, so every call keeps adding to the previous order.',
          code: `let subtotal = 0
export function quote(prices, discount = 0) {
  for (const cents of prices) {
    subtotal += cents
  }
  return subtotal - discount
}`,
          language: 'js',
        },
        {
          label: 'Move the accumulator inside the call frame',
          detail:
            'Declaring let subtotal = 0 inside quote ensures every invocation starts fresh at zero and isolates concurrent or repeated orders.',
        },
        {
          label: 'Guard the lower bound on return',
          detail:
            'Wrap subtotal - discount in Math.max(0, subtotal - discount) so a voucher larger than the basket never yields negative revenue.',
        },
        {
          label: 'Verify purity and edge cases',
          detail:
            'Pass a frozen array (Object.freeze([425, 75])) to confirm no mutation occurs, omit discount to confirm the default works, and test an empty basket [].',
        },
      ],
      solution: {
        label: 'Isolated pure quote function',
        language: 'js',
        source: `export function quote(prices, discount = 0) {
  let subtotal = 0
  for (const cents of prices) {
    subtotal += cents
  }
  return Math.max(0, subtotal - discount)
}

console.log('Order A:', quote(Object.freeze([425, 75]), 100))
console.log('Order B:', quote([200]))
console.log('Empty:', quote([]))
console.log('Big voucher:', quote([35], 1000))`,
      },
      result: 'Order A prints 400, Order B prints 200 (starting cleanly at 0), Empty prints 0, and Big voucher prints 0.',
    },
    mistakes: [
      {
        title: 'Declaring the accumulator outside the function',
        why: 'Module-level mutable variables persist across calls, so the second order starts with the first order’s subtotal.',
        wrong: `let subtotal = 0
function quote(prices) {
  for (const c of prices) subtotal += c
  return subtotal
}`,
        right: `function quote(prices) {
  let subtotal = 0
  for (const c of prices) subtotal += c
  return subtotal
}`,
        language: 'js',
        fix: 'Move temporary accumulators inside the function body so each call gets its own fresh binding.',
      },
      {
        title: 'Reading a let variable before its declaration',
        why: 'Because let and const sit in the Temporal Dead Zone until initialized, referencing them early crashes with a ReferenceError.',
        wrong: `function total(price) {
  const result = price + tax
  const tax = 25
  return result
}`,
        right: `function total(price) {
  const tax = 25
  const result = price + tax
  return result
}`,
        language: 'js',
        fix: 'Always declare and initialize block-scoped variables before any statement that reads them.',
      },
      {
        title: 'Mutating the caller’s array with pop() or shift()',
        why: 'Calling prices.pop() in a loop empties the caller’s basket array as a hidden side effect.',
        wrong: `function sum(prices) {
  let total = 0
  while (prices.length) total += prices.pop()
  return total
}`,
        right: `function sum(prices) {
  let total = 0
  for (const cents of prices) total += cents
  return total
}`,
        language: 'js',
        fix: 'Read elements with for...of or Array methods like reduce instead of removing items from the input array.',
      },
    ],
    recap: [
      'Every function invocation creates a fresh call frame holding its own parameters and local variables.',
      'JavaScript resolves names lexically, searching the local scope first and then enclosing outer scopes.',
      'let and const are block-scoped and throw a ReferenceError if accessed inside the Temporal Dead Zone.',
      'Default parameters handle omitted or undefined arguments, and integer cents eliminate floating-point drift.',
      'Pure functions avoid outer mutation and input mutation, making them deterministic and easy to test.',
    ],
    tasks: [
      {
        title: 'Add an isolated tax helper',
        prompt:
          'Write a pure function quoteWithTax(prices, discount = 0, taxBps = 0) where taxBps is basis points (for example, 800 means 8%). Compute the discounted subtotal in integer cents, round tax with Math.round, and return the final integer cents.',
        steps: [
          'Reuse quote(prices, discount) so subtotal calculation and floor clamping stay in one place.',
          'Compute tax as Math.round(discounted * taxBps / 10000).',
          'Return discounted + tax without modifying prices or any outer variable.',
          'Test with ([1000], 0, 825), ([500], 600, 1000), and an omitted taxBps argument.',
        ],
        expected: 'quoteWithTax([1000], 0, 825) returns 1083, ([500], 600, 1000) returns 0, and ([500]) returns 500.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function quote(prices, discount = 0) {
  let subtotal = 0
  for (const cents of prices) subtotal += cents
  return Math.max(0, subtotal - discount)
}

function quoteWithTax(prices, discount = 0, taxBps = 0) {
  const discounted = quote(prices, discount)
  const tax = Math.round((discounted * taxBps) / 10000)
  return discounted + tax
}

console.log(quoteWithTax([1000], 0, 825))   // 1083
console.log(quoteWithTax([500], 600, 1000)) // 0
console.log(quoteWithTax([500]))            // 500`,
          note: 'Notice that when discounted is 0, tax is also 0, and taxBps defaults safely when omitted.',
        },
      },
    ],
    questions: [
      {
        question: 'If a function updates a module-level let subtotal variable, when is subtotal reset to 0?',
        options: [
          'Automatically every time the function returns',
          'Only when code explicitly reassigns it or the module reloads',
          'Whenever the garbage collector runs',
          'Only inside strict mode',
        ],
        correct: 1,
        explanation:
          'Only variables declared inside the function call frame disappear on return. A module-level variable lives in the enclosing scope and retains its value until reassigned or reloaded.',
      },
      {
        question: 'What happens if you read a const or let variable inside its block before the declaration line runs?',
        options: [
          'It evaluates to undefined',
          'It evaluates to null',
          'JavaScript throws a ReferenceError because of the Temporal Dead Zone',
          'It reads the value from the previous loop iteration',
        ],
        correct: 2,
        explanation:
          'Block-scoped let and const bindings enter the Temporal Dead Zone at the top of their block and cannot be accessed until their declaration statement finishes evaluating.',
      },
      {
        question: 'Why does the checkout lab store prices as integer cents like 425 instead of 4.25?',
        options: [
          'JavaScript arrays cannot hold decimal numbers',
          'Default parameters only accept integers',
          'Floating-point decimals can introduce small rounding errors during arithmetic',
          'Math.max only compares whole numbers',
        ],
        correct: 2,
        explanation:
          'Binary floating-point arithmetic cannot represent base-10 fractions like 0.1 and 0.2 exactly. Computing totals in integer minor units avoids accumulated rounding drift.',
      },
    ],
    nextPreview:
      'Next, in Day 17, you will intentionally keep a local binding alive after its outer function returns—using closures to build private ticket counters.',
    xray: 'loop',
    xrayNote:
      'Open the loop visualizer and step through Shared closure. Watch the exact moment a callback reads an enclosing binding like page and compare it against the earlier assignment.',
  },
  {
    day: 17,
    title: 'Closures & private state',
    kind: 'Concept',
    topics: ['Lexical environments', 'Factory functions', 'Independent bindings', 'Memory retention'],
    minutes: 20,
    overview:
      'Normally a function’s local variables vanish as soon as it returns. A closure breaks that rule in a controlled, useful way: when an inner function remembers variables from the outer call that created it, those variables stay alive privately for as long as the inner function can still be called. Today you will learn how lexical environments work and build independent ticket counters that keep their state hidden from outside code.',
    objectives: [
      'Define a closure as a function paired with its surrounding lexical environment.',
      'Explain why two calls to the same factory function never share local bindings.',
      'Expose controlled operations—next(), peek(), and reset()—over private mutable state.',
      'Recognize how closures can accidentally retain large objects in memory.',
    ],
    prerequisites: 'Day 16 understanding of function call frames and lexical scope.',
    sections: [
      {
        heading: 'How a closure outlives its factory call',
        body: [
          'Whenever a function runs, JavaScript creates a lexical environment storing its parameters and local variables. Usually nothing outside the call holds a reference to that environment, so JavaScript frees it when the function finishes.',
          'However, if the function creates and returns an inner function that references one of those local variables, the inner function carries a hidden link to that lexical environment. Even after the outer factory returns, the variable survives inside that private bubble.',
        ],
        code: {
          label: 'A closure remembering a local binding after return',
          language: 'js',
          source: `function makeCounter(start = 0) {
  let count = start
  return function increment() {
    count += 1
    return count
  }
}

const hits = makeCounter(10)
console.log(hits()) // 11
console.log(hits()) // 12`,
          explanation:
            'makeCounter has already returned before hits() is called, yet increment still reads and updates the exact count binding created during makeCounter(10).',
          output: `11
12`,
        },
      },
      {
        heading: 'One binding per call, shared by sibling methods',
        body: [
          'Two separate concepts are easy to confuse: calling a factory twice versus returning multiple functions from one call. Every invocation of the factory allocates a brand-new lexical environment, so counter A and counter B never interfere with each other.',
          'Inside a single factory call, however, all returned functions share that one lexical environment. Returning an object containing next(), peek(), and reset() gives callers three controlled doors into the same hidden counter—with no direct writable field to tamper with.',
        ],
        code: {
          label: 'Separate desks never share state',
          language: 'js',
          source: `function createDesk(prefix, start = 1) {
  let n = start
  const format = () => prefix + '-' + n
  return {
    next() {
      const label = format()
      n += 1
      return label
    },
    peek: () => format(),
    reset() {
      n = start
    },
  }
}

const deskA = createDesk('A', 7)
const deskB = createDesk('B', 42)
console.log(deskA.peek(), deskA.next(), deskB.next(), deskA.next())`,
          explanation:
            'deskA owns its own n (starting at 7) and deskB owns a completely separate n (starting at 42). Within deskA, next, peek, and reset all access the same n.',
          output: `A-7 A-7 B-42 A-8`,
        },
        points: [
          'next() formats the current ticket before incrementing n (just like prefix + "-" + n++).',
          'peek() calls the helper without modifying n, so calling it twice returns the same ticket.',
          'reset() copies the original start parameter back into n rather than hard-coding 1.',
        ],
      },
      {
        heading: 'Closures and memory retention',
        body: [
          'Because a closure keeps its referenced outer variables alive, anything those variables point to cannot be garbage-collected while the closure is still reachable. That is harmless for a number and a short string, but costly if a callback hangs onto a massive API payload or detached DOM tree.',
          'Whenever you build a long-lived closure—such as an event handler, timer callback, or memoization helper—extract the small value you actually need (like an id string) instead of capturing the entire response object.',
        ],
        code: {
          label: 'Extract only what the closure needs',
          language: 'js',
          source: `function makeLogger(response) {
  // Better: capture a tiny string instead of the full response object
  const requestId = response.id
  return () => console.log('Finished request', requestId)
}

const logDone = makeLogger({ id: 'req-9', payload: new Array(1000).fill('data') })
logDone()`,
          explanation:
            'Once makeLogger returns, the large payload array can be garbage-collected because the returned arrow function only references requestId.',
          output: `Finished request req-9`,
        },
      },
    ],
    workedExample: {
      title: 'Build private ticket counters',
      scenario:
        'Two service desks share one web page. The broken starter code puts let n = 0 outside createDesk, advances n during peek(), and resets to 1 even when a desk started at 0 or 7.',
      steps: [
        {
          label: 'Inspect the three bugs in the starter',
          detail:
            'Outer n leaks between desks, peek() uses n++ instead of n, and reset() assigns the constant 1 instead of start.',
          code: `let n = 0
export function createDesk(prefix, start = 1) {
  n = start
  return {
    next: () => prefix + '-' + n++,
    peek: () => prefix + '-' + n++,
    reset: () => { n = 1 }
  }
}`,
          language: 'js',
        },
        {
          label: 'Move let n = start inside createDesk',
          detail:
            'Each call to createDesk now creates a private binding n initialized from start. Leave start untouched so reset() always remembers it.',
        },
        {
          label: 'Fix peek() to be read-only',
          detail:
            'Remove the ++ from peek so inspecting the next ticket is repeatable and never consumes a number.',
        },
        {
          label: 'Restore start in reset()',
          detail:
            'Assign n = start inside reset(). Calling next() after reset() starts cleanly at the desk’s configured beginning.',
        },
      ],
      solution: {
        label: 'Private, independent ticket counters',
        language: 'js',
        source: `export function createDesk(prefix, start = 1) {
  let n = start
  return {
    next: () => prefix + '-' + n++,
    peek: () => prefix + '-' + n,
    reset: () => { n = start },
  }
}

const k = createDesk('K')
console.log(k.peek(), k.peek(), k.next(), k.next())

const q = createDesk('Q', 0)
q.next()
q.reset()
console.log(q.peek())`,
      },
      result: 'First line outputs "K-1 K-1 K-1 K-2". After next() and reset() on desk Q, peek() outputs "Q-0".',
    },
    mistakes: [
      {
        title: 'Using post-increment inside a read-only peek()',
        why: 'n++ returns the current value and then mutates n behind the scenes, turning a read into a write.',
        wrong: `peek: () => prefix + '-' + n++`,
        right: `peek: () => prefix + '-' + n`,
        language: 'js',
        fix: 'Only mutate n in next() and reset(); keep peek() strictly read-only.',
      },
      {
        title: 'Exposing a public count property alongside closures',
        why: 'If callers can write desk.n = -5 directly, they can bypass invariants. Private closure variables cannot be overwritten from outside.',
        wrong: `return { n: start, next() { return prefix + '-' + this.n++ } }`,
        right: `let n = start
return { next: () => prefix + '-' + n++ }`,
        language: 'js',
        fix: 'Keep mutable state inside the factory’s lexical environment and return only functions.',
      },
    ],
    recap: [
      'A closure pairs a function with access to the lexical environment where it was created.',
      'Closed-over variables stay alive even after the outer factory function has returned.',
      'Every call to a factory creates an independent binding, while sibling methods from the same call share it.',
      'Closures enable encapsulation with methods like next(), peek(), and reset() and no writable fields.',
      'Avoid retaining huge objects inside long-lived closures—extract only the small values you need.',
    ],
    tasks: [
      {
        title: 'Build a bounded step counter',
        prompt:
          'Write createStepper(start = 0, step = 1, max = Infinity) returning { next(), value(), reset() }. next() should add step without exceeding max and return the updated value. value() returns the current number without changing it, and reset() restores start.',
        steps: [
          'Declare let current = start inside createStepper.',
          'In next(), compute current = Math.min(max, current + step) and return current.',
          'Return current in value() and set current = start in reset().',
          'Confirm two steppers do not interfere with each other.',
        ],
        expected: 'For createStepper(0, 5, 12), calling next() three times yields 5, 10, 12; reset() brings value() back to 0.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function createStepper(start = 0, step = 1, max = Infinity) {
  let current = start
  return {
    next() {
      current = Math.min(max, current + step)
      return current
    },
    value: () => current,
    reset() {
      current = start
    },
  }
}

const s = createStepper(0, 5, 12)
console.log(s.next(), s.next(), s.next()) // 5 10 12
s.reset()
console.log(s.value())                    // 0`,
          note: 'All three methods share the single private current binding while start, step, and max stay unchanged.',
        },
      },
    ],
    questions: [
      {
        question: 'Two separate calls to createDesk() each declare let n = start. Do the returned desks share n?',
        options: [
          'Yes, functions with identical source code share local variables',
          'No, each invocation allocates its own independent lexical environment',
          'Yes, until reset() is called on one of them',
          'No, unless both pass the same prefix string',
        ],
        correct: 1,
        explanation:
          'Each call to a factory creates a fresh lexical environment. Only functions created inside the same invocation share that invocation’s bindings.',
      },
      {
        question: 'In next: () => prefix + "-" + n++, what order do reading and incrementing happen?',
        options: [
          'n is incremented first, then formatted into the string',
          'The old value of n is formatted first, then n is incremented by 1',
          'n is reset to 0 after formatting',
          'JavaScript throws because ++ cannot be used in an arrow function',
        ],
        correct: 1,
        explanation:
          'Post-increment (n++) evaluates to the original value before writing n + 1 back to the binding, so the first ticket is start and the next call advances by one.',
      },
      {
        question: 'Why should you avoid capturing an entire API response object inside a long-lived closure?',
        options: [
          'Closures cannot store objects, only strings and numbers',
          'The closure keeps that object in memory and prevents garbage collection',
          'Closures automatically freeze every object they reference',
          'Reading an object inside a closure triggers a new network request',
        ],
        correct: 1,
        explanation:
          'Any binding referenced by a reachable closure stays alive. Pulling out only the needed property (like id) allows the rest of the response to be freed.',
      },
    ],
    nextPreview:
      'Next, in Day 18, you will see how moving a method into a callback can silently change the value of this—and how bind and arrow functions keep the right receiver.',
    xray: 'loop',
    xrayNote:
      'In the loop visualizer, predict the value read by the timer callback before stepping forward. Notice how the outer binding still exists long after the main script finishes.',
  },
  {
    day: 18,
    title: 'Understanding this, callbacks & bind',
    kind: 'Concept',
    topics: ['Call-site rules', 'call, apply & bind', 'Arrow functions', 'Handler identity'],
    minutes: 20,
    overview:
      'When you pass an object’s method as a callback, JavaScript passes only the function itself—not the object sitting to the left of the dot. Inside a regular function, this is chosen when the function is called, not where it was written. Today you will master call-site receiver rules, compare call, apply, bind, and arrow functions, and keep this locked safely for callbacks and event cleanup.',
    objectives: [
      'Predict the value of this at a regular function’s call site, including detached and borrowed calls.',
      'Use .call(), .apply(), and .bind() to supply an explicit receiver.',
      'Contrast regular functions (dynamic this) with arrow functions (lexical this).',
      'Bind callbacks once so listener identity stays stable for removeEventListener.',
    ],
    prerequisites: 'Days 16–17: scope, closures, and passing functions as values.',
    sections: [
      {
        heading: 'The call-site rule: receiver depends on how you call it',
        body: [
          'Functions in JavaScript are first-class values: you can store a method in a variable or attach it to another object. For a regular function, this is determined at the call site—specifically, the object before the dot when the function runs.',
          'If you detach a method (const fn = gallery.select) and call fn(1), there is no object before the dot, so this becomes undefined in strict mode (and throws when reading this.count). Even worse, if you assign toolbar.select = gallery.select and call toolbar.select(1), this silently becomes toolbar and corrupts the wrong object.',
        ],
        code: {
          label: 'Detaching or borrowing a method changes this',
          language: 'js',
          source: `const gallery = {
  count: 4,
  select(delta = 1) {
    this.count += delta
    return this.count
  },
}

const toolbar = { count: 100, select: gallery.select }
toolbar.select(2)

console.log('gallery:', gallery.count) // Untouched!
console.log('toolbar:', toolbar.count) // Accidentally updated`,
          explanation:
            'Because toolbar stands to the left of the dot in toolbar.select(2), this refers to toolbar instead of gallery.',
          output: `gallery: 4
toolbar: 102`,
        },
      },
      {
        heading: 'Explicit receivers: call, apply, and bind',
        body: [
          'JavaScript gives every regular function three methods to control this explicitly. call and apply invoke the function right away with a chosen receiver; bind does not run the function—it returns a brand-new wrapper function whose this is permanently locked.',
          'Once a function is bound with .bind(model), later calls with another object before the dot—or even .call(decoy)—cannot override its receiver. The bound function still reads the latest live state on model each time it runs.',
        ],
        table: {
          columns: ['Method / Syntax', 'Runs immediately?', 'How arguments are passed', 'Typical use'],
          rows: [
            ['fn.call(obj, a, b)', 'Yes', 'Individually', 'One-off call with explicit receiver'],
            ['fn.apply(obj, [a, b])', 'Yes', 'As an array', 'Forwarding dynamic argument lists'],
            ['fn.bind(obj, a)', 'No (returns new fn)', 'Optional preset args', 'Callbacks passed to libraries or DOM'],
            ['() => obj.fn()', 'No (arrow fn)', 'Lexical scope (no own this)', 'Inline callbacks & preserving outer this'],
          ],
        },
        code: {
          label: 'Binding permanently locks the receiver',
          language: 'js',
          source: `const counter = {
  count: 10,
  add(delta = 1) {
    this.count += delta
    return this.count
  },
}

const boundAdd = counter.add.bind(counter)
const decoy = { count: 0 }

console.log(boundAdd.call(decoy, -2)) // Still uses counter!
console.log('counter:', counter.count, 'decoy:', decoy.count)`,
          explanation:
            'Even though .call(decoy, -2) tries to swap in decoy, bind permanently fixed this to counter.',
          output: `8
counter: 8 decoy: 0`,
        },
      },
      {
        heading: 'Arrow functions and binding once for cleanup',
        body: [
          'Arrow functions do not have their own this binding. Instead, they inherit this lexically from the surrounding scope where they were defined—just like any regular closed-over variable. That makes arrow functions great inside methods when handing a callback to setTimeout or map.',
          'One crucial trap involves cleanup: every call to fn.bind(obj) creates a brand-new function object. If you register el.addEventListener("click", obj.onClick.bind(obj)) and later try el.removeEventListener("click", obj.onClick.bind(obj)), removal silently fails because those are two different references. Bind once and store the reference.',
        ],
        code: {
          label: 'Store the bound function once so removal works',
          language: 'js',
          source: `const widget = {
  name: 'Map',
  handle() {
    console.log('Active:', this.name)
  },
}

const onClickA = widget.handle.bind(widget)
const onClickB = widget.handle.bind(widget)

console.log('Same reference?', onClickA === onClickB)`,
          explanation:
            'Because each .bind() returns a fresh function, always save one bound reference when you need to pass it to both addEventListener and removeEventListener.',
          output: `Same reference? false`,
        },
      },
    ],
    workedExample: {
      title: 'Keep this across callbacks',
      scenario:
        'A gallery passes its select method to a toolbar as a callback, and the toolbar accidentally increments its own count. You need to fix gallery(initial) so select(delta) always updates the originating gallery—even when detached or invoked via .call(decoy).',
      steps: [
        {
          label: 'Examine the starter object',
          detail:
            'In the starter code, model.select is an unbound regular method, so moving it onto toolbar changes its call-site receiver.',
          code: `export function gallery(initial) {
  const model = {
    count: initial,
    select(delta = 1) {
      this.count += delta
      return this.count
    }
  }
  return model
}`,
          language: 'js',
        },
        {
          label: 'Bind select to model once before returning',
          detail:
            'Assign model.select = model.select.bind(model) after constructing model. Doing it once preserves reference identity too.',
        },
        {
          label: 'Test ordinary, borrowed, and detached calls',
          detail:
            'Check g.select(), g.select.call(decoy, -2), and const fn = g.select; g.count = 20; fn(2). Because bind holds a reference to model (not a copied number), fn still reads live count = 20.',
        },
      ],
      solution: {
        label: 'Gallery with permanently bound callback',
        language: 'js',
        source: `export function gallery(initial) {
  const model = {
    count: initial,
    select(delta = 1) {
      this.count += delta
      return this.count
    },
  }
  model.select = model.select.bind(model)
  return model
}

const g = gallery(4)
const toolbar = { count: 100, select: g.select }
toolbar.select(2)
console.log({ gallery: g.count, toolbar: toolbar.count })

const fn = g.select
g.count = 20
console.log(fn(2), fn())`,
      },
      result: 'Logs { gallery: 6, toolbar: 100 }, then logs 22 and 23 because the bound callback reads live state on g.',
    },
    mistakes: [
      {
        title: 'Calling .bind() twice during listener setup and cleanup',
        why: 'Each call to .bind() returns a distinct function object, so removeEventListener cannot find the originally registered listener.',
        wrong: `btn.addEventListener('click', view.save.bind(view))
btn.removeEventListener('click', view.save.bind(view))`,
        right: `const onSave = view.save.bind(view)
btn.addEventListener('click', onSave)
btn.removeEventListener('click', onSave)`,
        language: 'js',
        fix: 'Bind the handler once, save it in a variable or property, and pass that exact reference to both calls.',
      },
      {
        title: 'Using an arrow function as an object method expecting dynamic this',
        why: 'Arrow functions ignore the object before the dot and capture this from the outer enclosing scope instead.',
        wrong: `const model = {
  count: 0,
  inc: () => { this.count += 1 },
}`,
        right: `const model = {
  count: 0,
  inc() { this.count += 1 },
}`,
        language: 'js',
        fix: 'Use regular methods when you need this to point to the owning object; use arrow functions for nested callbacks inside methods.',
      },
    ],
    recap: [
      'For regular functions, this is chosen dynamically at the call site by the receiver to the left of the dot.',
      'Detaching or copying a method onto another object silently changes or removes this.',
      '.call() and .apply() invoke immediately with an explicit receiver; .bind() returns a permanently bound function.',
      'Arrow functions inherit this lexically from their surrounding scope and cannot be rebound.',
      'Bind callbacks once so listener identity stays equal for cleanup with removeEventListener.',
    ],
    tasks: [
      {
        title: 'Fix a timer inside a stopwatch object',
        prompt:
          'Write createTimer() returning an object with seconds: 0 and start(schedule). Inside start, call schedule(fn) with a callback that increments this.seconds and returns it. Make sure it works even if schedule invokes fn() with no receiver.',
        steps: [
          'Create an object with seconds: 0 and a regular method start(schedule).',
          'Inside start, pass an arrow function () => { this.seconds += 1; return this.seconds } to schedule.',
          'Test with a fake schedule = cb => cb() so cb runs detached.',
          'Verify timer.seconds becomes 1 after one invocation.',
        ],
        expected: 'Calling timer.start(cb => cb()) increments timer.seconds to 1 and does not throw a TypeError.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function createTimer() {
  return {
    seconds: 0,
    start(schedule) {
      return schedule(() => {
        this.seconds += 1
        return this.seconds
      })
    },
  }
}

const timer = createTimer()
console.log(timer.start(cb => cb())) // 1
console.log(timer.seconds)           // 1`,
          note: 'The outer start() call receives timer as this, and the arrow callback inherits that exact this lexically.',
        },
      },
    ],
    questions: [
      {
        question: 'With toolbar.select = gallery.select, what is this inside a normal unbound toolbar.select(1) call?',
        options: [
          'The gallery object where select was originally defined',
          'The toolbar object to the left of the dot',
          'Always window or globalThis',
          'Always undefined',
        ],
        correct: 1,
        explanation:
          'In a regular method call, the receiver is determined at the call site by the object before the dot—here, toolbar.',
      },
      {
        question: 'Why does btn.removeEventListener("click", obj.fn.bind(obj)) fail to remove a previously bound listener?',
        options: [
          'removeEventListener ignores bound functions in browsers',
          'Every call to .bind() returns a brand-new function reference',
          'Event listeners can only be removed using arrow functions',
          '.bind() executes the listener instead of referencing it',
        ],
        correct: 1,
        explanation:
          'removeEventListener matches listeners by strict function identity. Calling .bind() a second time creates a different function object.',
      },
      {
        question: 'How does an arrow function determine its value of this?',
        options: [
          'From the object before the dot at call time',
          'It always equals the DOM element clicked',
          'It inherits this lexically from the enclosing scope where it was created',
          'It requires .call() before it can read any variable',
        ],
        correct: 2,
        explanation:
          'Arrow functions do not bind their own this; they close over the surrounding scope’s this value.',
      },
    ],
    nextPreview:
      'Next, in Day 19, you will learn how JavaScript shares methods across thousands of instances without copying functions onto every object—using prototypes.',
    xray: 'dom',
    xrayNote:
      'Enable delegation in the DOM visualizer and click the button. Compare event.target (where the click began) with the listener owner to see the same separation between caller and owner.',
  },
  {
    day: 19,
    title: 'Prototypes, constructors & shared methods',
    kind: 'Concept',
    topics: ['The new operator', 'Prototype chain', 'Own vs shared data', 'Method chaining & class'],
    minutes: 22,
    overview:
      'If a map renders 10,000 pins and every pin creates its own copy of a move() function, memory usage explodes unnecessarily. JavaScript solves this with prototypes: instances store their own personal data, while shared methods live once on a prototype object that every instance delegates to. Today you will trace new, prototype lookup, the shared mutable array trap, method chaining, and how ES classes sit on top of this same mechanism.',
    objectives: [
      'Describe the four steps JavaScript performs when calling a constructor with new.',
      'Distinguish own properties (Object.hasOwn) from inherited prototype properties.',
      'Explain why mutable arrays or objects placed on a prototype leak between instances.',
      'Return this from prototype methods for chaining and connect the pattern to ES class syntax.',
    ],
    prerequisites: 'Day 18 understanding of this and call-site receivers.',
    sections: [
      {
        heading: 'What new does and how the prototype chain works',
        body: [
          'When you invoke a constructor function with new Pin(2, 3), JavaScript performs four steps behind the scenes: it creates a brand-new empty object, links that object’s internal prototype to Pin.prototype, runs Pin with this set to the new object, and returns the new object automatically.',
          'When you later read a property like pinA.move, JavaScript first checks whether pinA itself owns a move property. If not, it walks up the prototype chain to Pin.prototype and finds move there. Because move is called as pinA.move(...), this inside move still points to pinA.',
        ],
        code: {
          label: 'Shared method on prototype, own data on instance',
          language: 'js',
          source: `function Pin(x, y) {
  this.x = x
  this.y = y
  this.trail = []
}

Pin.prototype.move = function (dx, dy) {
  this.x += dx
  this.y += dy
  this.trail.push([this.x, this.y])
  return this
}

const a = new Pin(0, 0)
const b = new Pin(4, 2)
console.log('Same move function?', a.move === b.move)
console.log('Own move?', Object.hasOwn(a, 'move'))
console.log('Own trail?', Object.hasOwn(a, 'trail'))`,
          explanation:
            'Both pins inherit the single move function from Pin.prototype, while x, y, and trail belong directly to each instance.',
          output: `Same move function? true
Own move? false
Own trail? true`,
        },
      },
      {
        heading: 'The shared mutable array trap',
        body: [
          'Sharing stateless functions on a prototype saves memory and keeps behavior consistent. Sharing a mutable array or object on a prototype is a notorious bug.',
          'When Pin.prototype.trail = [] is set on the prototype, calling this.trail.push(...) on pin A looks up trail on the prototype chain, finds that single shared array, and mutates it in place. Pin B immediately sees pin A’s coordinates in its own trail.',
        ],
        code: {
          label: 'Why prototype arrays leak across instances',
          language: 'js',
          source: `function LeakyPin(x, y) {
  this.x = x
  this.y = y
}
LeakyPin.prototype.trail = [] // Shared by EVERY instance!

const p1 = new LeakyPin(0, 0)
const p2 = new LeakyPin(10, 10)
p1.trail.push([1, 2])

console.log('p1:', p1.trail)
console.log('p2:', p2.trail) // Contaminated!`,
          explanation:
            'push() mutates the existing array found on LeakyPin.prototype instead of creating an own property on p1.',
          output: `p1: [ [ 1, 2 ] ]
p2: [ [ 1, 2 ] ]`,
        },
        points: [
          'Rule of thumb: allocate mutable per-instance data (arrays, maps, counters) inside the constructor with this.',
          'Put shared behavior (methods) on the prototype so every instance shares one copy.',
        ],
      },
      {
        heading: 'Returning this for chaining and connecting to ES class',
        body: [
          'When a mutating method like move() ends with return this, callers can chain calls smoothly: pin.move(2, -1).move(4, 6). Because the return value is the exact same instance, both updates accumulate on that pin’s own coordinates and trail.',
          'Modern JavaScript’s class syntax does not invent a different inheritance system—it is clean syntax over the exact same constructor-plus-prototype design. Methods defined inside a class body automatically live on ClassName.prototype, and fields assigned in constructor() become own properties.',
        ],
        code: {
          label: 'The equivalent ES class syntax',
          language: 'js',
          source: `class PinClass {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.trail = []
  }
  move(dx, dy) {
    this.x += dx
    this.y += dy
    this.trail.push([this.x, this.y])
    return this
  }
}

const p = new PinClass(-1, 1)
const same = p.move(2, -1).move(4, 6) === p
console.log(same, p.trail)`,
          explanation:
            'PinClass puts move on PinClass.prototype and gives each instance its own x, y, and trail—identical to the constructor function pattern.',
          output: `true [ [ 1, 0 ], [ 5, 6 ] ]`,
        },
      },
    ],
    workedExample: {
      title: 'Share behavior through prototypes',
      scenario:
        'A map creates thousands of pins. Every pin currently allocates its own move function inside Pin and accidentally shares a mutable trail array on Pin.prototype. Refactor Pin so move is shared, trail is owned per instance, and move returns this for chaining.',
      steps: [
        {
          label: 'Separate per-instance data from shared behavior',
          detail:
            'Look at the starter code: this.move is recreated on every new Pin(), while Pin.prototype.trail = [] is shared by every pin.',
          code: `export function Pin(x, y) {
  this.x = x
  this.y = y
  this.move = function(dx, dy) {
    this.x += dx
    this.y += dy
    this.trail.push([this.x, this.y])
  }
}
Pin.prototype.trail = []`,
          language: 'js',
        },
        {
          label: 'Move trail into the constructor',
          detail:
            'Remove Pin.prototype.trail = [] and assign this.trail = [] inside Pin so each pin gets a fresh empty array.',
        },
        {
          label: 'Assign move once on Pin.prototype',
          detail:
            'Define Pin.prototype.move as a regular function (not an arrow function, because it needs dynamic this!).',
        },
        {
          label: 'Return this at the end of move',
          detail:
            'Returning this lets callers chain p.move(2, -1).move(4, 6) while keeping p’s identity intact.',
        },
      ],
      solution: {
        label: 'Refactored Pin constructor and prototype',
        language: 'js',
        source: `export function Pin(x, y) {
  this.x = x
  this.y = y
  this.trail = []
}

Pin.prototype.move = function (dx, dy) {
  this.x += dx
  this.y += dy
  this.trail.push([this.x, this.y])
  return this
}

const a = new Pin(0, 0)
const b = new Pin(4, 2)
a.move(1, 2).move(3, 1)
console.log({
  sharedMethod: a.move === b.move,
  aTrail: a.trail,
  bTrail: b.trail,
})`,
      },
      result: 'Logs { sharedMethod: true, aTrail: [ [1, 2], [4, 3] ], bTrail: [] }.',
    },
    mistakes: [
      {
        title: 'Using an arrow function for a prototype method',
        why: 'An arrow function ignores the receiver instance before the dot, so this will not be the pin.',
        wrong: `Pin.prototype.move = (dx, dy) => {
  this.x += dx
  return this
}`,
        right: `Pin.prototype.move = function (dx, dy) {
  this.x += dx
  return this
}`,
        language: 'js',
        fix: 'Always define prototype methods with regular function expressions (or ES class method syntax).',
      },
      {
        title: 'Forgetting return this when chaining is expected',
        why: 'A function without a return yields undefined, so calling .move().move() throws a TypeError.',
        wrong: `Pin.prototype.move = function (dx, dy) {
  this.x += dx
  this.y += dy
}`,
        right: `Pin.prototype.move = function (dx, dy) {
  this.x += dx
  this.y += dy
  return this
}`,
        language: 'js',
        fix: 'End chainable methods with return this so the next call in the chain runs on the same instance.',
      },
    ],
    recap: [
      'Calling a function with new creates a fresh object linked to Constructor.prototype and runs it with that object as this.',
      'Property lookup checks own properties first, then walks the prototype chain.',
      'Mutable data like arrays belongs on each instance (this.trail = []); methods belong on the prototype.',
      'Returning this from a method enables fluent chaining like p.move(1, 2).move(3, 4).',
      'ES class syntax is built directly on top of JavaScript’s constructor and prototype delegation model.',
    ],
    tasks: [
      {
        title: 'Add a reset() prototype method',
        prompt:
          'Extend Pin with Pin.prototype.reset() that moves the pin back to its starting coordinates (save startX and startY in the constructor), clears its own trail to a fresh array [], and returns this.',
        steps: [
          'Store this.startX = x and this.startY = y in Pin.',
          'Define Pin.prototype.reset as a regular function.',
          'Assign this.x = this.startX, this.y = this.startY, and this.trail = [].',
          'Return this and confirm p.move(5, 5).reset() returns p with an empty trail.',
        ],
        expected: 'After moving and calling reset(), x and y match the initial coordinates, trail is [], and reset is shared across instances.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function Pin(x, y) {
  this.startX = x
  this.startY = y
  this.x = x
  this.y = y
  this.trail = []
}

Pin.prototype.move = function (dx, dy) {
  this.x += dx
  this.y += dy
  this.trail.push([this.x, this.y])
  return this
}

Pin.prototype.reset = function () {
  this.x = this.startX
  this.y = this.startY
  this.trail = []
  return this
}

const p = new Pin(2, 3)
p.move(4, 1).reset()
console.log(p.x, p.y, p.trail) // 2 3 []`,
          note: 'Every pin shares the single reset function while updating only its own coordinates and trail.',
        },
      },
    ],
    questions: [
      {
        question: 'If two Pin instances inherit the same array from Pin.prototype and one calls this.trail.push([1, 2]), who sees the new item?',
        options: [
          'Only the instance that called push()',
          'Both instances, because push mutates the single shared array',
          'Neither instance until Object.freeze is called',
          'JavaScript automatically clones the array on push()',
        ],
        correct: 1,
        explanation:
          'Lookup finds the array on Pin.prototype, and .push() mutates that array in place without creating an own property on the instance.',
      },
      {
        question: 'How can you verify that move is inherited rather than stored directly on pin instance a?',
        options: [
          'a.move === undefined',
          '!Object.hasOwn(a, "move") && typeof a.move === "function"',
          'typeof a.move === "object"',
          'Object.keys(Pin.prototype).length === 0',
        ],
        correct: 1,
        explanation:
          'Object.hasOwn checks only own properties on the object itself, returning false for inherited prototype methods.',
      },
      {
        question: 'How does ES class syntax relate to prototypes?',
        options: [
          'Classes replace prototypes with a separate copying mechanism',
          'Classes copy every method onto every instance automatically',
          'Classes use the same prototype delegation model with cleaner syntax',
          'Classes do not support returning this for chaining',
        ],
        correct: 2,
        explanation:
          'Methods declared inside an ES class live on ClassName.prototype and are shared across instances in the same way as constructor prototypes.',
      },
    ],
    nextPreview:
      'Next, in Day 20, you will organize reusable code across files using ES modules—mastering named exports, default exports, and live bindings.',
    xray: 'loop',
    xrayNote:
      'Step through the first synchronous log in the visualizer. Notice how a function’s stack frame vanishes when it returns, while objects it created or mutated remain alive on the heap.',
  },
  {
    day: 20,
    title: 'ES modules, named & default exports & live bindings',
    kind: 'Concept',
    topics: ['Module scope', 'Named vs default exports', 'Live bindings', 'RangeError validation'],
    minutes: 20,
    overview:
      'Real applications split code across focused files called ES modules. Each module runs in strict mode with its own private scope, exposing only what it explicitly exports. A subtle superpower of ES modules is that imported names are live bindings—they reflect updates made by the exporting module rather than freezing a copy at import time. Today you will design a clean currency module with both named and default exports plus strict validation.',
    objectives: [
      'Explain module scope and how named, default, aliased, and namespace exports/imports work.',
      'Contrast live module bindings with copied local snapshots.',
      'Validate inputs and throw RangeError before mutating shared module state.',
      'Format integer cents accurately into fixed two-decimal currency strings.',
    ],
    prerequisites: 'Day 16 scope and integer cents.',
    sections: [
      {
        heading: 'Module scope and export styles',
        body: [
          'Unlike classic scripts that dump top-level variables onto the global object, every ES module has its own isolated scope. Helpers and constants remain private unless marked with export. ES modules also enable strict mode automatically.',
          'A module can offer named exports (any number per file) and at most one default export (often the primary function or class). Importers must match named exports by name—or rename them with as—while default imports can pick any local name.',
        ],
        table: {
          columns: ['Export syntax', 'Import syntax', 'Notes'],
          rows: [
            ['export let currency = "USD"', 'import { currency } from "./currency.js"', 'Exact name required'],
            ['export function setCurrency(c) {}', 'import { setCurrency as setCur } from "./currency.js"', 'Aliased with as'],
            ['export default function format(c) {}', 'import formatPrice from "./currency.js"', 'Importer picks any name'],
            ['(multiple exports)', 'import * as money from "./currency.js"', 'Namespace object (money.default, money.currency)'],
          ],
        },
        code: {
          label: 'Combining default and named imports',
          language: 'js',
          source: `// consumer.js (example usage of currency.js)
import format, { currency, setCurrency } from './currency.js'

console.log(currency)      // 'USD'
console.log(format(105))   // 'USD 1.05'
setCurrency('EUR')
console.log(currency)      // 'EUR'
console.log(format(999))   // 'EUR 9.99'`,
          explanation:
            'The default export format is imported without braces, while named exports currency and setCurrency are listed inside curly braces.',
          output: `USD
USD 1.05
EUR
EUR 9.99`,
        },
      },
      {
        heading: 'Live bindings vs copied snapshots',
        body: [
          'In CommonJS or plain variable assignment, copying a primitive gives you a frozen snapshot. ES module named imports are different: they are read-only live bindings that point straight to the exporter’s variable slot.',
          'If currency.js declares export let currency = "USD" and later updates currency = "INR" inside setCurrency, every importer reading currency sees "INR" immediately. By contrast, if an importer writes const saved = currency at startup, saved stays "USD" forever—a snapshot.',
        ],
        code: {
          label: 'Live binding updates vs stale local snapshot',
          language: 'js',
          source: `import { currency, setCurrency } from './currency.js'

const snapshot = currency // Copied once at startup
setCurrency('INR')

console.log('Live binding:', currency)
console.log('Snapshot copy:', snapshot)`,
          explanation:
            'Importers cannot reassign currency directly (it is read-only from outside), yet reading currency observes every update performed inside currency.js.',
          output: `Live binding: INR
Snapshot copy: USD`,
        },
      },
      {
        heading: 'Validating before mutation and formatting cents',
        body: [
          'A setter that accepts invalid data corrupts every consumer sharing the module. Always validate inputs before changing state. When a value falls outside an allowed set—like accepting only USD, EUR, and INR—throwing RangeError communicates the exact contract failure.',
          'To format integer cents safely as a string with two decimal places (keeping trailing zeros like 5.00 or 0.00), divide by 100 and call .toFixed(2). Note one architectural caveat: shared module state works cleanly in a single user’s browser tab, whereas on a server handling concurrent users you should pass currency explicitly as a function argument.',
        ],
        code: {
          label: 'Formatting cents with leading and trailing zeros',
          language: 'js',
          source: `function formatCents(currency, cents) {
  return currency + ' ' + (cents / 100).toFixed(2)
}

console.log(formatCents('USD', 0))
console.log(formatCents('USD', 105))
console.log(formatCents('INR', 500))`,
          explanation:
            'toFixed(2) always pads to two digits after the decimal point so 0 formats as "0.00" and 500 formats as "5.00".',
          output: `USD 0.00
USD 1.05
INR 5.00`,
        },
      },
    ],
    workedExample: {
      title: 'Publish a small ES module',
      scenario:
        'Two storefronts share currency.js. Consumers import currency (live binding starting at "USD"), setCurrency(code) (named export), and format(cents) (default export). Only USD, EUR, and INR are allowed; any other code must throw RangeError without changing currency.',
      steps: [
        {
          label: 'Export the live currency binding',
          detail:
            'Change let currency = "USD" to export let currency = "USD" so importers receive a live read-only view of the current code.',
          code: `let currency = 'USD'
export function setCurrency(code) {
  currency = code
}
export function format(cents) {
  return 'USD ' + cents
}`,
          language: 'js',
        },
        {
          label: 'Guard setCurrency before updating state',
          detail:
            'Check ["USD", "EUR", "INR"].includes(code). If false, throw new RangeError("Unsupported currency") before assigning currency = code.',
        },
        {
          label: 'Switch format to the default export',
          detail:
            'Change export function format to export default function format and read the live currency variable on every call.',
        },
        {
          label: 'Format cents as two-decimal currency',
          detail:
            'Return currency + " " + (cents / 100).toFixed(2) so 105 becomes "USD 1.05" and 0 becomes "USD 0.00".',
        },
      ],
      solution: {
        label: 'Complete currency.js module',
        language: 'js',
        source: `const SUPPORTED = ['USD', 'EUR', 'INR']

export let currency = 'USD'

export function setCurrency(code) {
  if (!SUPPORTED.includes(code)) {
    throw new RangeError('Unsupported currency')
  }
  currency = code
}

export default function format(cents) {
  return currency + ' ' + (cents / 100).toFixed(2)
}

console.log(format(105))
setCurrency('INR')
console.log(format(500))`,
      },
      result: 'Prints "USD 1.05" and then "INR 5.00". Calling setCurrency("XYZ") throws RangeError and leaves currency as "INR".',
    },
    mistakes: [
      {
        title: 'Mutating state before checking validity',
        why: 'If you assign currency = code before throwing, a bad call leaves the module broken.',
        wrong: `export function setCurrency(code) {
  currency = code
  if (!['USD', 'EUR', 'INR'].includes(code)) {
    throw new RangeError('Unsupported currency')
  }
}`,
        right: `export function setCurrency(code) {
  if (!['USD', 'EUR', 'INR'].includes(code)) {
    throw new RangeError('Unsupported currency')
  }
  currency = code
}`,
        language: 'js',
        fix: 'Validate inputs at the very top of the function before any assignment runs.',
      },
      {
        title: 'Exporting format as named when callers import it as default',
        why: 'import format from "./currency.js" looks specifically for the default export and fails if only a named export exists.',
        wrong: `export function format(cents) { /* ... */ }`,
        right: `export default function format(cents) { /* ... */ }`,
        language: 'js',
        fix: 'Match export default with default imports, and named exports with curly-brace imports.',
      },
    ],
    recap: [
      'Every ES module runs in its own strict-mode scope; only explicitly exported bindings are visible outside.',
      'Named imports require matching names (or aliases with as); default imports can choose any local identifier.',
      'Named ES module imports are read-only live bindings that reflect updates from the exporting module.',
      'Validate inputs with RangeError before mutating state so failures never leave partial corruption.',
      'For concurrent server requests, pass currency explicitly instead of mutating shared module-level state.',
    ],
    tasks: [
      {
        title: 'Add a reset and alias check',
        prompt:
          'Add a named export isSupported(code) to currency.js that returns a boolean without throwing, and reuse it inside setCurrency(code). Then write a consumer snippet that imports format as money and isSupported aliased as canUse.',
        steps: [
          'Export function isSupported(code) returning ["USD", "EUR", "INR"].includes(code).',
          'Update setCurrency to call if (!isSupported(code)) throw new RangeError(...).',
          'Write the import statement using default plus an aliased named import.',
          'Verify canUse("EUR") is true and canUse("GBP") is false.',
        ],
        expected: 'canUse("EUR") logs true, canUse("GBP") logs false, and money(250) logs "USD 2.50".',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `// currency.js
const SUPPORTED = ['USD', 'EUR', 'INR']
export let currency = 'USD'
export function isSupported(code) {
  return SUPPORTED.includes(code)
}
export function setCurrency(code) {
  if (!isSupported(code)) throw new RangeError('Unsupported currency')
  currency = code
}
export default function format(cents) {
  return currency + ' ' + (cents / 100).toFixed(2)
}

// app.js
// import money, { isSupported as canUse } from './currency.js'
console.log(isSupported('EUR'), isSupported('GBP'), format(250))`,
          note: 'Sharing one predicate keeps validation rules and UI checks consistent.',
        },
      },
    ],
    questions: [
      {
        question: 'A module exports let currency and later reassigns it inside setCurrency(). What does an importer reading currency see afterward?',
        options: [
          'Always the original value from when the module loaded',
          'The updated value, because ES module imports are live bindings',
          'undefined until the page refreshes',
          'A TypeError when reading the updated value',
        ],
        correct: 1,
        explanation:
          'Named ES module imports reference the exporter’s live binding directly. Only a separate local copy (like const c = currency) stays frozen as a snapshot.',
      },
      {
        question: 'What happens if a consumer writes currency = "EUR" directly outside currency.js?',
        options: [
          'It updates the module binding everywhere',
          'It updates only that file’s local copy',
          'It throws a TypeError because imported bindings are read-only to importers',
          'It silently does nothing',
        ],
        correct: 2,
        explanation:
          'Only the exporting module can reassign an exported let binding. Importers must call an exported setter function like setCurrency("EUR").',
      },
      {
        question: 'Why should setCurrency("XYZ") throw a RangeError before assigning currency = code?',
        options: [
          'To ensure the invalid code never corrupts the live currency state',
          'Because RangeError automatically reloads the module',
          'Because JavaScript forbids reassigning strings inside catch blocks',
          'To convert "XYZ" into "USD" automatically',
        ],
        correct: 0,
        explanation:
          'Checking the allowed list before writing guarantees an invalid input leaves the previous valid currency intact.',
      },
    ],
    nextPreview:
      'Now that you understand JavaScript modules, scope, and objects, Day 21 moves into the browser DOM—learning how to render untrusted user text safely without HTML injection.',
    xray: 'loop',
    xrayNote:
      'Replay Await a value in the visualizer and notice the pause between turns. A consumer reading a live module export after an await can observe updates made while it was suspended.',
  },
  {
    day: 21,
    title: 'Safe DOM rendering with textContent & replaceChildren',
    kind: 'Foundation',
    topics: ['DOM nodes vs HTML strings', 'XSS prevention', 'textContent', 'replaceChildren batching'],
    minutes: 20,
    overview:
      'When a user writes a comment like "Learn <b>bold</b> tags", your page should display those exact characters—not render bold text or execute hidden scripts. Treating untrusted text as HTML opens the door to Cross-Site Scripting (XSS), one of the most dangerous web vulnerabilities. In this lesson you will learn the difference between HTML parsing sinks and plain-text sinks, create elements safely, and swap whole lists in a single DOM update with replaceChildren.',
    objectives: [
      'Distinguish building DOM nodes explicitly from parsing untrusted HTML strings.',
      'Explain why innerHTML and insertAdjacentHTML create XSS risks with user-supplied data.',
      'Render plain text safely using document.createElement and textContent.',
      'Replace an element’s children in a single batched operation using replaceChildren.',
    ],
    prerequisites: 'Basic HTML structure and document.querySelector.',
    sections: [
      {
        heading: 'DOM nodes vs HTML strings',
        body: [
          'The browser turns HTML source into a live tree of objects called the DOM (Document Object Model). An HTML string is raw instructions for the HTML parser; a DOM node (like an <li> or text node) is an already-built object in that tree.',
          'When you concatenate user input into innerHTML or insertAdjacentHTML, you hand control of the HTML parser to the user. A harmless comment like "Learn <b>bold</b> tags" breaks your layout; a malicious comment like <img src="x" onerror="alert(1)"> runs arbitrary JavaScript in every visitor’s browser (Cross-Site Scripting, or XSS).',
        ],
        code: {
          label: 'Unsafe HTML string interpolation (do not do this)',
          language: 'js',
          source: `const list = document.querySelector('ul')
const message = 'Learn <b>bold</b> tags'

// DANGEROUS: parses message as HTML markup!
list.insertAdjacentHTML('beforeend', '<li>' + message + '</li>')
console.log(list.querySelector('b')?.textContent) // Found a <b> element!`,
          explanation:
            'Because the string passes through the HTML parser, the browser turns <b>bold</b> into a real element node instead of showing the angle brackets.',
          output: `bold`,
        },
      },
      {
        heading: 'Safe text sinks: createElement and textContent',
        body: [
          'The clean fix is to separate structure from data. You choose the element structure in code with document.createElement("li"), and you place the user’s characters inside with row.textContent = message.',
          'textContent never invokes the HTML parser. Angle brackets like < and >, ampersands, and quotes are stored verbatim as an inert text node. Even if a user pastes a full <script> tag, the browser merely renders those characters on screen.',
        ],
        code: {
          label: 'Structure via createElement, data via textContent',
          language: 'js',
          source: `const message = 'Learn <b>bold</b> tags'
const row = document.createElement('li')
row.textContent = message

console.log('childElementCount:', row.childElementCount)
console.log('textContent:', row.textContent)`,
          explanation:
            'Zero child elements were created inside <li>—only a single inert text node containing the literal characters.',
          output: `childElementCount: 0
textContent: Learn <b>bold</b> tags`,
        },
        points: [
          'Use textContent for all plain-text user content (names, comments, messages, search terms).',
          'If a product genuinely requires rich text, define an explicit allow-list and pass markup through a maintained sanitizer library.',
        ],
      },
      {
        heading: 'Batching updates cleanly with replaceChildren',
        body: [
          'Appending nodes one by one inside a loop touches the live DOM repeatedly, and naively adding rows again duplicates old entries. Instead, build detached <li> nodes in memory using .map() and swap them into the existing parent in one call with list.replaceChildren(...rows).',
          'replaceChildren clears the old children and inserts all new nodes in a single DOM mutation. Passing no arguments (list.replaceChildren()) empties the list cleanly. Best of all, the <ul> element itself stays in place, so any event listeners attached to it keep working.',
        ],
        code: {
          label: 'One mutation updates the entire list',
          language: 'js',
          source: `function renderItems(list, items) {
  const rows = items.map(text => {
    const li = document.createElement('li')
    li.textContent = text
    return li
  })
  list.replaceChildren(...rows)
}`,
          explanation:
            'Detached nodes are assembled first, then swapped into list atomically—producing exactly one childList mutation record.',
        },
      },
    ],
    workedExample: {
      title: 'Render comments as text',
      scenario:
        'A reader posted a tag example in a field-notes comment list, and the browser interpreted <b> as markup instead of showing the literal characters. Implement paint(list, messages) to render every comment as plain text and replace old rows in a single batch without replacing the <ul> element.',
      steps: [
        {
          label: 'Identify the HTML parsing sink',
          detail:
            'The starter code calls insertAdjacentHTML inside a loop—causing both HTML parsing (XSS risk) and duplicate incremental appends.',
          code: `export function paint(list, messages) {
  for (const message of messages) {
    list.insertAdjacentHTML('beforeend', '<li>' + message + '</li>')
  }
}`,
          language: 'js',
        },
        {
          label: 'Map each message to a detached li element',
          detail:
            'Inside messages.map(...), call document.createElement("li"), set row.textContent = message, and return row.',
        },
        {
          label: 'Swap children atomically',
          detail:
            'Call list.replaceChildren(...rows) once after the map completes. This handles empty arrays too (clearing the list cleanly).',
        },
      ],
      solution: {
        label: 'Safe batched paint function',
        language: 'js',
        source: `export function paint(list, messages) {
  const rows = messages.map(message => {
    const row = document.createElement('li')
    row.textContent = message
    return row
  })
  list.replaceChildren(...rows)
}

const list = document.querySelector('ul')
paint(list, ['Learn <b>bold</b> tags', 'A & B'])`,
      },
      result: 'The <ul> contains two <li> elements with literal text "Learn <b>bold</b> tags" and "A & B", zero nested <b> tags, and only one DOM mutation.',
    },
    mistakes: [
      {
        title: 'Appending directly with innerHTML +=',
        why: 'innerHTML += parses untrusted input as HTML, destroys existing DOM nodes/listeners inside the list, and forces the browser to re-parse everything on every loop step.',
        wrong: `for (const msg of messages) {
  list.innerHTML += '<li>' + msg + '</li>'
}`,
        right: `const rows = messages.map(msg => {
  const li = document.createElement('li')
  li.textContent = msg
  return li
})
list.replaceChildren(...rows)`,
        language: 'js',
        fix: 'Create nodes with createElement, fill them with textContent, and replace once with replaceChildren.',
      },
      {
        title: 'Forgetting to clear old items before re-rendering',
        why: 'Calling list.append(...rows) adds duplicates beneath the previous rows every time a new comment is submitted.',
        wrong: `list.append(...rows)`,
        right: `list.replaceChildren(...rows)`,
        language: 'js',
        fix: 'Use replaceChildren(...rows) when rendering the full current list so previous rows are replaced in one step.',
      },
    ],
    recap: [
      'HTML strings are parsed as markup and scripts; DOM nodes created explicitly separate structure from data.',
      'Never pass untrusted input into innerHTML or insertAdjacentHTML—it enables XSS.',
      'Assign plain text through textContent so characters like <, >, and & remain inert text.',
      'Build detached elements with document.createElement and swap them once with replaceChildren(...rows).',
      'replaceChildren keeps the parent container element and its attached event listeners intact.',
    ],
    tasks: [
      {
        title: 'Render structured comment cards safely',
        prompt:
          'Write renderNotes(container, notes) where each note is { author, body }. For each note, create an <article> containing a <strong> for author and a <p> for body, using only createElement, textContent, append, and replaceChildren.',
        steps: [
          'Map each note to a detached <article> element.',
          'Create <strong> and set its textContent to note.author; create <p> and set its textContent to note.body.',
          'Attach both with article.append(authorEl, bodyEl).',
          'Update container with container.replaceChildren(...cards) and test with author "<script>x</script>".',
        ],
        expected: 'All markup characters render literally, and calling renderNotes twice leaves no duplicate cards.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function renderNotes(container, notes) {
  const cards = notes.map(note => {
    const article = document.createElement('article')
    const author = document.createElement('strong')
    author.textContent = note.author
    const body = document.createElement('p')
    body.textContent = note.body
    article.append(author, body)
    return article
  })
  container.replaceChildren(...cards)
}`,
          note: 'Even multiple nested elements stay completely immune to HTML injection when every data field goes into textContent.',
        },
      },
    ],
    questions: [
      {
        question: 'Assigning "<b>Hi</b>" to element.textContent creates what inside the DOM?',
        options: [
          'A bold <b> element containing "Hi"',
          'A text node containing the literal characters "<b>Hi</b>"',
          'An empty element because tags are stripped',
          'A SyntaxError in strict mode',
        ],
        correct: 1,
        explanation:
          'textContent bypasses the HTML parser completely and stores the exact string as a plain text node.',
      },
      {
        question: 'Why is list.replaceChildren(...rows) better than calling list.appendChild(row) inside a loop after clearing?',
        options: [
          'replaceChildren automatically sanitizes raw HTML strings',
          'It replaces all old children and inserts all new ones in one single DOM update',
          'appendChild cannot insert <li> elements',
          'replaceChildren works only on empty lists',
        ],
        correct: 1,
        explanation:
          'Building detached nodes and calling replaceChildren once keeps the <ul> intact and triggers only one childList mutation.',
      },
      {
        question: 'Which property or method poses an XSS risk when passed raw user comments?',
        options: [
          'document.createTextNode(comment)',
          'row.textContent = comment',
          'list.insertAdjacentHTML("beforeend", "<li>" + comment + "</li>")',
          'document.createElement("li")',
        ],
        correct: 2,
        explanation:
          'insertAdjacentHTML parses its string argument as HTML, allowing injected tags and event handlers to enter the DOM.',
      },
    ],
    nextPreview:
      'Next, in Day 22, you will handle clicks on dynamically rendered lists without attaching listeners to every single row—using event bubbling and delegation.',
    xray: 'dom',
    xrayNote:
      'Toggle between text and markup in the DOM visualizer and click the sample. Notice how inserting an extra element changes the DOM tree and where click events originate.',
  },
  {
    day: 22,
    title: 'DOM events, bubbling, delegation & closest',
    kind: 'Concept',
    topics: ['Event phases', 'target vs currentTarget', 'Event delegation', 'closest() & cleanup'],
    minutes: 22,
    overview:
      'When your app adds new list rows dynamically, listeners attached at page load never cover the new buttons. Worse, clicking an icon inside a button makes event.target the inner icon instead of the button. Event delegation solves both problems by placing one listener on a stable parent element and letting clicks bubble up. Today you will learn the three event phases, match controls reliably with closest(), and clean up listeners cleanly.',
    objectives: [
      'Trace an event through the capture, target, and bubble phases.',
      'Distinguish event.target (originating node) from event.currentTarget (listener owner).',
      'Implement event delegation using closest() and a container contains() boundary check.',
      'Retain the listener function reference so removeEventListener can detach it cleanly.',
    ],
    prerequisites: 'Day 18 function references and Day 21 DOM elements.',
    sections: [
      {
        heading: 'Capture, target, and bubble phases',
        body: [
          'A click on a nested <span> inside a <button> inside an <li> inside a <ul> does not happen only on that span. The browser dispatches the event in three phases: capture (traveling down from document to the target), target (arriving at the clicked node), and bubble (traveling back upward through ancestors).',
          'By default, addEventListener listens during the bubble phase (and target). That means a single click listener on the <ul> receives clicks from every current and future child inside it.',
        ],
        table: {
          columns: ['Property / Phase', 'What it is', 'Example clicking <span> inside <button>'],
          rows: [
            ['Capture phase', 'Root → down to parent of target', 'document → ul → li → button'],
            ['Target phase', 'Event hits the exact clicked node', '<span>'],
            ['Bubble phase', 'Target → back up to root', 'button → li → ul → document'],
            ['event.target', 'Deepest element where event began', '<span> (stays fixed as it bubbles)'],
            ['event.currentTarget', 'Element whose listener is running right now', '<ul> (changes per listener)'],
          ],
        },
      },
      {
        heading: 'Event delegation and matching nested icons with closest()',
        body: [
          'When a user clicks the "×" <span> inside <button data-remove>Remove <span>×</span></button>, event.target is the <span>, not the button. Calling event.target.parentElement.remove() would delete only the button text or break on nested markup.',
          'Element.closest(selector) walks upward from event.target—starting with itself—and returns the first ancestor matching the selector (or null). Pairing closest("button[data-remove]") with a list.contains(button) check guarantees the matched button actually lives inside our delegated list.',
        ],
        code: {
          label: 'One delegated listener handles icons and future rows',
          language: 'js',
          source: `function handle(event) {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest('button[data-remove]')
  if (!button || !list.contains(button)) return
  button.closest('li')?.remove()
}`,
          explanation:
            'Whether the user clicks the button label or the nested <span>×</span>, closest finds button[data-remove], verifies it belongs to list, and removes only its nearest <li>.',
        },
        points: [
          'Be specific with selectors (button[data-remove]) so unrelated buttons inside the row never trigger deletion.',
          'Checking list.contains(button) prevents accidentally matching an outer ancestor above the list itself.',
          'Optional chaining button.closest("li")?.remove() avoids throwing if no wrapping <li> exists.',
        ],
      },
      {
        heading: 'Returning a cleanup function with removeEventListener',
        body: [
          'When mounting a listener onto a list, components should return a dispose/cleanup function so the caller can turn off behavior when the view unmounts or is replaced. To remove a listener, removeEventListener must receive the exact same event type and function reference passed to addEventListener.',
          'Avoid overwriting button.onclick or passing inline anonymous arrows directly into addEventListener if you will ever need to detach them later. Name the handler function inside connect(list) so both addEventListener and the returned cleanup arrow share that reference.',
        ],
        code: {
          label: 'Named handler shared by setup and cleanup',
          language: 'js',
          source: `function attachLogger(list) {
  function onClick(event) {
    console.log('Target:', event.target.tagName, 'Owner:', event.currentTarget.tagName)
  }
  list.addEventListener('click', onClick)
  return () => list.removeEventListener('click', onClick)
}`,
          explanation:
            'Calling the returned function detaches the exact onClick reference from list without touching any other listeners.',
        },
      },
    ],
    workedExample: {
      title: 'Delegate actions on a changing list',
      scenario:
        'A task list adds rows dynamically after page load. Currently only the first button has a handler, clicking its nested <span>×</span> deletes the wrong node, and cleanup does nothing. Fix connect(list) using event delegation.',
      steps: [
        {
          label: 'Diagnose why dynamic rows and icons break',
          detail:
            'The starter loops over querySelectorAll("button") once at startup, misses future rows, calls e.target.parentElement.remove(), and returns an empty cleanup.',
          code: `export function connect(list) {
  for (const button of list.querySelectorAll('button')) {
    button.onclick = e => e.target.parentElement.remove()
  }
  return () => {}
}`,
          language: 'js',
        },
        {
          label: 'Attach one click listener to the stable list',
          detail:
            'Define a named function handle(event) and call list.addEventListener("click", handle). Because list exists before and after rows change, future rows work automatically.',
        },
        {
          label: 'Match button[data-remove] safely with closest()',
          detail:
            'Find const button = event.target.closest("button[data-remove]"). Guard with button && list.contains(button) before calling button.closest("li")?.remove().',
        },
        {
          label: 'Return a real cleanup function',
          detail:
            'Return () => list.removeEventListener("click", handle) so callers can dispose of the listener cleanly.',
        },
      ],
      solution: {
        label: 'Delegated connect(list) with cleanup',
        language: 'js',
        source: `export function connect(list) {
  function handle(event) {
    if (!(event.target instanceof Element)) return
    const button = event.target.closest('button[data-remove]')
    if (button && list.contains(button)) {
      button.closest('li')?.remove()
    }
  }
  list.addEventListener('click', handle)
  return () => list.removeEventListener('click', handle)
}

const list = document.querySelector('ul')
const disconnect = connect(list)
// Later, when tearing down:
// disconnect()`,
      },
      result: 'Clicking either the button text or its inner <span>×</span> removes the entire <li>—even on rows added later. Other buttons are ignored, and disconnect() stops further removals.',
    },
    mistakes: [
      {
        title: 'Using event.target directly without closest()',
        why: 'When a button contains an icon or <span>, event.target is that inner element rather than the button itself.',
        wrong: `if (event.target.matches('button[data-remove]')) {
  event.target.parentElement.remove()
}`,
        right: `const button = event.target.closest('button[data-remove]')
if (button && list.contains(button)) button.closest('li')?.remove()`,
        language: 'js',
        fix: 'Use closest() to walk up from nested child elements to the interactive button and its containing row.',
      },
      {
        title: 'Using an inline anonymous arrow for both add and remove',
        why: 'Two identical-looking arrow expressions create two distinct function references, so removeEventListener does nothing.',
        wrong: `list.addEventListener('click', e => handle(e))
return () => list.removeEventListener('click', e => handle(e))`,
        right: `function handle(e) { /* ... */ }
list.addEventListener('click', handle)
return () => list.removeEventListener('click', handle)`,
        language: 'js',
        fix: 'Declare a named handler once and pass that exact reference to both addEventListener and removeEventListener.',
      },
    ],
    recap: [
      'DOM events travel through capture, target, and bubble phases.',
      'event.target is where the event started; event.currentTarget is the element whose listener is running.',
      'Event delegation puts one listener on a stable ancestor to handle dynamic child rows added later.',
      'Use closest(selector) plus container.contains(match) to handle nested icons and enforce boundaries.',
      'Save the handler function reference so removeEventListener can detach it during cleanup.',
    ],
    tasks: [
      {
        title: 'Add a toggle-done action to the same delegated listener',
        prompt:
          'Extend connect(list) so clicking any button[data-toggle] toggles the class "done" on its containing <li>, while button[data-remove] continues deleting the row. Ignore all other clicks.',
        steps: [
          'Check for button[data-remove] first and remove its nearest <li>.',
          'Otherwise check event.target.closest("button[data-toggle]") inside list.',
          'Call toggleBtn.closest("li")?.classList.toggle("done").',
          'Keep both behaviors inside the single delegated handle function so disconnect() removes everything at once.',
        ],
        expected: 'Clicking toggle flips class "done" on the row (even on nested text), remove deletes it, and other buttons do nothing.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function connect(list) {
  function handle(event) {
    if (!(event.target instanceof Element)) return
    const removeBtn = event.target.closest('button[data-remove]')
    if (removeBtn && list.contains(removeBtn)) {
      removeBtn.closest('li')?.remove()
      return
    }
    const toggleBtn = event.target.closest('button[data-toggle]')
    if (toggleBtn && list.contains(toggleBtn)) {
      toggleBtn.closest('li')?.classList.toggle('done')
    }
  }
  list.addEventListener('click', handle)
  return () => list.removeEventListener('click', handle)
}`,
          note: 'One delegated listener can coordinate any number of row actions cleanly through data attributes.',
        },
      },
    ],
    questions: [
      {
        question: 'A <span> inside a <button> inside a <ul> is clicked. In a click listener on the <ul>, what is event.target?',
        options: [
          'The <ul> element',
          'The <button> element',
          'The inner <span> element where the click started',
          'document.body',
        ],
        correct: 2,
        explanation:
          'event.target always points to the deepest element that originated the event. event.currentTarget points to the <ul> owning the running listener.',
      },
      {
        question: 'Why does event delegation work for rows appended after connect(list) ran?',
        options: [
          'querySelectorAll automatically updates event listeners on new elements',
          'Clicks bubble up from the new rows to the already-listening ancestor <ul>',
          'append() copies click handlers from sibling rows',
          'closest() scans the entire page every second',
        ],
        correct: 1,
        explanation:
          'Because the listener sits on the stable parent <ul>, clicks on newly added children bubble straight through it.',
      },
      {
        question: 'What is the purpose of list.contains(button) after calling event.target.closest("button[data-remove]")?',
        options: [
          'It scrolls the button into view',
          'It checks that the matched button is inside the delegated list rather than an outer ancestor',
          'It prevents double-clicking',
          'It removes the button’s text content',
        ],
        correct: 1,
        explanation:
          'closest() walks all the way up to <html>, so checking list.contains(button) enforces the boundary of your component.',
      },
    ],
    nextPreview:
      'Next, in Day 23, you will handle form submissions cleanly—learning why submit beats button click handlers, how preventDefault differs from stopPropagation, and how to validate numbers accessibly.',
    xray: 'dom',
    xrayNote:
      'In the DOM visualizer, delegate to main and click the button. Then turn on Stop at target to see why ancestor listeners stop receiving bubbled clicks.',
  },
  {
    day: 23,
    title: 'Form submit events, preventDefault & validation',
    kind: 'Concept',
    topics: ['submit event', 'preventDefault vs stopPropagation', 'Number.isInteger', 'Accessible feedback'],
    minutes: 20,
    overview:
      'Attaching validation logic to a button’s click event is a classic mistake: pressing Enter inside a text input submits the form directly and skips the button handler completely. The form’s submit event captures every way a user submits. Today you will cancel native page navigation with preventDefault(), catch tricky JavaScript string-to-number conversions like parseInt("4seats"), and announce clear validation feedback with aria-invalid and <output aria-live="polite">.',
    objectives: [
      'Explain why listening for submit on <form> covers both button clicks and keyboard Enter.',
      'Distinguish event.preventDefault() (canceling default action) from event.stopPropagation() (stopping bubbling).',
      'Validate whole numbers strictly with Number() and Number.isInteger() instead of parseInt().',
      'Report invalid state and recovery feedback accessibly using aria-invalid and an <output> live region.',
    ],
    prerequisites: 'Day 22 DOM events and bubbling.',
    sections: [
      {
        heading: 'Listen for submit on the form, not click on the button',
        body: [
          'A form can be submitted in several ways: clicking a submit button, pressing Enter in an input field, or calling form.requestSubmit() in code or tests. All of them fire the submit event on the <form> element.',
          'Without canceling the default behavior, submitting a form navigates the browser and reloads the page. Calling event.preventDefault() stops that navigation while letting the event continue bubbling normally—unlike event.stopPropagation(), which stops listeners higher up the DOM from running but does NOT stop navigation.',
        ],
        code: {
          label: 'Handling every submission path in one listener',
          language: 'js',
          source: `const form = document.querySelector('form')
form.addEventListener('submit', event => {
  event.preventDefault() // Cancels page reload; event still bubbles
  console.log('Handled submit cleanly')
})`,
          explanation:
            'Whether the user clicks Reserve or presses Enter inside the Seats field, this single listener runs and prevents the page reload.',
        },
        points: [
          'preventDefault() cancels the browser’s built-in action (navigation, following a link, toggling a checkbox).',
          'stopPropagation() stops the event from bubbling to ancestor listeners; it does NOT cancel navigation.',
        ],
      },
      {
        heading: 'Converting strings strictly: Number() + Number.isInteger()',
        body: [
          'Every form input delivers its value as a string, even when inputmode="numeric" or type="number". Reaching for parseInt(field.value) introduces subtle bugs because parseInt stops reading at the first non-digit character and silently truncates decimals.',
          'Using Number(field.value) followed by Number.isInteger(n) catches every bad format. Notice one edge case with Number(): Number("") evaluates to 0! Checking a lower bound of n >= 1 rejects empty strings too (and for ranges allowing 0, check field.value.trim() !== "" explicitly).',
        ],
        table: {
          columns: ['Input string', 'parseInt(v)', 'Number(v)', 'Number.isInteger(n) && n >= 1 && n <= 8'],
          rows: [
            ['"" (empty)', 'NaN', '0', 'false (caught by n >= 1)'],
            ['"0"', '0', '0', 'false'],
            ['"1.2"', '1 (WRONG!)', '1.2', 'false'],
            ['"4seats"', '4 (WRONG!)', 'NaN', 'false'],
            ['"2"', '2', '2', 'true'],
            ['"8"', '8', '8', 'true'],
            ['"9"', '9', '9', 'false'],
          ],
        },
      },
      {
        heading: 'Accessible validation state and recovery',
        body: [
          'A good form explains what to fix and clears the error as soon as the user corrects it. Set aria-invalid="true" on the field when validation fails, and reset it to "false" (or remove the attribute) on success so screen readers know the input is now valid.',
          'Pairing <output aria-live="polite"></output> with textContent updates announces "Choose 1 to 8" or "Reserved 2" politely to assistive technology without hijacking keyboard focus away from the input. Always remember to mirror critical rules—like room capacity—on the server as well.',
        ],
        code: {
          label: 'Updating aria-invalid and live output together',
          language: 'js',
          source: `function validateSeats(field, output) {
  const n = Number(field.value)
  const valid = Number.isInteger(n) && n >= 1 && n <= 8
  field.setAttribute('aria-invalid', String(!valid))
  output.textContent = valid ? 'Reserved ' + n : 'Choose 1 to 8'
  return valid
}`,
          explanation:
            'Every submission explicitly updates both aria-invalid and the live region text, guaranteeing errors clear cleanly on the first valid retry.',
        },
      },
    ],
    workedExample: {
      title: 'Validate a booking at submit time',
      scenario:
        'A meeting room booking form accepts 1 to 8 whole seats. The starter attaches validation to button.onclick and trusts parseInt(field.value), letting keyboard users bypass validation and letting "1.2" or "4seats" slip through.',
      steps: [
        {
          label: 'Inspect the broken click handler',
          detail:
            'In the starter, pressing Enter skips validation and parseInt silently accepts fractional and trailing-text strings.',
          code: `form.querySelector('button').onclick = () => {
  result.textContent = 'Reserved ' + parseInt(field.value)
}`,
          language: 'js',
        },
        {
          label: 'Switch to form.onsubmit and call preventDefault()',
          detail:
            'Handle submit on the <form> itself and cancel native navigation right away with event.preventDefault().',
        },
        {
          label: 'Validate whole numbers from 1 to 8',
          detail:
            'Compute const n = Number(field.value) and const valid = Number.isInteger(n) && n >= 1 && n <= 8. (For non-blank zero-allowed forms, also check field.value.trim() !== "".)',
        },
        {
          label: 'Mirror validity into aria-invalid and output',
          detail:
            'Set field.setAttribute("aria-invalid", String(!valid)) and write "Reserved " + n on success or "Choose 1 to 8" on failure.',
        },
      ],
      solution: {
        label: 'Complete accessible form validation',
        language: 'js',
        source: `const form = document.querySelector('form')
const field = form.elements.seats
const result = form.querySelector('output')

form.onsubmit = event => {
  event.preventDefault()
  const n = Number(field.value)
  const valid = Number.isInteger(n) && n >= 1 && n <= 8
  field.setAttribute('aria-invalid', String(!valid))
  result.textContent = valid ? 'Reserved ' + n : 'Choose 1 to 8'
}`,
      },
      result: 'Empty strings, 0, 1.2, 9, and "4seats" show "Choose 1 to 8" with aria-invalid="true"; 1, 2, and 8 show "Reserved N" and clear aria-invalid to "false".',
    },
    mistakes: [
      {
        title: 'Using parseInt() for strict whole-number validation',
        why: 'parseInt("1.9") returns 1 and parseInt("4seats") returns 4, silently accepting invalid user input.',
        wrong: `const n = parseInt(field.value, 10)
const valid = n >= 1 && n <= 8`,
        right: `const n = Number(field.value)
const valid = Number.isInteger(n) && n >= 1 && n <= 8`,
        language: 'js',
        fix: 'Convert the entire string with Number() and confirm wholeness with Number.isInteger().',
      },
      {
        title: 'Calling stopPropagation() expecting to block page reload',
        why: 'stopPropagation() only halts bubbling to ancestor listeners; the browser still executes the form’s default submit navigation.',
        wrong: `form.onsubmit = event => {
  event.stopPropagation() // Page still reloads!
}`,
        right: `form.onsubmit = event => {
  event.preventDefault()
}`,
        language: 'js',
        fix: 'Call event.preventDefault() to cancel default browser actions.',
      },
      {
        title: 'Forgetting to clear aria-invalid on success',
        why: 'If you only set aria-invalid="true" inside the error branch, screen readers keep announcing the field as invalid after the user fixes it.',
        wrong: `if (!valid) field.setAttribute('aria-invalid', 'true')`,
        right: `field.setAttribute('aria-invalid', String(!valid))`,
        language: 'js',
        fix: 'Update aria-invalid on every submission in both the valid and invalid branches.',
      },
    ],
    recap: [
      'Attach validation to the form’s submit event so both clicks and pressing Enter are covered.',
      'event.preventDefault() cancels navigation; event.stopPropagation() only stops bubbling.',
      'Form inputs always provide strings—convert with Number() and validate with Number.isInteger().',
      'Update aria-invalid on every submit and announce messages through <output aria-live="polite">.',
      'Always repeat important booking or business-rule validation on the server.',
    ],
    tasks: [
      {
        title: 'Handle a range that includes zero',
        prompt:
          'Write a helper isValidCount(raw, min, max) that rejects blank or whitespace-only strings ("   ") even when min is 0, rejects decimals and trailing letters, and accepts integers in [min, max].',
        steps: [
          'Trim the raw string first and return false if trimmed === "".',
          'Convert trimmed with Number(trimmed).',
          'Return Number.isInteger(n) && n >= min && n <= max.',
          'Test with ("", 0, 5), ("   ", 0, 5), ("0", 0, 5), ("2.5", 0, 5), and ("3x", 0, 5).',
        ],
        expected: 'Only "0" returns true; empty, whitespace, decimal, and mixed-character inputs return false.',
        reference: {
          label: 'Reference solution',
          language: 'js',
          source: `function isValidCount(raw, min, max) {
  const trimmed = raw.trim()
  if (trimmed === '') return false
  const n = Number(trimmed)
  return Number.isInteger(n) && n >= min && n <= max
}

console.log(isValidCount('', 0, 5))     // false
console.log(isValidCount('   ', 0, 5))  // false
console.log(isValidCount('0', 0, 5))    // true
console.log(isValidCount('2.5', 0, 5))  // false
console.log(isValidCount('3x', 0, 5))   // false`,
          note: 'Because Number("") and Number("   ") both return 0, checking trimmed === "" is essential whenever 0 is a valid value.',
        },
      },
    ],
    questions: [
      {
        question: 'Does calling event.preventDefault() inside a submit handler stop the event from bubbling to parent elements?',
        options: [
          'Yes, it blocks all listeners higher up the DOM',
          'No, it only cancels the default browser action; stopPropagation controls bubbling',
          'Yes, but only for keyboard Enter submissions',
          'No, it cancels only click events',
        ],
        correct: 1,
        explanation:
          'Default action cancellation (preventDefault) and event propagation (stopPropagation) are independent mechanisms.',
      },
      {
        question: 'Why does parseInt("4seats") fail as a strict validator for a seat count?',
        options: [
          'parseInt throws a SyntaxError on letters',
          'parseInt always returns 0 for mixed strings',
          'parseInt stops at the first non-digit character and returns 4',
          'parseInt converts numbers into strings',
        ],
        correct: 2,
        explanation:
          'parseInt parses only the leading numeric prefix, silently ignoring "seats". Number("4seats") returns NaN so Number.isInteger catches it.',
      },
      {
        question: 'What does <output aria-live="polite"> do when you assign output.textContent = "Choose 1 to 8"?',
        options: [
          'It reloads the form automatically',
          'It moves keyboard focus away from the input field',
          'It politely announces the updated validation feedback to screen readers',
          'It prevents the user from submitting again',
        ],
        correct: 2,
        explanation:
          'A polite live region lets assistive technology read the error or success status once the user pauses, without stealing focus.',
      },
    ],
    nextPreview:
      'Next, in Day 24, you move into asynchronous JavaScript—learning how Promises track future outcomes, how chaining works, and how to stop errors from disappearing silently.',
    xray: 'dom',
    xrayNote:
      'Click the sample checkbox with Stop at target enabled, then toggle preventing the default action. Compare which switch changes bubbling versus which stops the checkbox itself.',
  },
]

import type { HandbookChapter } from '../types'

export const jsAsync: HandbookChapter[] = [
  {
    slug: 'asynchronous-javascript',
    order: 63,
    part: 'javascript',
    title: 'Asynchronous JavaScript',
    pages: 'pp. 229–232',
    summary:
      'Learn how single-threaded JavaScript stays responsive using timers, Web/Node APIs, the microtask and task queues, and the event loop.',
    relatedDays: [28],
    difficulty: 'Intermediate',
    readMinutes: 7,
    objectives: [
      'Distinguish synchronous top-to-bottom execution from asynchronous scheduled work.',
      'Trace how the Call Stack, Web/Node APIs, Microtask Queue, Task Queue, and Event Loop work together.',
      'Predict exact log order when synchronous code, Promise microtasks, and `setTimeout` tasks run together.',
      'Explain why `setTimeout(fn, 0)` does not execute immediately before synchronous lines or microtasks.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'JavaScript executes on a **single thread** — it has one Call Stack and can only run one statement at a time. Even so, web apps smoothly wait for timers, listen for clicks, and fetch API data without freezing the screen. That responsiveness comes from **asynchronous scheduling**: slow waiting happens outside the Call Stack, while JavaScript stays free to keep running.',
      },
      { type: 'h3', text: 'Synchronous Execution' },
      {
        type: 'p',
        text: 'By default, JavaScript runs **synchronously** from top to bottom. Each line must finish before the next line starts.',
      },
      {
        type: 'code',
        label: 'Synchronous top-to-bottom logs',
        language: 'js',
        source: `console.log("A");
console.log("B");
console.log("C");`,
        output: 'A\nB\nC',
        explanation:
          'Each `console.log` runs directly on the Call Stack in source order, so `"A"`, `"B"`, and `"C"` always appear sequentially.',
        run: {
          mode: 'js',
          js: `console.log("A");
console.log("B");
console.log("C");`,
        },
      },
      { type: 'h3', text: 'Asynchronous Execution with `setTimeout`' },
      {
        type: 'p',
        text: 'When you schedule work with `setTimeout`, JavaScript does **not** pause on that line to count down the clock. It hands the timer off and moves straight to the next statement.',
      },
      {
        type: 'code',
        label: 'Non-blocking timer with setTimeout',
        language: 'js',
        source: `console.log("A");

setTimeout(() => {
  console.log("B");
}, 1000);

console.log("C");`,
        output: 'A\nC\nB',
        explanation:
          '`"A"` runs first, the 1-second timer is delegated to the runtime, and `"C"` runs right away. Only after the Call Stack is empty and the timer expires does `"B"` print (~1 second later).',
        run: {
          mode: 'js',
          js: `console.log("A");

setTimeout(() => {
  console.log("B");
}, 1000);

console.log("C");`,
        },
      },
      { type: 'h3', text: 'How the Event Loop Coordinates Async Work' },
      {
        type: 'p',
        text: 'Every JavaScript runtime (browser or Node.js) pairs the single-threaded engine with background APIs and queues. When JavaScript encounters `setTimeout`, four steps happen:',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          'The engine hands the timer and its delay to the **browser Web APIs** (or **Node.js APIs**).',
          'JavaScript continues executing the remaining synchronous code on the **Call Stack** without waiting.',
          'Once the timer finishes, its callback is placed into the **Task Queue** (also called the macrotask queue).',
          'The **Event Loop** waits until the Call Stack is empty, drains the **Microtask Queue** first, and then pushes the next ready task onto the Call Stack.',
        ],
      },
      {
        type: 'diagram',
        id: 'event-loop',
        caption:
          'How the Call Stack, Web APIs, Microtask Queue, and Task Queue coordinate asynchronous JavaScript.',
      },
      { type: 'h3', text: 'Microtasks vs Tasks (Priority Order)' },
      {
        type: 'p',
        text: 'Not all async callbacks wait in the same line. **Promise** callbacks (`then`, `catch`, `finally`, and the code after `await`) go into the **Microtask Queue**, which has **higher priority** than the **Task Queue** used by `setTimeout`.',
      },
      {
        type: 'table',
        columns: ['Execution Area', 'What Runs Here', 'Priority'],
        rows: [
          ['Call Stack', 'Top-level statements and active function calls', '1st — runs completely before any queue is checked'],
          ['Microtask Queue', 'Promise `.then()` / `.catch()` / `.finally()`, code after `await`', '2nd — drained entirely after the stack clears'],
          ['Task Queue (Macrotasks)', '`setTimeout`, `setInterval`, DOM click/input events', '3rd — one task runs per event loop turn'],
        ],
      },
      {
        type: 'code',
        label: 'Promise microtask vs setTimeout(0) macrotask',
        language: 'js',
        source: `console.log("1. Sync start");

setTimeout(() => {
  console.log("4. Timeout (task queue)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Promise (microtask queue)");
});

console.log("2. Sync end");`,
        output:
          '1. Sync start\n2. Sync end\n3. Promise (microtask queue)\n4. Timeout (task queue)',
        explanation:
          'Even though `setTimeout(..., 0)` is written above `Promise.resolve().then(...)`, synchronous logs run first (`1`, `2`), the Microtask Queue drains next (`3`), and the Task Queue runs last (`4`).',
        run: {
          mode: 'js',
          js: `console.log("1. Sync start");

setTimeout(() => {
  console.log("4. Timeout (task queue)");
}, 0);

Promise.resolve().then(() => {
  console.log("3. Promise (microtask queue)");
});

console.log("2. Sync end");`,
        },
      },
      {
        type: 'note',
        label: 'About setTimeout(fn, 0)',
        text: 'Passing `0` ms does **not** mean "run right now." It means "wait at least 0 ms before queueing this callback in the Task Queue." Synchronous code and every pending microtask still finish first.',
      },
      { type: 'h3', text: 'Everyday Analogy: Cooking Dinner' },
      {
        type: 'p',
        text: 'Think of asynchronous JavaScript like preparing a meal in one kitchen:',
      },
      {
        type: 'list',
        items: [
          'You put rice on the stove and start a timer (handing the waiting to a background API).',
          'You keep chopping vegetables instead of staring at the pot (running synchronous lines on the Call Stack).',
          'When the timer rings, you finish the cut in your hand and then check the rice (the Event Loop picks up the callback once the stack is free).',
        ],
      },
      { type: 'h3', text: 'Another Delay Example' },
      {
        type: 'p',
        text: 'Even with a 2-second timer, `"End"` prints immediately after `"Start"` because JavaScript never stalls while waiting for the clock.',
      },
      {
        type: 'code',
        label: 'Two-second non-blocking delay',
        language: 'js',
        source: `console.log("Start");

setTimeout(() => {
  console.log("Waiting over");
}, 2000);

console.log("End");`,
        output: 'Start\nEnd\nWaiting over',
        explanation:
          'Both synchronous logs finish immediately; `"Waiting over"` appears roughly 2 seconds later once the timer callback enters the Task Queue and the Event Loop runs it.',
        run: {
          mode: 'js',
          js: `console.log("Start");

setTimeout(() => {
  console.log("Waiting over");
}, 2000);

console.log("End");`,
        },
      },
      { type: 'h3', text: 'Why Async Matters in Real Applications' },
      {
        type: 'list',
        items: [
          '**Responsive UI:** Buttons, scrolling, and typing keep working while background work runs.',
          '**Smooth network requests:** Fetching API data or loading images does not freeze the browser tab.',
          '**Accurate scheduling:** Animations, debounced search bars, and countdown timers share one thread cleanly.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'js',
        wrong: `console.log("First");
setTimeout(() => console.log("Second"), 0);
console.log("Third");
// Expecting: First, Second, Third`,
        right: `console.log("First");
setTimeout(() => console.log("Second"), 0);
console.log("Third");
// Actual: First, Third, Second`,
        why: 'A `0` ms delay only schedules the callback in the Task Queue; it never interrupts the synchronous code currently on the Call Stack.',
      },
      {
        language: 'js',
        wrong: `const end = Date.now() + 2000;
while (Date.now() < end) {}
console.log("Done waiting");`,
        right: `setTimeout(() => {
  console.log("Done waiting");
}, 2000);`,
        why: 'A busy-wait `while` loop locks up the single main thread so clicks, rendering, and pending callbacks cannot run. Use `setTimeout` or Promises instead.',
      },
    ],
    bestPractices: [
      'Never block the Call Stack with long synchronous loops or busy-wait timers — offload delays to `setTimeout`, Promises, or async APIs.',
      'Save the timer ID returned by `setTimeout` or `setInterval` whenever a user action might cancel it with `clearTimeout` / `clearInterval`.',
      'Reason about execution order using the three tiers: **Call Stack → Microtask Queue → Task Queue**.',
      'Treat timer delays as *minimum* waits, not exact real-time guarantees — heavy main-thread work can delay a ready callback.',
    ],
    practice: [
      {
        title: 'Predict the Event Loop Output',
        language: 'js',
        prompt:
          'Write a snippet that logs `"Sync 1"`, schedules a `setTimeout(..., 0)` logging `"Task"`, queues a `Promise.resolve().then(...)` that logs `"Micro 1"` and returns `"Micro 2"` into a second `.then()`, and finishes with `"Sync 2"`. Predict the exact order before running it.',
        hint: 'Remember: the Microtask Queue drains completely — including newly queued chained `.then()` callbacks — before the Event Loop takes one task from the Task Queue.',
        solution: `console.log("Sync 1");

setTimeout(() => {
  console.log("Task");
}, 0);

Promise.resolve()
  .then(() => {
    console.log("Micro 1");
    return "Micro 2";
  })
  .then((msg) => {
    console.log(msg);
  });

console.log("Sync 2");
// Output: Sync 1, Sync 2, Micro 1, Micro 2, Task`,
      },
      {
        title: 'Cancel a Scheduled Timer',
        language: 'js',
        prompt:
          'Schedule a reminder with `setTimeout` for 1500 ms that logs `"Reminder sent"`, then cancel it after 500 ms using `clearTimeout` and log `"Reminder cancelled"`.',
        hint: 'Store the return value of the first `setTimeout` in a `const timerId` and pass it into `clearTimeout(timerId)`.',
        solution: `const timerId = setTimeout(() => {
  console.log("Reminder sent");
}, 1500);

setTimeout(() => {
  clearTimeout(timerId);
  console.log("Reminder cancelled");
}, 500);`,
      },
    ],
    quiz: [
      {
        question: 'Which statement runs second in: `console.log("A"); setTimeout(() => console.log("B"), 0); Promise.resolve().then(() => console.log("C")); console.log("D");`?',
        options: ['`"B"`', '`"C"`', '`"D"`', '`"A"` and `"B"` run simultaneously'],
        correct: 2,
        explanation:
          'All synchronous Call Stack statements finish before any queue runs, so `"A"` logs first and `"D"` logs second (followed by microtask `"C"` and task `"B"`).',
      },
      {
        question: 'Why does a Promise `.then()` callback run before a `setTimeout(..., 0)` callback?',
        options: [
          'Promises run on a separate CPU thread by default',
          'Promise callbacks enter the Microtask Queue, which drains before the Task Queue',
          '`setTimeout` always adds a hidden 1000 ms delay',
          'The Call Stack skips `setTimeout` whenever a Promise exists',
        ],
        correct: 1,
        explanation:
          'JavaScript stays single-threaded, and the Event Loop always empties the higher-priority Microtask Queue (Promises) before running the next callback from the Task Queue (`setTimeout`).',
      },
    ],
    revisionNotes: [
      'JavaScript is single-threaded: one Call Stack runs one line at a time.',
      'Async APIs (`setTimeout`, `fetch`, DOM events) handle waiting outside the Call Stack so the app never freezes.',
      'Execution order is strictly: **Call Stack → Microtask Queue (Promises, `await`) → Task Queue (`setTimeout`, events)**.',
      '`setTimeout(fn, 0)` schedules `fn` after at least 0 ms — never ahead of synchronous lines or microtasks.',
      'Always clear timers you no longer need with `clearTimeout` / `clearInterval`.',
    ],
    sandbox: {
      title: 'Race Sync, Microtasks, and Timers',
      description:
        'Run the code and trace how synchronous logs, chained Promise microtasks, and `setTimeout` tasks execute in exact Event Loop order.',
      mode: 'js',
      js: `console.log("1. Script start (sync)");

setTimeout(() => {
  console.log("5. setTimeout 0ms (task queue)");
}, 0);

setTimeout(() => {
  console.log("6. setTimeout 300ms (task queue)");
}, 300);

Promise.resolve()
  .then(() => {
    console.log("3. Promise step 1 (microtask)");
    return "4. Promise step 2 (microtask)";
  })
  .then((label) => {
    console.log(label);
  });

console.log("2. Script end (sync)");`,
    },
  },
  {
    slug: 'javascript-promises',
    order: 64,
    part: 'javascript',
    title: 'Introduction to JavaScript Promises',
    pages: 'pp. 233–236',
    summary:
      'Replace deeply nested callbacks with Promises using resolve, reject, .then(), .catch(), .finally(), and flat Promise chaining.',
    relatedDays: [29],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Describe the three Promise states: pending, fulfilled (resolved), and rejected.',
      'Create a Promise with `new Promise((resolve, reject) => ...)` and handle outcomes with `.then()`, `.catch()`, and `.finally()`.',
      'Flatten nested callbacks (callback hell) into readable `.then()` chains that share one `.catch()`.',
      'Verify why Promise `.then()` handlers execute in the Microtask Queue ahead of `setTimeout(..., 0)`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A **Promise** is a JavaScript object representing a value that is not ready yet — it may succeed in the future, fail with an error, or still be in progress. Think of it as an order receipt: you do not have the meal immediately, yet you hold a reliable placeholder that notifies you when it is ready or explains what went wrong.',
      },
      { type: 'h3', text: 'The Three Promise States' },
      {
        type: 'table',
        columns: ['State', 'Meaning', 'Handler Triggered'],
        rows: [
          ['Pending', 'Initial state — work is still running', 'None yet'],
          ['Fulfilled (resolved)', 'Completed successfully with a value via `resolve(value)`', '`.then(value => ...)`'],
          ['Rejected', 'Failed with a reason via `reject(error)`', '`.catch(error => ...)`'],
        ],
      },
      {
        type: 'note',
        label: 'Settled Promises Are Immutable',
        text: 'Once a Promise moves from **pending** to either **fulfilled** or **rejected**, it is **settled**. Calling `resolve()` or `reject()` a second time inside the executor has no effect.',
      },
      { type: 'h3', text: 'Why Promises Replace Callback Hell' },
      {
        type: 'p',
        text: 'When step 2 depends on step 1 and step 3 depends on step 2, passing callbacks inside callbacks creates a deep pyramid that is tough to read and handle errors in:',
      },
      {
        type: 'code',
        label: 'Nested callbacks (callback hell)',
        language: 'js',
        source: `function doTask1(next) {
  setTimeout(() => next("profile"), 100);
}
function doTask2(data, next) {
  setTimeout(() => next(data + " -> posts"), 100);
}
function doTask3(data, next) {
  setTimeout(() => next(data + " -> comments"), 100);
}

doTask1((result1) => {
  doTask2(result1, (result2) => {
    doTask3(result2, (result3) => {
      console.log("Loaded:", result3);
    });
  });
});`,
        output: 'Loaded: profile -> posts -> comments',
        explanation:
          'Each task waits for the previous callback (~300 ms total), and every extra step pushes the indentation deeper to the right — error handling would have to be repeated at every level.',
        run: {
          mode: 'js',
          js: `function doTask1(next) {
  setTimeout(() => next("profile"), 100);
}
function doTask2(data, next) {
  setTimeout(() => next(data + " -> posts"), 100);
}
function doTask3(data, next) {
  setTimeout(() => next(data + " -> comments"), 100);
}

doTask1((result1) => {
  doTask2(result1, (result2) => {
    doTask3(result2, (result3) => {
      console.log("Loaded:", result3);
    });
  });
});`,
        },
      },
      { type: 'h3', text: 'Creating and Consuming a Promise' },
      {
        type: 'p',
        text: 'Pass an executor function with `(resolve, reject)` to `new Promise()`. Call `resolve(value)` when the task succeeds, or `reject(reason)` when it fails. Consume the result with `.then()`, `.catch()`, and optional `.finally()`.',
      },
      {
        type: 'code',
        label: 'Basic Promise with .then(), .catch(), and .finally()',
        language: 'js',
        source: `function checkStock(available) {
  return new Promise((resolve, reject) => {
    if (available) {
      resolve("Item is ready to ship");
    } else {
      reject("Item is out of stock");
    }
  });
}

checkStock(true)
  .then((message) => console.log("Success:", message))
  .catch((error) => console.log("Error:", error))
  .finally(() => console.log("Stock check finished"));`,
        output: 'Success: Item is ready to ship\nStock check finished',
        explanation:
          'Because `available` is `true`, `resolve()` triggers `.then()` and skips `.catch()`. `.finally()` runs regardless of success or failure — useful for hiding loading spinners.',
        run: {
          mode: 'js',
          js: `function checkStock(available) {
  return new Promise((resolve, reject) => {
    if (available) {
      resolve("Item is ready to ship");
    } else {
      reject("Item is out of stock");
    }
  });
}

checkStock(true)
  .then((message) => console.log("Success:", message))
  .catch((error) => console.log("Error:", error))
  .finally(() => console.log("Stock check finished"));`,
        },
      },
      { type: 'h3', text: 'Wrapping a Timer in a Promise' },
      {
        type: 'p',
        text: 'A common pattern is wrapping callback-based timers like `setTimeout` inside a helper function that returns a Promise:',
      },
      {
        type: 'code',
        label: 'Promise resolving after 2 seconds',
        language: 'js',
        source: `function waitTwoSeconds() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Done waiting");
    }, 2000);
  });
}

console.log("Start");

waitTwoSeconds()
  .then((message) => {
    console.log(message);
  })
  .catch((error) => {
    console.log("Something went wrong:", error);
  });

console.log("End");`,
        output: 'Start\nEnd\nDone waiting',
        explanation:
          '`waitTwoSeconds()` returns a pending Promise immediately, so `"End"` prints right after `"Start"`. Two seconds later, `resolve("Done waiting")` runs the `.then()` handler.',
        run: {
          mode: 'js',
          js: `function waitTwoSeconds() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Done waiting");
    }, 2000);
  });
}

console.log("Start");

waitTwoSeconds()
  .then((message) => {
    console.log(message);
  })
  .catch((error) => {
    console.log("Something went wrong:", error);
  });

console.log("End");`,
        },
      },
      { type: 'h3', text: 'Flattening Callback Hell with Promise Chaining' },
      {
        type: 'p',
        text: 'When each `.then()` callback **returns** the next Promise (or plain value), the chain stays completely flat — and a single `.catch()` at the bottom handles a failure from any step above it.',
      },
      {
        type: 'code',
        label: 'Flat Promise chain replacing nested callbacks',
        language: 'js',
        source: `function doTask1() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("profile"), 100);
  });
}
function doTask2(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data + " -> posts"), 100);
  });
}
function doTask3(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data + " -> comments"), 100);
  });
}

doTask1()
  .then((result1) => doTask2(result1))
  .then((result2) => doTask3(result2))
  .then((result3) => {
    console.log("All tasks done:", result3);
  })
  .catch((error) => {
    console.log("Something failed:", error);
  });`,
        output: 'All tasks done: profile -> posts -> comments',
        explanation:
          'Returning `doTask2(result1)` and `doTask3(result2)` passes each fulfilled value forward to the next `.then()`, keeping the code flat and centralizing error handling in one `.catch()`.',
        run: {
          mode: 'js',
          js: `function doTask1() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("profile"), 100);
  });
}
function doTask2(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data + " -> posts"), 100);
  });
}
function doTask3(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data + " -> comments"), 100);
  });
}

doTask1()
  .then((result1) => doTask2(result1))
  .then((result2) => doTask3(result2))
  .then((result3) => {
    console.log("All tasks done:", result3);
  })
  .catch((error) => {
    console.log("Something failed:", error);
  });`,
        },
      },
      { type: 'h3', text: 'Promise Microtask Ordering' },
      {
        type: 'p',
        text: 'Even an already-fulfilled Promise (`Promise.resolve(...)`) never invokes `.then()` synchronously. Its handler is queued as a **microtask**, which runs right after the Call Stack finishes and **before** any `setTimeout(..., 0)` task.',
      },
      {
        type: 'code',
        label: 'Chained Promise microtasks vs setTimeout(0)',
        language: 'js',
        source: `setTimeout(() => {
  console.log("Timeout callback");
}, 0);

Promise.resolve("First microtask")
  .then((msg) => {
    console.log(msg);
    return "Second microtask";
  })
  .then((msg) => {
    console.log(msg);
  });

console.log("Synchronous line");`,
        output: 'Synchronous line\nFirst microtask\nSecond microtask\nTimeout callback',
        explanation:
          'The synchronous log finishes first. Next, both chained `.then()` callbacks drain from the Microtask Queue — even the second one added dynamically by the first — before `"Timeout callback"` runs from the Task Queue.',
        run: {
          mode: 'js',
          js: `setTimeout(() => {
  console.log("Timeout callback");
}, 0);

Promise.resolve("First microtask")
  .then((msg) => {
    console.log(msg);
    return "Second microtask";
  })
  .then((msg) => {
    console.log(msg);
  });

console.log("Synchronous line");`,
        },
      },
      {
        type: 'tip',
        label: 'Need Multiple Promises Together?',
        items: [
          'Use `Promise.all([p1, p2])` when tasks are independent and you want all results together (rejects if any one fails).',
          'Use `Promise.allSettled([p1, p2])` when you want a status report for every Promise even if some reject.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'js',
        wrong: `fetchUser()
  .then((user) => {
    fetchOrders(user.id); // missing return!
  })
  .then((orders) => {
    console.log(orders); // undefined
  });`,
        right: `fetchUser()
  .then((user) => {
    return fetchOrders(user.id);
  })
  .then((orders) => {
    console.log(orders);
  });`,
        why: 'Without `return`, the first `.then()` immediately resolves to `undefined`, so the next `.then()` does not wait for `fetchOrders` and receives `undefined`.',
      },
      {
        language: 'js',
        wrong: `riskyTask().then((data) => {
  console.log(data);
});
// No .catch() attached`,
        right: `riskyTask()
  .then((data) => {
    console.log(data);
  })
  .catch((err) => {
    console.error("Failed:", err);
  });`,
        why: 'An unhandled Promise rejection logs an uncaught error in modern browsers and can crash Node.js processes. Always terminate chains with `.catch()`.',
      },
    ],
    bestPractices: [
      'Always `return` the next Promise (or transformed value) inside `.then()` to keep chains flat and sequential.',
      'Attach a `.catch()` at the end of every Promise chain, and pass `new Error("...")` when rejecting for stack traces.',
      'Use `.finally()` for cleanup work like resetting loading indicators so it runs on both success and failure.',
      'Remember that `.then()` handlers always run asynchronously in the Microtask Queue, never inline on the same stack frame.',
    ],
    practice: [
      {
        title: 'Build a Reusable Delay Helper',
        language: 'js',
        prompt:
          'Write `delay(ms, label)` returning a Promise that resolves with `label` after `ms` milliseconds. Chain three calls (`"Step 1"`, `"Step 2"`, `"Done"`) at 200 ms each and add a `.catch()`.',
        hint: 'Inside `.then()`, log the current message and `return delay(200, "...")` for the next step.',
        solution: `function delay(ms, label) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(label), ms);
  });
}

delay(200, "Step 1")
  .then((msg) => {
    console.log(msg);
    return delay(200, "Step 2");
  })
  .then((msg) => {
    console.log(msg);
    return delay(200, "Done");
  })
  .then((msg) => {
    console.log(msg);
  })
  .catch((err) => {
    console.error("Error:", err);
  });`,
      },
      {
        title: 'Resolve or Reject Based on Score',
        language: 'js',
        prompt:
          'Create `checkScore(score)` that returns a Promise resolving with `"Passed"` when `score >= 40` and rejecting with `"Needs retry"` otherwise. Test both `72` and `25` with `.then()`, `.catch()`, and `.finally()`.',
        hint: 'Return `new Promise((resolve, reject) => { ... })` and chain `.finally()` after `.catch()`.',
        solution: `function checkScore(score) {
  return new Promise((resolve, reject) => {
    if (score >= 40) {
      resolve("Passed (" + score + ")");
    } else {
      reject("Needs retry (" + score + ")");
    }
  });
}

checkScore(72)
  .then((msg) => console.log("Pass:", msg))
  .catch((err) => console.log("Fail:", err))
  .finally(() => console.log("Checked score 72"));

checkScore(25)
  .then((msg) => console.log("Pass:", msg))
  .catch((err) => console.log("Fail:", err))
  .finally(() => console.log("Checked score 25"));`,
      },
    ],
    quiz: [
      {
        question: 'What are the three possible states of a JavaScript Promise?',
        options: [
          'Waiting, Running, Stopped',
          'Pending, Fulfilled, Rejected',
          'Started, Paused, Cancelled',
          'Open, Resolved, Closed',
        ],
        correct: 1,
        explanation:
          'Every Promise begins as **pending** and settles permanently into either **fulfilled** (resolved with a value) or **rejected** (failed with a reason).',
      },
      {
        question: 'What happens if you call `resolve("Done")` and then `reject("Error")` inside the same Promise executor?',
        options: [
          'Both `.then()` and `.catch()` execute',
          'The Promise switches from fulfilled to rejected',
          'The first `resolve("Done")` wins and `reject("Error")` is ignored',
          'JavaScript throws a SyntaxError',
        ],
        correct: 2,
        explanation:
          'A Promise can settle only once. Once `resolve("Done")` sets its state to fulfilled, any later `resolve()` or `reject()` call is ignored.',
      },
    ],
    revisionNotes: [
      'A Promise is a placeholder object for a future value with states: **pending**, **fulfilled**, and **rejected**.',
      'Once settled, a Promise cannot change state again.',
      'Chain `.then()` calls by returning values or Promises to eliminate nested callback pyramids.',
      'Handle errors in one place with `.catch()` and run shared cleanup in `.finally()`.',
      'Promise handlers run in the **Microtask Queue**, ahead of `setTimeout` tasks.',
    ],
    sandbox: {
      title: 'Experiment with Promise Chaining & Errors',
      description:
        'Click Run to see synchronous order, flat chaining, and microtask priority. Try changing `shouldFail` to `true` to watch `.catch()` intercept the chain!',
      mode: 'js',
      js: `function waitStep(label, ms, shouldFail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(label + " failed");
      else resolve(label + " done");
    }, ms);
  });
}

console.log("Start");

setTimeout(() => console.log("Timeout 0ms fired"), 0);
Promise.resolve("Instant microtask").then((m) => console.log(m));

waitStep("Step 1", 300)
  .then((res) => {
    console.log(res);
    return waitStep("Step 2", 300, false);
  })
  .then((res) => {
    console.log(res);
    return waitStep("All tasks", 300);
  })
  .then((res) => console.log(res))
  .catch((err) => console.error("Caught:", err))
  .finally(() => console.log("Chain finished"));

console.log("End");`,
    },
  },
  {
    slug: 'javascript-async-and-await',
    order: 65,
    part: 'javascript',
    title: 'JavaScript `async` and `await`',
    pages: 'pp. 237–244',
    summary:
      'Write readable, top-to-bottom Promise code using async functions, await suspension, try...catch error handling, and Promise.all.',
    relatedDays: [29, 30],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Explain why every `async` function automatically returns a Promise.',
      'Use `await` to pause inside an `async` function without blocking the rest of the program.',
      'Catch Promise rejections cleanly with `try...catch` and run cleanup with `finally`.',
      'Run independent async operations concurrently with `Promise.all` instead of unnecessary sequential `await` calls.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Promise chains using `.then()` and `.catch()` are a huge upgrade over nested callbacks, yet long multi-step flows can still feel fragmented. JavaScript adds **`async` and `await`** as cleaner syntax directly on top of Promises so asynchronous logic reads almost like ordinary top-to-bottom code.',
      },
      { type: 'h3', text: 'What `async` Does' },
      {
        type: 'p',
        text: 'Placing the `async` keyword before a function guarantees that it **always returns a Promise**. If you return a plain value like `"Hello"`, JavaScript automatically wraps it in a fulfilled Promise.',
      },
      {
        type: 'code',
        label: 'An async function wraps its return value in a Promise',
        language: 'js',
        source: `async function greet() {
  return "Hello";
}

greet().then((message) => {
  console.log(message);
});`,
        output: 'Hello',
        explanation:
          'Even though `greet()` returns a plain string, `async` turns the return value into a fulfilled Promise, so you can consume it with `.then()` (or `await`).',
        run: {
          mode: 'js',
          js: `async function greet() {
  return "Hello";
}

greet().then((message) => {
  console.log(message);
});`,
        },
      },
      { type: 'h3', text: 'Pausing Inside a Function with `await`' },
      {
        type: 'p',
        text: 'Inside an `async` function, `await` suspends **only that function** until the Promise settles, then unwraps its fulfilled value so you can store it in a regular variable.',
      },
      {
        type: 'code',
        label: 'Awaiting a 2-second Promise inside runTask()',
        language: 'js',
        source: `function waitTwoSeconds() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Waited for 2 seconds");
    }, 2000);
  });
}

async function runTask() {
  console.log("Start");
  const result = await waitTwoSeconds();
  console.log(result);
  console.log("End");
}

runTask();`,
        output: 'Start\nWaited for 2 seconds\nEnd',
        explanation:
          'Execution enters `runTask()`, logs `"Start"`, suspends at `await waitTwoSeconds()`, and resumes 2 seconds later to print `"Waited for 2 seconds"` followed by `"End"`.',
        run: {
          mode: 'js',
          js: `function waitTwoSeconds() {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("Waited for 2 seconds");
    }, 2000);
  });
}

async function runTask() {
  console.log("Start");
  const result = await waitTwoSeconds();
  console.log(result);
  console.log("End");
}

runTask();`,
        },
      },
      { type: 'h3', text: '`await` Yields — It Never Blocks the Event Loop' },
      {
        type: 'p',
        text: 'A common misconception is that `await` freezes the entire script. In reality, JavaScript immediately returns control to the caller while the Promise settles, and schedules the remaining lines of the `async` function on the **Microtask Queue** — still ahead of `setTimeout(..., 0)`.',
      },
      {
        type: 'code',
        label: 'Caller continues synchronously while await resumes as a microtask',
        language: 'js',
        source: `async function demo() {
  console.log("1. Inside async (before await)");
  await Promise.resolve();
  console.log("3. Inside async (after await - microtask)");
}

setTimeout(() => {
  console.log("4. Timeout (task queue)");
}, 0);

demo();
console.log("2. After calling demo() (sync)");`,
        output:
          '1. Inside async (before await)\n2. After calling demo() (sync)\n3. Inside async (after await - microtask)\n4. Timeout (task queue)',
        explanation:
          'Code before the first `await` runs synchronously (`1`). When `demo()` hits `await`, it pauses and yields control back to the caller (`2`). Once the Promise settles, resuming `demo()` runs as a microtask (`3`), beating `setTimeout(..., 0)` (`4`).',
        run: {
          mode: 'js',
          js: `async function demo() {
  console.log("1. Inside async (before await)");
  await Promise.resolve();
  console.log("3. Inside async (after await - microtask)");
}

setTimeout(() => {
  console.log("4. Timeout (task queue)");
}, 0);

demo();
console.log("2. After calling demo() (sync)");`,
        },
      },
      { type: 'h3', text: 'Comparing `.then()` vs `async`/`await`' },
      {
        type: 'p',
        text: 'Both styles run the exact same Promise machinery underneath. Notice how `async`/`await` avoids wrapping follow-up logic inside nested callbacks:',
      },
      {
        type: 'code',
        label: 'Same Promise consumed with .then() and async/await',
        language: 'js',
        source: `function waitQuick() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Data ready"), 300);
  });
}

waitQuick().then((result) => {
  console.log(".then():", result);
});

async function load() {
  const result = await waitQuick();
  console.log("async/await:", result);
}

load();`,
        output: '.then(): Data ready\nasync/await: Data ready',
        explanation:
          'Both timers resolve after 300 ms in registration order and deliver the exact same value; `async`/`await` simply keeps variables and control flow (`if`, loops, `try...catch`) flat.',
        run: {
          mode: 'js',
          js: `function waitQuick() {
  return new Promise((resolve) => {
    setTimeout(() => resolve("Data ready"), 300);
  });
}

waitQuick().then((result) => {
  console.log(".then():", result);
});

async function load() {
  const result = await waitQuick();
  console.log("async/await:", result);
}

load();`,
        },
      },
      { type: 'h3', text: 'Handling Rejections with `try...catch`' },
      {
        type: 'p',
        text: 'When an awaited Promise rejects, JavaScript throws that rejection reason inside the `async` function so you can handle it with standard `try...catch...finally` blocks.',
      },
      {
        type: 'code',
        label: 'Success and failure handled with try...catch...finally',
        language: 'js',
        source: `function fakeTask(fail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        reject("Something went wrong");
      } else {
        resolve("Task completed");
      }
    }, 400);
  });
}

async function run(shouldFail) {
  try {
    const result = await fakeTask(shouldFail);
    console.log("Success:", result);
  } catch (error) {
    console.log("Caught error:", error);
  } finally {
    console.log("Cleanup complete");
  }
}

async function main() {
  await run(false);
  await run(true);
}

main();`,
        output:
          'Success: Task completed\nCleanup complete\nCaught error: Something went wrong\nCleanup complete',
        explanation:
          'Calling `run(false)` resolves inside `try` and runs `finally`. Calling `run(true)` rejects, jumps directly to `catch (error)`, and still runs `finally`.',
        run: {
          mode: 'js',
          js: `function fakeTask(fail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) {
        reject("Something went wrong");
      } else {
        resolve("Task completed");
      }
    }, 400);
  });
}

async function run(shouldFail) {
  try {
    const result = await fakeTask(shouldFail);
    console.log("Success:", result);
  } catch (error) {
    console.log("Caught error:", error);
  } finally {
    console.log("Cleanup complete");
  }
}

async function main() {
  await run(false);
  await run(true);
}

main();`,
        },
      },
      { type: 'h3', text: 'Parallel Tasks with `Promise.all`' },
      {
        type: 'p',
        text: 'If two async calls do **not** depend on each other, awaiting them one by one wastes time. Start them together and await `Promise.all([...])`.',
      },
      {
        type: 'code',
        label: 'Running independent awaits concurrently',
        language: 'js',
        source: `function fetchItem(name, ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(name), ms);
  });
}

async function loadDashboard() {
  const results = await Promise.all([
    fetchItem("User profile", 200),
    fetchItem("Notifications", 200),
  ]);
  console.log("Loaded together:", results.join(", "));
}

loadDashboard();`,
        output: 'Loaded together: User profile, Notifications',
        explanation:
          'Both 200 ms tasks start at the same time and finish together in ~200 ms instead of ~400 ms sequentially.',
        run: {
          mode: 'js',
          js: `function fetchItem(name, ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(name), ms);
  });
}

async function loadDashboard() {
  const results = await Promise.all([
    fetchItem("User profile", 200),
    fetchItem("Notifications", 200),
  ]);
  console.log("Loaded together:", results.join(", "));
}

loadDashboard();`,
        },
      },
      {
        type: 'warning',
        label: 'Fail-Fast Behavior',
        text: '`Promise.all()` rejects as soon as **any single** Promise fails. Wrap it in `try...catch`, or switch to `Promise.allSettled()` when partial results should still be displayed.',
      },
    ],
    mistakes: [
      {
        language: 'js',
        wrong: `async function showMessage() {
  const msg = waitTwoSeconds(); // forgot await!
  console.log(msg); // Promise { <pending> }
}`,
        right: `async function showMessage() {
  const msg = await waitTwoSeconds();
  console.log(msg); // "Waited for 2 seconds"
}`,
        why: 'Leaving out `await` assigns the pending Promise object itself instead of waiting for the resolved value.',
      },
      {
        language: 'js',
        wrong: `async function load() {
  const profile = await fetchProfile(); // 300ms
  const notices = await fetchNotices(); // waits 300ms more!
  return [profile, notices];
}`,
        right: `async function load() {
  const [profile, notices] = await Promise.all([
    fetchProfile(),
    fetchNotices(),
  ]);
  return [profile, notices];
}`,
        why: 'Independent operations awaited sequentially double total wait time. Start them together with `Promise.all()`.',
      },
    ],
    bestPractices: [
      'Wrap `await` calls that can fail inside `try...catch...finally`, or handle the returned Promise with `.catch()` at the call site.',
      'Use `Promise.all()` for independent tasks so they run concurrently, and sequential `await` only when step B needs step A’s result.',
      'Remember that lines inside an `async` function *before* the first `await` execute synchronously right away.',
      'Do not mark a function `async` unless it uses `await` or intentionally needs to return a Promise.',
    ],
    practice: [
      {
        title: 'Convert `.then()` to `async`/`await`',
        language: 'js',
        prompt:
          'Write `getUser(id)` returning a Promise that resolves `"User #" + id` after 200 ms (or rejects `"Invalid id"` if `id <= 0`). Consume it inside an `async` function using `try...catch` for both `id = 7` and `id = -1`.',
        hint: 'Check `if (id <= 0) reject(...)` inside `new Promise`, then call `await getUser(id)` inside `try`.',
        solution: `function getUser(id) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (id <= 0) reject("Invalid id: " + id);
      else resolve("User #" + id);
    }, 200);
  });
}

async function showUser(id) {
  try {
    const user = await getUser(id);
    console.log("Found:", user);
  } catch (err) {
    console.log("Error:", err);
  }
}

async function runAll() {
  await showUser(7);
  await showUser(-1);
}

runAll();`,
      },
      {
        title: 'Load Three Resources with `Promise.all`',
        language: 'js',
        prompt:
          'Create `loadResource(name, ms)` and use `async`/`await` with `Promise.all` to fetch `"Menu"`, `"Cart"`, and `"Offers"` concurrently, then log all three names.',
        hint: 'Destructure the returned array: `const [menu, cart, offers] = await Promise.all([...])`.',
        solution: `function loadResource(name, ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(name), ms);
  });
}

async function initApp() {
  const [menu, cart, offers] = await Promise.all([
    loadResource("Menu", 200),
    loadResource("Cart", 150),
    loadResource("Offers", 250),
  ]);
  console.log("Ready:", menu, "|", cart, "|", offers);
}

initApp();`,
      },
    ],
    quiz: [
      {
        question: 'What does an `async` function always return when called?',
        options: [
          'The raw value directly, never wrapped',
          'A Promise that settles with the returned value or thrown error',
          '`undefined` until `console.log()` is called',
          'A callback function',
        ],
        correct: 1,
        explanation:
          'Adding `async` ensures the function always returns a Promise: returning a value fulfills it, and throwing an error rejects it.',
      },
      {
        question: 'What happens to the rest of the script outside an `async` function when it reaches `await`?',
        options: [
          'The entire browser tab freezes until the Promise settles',
          'JavaScript cancels any queued `setTimeout` callbacks',
          'Execution yields back to the caller, and lines after `await` resume as a microtask once settled',
          'The function restarts from line 1 automatically',
        ],
        correct: 2,
        explanation:
          '`await` pauses only the enclosing `async` function; other synchronous code runs immediately, and the function resumes in the Microtask Queue when the awaited Promise settles.',
      },
    ],
    revisionNotes: [
      '`async` functions always return a Promise, wrapping plain return values automatically.',
      '`await` pauses only the enclosing `async` function and resumes it on the **Microtask Queue** when settled.',
      'Lines inside an `async` function before the first `await` run synchronously.',
      'Use `try...catch...finally` to handle rejections and cleanup cleanly.',
      'Use `Promise.all()` to run independent async operations concurrently rather than back-to-back.',
    ],
    sandbox: {
      title: 'Test async/await, Rejections & Promise.all',
      description:
        'Change `fakeTask(false)` to `fakeTask(true)` to watch `try...catch` handle the rejection, or add another item to `Promise.all`!',
      mode: 'js',
      js: `function fakeTask(name, ms, fail = false) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) reject(name + " failed");
      else resolve(name + " completed");
    }, ms);
  });
}

async function run() {
  console.log("Start");
  try {
    const first = await fakeTask("Auth", 250, false);
    console.log(first);

    const parallel = await Promise.all([
      fakeTask("Profile", 250),
      fakeTask("Settings", 250),
    ]);
    console.log("Parallel:", parallel.join(" + "));
  } catch (error) {
    console.error("Caught error:", error);
  } finally {
    console.log("Done");
  }
}

run();
console.log("Caller keeps running!");`,
    },
  },
  {
    slug: 'javascript-callbacks',
    order: 66,
    part: 'javascript',
    title: 'JavaScript Callbacks',
    pages: 'pp. 245–248',
    summary:
      'Pass functions as arguments to run now or later — powering custom helpers, setTimeout timers, inline callbacks, and DOM event listeners.',
    relatedDays: [20, 28],
    difficulty: 'Intermediate',
    readMinutes: 7,
    objectives: [
      'Define a callback and pass a function reference without accidentally invoking it immediately.',
      'Distinguish synchronous callbacks (like `processUser` or `.map()`) from asynchronous callbacks (like `setTimeout` and event listeners).',
      'Write both named and inline anonymous callbacks cleanly.',
      'Connect callbacks to the Event Loop, Promises, and `async`/`await`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Because functions are **first-class values** in JavaScript, you can pass a function into another function just like a number or string. A **callback** is simply a function handed to another function so it can be called back at the right moment.',
      },
      { type: 'h3', text: 'When Do We Use Callbacks?' },
      {
        type: 'list',
        items: [
          'When a timer finishes counting down (`setTimeout`, `setInterval`)',
          'When a user clicks a button, submits a form, or presses a key (`addEventListener`)',
          'When data finishes arriving or a helper needs customizable behavior (like `array.map(fn)`)',
        ],
      },
      { type: 'h3', text: 'Basic Callback Example (Synchronous)' },
      {
        type: 'p',
        text: 'Pass the function **name** (`greet`), not a function call (`greet()`), so the receiving function decides when to invoke it and what arguments to supply:',
      },
      {
        type: 'code',
        label: 'Passing greet as a callback to processUser',
        language: 'js',
        source: `function greet(name) {
  console.log("Hello, " + name);
}

function processUser(callback) {
  const userName = "Aarav";
  callback(userName);
}

processUser(greet);`,
        output: 'Hello, Aarav',
        explanation:
          '`processUser` stores `"Aarav"` and calls `callback(userName)`, which invokes `greet("Aarav")` immediately inside the same call stack.',
        run: {
          mode: 'js',
          js: `function greet(name) {
  console.log("Hello, " + name);
}

function processUser(callback) {
  const userName = "Aarav";
  callback(userName);
}

processUser(greet);`,
        },
      },
      {
        type: 'list',
        items: [
          '`greet` defines *what* should happen with a user’s name.',
          '`processUser` accepts any function as `callback` and decides *when* to call it.',
          '`processUser(greet)` passes the reference to `greet`, ending up executing `greet("Aarav")`.',
        ],
      },
      {
        type: 'note',
        label: 'Synchronous vs Asynchronous Callbacks',
        text: 'Not every callback runs later! `processUser(greet)` (just like `arr.forEach()` or `arr.map()`) invokes the callback **synchronously** right away. Timers (`setTimeout`) and event listeners (`addEventListener`) invoke their callbacks **asynchronously** via the Event Loop.',
      },
      { type: 'h3', text: 'Callbacks in Asynchronous Code' },
      {
        type: 'p',
        text: 'With `setTimeout`, your callback runs only after the timer expires and the Call Stack clears — even when `setTimeout` appears earlier in the file:',
      },
      {
        type: 'code',
        label: 'Named callback scheduled with setTimeout',
        language: 'js',
        source: `function showMessage() {
  console.log("This runs after 2 seconds");
}

setTimeout(showMessage, 2000);
console.log("This runs first");`,
        output: 'This runs first\nThis runs after 2 seconds',
        explanation:
          '`showMessage` is handed off as a reference (no parentheses). JavaScript prints `"This runs first"` right away and invokes `showMessage()` about 2 seconds later.',
        run: {
          mode: 'js',
          js: `function showMessage() {
  console.log("This runs after 2 seconds");
}

setTimeout(showMessage, 2000);
console.log("This runs first");`,
        },
      },
      { type: 'h3', text: 'Inline (Anonymous) Callbacks' },
      {
        type: 'p',
        text: 'If a callback is short and only used once, you can define it inline right inside the argument list using an anonymous function or arrow function:',
      },
      {
        type: 'code',
        label: 'Inline arrow callback with setTimeout',
        language: 'js',
        source: `setTimeout(() => {
  console.log("Hello after 1 second");
}, 1000);`,
        output: 'Hello after 1 second',
        explanation:
          'The arrow function has no standalone name — it is created directly where `setTimeout` expects a callback and runs once 1 second elapses.',
        run: {
          mode: 'js',
          js: `setTimeout(() => {
  console.log("Hello after 1 second");
}, 1000);`,
        },
      },
      { type: 'h3', text: 'Callbacks in Browser Event Listeners' },
      {
        type: 'p',
        text: 'DOM event handlers are everyday callbacks: `addEventListener` stores your function and calls it only when the matching event happens. Click the button in the live preview below to trigger it:',
      },
      {
        type: 'code',
        label: 'DOM click event listener callback (Browser)',
        language: 'js',
        source: `document.getElementById("btn").addEventListener("click", () => {
  console.log("Button clicked");
});`,
        output: 'Button clicked (logged each time you click the button)',
        explanation:
          'The second argument to `addEventListener` stays dormant until a user clicks `#btn`; every click queues the callback on the Task Queue.',
        run: {
          mode: 'web',
          html: '<button id="btn">Click me</button>',
          js: `document.getElementById("btn").addEventListener("click", () => {
  console.log("Button clicked");
});`,
        },
      },
      { type: 'h3', text: 'Callback Order: Task Queue vs Promise Microtask' },
      {
        type: 'p',
        text: 'Both `setTimeout` and Promise `.then()` accept callbacks, yet their timing differs because they use different Event Loop queues:',
      },
      {
        type: 'code',
        label: 'Timer callback vs Promise .then() callback',
        language: 'js',
        source: `setTimeout(() => {
  console.log("Timer callback (task queue)");
}, 0);

Promise.resolve().then(() => {
  console.log("Promise callback (microtask queue)");
});

console.log("Sync code done");`,
        output:
          'Sync code done\nPromise callback (microtask queue)\nTimer callback (task queue)',
        explanation:
          'After synchronous code finishes, Promise callbacks run first from the Microtask Queue; `setTimeout` callbacks wait for the Task Queue turn.',
        run: {
          mode: 'js',
          js: `setTimeout(() => {
  console.log("Timer callback (task queue)");
}, 0);

Promise.resolve().then(() => {
  console.log("Promise callback (microtask queue)");
});

console.log("Sync code done");`,
        },
      },
      { type: 'h3', text: 'From Callbacks to Promises and `async`/`await`' },
      {
        type: 'p',
        text: 'Callbacks are the foundation behind asynchronous JavaScript — you still pass them to `addEventListener`, array methods, and timers every day. Once multiple asynchronous steps depend on each other, wrapping callbacks in **Promises** or writing **`async`/`await`** keeps the flow flat, readable, and far easier to debug.',
      },
    ],
    mistakes: [
      {
        language: 'js',
        wrong: `function sayHi() {
  console.log("Hi!");
}
setTimeout(sayHi(), 1000); // calls immediately!`,
        right: `function sayHi() {
  console.log("Hi!");
}
setTimeout(sayHi, 1000); // passes function reference`,
        why: 'Adding `()` executes `sayHi` right away and passes its return value (`undefined`) to `setTimeout` instead of passing the function itself to run later.',
      },
      {
        language: 'js',
        wrong: `step1(() => {
  step2(() => {
    step3(() => {
      console.log("Done");
    });
  });
});`,
        right: `step1()
  .then(() => step2())
  .then(() => step3())
  .then(() => console.log("Done"))
  .catch((err) => console.error(err));`,
        why: 'Deeply nested callbacks (callback hell) obscure control flow and scatter error handling. Use Promises or `async`/`await` for multi-step async sequences.',
      },
    ],
    bestPractices: [
      'Pass function references without parentheses (`fn`), or wrap calls with arguments in an arrow function (`() => fn(arg)`).',
      'Give complex callbacks descriptive names instead of writing long anonymous blocks inline.',
      'Prefer Promises or `async`/`await` when chaining three or more dependent async steps.',
      'Remember to remove long-lived DOM event callbacks with `removeEventListener` (using a named function reference) when a component is destroyed.',
    ],
    practice: [
      {
        title: 'Build a Reusable Calculator Helper',
        language: 'js',
        prompt:
          'Write `calculate(a, b, operation)` that invokes the `operation` callback with `(a, b)` and logs the result. Call it with an `add` function and an inline arrow function for multiplication.',
        hint: 'Inside `calculate`, call `console.log(operation(a, b))`.',
        solution: `function add(x, y) {
  return x + y;
}

function calculate(a, b, operation) {
  console.log("Result:", operation(a, b));
}

calculate(6, 4, add);
calculate(6, 4, (x, y) => x * y);`,
      },
      {
        title: 'Async Greeting Callback',
        language: 'js',
        prompt:
          'Create `fetchGreeting(name, onReady)` that waits 300 ms using `setTimeout` and then invokes `onReady("Welcome, " + name)`. Test it with `"Maya"` and verify a trailing `console.log("Waiting...")` runs first.',
        hint: 'Call `onReady("Welcome, " + name)` inside the `setTimeout` callback.',
        solution: `function fetchGreeting(name, onReady) {
  setTimeout(() => {
    onReady("Welcome, " + name);
  }, 300);
}

fetchGreeting("Maya", (message) => {
  console.log(message);
});

console.log("Waiting...");`,
      },
    ],
    quiz: [
      {
        question: 'What bug is in `setTimeout(notify(), 1000)`?',
        options: [
          '`setTimeout` does not accept arrow functions',
          'Adding `()` invokes `notify` immediately instead of passing it as a callback',
          'The delay must be passed in seconds, not milliseconds',
          'Named functions cannot be used with `setTimeout`',
        ],
        correct: 1,
        explanation:
          'Writing `notify()` calls the function right away and hands its return value to `setTimeout`. Pass `notify` without parentheses (or `() => notify(arg)` if passing arguments).',
      },
      {
        question: 'Which example executes its callback **synchronously**?',
        options: [
          '`setTimeout(done, 0)`',
          '`button.addEventListener("click", done)`',
          '`[1, 2, 3].map((n) => n * 2)`',
          '`Promise.resolve().then(done)`',
        ],
        correct: 2,
        explanation:
          '`Array.prototype.map` runs its callback immediately on the Call Stack for each item before returning. `setTimeout`, `addEventListener`, and `.then()` all schedule their callbacks asynchronously.',
      },
    ],
    revisionNotes: [
      'A callback is a function passed as an argument into another function.',
      'Pass the function reference (`greet`), not its invocation (`greet()`), unless wrapping arguments in `() => greet(arg)`.',
      'Callbacks can be synchronous (`processUser`, `.map()`, `.forEach()`) or asynchronous (`setTimeout`, `addEventListener`).',
      'Promise `.then()` callbacks use the Microtask Queue and run ahead of `setTimeout` Task Queue callbacks.',
      'Callbacks underpin async JavaScript; switch to Promises or `async`/`await` for multi-step flows.',
    ],
    sandbox: {
      title: 'Run Synchronous, Timer & Microtask Callbacks',
      description:
        'Execute `processUser(greet)` alongside a `setTimeout` callback and a Promise microtask callback to compare their timing.',
      mode: 'js',
      js: `function greet(name) {
  console.log("Hello, " + name + " (sync callback)");
}

function processUser(callback) {
  const userName = "Aarav";
  callback(userName);
}

processUser(greet);

setTimeout(() => {
  console.log("Timer callback after 500ms (task queue)");
}, 500);

Promise.resolve().then(() => {
  console.log("Promise callback (microtask queue)");
});

console.log("Main script finished");`,
    },
  },
]

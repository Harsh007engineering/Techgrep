import type { HandbookChapter } from '../types'

export const jsAsync: HandbookChapter[] = [
  {
    slug: 'asynchronous-javascript',
    order: 63,
    part: 'javascript',
    title: 'Asynchronous JavaScript',
    pages: 'pp. 229–232',
    summary: 'See how single-threaded JavaScript stays non-blocking using timers, the event loop, and asynchronous callbacks.',
    relatedDays: [28],
    blocks: [
      { type: 'p', text: 'JavaScript runs code **one line at a time** — it’s **single-threaded**. This means only one task can happen at any moment. Still, JavaScript can do things like wait for a timer or handle user clicks without stopping everything else. This is because JavaScript uses **asynchronous behavior** for certain tasks.' },
      { type: 'h3', text: 'Synchronous Code' },
      { type: 'p', text: 'This is how JavaScript normally works — **top to bottom**.' },
      {
        type: 'code',
        language: 'js',
        source: `console.log("A");
console.log("B");
console.log("C");

// Output:
// A
// B
// C`,
      },
      { type: 'h3', text: 'Asynchronous Code' },
      {
        type: 'code',
        language: 'js',
        source: `console.log("A");

setTimeout(() => {
  console.log("B");
}, 1000);

console.log("C");

// Output:
// A
// C
// B (after about 1 second)`,
      },
      { type: 'h3', text: 'What Happens Behind the Scenes' },
      { type: 'p', text: 'When JavaScript sees `setTimeout`, it:' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Sends the task (along with its delay) to the **browser** (or Node.js, if you’re running it there).',
          'Continues running the rest of the code — it **doesn’t wait**.',
          'After the timer finishes, the function you passed to `setTimeout` is **sent back** to JavaScript to be run.',
          'But it will only run **after** the current code is done.',
        ],
      },
      { type: 'p', text: 'This system of handling things is managed by the **event loop**.' },
      { type: 'h3', text: 'The Event Loop (In Simple Words)' },
      {
        type: 'list',
        items: [
          'Keeps checking if JavaScript is done running your current code.',
          'If yes, it picks up any pending tasks (like the `setTimeout` callback) and runs them.',
        ],
      },
      { type: 'h3', text: 'Real-Life Analogy' },
      { type: 'p', text: 'Imagine you’re cooking:' },
      {
        type: 'list',
        items: [
          'You put rice on the stove and set a timer.',
          'You don’t just stand there — you cut vegetables.',
          'When the timer rings, you go back to check the rice.',
        ],
      },
      { type: 'h3', text: 'Another Example' },
      {
        type: 'code',
        language: 'js',
        source: `console.log("Start");

setTimeout(() => {
  console.log("Waiting over");
}, 2000);

console.log("End");

// Output:
// Start
// End
// Waiting over (after ~2 seconds)`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'JavaScript is single-threaded: one thing at a time.',
          'Functions like `setTimeout` are **asynchronous**.',
          'These async tasks are handled by the browser/Node and returned later.',
          'The **event loop** checks when JavaScript is free to run those returned tasks.',
        ],
      },
    ],
    sandbox: {
      title: 'Watch the Event Loop Order Live',
      description: 'Run this and watch "End" print before "Waiting over"!',
      mode: 'js',
      js: `console.log("Start");
setTimeout(() => {
  console.log("Waiting over");
}, 1500);
console.log("End");`,
    },
  },
  {
    slug: 'javascript-promises',
    order: 64,
    part: 'javascript',
    title: 'Introduction to JavaScript Promises',
    pages: 'pp. 233–236',
    summary: 'Replace callback hell with Promises using resolve, reject, .then(), .catch(), and clean Promise chaining.',
    relatedDays: [29],
    blocks: [
      { type: 'p', text: 'A **Promise** in JavaScript is a way to handle **asynchronous operations**. It lets you write code that runs **after something finishes**, without getting stuck in messy nested callbacks. Think of a Promise like a **placeholder for a value** that will be available in the future.' },
      { type: 'h3', text: 'Why Do We Need Promises?' },
      { type: 'p', text: 'Example of **callback hell**:' },
      {
        type: 'code',
        language: 'js',
        source: `doTask1(function (result1) {
  doTask2(result1, function (result2) {
    doTask3(result2, function (result3) {
      console.log("All tasks done");
    });
  });
});`,
      },
      { type: 'h3', text: 'Basic Promise Syntax' },
      {
        type: 'code',
        language: 'js',
        source: `const promise = new Promise(function (resolve, reject) {
  // Do some work...
  // Call resolve(result) if successful
  // Call reject(error) if there's an error
});

promise
  .then(function (result) {
    // This runs if the promise was resolved
  })
  .catch(function (error) {
    // This runs if the promise was rejected
  });`,
      },
      { type: 'h3', text: 'A Simple Example: Fake Async Task' },
      {
        type: 'code',
        language: 'js',
        source: `function waitTwoSeconds() {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      resolve("Done waiting");
    }, 2000);
  });
}

console.log("Start");

waitTwoSeconds()
  .then(function (message) {
    console.log(message); // "Done waiting"
  })
  .catch(function (error) {
    console.log("Something went wrong");
  });

console.log("End");`,
        output: 'Start\nEnd\nDone waiting',
      },
      { type: 'h3', text: 'Solving Callback Hell with Promises' },
      {
        type: 'code',
        language: 'js',
        source: `doTask1()
  .then(function (result1) {
    return doTask2(result1);
  })
  .then(function (result2) {
    return doTask3(result2);
  })
  .then(function (result3) {
    console.log("All tasks done");
  })
  .catch(function (error) {
    console.log("Something failed", error);
  });`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'A Promise is an object representing a value that may be available now, later, or never.',
          'Three states: **Pending** (not yet finished), **Resolved** (finished successfully), **Rejected** (finished with an error).',
          'Use `.then()` to handle success and `.catch()` to handle errors.',
          'Promises help write **cleaner async code**, especially when chaining tasks.',
        ],
      },
    ],
    sandbox: {
      title: 'Run Promise & Chaining Example',
      description: 'Click Run and watch Start -> End -> Step 1 -> Step 2 -> All tasks done!',
      mode: 'js',
      js: `function waitOneSecond(label) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(label), 900);
  });
}

console.log("Start");
waitOneSecond("Step 1 done")
  .then((res) => { console.log(res); return waitOneSecond("Step 2 done"); })
  .then((res) => { console.log(res); return waitOneSecond("All tasks done"); })
  .then((res) => console.log(res))
  .catch((err) => console.error("Failed:", err));
console.log("End");`,
    },
  },
  {
    slug: 'javascript-async-and-await',
    order: 65,
    part: 'javascript',
    title: 'JavaScript `async` and `await`',
    pages: 'pp. 237–244',
    summary: 'Write cleaner Promise-based code that reads like synchronous logic with async, await, and try...catch error handling.',
    relatedDays: [29, 30],
    sourceNote: 'PDF pages 241–244 duplicate pages 237–240 verbatim; consolidated here once.',
    blocks: [
      { type: 'p', text: 'Writing asynchronous code using `.then()` and `.catch()` works well, but as your code grows, it can still feel hard to follow. JavaScript gives us a cleaner way to work with Promises: **`async` and `await`**.' },
      { type: 'h3', text: 'What is `async`?' },
      { type: 'p', text: 'If you put the keyword `async` before a function, it **automatically returns a Promise**.' },
      {
        type: 'code',
        language: 'js',
        source: `async function greet() {
  return "Hello";
}

greet().then(function (message) {
  console.log(message); // "Hello"
});`,
      },
      { type: 'h3', text: 'What is `await`?' },
      { type: 'p', text: 'The `await` keyword is used **inside an `async` function**. It tells JavaScript to **wait for the Promise to resolve**, then continue.' },
      { type: 'h3', text: 'Basic Example' },
      {
        type: 'code',
        language: 'js',
        source: `function waitTwoSeconds() {
  return new Promise(function (resolve) {
    setTimeout(function () {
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
      },
      { type: 'h3', text: 'Why Use `async` and `await`?' },
      { type: 'p', text: 'Comparing the same logic using `.then()`:' },
      {
        type: 'code',
        language: 'js',
        source: `waitTwoSeconds().then(function (result) {
  console.log(result);
});`,
        explanation: 'With `await`, your code looks more like regular, synchronous code — even though it’s asynchronous.',
      },
      { type: 'h3', text: 'Handling Errors with `try...catch`' },
      {
        type: 'code',
        language: 'js',
        source: `function fakeTask(fail) {
  return new Promise(function (resolve, reject) {
    setTimeout(function () {
      if (fail) {
        reject("Something went wrong");
      } else {
        resolve("Task completed");
      }
    }, 1000);
  });
}

async function run() {
  try {
    const result = await fakeTask(false);
    console.log(result);
  } catch (error) {
    console.log("Caught error:", error);
  }
}

run();`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '`async` makes a function return a Promise.',
          '`await` pauses inside the function until the Promise is done.',
          'You can use `try...catch` to handle errors just like synchronous code.',
          '`async` / `await` makes asynchronous code easier to **read** and **write**.',
        ],
      },
    ],
    sandbox: {
      title: 'Test async/await & Rejection Handling',
      description: 'Change fakeTask(false) to fakeTask(true) to see try...catch catch the rejection!',
      mode: 'js',
      js: `function fakeTask(fail) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail) reject("Something went wrong");
      else resolve("Task completed");
    }, 800);
  });
}

async function run() {
  console.log("Start");
  try {
    const result = await fakeTask(false);
    console.log(result);
  } catch (error) {
    console.error("Caught error:", error);
  }
  console.log("End");
}

run();`,
    },
  },
  {
    slug: 'javascript-callbacks',
    order: 66,
    part: 'javascript',
    title: 'JavaScript Callbacks',
    pages: 'pp. 245–248',
    summary: 'Pass functions as arguments to run later — in custom helpers, setTimeout timers, inline callbacks, and DOM event listeners.',
    relatedDays: [20, 28],
    blocks: [
      { type: 'p', text: 'A **callback** is simply a **function passed as an argument to another function**, to be **called later**.' },
      { type: 'h3', text: 'Why Do We Need Callbacks?' },
      {
        type: 'list',
        items: ['When a timer finishes', 'When a user clicks a button', 'When some data is ready'],
      },
      { type: 'h3', text: 'Basic Example of a Callback' },
      {
        type: 'code',
        language: 'js',
        source: `function greet(name) {
  console.log("Hello, " + name);
}

function processUser(callback) {
  const userName = "Harry";
  callback(userName);
}

processUser(greet);`,
      },
      {
        type: 'list',
        items: [
          '`greet` is a function that prints a greeting.',
          '`processUser` receives a function (`callback`) and calls it later.',
          'So `processUser(greet)` ends up calling `greet("Harry")`.',
        ],
      },
      { type: 'h3', text: 'Callbacks in Asynchronous Code' },
      {
        type: 'code',
        language: 'js',
        source: `function showMessage() {
  console.log("This runs after 2 seconds");
}

setTimeout(showMessage, 2000);
console.log("This runs first");`,
        output: 'This runs first\nThis runs after 2 seconds',
      },
      { type: 'h3', text: 'Writing Inline Callback Functions' },
      {
        type: 'code',
        language: 'js',
        source: `setTimeout(function () {
  console.log("Hello after 1 second");
}, 1000);`,
      },
      { type: 'h3', text: 'Another Example with User Input (Browser Only)' },
      {
        type: 'code',
        language: 'js',
        source: `document.getElementById("btn").addEventListener("click", function () {
  console.log("Button clicked");
});`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'A callback is just a function passed to another function.',
          'It can be used to run code **later**.',
          'Commonly used in `setTimeout`, event listeners, and asynchronous operations.',
        ],
      },
    ],
    sandbox: {
      title: 'Run Synchronous & Async Callbacks',
      description: 'Execute processUser(greet) alongside setTimeout callbacks.',
      mode: 'js',
      js: `function greet(name) {
  console.log("Hello, " + name);
}
function processUser(callback) {
  const userName = "Harry";
  callback(userName);
}
processUser(greet);

setTimeout(() => console.log("This runs after 1 second"), 1000);
console.log("This runs first");`,
    },
  },
]

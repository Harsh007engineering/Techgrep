import type { HandbookChapter } from '../types'

export const jsPart1: HandbookChapter[] = [
  {
    slug: 'intro-to-javascript',
    order: 35,
    part: 'javascript',
    title: 'Introduction to JavaScript',
    pages: 'pp. 123–125',
    summary:
      'Learn what JavaScript adds to a webpage, compare inline, embedded, and external scripts, print values with console.log(), understand case sensitivity, and write comments.',
    relatedDays: [17],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Explain how HTML, CSS, and JavaScript divide responsibility on a webpage.',
      'Attach JavaScript to HTML using inline attributes, `<script>` tags, or external `.js` files.',
      'Inspect script output with `console.log()` in browser DevTools and recognize case sensitivity.',
      'Document intent cleanly using single-line and multi-line comments.',
    ],
    blocks: [
      { type: 'h3', text: 'What JavaScript Does' },
      {
        type: 'p',
        text: 'A webpage has three core layers: **HTML** defines the content and structure, **CSS** controls visual layout and styling, and **JavaScript** supplies **behavior and interactivity**. Whenever a page reacts to user input without reloading, JavaScript is doing the work.',
      },
      {
        type: 'list',
        items: [
          'Show a message, modal, or confirmation when someone clicks a button.',
          'Validate form fields, animate UI elements, or run interactive games.',
          'Request fresh data from an API and update parts of the page dynamically.',
        ],
      },
      {
        type: 'p',
        text: 'In the browser, JavaScript executes directly on the visitor’s device. That makes responses feel instant without waiting for a server round-trip on every click.',
      },
      { type: 'h3', text: 'Why Learn JavaScript First?' },
      {
        type: 'list',
        items: [
          'Built into **every modern browser** with zero installation required.',
          'The foundation of front-end frameworks such as **React, Vue, and Angular**.',
          'Runs outside the browser too — powering servers and CLIs through **Node.js**.',
        ],
      },
      { type: 'h3', text: 'Three Ways to Add JavaScript to HTML' },
      { type: 'h4', text: '1. Inline Event Attributes (Avoid for Real Projects)' },
      {
        type: 'p',
        text: 'You can place JavaScript directly inside an HTML attribute like `onclick`. It works for a tiny test, but mixing behavior into markup quickly becomes hard to read and maintain.',
      },
      {
        type: 'code',
        label: 'Inline click handler',
        language: 'html',
        source: `<button onclick="alert('Hello from inline JS!')">Click Me</button>`,
        output: 'Clicking "Click Me" displays: Hello from inline JS!',
        explanation:
          'When the user clicks the button, the browser executes the code inside `onclick` and triggers an alert message.',
        run: {
          mode: 'web',
          html: `<button onclick="alert('Hello from inline JS!')">Click Me</button>`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '2. Embedded `<script>` Tag Inside HTML' },
      {
        type: 'p',
        text: 'A `<script>` block inside your HTML file keeps markup and code separated within the same document — handy for quick demos and small experiments.',
      },
      {
        type: 'code',
        label: 'Embedded script tag',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <body>
    <h1>Hello World</h1>
    <script>
      console.log("JavaScript is working!");
    </script>
  </body>
</html>`,
        output: 'JavaScript is working!',
        explanation:
          'The browser renders the `<h1>` heading and then runs the JavaScript inside `<script>`, printing the message to the Console.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
  <body>
    <h1>Hello World</h1>
    <script>
      console.log("JavaScript is working!");
    </script>
  </body>
</html>`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '3. External `.js` File (Recommended)' },
      {
        type: 'p',
        text: 'In production projects, keep JavaScript in its own `.js` file and link it with `<script src="script.js"></script>`. Placing the tag near the end of `<body>` (or using `defer` in `<head>`) ensures the HTML elements exist before your script runs.',
      },
      {
        type: 'code',
        label: 'index.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <body>
    <h1>External Script Demo</h1>
    <script src="script.js"></script>
  </body>
</html>`,
        output: 'Hello from external JS file!',
        explanation:
          'The HTML page loads `script.js` separately, keeping structure and behavior clean, reusable across pages, and cacheable by the browser.',
        run: {
          mode: 'web',
          html: `<h1>External Script Demo</h1>\n<p>Open the Console output below to see the linked script run.</p>`,
          js: `console.log("Hello from external JS file!");`,
          defaultTab: 'html',
        },
      },
      {
        type: 'code',
        label: 'script.js',
        language: 'js',
        source: `console.log("Hello from external JS file!");`,
        output: 'Hello from external JS file!',
        explanation:
          'External `.js` files contain pure JavaScript — no `<script>` wrapper tags are needed inside them.',
        run: { mode: 'js', js: `console.log("Hello from external JS file!");` },
      },
      { type: 'h3', text: 'Your First JavaScript Statement' },
      {
        type: 'code',
        label: 'Printing with console.log()',
        language: 'js',
        source: `console.log("Hello JavaScript");`,
        output: 'Hello JavaScript',
        explanation:
          '`console.log()` outputs messages and values to the browser Console so you can inspect what your program is doing.',
        run: { mode: 'js', js: `console.log("Hello JavaScript");` },
      },
      {
        type: 'note',
        label: 'Opening the Browser Console',
        text: 'Right-click anywhere on a webpage, choose **Inspect**, and switch to the **Console** tab (shortcut: `Ctrl+Shift+J` on Windows/Linux or `Cmd+Option+J` on macOS). Every `console.log()` message appears there.',
      },
      { type: 'h3', text: 'JavaScript Is Case-Sensitive' },
      {
        type: 'p',
        text: 'Capitalization matters everywhere in JavaScript. `x` and `X` are two completely separate variables, and writing `Console.Log()` instead of `console.log()` causes an error.',
      },
      {
        type: 'code',
        label: 'Case sensitivity demo',
        language: 'js',
        source: `let x = 5;
let X = 10;
console.log(x);
console.log(X);`,
        output: '5\n10',
        explanation:
          'Because JavaScript distinguishes uppercase from lowercase letters, `x` holds `5` while `X` independently holds `10`.',
        run: { mode: 'js', js: `let x = 5;\nlet X = 10;\nconsole.log(x);\nconsole.log(X);` },
      },
      { type: 'h3', text: 'Comments in JavaScript' },
      {
        type: 'p',
        text: 'Comments are notes for humans that the JavaScript engine completely ignores. Use `//` for a single line or `/* ... */` for notes that span multiple lines.',
      },
      {
        type: 'code',
        label: 'Single-line and multi-line comments',
        language: 'js',
        source: `// This is a single-line comment

/*
  This is a
  multi-line comment
*/

console.log("Only executable code runs!");`,
        output: 'Only executable code runs!',
        explanation:
          'Both comment styles are skipped during execution; only the `console.log()` statement prints output.',
        run: {
          mode: 'js',
          js: `// This is a single-line comment\n\n/*\n  This is a\n  multi-line comment\n*/\n\nconsole.log("Only executable code runs!");`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `Console.log("Hello");`,
        right: `console.log("Hello");`,
        why: 'JavaScript is case-sensitive — `Console` with a capital `C` throws a `ReferenceError` because the built-in object is lowercase `console`.',
        language: 'js',
      },
      {
        wrong: `// Inside script.js\n<script>\n  console.log("Hi");\n</script>`,
        right: `// Inside script.js\nconsole.log("Hi");`,
        why: 'HTML `<script>` tags belong only in `.html` files. Putting them inside a `.js` file causes a syntax error.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Place JavaScript in external `.js` files instead of inline `onclick` attributes so markup and logic stay decoupled.',
      'Load scripts with `<script src="script.js" defer></script>` in `<head>` or put them right before `</body>` so the DOM is ready.',
      'Write comments that explain **why** a decision exists, not obvious restatements of what the line already says.',
      'Keep DevTools open while building so you catch typos and runtime errors immediately.',
    ],
    practice: [
      {
        title: 'Log a Three-Line Greeting',
        prompt:
          'Print your name, your favorite programming goal, and a short message using three `console.log()` calls, plus a single-line comment at the top.',
        hint: 'Start with `// My first script` and wrap text values in double or single quotes.',
        solution: `// My first script\nconsole.log("Name: Maya");\nconsole.log("Goal: Build interactive web apps");\nconsole.log("Ready to learn JavaScript!");`,
        language: 'js',
      },
      {
        title: 'Prove Case Sensitivity',
        prompt:
          'Declare two variables named `count` (value `3`) and `Count` (value `30`), then log both on separate lines to verify they do not overwrite each other.',
        hint: 'Use `let` for both variables and print each one with `console.log()`.',
        solution: `let count = 3;\nlet Count = 30;\nconsole.log(count);\nconsole.log(Count);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which approach is recommended for organizing JavaScript in real web projects?',
        options: [
          'Put all JavaScript inside inline `onclick` attributes',
          'Keep JavaScript in an external `.js` file linked with `<script src="...">`',
          'Paste `<script>` tags inside CSS stylesheets',
          'Write JavaScript inside HTML comments',
        ],
        correct: 1,
        explanation:
          'External `.js` files separate behavior from markup, stay easier to maintain, and can be cached by the browser across pages.',
      },
      {
        question: 'What happens when you run `let item = 1; let Item = 2; console.log(item, Item);`?',
        options: [
          'It prints `2 2` because `Item` overwrites `item`',
          'It throws a `SyntaxError` for duplicate variable names',
          'It prints `1 2` because JavaScript is case-sensitive',
          'It prints `undefined 2`',
        ],
        correct: 2,
        explanation:
          'Because JavaScript treats uppercase and lowercase letters differently, `item` and `Item` are two distinct variables.',
      },
    ],
    revisionNotes: [
      'HTML builds structure, CSS adds style, and JavaScript drives interactivity in the browser (and backend with Node.js).',
      'Prefer external `.js` files linked via `<script src="script.js"></script>` over inline handlers.',
      '`console.log()` prints values to the browser DevTools Console for quick debugging.',
      'JavaScript is strictly case-sensitive (`x` and `X` are different identifiers).',
      'Use `//` for single-line comments and `/* ... */` for multi-line comments.',
    ],
    sandbox: {
      title: 'Run Your First JavaScript Code',
      description: 'Edit the messages, add comments, or test different casing for x and X, then click Run.',
      mode: 'js',
      js: `// First JavaScript program
console.log("Hello JavaScript");

/*
  Case sensitivity check:
  x and X store separate values.
*/
let x = 5;
let X = 10;
console.log("x =", x);
console.log("X =", X);`,
    },
  },
  {
    slug: 'variables-and-data-types-js',
    order: 36,
    part: 'javascript',
    title: 'Variables and Data Types in JavaScript',
    pages: 'pp. 126–129',
    summary:
      'Compare let, const, and var, explore all 7 primitive types and reference types, see copy-by-value vs copy-by-reference in action, and inspect values with typeof.',
    relatedDays: [17, 18],
    difficulty: 'Beginner',
    readMinutes: 8,
    objectives: [
      'Choose correctly between `const`, `let`, and legacy `var` based on reassignment and scope.',
      'Distinguish the 7 primitive types from reference types like objects, arrays, and functions.',
      'Predict how copying primitives differs from copying object references.',
      'Use `typeof` accurately while recognizing quirks like `typeof null === "object"`.',
    ],
    blocks: [
      { type: 'h3', text: 'What Is a Variable?' },
      {
        type: 'p',
        text: 'A **variable** is a named label that points to a value in memory so your program can store, reuse, and update data. Modern JavaScript declares variables with `let` or `const`, while older code sometimes uses `var`.',
      },
      {
        type: 'code',
        label: 'Declaring variables',
        language: 'js',
        source: `let name = "Aarav";
const age = 25;
var city = "Bengaluru";

console.log(name);
console.log(age);
console.log(city);`,
        output: 'Aarav\n25\nBengaluru',
        explanation:
          'Each keyword binds a label to a value: `name` holds a string, `age` holds a number, and `city` holds a string.',
        run: {
          mode: 'js',
          js: `let name = "Aarav";\nconst age = 25;\nvar city = "Bengaluru";\n\nconsole.log(name);\nconsole.log(age);\nconsole.log(city);`,
        },
      },
      { type: 'h3', text: '`let` vs `const` vs `var`' },
      {
        type: 'table',
        columns: ['Keyword', 'Reassignable?', 'Block Scoped?', 'Hoisted?'],
        rows: [
          ['`let`', 'Yes', 'Yes', 'Yes (TDZ — cannot read early)'],
          ['`const`', 'No', 'Yes', 'Yes (TDZ — cannot read early)'],
          ['`var`', 'Yes', 'No (function-scoped)', 'Yes (initialized to `undefined`)'],
        ],
      },
      {
        type: 'code',
        label: 'let allows reassignment; const protects the binding',
        language: 'js',
        source: `let score = 0;
score = 10;
console.log("score:", score);

const pi = 3.14159;
// pi = 3.14; // Throws TypeError: Assignment to constant variable
console.log("pi:", pi);`,
        output: 'score: 10\npi: 3.14159',
        explanation:
          'Use `let` when a variable must be reassigned later (like a game score). Use `const` by default for bindings that should not be reassigned (like `pi`).',
        run: {
          mode: 'js',
          js: `let score = 0;\nscore = 10;\nconsole.log("score:", score);\n\nconst pi = 3.14159;\nconsole.log("pi:", pi);`,
        },
      },
      {
        type: 'warning',
        label: 'Avoid `var` in New Code',
        text: '`var` ignores block boundaries (`{ ... }`) and initializes to `undefined` before its declaration line, which easily causes subtle bugs. Stick to `const` by default and `let` when reassigning.',
      },
      { type: 'h3', text: '1. Primitive (Value) Data Types' },
      {
        type: 'p',
        text: 'Primitives represent single, **immutable** values. JavaScript has **7 primitive data types**:',
      },
      {
        type: 'table',
        columns: ['Data Type', 'Example', 'Purpose'],
        rows: [
          ['`string`', '`"Hello World"`', 'Text data'],
          ['`number`', '`42`, `3.14`, `-100`', 'Integers and decimals'],
          ['`boolean`', '`true`, `false`', 'Logical yes/no values'],
          ['`null`', '`null`', 'Intentional empty value'],
          ['`undefined`', '`undefined`', 'Declared, not yet assigned'],
          ['`bigint`', '`12345678901234567890n`', 'Arbitrarily large integers'],
          ['`symbol`', '`Symbol("id")`', 'Guaranteed unique identifier'],
        ],
      },
      {
        type: 'code',
        label: 'Primitive examples',
        language: 'js',
        source: `let name = "Aarav";
let age = 25;
let isActive = true;
let noValue = null;
let notDefined;
let big = 12345678901234567890n;
let id = Symbol("id");

console.log(name, age, isActive);
console.log(noValue, notDefined);
console.log(big, id);`,
        output: 'Aarav 25 true\nnull undefined\n12345678901234567890 Symbol(id)',
        explanation:
          'Leaving `notDefined` without an assignment automatically gives it `undefined`, while `noValue` is intentionally set to `null`. Note that `String(bigint)` formats the digits without the `n` suffix.',
        run: {
          mode: 'js',
          js: `let name = "Aarav";\nlet age = 25;\nlet isActive = true;\nlet noValue = null;\nlet notDefined;\nlet big = 12345678901234567890n;\nlet id = Symbol("id");\n\nconsole.log(name, age, isActive);\nconsole.log(noValue, notDefined);\nconsole.log(big, id);`,
        },
      },
      {
        type: 'note',
        label: 'Classic JavaScript Quirk',
        text: '`typeof null` returns `"object"` because of a historical bug from JavaScript’s earliest version. Always check for null explicitly with `value === null`.',
      },
      { type: 'h3', text: '2. Non-Primitive (Reference) Data Types' },
      {
        type: 'p',
        text: 'Reference types store collections or behaviors and are **mutable**. A variable holding one stores a reference (memory address) to the object rather than the object’s raw contents directly.',
      },
      {
        type: 'table',
        columns: ['Type', 'Example'],
        rows: [
          ['Object', '`{ name: "Maya" }`'],
          ['Array', '`[1, 2, 3]`'],
          ['Function', '`function greet() {}`'],
          ['Built-in Objects', '`Date`, `RegExp`, `Map`, `Set`'],
        ],
      },
      {
        type: 'code',
        label: 'Reference type examples',
        language: 'js',
        source: `let person = { name: "Maya", age: 25 };
let colors = ["red", "blue", "green"];
let greet = function () {
  console.log("Hi!");
};

console.log(person);
console.log(colors);
greet();`,
        output: '{\n  "name": "Maya",\n  "age": 25\n}\n["red", "blue", "green"]\nHi!',
        explanation:
          'Objects group named properties, arrays keep ordered lists, and functions store reusable logic that can be called later.',
        run: {
          mode: 'js',
          js: `let person = { name: "Maya", age: 25 };\nlet colors = ["red", "blue", "green"];\nlet greet = function () {\n  console.log("Hi!");\n};\n\nconsole.log(person);\nconsole.log(colors);\ngreet();`,
        },
      },
      { type: 'h3', text: 'Copy by Value vs Copy by Reference' },
      {
        type: 'table',
        columns: ['Feature', 'Primitive', 'Reference'],
        rows: [
          ['Stored as', 'Actual value', 'Reference (memory address)'],
          ['Mutable?', 'Immutable', 'Mutable'],
          ['Copied as', 'Independent value copy', 'Shared reference copy'],
        ],
      },
      {
        type: 'code',
        label: 'Primitive copy vs object reference',
        language: 'js',
        source: `let a = 10;
let b = a;
b = 20;
console.log("a:", a, "b:", b);

let obj1 = { x: 1 };
let obj2 = obj1;
obj2.x = 2;
console.log("obj1.x:", obj1.x, "obj2.x:", obj2.x);`,
        output: 'a: 10 b: 20\nobj1.x: 2 obj2.x: 2',
        explanation:
          'Changing `b` leaves `a` at `10` because numbers copy by value. Changing `obj2.x` updates `obj1.x` too because both variables point to the same object.',
        run: {
          mode: 'js',
          js: `let a = 10;\nlet b = a;\nb = 20;\nconsole.log("a:", a, "b:", b);\n\nlet obj1 = { x: 1 };\nlet obj2 = obj1;\nobj2.x = 2;\nconsole.log("obj1.x:", obj1.x, "obj2.x:", obj2.x);`,
        },
      },
      { type: 'h3', text: 'Checking Types with `typeof`' },
      {
        type: 'code',
        label: 'Inspecting values with typeof',
        language: 'js',
        source: `console.log(typeof "Hello");
console.log(typeof 100);
console.log(typeof true);
console.log(typeof undefined);
console.log(typeof null);
console.log(typeof {});
console.log(typeof []);
console.log(typeof function () {});
console.log(typeof 10n);
console.log(typeof Symbol("k"));
console.log(Array.isArray([]));`,
        output:
          'string\nnumber\nboolean\nundefined\nobject\nobject\nobject\nfunction\nbigint\nsymbol\ntrue',
        explanation:
          '`typeof` identifies most primitives and functions cleanly, but returns `"object"` for both `null` and arrays — use `Array.isArray()` to detect arrays.',
        run: {
          mode: 'js',
          js: `console.log(typeof "Hello");\nconsole.log(typeof 100);\nconsole.log(typeof true);\nconsole.log(typeof undefined);\nconsole.log(typeof null);\nconsole.log(typeof {});\nconsole.log(typeof []);\nconsole.log(typeof function () {});\nconsole.log(typeof 10n);\nconsole.log(typeof Symbol("k"));\nconsole.log(Array.isArray([]));`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `if (typeof data === "array") {\n  console.log("It is an array");\n}`,
        right: `if (Array.isArray(data)) {\n  console.log("It is an array");\n}`,
        why: '`typeof []` returns `"object"`, never `"array"`. Always use `Array.isArray()` to test whether a value is an array.',
        language: 'js',
      },
      {
        wrong: `const profile = { name: "Riya" };\nprofile = { name: "Dev" };`,
        right: `const profile = { name: "Riya" };\nprofile.name = "Dev";`,
        why: '`const` locks the variable binding (it cannot be reassigned to a brand-new object), though properties inside the existing object can still be updated.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Default to `const` for every variable; switch to `let` only when you genuinely need to reassign it.',
      'Avoid `var` so block scoping protects variables inside `if` blocks and loops.',
      'Check for null with `value === null` and for arrays with `Array.isArray(value)` instead of relying only on `typeof`.',
      'Copy an object with `{ ...obj }` or an array with `[...arr]` when you want to avoid mutating the original shallow copy.',
    ],
    practice: [
      {
        title: 'Declare One Variable per Type',
        prompt:
          'Create variables holding a string, a number, a boolean, `null`, `undefined`, and an object, then log the `typeof` result for each one.',
        hint: 'Use `let empty;` to create an `undefined` variable without assigning a value.',
        solution: `const title = "JS";\nconst count = 7;\nconst isReady = true;\nconst empty = null;\nlet unset;\nconst user = { name: "Alex" };\n\nconsole.log(typeof title, typeof count, typeof isReady);\nconsole.log(typeof empty, typeof unset, typeof user);`,
        language: 'js',
      },
      {
        title: 'Avoid Accidental Shared Mutation',
        prompt:
          'Create `cart1 = ["pen"]`, make a shallow copy `cart2` using spread (`[...cart1]`), push `"book"` to `cart2`, and log both arrays to confirm `cart1` stayed unchanged.',
        hint: 'Writing `const cart2 = [...cart1];` creates a separate array in memory.',
        solution: `const cart1 = ["pen"];\nconst cart2 = [...cart1];\ncart2.push("book");\nconsole.log("cart1:", cart1);\nconsole.log("cart2:", cart2);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `typeof null` return in JavaScript?',
        options: ['"null"', '"undefined"', '"object"', '"empty"'],
        correct: 2,
        explanation:
          'Due to a legacy bug from JavaScript’s first implementation, `typeof null` evaluates to `"object"`. Use strict equality (`=== null`) to detect `null`.',
      },
      {
        question: 'What is printed by `let a = { n: 1 }; let b = a; b.n = 9; console.log(a.n);`?',
        options: ['1', '9', 'undefined', 'Throws a TypeError'],
        correct: 1,
        explanation:
          'Objects are reference types, so `b = a` copies the reference. Mutating `b.n` updates the single shared object visible through `a.n`.',
      },
    ],
    revisionNotes: [
      'Prefer `const` by default, use `let` for reassignable values, and avoid legacy `var`.',
      'The 7 primitives are `string`, `number`, `boolean`, `null`, `undefined`, `bigint`, and `symbol` — all immutable and copied by value.',
      'Objects, arrays, and functions are reference types — mutable and copied by reference.',
      '`typeof null` and `typeof []` both return `"object"`; check with `=== null` and `Array.isArray()`.',
    ],
    sandbox: {
      title: 'Test Value vs Reference & typeof',
      description: 'Experiment with copying primitives vs objects, and inspect typeof and Array.isArray results.',
      mode: 'js',
      js: `let a = 10;
let b = a;
b = 20;
console.log("Primitive a:", a, "b:", b);

let obj1 = { x: 1 };
let obj2 = obj1;
obj2.x = 2;
console.log("Reference obj1.x:", obj1.x, "obj2.x:", obj2.x);

console.log("typeof null:", typeof null);
console.log("typeof []:", typeof []);
console.log("Array.isArray([]):", Array.isArray([]));`,
    },
  },
  {
    slug: 'naming-variables-js',
    order: 37,
    part: 'javascript',
    title: 'Naming Variables in JavaScript',
    pages: 'pp. 130–132',
    summary:
      'Follow JavaScript’s 5 identifier naming rules, write clean camelCase names, avoid reserved keywords, and signal boolean intent with is/has/can prefixes.',
    relatedDays: [17],
    difficulty: 'Beginner',
    readMinutes: 4,
    objectives: [
      'Apply JavaScript’s syntax rules for valid variable identifiers.',
      'Format multi-word variable names consistently using `camelCase`.',
      'Choose descriptive names that communicate purpose without cryptic abbreviations.',
      'Name boolean flags clearly with `is`, `has`, or `can` prefixes.',
    ],
    blocks: [
      { type: 'h3', text: 'Five Rules for Naming Variables' },
      { type: 'h4', text: '1. Start with a Letter, Underscore (`_`), or Dollar Sign (`$`)' },
      {
        type: 'p',
        text: 'Digits can appear *after* the first character, but never at the very beginning.',
      },
      {
        type: 'code',
        label: 'Valid vs invalid starting characters',
        language: 'js',
        source: `let name = "Alex";
let _count = 4;
let $price = 19.99;

// Invalid:
// let 1user = "Sam"; // SyntaxError: cannot start with a number
console.log(name, _count, $price);`,
        output: 'Alex 4 19.99',
        explanation:
          'Starting with a letter, `_`, or `$` is valid syntax; leading digits like `1user` fail to parse.',
        run: {
          mode: 'js',
          js: `let name = "Alex";\nlet _count = 4;\nlet $price = 19.99;\nconsole.log(name, _count, $price);`,
        },
      },
      { type: 'h4', text: '2. Use `camelCase` for Multi-Word Names' },
      {
        type: 'p',
        text: 'In JavaScript, the standard convention is **camelCase**: start the first word lowercase and capitalize the first letter of every following word.',
      },
      {
        type: 'code',
        label: 'camelCase convention',
        language: 'js',
        source: `let userName = "Priya";
let totalAmount = 250;
let isLoggedIn = true;

console.log(userName, totalAmount, isLoggedIn);`,
        output: 'Priya 250 true',
        explanation:
          'Every identifier reads smoothly without spaces or underscores while matching JavaScript’s built-in API style.',
        run: {
          mode: 'js',
          js: `let userName = "Priya";\nlet totalAmount = 250;\nlet isLoggedIn = true;\nconsole.log(userName, totalAmount, isLoggedIn);`,
        },
      },
      { type: 'h4', text: '3. Be Descriptive and Meaningful' },
      {
        type: 'code',
        label: 'Clarity over single letters',
        language: 'js',
        source: `let age = 25;       // Acceptable in tiny scopes
let userAge = 25;   // Clear and specific
let a = 25;         // Cryptic — avoid

console.log(age, userAge, a);`,
        output: '25 25 25',
        explanation:
          'All three variables store `25`, yet `userAge` immediately tells the next reader what the number represents.',
        run: {
          mode: 'js',
          js: `let age = 25;\nlet userAge = 25;\nlet a = 25;\nconsole.log(age, userAge, a);`,
        },
      },
      { type: 'h4', text: '4. Never Use Reserved Keywords' },
      {
        type: 'p',
        text: 'Words that belong to JavaScript syntax — such as `let`, `const`, `function`, `return`, `class`, and `if` — cannot be used as variable names.',
      },
      {
        type: 'code',
        label: 'Avoid reserved keywords',
        language: 'js',
        source: `// Invalid syntax:
// let let = 1;
// let function = "run";

// Descriptive valid alternatives:
let userRole = "editor";
let actionName = "run";
console.log(userRole, actionName);`,
        output: 'editor run',
        explanation:
          'Choosing specific nouns avoids colliding with JavaScript’s reserved keywords.',
        run: {
          mode: 'js',
          js: `let userRole = "editor";\nlet actionName = "run";\nconsole.log(userRole, actionName);`,
        },
      },
      { type: 'h4', text: '5. No Spaces or Special Symbols (`@`, `-`, `#`)' },
      {
        type: 'code',
        label: 'Spaces and hyphens are invalid',
        language: 'js',
        source: `// Invalid:
// let user name = "Dev";  // spaces not allowed
// let user-name = "Dev";  // hyphen is read as subtraction!
// let user@id = 12;       // special symbols not allowed

let user_name = "Dev"; // Valid, though camelCase is preferred
let userName = "Dev";  // Preferred JavaScript style
console.log(user_name, userName);`,
        output: 'Dev Dev',
        explanation:
          'JavaScript parses `-` as subtraction, so `user-name` breaks. Underscores work syntactically, though `camelCase` is the community standard.',
        run: {
          mode: 'js',
          js: `let user_name = "Dev";\nlet userName = "Dev";\nconsole.log(user_name, userName);`,
        },
      },
      { type: 'h3', text: 'Good vs Poor Examples' },
      {
        type: 'code',
        label: 'Comparing naming quality',
        language: 'js',
        source: `// Good names
let firstName = "Maya";
let totalPrice = 100;
let isAvailable = true;

// Poor names (avoid)
let x = "Maya";
let user_123_abc = 25;
// let 1user = "Rohan"; // Invalid syntax

console.log(firstName, totalPrice, isAvailable);
console.log("Poorly named:", x, user_123_abc);`,
        output: 'Maya 100 true\nPoorly named: Maya 25',
        explanation:
          'Meaningful names make logic self-documenting without needing extra comments to decode what `x` or `user_123_abc` holds.',
        run: {
          mode: 'js',
          js: `let firstName = "Maya";\nlet totalPrice = 100;\nlet isAvailable = true;\nlet x = "Maya";\nlet user_123_abc = 25;\nconsole.log(firstName, totalPrice, isAvailable);\nconsole.log("Poorly named:", x, user_123_abc);`,
        },
      },
      { type: 'h3', text: 'Naming Boolean Variables' },
      {
        type: 'p',
        text: 'Prefix variables that store `true` or `false` with `is`, `has`, or `can` so `if` conditions read like plain English sentences.',
      },
      {
        type: 'code',
        label: 'Boolean prefixes',
        language: 'js',
        source: `let isLoggedIn = true;
let hasAccess = false;
let canEdit = true;

console.log("isLoggedIn:", isLoggedIn);
console.log("hasAccess:", hasAccess);
console.log("canEdit:", canEdit);`,
        output: 'isLoggedIn: true\nhasAccess: false\ncanEdit: true',
        explanation:
          'Prefixes like `is`, `has`, and `can` immediately tell anyone reading your code that the value is a boolean flag.',
        run: {
          mode: 'js',
          js: `let isLoggedIn = true;\nlet hasAccess = false;\nlet canEdit = true;\nconsole.log("isLoggedIn:", isLoggedIn);\nconsole.log("hasAccess:", hasAccess);\nconsole.log("canEdit:", canEdit);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `let total-price = 100;\nlet 2ndItem = "Book";`,
        right: `let totalPrice = 100;\nlet secondItem = "Book";`,
        why: 'Hyphens are treated as the minus operator and identifiers cannot begin with digits.',
        language: 'js',
      },
      {
        wrong: `let login = true;\nlet data = "Kabir";`,
        right: `let isLoggedIn = true;\nlet studentName = "Kabir";`,
        why: 'Generic nouns obscure whether `login` is a function or boolean, and what kind of value `data` holds.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use `camelCase` for variables and functions; reserve `UPPER_SNAKE_CASE` for fixed constants like `MAX_RETRIES`.',
      'Prefix booleans with `is`, `has`, or `can` (e.g., `isLoading`, `hasDiscount`, `canSubmit`).',
      'Use plural nouns for arrays (`users`, `orderItems`) so readers immediately know the value is a list.',
      'Spell words out clearly instead of using cryptic abbreviations like `usrNm` or `tmp1`.',
    ],
    practice: [
      {
        title: 'Refactor Poor Variable Names',
        prompt:
          'Rename `a = "Zoya"`, `b = 499`, and `c = false` (representing a customer name, cart subtotal, and free-shipping eligibility) into clear, idiomatic `camelCase` variables and log them.',
        hint: 'Use a boolean prefix like `has` or `is` for `c`.',
        solution: `const customerName = "Zoya";\nconst cartSubtotal = 499;\nconst hasFreeShipping = false;\nconsole.log(customerName, cartSubtotal, hasFreeShipping);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which variable name is INVALID syntax in JavaScript?',
        options: ['`_total`', '`$amount`', '`first_name`', '`1stPlace`'],
        correct: 3,
        explanation:
          'Identifiers may start with a letter, `_`, or `$`, but never with a digit like `1`.',
      },
      {
        question: 'Which name best follows JavaScript conventions for a boolean checking edit permission?',
        options: ['`edit`', '`canEdit`', '`can-edit`', '`flag1`'],
        correct: 1,
        explanation:
          '`canEdit` uses `camelCase` and the `can` prefix so its true/false meaning is obvious at a glance.',
      },
    ],
    revisionNotes: [
      'Identifiers must start with a letter, `_`, or `$` — never a digit.',
      'No spaces, hyphens (`-`), or symbols like `@` and `#` are allowed in variable names.',
      'Never use reserved JavaScript keywords (`let`, `const`, `function`, `return`, etc.).',
      'Follow `camelCase` and write descriptive names, using `is`/`has`/`can` prefixes for booleans.',
    ],
    sandbox: {
      title: 'Test Valid Variable Names',
      description: 'Try uncommenting an invalid name like `let 1user = "Sam"` to observe the SyntaxError!',
      mode: 'js',
      js: `let firstName = "Maya";
let totalPrice = 100;
let _count = 3;
let $price = 49.99;
let isLoggedIn = true;
let hasAccess = false;
let canEdit = true;

// Uncomment to test an invalid identifier:
// let 1user = "Sam";

console.log({ firstName, totalPrice, _count, $price, isLoggedIn, hasAccess, canEdit });`,
    },
  },
  {
    slug: 'operators-in-javascript',
    order: 38,
    part: 'javascript',
    title: 'Operators in JavaScript',
    pages: 'pp. 133–135',
    summary:
      'Use arithmetic, assignment, comparison (== vs ===), logical (&&, ||, !), and ternary operators to compute values and express conditions.',
    relatedDays: [18],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Perform calculations with arithmetic operators including `%` (remainder) and `**` (exponent).',
      'Update variables concisely using compound assignment operators (`+=`, `-=`, `*=`, `/=`, `%=`).',
      'Distinguish loose equality (`==`) from strict equality (`===`).',
      'Combine conditions with `&&`, `||`, `!` and simplify short decisions with the ternary operator.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Operators are symbols that transform or compare values — for instance, `+` adds numbers, `=` assigns a value, and `===` tests whether two values match in both value and type.',
      },
      { type: 'h3', text: '1. Arithmetic Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Description', 'Example', 'Result'],
        rows: [
          ['`+`', 'Addition', '`5 + 2`', '`7`'],
          ['`-`', 'Subtraction', '`5 - 2`', '`3`'],
          ['`*`', 'Multiplication', '`5 * 2`', '`10`'],
          ['`/`', 'Division', '`10 / 2`', '`5`'],
          ['`%`', 'Modulus (remainder)', '`5 % 2`', '`1`'],
          ['`**`', 'Exponentiation', '`2 ** 3`', '`8`'],
          ['`++`', 'Increment by 1', '`let x = 1; x++;`', '`x` is `2`'],
          ['`--`', 'Decrement by 1', '`let x = 2; x--;`', '`x` is `1`'],
        ],
      },
      {
        type: 'code',
        label: 'Arithmetic in action',
        language: 'js',
        source: `console.log(5 + 2);
console.log(5 - 2);
console.log(5 * 2);
console.log(10 / 2);
console.log(5 % 2);
console.log(2 ** 3);

let x = 1;
x++;
console.log("after x++:", x);
let y = 2;
y--;
console.log("after y--:", y);`,
        output: '7\n3\n10\n5\n1\n8\nafter x++: 2\nafter y--: 1',
        explanation:
          'Remainder (`%`) is great for checking even/odd numbers (`n % 2 === 0`). Postfix `x++` increments `x` by 1 after returning its previous value.',
        run: {
          mode: 'js',
          js: `console.log(5 + 2);\nconsole.log(5 - 2);\nconsole.log(5 * 2);\nconsole.log(10 / 2);\nconsole.log(5 % 2);\nconsole.log(2 ** 3);\nlet x = 1;\nx++;\nconsole.log("after x++:", x);\nlet y = 2;\ny--;\nconsole.log("after y--:", y);`,
        },
      },
      { type: 'h3', text: '2. Assignment Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Example', 'Equivalent To'],
        rows: [
          ['`=`', '`x = 5`', 'Assign `5` to `x`'],
          ['`+=`', '`x += 2`', '`x = x + 2`'],
          ['`-=`', '`x -= 3`', '`x = x - 3`'],
          ['`*=`', '`x *= 4`', '`x = x * 4`'],
          ['`/=`', '`x /= 2`', '`x = x / 2`'],
          ['`%=`', '`x %= 2`', '`x = x % 2`'],
        ],
      },
      {
        type: 'code',
        label: 'Compound assignment updates',
        language: 'js',
        source: `let n = 5;
n += 2;
console.log("after += 2:", n);
n -= 3;
console.log("after -= 3:", n);
n *= 4;
console.log("after *= 4:", n);
n /= 2;
console.log("after /= 2:", n);
n %= 3;
console.log("after %= 3:", n);`,
        output: 'after += 2: 7\nafter -= 3: 4\nafter *= 4: 16\nafter /= 2: 8\nafter %= 3: 2',
        explanation:
          'Each shorthand operator calculates the new value using the current value of `n` and stores the result right back into `n`.',
        run: {
          mode: 'js',
          js: `let n = 5;\nn += 2;\nconsole.log("after += 2:", n);\nn -= 3;\nconsole.log("after -= 3:", n);\nn *= 4;\nconsole.log("after *= 4:", n);\nn /= 2;\nconsole.log("after /= 2:", n);\nn %= 3;\nconsole.log("after %= 3:", n);`,
        },
      },
      { type: 'h3', text: '3. Comparison Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Description', 'Example', 'Result'],
        rows: [
          ['`==`', 'Loose equal (coerces types)', "`5 == '5'`", '`true`'],
          ['`===`', 'Strict equal (value + type)', "`5 === '5'`", '`false`'],
          ['`!=`', 'Loose not equal', "`5 != '5'`", '`false`'],
          ['`!==`', 'Strict not equal', "`5 !== '5'`", '`true`'],
          ['`>`', 'Greater than', '`5 > 3`', '`true`'],
          ['`<`', 'Less than', '`5 < 3`', '`false`'],
          ['`>=`', 'Greater than or equal', '`5 >= 5`', '`true`'],
          ['`<=`', 'Less than or equal', '`3 <= 5`', '`true`'],
        ],
      },
      {
        type: 'code',
        label: 'Loose vs strict comparison',
        language: 'js',
        source: `console.log("5 == '5':", 5 == "5");
console.log("5 === '5':", 5 === "5");
console.log("5 != '5':", 5 != "5");
console.log("5 !== '5':", 5 !== "5");
console.log("5 > 3:", 5 > 3);
console.log("3 <= 5:", 3 <= 5);`,
        output: "5 == '5': true\n5 === '5': false\n5 != '5': false\n5 !== '5': true\n5 > 3: true\n3 <= 5: true",
        explanation:
          '`==` converts `"5"` into `5` before comparing, which can hide bugs. `===` checks both value and data type, so `5 === "5"` is `false`.',
        run: {
          mode: 'js',
          js: `console.log("5 == '5':", 5 == "5");\nconsole.log("5 === '5':", 5 === "5");\nconsole.log("5 != '5':", 5 != "5");\nconsole.log("5 !== '5':", 5 !== "5");\nconsole.log("5 > 3:", 5 > 3);\nconsole.log("3 <= 5:", 3 <= 5);`,
        },
      },
      { type: 'h3', text: '4. Logical Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Description', 'Example', 'Result'],
        rows: [
          ['`&&`', 'Logical AND (both true)', '`true && false`', '`false`'],
          ['`||`', 'Logical OR (at least one true)', '`true || false`', '`true`'],
          ['`!`', 'Logical NOT (flip boolean)', '`!true`', '`false`'],
        ],
      },
      {
        type: 'code',
        label: 'Combining checks with &&, ||, and !',
        language: 'js',
        source: `let age = 20;
if (age > 18 && age < 60) {
  console.log("You are eligible");
}
console.log("true || false:", true || false);
console.log("!true:", !true);`,
        output: 'You are eligible\ntrue || false: true\n!true: false',
        explanation:
          'Because `20` is both greater than `18` AND less than `60`, the `&&` condition passes. `||` succeeds if either side is true, and `!` inverts a boolean.',
        run: {
          mode: 'js',
          js: `let age = 20;\nif (age > 18 && age < 60) {\n  console.log("You are eligible");\n}\nconsole.log("true || false:", true || false);\nconsole.log("!true:", !true);`,
        },
      },
      { type: 'h3', text: '5. Ternary Operator (`? :`)' },
      {
        type: 'p',
        text: 'The ternary operator is a compact expression for choosing between two values: `condition ? valueIfTrue : valueIfFalse`.',
      },
      {
        type: 'code',
        label: 'Ternary shorthand',
        language: 'js',
        source: `let age = 17;
let result = age >= 18 ? "Adult" : "Minor";
console.log(result);`,
        output: 'Minor',
        explanation:
          'Since `17 >= 18` is `false`, JavaScript evaluates the expression after `:` and assigns `"Minor"` to `result`.',
        run: {
          mode: 'js',
          js: `let age = 17;\nlet result = age >= 18 ? "Adult" : "Minor";\nconsole.log(result);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `if (age = 18) {\n  console.log("Eighteen");\n}`,
        right: `if (age === 18) {\n  console.log("Eighteen");\n}`,
        why: 'A single `=` assigns `18` to `age` instead of comparing it, which is truthy and always enters the `if` block.',
        language: 'js',
      },
      {
        wrong: `console.log("5" + 2); // Expecting 7`,
        right: `console.log(Number("5") + 2); // 7`,
        why: 'When either side of `+` is a string, JavaScript performs string concatenation (`"52"`) instead of numeric addition.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always default to strict equality (`===` and `!==`) to prevent surprising type coercion.',
      'Use parentheses around complex `&&` / `||` conditions so precedence is crystal clear.',
      'Reserve ternary operators for concise two-branch expressions; switch to `if...else` for nested logic.',
      'Use `%` to check divisibility (e.g., `num % 2 === 0` tests for even numbers).',
    ],
    practice: [
      {
        title: 'Even or Odd Checker',
        prompt:
          'Given `const num = 14`, use `%` and a ternary operator to print `"Even"` if it divides cleanly by 2 or `"Odd"` otherwise.',
        hint: 'Test `num % 2 === 0`.',
        solution: `const num = 14;\nconst label = num % 2 === 0 ? "Even" : "Odd";\nconsole.log(num, "is", label);`,
        language: 'js',
      },
      {
        title: 'Discount Eligibility',
        prompt:
          'Check whether a shopper with `total = 1200` and `isMember = false` qualifies for a discount (`total >= 1000 || isMember`). Log the boolean result.',
        hint: 'Use the logical OR operator (`||`).',
        solution: `const total = 1200;\nconst isMember = false;\nconst getsDiscount = total >= 1000 || isMember;\nconsole.log("Discount eligible:", getsDiscount);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `5 === "5"` evaluate to?',
        options: ['`true`', '`false`', '`"55"`', 'Throws a `TypeError`'],
        correct: 1,
        explanation:
          'Strict equality (`===`) compares both type and value. A `number` is never strictly equal to a `string`.',
      },
      {
        question: 'What is the value of `11 % 4`?',
        options: ['`2`', '`2.75`', '`3`', '`1`'],
        correct: 2,
        explanation:
          '4 fits into 11 twice (2 × 4 = 8), leaving a remainder of `3`.',
      },
    ],
    revisionNotes: [
      'Arithmetic operators cover `+`, `-`, `*`, `/`, `%` (remainder), `**` (exponent), `++`, and `--`.',
      'Compound assignment (`+=`, `-=`, `*=`, `/=`, `%=`) reads, updates, and reassigns in one step.',
      'Prefer `===` and `!==` over `==` and `!=` to avoid unintended type coercion.',
      'Combine booleans with `&&` (AND), `||` (OR), and `!` (NOT); use `cond ? a : b` for concise two-way choices.',
    ],
    sandbox: {
      title: 'Test All JS Operators',
      description: 'Compare loose == vs strict === and experiment with arithmetic, logical, and ternary expressions.',
      mode: 'js',
      js: `console.log("5 + 2 =", 5 + 2, "| 5 % 2 =", 5 % 2, "| 2 ** 3 =", 2 ** 3);
console.log("5 == '5':", 5 == "5");
console.log("5 === '5':", 5 === "5");
console.log("true && false:", true && false);
console.log("true || false:", true || false);
console.log("!false:", !false);

let age = 17;
let result = age >= 18 ? "Adult" : "Minor";
console.log("Age", age, "->", result);`,
    },
  },
  {
    slug: 'if-else-statements-js',
    order: 39,
    part: 'javascript',
    title: 'If-Else Statements in JavaScript',
    pages: 'pp. 136–138',
    summary:
      'Branch program logic cleanly using if, else, else-if ladders, nested conditionals, and the ternary shorthand.',
    relatedDays: [18, 19],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Write `if...else` statements to execute different code paths based on boolean conditions.',
      'Order `if...else if...else` ladders properly from strictest threshold to fallback.',
      'Model multi-step checks with nested `if` blocks (and know when `&&` is cleaner).',
      'Simplify direct value assignments with the ternary operator.',
    ],
    blocks: [
      { type: 'h3', text: 'What Is an If-Else Statement?' },
      {
        type: 'p',
        text: 'Conditional statements let your program choose between paths at runtime. An `if` block runs only when its condition evaluates to truthy; an optional `else` block handles everything else.',
      },
      { type: 'h3', text: 'Basic Syntax' },
      {
        type: 'code',
        label: 'Basic if-else structure',
        language: 'js',
        source: `let isRaining = true;

if (isRaining) {
  console.log("Bring an umbrella.");
} else {
  console.log("Enjoy the sunshine.");
}`,
        output: 'Bring an umbrella.',
        explanation:
          'Because `isRaining` is `true`, JavaScript runs the first block and skips the `else` block completely.',
        run: {
          mode: 'js',
          js: `let isRaining = true;\n\nif (isRaining) {\n  console.log("Bring an umbrella.");\n} else {\n  console.log("Enjoy the sunshine.");\n}`,
        },
      },
      { type: 'h3', text: 'Age Check Example' },
      {
        type: 'code',
        label: 'Two-branch decision',
        language: 'js',
        source: `let age = 18;

if (age >= 18) {
  console.log("You are an adult.");
} else {
  console.log("You are a minor.");
}`,
        output: 'You are an adult.',
        explanation:
          'Using `>=` includes `18` itself, so the first branch matches and prints `"You are an adult."`.',
        run: {
          mode: 'js',
          js: `let age = 18;\n\nif (age >= 18) {\n  console.log("You are an adult.");\n} else {\n  console.log("You are a minor.");\n}`,
        },
      },
      { type: 'h3', text: 'The `if-else-if` Ladder' },
      {
        type: 'p',
        text: 'When checking multiple ranges, chain `else if` clauses. JavaScript evaluates them **top to bottom** and stops at the very first matching condition.',
      },
      {
        type: 'code',
        label: 'Grade ladder',
        language: 'js',
        source: `let score = 85;

if (score >= 90) {
  console.log("Grade: A");
} else if (score >= 80) {
  console.log("Grade: B");
} else if (score >= 70) {
  console.log("Grade: C");
} else {
  console.log("Grade: F");
}`,
        output: 'Grade: B',
        explanation:
          '`85 >= 90` is `false`, so JavaScript checks `85 >= 80` (`true`), logs `"Grade: B"`, and skips the remaining clauses.',
        run: {
          mode: 'js',
          js: `let score = 85;\n\nif (score >= 90) {\n  console.log("Grade: A");\n} else if (score >= 80) {\n  console.log("Grade: B");\n} else if (score >= 70) {\n  console.log("Grade: C");\n} else {\n  console.log("Grade: F");\n}`,
        },
      },
      { type: 'h3', text: 'Nested `if` Statements' },
      {
        type: 'p',
        text: 'You can place one `if` inside another when a second check only makes sense after the first succeeds — for example, checking for an ID only when someone meets the minimum age.',
      },
      {
        type: 'code',
        label: 'Nested access check',
        language: 'js',
        source: `let age = 25;
let hasID = true;

if (age >= 18) {
  if (hasID) {
    console.log("Access granted.");
  } else {
    console.log("ID required.");
  }
} else {
  console.log("Access denied. You must be at least 18.");
}`,
        output: 'Access granted.',
        explanation:
          'First the outer condition confirms `age >= 18`. Then the inner condition checks `hasID` so each failure gives a specific message.',
        run: {
          mode: 'js',
          js: `let age = 25;\nlet hasID = true;\n\nif (age >= 18) {\n  if (hasID) {\n    console.log("Access granted.");\n  } else {\n    console.log("ID required.");\n  }\n} else {\n  console.log("Access denied. You must be at least 18.");\n}`,
        },
      },
      { type: 'h3', text: 'Ternary Operator (Short Form)' },
      {
        type: 'code',
        label: 'One-line conditional value',
        language: 'js',
        source: `let isLoggedIn = true;
let message = isLoggedIn ? "Welcome back!" : "Please log in.";
console.log(message);`,
        output: 'Welcome back!',
        explanation:
          'For simple value choices between two strings, a ternary reads cleanly on one line without repeating `message = ...`.',
        run: {
          mode: 'js',
          js: `let isLoggedIn = true;\nlet message = isLoggedIn ? "Welcome back!" : "Please log in.";\nconsole.log(message);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `let score = 95;\nif (score >= 70) console.log("C");\nelse if (score >= 90) console.log("A");`,
        right: `let score = 95;\nif (score >= 90) console.log("A");\nelse if (score >= 70) console.log("C");`,
        why: 'Conditions run top to bottom and stop at the first match. Putting `>= 70` before `>= 90` prevents `"A"` from ever running.',
        language: 'js',
      },
      {
        wrong: `if (isLoggedIn === true) {\n  console.log("Welcome");\n}`,
        right: `if (isLoggedIn) {\n  console.log("Welcome");\n}`,
        why: 'Boolean variables already evaluate to `true` or `false` — comparing them to `true` is redundant.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Order `else if` thresholds from highest to lowest (or strictest to broadest) so later branches stay reachable.',
      'Always include an `else` fallback when an unexpected input could slip past every condition.',
      'Combine independent checks with `&&` or use early returns inside functions to avoid deeply nested `if` blocks.',
      'Use curly braces `{}` around `if` bodies even for one line so adding a second statement later cannot introduce bugs.',
    ],
    practice: [
      {
        title: 'Ticket Pricing Ladder',
        prompt:
          'Write an `if...else if...else` chain for `let age = 65` that prints `"Free"` under 5, `"Child ticket"` for 5–17, `"Senior ticket"` for 60+, and `"Adult ticket"` otherwise.',
        hint: 'Check `age < 5`, then `age < 18`, then `age >= 60`, then `else`.',
        solution: `let age = 65;\nif (age < 5) {\n  console.log("Free");\n} else if (age < 18) {\n  console.log("Child ticket");\n} else if (age >= 60) {\n  console.log("Senior ticket");\n} else {\n  console.log("Adult ticket");\n}`,
        language: 'js',
      },
      {
        title: 'Sign Classifier',
        prompt:
          'Test `let num = -4` and log `"Positive"`, `"Negative"`, or `"Zero"`.',
        hint: 'Check `num > 0`, then `num < 0`, and handle `0` in `else`.',
        solution: `let num = -4;\nif (num > 0) {\n  console.log("Positive");\n} else if (num < 0) {\n  console.log("Negative");\n} else {\n  console.log("Zero");\n}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'In an `if...else if...else` ladder, how many branches execute for one run?',
        options: [
          'Every branch whose condition is true',
          'Only the very first matching branch (or `else` if none match)',
          'At least two branches',
          'Only the last matching branch',
        ],
        correct: 1,
        explanation:
          'Once JavaScript finds a matching condition in an `if...else if` chain, it executes that block and skips every remaining clause.',
      },
      {
        question: 'With `let score = 92`, what prints if `if (score >= 70)` appears BEFORE `else if (score >= 90)`?',
        options: ['"A"', '"C"', 'Both "C" and "A"', 'Nothing'],
        correct: 1,
        explanation:
          '`92 >= 70` is true first, so JavaScript enters that branch and never reaches `else if (score >= 90)`.',
      },
    ],
    revisionNotes: [
      '`if` executes when a condition is truthy; `else` catches the fallback case.',
      '`else if` evaluates top to bottom — only the first true branch runs.',
      'Order numeric thresholds from strictest to broadest so high values aren’t shadowed.',
      'Nest `if` blocks when a follow-up check depends on the first, or use ternary `? :` for simple value picks.',
    ],
    sandbox: {
      title: 'Test Grade Ladder & Nested If',
      description: 'Change score, age, or hasID and re-run to test every branch.',
      mode: 'js',
      js: `let score = 85;
if (score >= 90) {
  console.log("Grade: A");
} else if (score >= 80) {
  console.log("Grade: B");
} else if (score >= 70) {
  console.log("Grade: C");
} else {
  console.log("Grade: F");
}

let age = 25;
let hasID = true;
if (age >= 18) {
  console.log(hasID ? "Access granted." : "ID required.");
} else {
  console.log("Access denied.");
}`,
    },
  },
  {
    slug: 'objects-in-javascript-deep-dive',
    order: 40,
    part: 'javascript',
    title: 'Objects in JavaScript – Deep Dive',
    pages: 'pp. 139–142',
    summary:
      'Model structured data with key-value objects, access keys via dot and bracket notation, mutate/delete properties, check existence, nest objects, iterate with for...in, and write methods using this.',
    relatedDays: [22],
    difficulty: 'Intermediate',
    readMinutes: 9,
    objectives: [
      'Create objects with literal syntax and read keys with dot or bracket notation.',
      'Add, update, delete, and verify properties using `in` or `Object.hasOwn()` / `hasOwnProperty()`.',
      'Iterate over keys with `for...in` and access values inside nested objects.',
      'Define object methods (including shorthand syntax) that read sibling properties with `this`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'An **object** groups related **key-value pairs** (called properties) into a single variable. Objects are the primary way JavaScript represents real-world entities like users, products, settings, and API payloads.',
      },
      { type: 'h3', text: 'Creating an Object' },
      {
        type: 'code',
        label: 'Object literal syntax',
        language: 'js',
        source: `let person = {
  name: "Maya",
  age: 30,
  isEmployed: true,
};

console.log(person);`,
        output: '{\n  "name": "Maya",\n  "age": 30,\n  "isEmployed": true\n}',
        explanation:
          'Curly braces `{}` define an object literal where each property pairs a string key with any value — primitives, arrays, nested objects, or functions.',
        run: {
          mode: 'js',
          js: `let person = {\n  name: "Maya",\n  age: 30,\n  isEmployed: true,\n};\nconsole.log(person);`,
        },
      },
      { type: 'h3', text: 'Accessing Properties: Dot vs Bracket Notation' },
      {
        type: 'p',
        text: 'Dot notation (`person.name`) is concise for normal identifier keys. Bracket notation (`person["home city"]` or `person[key]`) is required whenever the key has spaces/special characters or lives inside a variable.',
      },
      {
        type: 'code',
        label: 'Dot, bracket, and dynamic key lookup',
        language: 'js',
        source: `let person = {
  name: "Maya",
  age: 30,
  isEmployed: true,
  "home city": "Pune",
};

console.log(person.name);
console.log(person["age"]);
console.log(person["home city"]);

let key = "isEmployed";
console.log(person[key]);`,
        output: 'Maya\n30\nPune\ntrue',
        explanation:
          '`person[key]` evaluates the variable `key` to `"isEmployed"` and fetches `person["isEmployed"]`. Writing `person.key` would look for a literal property named `"key"`.',
        run: {
          mode: 'js',
          js: `let person = {\n  name: "Maya",\n  age: 30,\n  isEmployed: true,\n  "home city": "Pune",\n};\nconsole.log(person.name);\nconsole.log(person["age"]);\nconsole.log(person["home city"]);\nlet key = "isEmployed";\nconsole.log(person[key]);`,
        },
      },
      { type: 'h3', text: 'Modifying, Adding & Deleting Properties' },
      {
        type: 'code',
        label: 'Mutating an object',
        language: 'js',
        source: `let person = { name: "Maya", age: 30 };

// Modify existing properties
person.age = 31;
person["name"] = "Rohan";

// Add new properties
person.city = "Delhi";
person["hobby"] = "Reading";

// Delete a property
delete person.hobby;

console.log(person);`,
        output: '{\n  "name": "Rohan",\n  "age": 31,\n  "city": "Delhi"\n}',
        explanation:
          'Assigning to an existing key updates it, assigning to a missing key adds it, and `delete` removes the property from the object.',
        run: {
          mode: 'js',
          js: `let person = { name: "Maya", age: 30 };\nperson.age = 31;\nperson["name"] = "Rohan";\nperson.city = "Delhi";\nperson["hobby"] = "Reading";\ndelete person.hobby;\nconsole.log(person);`,
        },
      },
      { type: 'h3', text: 'Checking If a Property Exists' },
      {
        type: 'code',
        label: 'Using in and hasOwnProperty()',
        language: 'js',
        source: `let person = { name: "Rohan", age: 31, city: "Delhi" };

console.log("age" in person);
console.log(person.hasOwnProperty("city"));
console.log(Object.hasOwn(person, "hobby"));`,
        output: 'true\ntrue\nfalse',
        explanation:
          '`"age" in person` checks both own and inherited keys. `hasOwnProperty()` and modern `Object.hasOwn()` check only properties defined directly on the object.',
        run: {
          mode: 'js',
          js: `let person = { name: "Rohan", age: 31, city: "Delhi" };\nconsole.log("age" in person);\nconsole.log(person.hasOwnProperty("city"));\nconsole.log(Object.hasOwn(person, "hobby"));`,
        },
      },
      { type: 'h3', text: 'Looping Through Object Properties' },
      {
        type: 'code',
        label: 'Iterating keys with for...in',
        language: 'js',
        source: `let person = { name: "Rohan", age: 31, city: "Delhi" };

for (let key in person) {
  console.log(key + ": " + person[key]);
}`,
        output: 'name: Rohan\nage: 31\ncity: Delhi',
        explanation:
          'On each turn, `key` holds the property name as a string, so bracket notation `person[key]` retrieves its corresponding value.',
        run: {
          mode: 'js',
          js: `let person = { name: "Rohan", age: 31, city: "Delhi" };\nfor (let key in person) {\n  console.log(key + ": " + person[key]);\n}`,
        },
      },
      { type: 'h3', text: 'Nested Objects' },
      {
        type: 'code',
        label: 'Reading nested properties',
        language: 'js',
        source: `let student = {
  name: "Kabir",
  address: {
    city: "Mumbai",
    pin: 400001,
  },
};

console.log(student.address.city);
console.log(student.address.pin);`,
        output: 'Mumbai\n400001',
        explanation:
          'Chaining dots steps one level deeper per dot: first into `address`, then to `city` and `pin`.',
        run: {
          mode: 'js',
          js: `let student = {\n  name: "Kabir",\n  address: {\n    city: "Mumbai",\n    pin: 400001,\n  },\n};\nconsole.log(student.address.city);\nconsole.log(student.address.pin);`,
        },
      },
      { type: 'h3', text: 'Objects and Methods (`this`)' },
      {
        type: 'p',
        text: 'Functions attached to an object are called **methods**. Inside a regular or shorthand method, `this` refers to the object the method was called on.',
      },
      {
        type: 'code',
        label: 'Standard method definition',
        language: 'js',
        source: `let user = {
  name: "Neha",
  greet: function () {
    console.log("Hello, " + this.name);
  },
};

user.greet();`,
        output: 'Hello, Neha',
        explanation:
          'Calling `user.greet()` binds `this` to `user`, so `this.name` resolves to `"Neha"`.',
        run: {
          mode: 'js',
          js: `let user = {\n  name: "Neha",\n  greet: function () {\n    console.log("Hello, " + this.name);\n  },\n};\nuser.greet();`,
        },
      },
      {
        type: 'code',
        label: 'ES6 shorthand method syntax',
        language: 'js',
        source: `let user = {
  name: "Neha",
  greet() {
    console.log("Hello, " + this.name);
  },
};

user.greet();`,
        output: 'Hello, Neha',
        explanation:
          'Shorthand `greet() { ... }` behaves identically to `greet: function () { ... }` with less boilerplate.',
        run: {
          mode: 'js',
          js: `let user = {\n  name: "Neha",\n  greet() {\n    console.log("Hello, " + this.name);\n  },\n};\nuser.greet();`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `const field = "name";\nconsole.log(person.field);`,
        right: `const field = "name";\nconsole.log(person[field]);`,
        why: 'Dot notation looks up the literal key `"field"` (returning `undefined`), whereas bracket notation evaluates the variable `field`.',
        language: 'js',
      },
      {
        wrong: `const user = {\n  name: "Neha",\n  greet: () => console.log("Hi, " + this.name),\n};`,
        right: `const user = {\n  name: "Neha",\n  greet() {\n    console.log("Hi, " + this.name);\n  },\n};`,
        why: 'Arrow functions do not get their own `this` binding, so `this.name` is `undefined`. Use a regular or shorthand method.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use dot notation for known identifier keys and bracket notation for dynamic keys or keys containing spaces/hyphens.',
      'Prefer `Object.hasOwn(obj, key)` over `obj.hasOwnProperty(key)` in modern code — it works safely even on objects without a prototype.',
      'Use shorthand method syntax (`greet() {}`) whenever defining methods that rely on `this`.',
      'Declare objects with `const` so the variable reference cannot accidentally be overwritten with a primitive.',
    ],
    practice: [
      {
        title: 'Book Summary Object',
        prompt:
          'Create a `book` object with `title`, `author`, `pages`, and a shorthand `summary()` method that logs `"<title> by <author> (<pages> pages)"`.',
        hint: 'Reference `this.title`, `this.author`, and `this.pages` inside `summary()`.',
        solution: `const book = {\n  title: "Eloquent JS",\n  author: "Marijn Haverbeke",\n  pages: 472,\n  summary() {\n    console.log(this.title + " by " + this.author + " (" + this.pages + " pages)");\n  },\n};\nbook.summary();`,
        language: 'js',
      },
      {
        title: 'Dynamic Key Lookup',
        prompt:
          'Given `const scores = { math: 91, science: 88, english: 95 }`, write a `for...in` loop to print each subject and score.',
        hint: 'Use `scores[subject]` inside the loop.',
        solution: `const scores = { math: 91, science: 88, english: 95 };\nfor (let subject in scores) {\n  console.log(subject + ": " + scores[subject]);\n}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'When MUST you use bracket notation (`obj[key]`) instead of dot notation?',
        options: [
          'Whenever the value is a number',
          'When the property name is stored in a variable or contains spaces/special characters',
          'When modifying an existing property',
          'When reading a nested object',
        ],
        correct: 1,
        explanation:
          'Dot notation only accepts static identifier names; dynamic variables and keys like `"home city"` require brackets.',
      },
      {
        question: 'What does `delete obj.hobby` do?',
        options: [
          'Sets `obj.hobby` to `null`',
          'Removes the `hobby` key from `obj`',
          'Deletes the entire `obj` variable',
          'Converts `hobby` into `false`',
        ],
        correct: 1,
        explanation:
          'The `delete` operator removes the property itself so `"hobby" in obj` becomes `false`.',
      },
    ],
    revisionNotes: [
      'Objects store mutable key-value pairs inside `{}`.',
      'Use dot notation for standard keys and bracket notation for dynamic variables or keys with spaces.',
      'Add/update with assignment, remove with `delete`, and verify ownership with `Object.hasOwn()` or `in`.',
      'Loop over object keys with `for...in` and access values via `obj[key]`.',
      'Define object methods with shorthand `method() {}` so `this` binds to the object.',
    ],
    sandbox: {
      title: 'Objects, Nesting & Methods',
      description: 'Run to inspect property access, mutation, existence checks, for...in iteration, and methods using this.',
      mode: 'js',
      js: `let person = { name: "Maya", age: 30, isEmployed: true };
let key = "isEmployed";
console.log(person.name, person["age"], person[key]);

person.age = 31;
person.city = "Delhi";
console.log("age in person:", "age" in person);

for (let k in person) {
  console.log(k + ": " + person[k]);
}

let user = {
  name: "Neha",
  greet() {
    console.log("Hello, " + this.name);
  },
};
user.greet();`,
    },
  },
  {
    slug: 'loops-in-javascript',
    order: 41,
    part: 'javascript',
    title: 'Loops in JavaScript',
    pages: 'pp. 143–146',
    summary:
      'Automate repetitive work using for, while, do...while, for...of (iterables), and for...in (object keys).',
    relatedDays: [19],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Trace initialization, condition, and update steps inside a `for` loop.',
      'Differentiate pre-checked `while` loops from post-checked `do...while` loops.',
      'Iterate over array and string values with `for...of`.',
      'Iterate over object property keys with `for...in`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Loops repeat a block of code automatically so you don’t copy-paste the same statements dozens of times. Choosing the right loop depends on whether you have a counter, a condition, an iterable list, or an object’s keys.',
      },
      { type: 'h3', text: '1. `for` Loop' },
      {
        type: 'p',
        text: 'Best when you know how many iterations you need. A `for` header has three parts:',
      },
      {
        type: 'list',
        items: [
          '**initialization**: runs once before the loop begins (e.g., `let i = 0`).',
          '**condition**: tested before every iteration; stops when `false`.',
          '**finalExpression**: runs at the end of each pass (e.g., `i++`).',
        ],
      },
      {
        type: 'code',
        label: 'Counting with a for loop',
        language: 'js',
        source: `for (let i = 0; i < 5; i++) {
  console.log(i);
}`,
        output: '0\n1\n2\n3\n4',
        explanation:
          '`i` starts at `0`, increments by `1` after each print, and stops as soon as `i < 5` becomes `false` (when `i` reaches `5`).',
        run: {
          mode: 'js',
          js: `for (let i = 0; i < 5; i++) {\n  console.log(i);\n}`,
        },
      },
      { type: 'h3', text: '2. `while` Loop' },
      {
        type: 'p',
        text: 'A `while` loop checks its condition **before** every pass. If the condition starts out `false`, the body runs **zero times**.',
      },
      {
        type: 'code',
        label: 'Repeating with while',
        language: 'js',
        source: `let count = 0;
while (count < 3) {
  console.log(count);
  count++;
}`,
        output: '0\n1\n2',
        explanation:
          'Each iteration prints `count` and increments it so the condition eventually becomes `false` and the loop terminates.',
        run: {
          mode: 'js',
          js: `let count = 0;\nwhile (count < 3) {\n  console.log(count);\n  count++;\n}`,
        },
      },
      { type: 'h3', text: '3. `do...while` Loop' },
      {
        type: 'p',
        text: 'Unlike `while`, a `do...while` loop executes its body first and evaluates the condition afterward — guaranteeing **at least one run**.',
      },
      {
        type: 'code',
        label: 'Guaranteed first pass with do...while',
        language: 'js',
        source: `let num = 0;
do {
  console.log(num);
  num++;
} while (num < 1);`,
        output: '0',
        explanation:
          'The body prints `0` and updates `num` to `1`. Then `1 < 1` evaluates to `false`, so the loop ends after that single pass.',
        run: {
          mode: 'js',
          js: `let num = 0;\ndo {\n  console.log(num);\n  num++;\n} while (num < 1);`,
        },
      },
      { type: 'h3', text: '4. `for...of` Loop (Values of Iterables)' },
      {
        type: 'p',
        text: 'Use `for...of` to read values directly from iterables such as **arrays** and **strings** without managing an index counter.',
      },
      {
        type: 'code',
        label: 'Looping over array and string values',
        language: 'js',
        source: `let colors = ["red", "green", "blue"];
for (let color of colors) {
  console.log(color);
}

for (let ch of "JS") {
  console.log("char:", ch);
}`,
        output: 'red\ngreen\nblue\nchar: J\nchar: S',
        explanation:
          'On each pass, `color` receives the next element in `colors`, and `ch` receives the next character in `"JS"`.',
        run: {
          mode: 'js',
          js: `let colors = ["red", "green", "blue"];\nfor (let color of colors) {\n  console.log(color);\n}\nfor (let ch of "JS") {\n  console.log("char:", ch);\n}`,
        },
      },
      { type: 'h3', text: '5. `for...in` Loop (Keys of an Object)' },
      {
        type: 'p',
        text: 'Use `for...in` to walk through the enumerable property names (keys) of an object.',
      },
      {
        type: 'code',
        label: 'Looping over object keys',
        language: 'js',
        source: `let person = { name: "Maya", age: 30 };
for (let prop in person) {
  console.log(prop + ": " + person[prop]);
}`,
        output: 'name: Maya\nage: 30',
        explanation:
          '`prop` holds `"name"` and then `"age"`, letting `person[prop]` fetch each corresponding value.',
        run: {
          mode: 'js',
          js: `let person = { name: "Maya", age: 30 };\nfor (let prop in person) {\n  console.log(prop + ": " + person[prop]);\n}`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `let i = 0;\nwhile (i < 3) {\n  console.log(i);\n}`,
        right: `let i = 0;\nwhile (i < 3) {\n  console.log(i);\n  i++;\n}`,
        why: 'Forgetting to update the loop variable keeps `i < 3` permanently `true`, causing an infinite loop that freezes the program.',
        language: 'js',
      },
      {
        wrong: `const nums = [10, 20];\nfor (let item in nums) console.log(item); // prints "0", "1"`,
        right: `const nums = [10, 20];\nfor (let item of nums) console.log(item); // prints 10, 20`,
        why: '`for...in` iterates over string keys/indexes (`"0"`, `"1"`), whereas `for...of` gives the actual array values.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use `for...of` for arrays and strings whenever you do not need the numeric index.',
      'Reserve `for...in` for plain objects; avoid it on arrays.',
      'Declare the `for` counter with `let` (never omit the keyword) so it stays scoped inside the loop.',
      'Double-check that every `while` and `do...while` loop moves closer to its exit condition on every pass.',
    ],
    practice: [
      {
        title: 'Sum Numbers 1 to 10',
        prompt:
          'Use a `for` loop to add the integers from `1` through `10` into a `total` variable, then print the result (`55`).',
        hint: 'Initialize `let total = 0;` outside the loop and run `total += i` inside.',
        solution: `let total = 0;\nfor (let i = 1; i <= 10; i++) {\n  total += i;\n}\nconsole.log("Total:", total);`,
        language: 'js',
      },
      {
        title: 'Countdown with while',
        prompt:
          'Start at `let n = 3` and use a `while` loop to log `3`, `2`, `1`, then `"Go!"` after the loop finishes.',
        hint: 'Loop while `n > 0` and decrement with `n--`.',
        solution: `let n = 3;\nwhile (n > 0) {\n  console.log(n);\n  n--;\n}\nconsole.log("Go!");`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which loop is guaranteed to execute its body at least once even if its condition is `false`?',
        options: ['`for`', '`while`', '`do...while`', '`for...of`'],
        correct: 2,
        explanation:
          '`do...while` evaluates its condition at the end of the block, after the first execution has already completed.',
      },
      {
        question: 'Which loop directly gives you the VALUES of an array like `["a", "b", "c"]`?',
        options: ['`for...in`', '`for...of`', '`do...in`', '`switch`'],
        correct: 1,
        explanation:
          '`for...of` reads values from iterables (arrays, strings, etc.), while `for...in` reads keys.',
      },
    ],
    revisionNotes: [
      '`for` bundles initialization, condition, and update when you know the loop count.',
      '`while` tests before running (may run 0 times); `do...while` tests after running (runs at least once).',
      '`for...of` loops through **values** of iterables like arrays and strings.',
      '`for...in` loops through **keys** of an object.',
    ],
    sandbox: {
      title: 'Run All 5 Loop Types',
      description: 'Compare for, while, do...while, for...of, and for...in outputs side by side.',
      mode: 'js',
      js: `console.log("-- for --");
for (let i = 0; i < 5; i++) console.log(i);

console.log("-- while --");
let count = 0;
while (count < 3) { console.log(count); count++; }

console.log("-- do...while --");
let num = 0;
do { console.log(num); num++; } while (num < 1);

console.log("-- for...of --");
for (let color of ["red", "green", "blue"]) console.log(color);

console.log("-- for...in --");
let person = { name: "Maya", age: 30 };
for (let prop in person) console.log(prop + ": " + person[prop]);`,
    },
  },
  {
    slug: 'control-flow-in-javascript',
    order: 42,
    part: 'javascript',
    title: 'Control Flow in JavaScript',
    pages: 'pp. 147–149',
    summary:
      'Steer step-by-step execution with if/else if/else, switch statements (break and default), loop choices, and break/continue modifiers.',
    relatedDays: [19],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Describe how conditionals and loops override JavaScript’s default top-to-bottom execution.',
      'Use `switch` with `case`, `break`, and `default` to compare one value against fixed options.',
      'Pick `for`, `while`, or `do...while` based on whether the repetition count is known.',
      'Apply `break` and `continue` to alter loop flow mid-iteration.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**Control flow** describes the order in which JavaScript runs statements. By default, code executes line by line from top to bottom. Two tools let you steer that path:',
      },
      {
        type: 'list',
        items: [
          '**Conditional statements** (`if`, `else if`, `else`, `switch`) choose which block runs.',
          '**Loops** (`for`, `while`, `do...while`) repeat a block until a condition changes.',
        ],
      },
      { type: 'h3', text: '1. `if`, `else if`, and `else`' },
      {
        type: 'p',
        text: 'Only the **first** condition that evaluates to `true` runs; every following branch is skipped.',
      },
      {
        type: 'code',
        label: 'Age category branching',
        language: 'js',
        source: `let age = 18;
if (age >= 18) {
  console.log("You are an adult");
} else if (age >= 13) {
  console.log("You are a teenager");
} else {
  console.log("You are a child");
}`,
        output: 'You are an adult',
        explanation:
          '`age >= 18` matches immediately, so `"You are an adult"` prints and the remaining branches are ignored.',
        run: {
          mode: 'js',
          js: `let age = 18;\nif (age >= 18) {\n  console.log("You are an adult");\n} else if (age >= 13) {\n  console.log("You are a teenager");\n} else {\n  console.log("You are a child");\n}`,
        },
      },
      { type: 'h3', text: '2. `switch` Statement' },
      {
        type: 'p',
        text: 'Use `switch` when matching a single expression against **multiple fixed values** (strict `===` comparison). Put `break` at the end of each case to prevent falling into the next one, and include `default` as a fallback.',
      },
      {
        type: 'code',
        label: 'Day selector with switch',
        language: 'js',
        source: `let day = "Monday";

switch (day) {
  case "Monday":
    console.log("Start of the week");
    break;
  case "Friday":
    console.log("End of the week");
    break;
  default:
    console.log("Midweek day");
}`,
        output: 'Start of the week',
        explanation:
          '`day` strictly equals `"Monday"`, so that branch prints and `break` immediately exits the `switch` block.',
        run: {
          mode: 'js',
          js: `let day = "Monday";\nswitch (day) {\n  case "Monday":\n    console.log("Start of the week");\n    break;\n  case "Friday":\n    console.log("End of the week");\n    break;\n  default:\n    console.log("Midweek day");\n}`,
        },
      },
      { type: 'h3', text: '3. Loops Recap: Picking the Right Loop' },
      {
        type: 'list',
        items: [
          '`for`: best when you **know** how many times to repeat.',
          '`while`: best when the repetition count is **unknown** ahead of time.',
          '`do...while`: like `while`, except the body executes **at least once** even if the condition starts `false`.',
        ],
      },
      {
        type: 'code',
        label: 'for, while, and do...while recap',
        language: 'js',
        source: `for (let i = 1; i <= 5; i++) {
  console.log("Count:", i);
}

let i = 1;
while (i <= 3) {
  console.log("While loop:", i);
  i++;
}

let j = 1;
do {
  console.log("Do while:", j);
  j++;
} while (j <= 3);`,
        output:
          'Count: 1\nCount: 2\nCount: 3\nCount: 4\nCount: 5\nWhile loop: 1\nWhile loop: 2\nWhile loop: 3\nDo while: 1\nDo while: 2\nDo while: 3',
        explanation:
          'Each loop runs cleanly with its own counter (`i` inside `for` is block-scoped, so reusing `let i` afterward does not conflict).',
        run: {
          mode: 'js',
          js: `for (let i = 1; i <= 5; i++) {\n  console.log("Count:", i);\n}\nlet i = 1;\nwhile (i <= 3) {\n  console.log("While loop:", i);\n  i++;\n}\nlet j = 1;\ndo {\n  console.log("Do while:", j);\n  j++;\n} while (j <= 3);`,
        },
      },
      { type: 'h3', text: '4. Steering Loops with `break` and `continue`' },
      {
        type: 'p',
        text: '`break` exits the loop immediately, while `continue` skips just the current turn and jumps to the next iteration.',
      },
      {
        type: 'code',
        label: 'Skipping an iteration with continue',
        language: 'js',
        source: `for (let i = 1; i <= 5; i++) {
  if (i === 3) continue; // skip 3
  console.log(i);
}`,
        output: '1\n2\n4\n5',
        explanation:
          'When `i` equals `3`, `continue` bypasses `console.log(i)` and moves directly to `i = 4`.',
        run: {
          mode: 'js',
          js: `for (let i = 1; i <= 5; i++) {\n  if (i === 3) continue;\n  console.log(i);\n}`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `let role = "admin";\nswitch (role) {\n  case "admin":\n    console.log("Full access");\n  case "user":\n    console.log("Limited access");\n}`,
        right: `let role = "admin";\nswitch (role) {\n  case "admin":\n    console.log("Full access");\n    break;\n  case "user":\n    console.log("Limited access");\n    break;\n}`,
        why: 'Omitting `break` causes fall-through, so JavaScript runs `"user"` right after `"admin"` even though it did not match.',
        language: 'js',
      },
      {
        wrong: `switch (day) {\n  case "monday": console.log("Start"); break;\n} // day is "Monday"`,
        right: `switch (day.toLowerCase()) {\n  case "monday": console.log("Start"); break;\n}`,
        why: '`switch` uses strict `===` comparison, which is case-sensitive. Normalize text if user casing can vary.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always end each `switch` case with `break` (or `return` inside a function) unless intentional grouping is needed.',
      'Include a `default` branch in every `switch` to handle unexpected values gracefully.',
      'Use `switch` for discrete exact matches and `if...else if` for ranges like `score >= 80`.',
      'Use `continue` to skip invalid entries early instead of wrapping an entire loop body in nested `if` blocks.',
    ],
    practice: [
      {
        title: 'Traffic Light Switch',
        prompt:
          'Given `let signal = "yellow"`, write a `switch` statement printing `"Stop"` for `"red"`, `"Slow down"` for `"yellow"`, `"Go"` for `"green"`, and `"Invalid signal"` as default.',
        hint: 'Add `break;` after each case so cases do not fall through.',
        solution: `let signal = "yellow";\nswitch (signal) {\n  case "red":\n    console.log("Stop");\n    break;\n  case "yellow":\n    console.log("Slow down");\n    break;\n  case "green":\n    console.log("Go");\n    break;\n  default:\n    console.log("Invalid signal");\n}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What happens in a `switch` statement when you forget `break` at the end of a matching `case`?',
        options: [
          'JavaScript throws a `SyntaxError`',
          'Execution exits the `switch` automatically',
          'Execution falls through into the next `case` block',
          'The `switch` restarts from the first case',
        ],
        correct: 2,
        explanation:
          'Without `break`, JavaScript keeps executing subsequent `case` bodies (fall-through) until it hits a `break` or the closing brace.',
      },
      {
        question: 'Which comparison rule does `switch` use to match cases?',
        options: ['Loose equality (`==`)', 'Strict equality (`===`)', 'Substring check', 'Case-insensitive match'],
        correct: 1,
        explanation:
          '`switch` tests each `case` against the expression using strict equality (`===`).',
      },
    ],
    revisionNotes: [
      'Conditionals (`if`, `else if`, `else`, `switch`) decide which path executes.',
      '`switch` matches fixed values with `===`; remember `break` and `default`.',
      'Choose `for` for known counts, `while` for unknown counts, and `do...while` when at least one pass is required.',
      'Use `break` to terminate a loop early and `continue` to skip a single turn.',
    ],
    sandbox: {
      title: 'Test switch & continue',
      description: 'Change day to "Friday" or "Wednesday" to test every switch branch.',
      mode: 'js',
      js: `let day = "Monday";
switch (day) {
  case "Monday":
    console.log("Start of the week");
    break;
  case "Friday":
    console.log("End of the week");
    break;
  default:
    console.log("Midweek day");
}

for (let i = 1; i <= 5; i++) {
  if (i === 3) continue;
  console.log("i =", i);
}`,
    },
  },
  {
    slug: 'break-and-continue-js',
    order: 43,
    part: 'javascript',
    title: '`break` and `continue` in JavaScript',
    pages: 'pp. 150–152',
    summary:
      'Stop loops immediately with break when you find what you need, and skip individual iterations cleanly with continue.',
    relatedDays: [19],
    difficulty: 'Beginner',
    readMinutes: 4,
    objectives: [
      'Exit `for`, `while`, or `do...while` loops early using `break`.',
      'Skip unwanted values mid-loop using `continue`.',
      'Avoid infinite-loop bugs when calling `continue` inside a `while` loop.',
    ],
    blocks: [
      { type: 'h3', text: 'The `break` Statement' },
      {
        type: 'p',
        text: '`break` terminates the enclosing loop (or `switch`) **immediately**, even if the loop condition is still `true`. It works in `for`, `while`, and `do...while` loops and is ideal when searching for the first matching item.',
      },
      {
        type: 'code',
        label: 'Stopping early with break',
        language: 'js',
        source: `for (let i = 0; i < 10; i++) {
  if (i === 5) {
    break; // exits the loop when i equals 5
  }
  console.log(i);
}`,
        output: '0\n1\n2\n3\n4',
        explanation:
          'When `i` hits `5`, `break` exits the loop before `console.log(i)` runs, so only `0` through `4` print.',
        run: {
          mode: 'js',
          js: `for (let i = 0; i < 10; i++) {\n  if (i === 5) break;\n  console.log(i);\n}`,
        },
      },
      { type: 'h3', text: 'The `continue` Statement' },
      {
        type: 'p',
        text: '`continue` ends only the **current iteration** and jumps straight to the next cycle of the loop — handy for filtering out unwanted values while still inspecting the rest.',
      },
      {
        type: 'code',
        label: 'Skipping even numbers with continue',
        language: 'js',
        source: `for (let i = 0; i < 10; i++) {
  if (i % 2 === 0) {
    continue; // skips even numbers
  }
  console.log(i);
}`,
        output: '1\n3\n5\n7\n9',
        explanation:
          'Whenever `i % 2 === 0` is true, `continue` skips `console.log(i)` and runs `i++` for the next pass, leaving only odd numbers.',
        run: {
          mode: 'js',
          js: `for (let i = 0; i < 10; i++) {\n  if (i % 2 === 0) continue;\n  console.log(i);\n}`,
        },
      },
      { type: 'h3', text: 'Comparison Summary' },
      {
        type: 'table',
        columns: ['Statement', 'Purpose', 'Effect'],
        rows: [
          ['`break`', 'Exit the loop entirely', 'Stops loop execution immediately and continues after the loop'],
          ['`continue`', 'Skip current iteration', 'Jumps directly to the next iteration check/update'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `let i = 0;\nwhile (i < 5) {\n  if (i === 2) continue;\n  console.log(i);\n  i++;\n}`,
        right: `let i = 0;\nwhile (i < 5) {\n  i++;\n  if (i === 2) continue;\n  console.log(i);\n}`,
        why: 'In a `while` loop, `continue` jumps back to the condition without running `i++` at the bottom, creating an infinite loop at `i = 2`.',
        language: 'js',
      },
      {
        wrong: `// Stopping a search with continue instead of break\nfor (const id of [10, 20, 30, 40]) {\n  if (id === 20) continue;\n  console.log("Checked", id);\n}`,
        right: `for (const id of [10, 20, 30, 40]) {\n  console.log("Checked", id);\n  if (id === 20) break;\n}`,
        why: '`continue` only skips `20` and keeps checking `30` and `40`. Use `break` to stop searching once the target is found.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use `break` in search loops so you avoid wasting iterations after finding the first match.',
      'Use `continue` as a clean guard clause at the top of a loop body to reduce nesting.',
      'Inside `while` loops, always update the counter *before* calling `continue`.',
    ],
    practice: [
      {
        title: 'Find the First Number Divisible by 7',
        prompt:
          'Loop `i` from `1` to `50`. Log the first number divisible by both `3` and `7`, then immediately exit the loop with `break`.',
        hint: 'Check `i % 3 === 0 && i % 7 === 0`.',
        solution: `for (let i = 1; i <= 50; i++) {\n  if (i % 3 === 0 && i % 7 === 0) {\n    console.log("First match:", i);\n    break;\n  }\n}`,
        language: 'js',
      },
      {
        title: 'Print Only Positive Scores',
        prompt:
          'Iterate through `[12, -3, 25, 0, -8, 19]` using `for...of`, skip any number `<= 0` with `continue`, and log the rest.',
        hint: 'Check `if (n <= 0) continue;` at the top of the loop body.',
        solution: `for (const n of [12, -3, 25, 0, -8, 19]) {\n  if (n <= 0) continue;\n  console.log(n);\n}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `for (let i = 1; i <= 5; i++) { if (i === 4) break; console.log(i); }` output?',
        options: ['`1 2 3 4`', '`1 2 3`', '`1 2 3 5`', '`4`'],
        correct: 1,
        explanation:
          'When `i` becomes `4`, `break` immediately stops the loop before printing `4` or reaching `5`.',
      },
      {
        question: 'Why can `continue` cause an infinite loop inside a `while` loop?',
        options: [
          '`continue` resets the loop variable to `0`',
          '`continue` skips statements after it, including `i++` at the end of the body',
          '`continue` is invalid inside `while` loops',
          '`continue` turns `while` into `do...while`',
        ],
        correct: 1,
        explanation:
          'If the increment sits below `continue`, execution jumps back to the loop condition before incrementing, looping forever.',
      },
    ],
    revisionNotes: [
      '`break` exits the entire loop (or `switch`) immediately.',
      '`continue` skips only the current iteration and proceeds to the next one.',
      'In a `for` loop, `continue` still runs the update expression (`i++`); in a `while` loop, increment before `continue`.',
    ],
    sandbox: {
      title: 'Compare break vs continue',
      description: 'Run both loops side by side and try changing the stop/skip conditions.',
      mode: 'js',
      js: `console.log("break at 5:");
for (let i = 0; i < 10; i++) {
  if (i === 5) break;
  console.log(i);
}

console.log("continue on evens:");
for (let i = 0; i < 10; i++) {
  if (i % 2 === 0) continue;
  console.log(i);
}`,
    },
  },
  {
    slug: 'functions-in-javascript',
    order: 44,
    part: 'javascript',
    title: 'Functions in JavaScript',
    pages: 'pp. 153–155',
    summary:
      'Package reusable logic with function declarations, parameters, return values, function expressions, arrow functions, and local scope.',
    relatedDays: [20],
    difficulty: 'Beginner',
    readMinutes: 8,
    objectives: [
      'Define and invoke reusable function declarations.',
      'Pass inputs via parameters/arguments and send results back with `return`.',
      'Write function expressions and concise ES6 arrow functions (including implicit returns).',
      'Explain why variables declared inside a function stay local to that function.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'A **function** is a named, reusable block of code that performs a single task. Write the logic once, then call it from anywhere you need it — with different inputs each time.',
      },
      { type: 'h3', text: '1. Function Declaration' },
      {
        type: 'code',
        label: 'Declaring and calling a function',
        language: 'js',
        source: `function greet() {
  console.log("Hello, JavaScript!");
}

greet();`,
        output: 'Hello, JavaScript!',
        explanation:
          'Defining `greet` stores the instructions; adding parentheses `greet()` executes them.',
        run: {
          mode: 'js',
          js: `function greet() {\n  console.log("Hello, JavaScript!");\n}\ngreet();`,
        },
      },
      { type: 'h3', text: '2. Parameters and Arguments' },
      {
        type: 'p',
        text: '**Parameters** are the placeholder names inside the function definition (`name`). **Arguments** are the real values you pass when calling it (`"Aarav"`).',
      },
      {
        type: 'code',
        label: 'Passing data into a function',
        language: 'js',
        source: `function greetUser(name) {
  console.log("Hello, " + name);
}

greetUser("Aarav");
greetUser("Maya");`,
        output: 'Hello, Aarav\nHello, Maya',
        explanation:
          'Each call supplies a new argument for `name`, letting one function greet any user.',
        run: {
          mode: 'js',
          js: `function greetUser(name) {\n  console.log("Hello, " + name);\n}\ngreetUser("Aarav");\ngreetUser("Maya");`,
        },
      },
      { type: 'h3', text: '3. Returning Values with `return`' },
      {
        type: 'p',
        text: 'Printing with `console.log()` shows text on screen, while `return` hands a computed value back to the caller so you can store or reuse it.',
      },
      {
        type: 'code',
        label: 'Returning a calculated result',
        language: 'js',
        source: `function add(a, b) {
  return a + b;
}

let result = add(5, 3);
console.log(result);`,
        output: '8',
        explanation:
          '`add(5, 3)` computes `8` and returns it into `result`. Any code written inside a function *after* `return` will not run.',
        run: {
          mode: 'js',
          js: `function add(a, b) {\n  return a + b;\n}\nlet result = add(5, 3);\nconsole.log(result);`,
        },
      },
      { type: 'h3', text: '4. Function Expressions' },
      {
        type: 'code',
        label: 'Storing a function in a variable',
        language: 'js',
        source: `const sayHi = function () {
  console.log("Hi there!");
};

sayHi();`,
        output: 'Hi there!',
        explanation:
          'Functions are values in JavaScript, so you can assign an anonymous function to a `const` variable and call it via that variable name.',
        run: {
          mode: 'js',
          js: `const sayHi = function () {\n  console.log("Hi there!");\n};\nsayHi();`,
        },
      },
      { type: 'h3', text: '5. Arrow Functions (ES6+)' },
      {
        type: 'code',
        label: 'Block-body arrow function',
        language: 'js',
        source: `const square = (num) => {
  return num * num;
};

console.log(square(4));`,
        output: '16',
        explanation:
          'Arrow syntax (`=>`) drops the `function` keyword. With curly braces `{}`, you still write an explicit `return`.',
        run: {
          mode: 'js',
          js: `const square = (num) => {\n  return num * num;\n};\nconsole.log(square(4));`,
        },
      },
      {
        type: 'code',
        label: 'Concise implicit-return arrow function',
        language: 'js',
        source: `const multiply = (a, b) => a * b;
console.log(multiply(2, 3));`,
        output: '6',
        explanation:
          'When an arrow function holds a single expression without curly braces, it automatically returns that expression’s value.',
        run: {
          mode: 'js',
          js: `const multiply = (a, b) => a * b;\nconsole.log(multiply(2, 3));`,
        },
      },
      { type: 'h3', text: '6. Local Scope' },
      {
        type: 'p',
        text: 'Variables declared inside a function exist only inside that function. Trying to read them from outside throws a `ReferenceError`.',
      },
      {
        type: 'code',
        label: 'Function local scope',
        language: 'js',
        source: `function showAge() {
  let age = 25;
  console.log(age);
}

showAge();
// console.log(age); // ReferenceError: age is not defined`,
        output: '25',
        explanation:
          '`age` is visible inside `showAge()` and disappears once the call finishes, keeping unrelated variables from colliding.',
        run: {
          mode: 'js',
          js: `function showAge() {\n  let age = 25;\n  console.log(age);\n}\nshowAge();`,
        },
      },
      { type: 'h3', text: '7. Why Functions Matter' },
      {
        type: 'list',
        items: [
          'Break big problems into small, reusable building blocks.',
          'Eliminate duplicated code (DRY — Don’t Repeat Yourself).',
          'Make programs easier to read, test, and update in one place.',
          'Power event handlers, array callbacks (`map`, `filter`), and async logic.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `function double(n) {\n  console.log(n * 2);\n}\nconst result = double(5); // undefined!`,
        right: `function double(n) {\n  return n * 2;\n}\nconst result = double(5); // 10`,
        why: 'Functions without a `return` statement always return `undefined`. Logging prints output, it does not send data back to the caller.',
        language: 'js',
      },
      {
        wrong: `const add = (a, b) => { a + b }; // returns undefined`,
        right: `const add = (a, b) => a + b; // or { return a + b; }`,
        why: 'Adding curly braces to an arrow function creates a block body, which requires an explicit `return` keyword.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Start function names with action verbs (`calculateTotal`, `formatDate`, `isValidEmail`).',
      'Keep each function focused on one clear job and return values instead of only logging them.',
      'Use `const` for function expressions and arrow functions so they cannot be accidentally overwritten.',
      'Avoid relying on external mutable variables; pass inputs explicitly through parameters.',
    ],
    practice: [
      {
        title: 'Celsius to Fahrenheit Arrow Function',
        prompt:
          'Write a one-line arrow function `toFahrenheit(c)` returning `(c * 9) / 5 + 32` and log the result for `0` and `100`.',
        hint: 'Skip curly braces to use implicit return: `const toFahrenheit = (c) => ...`.',
        solution: `const toFahrenheit = (c) => (c * 9) / 5 + 32;\nconsole.log(toFahrenheit(0));\nconsole.log(toFahrenheit(100));`,
        language: 'js',
      },
      {
        title: 'Greeting Formatter',
        prompt:
          'Create a function `formatWelcome(name)` that returns `"Welcome, " + name + "!"`, store the result for `"Riya"`, and log it.',
        hint: 'Use `return` inside the function, then pass the returned value to `console.log()`.',
        solution: `function formatWelcome(name) {\n  return "Welcome, " + name + "!";\n}\nconst msg = formatWelcome("Riya");\nconsole.log(msg);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `const fn = (x) => { x * 2 }; console.log(fn(5));` print?',
        options: ['`10`', '`5`', '`undefined`', 'Throws a `SyntaxError`'],
        correct: 2,
        explanation:
          'Because the arrow function uses curly braces `{}` without a `return` statement, it returns `undefined`.',
      },
      {
        question: 'What happens if you try to access a `let` variable declared inside a function from outside it?',
        options: [
          'It returns `null`',
          'It throws a `ReferenceError` because the variable is locally scoped',
          'It automatically becomes global',
          'It returns the last value returned by the function',
        ],
        correct: 1,
        explanation:
          'Variables declared inside a function live in that function’s local scope and cannot be read from outside.',
      },
    ],
    revisionNotes: [
      'Use declarations (`function name() {}`), expressions (`const fn = function() {}`), or arrow syntax (`const fn = () => ...`).',
      'Parameters define placeholders; arguments supply the real values on each call.',
      '`return` hands a value back and ends the function immediately; without it, functions return `undefined`.',
      'Arrow functions implicitly return a single expression only when curly braces `{}` are omitted.',
      'Variables declared inside a function are local and inaccessible outside it.',
    ],
    sandbox: {
      title: 'Test Declarations, Expressions & Arrow Functions',
      description: 'Run all function styles and try writing your own arrow function.',
      mode: 'js',
      js: `function greetUser(name) {
  console.log("Hello, " + name);
}
function add(a, b) {
  return a + b;
}
const square = (num) => num * num;
const multiply = (a, b) => a * b;

greetUser("Aarav");
console.log("add(5, 3) =", add(5, 3));
console.log("square(4) =", square(4));
console.log("multiply(2, 3) =", multiply(2, 3));`,
    },
  },
  {
    slug: 'arrays-in-javascript',
    order: 45,
    part: 'javascript',
    title: 'Arrays in JavaScript',
    pages: 'pp. 156–162',
    summary:
      'Store ordered lists with zero-based indexing, update ends with push/pop/shift/unshift, iterate arrays, transform with map/filter, and query with includes, indexOf, slice, and join.',
    relatedDays: [21],
    difficulty: 'Intermediate',
    readMinutes: 10,
    objectives: [
      'Create arrays, read `.length`, and access or replace elements with zero-based indexes.',
      'Add and remove items at both ends using `push()`, `pop()`, `shift()`, and `unshift()`.',
      'Iterate over arrays with `for` and `for...of`, and transform/filter without mutating using `map()` and `filter()`.',
      'Search, extract, and format arrays using `includes()`, `indexOf()`, `slice()`, and `join()`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'An **array** stores an ordered list of values inside a single variable — names, scores, prices, objects, or even other arrays. Items are numbered starting at index **`0`**.',
      },
      { type: 'h3', text: '1. Creating Arrays' },
      {
        type: 'code',
        label: 'Array literals',
        language: 'js',
        source: `let fruits = ["apple", "banana", "mango"];
let numbers = [10, 20, 30, 40];
let mixed = [1, "hello", true];

console.log(fruits);
console.log(numbers);
console.log(mixed);`,
        output: '["apple", "banana", "mango"]\n[10, 20, 30, 40]\n[1, "hello", true]',
        explanation:
          'JavaScript arrays can mix types, though keeping elements consistent (all strings, all numbers, or objects with the same shape) makes processing far cleaner.',
        run: {
          mode: 'js',
          js: `let fruits = ["apple", "banana", "mango"];\nlet numbers = [10, 20, 30, 40];\nlet mixed = [1, "hello", true];\nconsole.log(fruits);\nconsole.log(numbers);\nconsole.log(mixed);`,
        },
      },
      { type: 'h3', text: '2. Accessing & Modifying Elements' },
      {
        type: 'code',
        label: 'Zero-based indexing',
        language: 'js',
        source: `let fruits = ["apple", "banana", "mango"];
console.log(fruits[0]);
fruits[1] = "orange";
console.log(fruits);`,
        output: 'apple\n["apple", "orange", "mango"]',
        explanation:
          'The first item lives at index `0`. Assigning to `fruits[1]` replaces `"banana"` with `"orange"` directly in place.',
        run: {
          mode: 'js',
          js: `let fruits = ["apple", "banana", "mango"];\nconsole.log(fruits[0]);\nfruits[1] = "orange";\nconsole.log(fruits);`,
        },
      },
      { type: 'h3', text: '3. Array Length' },
      {
        type: 'code',
        label: 'Checking .length',
        language: 'js',
        source: `let colors = ["red", "green", "blue"];
console.log(colors.length);
console.log("Last item:", colors[colors.length - 1]);`,
        output: '3\nLast item: blue',
        explanation:
          '`.length` returns the count of items (`3`), so the final index is always `colors.length - 1` (`2`).',
        run: {
          mode: 'js',
          js: `let colors = ["red", "green", "blue"];\nconsole.log(colors.length);\nconsole.log("Last item:", colors[colors.length - 1]);`,
        },
      },
      { type: 'h3', text: '4. Common Mutating Methods (`push`, `pop`, `shift`, `unshift`)' },
      {
        type: 'p',
        text: 'These four methods **modify the original array** directly:',
      },
      {
        type: 'code',
        label: 'Adding and removing from both ends',
        language: 'js',
        source: `let colors = ["red", "green", "blue"];

colors.push("yellow");   // Add to end
console.log("after push:", colors);

let removedLast = colors.pop(); // Remove from end
console.log("popped:", removedLast, "->", colors);

let removedFirst = colors.shift(); // Remove from start
console.log("shifted:", removedFirst, "->", colors);

colors.unshift("pink");  // Add to start
console.log("after unshift:", colors);`,
        output:
          'after push: ["red", "green", "blue", "yellow"]\npopped: yellow -> ["red", "green", "blue"]\nshifted: red -> ["green", "blue"]\nafter unshift: ["pink", "green", "blue"]',
        explanation:
          '`push()` / `pop()` operate at the end of the array; `unshift()` / `shift()` operate at the front. Both `pop()` and `shift()` return the removed item.',
        run: {
          mode: 'js',
          js: `let colors = ["red", "green", "blue"];\ncolors.push("yellow");\nconsole.log("after push:", colors);\nlet removedLast = colors.pop();\nconsole.log("popped:", removedLast, "->", colors);\nlet removedFirst = colors.shift();\nconsole.log("shifted:", removedFirst, "->", colors);\ncolors.unshift("pink");\nconsole.log("after unshift:", colors);`,
        },
      },
      { type: 'h3', text: '5. Looping Through Arrays' },
      {
        type: 'code',
        label: 'for and for...of iteration',
        language: 'js',
        source: `let fruits = ["apple", "banana", "mango"];

console.log("-- for --");
for (let i = 0; i < fruits.length; i++) {
  console.log(i + ": " + fruits[i]);
}

console.log("-- for...of --");
for (let fruit of fruits) {
  console.log(fruit);
}`,
        output: '-- for --\n0: apple\n1: banana\n2: mango\n-- for...of --\napple\nbanana\nmango',
        explanation:
          'Use a classic `for` loop when you need the index `i`, and `for...of` when you only want each element’s value.',
        run: {
          mode: 'js',
          js: `let fruits = ["apple", "banana", "mango"];\nconsole.log("-- for --");\nfor (let i = 0; i < fruits.length; i++) {\n  console.log(i + ": " + fruits[i]);\n}\nconsole.log("-- for...of --");\nfor (let fruit of fruits) {\n  console.log(fruit);\n}`,
        },
      },
      { type: 'h3', text: '6. `map()` – Transform Every Item' },
      {
        type: 'p',
        text: '`map()` runs a callback on every element and returns a **brand-new array** of the same length, leaving the original untouched.',
      },
      {
        type: 'code',
        label: 'Doubling values with map()',
        language: 'js',
        source: `let numbers = [1, 2, 3];
let doubled = numbers.map((num) => num * 2);
console.log("doubled:", doubled);
console.log("original:", numbers);`,
        output: 'doubled: [2, 4, 6]\noriginal: [1, 2, 3]',
        explanation:
          'Each value in `numbers` is multiplied by `2` to build `doubled`; `numbers` itself remains `[1, 2, 3]`.',
        run: {
          mode: 'js',
          js: `let numbers = [1, 2, 3];\nlet doubled = numbers.map((num) => num * 2);\nconsole.log("doubled:", doubled);\nconsole.log("original:", numbers);`,
        },
      },
      { type: 'h3', text: '7. `filter()` – Keep Matching Items' },
      {
        type: 'p',
        text: '`filter()` tests each element with a boolean callback and returns a **new array** containing only items that passed (`true`).',
      },
      {
        type: 'code',
        label: 'Filtering passing scores',
        language: 'js',
        source: `let scores = [30, 50, 90, 20];
let passed = scores.filter((score) => score >= 50);
console.log("passed:", passed);
console.log("original:", scores);`,
        output: 'passed: [50, 90]\noriginal: [30, 50, 90, 20]',
        explanation:
          'Only `50` and `90` satisfy `score >= 50`, so `passed` has length `2` while `scores` stays intact.',
        run: {
          mode: 'js',
          js: `let scores = [30, 50, 90, 20];\nlet passed = scores.filter((score) => score >= 50);\nconsole.log("passed:", passed);\nconsole.log("original:", scores);`,
        },
      },
      { type: 'h3', text: '8. Other Essential Array Methods' },
      {
        type: 'table',
        columns: ['Method', 'Description', 'Mutates Original?'],
        rows: [
          ['`includes(val)`', 'Returns `true` if `val` exists in the array', 'No'],
          ['`indexOf(val)`', 'Returns first index of `val`, or `-1` if missing', 'No'],
          ['`slice(start, end)`', 'Extracts a shallow copy from `start` up to (not including) `end`', 'No'],
          ['`join(sep)`', 'Combines all elements into one string separated by `sep`', 'No'],
        ],
      },
      {
        type: 'code',
        label: 'includes(), indexOf(), slice(), and join()',
        language: 'js',
        source: `let names = ["Aarav", "Maya", "Rohan", "Neha"];
console.log("includes Maya:", names.includes("Maya"));
console.log("indexOf Rohan:", names.indexOf("Rohan"));
console.log("indexOf Zoya:", names.indexOf("Zoya"));
console.log("slice(1, 3):", names.slice(1, 3));
console.log("joined:", names.join(" - "));
console.log("original:", names);`,
        output:
          'includes Maya: true\nindexOf Rohan: 2\nindexOf Zoya: -1\nslice(1, 3): ["Maya", "Rohan"]\njoined: Aarav - Maya - Rohan - Neha\noriginal: ["Aarav", "Maya", "Rohan", "Neha"]',
        explanation:
          'None of these four methods change `names`. Notice `slice(1, 3)` stops before index `3`, and `indexOf()` returns `-1` when an item is missing.',
        run: {
          mode: 'js',
          js: `let names = ["Aarav", "Maya", "Rohan", "Neha"];\nconsole.log("includes Maya:", names.includes("Maya"));\nconsole.log("indexOf Rohan:", names.indexOf("Rohan"));\nconsole.log("indexOf Zoya:", names.indexOf("Zoya"));\nconsole.log("slice(1, 3):", names.slice(1, 3));\nconsole.log("joined:", names.join(" - "));\nconsole.log("original:", names);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `const items = ["a", "b", "c"];\nconsole.log(items[items.length]);`,
        right: `const items = ["a", "b", "c"];\nconsole.log(items[items.length - 1]);`,
        why: 'Indexes start at `0`, so an array of length `3` has valid indexes `0`, `1`, and `2`. `items[3]` returns `undefined`.',
        language: 'js',
      },
      {
        wrong: `const result = [1, 2, 3].map((n) => {\n  n * 2;\n});`,
        right: `const result = [1, 2, 3].map((n) => n * 2);`,
        why: 'Forgetting `return` inside `{}` makes `map()` return `[undefined, undefined, undefined]`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Keep elements inside an array consistent in type so loops and callbacks never fail on surprise types.',
      'Prefer non-mutating methods (`map`, `filter`, `slice`) when deriving new lists from existing state.',
      'Use `includes()` when you only need a yes/no existence check; use `indexOf()` when you need the position.',
      'Declare arrays with `const` — you can still `push`/`pop` items while preventing accidental reassignment of the variable.',
    ],
    practice: [
      {
        title: 'Filter & Double Even Numbers',
        prompt:
          'Start with `const nums = [1, 2, 3, 4, 5, 6]`. Use `filter()` to keep only even numbers, then `map()` to double them, and log the resulting array (`[4, 8, 12]`).',
        hint: 'Chain `nums.filter(n => n % 2 === 0).map(n => n * 2)`.',
        solution: `const nums = [1, 2, 3, 4, 5, 6];\nconst result = nums.filter((n) => n % 2 === 0).map((n) => n * 2);\nconsole.log(result);`,
        language: 'js',
      },
      {
        title: 'Format a Tag List',
        prompt:
          'Given `const tags = ["html", "css", "js", "node"]`, extract the first two with `slice()` and join them with `" | "` to print `"html | css"`.',
        hint: 'Call `tags.slice(0, 2).join(" | ")`.',
        solution: `const tags = ["html", "css", "js", "node"];\nconsole.log(tags.slice(0, 2).join(" | "));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which array method modifies the original array directly?',
        options: ['`map()`', '`filter()`', '`slice()`', '`push()`'],
        correct: 3,
        explanation:
          '`push()`, `pop()`, `shift()`, and `unshift()` mutate the array in place. `map()`, `filter()`, and `slice()` return new arrays.',
      },
      {
        question: 'What does `["a", "b", "c", "d"].slice(1, 3)` return?',
        options: ['`["b", "c", "d"]`', '`["b", "c"]`', '`["a", "b", "c"]`', '`["c", "d"]`'],
        correct: 1,
        explanation:
          '`slice(start, end)` starts at index `1` (`"b"`) and stops *before* index `3`, returning `["b", "c"]`.',
      },
    ],
    revisionNotes: [
      'Arrays are zero-indexed lists; the final element sits at `arr[arr.length - 1]`.',
      '`push`/`pop` edit the end of an array; `unshift`/`shift` edit the beginning (all four mutate).',
      '`map()` transforms every element into a new array; `filter()` keeps items passing a condition.',
      '`includes()`, `indexOf()`, `slice()`, and `join()` never mutate the original array.',
    ],
    sandbox: {
      title: 'Test map(), filter(), slice(), push/pop & join()',
      description: 'Run all array operations and experiment with your own callbacks.',
      mode: 'js',
      js: `let colors = ["red", "green", "blue"];
colors.push("yellow");
colors.shift();
colors.unshift("pink");
console.log("colors:", colors);

let numbers = [1, 2, 3];
console.log("doubled:", numbers.map((num) => num * 2));

let scores = [30, 50, 90, 20];
console.log("passed:", scores.filter((score) => score >= 50));

let names = ["Aarav", "Maya", "Rohan"];
console.log("includes Maya:", names.includes("Maya"));
console.log("indexOf Rohan:", names.indexOf("Rohan"));
console.log("slice(0, 2):", names.slice(0, 2));
console.log("joined:", names.join(" - "));`,
    },
  },
  {
    slug: 'strings-in-javascript',
    order: 46,
    part: 'javascript',
    title: 'Strings in JavaScript',
    pages: 'pp. 163–165',
    summary:
      'Create strings with single quotes, double quotes, or backticks, inspect .length, write multiline strings, access characters by index, understand immutability, and concatenate with +.',
    relatedDays: [18, 21],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Declare strings using single quotes, double quotes, or backticks.',
      'Measure text length with `.length` and read individual characters via zero-based indexing.',
      'Write multiline text using either `\\n` escape sequences or backticks.',
      'Explain why strings are immutable and build modified copies via concatenation.',
    ],
    blocks: [
      { type: 'h3', text: 'What Is a String?' },
      {
        type: 'p',
        text: 'A **string** is a sequence of characters used to represent text — letters, digits, symbols, spaces, or even an empty string `""`. JavaScript lets you wrap strings in **single quotes** (`\'...\'`), **double quotes** (`"..."`), or **backticks** (`` `...` ``).',
      },
      {
        type: 'code',
        label: 'Declaring strings three ways',
        language: 'js',
        source: `let single = 'Hello';
let double = "World";
let template = \`Hello World\`;
let message = "Welcome to JavaScript!";
let name = 'Meera';

console.log(single, double);
console.log(template);
console.log(message, "-", name);`,
        output: 'Hello World\nHello World\nWelcome to JavaScript! - Meera',
        explanation:
          'All three quote styles produce normal strings. Backticks unlock interpolation and multiline strings without escapes (covered in the next topic).',
        run: {
          mode: 'js',
          js: `let single = 'Hello';\nlet double = "World";\nlet template = \`Hello World\`;\nlet message = "Welcome to JavaScript!";\nlet name = 'Meera';\nconsole.log(single, double);\nconsole.log(template);\nconsole.log(message, "-", name);`,
        },
      },
      { type: 'h3', text: 'String Length' },
      {
        type: 'code',
        label: 'Counting characters with .length',
        language: 'js',
        source: `let msg = "Hello";
console.log(msg.length);`,
        output: '5',
        explanation:
          '`.length` counts every character in the string, including spaces and punctuation.',
        run: {
          mode: 'js',
          js: `let msg = "Hello";\nconsole.log(msg.length);`,
        },
      },
      { type: 'h3', text: 'Multiline Strings' },
      {
        type: 'code',
        label: 'Using \\n vs backticks',
        language: 'js',
        source: `// Option 1: newline escape sequence (\\n)
let text = "Line 1\\nLine 2\\nLine 3";
console.log(text);

// Option 2: template literal (backticks)
let multiline = \`This is line 1
This is line 2
This is line 3\`;
console.log(multiline);`,
        output: 'Line 1\nLine 2\nLine 3\nThis is line 1\nThis is line 2\nThis is line 3',
        explanation:
          'Regular quotes require `\\n` to insert line breaks; backticks preserve line breaks directly as you type them.',
        run: {
          mode: 'js',
          js: `let text = "Line 1\\nLine 2\\nLine 3";\nconsole.log(text);\nlet multiline = \`This is line 1\nThis is line 2\nThis is line 3\`;\nconsole.log(multiline);`,
        },
      },
      { type: 'h3', text: 'String Indexing' },
      {
        type: 'p',
        text: 'Like arrays, string characters are indexed starting at **`0`**.',
      },
      {
        type: 'code',
        label: 'Reading characters by position',
        language: 'js',
        source: `let word = "JavaScript";
console.log(word[0]);
console.log(word[4]);`,
        output: 'J\nS',
        explanation:
          'Index `0` is `"J"`, and counting across (`J`=0, `a`=1, `v`=2, `a`=3, `S`=4) gives `"S"` at index `4`.',
        run: {
          mode: 'js',
          js: `let word = "JavaScript";\nconsole.log(word[0]);\nconsole.log(word[4]);`,
        },
      },
      { type: 'h3', text: 'Strings Are Immutable' },
      {
        type: 'p',
        text: 'Once created, characters inside a string **cannot be altered in place**. To make a changed version, build a new string.',
      },
      {
        type: 'code',
        label: 'Why character assignment fails',
        language: 'js',
        source: `let greeting = "Hello";
greeting[0] = "Y"; // Ignored (throws TypeError in strict mode)
console.log("unchanged:", greeting);

// Create a new string instead
let updated = "Y" + greeting.slice(1);
console.log("updated:", updated);`,
        output: 'unchanged: Hello\nupdated: Yello',
        explanation:
          'Because strings are immutable primitives, `greeting[0] = "Y"` leaves `"Hello"` intact. Building `"Y" + greeting.slice(1)` produces a new string `"Yello"`.',
        run: {
          mode: 'js',
          js: `let greeting = "Hello";\ngreeting[0] = "Y";\nconsole.log("unchanged:", greeting);\nlet updated = "Y" + greeting.slice(1);\nconsole.log("updated:", updated);`,
        },
      },
      { type: 'h3', text: 'Concatenation (`+` Operator)' },
      {
        type: 'code',
        label: 'Combining strings with +',
        language: 'js',
        source: `let firstName = "Aarav";
let lastName = "Sharma";
let fullName = firstName + " " + lastName;
console.log(fullName);`,
        output: 'Aarav Sharma',
        explanation:
          'Remember to include `" "` between words when concatenating, because `+` joins strings directly with no automatic spacing.',
        run: {
          mode: 'js',
          js: `let firstName = "Aarav";\nlet lastName = "Sharma";\nlet fullName = firstName + " " + lastName;\nconsole.log(fullName);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `let title = "hello";\ntitle[0] = "H";\nconsole.log(title); // Still "hello"`,
        right: `let title = "hello";\ntitle = "H" + title.slice(1);\nconsole.log(title); // "Hello"`,
        why: 'Strings are immutable — character assignment silently fails (or throws in strict mode). Reassign a newly constructed string instead.',
        language: 'js',
      },
      {
        wrong: `let full = "Maya" + "Patel"; // "MayaPatel"`,
        right: `let full = "Maya" + " " + "Patel"; // "Maya Patel"`,
        why: 'The `+` operator does not insert spaces automatically between strings.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Pick one quote style (`\'...\'` or `"..."`) consistently across a project and use backticks when interpolating variables.',
      'Never rely on mutating `str[i]` — always assign the result of string methods or concatenation to a variable.',
      'Remember that spaces count toward `.length` (e.g., `"Hi there".length === 8`).',
    ],
    practice: [
      {
        title: 'Capitalize the First Letter',
        prompt:
          'Given `const city = "jaipur"`, build a new string with an uppercase first letter (`"Jaipur"`) using indexing, `toUpperCase()`, and `slice()`.',
        hint: 'Combine `city[0].toUpperCase()` with `city.slice(1)`.',
        solution: `const city = "jaipur";\nconst formatted = city[0].toUpperCase() + city.slice(1);\nconsole.log(formatted);`,
        language: 'js',
      },
      {
        title: 'Last Character Lookup',
        prompt:
          'Use `.length` to log the last character of `const word = "Coding"`.',
        hint: 'Access `word[word.length - 1]`.',
        solution: `const word = "Coding";\nconsole.log(word[word.length - 1]);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `let s = "cat"; s[0] = "b"; console.log(s);` print (in non-strict mode)?',
        options: ['`"bat"`', '`"cat"`', '`undefined`', '`"b"`'],
        correct: 1,
        explanation:
          'Strings are immutable primitives in JavaScript, so attempting to overwrite index `0` leaves `"cat"` unchanged.',
      },
      {
        question: 'What is `"Web Dev".length`?',
        options: ['`6`', '`7`', '`8`', '`5`'],
        correct: 1,
        explanation:
          '`.length` counts every character including the space: `W-e-b- -D-e-v` = 7 characters.',
      },
    ],
    revisionNotes: [
      'Define strings with single quotes, double quotes, or backticks.',
      '`.length` counts all characters (including spaces); indexing starts at `0`.',
      'Strings are immutable — create a new string instead of assigning `str[i] = ...`.',
      'Join strings with `+` (adding spaces explicitly) or use backtick template literals.',
    ],
    sandbox: {
      title: 'Test String Immutability & Indexing',
      description: 'Verify why greeting[0] = "Y" leaves "Hello" unchanged and experiment with concatenation.',
      mode: 'js',
      js: `let word = "JavaScript";
console.log("length:", word.length, "word[0]:", word[0], "word[4]:", word[4]);

let greeting = "Hello";
greeting[0] = "Y";
console.log("Still:", greeting);
console.log("New string:", "Y" + greeting.slice(1));

let firstName = "Aarav";
let lastName = "Sharma";
console.log(firstName + " " + lastName);`,
    },
  },
  {
    slug: 'template-literals-js',
    order: 47,
    part: 'javascript',
    title: 'Template Literals in JavaScript',
    pages: 'p. 166',
    summary:
      'Build clean strings with backticks, embed variables and expressions with ${}, and write multiline text without escape characters.',
    relatedDays: [18, 22],
    difficulty: 'Beginner',
    readMinutes: 4,
    objectives: [
      'Replace awkward `+` concatenation with backtick template literals and `${}` interpolation.',
      'Embed JavaScript expressions (math, method calls, ternaries) inside `${}`.',
      'Write clean multiline strings directly without `\\n` escapes.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**Template literals** are strings wrapped in **backticks** (`` ` ``) instead of quotes. They unlock two huge readability upgrades: direct **interpolation** with `${...}` and effortless **multiline strings**.',
      },
      { type: 'h3', text: 'Interpolating Variables with `${}`' },
      {
        type: 'code',
        label: 'Embedding a variable',
        language: 'js',
        source: `let name = "Meera";
let message = \`Hello, \${name}!\`;
console.log(message);`,
        output: 'Hello, Meera!',
        explanation:
          'JavaScript replaces `${name}` with the value of `name` right inside the backtick string — no extra `+` or quote juggling required.',
        run: {
          mode: 'js',
          js: `let name = "Meera";\nlet message = \`Hello, \${name}!\`;\nconsole.log(message);`,
        },
      },
      { type: 'h3', text: 'Embedding Expressions Inside `${}`' },
      {
        type: 'p',
        text: 'Any valid JavaScript **expression** works inside `${}` — arithmetic, function calls, property access, or ternary operators.',
      },
      {
        type: 'code',
        label: 'Math, method calls, and ternary inside backticks',
        language: 'js',
        source: `let item = "notebooks";
let price = 60;
let qty = 3;
let isMember = true;

let receipt = \`Item: \${item.toUpperCase()}
Total: \${price * qty}
Status: \${isMember ? "Member discount applied" : "Standard rate"}\`;
console.log(receipt);`,
        output: 'Item: NOTEBOOKS\nTotal: 180\nStatus: Member discount applied',
        explanation:
          'Each `${}` block evaluates its expression first (`item.toUpperCase()`, `price * qty`, and the ternary), then inserts the result as text.',
        run: {
          mode: 'js',
          js: `let item = "notebooks";\nlet price = 60;\nlet qty = 3;\nlet isMember = true;\nlet receipt = \`Item: \${item.toUpperCase()}\nTotal: \${price * qty}\nStatus: \${isMember ? "Member discount applied" : "Standard rate"}\`;\nconsole.log(receipt);`,
        },
      },
      { type: 'h3', text: 'Multiline Strings Without `\\n`' },
      {
        type: 'code',
        label: 'Natural multiline template literal',
        language: 'js',
        source: `let multiline = \`This is line 1
This is line 2
This is line 3\`;
console.log(multiline);`,
        output: 'This is line 1\nThis is line 2\nThis is line 3',
        explanation:
          'Line breaks typed between backticks are preserved exactly as written — including leading indentation, so align lines carefully.',
        run: {
          mode: 'js',
          js: `let multiline = \`This is line 1\nThis is line 2\nThis is line 3\`;\nconsole.log(multiline);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `const name = "Dev";\nconsole.log("Hello, \${name}!");`,
        right: `const name = "Dev";\nconsole.log(\`Hello, \${name}!\`);`,
        why: '`${}` interpolation works only inside backticks (`` ` ``). Double or single quotes print the characters `${name}` literally.',
        language: 'js',
      },
      {
        wrong: `const label = \`Total: \${if (x > 0) x}\`;`,
        right: `const label = \`Total: \${x > 0 ? x : 0}\`;`,
        why: 'Only **expressions** (things that produce a value) are allowed inside `${}`, never full statements like `if` or `for`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Prefer template literals over chained `+` concatenation whenever combining two or more variables.',
      'Extract complex calculations into a named variable before embedding it inside `${}` so the template stays readable.',
      'Watch indentation inside multiline template literals — leading spaces become part of the string output.',
    ],
    practice: [
      {
        title: 'Dynamic Profile Bio',
        prompt:
          'Using `name = "Kabir"`, `role = "Developer"`, and `years = 2`, build a template literal printing `"Kabir is a Developer with 2 years of experience."`',
        hint: 'Wrap the whole sentence in backticks and insert `${name}`, `${role}`, and `${years}`.',
        solution: `const name = "Kabir";\nconst role = "Developer";\nconst years = 2;\nconsole.log(\`\${name} is a \${role} with \${years} years of experience.\`);`,
        language: 'js',
      },
      {
        title: 'Inline Price Calculation',
        prompt:
          'Given `qty = 4` and `unitPrice = 125`, print `"4 items cost 500"` using a single template literal with multiplication inside `${}`.',
        hint: 'Use `\${qty * unitPrice}` inside the backticks.',
        solution: `const qty = 4;\nconst unitPrice = 125;\nconsole.log(\`\${qty} items cost \${qty * unitPrice}\`);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `console.log("Hi ${name}")` print when `name = "Maya"`?',
        options: ['`"Hi Maya"`', '`"Hi ${name}"`', 'Throws a `SyntaxError`', '`"Hi undefined"`'],
        correct: 1,
        explanation:
          'Double quotes do not evaluate `${}` placeholders — you must use backticks (`` ` ``).',
      },
      {
        question: 'Which construct is valid inside `${...}` in a template literal?',
        options: [
          'An `if (...) {}` statement',
          'A `for` loop',
          'Any expression like `a + b` or `cond ? "yes" : "no"`',
          'A `let` declaration',
        ],
        correct: 2,
        explanation:
          '`${}` accepts any JavaScript expression that evaluates to a value, not standalone statements.',
      },
    ],
    revisionNotes: [
      'Template literals use backticks (`` ` ``) instead of single or double quotes.',
      'Embed variables or expressions inside `${...}` for clean interpolation.',
      'Press Enter inside backticks to create multiline strings without `\\n` escapes.',
    ],
    sandbox: {
      title: 'Test Template Literals',
      description: 'Try placing math expressions like ${2 + 3} or method calls inside the backticks!',
      mode: 'js',
      js: `let name = "Meera";
let message = \`Hello, \${name}!\`;
console.log(message);
console.log(\`2 + 3 = \${2 + 3}\`);

let multiline = \`This is line 1
This is line 2
This is line 3\`;
console.log(multiline);`,
    },
  },
  {
    slug: 'string-methods-js',
    order: 48,
    part: 'javascript',
    title: 'String Methods in JavaScript',
    pages: 'pp. 167–171',
    summary:
      'Master all 12 essential string topics: length, toUpperCase/toLowerCase, trim, includes, indexOf/lastIndexOf, startsWith/endsWith, slice, substring, replace, split, charAt, and repeat.',
    relatedDays: [21],
    difficulty: 'Intermediate',
    readMinutes: 9,
    objectives: [
      'Normalize and clean user input using `.length`, `toUpperCase()`, `toLowerCase()`, and `trim()`.',
      'Search strings accurately using `includes()`, `indexOf()`, `lastIndexOf()`, `startsWith()`, and `endsWith()`.',
      'Extract substrings with `slice()` and `substring()`, understanding how negative indexes differ.',
      'Transform text using `replace()` (single and `/g` global regex), `split()`, `charAt()`, and `repeat()`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'JavaScript ships with built-in string methods for inspecting, searching, slicing, and transforming text. Because strings are immutable, **every string method returns a new string or value** — the original string never changes.',
      },
      { type: 'h3', text: '1. `length`' },
      {
        type: 'code',
        label: '1. length',
        language: 'js',
        source: `let text = "JavaScript";
console.log(text.length);`,
        output: '10',
        explanation:
          '`.length` is a property (no parentheses) that returns the total number of characters in the string.',
        run: { mode: 'js', js: `let text = "JavaScript";\nconsole.log(text.length);` },
      },
      { type: 'h3', text: '2. `toUpperCase()` and `toLowerCase()`' },
      {
        type: 'code',
        label: '2. Case conversion',
        language: 'js',
        source: `let name = "Aarav";
console.log(name.toUpperCase());
console.log(name.toLowerCase());
console.log("original:", name);`,
        output: 'AARAV\naarav\noriginal: Aarav',
        explanation:
          'Both methods return converted copies while leaving `name` untouched — ideal for case-insensitive comparisons.',
        run: {
          mode: 'js',
          js: `let name = "Aarav";\nconsole.log(name.toUpperCase());\nconsole.log(name.toLowerCase());\nconsole.log("original:", name);`,
        },
      },
      { type: 'h3', text: '3. `trim()`' },
      {
        type: 'code',
        label: '3. Removing outer whitespace',
        language: 'js',
        source: `let input = "   Hello World   ";
console.log(input.trim());
console.log("length before:", input.length, "after:", input.trim().length);`,
        output: 'Hello World\nlength before: 17 after: 11',
        explanation:
          '`trim()` removes spaces, tabs, and newlines from **both ends** while keeping internal spaces intact.',
        run: {
          mode: 'js',
          js: `let input = "   Hello World   ";\nconsole.log(input.trim());\nconsole.log("length before:", input.length, "after:", input.trim().length);`,
        },
      },
      { type: 'h3', text: '4. `includes()`' },
      {
        type: 'code',
        label: '4. Checking for a substring',
        language: 'js',
        source: `let msg = "Learn JavaScript";
console.log(msg.includes("Java"));
console.log(msg.includes("Python"));`,
        output: 'true\nfalse',
        explanation:
          '`includes()` is case-sensitive and returns a boolean (`true` or `false`).',
        run: {
          mode: 'js',
          js: `let msg = "Learn JavaScript";\nconsole.log(msg.includes("Java"));\nconsole.log(msg.includes("Python"));`,
        },
      },
      { type: 'h3', text: '5. `indexOf()` and `lastIndexOf()`' },
      {
        type: 'code',
        label: '5. Finding first and last positions',
        language: 'js',
        source: `let str = "banana";
console.log(str.indexOf("a"));
console.log(str.lastIndexOf("a"));
console.log(str.indexOf("z"));`,
        output: '1\n5\n-1',
        explanation:
          '`indexOf()` finds the first match from the left, `lastIndexOf()` finds the final match from the right, and both return `-1` when nothing matches.',
        run: {
          mode: 'js',
          js: `let str = "banana";\nconsole.log(str.indexOf("a"));\nconsole.log(str.lastIndexOf("a"));\nconsole.log(str.indexOf("z"));`,
        },
      },
      { type: 'h3', text: '6. `startsWith()` and `endsWith()`' },
      {
        type: 'code',
        label: '6. Prefix and suffix checks',
        language: 'js',
        source: `let title = "Frontend Developer";
console.log(title.startsWith("Front"));
console.log(title.endsWith("Dev"));
console.log(title.endsWith("Developer"));`,
        output: 'true\nfalse\ntrue',
        explanation:
          'Handy for validating URLs (`startsWith("https://")`) or file extensions (`endsWith(".js")`).',
        run: {
          mode: 'js',
          js: `let title = "Frontend Developer";\nconsole.log(title.startsWith("Front"));\nconsole.log(title.endsWith("Dev"));\nconsole.log(title.endsWith("Developer"));`,
        },
      },
      { type: 'h3', text: '7. `slice(start, end)`' },
      {
        type: 'code',
        label: '7. Extracting substrings with slice()',
        language: 'js',
        source: `let word = "JavaScript";
console.log(word.slice(0, 4));
console.log(word.slice(4));
console.log(word.slice(-6));`,
        output: 'Java\nScript\nScript',
        explanation:
          '`end` is excluded from the result. Omitting `end` reads through the finish, and negative numbers count backward from the end.',
        run: {
          mode: 'js',
          js: `let word = "JavaScript";\nconsole.log(word.slice(0, 4));\nconsole.log(word.slice(4));\nconsole.log(word.slice(-6));`,
        },
      },
      { type: 'h3', text: '8. `substring(start, end)`' },
      {
        type: 'code',
        label: '8. substring() ignores negative indexes',
        language: 'js',
        source: `let text = "Coding";
console.log(text.substring(0, 3));
console.log(text.substring(-3)); // negative treated as 0`,
        output: 'Cod\nCoding',
        explanation:
          'Similar to `slice()`, except `substring()` cannot accept negative indexes — it clamps negative values to `0`.',
        run: {
          mode: 'js',
          js: `let text = "Coding";\nconsole.log(text.substring(0, 3));\nconsole.log(text.substring(-3));`,
        },
      },
      { type: 'h3', text: '9. `replace(old, new)`' },
      {
        type: 'p',
        text: 'Passing a string replaces **only the first occurrence**. Use a regular expression with the `/g` (global) flag — or modern `replaceAll()` — to replace every match.',
      },
      {
        type: 'code',
        label: '9. Single match vs global regex replace()',
        language: 'js',
        source: `let msg1 = "I love Python";
console.log(msg1.replace("Python", "JavaScript"));

let msg2 = "apple apple apple";
console.log(msg2.replace("apple", "banana"));
console.log(msg2.replace(/apple/g, "banana"));`,
        output: 'I love JavaScript\nbanana apple apple\nbanana banana banana',
        explanation:
          'Without `/g`, only the first `"apple"` changes. Adding `/apple/g` replaces every match across the string.',
        run: {
          mode: 'js',
          js: `let msg1 = "I love Python";\nconsole.log(msg1.replace("Python", "JavaScript"));\nlet msg2 = "apple apple apple";\nconsole.log(msg2.replace("apple", "banana"));\nconsole.log(msg2.replace(/apple/g, "banana"));`,
        },
      },
      { type: 'h3', text: '10. `split(separator)`' },
      {
        type: 'code',
        label: '10. Splitting a string into an array',
        language: 'js',
        source: `let data = "HTML,CSS,JavaScript";
let parts = data.split(",");
console.log(parts);`,
        output: '["HTML", "CSS", "JavaScript"]',
        explanation:
          '`split(",")` breaks the string at every comma and returns an array of pieces.',
        run: {
          mode: 'js',
          js: `let data = "HTML,CSS,JavaScript";\nlet parts = data.split(",");\nconsole.log(parts);`,
        },
      },
      { type: 'h3', text: '11. `charAt(index)`' },
      {
        type: 'code',
        label: '11. Reading a character with charAt()',
        language: 'js',
        source: `let lang = "JavaScript";
console.log(lang.charAt(0));
console.log(lang.charAt(99)); // empty string when out of range`,
        output: 'J\n',
        explanation:
          '`charAt(0)` returns `"J"`. Unlike `lang[99]` (which gives `undefined`), an out-of-range `charAt()` returns an empty string `""`.',
        run: {
          mode: 'js',
          js: `let lang = "JavaScript";\nconsole.log(lang.charAt(0));\nconsole.log(lang.charAt(99));`,
        },
      },
      { type: 'h3', text: '12. `repeat(count)`' },
      {
        type: 'code',
        label: '12. Repeating a string',
        language: 'js',
        source: `let wow = "ha";
console.log(wow.repeat(3));
console.log("-".repeat(10));`,
        output: 'hahaha\n----------',
        explanation:
          '`repeat(count)` returns a new string with the original repeated `count` times — useful for console dividers or padding.',
        run: {
          mode: 'js',
          js: `let wow = "ha";\nconsole.log(wow.repeat(3));\nconsole.log("-".repeat(10));`,
        },
      },
      { type: 'h3', text: 'Quick Reference Summary' },
      {
        type: 'table',
        columns: ['Property / Method', 'What It Does'],
        rows: [
          ['`.length`', 'Total character count'],
          ['`.toUpperCase()`', 'Returns uppercase copy'],
          ['`.toLowerCase()`', 'Returns lowercase copy'],
          ['`.trim()`', 'Strips whitespace from both ends'],
          ['`.includes()`', 'Checks whether a substring exists (`true`/`false`)'],
          ['`.indexOf()`', 'First index of substring, or `-1`'],
          ['`.lastIndexOf()`', 'Last index of substring, or `-1`'],
          ['`.startsWith()`', 'Checks prefix match'],
          ['`.endsWith()`', 'Checks suffix match'],
          ['`.slice(start, end)`', 'Extracts substring (supports negative indexes)'],
          ['`.substring(start, end)`', 'Extracts substring (negative indexes become `0`)'],
          ['`.replace(old, new)`', 'Replaces first match (or all with `/g`)'],
          ['`.split(sep)`', 'Converts string into an array'],
          ['`.charAt(index)`', 'Returns character at `index` (or `""`)'],
          ['`.repeat(count)`', 'Repeats string `count` times'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `const text = "cat cat cat";\nconsole.log(text.replace("cat", "dog")); // Expecting all replaced`,
        right: `const text = "cat cat cat";\nconsole.log(text.replace(/cat/g, "dog")); // or text.replaceAll("cat", "dog")`,
        why: '`replace()` with a plain string updates only the first occurrence. Use a `/g` regex or `replaceAll()` to replace every match.',
        language: 'js',
      },
      {
        wrong: `const email = "  User@Site.COM ";\nemail.trim().toLowerCase();\nconsole.log(email); // Still untrimmed & uppercase!`,
        right: `const email = "  User@Site.COM ";\nconst clean = email.trim().toLowerCase();\nconsole.log(clean); // "user@site.com"`,
        why: 'String methods never mutate the original string. Capture or chain their return value.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Normalize form inputs with `.trim().toLowerCase()` before comparing emails, usernames, or search queries.',
      'Prefer `slice()` over `substring()` so negative indexes work intuitively.',
      'Use `includes()` for boolean checks instead of `indexOf(...) !== -1`.',
      'Use `replaceAll()` (or `/pattern/g`) when you want every occurrence updated.',
    ],
    practice: [
      {
        title: 'Clean & Split a CSV Line',
        prompt:
          'Given `const raw = "  HTML, CSS, JS  "`, trim outer spaces, convert to lowercase, split on `","`, and trim each tag using `map()`.',
        hint: 'Chain `raw.trim().toLowerCase().split(",").map(t => t.trim())`.',
        solution: `const raw = "  HTML, CSS, JS  ";\nconst tags = raw.trim().toLowerCase().split(",").map((t) => t.trim());\nconsole.log(tags);`,
        language: 'js',
      },
      {
        title: 'Check File Extension & Replace',
        prompt:
          'Given `const file = "report_draft.txt"`, check whether it ends with `".txt"`, then replace `"draft"` with `"final"` and log both results.',
        hint: 'Use `file.endsWith(".txt")` and `file.replace("draft", "final")`.',
        solution: `const file = "report_draft.txt";\nconsole.log("is txt:", file.endsWith(".txt"));\nconsole.log("renamed:", file.replace("draft", "final"));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `"banana".lastIndexOf("a")` return?',
        options: ['`1`', '`3`', '`5`', '`-1`'],
        correct: 2,
        explanation:
          'The characters are `b`(0) `a`(1) `n`(2) `a`(3) `n`(4) `a`(5), so the final `"a"` sits at index `5`.',
      },
      {
        question: 'How does `"JavaScript".slice(-6)` differ from `"JavaScript".substring(-6)`?',
        options: [
          'Both return `"Script"`',
          '`slice(-6)` returns `"Script"`, while `substring(-6)` returns `"JavaScript"`',
          '`substring(-6)` returns `"Script"`, while `slice(-6)` returns `""`',
          'Both throw a `RangeError`',
        ],
        correct: 1,
        explanation:
          '`slice()` counts negative offsets from the end of the string, whereas `substring()` converts negative values to `0`.',
      },
    ],
    revisionNotes: [
      'Every string method returns a new value without mutating the original string.',
      'Use `trim()`, `toUpperCase()`, and `toLowerCase()` to clean and normalize text.',
      'Search with `includes()`, `indexOf()` / `lastIndexOf()` (`-1` if absent), `startsWith()`, and `endsWith()`.',
      'Prefer `slice()` for negative indexes; use `/g` (or `replaceAll()`) with `replace()` to update every match.',
      'Convert between strings and arrays with `split()`, read characters with `charAt()`, and repeat patterns with `repeat()`.',
    ],
    sandbox: {
      title: 'Run All 12 String Methods',
      description: 'Edit the sample strings and re-run to inspect every transformed value.',
      mode: 'js',
      js: `console.log("JavaScript".length);
console.log("Aarav".toUpperCase(), "Aarav".toLowerCase());
console.log("   Hello World   ".trim());
console.log("Learn JavaScript".includes("Java"));
console.log("banana".indexOf("a"), "banana".lastIndexOf("a"));
console.log("Frontend Developer".startsWith("Front"), "Frontend Developer".endsWith("Dev"));
console.log("JavaScript".slice(0, 4), "JavaScript".slice(-6));
console.log("Coding".substring(0, 3), "Coding".substring(-3));
console.log("I love Python".replace("Python", "JavaScript"));
console.log("apple apple apple".replace(/apple/g, "banana"));
console.log("HTML,CSS,JavaScript".split(","));
console.log("JavaScript".charAt(0));
console.log("ha".repeat(3));`,
    },
  },
]

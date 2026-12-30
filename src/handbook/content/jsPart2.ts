import type { HandbookChapter } from '../types'

export const jsPart2: HandbookChapter[] = [
  {
    slug: 'what-is-the-dom',
    order: 49,
    part: 'javascript',
    title: 'What is the DOM?',
    pages: 'pp. 172–173',
    summary: 'See how browsers parse HTML into a live tree of objects called the DOM so JavaScript can read and reshape any page.',
    relatedDays: [23],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Explain what the Document Object Model (DOM) represents inside a browser',
      'Distinguish browser Web APIs from the core JavaScript language specification',
      'Trace how HTML tags, attributes, and text become parent-child nodes in a tree',
      'Inspect the top-level `document`, `document.body`, and `document.title` properties',
    ],
    blocks: [
      { type: 'h3', text: 'Why Browsers Build a DOM' },
      {
        type: 'p',
        text: 'An HTML file starts as plain text downloaded over the network. Before a browser can render buttons, headings, or paragraphs — or let JavaScript change them — it parses that markup into the **DOM (Document Object Model)**: a structured, in-memory tree of JavaScript objects.',
      },
      {
        type: 'p',
        text: 'Every HTML element, attribute, and run of text becomes a **node** connected to its parent and children. Because the tree stays live in memory, changing a node with JavaScript immediately updates what the user sees on screen without reloading the page.',
      },
      { type: 'h3', text: 'Core Facts to Keep in Mind' },
      {
        type: 'list',
        items: [
          'The DOM is **not** part of core JavaScript — it is exposed by the browser’s **Web APIs** (which is why `document` does not exist in standalone Node.js).',
          'HTML provides the initial blueprint; the DOM is the live tree parsed from it (even fixing small mistakes like a missing closing tag).',
          'Through the DOM, JavaScript can **select** elements, **edit** text or styles, **add or delete** nodes, and **react** to user actions.',
        ],
      },
      { type: 'h3', text: 'From HTML Markup to Node Tree' },
      {
        type: 'code',
        label: 'HTML blueprint',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <title>DOM Example</title>
  </head>
  <body>
    <h1>Hello, DOM!</h1>
    <p>This is a paragraph.</p>
  </body>
</html>`,
        output: 'Browser renders:\nHello, DOM!\nThis is a paragraph.',
        explanation: 'Each nested tag becomes a child branch in the DOM tree — `head` and `body` sit inside `html`, while `h1` and `p` sit inside `body`.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html>
  <head>
    <title>DOM Example</title>
  </head>
  <body>
    <h1>Hello, DOM!</h1>
    <p>This is a paragraph.</p>
  </body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; color: #1e293b; }\nh1 { color: #235beb; margin-bottom: 6px; }`,
          js: `console.log("Heading:", document.querySelector("h1").textContent);\nconsole.log("Paragraph:", document.querySelector("p").textContent);`,
        },
      },
      { type: 'h3', text: 'Visualizing the Tree' },
      {
        type: 'diagram',
        id: 'dom-tree',
        caption: 'DOM node hierarchy parsed from the example HTML document above.',
      },
      { type: 'h3', text: 'Your Entry Point: `document`' },
      {
        type: 'p',
        text: 'The browser hands you the global `document` object as the root entry point into the page’s node tree. From `document`, you can inspect metadata like the tab title or walk down into `<body>` and its children.',
      },
      {
        type: 'code',
        label: 'Inspecting root DOM nodes',
        language: 'js',
        source: `console.log(document.nodeType);            // 9 (Document node)
console.log(document.title);               // "DOM Example"
console.log(document.body.tagName);        // "BODY"
console.log(document.body.children.length); // 2`,
        output: `9\nDOM Example\nBODY\n2`,
        explanation: '`document` is a Document node (`nodeType === 9`). `document.body.children` holds only element children (`<h1>` and `<p>`), ignoring whitespace text nodes.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<!DOCTYPE html>
<html>
  <head><title>DOM Example</title></head>
  <body>
    <h1>Hello, DOM!</h1>
    <p>This is a paragraph.</p>
  </body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `console.log(document.nodeType);\nconsole.log(document.title);\nconsole.log(document.body.tagName);\nconsole.log(document.body.children.length);`,
        },
      },
      {
        type: 'note',
        label: 'Script Placement Matters',
        text: 'If a `<script>` runs inside `<head>` before the browser parses `<body>`, `document.body` is `null`. Load scripts at the end of `<body>`, add the `defer` attribute, or wait for the `DOMContentLoaded` event.',
      },
      { type: 'h3', text: 'Key Node Types You Will Encounter' },
      {
        type: 'table',
        columns: ['Node Type', '`nodeType`', 'Example'],
        rows: [
          ['Document node', '`9`', '`document` (root of the tree)'],
          ['Element node', '`1`', '`<html>`, `<body>`, `<h1>`, `<p>`'],
          ['Text node', '`3`', '`"Hello, DOM!"` inside `<h1>`'],
          ['Comment node', '`8`', '`<!-- Hero banner -->`'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<!-- Inside <head>, without defer -->
<script>
  console.log(document.body.children.length);
</script>`,
        right: `<script defer src="app.js"></script>
<!-- Or listen for DOMContentLoaded -->
<script>
  document.addEventListener("DOMContentLoaded", () => {
    console.log(document.body.children.length);
  });
</script>`,
        why: 'HTML parses top to bottom. Running DOM code inside `<head>` before `<body>` exists causes `TypeError: Cannot read properties of null`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always load DOM scripts with `defer` in `<head>` or place them right before `</body>` so the tree is ready.',
      'Use `children` instead of `childNodes` when you only want HTML elements without indentation whitespace.',
      'Remember the DOM is a browser API — keep pure logic separated from DOM reads/writes so it is easier to test.',
    ],
    practice: [
      {
        title: 'Count Direct Body Children',
        prompt: 'Write a snippet that logs the page `<title>`, the tag name of `document.documentElement`, and the tag name of every direct element inside `document.body`.',
        hint: 'Loop over `Array.from(document.body.children)` and print `el.tagName`.',
        solution: `console.log("Title:", document.title);
console.log("Root tag:", document.documentElement.tagName);
for (const el of document.body.children) {
  console.log("Child:", el.tagName);
}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which statement accurately describes the DOM?',
        options: [
          'It is a syntax feature built directly into the ECMAScript specification',
          'It is a browser Web API representing HTML as a live tree of objects',
          'It is a static copy of HTML that never updates after page load',
          'It is only available when running scripts inside Node.js',
        ],
        correct: 1,
        explanation: 'The DOM is provided by the browser’s Web APIs and turns parsed HTML into a live tree that JavaScript can read and mutate.',
      },
      {
        question: 'Why does `document.body.children.length` return `2` for a body containing only `<h1>` and `<p>`?',
        options: [
          'Because `children` only counts element nodes, ignoring whitespace text nodes',
          'Because `document.body` excludes `<p>` elements by default',
          'Because `<head>` and `<body>` are counted as the two children',
          'Because comments are always included inside `children`',
        ],
        correct: 0,
        explanation: '`children` returns only Element nodes (`<h1>` and `<p>`), whereas `childNodes` also counts text/whitespace and comment nodes.',
      },
    ],
    revisionNotes: [
      'The DOM is a live tree of objects created by the browser when parsing HTML.',
      'Every tag, text run, and comment is a node; `document` is the tree’s entry point.',
      'DOM APIs belong to the browser, not core JavaScript (Node.js has no `document`).',
      'Use `defer` or `DOMContentLoaded` so scripts never touch `document.body` while it is `null`.',
    ],
    sandbox: {
      title: 'Inspect the Live DOM Tree',
      description: 'Run the script and inspect the Console tab to explore document, document.documentElement, and body children.',
      mode: 'web',
      html: `<!DOCTYPE html>
<html>
  <head><title>DOM Example</title></head>
  <body>
    <h1>Hello, DOM!</h1>
    <p>This is a paragraph.</p>
    <button id="inspectBtn">Inspect Children</button>
  </body>
</html>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; color: #0f172a; }
button { margin-top: 8px; padding: 6px 12px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }`,
      js: `console.log("nodeType:", document.nodeType);
console.log("title:", document.title);
console.log("root:", document.documentElement.tagName);
console.log("body children:", document.body.children.length);

document.getElementById("inspectBtn").addEventListener("click", () => {
  for (const el of document.body.children) {
    console.log(" ->", el.tagName, ":", el.textContent.trim());
  }
});`,
    },
  },
  {
    slug: 'accessing-the-dom',
    order: 50,
    part: 'javascript',
    title: 'Accessing the DOM',
    pages: 'pp. 174–176',
    summary: 'Use the browser’s global window and document objects to inspect viewport dimensions, page metadata, head, body, and URL.',
    relatedDays: [23],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Differentiate the browser `window` object from the `document` object',
      'Use `window` properties such as `innerWidth` and know why `window.` is often optional',
      'Read and update `document.title`, and inspect `document.head`, `document.body`, and `document.URL`',
      'Avoid accidentally polluting the global `window` scope with `var` declarations',
    ],
    blocks: [
      { type: 'h3', text: 'Two Top-Level Browser Objects' },
      {
        type: 'p',
        text: 'Whenever a page opens in a browser tab, JavaScript gets two closely related objects: **`window`** (the tab/environment itself) and **`document`** (the HTML page loaded inside that tab). Since `document` is a property on `window`, `window.document === document` is always `true`.',
      },
      { type: 'h3', text: 'The `window` Object (Global Context)' },
      {
        type: 'p',
        text: '`window` is the global scope for classic browser scripts. It holds viewport sizes, timers (`setTimeout`), browser storage (`localStorage`), and dialog functions (`alert`). Because it is the default global object, you normally omit the `window.` prefix.',
      },
      {
        type: 'code',
        label: 'Checking window properties',
        language: 'js',
        source: `console.log("Same document ref:", window.document === document);
console.log("Viewport width > 0:", window.innerWidth > 0);
console.log("Viewport height > 0:", window.innerHeight > 0);`,
        output: `Same document ref: true\nViewport width > 0: true\nViewport height > 0: true`,
        explanation: '`window.innerWidth` and `window.innerHeight` report the visible viewport size in CSS pixels, while `window.document` points directly to the current DOM.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<p>Check the Console tab for window details.</p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `console.log("Same document ref:", window.document === document);\nconsole.log("Viewport width > 0:", window.innerWidth > 0);\nconsole.log("Viewport height > 0:", window.innerHeight > 0);`,
        },
      },
      {
        type: 'code',
        label: 'Implicit window prefix',
        language: 'js',
        source: `console.log(typeof alert === typeof window.alert);
console.log(typeof setTimeout === typeof window.setTimeout);`,
        output: `true\ntrue`,
        explanation: 'Calling `alert("Hello")` or `setTimeout(...)` without `window.` resolves directly to `window.alert` and `window.setTimeout`.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<p>Implicit global methods resolve on <code>window</code>.</p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `console.log(typeof alert === typeof window.alert);\nconsole.log(typeof setTimeout === typeof window.setTimeout);`,
        },
      },
      { type: 'h3', text: 'The `document` Object (DOM Root)' },
      {
        type: 'p',
        text: '`document` gives you direct shortcuts to the main sections and metadata of the HTML page — no selector query required.',
      },
      {
        type: 'table',
        columns: ['Property', 'Returns / Purpose'],
        rows: [
          ['`document.documentElement`', 'The root `<html>` element'],
          ['`document.head`', 'The `<head>` element (meta tags, title, styles)'],
          ['`document.body`', 'The `<body>` element (visible page content)'],
          ['`document.title`', 'Reads or updates the browser tab `<title>` string'],
          ['`document.URL`', 'Read-only string with the page’s full URL'],
        ],
      },
      {
        type: 'code',
        label: 'Reading and updating document properties',
        language: 'js',
        source: `console.log("Initial title:", document.title);
document.title = "Updated Page Title";
console.log("New title:", document.title);
console.log("head tag:", document.head.tagName);
console.log("body tag:", document.body.tagName);
console.log("Has URL string:", typeof document.URL);`,
        output: `Initial title: Accessing the DOM\nNew title: Updated Page Title\nhead tag: HEAD\nbody tag: BODY\nHas URL string: string`,
        explanation: 'Assigning a new string to `document.title` updates the `<title>` element in `<head>` immediately, whereas `document.URL` is read-only.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<!DOCTYPE html>
<html>
  <head><title>Accessing the DOM</title></head>
  <body><h1>Hello World</h1></body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `console.log("Initial title:", document.title);\ndocument.title = "Updated Page Title";\nconsole.log("New title:", document.title);\nconsole.log("head tag:", document.head.tagName);\nconsole.log("body tag:", document.body.tagName);\nconsole.log("Has URL string:", typeof document.URL);`,
        },
      },
      {
        type: 'note',
        label: '`let` and `const` vs `var` on `window`',
        text: 'Top-level `var` variables attach themselves to `window`, which can overwrite built-in properties. Top-level `let` and `const` stay out of `window`, keeping the global namespace clean.',
      },
    ],
    mistakes: [
      {
        wrong: `// Trying to navigate by assigning document.URL
document.URL = "https://example.com";`,
        right: `// Read document.URL, navigate via window.location.href
console.log("Current:", document.URL);
// window.location.href = "https://example.com";`,
        why: '`document.URL` is read-only; assigning to it silently fails in non-strict mode instead of navigating the tab.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use `const` and `let` (or ES modules) instead of `var` so you never pollute the global `window` object.',
      'Use `document.title` to reflect live state — such as unread message counts like `"(3) Inbox"`.',
      'Read `window.innerWidth` carefully when building responsive JS logic, and prefer CSS media queries whenever layout alone suffices.',
    ],
    practice: [
      {
        title: 'Dynamic Tab Title Toggle',
        prompt: 'Store the original `document.title`, change it to `"Active Session"`, log both values, then restore the original title.',
        hint: 'Save `const original = document.title;` before overwriting it.',
        solution: `const original = document.title;
document.title = "Active Session";
console.log("Original:", original);
console.log("Active:", document.title);
document.title = original;
console.log("Restored:", document.title);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What is the relationship between `window` and `document` in a browser?',
        options: [
          '`window` is a child property inside `document`',
          '`document` is a property on `window` representing the loaded HTML DOM',
          'They are completely unrelated APIs from different threads',
          '`window` only exists inside iframes',
        ],
        correct: 1,
        explanation: '`window` represents the browser tab/global environment, and `window.document` holds the DOM tree for the loaded HTML page.',
      },
      {
        question: 'Which `document` property lets you read AND dynamically update the text shown on the browser tab?',
        options: ['`document.URL`', '`document.head`', '`document.title`', '`document.body`'],
        correct: 2,
        explanation: '`document.title` is readable and writable — changing it updates the `<title>` element and the browser tab label.',
      },
    ],
    revisionNotes: [
      '`window` is the global browser tab object (`innerWidth`, `alert`, `setTimeout`, `localStorage`).',
      '`document` lives on `window` and serves as the entry point to the DOM tree.',
      'Quick shortcuts: `document.head`, `document.body`, `document.title` (read/write), and `document.URL` (read-only).',
      'Prefer `const`/`let` and ES modules to avoid attaching stray globals onto `window`.',
    ],
    sandbox: {
      title: 'Explore window & document Properties',
      description: 'Run the code and open the Console tab to view window dimensions, head/body tags, URL type, and live title updates.',
      mode: 'web',
      html: `<!DOCTYPE html>
<html>
  <head><title>Accessing the DOM</title></head>
  <body>
    <h1 id="heading">Hello World</h1>
    <button id="toggleTitle">Toggle Title</button>
  </body>
</html>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
button { padding: 6px 12px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }`,
      js: `console.log("window.innerWidth:", window.innerWidth);
console.log("Initial title:", document.title);
document.title = "New Title";
console.log("Updated title:", document.title);
console.log("head:", document.head.tagName, "| body:", document.body.tagName);
console.log("URL:", document.URL);

let flipped = false;
document.getElementById("toggleTitle").addEventListener("click", () => {
  flipped = !flipped;
  document.title = flipped ? "Edited Title!" : "New Title";
  document.getElementById("heading").textContent = document.title;
  console.log("Title now:", document.title);
});`,
    },
  },
  {
    slug: 'selecting-elements-in-javascript',
    order: 51,
    part: 'javascript',
    title: 'Selecting Elements in JavaScript',
    pages: 'p. 177',
    summary: 'Master all five DOM selection methods — getElementById, getElementsByClassName, getElementsByTagName, querySelector, and querySelectorAll — including live vs static collections.',
    relatedDays: [23],
    difficulty: 'Beginner',
    readMinutes: 8,
    objectives: [
      'Choose the right DOM selector among all five built-in `document` query methods',
      'Explain why `HTMLCollection` is live while `NodeList` from `querySelectorAll` is static',
      'Use CSS selectors with `querySelector` and `querySelectorAll` for precise targeting',
      'Safely handle `null` when a selector finds no matching element',
    ],
    blocks: [
      { type: 'h3', text: 'Choosing the Right Selector' },
      {
        type: 'p',
        text: 'Before JavaScript can change text, toggle classes, or listen for clicks, it has to grab a reference to the target DOM node. JavaScript provides **five core selection methods** on `document` — three classic ones and two flexible CSS-selector methods.',
      },
      {
        type: 'table',
        columns: ['Method', 'Returns', 'Live or Static?', 'Accepts CSS Selectors?'],
        rows: [
          ['`getElementById(id)`', 'Single `Element` or `null`', 'Single ref', 'No (plain ID, no `#`)'],
          ['`getElementsByClassName(cls)`', '`HTMLCollection`', 'Live', 'No (plain class, no `.`)'],
          ['`getElementsByTagName(tag)`', '`HTMLCollection`', 'Live', 'No (tag name like `"p"`)'],
          ['`querySelector(sel)`', 'First matching `Element` or `null`', 'Single ref', 'Yes'],
          ['`querySelectorAll(sel)`', '`NodeList`', 'Static snapshot', 'Yes'],
        ],
      },
      { type: 'h3', text: '1. `getElementById()` — Fastest Single Lookup' },
      {
        type: 'p',
        text: '`getElementById()` finds the element with a matching unique `id` attribute. Pass the bare name **without** a leading `#`. If no element matches, it returns `null`.',
      },
      {
        type: 'code',
        label: 'Selecting by ID',
        language: 'js',
        source: `const title = document.getElementById("main-title");
const missing = document.getElementById("does-not-exist");
console.log(title.textContent);
console.log(missing);`,
        output: `DOM Selectors Guide\nnull`,
        explanation: 'Use `getElementById("main-title")`, not `"#main-title"`. Always guard against `null` if the element might be absent on the page.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<h1 id="main-title">DOM Selectors Guide</h1>
<p class="card">Card One</p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `const title = document.getElementById("main-title");\nconst missing = document.getElementById("does-not-exist");\nconsole.log(title.textContent);\nconsole.log(missing);`,
        },
      },
      { type: 'h3', text: '2. `getElementsByClassName()` — Live Class Collection' },
      {
        type: 'p',
        text: 'Returns a **live `HTMLCollection`** of all elements carrying a class name. Because it is live, its `.length` automatically updates whenever matching elements are added or removed. Note that `HTMLCollection` does **not** have `.forEach()` directly — convert it with `Array.from()` or use a `for...of` loop.',
      },
      {
        type: 'code',
        label: 'Selecting by class name',
        language: 'js',
        source: `const cards = document.getElementsByClassName("card");
console.log("Count:", cards.length);
console.log("First:", cards[0].textContent);
console.log("Has forEach:", typeof cards.forEach);
for (const card of cards) {
  console.log("Item:", card.textContent);
}`,
        output: `Count: 2\nFirst: Card One\nHas forEach: undefined\nItem: Card One\nItem: Card Two`,
        explanation: '`cards` is array-like (`cards.length`, `cards[0]`) and iterable with `for...of`, but lacks array methods like `.forEach()` or `.map()`.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div class="card">Card One</div>
<div class="card">Card Two</div>`,
          css: `.card { padding: 8px 12px; margin: 6px 0; background: #eef4ff; border-radius: 6px; }`,
          js: `const cards = document.getElementsByClassName("card");\nconsole.log("Count:", cards.length);\nconsole.log("First:", cards[0].textContent);\nconsole.log("Has forEach:", typeof cards.forEach);\nfor (const card of cards) {\n  console.log("Item:", card.textContent);\n}`,
        },
      },
      { type: 'h3', text: '3. `getElementsByTagName()` — Live Tag Collection' },
      {
        type: 'p',
        text: 'Selects every element matching a tag name (like `"p"`, `"li"`, or `"button"`) and returns a live `HTMLCollection`. You can also scope it to a container element such as `list.getElementsByTagName("li")`.',
      },
      {
        type: 'code',
        label: 'Selecting by tag name',
        language: 'js',
        source: `const nav = document.getElementById("nav");
const allLinks = document.getElementsByTagName("a");
const navLinks = nav.getElementsByTagName("a");
console.log("All links:", allLinks.length);
console.log("Nav links:", navLinks.length);`,
        output: `All links: 3\nNav links: 2`,
        explanation: 'Calling `getElementsByTagName()` on a parent element restricts the search to that subtree, skipping unrelated elements outside `#nav`.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<nav id="nav">
  <a href="#home">Home</a>
  <a href="#docs">Docs</a>
</nav>
<p>Read our <a href="#about">About page</a>.</p>`,
          css: `nav a { margin-right: 10px; color: #235beb; }`,
          js: `const nav = document.getElementById("nav");\nconst allLinks = document.getElementsByTagName("a");\nconst navLinks = nav.getElementsByTagName("a");\nconsole.log("All links:", allLinks.length);\nconsole.log("Nav links:", navLinks.length);`,
        },
      },
      { type: 'h3', text: '4. `querySelector()` — First CSS Match' },
      {
        type: 'p',
        text: '`querySelector()` accepts **any valid CSS selector** (`#id`, `.class`, `ul > li.active`, `input[type="email"]`) and returns the **first** matching element, or `null` if nothing matches.',
      },
      {
        type: 'code',
        label: 'Targeting with CSS selectors',
        language: 'js',
        source: `const firstTask = document.querySelector(".task");
const urgentTask = document.querySelector(".task.urgent");
console.log("First:", firstTask.textContent);
console.log("Urgent:", urgentTask.textContent);`,
        output: `First: Write tests\nUrgent: Fix login bug`,
        explanation: 'Even though two elements have `.task`, `querySelector(".task")` stops at the very first match. Combining `.task.urgent` narrows the search cleanly.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<ul class="todo">
  <li class="task">Write tests</li>
  <li class="task urgent">Fix login bug</li>
</ul>`,
          css: `.urgent { color: #b91c1c; font-weight: 700; }`,
          js: `const firstTask = document.querySelector(".task");\nconst urgentTask = document.querySelector(".task.urgent");\nconsole.log("First:", firstTask.textContent);\nconsole.log("Urgent:", urgentTask.textContent);`,
        },
      },
      { type: 'h3', text: '5. `querySelectorAll()` — Static `NodeList`' },
      {
        type: 'p',
        text: '`querySelectorAll()` matches **every** element fitting a CSS selector and returns a **static `NodeList`**. Unlike `HTMLCollection`, it supports `.forEach()` directly and does not mutate if you append new elements afterward.',
      },
      {
        type: 'code',
        label: 'Live HTMLCollection vs static NodeList',
        language: 'js',
        source: `const liveItems = document.getElementsByClassName("tag");
const staticItems = document.querySelectorAll(".tag");

const extra = document.createElement("span");
extra.className = "tag";
extra.textContent = "DOM";
document.body.appendChild(extra);

console.log("Live HTMLCollection length:", liveItems.length);
console.log("Static NodeList length:", staticItems.length);
staticItems.forEach((el, i) => console.log(i, el.textContent));`,
        output: `Live HTMLCollection length: 3\nStatic NodeList length: 2\n0 HTML\n1 CSS`,
        explanation: 'After appending a third `.tag`, `liveItems.length` automatically jumps to `3`, while the `staticItems` snapshot remains `2` and stays safe to iterate with `.forEach()`.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<span class="tag">HTML</span>
<span class="tag">CSS</span>`,
          css: `.tag { display: inline-block; padding: 4px 10px; margin-right: 6px; border-radius: 999px; background: #eef4ff; color: #1d4ed8; font-size: 13px; }`,
          js: `const liveItems = document.getElementsByClassName("tag");\nconst staticItems = document.querySelectorAll(".tag");\n\nconst extra = document.createElement("span");\nextra.className = "tag";\nextra.textContent = "DOM";\ndocument.body.appendChild(extra);\n\nconsole.log("Live HTMLCollection length:", liveItems.length);\nconsole.log("Static NodeList length:", staticItems.length);\nstaticItems.forEach((el, i) => console.log(i, el.textContent));`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `const header = document.getElementById("#header"); // includes '#'
const items = document.getElementsByClassName("item");
items.forEach((el) => el.remove()); // TypeError!`,
        right: `const header = document.getElementById("header"); // plain ID
const items = document.querySelectorAll(".item");   // supports forEach
items.forEach((el) => el.remove());`,
        why: '`getElementById` expects the raw ID string without `#`, and `HTMLCollection` has no `.forEach()` method (plus removing items while iterating a live collection skips elements!).',
        language: 'js',
      },
      {
        wrong: `// Only the first button gets clicked
document.querySelector(".btn").addEventListener("click", handleClick);`,
        right: `document.querySelectorAll(".btn").forEach((btn) => {
  btn.addEventListener("click", handleClick);
});`,
        why: '`querySelector()` stops at the first matching node; use `querySelectorAll()` (or event delegation) when multiple elements match.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Default to `querySelector` and `querySelectorAll` for expressive CSS selectors, or `getElementById` for direct unique ID lookups.',
      'Cache queried elements in `const` variables if you reuse them multiple times instead of re-querying inside loops.',
      'Use optional chaining (`el?.textContent`) or an `if (!el) return;` guard when a node might not exist on every page.',
      'Convert `HTMLCollection` with `Array.from(collection)` when you need `.map()`, `.filter()`, or `.forEach()`.',
    ],
    practice: [
      {
        title: 'Filter Checked Checkboxes',
        prompt: 'Given three checkboxes with class `.opt`, select only the checked ones using `querySelectorAll` and log each checkbox’s `value`.',
        hint: 'Use the CSS pseudo-class selector `".opt:checked"`.',
        solution: `const checked = document.querySelectorAll(".opt:checked");
checked.forEach((box) => console.log("Selected:", box.value));`,
        language: 'js',
      },
      {
        title: 'Scope a Query to One Section',
        prompt: 'Select all `<p>` elements inside `#article` (ignoring `<p>` elements inside `<footer>`) and log the count.',
        hint: 'Use `document.querySelectorAll("#article p")` or call `article.getElementsByTagName("p")`.',
        solution: `const paragraphs = document.querySelectorAll("#article p");
console.log("Article paragraphs:", paragraphs.length);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which selection method returns a static `NodeList` that supports `.forEach()` directly?',
        options: [
          '`getElementById()`',
          '`getElementsByClassName()`',
          '`getElementsByTagName()`',
          '`querySelectorAll()`',
        ],
        correct: 3,
        explanation: '`querySelectorAll()` returns a static `NodeList` with a built-in `.forEach()` method. The `getElementsBy*` methods return live `HTMLCollection`s.',
      },
      {
        question: 'What does `document.getElementById("#banner")` return when `<div id="banner"></div>` is in the DOM?',
        options: [
          'The `<div>` element',
          '`null`',
          'An empty `HTMLCollection`',
          'A `SyntaxError`',
        ],
        correct: 1,
        explanation: '`getElementById` expects `"banner"` without the `#` prefix, so it searches for a literal `id="#banner"` and returns `null`.',
      },
    ],
    revisionNotes: [
      '`getElementById("id")` → single element or `null` (no `#`).',
      '`getElementsByClassName("cls")` & `getElementsByTagName("tag")` → **live** `HTMLCollection` (no `.forEach()`).',
      '`querySelector("css")` → first matching element or `null`.',
      '`querySelectorAll("css")` → **static** `NodeList` (has `.forEach()`).',
    ],
    sandbox: {
      title: 'Test All 5 DOM Selection Methods',
      description: 'Run the code and open the Console tab to compare all five selectors and live vs static behavior.',
      mode: 'web',
      html: `<h1 id="title">DOM Selectors</h1>
<div id="list">
  <p class="item">Item One</p>
  <p class="item featured">Item Two</p>
  <p class="item">Item Three</p>
</div>
<button id="addItem">Add Item Four</button>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
.item { padding: 4px 8px; margin: 4px 0; background: #f1f5f9; border-radius: 6px; }
.featured { background: #eef4ff; color: #1d4ed8; font-weight: 600; }
button { margin-top: 8px; padding: 6px 12px; border-radius: 6px; border: 1px solid #235beb; background: #235beb; color: #fff; cursor: pointer; }`,
      js: `const liveByClass = document.getElementsByClassName("item");
const staticByQuery = document.querySelectorAll(".item");

console.log("getElementById:", document.getElementById("title").textContent);
console.log("getElementsByClassName:", liveByClass.length);
console.log("getElementsByTagName(p):", document.getElementsByTagName("p").length);
console.log("querySelector(.featured):", document.querySelector(".featured").textContent);
staticByQuery.forEach((el, i) => console.log("static[" + i + "]:", el.textContent));

document.getElementById("addItem").addEventListener("click", () => {
  const p = document.createElement("p");
  p.className = "item";
  p.textContent = "Item " + (liveByClass.length + 1);
  document.getElementById("list").appendChild(p);
  console.log("After add -> live:", liveByClass.length, "| static snapshot:", staticByQuery.length);
});`,
    },
  },
  {
    slug: 'changing-text-html-value-style',
    order: 52,
    part: 'javascript',
    title: 'Changing `textContent`, `innerHTML`, `value`, and `style`',
    pages: 'pp. 178–180',
    summary: 'Update plain text, HTML markup, form control values, and inline CSS safely — while avoiding XSS pitfalls.',
    relatedDays: [23, 24],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Use `textContent` for safe plain-text updates and `innerHTML` only for trusted markup',
      'Read and write form input data through `.value`',
      'Modify inline CSS properties in JavaScript using camelCase keys',
      'Prevent cross-site scripting (XSS) when rendering user-supplied strings',
    ],
    blocks: [
      { type: 'h3', text: 'Four Everyday Mutation Properties' },
      {
        type: 'p',
        text: 'Once you select a DOM element, four properties handle most dynamic updates on a page: `textContent`, `innerHTML`, `value`, and `style`.',
      },
      { type: 'h3', text: '1. `textContent` — Safe Plain Text' },
      {
        type: 'p',
        text: '`textContent` reads or replaces the raw text inside an element and its descendants. Any `<tag>` characters you assign are treated as literal text, never executed as HTML.',
      },
      {
        type: 'code',
        label: 'Reading and updating textContent',
        language: 'js',
        source: `const para = document.getElementById("demo");
console.log("Before:", para.textContent);
para.textContent = "New text content";
console.log("After:", para.textContent);`,
        output: `Before: Hello World\nAfter: New text content`,
        explanation: 'Reading `para.textContent` strips the `<strong>` tag and returns `"Hello World"`. Setting it replaces the element’s children with plain text.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<p id="demo">Hello <strong>World</strong></p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `const para = document.getElementById("demo");\nconsole.log("Before:", para.textContent);\npara.textContent = "New text content";\nconsole.log("After:", para.textContent);`,
        },
      },
      { type: 'h3', text: '2. `innerHTML` — Parsing HTML Markup' },
      {
        type: 'p',
        text: '`innerHTML` gets or sets the HTML markup inside an element. The browser parses the string you pass and builds real DOM nodes from it.',
      },
      {
        type: 'code',
        label: 'Inserting trusted markup with innerHTML',
        language: 'js',
        source: `const para = document.getElementById("demo");
para.innerHTML = "<strong>Bold Text</strong>";
console.log(para.innerHTML);`,
        output: `<strong>Bold Text</strong>`,
        explanation: 'Because `innerHTML` invokes the HTML parser, `<strong>Bold Text</strong>` renders in bold instead of displaying angle brackets.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<p id="demo">Hello</p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }`,
          js: `const para = document.getElementById("demo");\npara.innerHTML = "<strong>Bold Text</strong>";\nconsole.log(para.innerHTML);`,
        },
      },
      {
        type: 'warning',
        label: 'XSS Security Warning',
        text: 'Never pass untrusted user input (search terms, comments, URL parameters) into `innerHTML`. Malicious tags like `<img src=x onerror="stealData()">` can execute attacker JavaScript in your users’ browsers. Always use `textContent` for untrusted data.',
      },
      { type: 'h3', text: '3. `value` — Form Controls' },
      {
        type: 'p',
        text: 'Inputs, textareas, and `<select>` menus do not store their user-facing data in `textContent` — use `.value` to read or overwrite what is currently entered.',
      },
      {
        type: 'code',
        label: 'Reading and setting input.value',
        language: 'js',
        source: `const input = document.getElementById("username");
console.log("Initial:", input.value);
input.value = "Aarav";
console.log("Updated:", input.value);`,
        output: `Initial: Alex\nUpdated: Aarav`,
        explanation: 'Updating `input.value` immediately updates the text box on screen without changing the HTML `value="..."` attribute.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<label for="username">Username:</label>
<input type="text" id="username" value="Alex">`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }\ninput { padding: 6px 8px; margin-left: 6px; border: 1px solid #cbd5e1; border-radius: 6px; }`,
          js: `const input = document.getElementById("username");\nconsole.log("Initial:", input.value);\ninput.value = "Aarav";\nconsole.log("Updated:", input.value);`,
        },
      },
      { type: 'h3', text: '4. `style` — Inline CSS in camelCase' },
      {
        type: 'p',
        text: 'The `element.style` object edits inline CSS declarations. Hyphenated CSS property names convert to **camelCase** in JavaScript (for example, `background-color` becomes `backgroundColor`, and `font-size` becomes `fontSize`).',
      },
      {
        type: 'code',
        label: 'Applying inline styles',
        language: 'js',
        source: `const para = document.getElementById("demo");
para.style.color = "#b91c1c";
para.style.fontSize = "20px";
para.style.backgroundColor = "#f1f5f9";
console.log(para.style.color, para.style.fontSize);`,
        output: `rgb(185, 28, 28) 20px`,
        explanation: 'Browsers normalize hex colors into `rgb(...)` strings when you read them back from `element.style`. Remember to include units like `"px"` for lengths.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<p id="demo">Styled dynamically with JavaScript.</p>`,
          css: `p { padding: 8px 12px; border-radius: 6px; }`,
          js: `const para = document.getElementById("demo");\npara.style.color = "#b91c1c";\npara.style.fontSize = "20px";\npara.style.backgroundColor = "#f1f5f9";\nconsole.log(para.style.color, para.style.fontSize);`,
        },
      },
      { type: 'h3', text: 'Quick Comparison' },
      {
        type: 'table',
        columns: ['Property', 'Best Used For', 'HTML Parsed?'],
        rows: [
          ['`textContent`', 'Plain text on regular elements', 'No (safe against XSS)'],
          ['`innerHTML`', 'Reading or inserting trusted HTML markup', 'Yes (sanitize untrusted data)'],
          ['`value`', '`<input>`, `<textarea>`, and `<select>` values', 'No'],
          ['`style`', 'Dynamic one-off inline CSS values', 'N/A (camelCase CSS)'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `const name = "<img src=x onerror='alert(1)'>";
greeting.innerHTML = "Welcome, " + name;`,
        right: `const name = "<img src=x onerror='alert(1)'>";
greeting.textContent = "Welcome, " + name;`,
        why: 'Concatenating user-supplied text into `innerHTML` opens your site to XSS attacks. `textContent` displays characters literally and safely.',
        language: 'js',
      },
      {
        wrong: `para.style.background-color = "yellow"; // SyntaxError!
para.style.fontSize = 20;               // Missing unit!`,
        right: `para.style.backgroundColor = "yellow";
para.style.fontSize = "20px";`,
        why: 'JavaScript interprets `-` as subtraction, so CSS properties must use camelCase and length values need explicit units.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Default to `textContent` for text updates; reserve `innerHTML` for static templates or properly sanitized HTML.',
      'Prefer toggling CSS classes (`classList`) over setting many `element.style` properties inline.',
      'Use `input.value.trim()` when reading user text from forms to ignore accidental leading or trailing spaces.',
    ],
    practice: [
      {
        title: 'Live Greeting Updater',
        prompt: 'Read the value of `#nameInput`, trim whitespace, fall back to `"Guest"` if empty, and safely write `"Hello, <name>!"` into `#greeting`.',
        hint: 'Use `textContent` rather than `innerHTML` so special characters display literally.',
        solution: `const input = document.getElementById("nameInput");
const greeting = document.getElementById("greeting");
const cleanName = input.value.trim() || "Guest";
greeting.textContent = \`Hello, \${cleanName}!\`;`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which property should you use to safely display a username submitted by an untrusted visitor?',
        options: ['`innerHTML`', '`textContent`', '`outerHTML`', '`value`'],
        correct: 1,
        explanation: '`textContent` escapes HTML characters automatically, preventing malicious scripts from executing.',
      },
      {
        question: 'How do you set `font-size: 18px` using the DOM `style` object?',
        options: [
          '`el.style.font-size = "18px"`',
          '`el.style.fontSize = 18`',
          '`el.style.fontSize = "18px"`',
          '`el.style["fontSize"] = 18`',
        ],
        correct: 2,
        explanation: 'Hyphenated CSS properties use camelCase (`fontSize`) and require unit strings (`"18px"`).',
      },
    ],
    revisionNotes: [
      '`textContent` safely gets/sets plain text without parsing HTML tags.',
      '`innerHTML` parses HTML markup — never feed raw user input into it (XSS risk).',
      '`value` reads and sets data inside `<input>`, `<textarea>`, and `<select>`.',
      '`style` modifies inline CSS with camelCase property names and string units.',
    ],
    sandbox: {
      title: 'Test textContent, innerHTML, value & style',
      description: 'Click each button to modify text, HTML, input value, and inline styles interactively.',
      mode: 'web',
      html: `<p id="demo">Hello <strong>World</strong></p>
<input type="text" id="username" value="Alex">
<div style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 6px;">
  <button id="b1">textContent</button>
  <button id="b2">innerHTML</button>
  <button id="b3">Change value</button>
  <button id="b4">Apply style</button>
</div>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
button { padding: 6px 10px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }`,
      js: `const para = document.getElementById("demo");
const input = document.getElementById("username");

document.getElementById("b1").addEventListener("click", () => {
  para.textContent = "Safe plain text (no <strong>)";
  console.log("textContent set:", para.textContent);
});
document.getElementById("b2").addEventListener("click", () => {
  para.innerHTML = "<strong>Bold HTML Text</strong>";
  console.log("innerHTML set:", para.innerHTML);
});
document.getElementById("b3").addEventListener("click", () => {
  console.log("Old value:", input.value);
  input.value = "Aarav";
  console.log("New value:", input.value);
});
document.getElementById("b4").addEventListener("click", () => {
  para.style.color = "#b91c1c";
  para.style.fontSize = "20px";
  para.style.backgroundColor = "#f1f5f9";
  para.style.padding = "8px";
  console.log("Inline styles applied");
});`,
    },
  },
  {
    slug: 'attributes-and-classes-js',
    order: 53,
    part: 'javascript',
    title: 'Working with Attributes and Classes in JavaScript',
    pages: 'pp. 181–183',
    summary: 'Inspect, update, and remove HTML attributes and toggle clean CSS states using the classList API.',
    relatedDays: [24],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Read, create, update, and delete HTML attributes using `getAttribute`, `setAttribute`, and `removeAttribute`',
      'Use `classList.add`, `remove`, `toggle`, and `contains` without overwriting existing classes',
      'Force boolean state changes with `classList.toggle("active", condition)`',
      'Know when `element.dataset` or `classList` is cleaner than raw `setAttribute`',
    ],
    blocks: [
      { type: 'h3', text: 'Managing HTML Attributes' },
      {
        type: 'p',
        text: 'HTML attributes like `src`, `href`, `alt`, `disabled`, and `data-*` carry metadata and configure element behavior. Three methods cover their full lifecycle: `getAttribute()`, `setAttribute()`, and `removeAttribute()`.',
      },
      {
        type: 'code',
        label: 'Reading, updating, and removing attributes',
        language: 'js',
        source: `const img = document.getElementById("logo");
console.log("Original src:", img.getAttribute("src"));

img.setAttribute("alt", "Techgrep Logo");
img.setAttribute("src", "new-logo.png");
console.log("Updated src:", img.getAttribute("src"));
console.log("Alt:", img.getAttribute("alt"));

img.removeAttribute("alt");
console.log("Alt after remove:", img.getAttribute("alt"));`,
        output: `Original src: logo.png\nUpdated src: new-logo.png\nAlt: Techgrep Logo\nAlt after remove: null`,
        explanation: '`getAttribute()` returns `null` when an attribute does not exist (such as after calling `removeAttribute("alt")`).',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<img id="logo" src="logo.png" width="48" height="48">`,
          css: `img { border: 1px dashed #94a3b8; border-radius: 6px; padding: 4px; }`,
          js: `const img = document.getElementById("logo");\nconsole.log("Original src:", img.getAttribute("src"));\n\nimg.setAttribute("alt", "Techgrep Logo");\nimg.setAttribute("src", "new-logo.png");\nconsole.log("Updated src:", img.getAttribute("src"));\nconsole.log("Alt:", img.getAttribute("alt"));\n\nimg.removeAttribute("alt");\nconsole.log("Alt after remove:", img.getAttribute("alt"));`,
        },
      },
      { type: 'h3', text: 'Managing CSS Classes with `classList`' },
      {
        type: 'p',
        text: 'Instead of juggling raw space-separated strings via `setAttribute("class", ...)`, use `element.classList`. It treats classes as a clean token list so modifying one class never wipes out the others.',
      },
      {
        type: 'code',
        label: 'Adding, removing, toggling, and checking classes',
        language: 'js',
        source: `const box = document.getElementById("box");

box.classList.add("active");
box.classList.add("highlight", "shadow");
console.log("After add:", box.className);

box.classList.remove("highlight");
console.log("After remove:", box.className);

box.classList.toggle("hidden");
console.log("Has hidden:", box.classList.contains("hidden"));

box.classList.toggle("hidden");
console.log("Has hidden again:", box.classList.contains("hidden"));`,
        output: `After add: active highlight shadow\nAfter remove: active shadow\nHas hidden: true\nHas hidden again: false`,
        explanation: 'Passing multiple arguments to `add()` or `remove()` updates several classes at once. `toggle()` adds the class if missing and removes it if present.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="box">Status Box</div>`,
          css: `#box { padding: 12px; border: 2px solid #cbd5e1; border-radius: 8px; }\n.active { border-color: #235beb; background: #eef4ff; }\n.shadow { box-shadow: 0 4px 10px rgba(35,91,235,0.15); }\n.highlight { outline: 3px solid #f59e0b; }\n.hidden { opacity: 0.35; }`,
          js: `const box = document.getElementById("box");\n\nbox.classList.add("active");\nbox.classList.add("highlight", "shadow");\nconsole.log("After add:", box.className);\n\nbox.classList.remove("highlight");\nconsole.log("After remove:", box.className);\n\nbox.classList.toggle("hidden");\nconsole.log("Has hidden:", box.classList.contains("hidden"));\n\nbox.classList.toggle("hidden");\nconsole.log("Has hidden again:", box.classList.contains("hidden"));`,
        },
      },
      { type: 'h3', text: 'Bonus: Boolean Force Argument & `dataset`' },
      {
        type: 'code',
        label: 'Conditional toggle and data attributes',
        language: 'js',
        source: `const card = document.getElementById("card");
const isSelected = true;
card.classList.toggle("selected", isSelected);
console.log("Selected:", card.classList.contains("selected"));
console.log("User ID:", card.dataset.userId);`,
        output: `Selected: true\nUser ID: 42`,
        explanation: 'The optional second argument of `classList.toggle(name, force)` forces add when `true` and remove when `false`. `data-user-id` maps automatically to `dataset.userId`.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="card" data-user-id="42">Maya's Profile</div>`,
          css: `#card { padding: 10px; border: 1px solid #cbd5e1; border-radius: 6px; }\n.selected { border-color: #235beb; background: #eef4ff; font-weight: 600; }`,
          js: `const card = document.getElementById("card");\nconst isSelected = true;\ncard.classList.toggle("selected", isSelected);\nconsole.log("Selected:", card.classList.contains("selected"));\nconsole.log("User ID:", card.dataset.userId);`,
        },
      },
      { type: 'h3', text: 'Summary Table' },
      {
        type: 'table',
        columns: ['Task', 'Method'],
        rows: [
          ['Set or update attribute', '`element.setAttribute(name, value)`'],
          ['Read attribute', '`element.getAttribute(name)`'],
          ['Remove attribute', '`element.removeAttribute(name)`'],
          ['Add one or more classes', '`element.classList.add(...)`'],
          ['Remove one or more classes', '`element.classList.remove(...)`'],
          ['Toggle class', '`element.classList.toggle(name, force?)`'],
          ['Check if class exists', '`element.classList.contains(name)`'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Overwrites existing "card" class!
el.setAttribute("class", "active");
// Keeps disabled attribute present!
btn.setAttribute("disabled", "false");`,
        right: `el.classList.add("active");
btn.disabled = false; // or btn.removeAttribute("disabled");`,
        why: 'Boolean HTML attributes like `disabled` activate merely by existing — even with value `"false"`. Always remove them or set the boolean DOM property.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always use `classList` methods instead of overwriting `element.className` or calling `setAttribute("class", ...)`.',
      'Use `removeAttribute("disabled")` or `button.disabled = false` to clear boolean attributes cleanly.',
      'Prefer `element.dataset.*` for custom `data-*` attributes instead of verbose `getAttribute("data-...")` calls.',
    ],
    practice: [
      {
        title: 'Accessible Theme Button',
        prompt: 'Toggle the class `"dark"` on `#panel` and update its `aria-pressed` attribute to `"true"` or `"false"` depending on whether `"dark"` is active.',
        hint: '`classList.toggle("dark")` returns `true` if the class is now present and `false` if removed.',
        solution: `const panel = document.getElementById("panel");
const btn = document.getElementById("themeBtn");
const isDark = panel.classList.toggle("dark");
btn.setAttribute("aria-pressed", String(isDark));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What does `btn.setAttribute("disabled", "false")` actually do to a `<button>`?',
        options: [
          'It enables the button immediately',
          'It keeps the button disabled because the `disabled` attribute is still present',
          'It throws a `TypeError`',
          'It removes the `disabled` attribute automatically',
        ],
        correct: 1,
        explanation: 'Boolean attributes in HTML are enabled simply by being present. Use `btn.removeAttribute("disabled")` or `btn.disabled = false` to re-enable it.',
      },
      {
        question: 'Which call adds `"open"` when missing and removes `"open"` when already present?',
        options: [
          '`el.classList.add("open")`',
          '`el.classList.contains("open")`',
          '`el.classList.toggle("open")`',
          '`el.setAttribute("class", "open")`',
        ],
        correct: 2,
        explanation: '`classList.toggle()` flips the presence of a class and returns a boolean indicating whether the class is now applied.',
      },
    ],
    revisionNotes: [
      '`getAttribute`, `setAttribute`, and `removeAttribute` manage HTML attributes (`null` when missing).',
      'Boolean attributes (`disabled`, `hidden`, `checked`) activate when present — remove them to turn off.',
      '`classList` (`add`, `remove`, `toggle`, `contains`) safely edits classes without clobbering sibling classes.',
      '`element.dataset.camelCase` reads and writes `data-camel-case` attributes.',
    ],
    sandbox: {
      title: 'Interactive Attributes & classList Controls',
      description: 'Use the buttons to add, remove, toggle, and inspect CSS classes and aria attributes live.',
      mode: 'web',
      html: `<div id="box" class="box" data-state="ready">Watch my classes!</div>
<div style="margin-top: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
  <button id="add">Add highlight</button>
  <button id="rem">Remove highlight</button>
  <button id="tog">Toggle active</button>
  <button id="chk">Inspect state</button>
</div>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
.box { padding: 16px; border: 2px solid #d6dbe3; border-radius: 8px; transition: all 0.2s; }
.active { border-color: #235beb; background: #eef4ff; font-weight: 700; }
.highlight { box-shadow: 0 0 0 4px #ffc27c; }
button { padding: 6px 10px; border-radius: 6px; border: 1px solid #235beb; background: #fff; color: #1d4ed8; cursor: pointer; }`,
      js: `const box = document.getElementById("box");
document.getElementById("add").addEventListener("click", () => {
  box.classList.add("highlight");
  console.log("Added highlight:", box.className);
});
document.getElementById("rem").addEventListener("click", () => {
  box.classList.remove("highlight");
  console.log("Removed highlight:", box.className);
});
document.getElementById("tog").addEventListener("click", () => {
  const on = box.classList.toggle("active");
  box.setAttribute("data-state", on ? "active" : "ready");
  console.log("Active toggled:", on);
});
document.getElementById("chk").addEventListener("click", () => {
  console.log("contains active:", box.classList.contains("active"), "| data-state:", box.getAttribute("data-state"));
});`,
    },
  },
  {
    slug: 'creating-appending-removing-elements',
    order: 54,
    part: 'javascript',
    title: 'Creating, Appending, and Removing Elements',
    pages: 'pp. 184–186',
    summary: 'Build DOM elements dynamically in memory, insert them with appendChild, append, or prepend, and clean them up with removeChild or remove.',
    relatedDays: [24],
    difficulty: 'Intermediate',
    readMinutes: 7,
    objectives: [
      'Create detached DOM elements with `document.createElement()` and configure them before insertion',
      'Compare `appendChild()`, `append()`, and `prepend()` insertion rules',
      'Remove nodes via either `parent.removeChild(child)` or `element.remove()`',
      'Avoid unnecessary reflows by batching multiple insertions with `DocumentFragment`',
    ],
    blocks: [
      { type: 'h3', text: '1. Building Elements in Memory' },
      {
        type: 'p',
        text: '`document.createElement(tag)` builds a brand-new element in memory. Nothing appears on screen yet, so you can safely configure its text, attributes, and classes before inserting it once.',
      },
      {
        type: 'code',
        label: 'Creating and configuring a node',
        language: 'js',
        source: `const newDiv = document.createElement("div");
newDiv.textContent = "Created dynamically!";
newDiv.setAttribute("id", "dynamicDiv");
newDiv.classList.add("box", "highlight");
console.log(newDiv.outerHTML);`,
        output: `<div id="dynamicDiv" class="box highlight">Created dynamically!</div>`,
        explanation: 'At this stage `newDiv` lives only in memory — `document.getElementById("dynamicDiv")` would still return `null` until you attach it.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="container"></div>`,
          css: `.box { padding: 8px 12px; border-radius: 6px; }\n.highlight { background: #eef4ff; border: 1px solid #235beb; }`,
          js: `const newDiv = document.createElement("div");\nnewDiv.textContent = "Created dynamically!";\nnewDiv.setAttribute("id", "dynamicDiv");\nnewDiv.classList.add("box", "highlight");\nconsole.log(newDiv.outerHTML);`,
        },
      },
      { type: 'h3', text: '2. Appending with `appendChild()` vs `append()`' },
      {
        type: 'p',
        text: 'Both methods add content at the **end** of a parent element. `appendChild()` accepts a single `Node` and returns that node; `append()` is more flexible and accepts multiple nodes **and** plain strings at once (returning `undefined`).',
      },
      {
        type: 'code',
        label: 'Comparing appendChild and append',
        language: 'js',
        source: `const container = document.getElementById("container");
const item = document.createElement("div");
item.textContent = "First card";

container.appendChild(item);
container.append("Inline note", document.createElement("hr"));
console.log("childNodes:", container.childNodes.length);`,
        output: `childNodes: 3`,
        explanation: '`appendChild` attaches the `<div>`, and `append` inserts both a text node (`"Inline note"`) and an `<hr>` in a single call.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="container"></div>`,
          css: `#container > div { padding: 6px 10px; background: #eef4ff; border-radius: 6px; margin-bottom: 6px; }`,
          js: `const container = document.getElementById("container");\nconst item = document.createElement("div");\nitem.textContent = "First card";\n\ncontainer.appendChild(item);\ncontainer.append("Inline note", document.createElement("hr"));\nconsole.log("childNodes:", container.childNodes.length);`,
        },
      },
      { type: 'h3', text: '3. Prepending at the Start' },
      {
        type: 'p',
        text: 'Use `prepend()` to insert nodes or strings before the parent’s first child — ideal for showing newest notifications or chat messages at the top.',
      },
      {
        type: 'code',
        label: 'Inserting at the beginning with prepend()',
        language: 'js',
        source: `const container = document.getElementById("container");
const heading = document.createElement("h3");
heading.textContent = "Welcome!";
container.prepend(heading);
console.log("First child tag:", container.firstElementChild.tagName);`,
        output: `First child tag: H3`,
        explanation: 'Even though `<p>` was already in `#container`, `prepend()` places `<h3>` directly before it.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="container"><p>Existing paragraph</p></div>`,
          css: `h3 { margin: 0 0 6px; color: #235beb; }`,
          js: `const container = document.getElementById("container");\nconst heading = document.createElement("h3");\nheading.textContent = "Welcome!";\ncontainer.prepend(heading);\nconsole.log("First child tag:", container.firstElementChild.tagName);`,
        },
      },
      { type: 'h3', text: '4. Removing Elements' },
      {
        type: 'p',
        text: 'You can remove an element in two ways: call `parent.removeChild(child)` (classic API that returns the removed node), or call `element.remove()` directly on the node itself (concise modern standard).',
      },
      {
        type: 'code',
        label: 'removeChild() and element.remove()',
        language: 'js',
        source: `const list = document.getElementById("list");
const first = document.getElementById("one");
const second = document.getElementById("two");

list.removeChild(first);
second.remove();
console.log("Remaining items:", list.children.length);`,
        output: `Remaining items: 1`,
        explanation: 'Both calls detach the element from the DOM. Note that `element.remove()` is supported in all modern browsers (only legacy IE lacks it).',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<ul id="list"><li id="one">One</li><li id="two">Two</li><li>Three</li></ul>`,
          css: `ul { padding-left: 20px; font-family: system-ui, sans-serif; }`,
          js: `const list = document.getElementById("list");\nconst first = document.getElementById("one");\nconst second = document.getElementById("two");\n\nlist.removeChild(first);\nsecond.remove();\nconsole.log("Remaining items:", list.children.length);`,
        },
      },
      {
        type: 'tip',
        label: 'Performance Tip: `DocumentFragment`',
        items: [
          'When adding dozens or hundreds of items inside a loop, append them into `document.createDocumentFragment()` first.',
          'Then call `list.append(fragment)` once — the browser recalculates layout a single time instead of on every iteration.',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Task', 'Method'],
        rows: [
          ['Create element', '`document.createElement(tag)`'],
          ['Set safe text', '`element.textContent = "..."`'],
          ['Add attribute or class', '`setAttribute()`, `classList.add()`'],
          ['Append to end', '`appendChild(node)` or `append(...nodesOrText)`'],
          ['Insert at start', '`prepend(...nodesOrText)`'],
          ['Remove via parent', '`parent.removeChild(child)`'],
          ['Remove directly', '`element.remove()`'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `const list = document.getElementById("list");
list.appendChild("Plain text"); // TypeError: parameter 1 is not of type 'Node'`,
        right: `const list = document.getElementById("list");
list.append("Plain text"); // Works cleanly!`,
        why: '`appendChild()` only accepts DOM `Node` objects. Use `append()` whenever inserting strings or multiple nodes at once.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Configure text, classes, and attributes while the element is detached before inserting it into the live DOM.',
      'Use `DocumentFragment` when rendering large lists in a loop to minimize layout recalculations.',
      'Prefer `element.remove()` in modern code, and check `el?.remove()` so missing elements never throw.',
    ],
    practice: [
      {
        title: 'Batch-Render a Tag List',
        prompt: 'Given `const tags = ["HTML", "CSS", "JS"];`, create a `DocumentFragment`, build a `<span>` with class `"tag"` for each item, and append the fragment to `#tags` in one operation.',
        hint: 'Create the fragment via `document.createDocumentFragment()`.',
        solution: `const tags = ["HTML", "CSS", "JS"];
const target = document.getElementById("tags");
const frag = document.createDocumentFragment();
for (const label of tags) {
  const span = document.createElement("span");
  span.classList.add("tag");
  span.textContent = label;
  frag.append(span);
}
target.append(frag);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which capability does `append()` support that `appendChild()` does NOT?',
        options: [
          'Inserting an element into the end of a parent',
          'Accepting plain strings and multiple nodes in a single call',
          'Working on elements created by `document.createElement()`',
          'Inserting nodes inside a `<div>`',
        ],
        correct: 1,
        explanation: '`append()` handles both DOM nodes and raw strings (and multiple arguments), whereas `appendChild()` accepts only one `Node`.',
      },
      {
        question: 'What happens if you pass the same existing DOM element to `container.prepend(el)`?',
        options: [
          'A duplicate clone is inserted',
          'The existing node is moved to the start of `container`',
          'The browser throws a `HierarchyRequestError`',
          'Nothing happens until the original node is removed',
        ],
        correct: 1,
        explanation: 'A DOM node can live in only one place in the tree — calling `append` or `prepend` with an attached node moves it instead of copying it.',
      },
    ],
    revisionNotes: [
      '`document.createElement(tag)` creates a detached element in memory.',
      '`appendChild()` takes one `Node`; `append()` and `prepend()` take multiple nodes or strings.',
      '`parent.removeChild(child)` and `element.remove()` both delete nodes from the DOM.',
      'Use `DocumentFragment` to batch many insertions into one DOM update.',
    ],
    sandbox: {
      title: 'Dynamic DOM Node Builder',
      description: 'Append items to the end, prepend items to the top, or remove the last node interactively.',
      mode: 'web',
      html: `<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
  <button id="append">append()</button>
  <button id="prepend">prepend()</button>
  <button id="remove">remove last</button>
</div>
<div id="container"></div>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
button { padding: 6px 10px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }
#container > div { padding: 8px 12px; margin: 4px 0; background: #f1f5f9; border-radius: 6px; border: 1px solid #cbd5e1; }`,
      js: `const container = document.getElementById("container");
let count = 0;

function makeItem(label) {
  const el = document.createElement("div");
  el.textContent = label + " #" + (++count);
  return el;
}

container.appendChild(makeItem("Initial node"));
document.getElementById("append").addEventListener("click", () => {
  const node = makeItem("Appended");
  container.append(node);
  console.log("Appended:", node.textContent);
});
document.getElementById("prepend").addEventListener("click", () => {
  const node = makeItem("Prepended");
  container.prepend(node);
  console.log("Prepended:", node.textContent);
});
document.getElementById("remove").addEventListener("click", () => {
  const last = container.lastElementChild;
  if (last) {
    console.log("Removed:", last.textContent);
    last.remove();
  }
});`,
    },
  },
  {
    slug: 'intro-to-events-js',
    order: 55,
    part: 'javascript',
    title: 'Introduction to Events in JavaScript',
    pages: 'pp. 187–189',
    summary: 'Make pages respond to clicks, keystrokes, form submissions, and mouse hovers using addEventListener.',
    relatedDays: [25],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Understand the event-driven model used in browser interfaces',
      'Register callbacks for `click`, `keyup`, `submit`, `mouseover`, and `mouseout` events',
      'Read details such as `event.key` from the browser’s `Event` object',
      'Cancel a form’s default page reload using `event.preventDefault()`',
    ],
    blocks: [
      { type: 'h3', text: 'How Events Drive Interactivity' },
      {
        type: 'p',
        text: 'An **event** is a signal fired by the browser whenever something interesting happens — a user clicks a button, releases a key, submits a form, hovers a card, or scrolls down the page. Instead of running code continuously in a loop, JavaScript registers **event listeners** that wait quietly and fire only when that event occurs.',
      },
      {
        type: 'list',
        items: [
          '**Mouse events**: `click`, `dblclick`, `mouseover`, `mouseout`',
          '**Keyboard events**: `keydown`, `keyup`',
          '**Form events**: `submit`, `input`, `change`, `focus`, `blur`',
          '**Document / Window events**: `DOMContentLoaded`, `scroll`, `resize`',
        ],
      },
      { type: 'h3', text: 'Core Pattern: `addEventListener()`' },
      {
        type: 'p',
        text: 'Every event listener follows the same two-argument shape: the event name string and a callback function that receives an **`event` object** describing what happened.',
      },
      {
        type: 'code',
        label: '1. Handling click events',
        language: 'js',
        source: `const button = document.querySelector("button");
const status = document.querySelector("#status");

button.addEventListener("click", () => {
  status.textContent = "Button clicked!";
  console.log("Button clicked!");
});`,
        output: `Button clicked!`,
        explanation: 'Clicking the button runs the callback and updates `#status`. Notice we pass a function reference — never invoke it immediately with `()`.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<button>Click Me</button>
<p id="status">Waiting for click...</p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }\nbutton { padding: 6px 12px; border-radius: 6px; border: 1px solid #235beb; background: #235beb; color: #fff; cursor: pointer; }`,
          js: `const button = document.querySelector("button");\nconst status = document.querySelector("#status");\nbutton.addEventListener("click", () => {\n  status.textContent = "Button clicked!";\n  console.log("Button clicked!");\n});`,
        },
      },
      {
        type: 'code',
        label: '2. Reading keys with keyup',
        language: 'js',
        source: `const input = document.querySelector("input");
input.addEventListener("keyup", (event) => {
  console.log(\`You typed: \${event.key}\`);
});`,
        output: `You typed: a`,
        explanation: '`keyup` fires as soon as the user releases a key, and `event.key` reports the exact character or key name (like `"Enter"` or `"Backspace"`).',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<input type="text" placeholder="Type inside and watch Console...">`,
          css: `input { padding: 8px 10px; width: 240px; border: 1px solid #cbd5e1; border-radius: 6px; }`,
          js: `const input = document.querySelector("input");\ninput.addEventListener("keyup", (event) => {\n  console.log(\`You typed: \${event.key}\`);\n});`,
        },
      },
      {
        type: 'code',
        label: '3. Handling form submit',
        language: 'js',
        source: `const form = document.querySelector("form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("Form submitted without reload");
});`,
        output: `Form submitted without reload`,
        explanation: 'Listening for `submit` on `<form>` (not `click` on the button) catches both mouse clicks and pressing Enter inside an input.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<form>
  <input placeholder="Your email" />
  <button type="submit">Subscribe</button>
</form>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }\ninput, button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; }`,
          js: `const form = document.querySelector("form");\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  console.log("Form submitted without reload");\n});`,
        },
      },
      {
        type: 'code',
        label: '4. Hovering with mouseover and mouseout',
        language: 'js',
        source: `const box = document.querySelector(".box");
box.addEventListener("mouseover", () => {
  box.style.backgroundColor = "#dbeafe";
  console.log("Pointer entered");
});
box.addEventListener("mouseout", () => {
  box.style.backgroundColor = "";
  console.log("Pointer left");
});`,
        output: `Pointer entered\nPointer left`,
        explanation: 'Setting `style.backgroundColor = ""` clears the inline override so the element falls back smoothly to its stylesheet styling.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div class="box">Hover over this box!</div>`,
          css: `.box { padding: 18px; border: 1px solid #94a3b8; border-radius: 8px; text-align: center; transition: background-color 0.2s; }`,
          js: `const box = document.querySelector(".box");\nbox.addEventListener("mouseover", () => {\n  box.style.backgroundColor = "#dbeafe";\n  console.log("Pointer entered");\n});\nbox.addEventListener("mouseout", () => {\n  box.style.backgroundColor = "";\n  console.log("Pointer left");\n});`,
        },
      },
      {
        type: 'code',
        label: 'Listening on any heading element',
        language: 'js',
        source: `const heading = document.querySelector("h1");
heading.addEventListener("click", () => {
  console.log("Heading clicked!");
});`,
        output: `Heading clicked!`,
        explanation: 'Any HTML element can listen for events — not just `<button>` — though interactive controls should remain keyboard-accessible.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<h1 style="cursor:pointer;">Click this heading</h1>`,
          css: `h1 { font-family: system-ui, sans-serif; color: #235beb; }`,
          js: `const heading = document.querySelector("h1");\nheading.addEventListener("click", () => {\n  console.log("Heading clicked!");\n});`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Calls sayHi() immediately during setup instead of on click!
btn.addEventListener("click", sayHi());`,
        right: `// Pass the function reference so the browser calls it later
btn.addEventListener("click", sayHi);`,
        why: 'Adding parentheses `()` executes the function right away and passes its return value (`undefined`) to `addEventListener`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Attach `submit` handlers to the `<form>` element rather than `click` handlers on the submit button.',
      'Use `addEventListener` instead of inline HTML attributes (`onclick="..."`) to keep markup and logic cleanly separated.',
      'Avoid attaching `click` listeners to non-semantic `<div>` elements when a real `<button>` gives free keyboard and screen-reader support.',
    ],
    practice: [
      {
        title: 'Live Character Counter',
        prompt: 'Listen to the `input` (or `keyup`) event on `#bio` and update `#count` to show how many characters the user has typed.',
        hint: 'Read `event.target.value.length` inside the callback.',
        solution: `const bio = document.getElementById("bio");
const count = document.getElementById("count");
bio.addEventListener("keyup", (event) => {
  count.textContent = \`\${event.target.value.length} chars\`;
});`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which event fires when the user releases a key on the keyboard?',
        options: ['`submit`', '`keyup`', '`mouseout`', '`click`'],
        correct: 1,
        explanation: '`keyup` fires when a pressed key is released; `keydown` fires when the key is pressed down.',
      },
      {
        question: 'Why should you pass `handleClick` rather than `handleClick()` to `addEventListener`?',
        options: [
          'Parentheses run the function immediately instead of registering it as a callback',
          'Browser events reject functions that have parentheses in their file',
          'It prevents event bubbling automatically',
          'Functions with parentheses cannot receive the `event` object',
        ],
        correct: 0,
        explanation: 'Calling `handleClick()` executes it right away and hands its return value to `addEventListener`, so clicks later do nothing.',
      },
    ],
    revisionNotes: [
      'Events notify JavaScript of clicks, keystrokes, hovers, scrolls, and form submissions.',
      'Use `element.addEventListener("eventName", callback)` and pass a function reference, not a call.',
      'Inspect `event.key` for keyboard input and call `event.preventDefault()` on `submit` to prevent page reloads.',
      'Test listeners with both mouse and keyboard interactions to protect accessibility.',
    ],
    sandbox: {
      title: 'Test click, keyup, submit & mouseover',
      description: 'Click the button, type in the box, submit the form, and hover the card — watch the Console tab log every event.',
      mode: 'web',
      html: `<button id="btn">Click Me</button>
<input id="inp" placeholder="Type a key..." />
<form id="frm" style="margin: 10px 0;">
  <button type="submit">Submit Form</button>
</form>
<div class="box">Hover over this box!</div>
<p id="log">Ready.</p>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
.box { padding: 14px; border: 1px solid #cbd5e1; border-radius: 6px; transition: background-color 0.2s; }
button, input { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; margin-right: 6px; }`,
      js: `const log = document.getElementById("log");
document.getElementById("btn").addEventListener("click", () => {
  log.textContent = "Button clicked!";
  console.log("Button clicked!");
});
document.getElementById("inp").addEventListener("keyup", (e) => {
  log.textContent = "Last key: " + e.key;
  console.log(\`You typed: \${e.key}\`);
});
document.getElementById("frm").addEventListener("submit", (e) => {
  e.preventDefault();
  log.textContent = "Form submitted!";
  console.log("Form submitted");
});
const box = document.querySelector(".box");
box.addEventListener("mouseover", () => {
  box.style.backgroundColor = "#dbeafe";
  console.log("mouseover");
});
box.addEventListener("mouseout", () => {
  box.style.backgroundColor = "";
  console.log("mouseout");
});`,
    },
  },
  {
    slug: 'attaching-event-listeners-js',
    order: 56,
    part: 'javascript',
    title: 'Attaching Event Listeners in JavaScript',
    pages: 'pp. 190–191',
    summary: 'Combine multiple listeners cleanly with addEventListener, pass options like once, and detach handlers with removeEventListener.',
    relatedDays: [25],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Attach multiple independent listeners to the same element without overwriting earlier handlers',
      'Combine `click`, `keydown`, `mouseover`, and `submit` listeners inside one interactive page',
      'Use `removeEventListener()` with a named handler and `{ once: true }` for one-shot listeners',
    ],
    blocks: [
      { type: 'h3', text: 'Why `addEventListener()` Beats `onclick`' },
      {
        type: 'p',
        text: 'Assigning `btn.onclick = fn` replaces any previous click handler on that button. `addEventListener()` lets you attach **multiple** listeners to the same event type and gives you extra options like `{ once: true }` to automatically detach after firing.',
      },
      { type: 'h3', text: 'Syntax & Common Events' },
      {
        type: 'code',
        label: 'Attaching multiple listeners and { once: true }',
        language: 'js',
        source: `const btn = document.getElementById("btn");
btn.addEventListener("click", () => console.log("Analytics tracked"));
btn.addEventListener("click", () => console.log("UI updated"));
btn.addEventListener("click", () => console.log("Ran only once"), { once: true });`,
        output: `Analytics tracked\nUI updated\nRan only once\n(on 2nd click: Analytics tracked, UI updated)`,
        explanation: 'All three listeners execute in registration order on the first click; `{ once: true }` automatically removes the third listener afterward.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<button id="btn">Click Twice</button>`,
          css: `button { padding: 8px 14px; border-radius: 6px; border: 1px solid #235beb; background: #235beb; color: #fff; cursor: pointer; }`,
          js: `const btn = document.getElementById("btn");\nbtn.addEventListener("click", () => console.log("Analytics tracked"));\nbtn.addEventListener("click", () => console.log("UI updated"));\nbtn.addEventListener("click", () => console.log("Ran only once"), { once: true });`,
        },
      },
      {
        type: 'list',
        items: [
          '`click` — user clicks (or activates via Enter/Space on a `<button>`)',
          '`mouseover` — pointer enters the element or one of its children',
          '`keydown` — fires immediately when a key is pushed down (repeats if held)',
          '`submit` — user submits a `<form>` by button click or pressing Enter',
        ],
      },
      { type: 'h3', text: 'Complete Multi-Event Example' },
      {
        type: 'code',
        label: 'Combined click, keydown, and submit flow',
        language: 'js',
        source: `const output = document.getElementById("output");

document.getElementById("clickBtn").addEventListener("click", () => {
  output.textContent = "Button was clicked!";
  console.log("Button was clicked!");
});

document.getElementById("inputBox").addEventListener("keydown", (e) => {
  console.log("Key pressed:", e.key);
});

document.getElementById("myForm").addEventListener("submit", (e) => {
  e.preventDefault();
  output.textContent = "Form submitted!";
  console.log("Form submitted!");
});`,
        output: `Button was clicked!\nKey pressed: A\nForm submitted!`,
        explanation: 'Each control wires up its own dedicated listener, and HTML `required` validation still runs automatically before the `submit` event fires.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<button id="clickBtn">Click Me</button>
<input id="inputBox" placeholder="Type something" />
<form id="myForm" style="margin-top: 10px;">
  <input type="text" placeholder="Required field" required />
  <button type="submit">Submit</button>
</form>
<p id="output">Status: idle</p>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }\nbutton, input { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; margin-right: 4px; }`,
          js: `const output = document.getElementById("output");\ndocument.getElementById("clickBtn").addEventListener("click", () => {\n  output.textContent = "Button was clicked!";\n  console.log("Button was clicked!");\n});\ndocument.getElementById("inputBox").addEventListener("keydown", (e) => {\n  console.log("Key pressed:", e.key);\n});\ndocument.getElementById("myForm").addEventListener("submit", (e) => {\n  e.preventDefault();\n  output.textContent = "Form submitted!";\n  console.log("Form submitted!");\n});`,
        },
      },
      { type: 'h3', text: 'Removing a Listener with `removeEventListener()`' },
      {
        type: 'code',
        label: 'Named handler so it can be detached later',
        language: 'js',
        source: `const btn = document.getElementById("saveBtn");
function onSave() {
  console.log("Saved once, now detaching.");
  btn.removeEventListener("click", onSave);
}
btn.addEventListener("click", onSave);`,
        output: `Saved once, now detaching.`,
        explanation: '`removeEventListener` matches the exact same function reference. An anonymous arrow function cannot be removed later because there is no reference to pass back.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<button id="saveBtn">Save Settings</button>`,
          css: `button { padding: 6px 12px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }`,
          js: `const btn = document.getElementById("saveBtn");\nfunction onSave() {\n  console.log("Saved once, now detaching.");\n  btn.removeEventListener("click", onSave);\n}\nbtn.addEventListener("click", onSave);`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `btn.addEventListener("click", () => console.log("Hi"));
// Does NOT remove the listener — different function instance!
btn.removeEventListener("click", () => console.log("Hi"));`,
        right: `function greet() { console.log("Hi"); }
btn.addEventListener("click", greet);
btn.removeEventListener("click", greet);`,
        why: 'Two separate arrow expressions create two distinct function objects in memory, so `removeEventListener` cannot match them.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Prefer `addEventListener` over `element.onclick` so multiple independent modules can listen to the same element.',
      'Use named handler functions whenever you plan to call `removeEventListener()` later.',
      'Use `{ once: true }` for welcome banners, one-time analytics pings, or dismissal handlers.',
    ],
    practice: [
      {
        title: 'One-Shot Toast Notification',
        prompt: 'Attach a `click` listener on `#dismiss` with `{ once: true }` that logs `"Dismissed"` and removes `#toast` from the DOM.',
        hint: 'Pass `{ once: true }` as the third argument to `addEventListener`.',
        solution: `const toast = document.getElementById("toast");
document.getElementById("dismiss").addEventListener(
  "click",
  () => {
    console.log("Dismissed");
    toast.remove();
  },
  { once: true }
);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What happens when you attach two `click` handlers to the same button using `addEventListener`?',
        options: [
          'The second handler overwrites the first',
          'Both handlers run in the order they were registered',
          'The browser throws a duplicate listener error',
          'Only the first handler ever runs',
        ],
        correct: 1,
        explanation: 'Unlike assigning `btn.onclick`, `addEventListener` queues every registered listener and invokes them in order.',
      },
      {
        question: 'Why must a handler be stored in a named function or variable to use `removeEventListener`?',
        options: [
          'Arrow functions cannot receive click events',
          '`removeEventListener` compares the exact function reference passed during registration',
          'Anonymous functions run twice as fast',
          'Browsers only store named functions in memory',
        ],
        correct: 1,
        explanation: 'Passing a new inline function creates a different object reference, so `removeEventListener` will not find or detach the original listener.',
      },
    ],
    revisionNotes: [
      '`addEventListener(event, handler, options?)` supports multiple handlers per element.',
      '`keydown` fires on press (and repeats while held); `submit` fires on both button click and Enter.',
      'Use `{ once: true }` for listeners that should run once and auto-detach.',
      '`removeEventListener()` requires the exact same function reference used with `addEventListener()`.',
    ],
    sandbox: {
      title: 'Complete Multi-Event Example',
      description: 'Test click, keydown, required form submit, and a one-time listener — check the Console tab.',
      mode: 'web',
      html: `<button id="clickBtn">Click Me</button>
<button id="onceBtn">Click Once</button>
<input id="inputBox" placeholder="Type something" />
<form id="myForm" style="margin-top: 10px;">
  <input type="text" placeholder="Required field" required />
  <button type="submit">Submit</button>
</form>
<p id="status">Ready.</p>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
button, input { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; margin-right: 4px; margin-bottom: 4px; }`,
      js: `const status = document.getElementById("status");
document.getElementById("clickBtn").addEventListener("click", () => {
  status.textContent = "Button was clicked!";
  console.log("Button was clicked!");
});
document.getElementById("onceBtn").addEventListener(
  "click",
  () => {
    status.textContent = "One-time handler ran!";
    console.log("One-time handler ran!");
  },
  { once: true }
);
document.getElementById("inputBox").addEventListener("keydown", (e) => {
  console.log("Key pressed:", e.key);
});
document.getElementById("myForm").addEventListener("submit", (e) => {
  e.preventDefault();
  status.textContent = "Form submitted!";
  console.log("Form submitted!");
});`,
    },
  },
  {
    slug: 'event-bubbling-and-delegation',
    order: 57,
    part: 'javascript',
    title: 'Event Bubbling and Delegation',
    pages: 'pp. 192–194',
    summary: 'Understand how events propagate up the DOM tree, stop bubbling safely, and power dynamic lists with one parent listener.',
    relatedDays: [25],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Trace event bubbling from the clicked target element upward through ancestor nodes',
      'Stop unwanted ancestor handlers with `event.stopPropagation()`',
      'Implement event delegation on a parent container using `event.target.closest()`',
      'Explain why delegation automatically handles dynamically appended elements',
    ],
    blocks: [
      { type: 'h3', text: 'What is Event Bubbling?' },
      {
        type: 'p',
        text: 'When you click a button nested inside a `<div>`, the browser does not stop at the button. After running the button’s handler, the event **bubbles upward** through its parent, grandparent, `<body>`, `<html>`, and `document`.',
      },
      {
        type: 'code',
        label: 'Watching a click bubble from child to parent',
        language: 'js',
        source: `document.getElementById("child").addEventListener("click", () => {
  console.log("Child clicked");
});
document.getElementById("parent").addEventListener("click", () => {
  console.log("Parent clicked");
});`,
        output: `Child clicked\nParent clicked`,
        explanation: 'Clicking `#child` triggers its own listener first, then the event bubbles to `#parent`, firing the parent listener right after.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="parent" style="padding:14px;border:2px solid #235beb;border-radius:8px;">
  Parent div
  <button id="child">Click Me</button>
</div>`,
          css: `button { margin-left: 8px; padding: 6px 12px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }`,
          js: `document.getElementById("child").addEventListener("click", () => {\n  console.log("Child clicked");\n});\ndocument.getElementById("parent").addEventListener("click", () => {\n  console.log("Parent clicked");\n});`,
        },
      },
      { type: 'h3', text: 'Stopping Bubbling with `event.stopPropagation()`' },
      {
        type: 'p',
        text: 'If a child action (like a delete button inside a clickable card) should not trigger the parent card’s handler, call `event.stopPropagation()` inside the child listener.',
      },
      {
        type: 'code',
        label: 'Halting upward propagation',
        language: 'js',
        source: `document.getElementById("child").addEventListener("click", (event) => {
  event.stopPropagation();
  console.log("This won't bubble up");
});
document.getElementById("parent").addEventListener("click", () => {
  console.log("Parent clicked");
});`,
        output: `This won't bubble up`,
        explanation: '`event.stopPropagation()` prevents the click from climbing to `#parent`, while still allowing other listeners attached directly on `#child` to run.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<div id="parent" style="padding:14px;border:2px solid #235beb;border-radius:8px;">
  Clickable card
  <button id="child">Delete (stops bubble)</button>
</div>`,
          css: `button { margin-left: 8px; padding: 6px 12px; border-radius: 6px; border: 1px solid #dc2626; background: #fef2f2; color: #b91c1c; cursor: pointer; }`,
          js: `document.getElementById("child").addEventListener("click", (event) => {\n  event.stopPropagation();\n  console.log("This won't bubble up");\n});\ndocument.getElementById("parent").addEventListener("click", () => {\n  console.log("Parent clicked");\n});`,
        },
      },
      { type: 'h3', text: 'Event Delegation: One Listener for Many Items' },
      {
        type: 'p',
        text: '**Event delegation** puts bubbling to work: attach **one** listener to a stable parent container instead of attaching hundreds of separate listeners to individual child items.',
      },
      {
        type: 'list',
        items: [
          '**Lower memory usage** — one listener handles 10 items or 10,000 items.',
          '**Cleaner code** — no loop wiring up listeners during every render.',
          '**Works for dynamic nodes** — newly appended `<li>` elements work automatically with zero extra setup.',
        ],
      },
      {
        type: 'code',
        label: 'Delegated click handler on a list',
        language: 'js',
        source: `document.getElementById("menu").addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!item) return;
  console.log(\`You clicked on \${item.textContent}\`);
});`,
        output: `You clicked on About`,
        explanation: 'Checking `event.target.closest("li")` works even if an `<li>` contains nested `<span>` or icon tags — far safer than comparing `event.target.tagName === "LI"` alone.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<ul id="menu">
  <li>Home</li>
  <li><strong>About</strong></li>
  <li>Contact</li>
</ul>`,
          css: `#menu { list-style: none; padding: 0; }\n#menu li { cursor: pointer; padding: 6px 10px; border-radius: 6px; }\n#menu li:hover { background: #eef4ff; }`,
          js: `document.getElementById("menu").addEventListener("click", (event) => {\n  const item = event.target.closest("li");\n  if (!item) return;\n  console.log(\`You clicked on \${item.textContent}\`);\n});`,
        },
      },
      {
        type: 'note',
        label: '`event.target` vs `event.currentTarget`',
        text: '`event.target` is the deepest element that was actually clicked; `event.currentTarget` is the element where the listener was attached (here, `#menu`).',
      },
    ],
    mistakes: [
      {
        wrong: `menu.addEventListener("click", (event) => {
  // Fails when user clicks a <span> or <strong> inside the <li>!
  if (event.target.tagName === "LI") {
    console.log(event.target.textContent);
  }
});`,
        right: `menu.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (!li || !menu.contains(li)) return;
  console.log(li.textContent);
});`,
        why: '`event.target` might be a child icon or `<span>` inside the `<li>`. `closest("li")` walks up safely to find the enclosing list item.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use event delegation for tables, nav menus, todo lists, and any container whose children change dynamically.',
      'Prefer `event.target.closest(selector)` paired with `container.contains(match)` when matching delegated targets.',
      'Use `stopPropagation()` sparingly — global analytics, dropdown outside-click handlers, and accessibility tools rely on bubbling.',
    ],
    practice: [
      {
        title: 'Delegated Task Delete',
        prompt: 'Attach one click listener to `#tasks`. When the user clicks a button with class `.delete`, remove its enclosing `<li>` element.',
        hint: 'Use `event.target.closest(".delete")`, then call `btn.closest("li")?.remove()`.',
        solution: `document.getElementById("tasks").addEventListener("click", (event) => {
  const delBtn = event.target.closest(".delete");
  if (!delBtn) return;
  delBtn.closest("li")?.remove();
});`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'In what order do click handlers fire when `#child` inside `#parent` is clicked (without `stopPropagation`)?',
        options: [
          '`#parent` first, then `#child`',
          '`#child` first, then `#parent`',
          'Only `#child` runs',
          'They run in random order',
        ],
        correct: 1,
        explanation: 'During the bubbling phase, the event runs on the target (`#child`) first and climbs upward to ancestors (`#parent`).',
      },
      {
        question: 'Which statement explains the difference between `event.target` and `event.currentTarget`?',
        options: [
          'They are always identical',
          '`target` is the element clicked; `currentTarget` is the element holding the listener',
          '`currentTarget` is always `document.body`',
          '`target` only works for keyboard events',
        ],
        correct: 1,
        explanation: 'In event delegation, `currentTarget` is the parent container with the listener while `target` is whichever descendant received the click.',
      },
    ],
    revisionNotes: [
      'Event bubbling propagates events upward from child target to ancestors.',
      '`event.stopPropagation()` halts upward bubbling (use it sparingly).',
      'Event delegation attaches one parent listener to handle both current and future children.',
      'Match delegated elements with `event.target.closest("selector")`.',
    ],
    sandbox: {
      title: 'Test Bubbling & Event Delegation',
      description: 'Click the child button, add dynamic <li> items, and click any item — a single parent listener handles all of them!',
      mode: 'web',
      html: `<div id="parent" style="padding:12px;border:2px solid #235beb;border-radius:8px;">
  Parent div
  <button id="child">Child Button (bubbles)</button>
</div>
<h4 style="margin:14px 0 6px;">Delegated Menu:</h4>
<ul id="menu">
  <li>Home</li>
  <li><strong>About</strong></li>
  <li>Contact</li>
</ul>
<button id="addItem">Add Dynamic &lt;li&gt;</button>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
#menu li { cursor: pointer; padding: 5px 8px; border-radius: 6px; }
#menu li:hover { background: #eef4ff; }
button { padding: 6px 10px; border-radius: 6px; border: 1px solid #235beb; background: #eef4ff; color: #1d4ed8; cursor: pointer; }`,
      js: `document.getElementById("child").addEventListener("click", () => console.log("Child clicked"));
document.getElementById("parent").addEventListener("click", () => console.log("Parent clicked"));

const menu = document.getElementById("menu");
menu.addEventListener("click", (event) => {
  const li = event.target.closest("li");
  if (!li || !menu.contains(li)) return;
  console.log(\`You clicked on \${li.textContent}\`);
});

let n = 1;
document.getElementById("addItem").addEventListener("click", () => {
  const li = document.createElement("li");
  li.textContent = "Dynamic Item " + n++;
  menu.appendChild(li);
  console.log("Added:", li.textContent);
});`,
    },
  },
  {
    slug: 'preventing-default-behavior',
    order: 58,
    part: 'javascript',
    title: 'Preventing Default Behavior',
    pages: 'pp. 195–197',
    summary: 'Cancel built-in browser actions for forms, links, and checkboxes with event.preventDefault() — without breaking accessibility.',
    relatedDays: [25],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Identify default browser actions on forms, anchor links, and form controls',
      'Override default actions cleanly with `event.preventDefault()`',
      'Distinguish `event.preventDefault()` from `event.stopPropagation()`',
      'Know when NOT to suppress native browser behavior for usability and accessibility',
    ],
    blocks: [
      { type: 'h3', text: 'Built-In Browser Behaviors' },
      {
        type: 'p',
        text: 'Many HTML elements perform an automatic action when triggered:',
      },
      {
        type: 'list',
        items: [
          'Submitting a `<form>` sends an HTTP request and reloads the page.',
          'Clicking an `<a href="...">` navigates the tab to the destination URL.',
          'Clicking a checkbox toggles its checked state.',
          'Pressing Space or arrow keys scrolls the viewport.',
        ],
      },
      {
        type: 'p',
        text: 'Call **`event.preventDefault()`** inside an event listener whenever JavaScript needs to take over that action instead (for example, submitting a form with `fetch()` or running custom validation).',
      },
      { type: 'h3', text: '1. Stopping a Form Reload' },
      {
        type: 'code',
        label: 'Preventing default form submission',
        language: 'js',
        source: `const form = document.getElementById("myForm");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("Form submission prevented");
});`,
        output: `Form submission prevented`,
        explanation: 'Calling `event.preventDefault()` keeps the page intact so you can validate inputs or send JSON via `fetch()` without a hard reload.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<form id="myForm">
  <input type="text" placeholder="Enter your name" />
  <button type="submit">Submit</button>
</form>`,
          css: `body { font-family: system-ui, sans-serif; padding: 12px; }\ninput, button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; }`,
          js: `const form = document.getElementById("myForm");\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  console.log("Form submission prevented");\n});`,
        },
      },
      { type: 'h3', text: '2. Intercepting Link Navigation' },
      {
        type: 'code',
        label: 'Preventing default anchor navigation',
        language: 'js',
        source: `const link = document.getElementById("myLink");
link.addEventListener("click", (event) => {
  event.preventDefault();
  console.log("Navigation prevented:", link.getAttribute("href"));
});`,
        output: `Navigation prevented: https://example.com`,
        explanation: 'Single-page apps intercept `<a>` clicks with `preventDefault()` to update the view via History API instead of downloading a full new page.',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<a href="https://example.com" id="myLink">Go to Example Site</a>`,
          css: `a { color: #235beb; font-family: system-ui, sans-serif; font-weight: 600; }`,
          js: `const link = document.getElementById("myLink");\nlink.addEventListener("click", (event) => {\n  event.preventDefault();\n  console.log("Navigation prevented:", link.getAttribute("href"));\n});`,
        },
      },
      { type: 'h3', text: '3. Locking a Checkbox Toggle' },
      {
        type: 'code',
        label: 'Preventing default checkbox toggle',
        language: 'js',
        source: `const checkbox = document.querySelector('input[type="checkbox"]');
checkbox.addEventListener("click", (event) => {
  event.preventDefault();
  console.log("Checkbox toggle prevented (checked:", checkbox.checked + ")");
});`,
        output: `Checkbox toggle prevented (checked: false)`,
        explanation: 'When a policy or prerequisite requires locking a toggle while keeping it focusable, `preventDefault()` cancels the state change (otherwise prefer the HTML `disabled` attribute).',
        run: {
          mode: 'web',
          defaultTab: 'js',
          html: `<label><input type="checkbox" /> Locked Checkbox</label>`,
          css: `label { font-family: system-ui, sans-serif; cursor: pointer; }`,
          js: `const checkbox = document.querySelector('input[type="checkbox"]');\ncheckbox.addEventListener("click", (event) => {\n  event.preventDefault();\n  console.log("Checkbox toggle prevented (checked:", checkbox.checked + ")");\n});`,
        },
      },
      {
        type: 'warning',
        label: 'When NOT to Use `preventDefault()`',
        text: 'Do not block normal browsing habits needlessly — canceling `Tab`, `Enter`, right-click menus, copy/paste, or wheel scrolling frustrates users and harms keyboard accessibility.',
      },
      { type: 'h3', text: '`preventDefault()` vs `stopPropagation()`' },
      {
        type: 'table',
        columns: ['Method', 'Stops Browser Default Action?', 'Stops Bubbling Up the DOM?'],
        rows: [
          ['`event.preventDefault()`', 'Yes', 'No'],
          ['`event.stopPropagation()`', 'No', 'Yes'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `form.addEventListener("submit", (event) => {
  event.stopPropagation(); // Page STILL reloads!
  console.log("Saving...");
});`,
        right: `form.addEventListener("submit", (event) => {
  event.preventDefault(); // Stops the reload!
  console.log("Saving...");
});`,
        why: '`stopPropagation()` only prevents ancestor listeners from running; it does NOT stop the browser’s built-in form submission reload.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Call `event.preventDefault()` on `submit` handlers when handling forms asynchronously in JavaScript.',
      'Never confuse `preventDefault()` (cancels browser action) with `stopPropagation()` (cancels bubbling).',
      'Always test keyboard navigation (Tab, Enter, Space) after adding `preventDefault()` to verify usability remains intact.',
    ],
    practice: [
      {
        title: 'Confirm Before Leaving a Link',
        prompt: 'Attach a `click` listener on `#extLink` that cancels navigation when `data-locked="true"` and logs `"Blocked by policy"`; otherwise log `"Allowed"`.',
        hint: 'Check `link.dataset.locked === "true"` before calling `event.preventDefault()`.',
        solution: `const link = document.getElementById("extLink");
link.addEventListener("click", (event) => {
  if (link.dataset.locked === "true") {
    event.preventDefault();
    console.log("Blocked by policy");
  } else {
    console.log("Allowed");
  }
});`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which method stops a `<form>` from reloading the page when submitted?',
        options: [
          '`event.stopPropagation()`',
          '`event.preventDefault()`',
          '`form.remove()`',
          '`event.cancelBubble()`',
        ],
        correct: 1,
        explanation: '`event.preventDefault()` cancels the browser’s built-in action (here, navigating/reloading on submit).',
      },
      {
        question: 'Does calling `event.preventDefault()` also stop an event from bubbling to parent elements?',
        options: [
          'Yes, it cancels bubbling automatically',
          'No — bubbling continues unless `event.stopPropagation()` is also called',
          'Only inside `<a>` tags',
          'Only when using `{ once: true }`',
        ],
        correct: 1,
        explanation: '`preventDefault()` and `stopPropagation()` solve two separate problems and operate independently.',
      },
    ],
    revisionNotes: [
      '`event.preventDefault()` cancels default actions like form reloads, link navigation, and checkbox toggles.',
      'It does NOT stop event bubbling — that is `event.stopPropagation()`.',
      'Keep native behaviors (Tab, Enter, copy/paste, scrolling) intact unless you have a strong reason.',
    ],
    sandbox: {
      title: 'Test event.preventDefault()',
      description: 'Submit the form, click the link, and click the checkbox — inspect the Console tab to confirm each default action is prevented.',
      mode: 'web',
      html: `<form id="myForm">
  <input type="text" placeholder="Type name" />
  <button type="submit">Submit</button>
</form>
<p><a href="https://example.com" id="myLink">Go to Example Site (prevented)</a></p>
<label><input type="checkbox" id="cb" /> Locked Checkbox</label>`,
      css: `body { font-family: system-ui, sans-serif; padding: 12px; }
input, button { padding: 6px 10px; border-radius: 6px; border: 1px solid #cbd5e1; }
a { color: #235beb; }`,
      js: `document.getElementById("myForm").addEventListener("submit", (e) => {
  e.preventDefault();
  console.log("Form submission prevented");
});
document.getElementById("myLink").addEventListener("click", (e) => {
  e.preventDefault();
  console.log("Navigation prevented");
});
document.getElementById("cb").addEventListener("click", (e) => {
  e.preventDefault();
  console.log("Checkbox toggle prevented");
});`,
    },
  },
  {
    slug: 'working-with-localstorage',
    order: 59,
    part: 'javascript',
    title: 'Working with `localStorage` in JavaScript',
    pages: 'pp. 198–200',
    summary: 'Persist key-value string data across reloads and sessions with localStorage, JSON serialization, and important security limits.',
    relatedDays: [27],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Save, read, remove, and clear values using `setItem`, `getItem`, `removeItem`, and `clear`',
      'Serialize objects and arrays using `JSON.stringify()` and restore them with `JSON.parse()`',
      'Handle missing keys (`null`) and corrupted JSON safely',
      'Recognize `localStorage` limitations — ~5MB cap, synchronous access, origin scoping, and zero built-in security',
    ],
    blocks: [
      { type: 'h3', text: 'What `localStorage` Does' },
      {
        type: 'p',
        text: '`localStorage` is a simple key-value store built into the browser. Unlike normal JavaScript variables that vanish on refresh, values stored in `localStorage` survive page reloads and closed browser tabs until your app or the user clears them.',
      },
      {
        type: 'list',
        items: [
          'Stores **strings only** (both keys and values are coerced to strings).',
          '**Synchronous** API — large reads/writes can briefly block the main thread.',
          'Capacity is roughly **5 MB** per origin (varies slightly by browser).',
          '**Origin-scoped** — data stored on `https://site-a.example` cannot be read by `https://site-b.example`.',
        ],
      },
      { type: 'h3', text: 'The Four Core Methods' },
      {
        type: 'code',
        label: 'setItem, getItem, removeItem, and clear',
        language: 'js',
        source: `localStorage.setItem("theme", "dark");
console.log("After set:", localStorage.getItem("theme"));

localStorage.removeItem("theme");
console.log("After remove:", localStorage.getItem("theme"));

localStorage.setItem("a", "1");
localStorage.setItem("b", "2");
localStorage.clear();
console.log("Length after clear:", localStorage.length);`,
        output: `After set: dark\nAfter remove: null\nLength after clear: 0`,
        explanation: 'Missing keys always return `null`. `removeItem()` deletes a single entry, while `clear()` wipes every key stored for the current origin.',
        run: {
          mode: 'js',
          js: `localStorage.setItem("theme", "dark");\nconsole.log("After set:", localStorage.getItem("theme"));\n\nlocalStorage.removeItem("theme");\nconsole.log("After remove:", localStorage.getItem("theme"));\n\nlocalStorage.setItem("a", "1");\nlocalStorage.setItem("b", "2");\nlocalStorage.clear();\nconsole.log("Length after clear:", localStorage.length);`,
        },
      },
      { type: 'h3', text: 'Saving and Reading Strings' },
      {
        type: 'code',
        label: 'Simple string storage',
        language: 'js',
        source: `localStorage.setItem("username", "alex");
const user = localStorage.getItem("username");
console.log(user);`,
        output: `alex`,
        explanation: 'Strings go in and come back out unchanged. Always treat `localStorage` values as strings (even `"42"` or `"false"`).',
        run: {
          mode: 'js',
          js: `localStorage.setItem("username", "alex");\nconst user = localStorage.getItem("username");\nconsole.log(user);`,
        },
      },
      { type: 'h3', text: 'Storing Objects & Arrays with JSON' },
      {
        type: 'p',
        text: 'If you pass a raw object directly into `localStorage.setItem()`, JavaScript converts it into the useless string `"[object Object]"`. Convert objects to JSON strings first with `JSON.stringify()`, then parse them back with `JSON.parse()`.',
      },
      {
        type: 'code',
        label: 'Round-tripping an object through localStorage',
        language: 'js',
        source: `const user = { name: "Aarav", age: 25 };
localStorage.setItem("user", JSON.stringify(user));

const storedUser = JSON.parse(localStorage.getItem("user"));
console.log(storedUser.name);
console.log(storedUser.age);`,
        output: `Aarav\n25`,
        explanation: '`JSON.stringify(user)` produces `{"name":"Aarav","age":25}`, and `JSON.parse(...)` rebuilds the object with proper string and number types.',
        run: {
          mode: 'js',
          js: `const user = { name: "Aarav", age: 25 };\nlocalStorage.setItem("user", JSON.stringify(user));\n\nconst storedUser = JSON.parse(localStorage.getItem("user"));\nconsole.log(storedUser.name);\nconsole.log(storedUser.age);`,
        },
      },
      { type: 'h3', text: 'Checking Whether a Key Exists' },
      {
        type: 'code',
        label: 'Checking key existence before reading',
        language: 'js',
        source: `if (localStorage.getItem("theme") !== null) {
  console.log("Theme is set:", localStorage.getItem("theme"));
} else {
  console.log("Theme not set yet");
}`,
        output: `Theme not set yet`,
        explanation: 'Comparing against `!== null` handles empty strings (`""`) correctly, whereas a truthy check would mistake `""` for a missing key.',
        run: {
          mode: 'js',
          js: `localStorage.removeItem("theme");\nif (localStorage.getItem("theme") !== null) {\n  console.log("Theme is set:", localStorage.getItem("theme"));\n} else {\n  console.log("Theme not set yet");\n}`,
        },
      },
      { type: 'h3', text: 'Good Use Cases vs Limitations' },
      {
        type: 'list',
        items: [
          '**Great for**: UI preferences (theme, language, sidebar state), small offline caches, and unsaved form drafts.',
          '**Avoid storing**: passwords, payment info, or sensitive session tokens — any script running on the page (or anyone opening DevTools) can read `localStorage` immediately.',
          '**No built-in expiry**: unlike cookies or `sessionStorage` (which clears when the tab closes), `localStorage` stays indefinitely until removed.',
        ],
      },
      {
        type: 'warning',
        label: 'Security Note',
        text: 'Never store secrets, passwords, or sensitive auth tokens in `localStorage`. Use `HttpOnly`, `Secure` cookies for authentication sessions instead.',
      },
    ],
    mistakes: [
      {
        wrong: `const profile = { name: "Aarav" };
localStorage.setItem("profile", profile);
console.log(localStorage.getItem("profile")); // "[object Object]"`,
        right: `const profile = { name: "Aarav" };
localStorage.setItem("profile", JSON.stringify(profile));
console.log(JSON.parse(localStorage.getItem("profile")).name); // "Aarav"`,
        why: '`localStorage` coerces non-strings with `.toString()`, turning objects into `"[object Object]"` and losing all properties.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always wrap `JSON.parse(localStorage.getItem(...))` in `try...catch` in case a stored value is corrupted or manually edited.',
      'Check `localStorage.getItem(key) !== null` rather than truthiness if empty strings are valid values.',
      'Namespace keys (e.g., `"techgrep:theme"`) to avoid collisions with other scripts on the same origin.',
      'Keep stored payloads small and non-sensitive.',
    ],
    practice: [
      {
        title: 'Safe JSON Reader Helper',
        prompt: 'Write `loadPreference(key, fallback)` that reads `key` from `localStorage`, returns `fallback` when missing or invalid JSON, and otherwise returns the parsed value.',
        hint: 'Check `if (raw === null) return fallback;` and wrap `JSON.parse(raw)` inside `try...catch`.',
        solution: `function loadPreference(key, fallback) {
  const raw = localStorage.getItem(key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What gets saved if you run `localStorage.setItem("user", { name: "Aarav" })` without `JSON.stringify`?',
        options: [
          'A real JavaScript object',
          'The literal string `"[object Object]"`',
          'The JSON string `{"name":"Aarav"}`',
          '`null`',
        ],
        correct: 1,
        explanation: '`localStorage` only stores strings, so passing a plain object calls `toString()` and stores `"[object Object]"`.',
      },
      {
        question: 'Which statement about `localStorage` security and expiration is TRUE?',
        options: [
          'Values expire automatically when the browser tab closes',
          'Values are encrypted by default so DevTools cannot read them',
          'Values persist indefinitely and are readable via JavaScript and DevTools',
          'Values can hold up to 500 MB per website',
        ],
        correct: 2,
        explanation: '`localStorage` has no automatic expiry, caps around ~5 MB, and offers zero encryption — avoid storing sensitive data there.',
      },
    ],
    revisionNotes: [
      '`localStorage` persists string key-value pairs per origin across reloads (~5 MB, synchronous).',
      'Core API: `setItem`, `getItem` (`null` if missing), `removeItem`, and `clear`.',
      'Serialize objects/arrays with `JSON.stringify()` and deserialize with `JSON.parse()`.',
      'Never store passwords or sensitive auth tokens in `localStorage`.',
    ],
    sandbox: {
      title: 'Live localStorage Sandbox',
      description: 'Run this snippet to save a username, serialized user object, and theme flag into localStorage.',
      mode: 'js',
      js: `localStorage.setItem('username', 'alex');
console.log("username:", localStorage.getItem('username'));

const user = { name: 'Aarav', age: 25 };
localStorage.setItem('user', JSON.stringify(user));

const storedUser = JSON.parse(localStorage.getItem('user'));
console.log("storedUser.name:", storedUser.name);

if (localStorage.getItem('theme')) {
  console.log('Theme is set:', localStorage.getItem('theme'));
} else {
  localStorage.setItem('theme', 'dark');
  console.log('Theme initialized to dark');
}`,
    },
  },
  {
    slug: 'parsing-json-in-javascript',
    order: 60,
    part: 'javascript',
    title: 'Parsing JSON in JavaScript',
    pages: 'pp. 201–203',
    summary: 'Convert cleanly between JSON text strings and JavaScript objects using JSON.parse(), JSON.stringify(), and safe error handling.',
    relatedDays: [27],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Spot the syntax differences between valid JSON text and JavaScript object literals',
      'Parse JSON strings into objects with `JSON.parse()` and serialize values with `JSON.stringify()`',
      'Pretty-print JSON using the indentation argument of `JSON.stringify()`',
      'Protect `JSON.parse()` calls with `try...catch` to survive malformed input',
    ],
    blocks: [
      { type: 'h3', text: 'What is JSON?' },
      {
        type: 'p',
        text: '**JSON (JavaScript Object Notation)** is a lightweight, language-independent text format used to exchange structured data between browsers, servers, config files, and storage APIs. Even though it looks like a JavaScript object literal, JSON is strictly a **string** with tighter syntax rules.',
      },
      {
        type: 'code',
        label: 'Example JSON payload',
        language: 'json',
        source: `{
  "name": "Aarav",
  "age": 25,
  "skills": ["JavaScript", "Python"]
}`,
        output: `Valid JSON string parsed -> name: Aarav, skills: 2`,
        explanation: 'Every key and string value in JSON **must** use double quotes (`"`). Trailing commas, single quotes, comments, and functions are invalid in JSON.',
        run: {
          mode: 'js',
          js: `const raw = '{"name":"Aarav","age":25,"skills":["JavaScript","Python"]}';\nconst parsed = JSON.parse(raw);\nconsole.log("Valid JSON string parsed -> name:", parsed.name + ", skills:", parsed.skills.length);`,
        },
      },
      { type: 'h3', text: 'Parsing with `JSON.parse()`' },
      {
        type: 'p',
        text: 'Use `JSON.parse(jsonString)` to convert a valid JSON string into real JavaScript objects, arrays, numbers, booleans, or `null`.',
      },
      {
        type: 'code',
        label: 'Converting a JSON string into an object',
        language: 'js',
        source: `const jsonString = '{"name":"Aarav","age":25}';
const user = JSON.parse(jsonString);
console.log(user.name);
console.log(typeof user, typeof user.age);`,
        output: `Aarav\nobject number`,
        explanation: 'Once parsed, `user` behaves like any normal JavaScript object and `user.age` is restored as a real `number`.',
        run: {
          mode: 'js',
          js: `const jsonString = '{"name":"Aarav","age":25}';\nconst user = JSON.parse(jsonString);\nconsole.log(user.name);\nconsole.log(typeof user, typeof user.age);`,
        },
      },
      { type: 'h3', text: 'Stringifying with `JSON.stringify()`' },
      {
        type: 'p',
        text: 'Use `JSON.stringify(value, replacer?, space?)` to serialize a JavaScript object into a JSON string — ready to send in a `fetch()` body or save in `localStorage`. Pass `2` as the third argument for readable indentation.',
      },
      {
        type: 'code',
        label: 'Converting an object into a JSON string',
        language: 'js',
        source: `const user = { name: "Aarav", age: 25 };
const compact = JSON.stringify(user);
console.log(compact);
console.log(JSON.stringify(user, null, 2));`,
        output: `{"name":"Aarav","age":25}\n{\n  "name": "Aarav",\n  "age": 25\n}`,
        explanation: 'Compact output saves bandwidth over the network; passing `(user, null, 2)` formats output nicely for logs and debugging.',
        run: {
          mode: 'js',
          js: `const user = { name: "Aarav", age: 25 };\nconst compact = JSON.stringify(user);\nconsole.log(compact);\nconsole.log(JSON.stringify(user, null, 2));`,
        },
      },
      { type: 'h3', text: 'Common Pair: JSON + `localStorage`' },
      {
        type: 'code',
        label: 'Saving and restoring structured state',
        language: 'js',
        source: `const user = { name: "Aarav", age: 25 };
localStorage.setItem("user", JSON.stringify(user));

const storedUser = JSON.parse(localStorage.getItem("user"));
console.log(storedUser.name, storedUser.age);`,
        output: `Aarav 25`,
        explanation: '`JSON.stringify` and `JSON.parse` act as the bridge between rich JavaScript objects and string-only storage APIs.',
        run: {
          mode: 'js',
          js: `const user = { name: "Aarav", age: 25 };\nlocalStorage.setItem("user", JSON.stringify(user));\n\nconst storedUser = JSON.parse(localStorage.getItem("user"));\nconsole.log(storedUser.name, storedUser.age);`,
        },
      },
      { type: 'h3', text: 'Handling Invalid JSON Safely' },
      {
        type: 'code',
        label: 'Catching SyntaxError on malformed JSON',
        language: 'js',
        source: `const badJSONString = "{ bad json }";
try {
  const data = JSON.parse(badJSONString);
  console.log(data);
} catch (error) {
  console.error("Invalid JSON:", error.message);
}`,
        output: `Invalid JSON: Expected property name or '}' in JSON at position 2 (line 1 column 3)`,
        explanation: '`JSON.parse()` throws a `SyntaxError` immediately if the text violates JSON syntax. Wrapping it in `try...catch` keeps your app running.',
        run: {
          mode: 'js',
          js: `const badJSONString = "{ bad json }";\ntry {\n  const data = JSON.parse(badJSONString);\n  console.log(data);\n} catch (error) {\n  console.error("Invalid JSON:", error.message);\n}`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Single quotes and trailing comma are INVALID JSON!
JSON.parse("{'name': 'Maya',}");`,
        right: `JSON.parse('{"name": "Maya"}');`,
        why: 'JSON is stricter than JavaScript object literals: keys and strings require double quotes, and trailing commas throw a `SyntaxError`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always wrap `JSON.parse()` in `try...catch` when reading external API responses, user uploads, or `localStorage`.',
      'Pass `null, 2` to `JSON.stringify(value, null, 2)` when printing objects for debugging.',
      'Remember that `JSON.stringify()` silently drops `undefined` values, functions, and converts `Date` objects into ISO strings.',
    ],
    practice: [
      {
        title: 'Filter Skills from JSON',
        prompt: 'Parse `\'{"name":"Maya","skills":["HTML","CSS","JS"]}\'` into an object, add `"Node.js"` to `skills`, and log the updated pretty JSON string.',
        hint: 'Use `skills.push("Node.js")` and `JSON.stringify(obj, null, 2)`.',
        solution: `const raw = '{"name":"Maya","skills":["HTML","CSS","JS"]}';
const profile = JSON.parse(raw);
profile.skills.push("Node.js");
console.log(JSON.stringify(profile, null, 2));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which string is valid JSON?',
        options: [
          "`{ name: 'Aarav', age: 25 }`",
          '`{"name": "Aarav", "age": 25,}`',
          '`{"name": "Aarav", "age": 25}`',
          "`{'name': 'Aarav', 'age': 25}`",
        ],
        correct: 2,
        explanation: 'Valid JSON requires double-quoted keys and string values, with no trailing commas.',
      },
      {
        question: 'What happens to a function property when you call `JSON.stringify({ name: "Aarav", hi() {} })`?',
        options: [
          'The function body is serialized as a string',
          'It throws a `SyntaxError`',
          'The function property is silently omitted',
          'It turns into `null`',
        ],
        correct: 2,
        explanation: 'JSON represents pure data only; `JSON.stringify()` omits object properties whose values are functions or `undefined`.',
      },
    ],
    revisionNotes: [
      'JSON is a strict text format: double quotes on all keys/strings and no trailing commas or comments.',
      '`JSON.parse(str)` converts JSON text into JS values (throws `SyntaxError` on bad input).',
      '`JSON.stringify(val, null, 2)` converts JS values into formatted JSON strings.',
      'Always wrap `JSON.parse()` on untrusted or stored text in `try...catch`.',
    ],
    sandbox: {
      title: 'Test JSON.parse & JSON.stringify',
      description: 'Run valid and invalid JSON side by side and inspect the Console output.',
      mode: 'js',
      js: `const jsonString = '{"name":"Aarav","age":25,"skills":["JavaScript","Python"]}';
const user = JSON.parse(jsonString);
console.log("Parsed name:", user.name);
console.log("Stringified:", JSON.stringify(user));

try {
  JSON.parse('{ bad json }');
} catch (error) {
  console.error('Invalid JSON:', error.message);
}`,
    },
  },
  {
    slug: 'error-handling-in-javascript',
    order: 61,
    part: 'javascript',
    title: 'Error Handling in JavaScript',
    pages: 'pp. 204–206',
    summary: 'Handle runtime failures gracefully with try...catch, cleanup logic in finally, custom errors with throw, and Error inspection.',
    relatedDays: [27, 29],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Distinguish syntax errors, runtime errors, and logical errors',
      'Catch runtime exceptions with `try...catch` and run guaranteed cleanup inside `finally`',
      'Raise clear domain errors with `throw new Error(...)`',
      'Inspect `error.name` and `error.message` (and narrow types using `instanceof`)',
    ],
    blocks: [
      { type: 'h3', text: 'Three Kinds of JavaScript Errors' },
      {
        type: 'list',
        items: [
          '**Syntax errors**: invalid grammar (missing bracket, stray comma) that stops the script from parsing before it even runs.',
          '**Runtime errors**: exceptions thrown while executing valid syntax (calling `null.foo()`, reading an undeclared variable, parsing invalid JSON).',
          '**Logical errors**: code executes cleanly with no exception, but produces the wrong answer (for example, using `<` instead of `<=`).',
        ],
      },
      { type: 'h3', text: 'Catching Runtime Errors with `try...catch`' },
      {
        type: 'p',
        text: 'Place risky code inside `try`. If it throws, execution jumps straight to `catch (error)` instead of crashing the rest of the script.',
      },
      {
        type: 'code',
        label: 'Handling a ReferenceError with try...catch',
        language: 'js',
        source: `try {
  let result = 10 / x; // x is not defined
  console.log(result);
} catch (error) {
  console.log("An error occurred:", error.message);
}
console.log("Script continues safely");`,
        output: `An error occurred: x is not defined\nScript continues safely`,
        explanation: 'As soon as `x` fails to resolve, JavaScript skips `console.log(result)`, runs `catch`, and resumes cleanly right after the block.',
        run: {
          mode: 'js',
          js: `try {\n  let result = 10 / x;\n  console.log(result);\n} catch (error) {\n  console.log("An error occurred:", error.message);\n}\nconsole.log("Script continues safely");`,
        },
      },
      { type: 'h3', text: 'Guaranteed Cleanup with `finally`' },
      {
        type: 'p',
        text: 'An optional `finally` block **always runs** — whether `try` succeeded, `catch` handled an error, or a `return` executed inside `try`. Use it to stop loading spinners, close connections, or release locks.',
      },
      {
        type: 'code',
        label: 'try...catch...finally execution order',
        language: 'js',
        source: `let isLoading = true;
try {
  JSON.parse("not json");
} catch (error) {
  console.log("Caught:", error.name);
} finally {
  isLoading = false;
  console.log("Cleanup complete, isLoading:", isLoading);
}`,
        output: `Caught: SyntaxError\nCleanup complete, isLoading: false`,
        explanation: 'Even though `JSON.parse` failed, `finally` still resets `isLoading` back to `false` so the UI never freezes on a spinner.',
        run: {
          mode: 'js',
          js: `let isLoading = true;\ntry {\n  JSON.parse("not json");\n} catch (error) {\n  console.log("Caught:", error.name);\n} finally {\n  isLoading = false;\n  console.log("Cleanup complete, isLoading:", isLoading);\n}`,
        },
      },
      { type: 'h3', text: 'Throwing Custom Errors' },
      {
        type: 'p',
        text: 'Use `throw new Error("...")` when a function receives invalid input and wants its caller to decide how to recover — better than silently returning `Infinity` or `NaN`.',
      },
      {
        type: 'code',
        label: 'Validating input and throwing a custom Error',
        language: 'js',
        source: `function divide(a, b) {
  if (b === 0) {
    throw new Error("Cannot divide by zero");
  }
  return a / b;
}

try {
  console.log(divide(5, 0));
} catch (error) {
  console.error(error.message);
}`,
        output: `Cannot divide by zero`,
        explanation: 'In JavaScript, `5 / 0` normally yields `Infinity`. Explicitly throwing an `Error` surfaces the invalid call immediately with a helpful message.',
        run: {
          mode: 'js',
          js: `function divide(a, b) {\n  if (b === 0) {\n    throw new Error("Cannot divide by zero");\n  }\n  return a / b;\n}\n\ntry {\n  console.log(divide(5, 0));\n} catch (error) {\n  console.error(error.message);\n}`,
        },
      },
      { type: 'h3', text: 'Inspecting Specific Error Types' },
      {
        type: 'code',
        label: 'Reading error.name, error.message, and instanceof',
        language: 'js',
        source: `try {
  JSON.parse("invalid JSON");
} catch (error) {
  console.log(error.name);
  console.log(error.message);
  console.log("Is SyntaxError:", error instanceof SyntaxError);
}`,
        output: `SyntaxError\nUnexpected token 'i', "invalid JSON" is not valid JSON\nIs SyntaxError: true`,
        explanation: 'Checking `error instanceof SyntaxError` (or `TypeError`, `RangeError`) lets you handle recoverable mistakes differently from unexpected bugs.',
        run: {
          mode: 'js',
          js: `try {\n  JSON.parse("invalid JSON");\n} catch (error) {\n  console.log(error.name);\n  console.log(error.message);\n  console.log("Is SyntaxError:", error instanceof SyntaxError);\n}`,
        },
      },
      {
        type: 'tip',
        label: 'Error Handling Habits',
        items: [
          'Wrap boundaries where failures are expected (JSON parsing, network requests, storage reads).',
          'Never leave an empty `catch {}` block that hides bugs silently — log context or return a clear fallback.',
          'Write specific error messages saying *what* failed and *why*.',
          'Avoid using `try...catch` as a replacement for simple `if` checks in hot loops.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `try {
  riskyWork();
} catch (err) {
  // Swallows every error with zero clue what broke!
}`,
        right: `try {
  riskyWork();
} catch (err) {
  console.error("riskyWork failed:", err.message);
  // Show friendly fallback or rethrow if unrecoverable
}`,
        why: 'Empty `catch` blocks make real bugs invisible, turning quick fixes into hours of blind debugging.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Throw `new Error("...")` instances — never raw strings — so stack traces and `error.name` stay intact.',
      'Use `finally` to clean up loading flags, timers, or open resources reliably.',
      'Handle errors at the right level: catch errors where you can actually recover or display a useful message to the user.',
    ],
    practice: [
      {
        title: 'Age Validator Function',
        prompt: 'Write `validateAge(age)` that throws a `RangeError` if `age` is less than `0` or greater than `130`, otherwise returns `true`. Test it inside `try...catch`.',
        hint: 'Use `throw new RangeError("Age must be between 0 and 130")`.',
        solution: `function validateAge(age) {
  if (typeof age !== "number" || age < 0 || age > 130) {
    throw new RangeError("Age must be between 0 and 130");
  }
  return true;
}
try {
  validateAge(-5);
} catch (error) {
  console.log(error.name + ":", error.message);
}`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'When does the `finally` block run in a `try...catch...finally` statement?',
        options: [
          'Only when an error is thrown',
          'Only when NO error is thrown',
          'Always — whether an error occurred or not',
          'Only if `catch` rethrows the error',
        ],
        correct: 2,
        explanation: '`finally` is guaranteed to execute after `try` and any matching `catch`, making it ideal for cleanup.',
      },
      {
        question: 'Which statement throws a proper Error object with a stack trace?',
        options: [
          '`throw "Invalid input"`',
          '`return Error("Invalid input")`',
          '`throw new Error("Invalid input")`',
          '`console.error("Invalid input")`',
        ],
        correct: 2,
        explanation: 'Throwing `new Error(...)` preserves `name`, `message`, and the call stack trace for debugging.',
      },
    ],
    revisionNotes: [
      'Three error types: syntax (parse-time), runtime (execution exceptions), and logical (wrong output).',
      '`try...catch` prevents runtime failures from crashing the rest of your code.',
      '`finally` always runs for cleanup; `throw new Error(...)` signals invalid states explicitly.',
      'Never swallow errors with empty `catch {}` blocks; inspect `error.name` and `error.message`.',
    ],
    sandbox: {
      title: 'Test try...catch, finally & throw',
      description: 'Run with divide(5, 0), then change it to divide(10, 2) and re-run to watch finally execute in both paths.',
      mode: 'js',
      js: `function divide(a, b) {
  if (b === 0) throw new Error('Cannot divide by zero');
  return a / b;
}

try {
  console.log("Result:", divide(5, 0));
} catch (error) {
  console.error(error.name + ':', error.message);
} finally {
  console.log('Cleanup complete');
}`,
    },
  },
  {
    slug: 'timers-and-intervals-js',
    order: 62,
    part: 'javascript',
    title: 'Timers and Intervals in JavaScript',
    pages: 'pp. 207–209',
    summary: 'Schedule delayed one-shot tasks and repeated jobs using setTimeout, clearTimeout, setInterval, and clearInterval.',
    relatedDays: [28],
    difficulty: 'Intermediate',
    readMinutes: 7,
    objectives: [
      'Schedule a delayed callback once with `setTimeout(fn, delayMs)` and cancel it via `clearTimeout(id)`',
      'Run a repeating callback with `setInterval(fn, intervalMs)` and stop it via `clearInterval(id)`',
      'Understand why timer delays are minimum wait times governed by the event loop',
      'Prevent memory leaks and duplicate timers by clearing IDs reliably',
    ],
    blocks: [
      { type: 'h3', text: 'Scheduling Code Over Time' },
      {
        type: 'p',
        text: 'JavaScript executes on a single main thread, yet browsers and Node.js let you schedule work **later** without freezing the UI. Both `setTimeout()` and `setInterval()` return a numeric/handle **timer ID** so you can cancel the scheduled work at any moment.',
      },
      { type: 'h3', text: '1. `setTimeout()` — Run Once After a Delay' },
      {
        type: 'p',
        text: '`setTimeout(callback, delay)` waits *at least* `delay` milliseconds, then invokes `callback` once.',
      },
      {
        type: 'code',
        label: 'Delayed execution and cancellation',
        language: 'js',
        source: `console.log("Scheduled");
setTimeout(() => {
  console.log("Runs after ~300ms");
}, 300);

const cancelledId = setTimeout(() => {
  console.log("Will never run");
}, 400);
clearTimeout(cancelledId);
console.log("Still synchronous right now");`,
        output: `Scheduled\nStill synchronous right now\nRuns after ~300ms`,
        explanation: '`setTimeout` is non-blocking: synchronous lines run first, `clearTimeout(cancelledId)` aborts the second timer, and the first callback fires ~300ms later.',
        run: {
          mode: 'js',
          js: `console.log("Scheduled");\nsetTimeout(() => {\n  console.log("Runs after ~300ms");\n}, 300);\n\nconst cancelledId = setTimeout(() => {\n  console.log("Will never run");\n}, 400);\nclearTimeout(cancelledId);\nconsole.log("Still synchronous right now");`,
        },
      },
      { type: 'h3', text: '2. `setInterval()` — Repeat on an Interval' },
      {
        type: 'p',
        text: '`setInterval(callback, interval)` executes `callback` repeatedly every `interval` milliseconds until you stop it with `clearInterval(intervalId)`.',
      },
      {
        type: 'code',
        label: 'Repeating tick stopped with clearInterval()',
        language: 'js',
        source: `let count = 0;
const intervalId = setInterval(() => {
  count++;
  console.log("Tick", count);
  if (count === 3) {
    clearInterval(intervalId);
    console.log("Interval stopped");
  }
}, 250);`,
        output: `Tick 1\nTick 2\nTick 3\nInterval stopped`,
        explanation: 'Always give every `setInterval()` a clear stop condition — otherwise it keeps firing forever and leaks memory.',
        run: {
          mode: 'js',
          js: `let count = 0;\nconst intervalId = setInterval(() => {\n  count++;\n  console.log("Tick", count);\n  if (count === 3) {\n    clearInterval(intervalId);\n    console.log("Interval stopped");\n  }\n}, 250);`,
        },
      },
      { type: 'h3', text: 'Common Real-World Uses' },
      {
        type: 'list',
        items: [
          'Delayed notifications, toast auto-dismissals, or undo banners',
          'Live clocks, countdown timers, or periodic data polling',
          'Simple animations and game loops (though `requestAnimationFrame` is smoother for rendering)',
          'Debouncing rapid user typing (e.g., waiting 300ms after the last keystroke before searching)',
        ],
      },
      {
        type: 'note',
        label: 'Why Delays Are Not Exact',
        text: 'Passing `1000` milliseconds guarantees the callback runs **no earlier** than 1000ms — never at the exact millisecond. Heavy synchronous work on the call stack delays queued timers further. Also avoid ultra-tight intervals (`<10ms`) that starve the main thread.',
      },
      { type: 'h3', text: 'Quick Reference' },
      {
        type: 'table',
        columns: ['Function', 'Behavior', 'Cancel With'],
        rows: [
          ['`setTimeout(fn, ms)`', 'Runs `fn` once after minimum `ms` delay', '`clearTimeout(id)`'],
          ['`setInterval(fn, ms)`', 'Repeats `fn` every `ms` milliseconds', '`clearInterval(id)`'],
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Invokes greet() IMMEDIATELY and passes undefined to setTimeout!
setTimeout(greet(), 1000);`,
        right: `setTimeout(greet, 1000);
// or with arguments:
setTimeout(() => greet("Aarav"), 1000);`,
        why: 'Writing `greet()` executes the function right away instead of handing the function to `setTimeout` to invoke after 1000ms.',
        language: 'js',
      },
      {
        wrong: `// Clicking Start twice spawns TWO overlapping intervals!
startBtn.addEventListener("click", () => {
  setInterval(tick, 1000);
});`,
        right: `let timerId = null;
startBtn.addEventListener("click", () => {
  if (timerId !== null) clearInterval(timerId);
  timerId = setInterval(tick, 1000);
});`,
        why: 'Saving and clearing the previous timer ID stops duplicate intervals from racing each other.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always store the returned ID and clear timers when a component unmounts, modal closes, or task completes.',
      'Pass function references (`setTimeout(fn, 500)`) or wrap arguments in an arrow function (`() => fn(arg)`).',
      'Use recursive `setTimeout()` when an async task might take longer than the interval so runs never overlap.',
    ],
    practice: [
      {
        title: '3-2-1 Countdown Timer',
        prompt: 'Write a `setInterval` countdown that logs `3`, `2`, `1`, then `"Go!"` and stops itself cleanly.',
        hint: 'Decrement `remaining` each tick; when it hits `0`, log `"Go!"` and call `clearInterval(id)`.',
        solution: `let remaining = 3;
const id = setInterval(() => {
  if (remaining > 0) {
    console.log(remaining);
    remaining--;
  } else {
    console.log("Go!");
    clearInterval(id);
  }
}, 400);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What is logged first when `setTimeout(() => console.log("A"), 0); console.log("B");` executes?',
        options: [
          '`A`, then `B`',
          '`B`, then `A`',
          'Only `A`',
          'They run in random order',
        ],
        correct: 1,
        explanation: 'Even with a `0` ms delay, the callback waits until the current synchronous script finishes (`"B"` logs first).',
      },
      {
        question: 'Which function stops a repeating timer created by `const id = setInterval(fn, 500)`?',
        options: [
          '`stopInterval(id)`',
          '`clearTimeout(fn)`',
          '`clearInterval(id)`',
          '`cancelTimer(id)`',
        ],
        correct: 2,
        explanation: '`clearInterval(id)` cancels the repeating timer identified by the handle returned from `setInterval`.',
      },
    ],
    revisionNotes: [
      '`setTimeout(fn, ms)` schedules one delayed run; cancel with `clearTimeout(id)`.',
      '`setInterval(fn, ms)` repeats every `ms`; stop with `clearInterval(id)`.',
      'Delays are minimum wait times — synchronous work on the call stack pushes callbacks later.',
      'Always clear previous timer IDs before starting a new interval to prevent duplicates and leaks.',
    ],
    sandbox: {
      title: 'Live Timers & Intervals Demo',
      description: 'Run the code to see a cancelled timeout skipped, ticks printed every 700ms, and the interval cleared cleanly after 3.2 seconds.',
      mode: 'js',
      js: `const cancelled = setTimeout(() => console.log("Will not run"), 500);
clearTimeout(cancelled);

let tick = 0;
const id = setInterval(() => {
  tick++;
  console.log("Tick", tick);
}, 700);

setTimeout(() => {
  clearInterval(id);
  console.log("Interval stopped cleanly!");
}, 3200);`,
    },
  },
]

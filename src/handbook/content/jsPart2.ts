import type { HandbookChapter } from '../types'

export const jsPart2: HandbookChapter[] = [
  {
    slug: 'what-is-the-dom',
    order: 49,
    part: 'javascript',
    title: 'What is the DOM?',
    pages: 'pp. 172–173',
    summary: 'See how browsers parse HTML into a structured node tree that JavaScript can read and manipulate dynamically.',
    relatedDays: [23],
    blocks: [
      { type: 'h3', text: 'Introduction' },
      { type: 'p', text: 'The **DOM (Document Object Model)** is a programming interface provided by the browser that represents an HTML or XML document as a structured tree of objects. Each element, attribute, and piece of text in the HTML document becomes a **node** in the DOM tree.' },
      { type: 'p', text: 'This allows JavaScript to interact with the HTML and CSS of a web page — you can use JavaScript to read and modify the page’s structure, content, and style dynamically.' },
      { type: 'h3', text: 'Key Points' },
      {
        type: 'list',
        items: [
          'The DOM is **not** part of JavaScript, but it is provided by the browser’s **Web APIs**.',
          'The browser turns HTML into a tree structure called the DOM.',
          'JavaScript can use this tree to select elements, modify content or style, add or remove elements, and respond to user interactions.',
        ],
      },
      { type: 'h3', text: 'Example HTML' },
      {
        type: 'code',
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
      },
      { type: 'h3', text: 'How the DOM Sees It' },
      { type: 'diagram', id: 'dom-tree', caption: 'DOM tree parsed from the example HTML above (p. 173).' },
      { type: 'h3', text: 'Accessing the DOM in JavaScript' },
      { type: 'p', text: 'The `document` object is the entry point to the DOM in JavaScript.' },
      {
        type: 'code',
        language: 'js',
        source: `console.log(document);       // Logs the entire DOM tree
console.log(document.body);  // Logs the <body> element
console.log(document.title); // Logs the content of <title>`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'The DOM represents the page so that JavaScript can interact with it.',
          'You can access and modify HTML elements using JavaScript through the DOM.',
          'Understanding the DOM is essential for web development and dynamic page interactions.',
        ],
      },
    ],
    sandbox: {
      title: 'Inspect the Live DOM Tree',
      description: 'Open the Console tab to see document, document.body, and document.title.',
      mode: 'web',
      html: `<!DOCTYPE html>
<html>
  <head><title>DOM Example</title></head>
  <body>
    <h1>Hello, DOM!</h1>
    <p>This is a paragraph.</p>
  </body>
</html>`,
      js: `console.log("document:", document);
console.log("document.body:", document.body);
console.log("document.title:", document.title);`,
    },
  },
  {
    slug: 'accessing-the-dom',
    order: 50,
    part: 'javascript',
    title: 'Accessing the DOM',
    pages: 'pp. 174–176',
    summary: 'Explore the global window and document objects and common document properties like body, head, title, and URL.',
    relatedDays: [23],
    blocks: [
      { type: 'h3', text: 'Introduction' },
      { type: 'p', text: 'To manipulate or interact with elements in an HTML document using JavaScript, you must first **access the DOM**. The browser provides two main global objects for this: `window` and `document`.' },
      { type: 'h3', text: 'The `window` Object' },
      { type: 'p', text: 'The `window` object represents the browser window. It is the **global scope** in a browser environment. All global variables and functions become properties of the `window` object.' },
      {
        type: 'code',
        language: 'js',
        source: `console.log(window);            // Logs the global window object
console.log(window.innerWidth); // Gets the width of the browser window`,
      },
      { type: 'p', text: 'You don’t usually need to reference `window` explicitly, because it’s the default context:' },
      { type: 'code', language: 'js', source: `alert("Hello"); // Same as window.alert("Hello")` },
      { type: 'h3', text: 'The `document` Object' },
      { type: 'p', text: 'The `document` object is a property of the `window` and serves as the main entry point to the web page’s DOM.' },
      {
        type: 'code',
        language: 'js',
        source: `console.log(document);     // Logs the entire HTML document as a DOM tree
console.log(document.URL); // Gets the current page URL`,
      },
      { type: 'h3', text: 'Common Properties of `document`' },
      {
        type: 'table',
        columns: ['Property', 'Description'],
        rows: [
          ['`document.body`', 'Refers to the `<body>` element'],
          ['`document.head`', 'Refers to the `<head>` element'],
          ['`document.title`', 'Gets or sets the document’s title'],
          ['`document.URL`', 'Returns the full URL of the page'],
        ],
      },
      { type: 'h3', text: 'Example' },
      {
        type: 'code',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head><title>Accessing the DOM</title></head>
  <body>
    <h1>Hello World</h1>
    <script>
      console.log(document.title); // "Accessing the DOM"
      document.title = "New Title";
    </script>
  </body>
</html>`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'The `window` object is the global context and represents the browser window.',
          'The `document` object gives you access to the DOM structure of the HTML page.',
          'You use `document` to navigate and manipulate HTML elements via JavaScript.',
        ],
      },
    ],
    sandbox: {
      title: 'Inspect window & document Properties',
      description: 'Run and open the Console tab to inspect innerWidth, head, body, URL, and live title changes.',
      mode: 'web',
      html: `<!DOCTYPE html>
<html>
  <head><title>Accessing the DOM</title></head>
  <body><h1>Hello World</h1></body>
</html>`,
      js: `console.log("innerWidth:", window.innerWidth);
console.log("Initial title:", document.title);
document.title = "New Title";
console.log("Updated title:", document.title);
console.log("head:", document.head);
console.log("body:", document.body);
console.log("URL:", document.URL);`,
    },
  },
  {
    slug: 'selecting-elements-in-javascript',
    order: 51,
    part: 'javascript',
    title: 'Selecting Elements in JavaScript',
    pages: 'p. 177',
    summary: 'Select single or multiple DOM elements using getElementById, getElementsByClassName, getElementsByTagName, querySelector, and querySelectorAll.',
    relatedDays: [23],
    blocks: [
      { type: 'p', text: 'When working with the DOM (Document Object Model), selecting elements is often the first step to manipulate them. JavaScript provides multiple methods to select HTML elements based on their ID, class, tag name, or CSS selector.' },
      { type: 'h3', text: '1. `getElementById`' },
      { type: 'p', text: 'Selects a single element by its unique `id`.' },
      { type: 'h3', text: '2. `getElementsByClassName`' },
      { type: 'p', text: 'Returns a live `HTMLCollection` of all elements with the specified class name.' },
      { type: 'h3', text: '3. `getElementsByTagName`' },
      { type: 'p', text: 'Returns a live `HTMLCollection` of all elements with the specified tag name (e.g., `div`, `p`, `h1`, etc.).' },
      { type: 'h3', text: '4. `querySelector`' },
      { type: 'p', text: 'Returns the **first** element that matches a specified CSS selector.' },
      { type: 'h3', text: '5. `querySelectorAll`' },
      { type: 'p', text: 'Returns a static `NodeList` of **all** elements that match a specified CSS selector.' },
      { type: 'p', text: 'These methods allow you to access and manipulate elements dynamically. We’ll explore each of them in detail with examples next.' },
    ],
    sandbox: {
      title: 'Test All 5 DOM Selection Methods',
      description: 'Open the Console tab to see what each selector returns.',
      mode: 'web',
      html: `<h1 id="title">DOM Selectors</h1>
<p class="item">Item One</p>
<p class="item">Item Two</p>
<p class="item">Item Three</p>`,
      js: `console.log("getElementById:", document.getElementById("title").textContent);
console.log("getElementsByClassName count:", document.getElementsByClassName("item").length);
console.log("getElementsByTagName(p) count:", document.getElementsByTagName("p").length);
console.log("querySelector(.item):", document.querySelector(".item").textContent);
console.log("querySelectorAll(.item):");
document.querySelectorAll(".item").forEach((el, i) => console.log(i, el.textContent));`,
    },
  },
  {
    slug: 'changing-text-html-value-style',
    order: 52,
    part: 'javascript',
    title: 'Changing `textContent`, `innerHTML`, `value`, and `style`',
    pages: 'pp. 178–180',
    summary: 'Dynamically update plain text, HTML markup, form values, and inline CSS styles with JavaScript (plus XSS caution).',
    relatedDays: [23, 24],
    blocks: [
      { type: 'p', text: 'In this section, you’ll learn how to dynamically change content and appearance on a webpage using JavaScript.' },
      { type: 'h3', text: '1. `textContent`' },
      { type: 'p', text: 'The `textContent` property sets or returns the text content of a node and its descendants. It ignores any HTML tags.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<p id="demo">Hello <strong>World</strong></p>` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const para = document.getElementById("demo");
console.log(para.textContent); // Hello World
para.textContent = "New text content";`,
      },
      { type: 'h3', text: '2. `innerHTML`' },
      { type: 'p', text: 'The `innerHTML` property sets or returns the HTML content of an element.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<p id="demo">Hello</p>` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const para = document.getElementById("demo");
para.innerHTML = "<strong>Bold Text</strong>";`,
      },
      { type: 'note', label: 'Security Note', text: 'Use `innerHTML` carefully to avoid **XSS vulnerabilities** when inserting user-provided data.' },
      { type: 'h3', text: '3. `value`' },
      { type: 'p', text: 'The `value` property is used to get or set the value of form elements such as `<input>`, `<textarea>`, and `<select>`.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<input type="text" id="username" value="John">` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const input = document.getElementById("username");
console.log(input.value); // John
input.value = "Harry";`,
      },
      { type: 'h3', text: '4. `style`' },
      { type: 'p', text: 'You can change the inline style of an element using the `style` property.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<p id="demo">This is a paragraph.</p>` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const para = document.getElementById("demo");
para.style.color = "red";
para.style.fontSize = "20px";
para.style.backgroundColor = "#f0f0f0";`,
      },
      { type: 'note', text: 'CSS property names with dashes (e.g., `background-color`) become **camelCase** (`backgroundColor`) in JavaScript.' },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Property', 'Purpose'],
        rows: [
          ['`textContent`', 'Changes plain text (ignores HTML)'],
          ['`innerHTML`', 'Changes or inserts HTML content'],
          ['`value`', 'Reads or sets form input values'],
          ['`style`', 'Dynamically changes inline CSS'],
        ],
      },
    ],
    sandbox: {
      title: 'Test textContent, innerHTML, value & style',
      description: 'Click the buttons to watch JavaScript modify every property live.',
      mode: 'web',
      html: `<p id="demo">Hello <strong>World</strong></p>
<input type="text" id="username" value="John">
<div style="margin-top: 12px; display: flex; flex-wrap: wrap; gap: 6px;">
  <button id="b1">textContent</button>
  <button id="b2">innerHTML</button>
  <button id="b3">Change value</button>
  <button id="b4">Apply style</button>
</div>`,
      js: `const para = document.getElementById("demo");
const input = document.getElementById("username");
document.getElementById("b1").onclick = () => { para.textContent = "New text content"; };
document.getElementById("b2").onclick = () => { para.innerHTML = "<strong>Bold Text</strong>"; };
document.getElementById("b3").onclick = () => {
  console.log("Old value:", input.value);
  input.value = "Harry";
};
document.getElementById("b4").onclick = () => {
  para.style.color = "red";
  para.style.fontSize = "20px";
  para.style.backgroundColor = "#f0f0f0";
  para.style.padding = "8px";
};`,
    },
  },
  {
    slug: 'attributes-and-classes-js',
    order: 53,
    part: 'javascript',
    title: 'Working with Attributes and Classes in JavaScript',
    pages: 'pp. 181–183',
    summary: 'Dynamically read, set, and remove HTML attributes and manage CSS classes with classList.',
    relatedDays: [24],
    blocks: [
      { type: 'p', text: 'JavaScript allows you to dynamically control HTML element attributes and CSS classes, enabling powerful, interactive web experiences.' },
      { type: 'h3', text: '1. Setting and Getting Attributes' },
      { type: 'p', text: 'Use `setAttribute()` to add or update an attribute and `getAttribute()` to retrieve its value.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<img id="myImage" src="logo.png">` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const img = document.getElementById("myImage");

// Set a new attribute
img.setAttribute("alt", "Company Logo");

// Get an attribute value
console.log(img.getAttribute("src")); // "logo.png"

// Update an existing attribute
img.setAttribute("src", "new-logo.png");`,
      },
      { type: 'h3', text: '2. Removing Attributes' },
      { type: 'p', text: 'Use `removeAttribute()` to completely remove an attribute from an element.' },
      {
        type: 'code',
        language: 'js',
        source: `const img = document.getElementById("myImage");

// Remove the alt attribute
img.removeAttribute("alt");`,
      },
      { type: 'h3', text: '3. Adding Classes' },
      { type: 'code', label: 'HTML', language: 'html', source: `<div id="box"></div>` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const box = document.getElementById("box");
box.classList.add("active");
box.classList.add("highlight", "shadow"); // Multiple classes`,
      },
      { type: 'h3', text: '4. Removing Classes' },
      { type: 'code', language: 'js', source: `box.classList.remove("highlight");` },
      { type: 'h3', text: '5. Toggling Classes' },
      { type: 'code', language: 'js', source: `box.classList.toggle("hidden");` },
      { type: 'h3', text: '6. Checking for a Class' },
      {
        type: 'code',
        language: 'js',
        source: `if (box.classList.contains("active")) {
  console.log("The box is active");
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Task', 'Method'],
        rows: [
          ['Set attribute', '`element.setAttribute()`'],
          ['Get attribute', '`element.getAttribute()`'],
          ['Remove attribute', '`element.removeAttribute()`'],
          ['Add class', '`element.classList.add()`'],
          ['Remove class', '`element.classList.remove()`'],
          ['Toggle class', '`element.classList.toggle()`'],
          ['Check class existence', '`element.classList.contains()`'],
        ],
      },
    ],
    sandbox: {
      title: 'Interactive Attributes & classList Controls',
      description: 'Click the buttons to add, remove, toggle, and check classes live.',
      mode: 'web',
      html: `<div id="box" class="box">Watch my classes!</div>
<div style="margin-top: 12px; display: flex; gap: 6px; flex-wrap: wrap;">
  <button id="add">Add highlight</button>
  <button id="rem">Remove highlight</button>
  <button id="tog">Toggle active</button>
  <button id="chk">Check active</button>
</div>`,
      css: `.box { padding: 16px; border: 2px solid #d6dbe3; border-radius: 8px; transition: all 0.2s; }
.active { border-color: #235beb; background: #eef4ff; font-weight: 700; }
.highlight { box-shadow: 0 0 0 4px #ffc27c; }`,
      js: `const box = document.getElementById("box");
document.getElementById("add").onclick = () => box.classList.add("highlight");
document.getElementById("rem").onclick = () => box.classList.remove("highlight");
document.getElementById("tog").onclick = () => box.classList.toggle("active");
document.getElementById("chk").onclick = () => console.log("contains active:", box.classList.contains("active"));`,
    },
  },
  {
    slug: 'creating-appending-removing-elements',
    order: 54,
    part: 'javascript',
    title: 'Creating, Appending, and Removing Elements',
    pages: 'pp. 184–186',
    summary: 'Dynamically build, insert, prepend, and remove DOM nodes using createElement, appendChild, append, prepend, removeChild, and remove.',
    relatedDays: [24],
    blocks: [
      { type: 'p', text: 'JavaScript allows you to dynamically create, insert, and remove elements from the DOM, enabling highly interactive web applications.' },
      { type: 'h3', text: '1. Creating Elements' },
      { type: 'p', text: 'Use `document.createElement()` to create a new HTML element in memory (not yet in the DOM).' },
      {
        type: 'code',
        language: 'js',
        source: `const newDiv = document.createElement("div");
newDiv.textContent = "Hello, I was created dynamically!";

// You can also set attributes or classes:
newDiv.setAttribute("id", "dynamicDiv");
newDiv.classList.add("box", "highlight");`,
      },
      { type: 'h3', text: '2. Appending Elements' },
      { type: 'p', text: 'Use methods like `appendChild()` or `append()` to insert an element into the DOM.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<div id="container"></div>` },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const container = document.getElementById("container");
container.appendChild(newDiv); // Adds the newDiv as the last child

// Or using append() which allows multiple nodes or strings:
container.append("Another text node", document.createElement("hr"));`,
      },
      { type: 'h3', text: '3. Prepending Elements' },
      { type: 'p', text: 'Use `prepend()` to insert an element at the beginning of the parent.' },
      {
        type: 'code',
        language: 'js',
        source: `const heading = document.createElement("h2");
heading.textContent = "Welcome!";
container.prepend(heading);`,
      },
      { type: 'h3', text: '4. Removing Elements' },
      { type: 'h4', text: 'a) `removeChild()` (from parent)' },
      { type: 'code', language: 'js', source: `container.removeChild(newDiv);` },
      { type: 'h4', text: 'b) `element.remove()` (directly on the element)' },
      { type: 'code', language: 'js', source: `heading.remove(); // Removes the heading element directly` },
      { type: 'note', text: '`element.remove()` is widely supported but not in very old browsers.' },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Task', 'Method'],
        rows: [
          ['Create element', '`document.createElement()`'],
          ['Set text content', '`element.textContent`'],
          ['Add attribute or class', '`setAttribute()`, `classList.add()`'],
          ['Append to parent', '`appendChild()`, `append()`'],
          ['Prepend to parent', '`prepend()`'],
          ['Remove from parent', '`parent.removeChild(child)`'],
          ['Remove element directly', '`element.remove()`'],
        ],
      },
    ],
    sandbox: {
      title: 'Dynamic DOM Node Builder',
      description: 'Add items to the end or start, or remove the last item live.',
      mode: 'web',
      html: `<div style="display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;">
  <button id="append">append()</button>
  <button id="prepend">prepend()</button>
  <button id="remove">remove last</button>
</div>
<div id="container"></div>`,
      css: `#container > div { padding: 8px 12px; margin: 4px 0; background: #eef4ff; border-radius: 6px; border: 1px solid #d6dbe3; }`,
      js: `const container = document.getElementById("container");
let count = 0;
function makeItem(label) {
  const el = document.createElement("div");
  el.textContent = label + " #" + (++count);
  return el;
}
container.appendChild(makeItem("Initial node"));
document.getElementById("append").onclick = () => container.append(makeItem("Appended"));
document.getElementById("prepend").onclick = () => container.prepend(makeItem("Prepended"));
document.getElementById("remove").onclick = () => container.lastElementChild?.remove();`,
    },
  },
  {
    slug: 'intro-to-events-js',
    order: 55,
    part: 'javascript',
    title: 'Introduction to Events in JavaScript',
    pages: 'pp. 187–189',
    summary: 'Listen for clicks, keystrokes, form submissions, and hover events with addEventListener.',
    relatedDays: [25],
    blocks: [
      { type: 'p', text: 'In web development, **events** are actions or occurrences that happen in the browser, often triggered by the user. JavaScript allows us to listen for these events and respond with custom behavior.' },
      {
        type: 'list',
        items: ['Clicking a button', 'Pressing a key', 'Submitting a form', 'Hovering over an element', 'Scrolling the page'],
      },
      { type: 'h3', text: 'Why Events Matter' },
      { type: 'p', text: 'Events make your web pages interactive. They allow users to engage with your content dynamically, rather than just reading static information.' },
      { type: 'h3', text: 'Types of Common Events' },
      { type: 'h4', text: '1. `click`' },
      {
        type: 'code',
        language: 'js',
        source: `const button = document.querySelector('button');
button.addEventListener('click', () => {
  alert('Button clicked!');
});`,
      },
      { type: 'h4', text: '2. `keyup`' },
      {
        type: 'code',
        language: 'js',
        source: `const input = document.querySelector('input');
input.addEventListener('keyup', (event) => {
  console.log(\`You typed: \${event.key}\`);
});`,
      },
      { type: 'h4', text: '3. `submit`' },
      {
        type: 'code',
        language: 'js',
        source: `const form = document.querySelector('form');
form.addEventListener('submit', (event) => {
  event.preventDefault(); // Prevents the page from reloading
  console.log('Form submitted');
});`,
      },
      { type: 'h4', text: '4. `mouseover` and `mouseout`' },
      {
        type: 'code',
        language: 'js',
        source: `const box = document.querySelector('.box');
box.addEventListener('mouseover', () => {
  box.style.backgroundColor = 'lightblue';
});
box.addEventListener('mouseout', () => {
  box.style.backgroundColor = '';
});`,
      },
      { type: 'h3', text: 'Attaching Event Listeners' },
      { type: 'code', language: 'js', source: `element.addEventListener('eventName', callbackFunction);` },
      {
        type: 'code',
        language: 'js',
        source: `document.querySelector('h1').addEventListener('click', () => {
  console.log('Heading clicked!');
});`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Events allow JavaScript to react to user interactions.',
          'Use `addEventListener` to attach event handlers.',
          'Prevent default behavior using `event.preventDefault()` if needed (e.g., in forms).',
          'Always test your event listeners to ensure the intended behavior works across different browsers.',
        ],
      },
    ],
    sandbox: {
      title: 'Test click, keyup, submit & mouseover',
      description: 'Interact with every control below and check the Console tab!',
      mode: 'web',
      html: `<button id="btn">Click Me</button>
<input id="inp" placeholder="Type a key…">
<form id="frm" style="margin: 10px 0;">
  <button type="submit">Submit Form</button>
</form>
<div class="box" style="padding: 14px; border: 1px solid #d6dbe3; border-radius: 6px;">Hover over this box!</div>`,
      js: `document.getElementById('btn').addEventListener('click', () => alert('Button clicked!'));
document.getElementById('inp').addEventListener('keyup', (e) => console.log(\`You typed: \${e.key}\`));
document.getElementById('frm').addEventListener('submit', (e) => {
  e.preventDefault();
  console.log('Form submitted');
});
const box = document.querySelector('.box');
box.addEventListener('mouseover', () => { box.style.backgroundColor = 'lightblue'; });
box.addEventListener('mouseout', () => { box.style.backgroundColor = ''; });`,
    },
  },
  {
    slug: 'attaching-event-listeners-js',
    order: 56,
    part: 'javascript',
    title: 'Attaching Event Listeners in JavaScript',
    pages: 'pp. 190–191',
    summary: 'Walk through a complete HTML + JS example combining click, keydown, and submit event listeners.',
    relatedDays: [25],
    blocks: [
      { type: 'p', text: 'In JavaScript, you can use the `addEventListener()` method to handle user interactions like clicks, typing, mouse movements, etc.' },
      { type: 'h3', text: 'Syntax' },
      { type: 'code', language: 'js', source: `element.addEventListener(event, callback);` },
      { type: 'h3', text: 'Common Events' },
      {
        type: 'list',
        items: [
          '`click` – when an element is clicked',
          '`mouseover` – when the mouse hovers over an element',
          '`keydown` – when a key is pressed',
          '`submit` – when a form is submitted',
        ],
      },
      { type: 'h3', text: 'Examples' },
      {
        type: 'code',
        label: 'Complete HTML + JS example',
        language: 'html',
        source: `<button id="clickBtn">Click Me</button>
<input id="inputBox" placeholder="Type something" />
<form id="myForm">
  <input type="text" required />
  <button type="submit">Submit</button>
</form>

<script>
  // Click event
  document.getElementById("clickBtn").addEventListener("click", () => {
    alert("Button was clicked!");
  });

  // Keydown event
  document.getElementById("inputBox").addEventListener("keydown", (e) => {
    console.log("Key pressed:", e.key);
  });

  // Submit event
  document.getElementById("myForm").addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Form submitted!");
  });
</script>`,
      },
    ],
    sandbox: {
      title: 'Complete Multi-Event Example',
      description: 'Click, type, and submit — every event reports in the Console tab.',
      mode: 'web',
      html: `<button id="clickBtn">Click Me</button>
<input id="inputBox" placeholder="Type something" />
<form id="myForm" style="margin-top: 10px;">
  <input type="text" placeholder="Required field" required />
  <button type="submit">Submit</button>
</form>`,
      js: `document.getElementById("clickBtn").addEventListener("click", () => alert("Button was clicked!"));
document.getElementById("inputBox").addEventListener("keydown", (e) => console.log("Key pressed:", e.key));
document.getElementById("myForm").addEventListener("submit", (e) => {
  e.preventDefault();
  alert("Form submitted!");
});`,
    },
  },
  {
    slug: 'event-bubbling-and-delegation',
    order: 57,
    part: 'javascript',
    title: 'Event Bubbling and Delegation',
    pages: 'pp. 192–194',
    summary: 'Understand how events bubble up the DOM, stop propagation when needed, and handle dynamic lists efficiently with event delegation.',
    relatedDays: [25],
    blocks: [
      { type: 'p', text: 'Understanding **event bubbling** and **event delegation** is essential for writing clean, efficient event-driven code in JavaScript.' },
      { type: 'h3', text: 'What is Event Bubbling?' },
      { type: 'p', text: 'When an event occurs on a DOM element, it **bubbles up** through its ancestors. This means the event is first captured and handled by the target element, and then propagated upward to its parent, grandparent, and so on.' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<div id="parent">
  <button id="child">Click Me</button>
</div>`,
      },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `document.getElementById('child').addEventListener('click', () => {
  console.log('Child clicked');
});
document.getElementById('parent').addEventListener('click', () => {
  console.log('Parent clicked');
});`,
        output: 'Child clicked\nParent clicked',
      },
      { type: 'h3', text: 'Stopping Event Bubbling' },
      { type: 'p', text: 'To stop the event from bubbling up the DOM tree, use `event.stopPropagation();`.' },
      {
        type: 'code',
        language: 'js',
        source: `button.addEventListener('click', (event) => {
  event.stopPropagation();
  console.log("This won't bubble up");
});`,
      },
      { type: 'h3', text: 'What is Event Delegation?' },
      { type: 'p', text: '**Event delegation** is a technique where a single event listener is added to a **common parent** instead of individual child elements. This works because of event bubbling.' },
      {
        type: 'list',
        items: [
          'Improved performance with many child elements',
          'Simplified code',
          'Useful for dynamic elements added after page load',
        ],
      },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<ul id="menu">
  <li>Home</li>
  <li>About</li>
  <li>Contact</li>
</ul>`,
      },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `document.getElementById('menu').addEventListener('click', (event) => {
  if (event.target.tagName === 'LI') {
    console.log(\`You clicked on \${event.target.textContent}\`);
  }
});`,
        explanation: 'This even works if new `<li>` elements are added later using JavaScript.',
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '**Event bubbling**: Events move up the DOM tree from child to parent.',
          'Use `event.stopPropagation()` to prevent bubbling.',
          '**Event delegation**: Handle events at a parent level for better performance and maintainability.',
        ],
      },
    ],
    sandbox: {
      title: 'Test Bubbling & Event Delegation',
      description: 'Click the child button, add a new menu item, then click any <li> — one parent listener catches them all!',
      mode: 'web',
      html: `<div id="parent" style="padding:12px;border:2px solid #235beb;border-radius:8px;">
  Parent div
  <button id="child">Child Button (bubbles)</button>
</div>
<h4 style="margin:14px 0 6px;">Delegated Menu:</h4>
<ul id="menu">
  <li>Home</li>
  <li>About</li>
  <li>Contact</li>
</ul>
<button id="addItem">Add Dynamic &lt;li&gt;</button>`,
      css: `#menu li { cursor: pointer; padding: 4px 8px; } #menu li:hover { background: #eef4ff; }`,
      js: `document.getElementById('child').addEventListener('click', () => console.log('Child clicked'));
document.getElementById('parent').addEventListener('click', () => console.log('Parent clicked'));

const menu = document.getElementById('menu');
menu.addEventListener('click', (event) => {
  if (event.target.tagName === 'LI') {
    console.log(\`You clicked on \${event.target.textContent}\`);
  }
});

let n = 1;
document.getElementById('addItem').addEventListener('click', () => {
  const li = document.createElement('li');
  li.textContent = 'Dynamic Item ' + (n++);
  menu.appendChild(li);
});`,
    },
  },
  {
    slug: 'preventing-default-behavior',
    order: 58,
    part: 'javascript',
    title: 'Preventing Default Behavior',
    pages: 'pp. 195–197',
    summary: 'Override built-in browser actions for forms, links, and checkboxes with event.preventDefault() — and know when not to.',
    relatedDays: [25],
    blocks: [
      { type: 'p', text: 'Many HTML elements have **default behaviors**:' },
      {
        type: 'list',
        items: [
          'Clicking a link navigates to a new URL',
          'Submitting a form reloads the page',
          'Pressing certain keys triggers built-in browser actions',
        ],
      },
      { type: 'p', text: 'In JavaScript, you can **override** these default behaviors using `event.preventDefault()`.' },
      { type: 'h3', text: 'Syntax' },
      {
        type: 'code',
        language: 'js',
        source: `element.addEventListener('eventType', (event) => {
  event.preventDefault();
});`,
      },
      { type: 'h3', text: '1. Preventing Form Submission' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<form id="myForm">
  <input type="text" />
  <button type="submit">Submit</button>
</form>`,
      },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const form = document.getElementById('myForm');
form.addEventListener('submit', (event) => {
  event.preventDefault();
  console.log('Form submission prevented');
});`,
      },
      { type: 'h3', text: '2. Preventing Link Navigation' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<a href="https://codewithharry.com" id="myLink">Go to CodeWithHarry</a>`,
      },
      {
        type: 'code',
        label: 'JavaScript',
        language: 'js',
        source: `const link = document.getElementById('myLink');
link.addEventListener('click', (event) => {
  event.preventDefault();
  console.log('Navigation prevented');
});`,
      },
      { type: 'h3', text: '3. Preventing Checkbox Default Toggle' },
      {
        type: 'code',
        language: 'js',
        source: `const checkbox = document.querySelector('input[type="checkbox"]');
checkbox.addEventListener('click', (event) => {
  event.preventDefault();
  console.log('Checkbox toggle prevented');
});`,
      },
      { type: 'h3', text: 'When Not to Use `preventDefault()`' },
      { type: 'p', text: 'Avoid using `preventDefault()` unless necessary. Overusing it can confuse users and break expected behavior (like tabbing between fields or pressing Enter to submit).' },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `event.preventDefault()` to cancel default browser actions.',
          'Common in form handling, link overrides, or input control.',
          'Always test to ensure usability and accessibility are not harmed.',
        ],
      },
    ],
    sandbox: {
      title: 'Test event.preventDefault()',
      description: 'Submit the form, click the link, or try checking the box — watch the Console tab!',
      mode: 'web',
      html: `<form id="myForm">
  <input type="text" placeholder="Type name" />
  <button type="submit">Submit</button>
</form>
<p><a href="https://codewithharry.com" id="myLink">Go to CodeWithHarry (prevented)</a></p>
<label><input type="checkbox" id="cb" /> Locked Checkbox</label>`,
      js: `document.getElementById('myForm').addEventListener('submit', (e) => {
  e.preventDefault();
  console.log('Form submission prevented');
});
document.getElementById('myLink').addEventListener('click', (e) => {
  e.preventDefault();
  console.log('Navigation prevented');
});
document.getElementById('cb').addEventListener('click', (e) => {
  e.preventDefault();
  console.log('Checkbox toggle prevented');
});`,
    },
  },
  {
    slug: 'working-with-localstorage',
    order: 59,
    part: 'javascript',
    title: 'Working with `localStorage` in JavaScript',
    pages: 'pp. 198–200',
    summary: 'Persist key-value data in the browser with setItem, getItem, removeItem, clear, and JSON serialization for objects.',
    relatedDays: [27],
    blocks: [
      { type: 'p', text: 'The `localStorage` API allows you to store key-value data **in the browser**, with no expiration date. This data **persists** across page reloads and browser sessions, unless manually cleared.' },
      { type: 'h3', text: 'Key Features' },
      {
        type: 'list',
        items: [
          'Stores data as **strings**',
          'Synchronous API (blocking)',
          'Maximum storage capacity: around 5MB (varies by browser)',
          'Data is domain-specific',
        ],
      },
      { type: 'h3', text: 'Basic Syntax' },
      {
        type: 'code',
        language: 'js',
        source: `// Set item
localStorage.setItem('key', 'value');

// Get item
const value = localStorage.getItem('key');

// Remove item
localStorage.removeItem('key');

// Clear all items
localStorage.clear();`,
      },
      { type: 'h3', text: 'Example: Storing and Retrieving Data' },
      {
        type: 'code',
        language: 'js',
        source: `localStorage.setItem('username', 'haris');
const user = localStorage.getItem('username');
console.log(user); // Output: haris`,
      },
      { type: 'h3', text: 'Storing Objects' },
      { type: 'p', text: 'Since `localStorage` only stores strings, you must convert objects using `JSON.stringify()` and retrieve them using `JSON.parse()`:' },
      {
        type: 'code',
        language: 'js',
        source: `const user = {
  name: 'Harry',
  age: 25
};

// Store the object
localStorage.setItem('user', JSON.stringify(user));

// Retrieve the object
const storedUser = JSON.parse(localStorage.getItem('user'));
console.log(storedUser.name); // Output: Harry`,
      },
      { type: 'h3', text: 'Checking if Key Exists' },
      {
        type: 'code',
        language: 'js',
        source: `if (localStorage.getItem('theme')) {
  console.log('Theme is set');
}`,
      },
      { type: 'h3', text: 'Use Cases' },
      {
        type: 'list',
        items: [
          'Saving user preferences (e.g., theme, language)',
          'Caching small amounts of data',
          'Keeping users logged in (store tokens — *note: avoid sensitive tokens in real apps!*)',
          'Temporarily saving form data',
        ],
      },
      { type: 'h3', text: 'Limitations' },
      {
        type: 'list',
        items: [
          'Synchronous (can block main thread)',
          'Storage limit (~5MB)',
          'No automatic expiration (unlike `sessionStorage` or cookies)',
          '**Not secure for sensitive data** (easily inspectable via DevTools)',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '`localStorage` provides simple, persistent browser storage.',
          'Use `setItem`, `getItem`, `removeItem`, and `clear` methods.',
          'Always stringify objects before storing.',
          'Avoid storing sensitive data.',
        ],
      },
    ],
    sandbox: {
      title: 'Live localStorage Sandbox',
      description: 'Run this snippet and switch to the localStorage tab to inspect the stored keys!',
      mode: 'js',
      js: `localStorage.setItem('username', 'haris');
console.log("username:", localStorage.getItem('username'));

const user = { name: 'Harry', age: 25 };
localStorage.setItem('user', JSON.stringify(user));

const storedUser = JSON.parse(localStorage.getItem('user'));
console.log("storedUser.name:", storedUser.name);

if (localStorage.getItem('theme')) {
  console.log('Theme is set');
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
    summary: 'Convert between JSON strings and JavaScript objects using JSON.parse(), JSON.stringify(), and try...catch error handling.',
    relatedDays: [27],
    blocks: [
      { type: 'p', text: '**JSON (JavaScript Object Notation)** is a lightweight data format used for exchanging data between a server and a client. JavaScript provides built-in methods to **parse** and **stringify** JSON.' },
      { type: 'h3', text: 'What is JSON?' },
      { type: 'p', text: 'JSON is a **string representation** of data structured in key-value pairs.' },
      {
        type: 'code',
        language: 'json',
        source: `{
  "name": "Harry",
  "age": 25,
  "skills": ["JavaScript", "Python"]
}`,
      },
      { type: 'h3', text: 'Parsing JSON with `JSON.parse()`' },
      {
        type: 'code',
        language: 'js',
        source: `const jsonString = '{"name":"Harry","age":25}';
const user = JSON.parse(jsonString);
console.log(user.name); // Output: Harry`,
      },
      {
        type: 'list',
        items: [
          'The string **must be valid JSON**, otherwise `JSON.parse()` will throw an error.',
          'All keys must be enclosed in **double quotes** (`"`).',
        ],
      },
      { type: 'h3', text: 'Stringifying JavaScript Objects with `JSON.stringify()`' },
      {
        type: 'code',
        language: 'js',
        source: `const user = {
  name: 'Harry',
  age: 25
};

const json = JSON.stringify(user);
console.log(json); // Output: {"name":"Harry","age":25}`,
      },
      { type: 'h3', text: 'Common Use Case: `localStorage`' },
      {
        type: 'code',
        language: 'js',
        source: `// Store object
localStorage.setItem('user', JSON.stringify(user));

// Retrieve and parse object
const storedUser = JSON.parse(localStorage.getItem('user'));`,
      },
      { type: 'h3', text: 'Handling Errors' },
      {
        type: 'code',
        language: 'js',
        source: `try {
  const data = JSON.parse(badJSONString);
} catch (error) {
  console.error('Invalid JSON:', error.message);
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `JSON.parse()` to convert a JSON string into a JavaScript object.',
          'Use `JSON.stringify()` to convert a JavaScript object into a JSON string.',
          'These methods are commonly used with `localStorage`, APIs, and data exchange.',
        ],
      },
    ],
    sandbox: {
      title: 'Test JSON.parse & JSON.stringify',
      description: 'Run valid and invalid JSON parsing side by side.',
      mode: 'js',
      js: `const jsonString = '{"name":"Harry","age":25,"skills":["JavaScript","Python"]}';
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
    summary: 'Handle runtime errors gracefully with try...catch, finally cleanup blocks, throw new Error(), and error properties.',
    relatedDays: [27, 29],
    blocks: [
      { type: 'p', text: 'Errors are inevitable in any application. JavaScript provides robust tools to **detect, handle, and respond** to runtime errors, allowing your code to fail gracefully.' },
      { type: 'h3', text: 'Types of Errors' },
      {
        type: 'list',
        items: [
          '**Syntax Errors**: Mistakes in the code structure (e.g., missing brackets)',
          '**Runtime Errors**: Occur during execution (e.g., accessing undefined variables)',
          '**Logical Errors**: Code runs but doesn’t behave as intended',
        ],
      },
      { type: 'h3', text: 'The `try...catch` Statement' },
      {
        type: 'code',
        label: 'Syntax',
        language: 'js',
        source: `try {
  // Code that may throw an error
} catch (error) {
  // Handle the error
}`,
      },
      {
        type: 'code',
        label: 'Example',
        language: 'js',
        source: `try {
  let result = 10 / x; // x is not defined
} catch (error) {
  console.log('An error occurred:', error.message);
}`,
      },
      { type: 'h3', text: 'The `finally` Block' },
      { type: 'p', text: 'The `finally` block is optional and **always runs**, whether an error occurred or not.' },
      {
        type: 'code',
        language: 'js',
        source: `try {
  // Risky code
} catch (error) {
  // Handle error
} finally {
  // Always runs
  console.log('Cleanup complete');
}`,
      },
      { type: 'h3', text: 'Throwing Custom Errors' },
      {
        type: 'code',
        language: 'js',
        source: `function divide(a, b) {
  if (b === 0) {
    throw new Error('Cannot divide by zero');
  }
  return a / b;
}

try {
  divide(5, 0);
} catch (error) {
  console.error(error.message); // Output: Cannot divide by zero
}`,
      },
      { type: 'h3', text: 'Catching Specific Error Types' },
      {
        type: 'code',
        language: 'js',
        source: `try {
  JSON.parse('invalid JSON');
} catch (error) {
  console.log(error.name);    // SyntaxError
  console.log(error.message); // Unexpected token i in JSON
}`,
      },
      { type: 'h3', text: 'Best Practices' },
      {
        type: 'list',
        items: [
          'Always handle expected errors (e.g., API failures, user input)',
          'Avoid swallowing errors silently — log them',
          'Use specific error messages for debugging',
          'Don’t use try-catch for control flow in performance-critical code',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `try...catch` to prevent your app from crashing.',
          'Add `finally` for cleanup logic.',
          'Use `throw` to raise custom errors.',
          'Proper error handling makes applications more stable and user-friendly.',
        ],
      },
    ],
    sandbox: {
      title: 'Test try...catch, finally & throw',
      description: 'Change divide(5, 0) to divide(10, 2) and re-run!',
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
    summary: 'Schedule delayed or repeated execution with setTimeout, clearTimeout, setInterval, and clearInterval.',
    relatedDays: [28],
    blocks: [
      { type: 'p', text: 'JavaScript provides built-in functions to schedule code execution after a delay or at repeated intervals. These are useful for animations, delayed actions, auto-saving, and more.' },
      { type: 'h3', text: '`setTimeout()`: Run Code After a Delay' },
      { type: 'code', label: 'Syntax', language: 'js', source: `setTimeout(callback, delay);` },
      {
        type: 'code',
        label: 'Example & Cancel',
        language: 'js',
        source: `setTimeout(() => {
  console.log('This runs after 2 seconds');
}, 2000);

const timeoutId = setTimeout(() => {
  console.log('Will not run');
}, 3000);
clearTimeout(timeoutId);`,
      },
      { type: 'h3', text: '`setInterval()`: Run Code Repeatedly' },
      { type: 'code', label: 'Syntax', language: 'js', source: `setInterval(callback, interval);` },
      {
        type: 'code',
        label: 'Example & Cancel',
        language: 'js',
        source: `const intervalId = setInterval(() => {
  console.log('Repeating...');
}, 1000);

setTimeout(() => {
  clearInterval(intervalId);
  console.log('Interval stopped');
}, 5000);`,
      },
      { type: 'h3', text: 'Use Cases' },
      {
        type: 'list',
        items: [
          'Delayed popups or notifications',
          'Auto-refreshing data (like a clock or stock ticker)',
          'Game loops and animations',
          'Debouncing or throttling user input',
        ],
      },
      { type: 'h3', text: 'Important Notes' },
      {
        type: 'list',
        items: [
          'Delays are **not guaranteed** to be exact — they depend on the event loop and execution stack.',
          'Avoid overly frequent intervals (`<10ms`) as it may block the main thread.',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Function', 'Purpose', 'Cancel with'],
        rows: [
          ['`setTimeout()`', 'Run code once after delay', '`clearTimeout()`'],
          ['`setInterval()`', 'Run code repeatedly with delay', '`clearInterval()`'],
        ],
      },
    ],
    sandbox: {
      title: 'Live Timers & Intervals Demo',
      description: 'Click Run and watch the repeating logs stop automatically after 3.2 seconds (or click Stop anytime!).',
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

import type { HandbookChapter } from '../types'

export const jsPart1: HandbookChapter[] = [
  {
    slug: 'intro-to-javascript',
    order: 35,
    part: 'javascript',
    title: 'Introduction to JavaScript',
    pages: 'pp. 123–125',
    summary: 'Understand what JavaScript does, where to write it (inline, script tag, external), console.log, case sensitivity, and comments.',
    relatedDays: [17],
    blocks: [
      { type: 'h3', text: 'What is JavaScript?' },
      { type: 'p', text: 'JavaScript is a **programming language** used to make web pages **interactive**. While **HTML** structures the page and **CSS** styles it, **JavaScript adds behavior**.' },
      {
        type: 'list',
        items: [
          'Want to show a popup when a user clicks a button? Use JavaScript.',
          'Want to build a game, form validation, or fetch data from a server? Use JavaScript.',
        ],
      },
      { type: 'p', text: 'JavaScript runs **in the browser**, meaning it executes on the user’s device.' },
      { type: 'h3', text: 'Why JavaScript?' },
      {
        type: 'list',
        items: [
          'Works on **all modern browsers**',
          'Essential for **front-end development**',
          'Used by frameworks like **React, Vue, Angular**',
          'Can also be used on the **backend** (Node.js)',
        ],
      },
      { type: 'h3', text: 'Where Can You Write JavaScript?' },
      { type: 'h4', text: 'Inline (Not recommended)' },
      { type: 'code', language: 'html', source: `<button onclick="alert('Hello!')">Click Me</button>`, run: { mode: 'web', html: `<button onclick="alert('Hello!')">Click Me</button>` } },
      { type: 'h4', text: 'In a `<script>` tag inside HTML' },
      {
        type: 'code',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <body>
    <h1>Hello World</h1>
    <script>
      console.log("JavaScript is working!");
    </script>
  </body>
</html>`,
      },
      { type: 'h4', text: 'External JavaScript File (Recommended)' },
      {
        type: 'code',
        label: 'index.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <body>
    <h1>Hello</h1>
    <script src="script.js"></script>
  </body>
</html>`,
      },
      { type: 'code', label: 'script.js', language: 'js', source: `console.log("Hello from external JS file!");`, run: { mode: 'js', js: `console.log("Hello from external JS file!");` } },
      { type: 'h3', text: 'Your First JavaScript Code' },
      { type: 'code', language: 'js', source: `console.log("Hello JavaScript");`, run: { mode: 'js', js: `console.log("Hello JavaScript");` } },
      { type: 'note', text: '`console.log()` is used to print messages to the **browser console**.' },
      { type: 'h3', text: 'How to Open the Console' },
      { type: 'list', items: ['Right-click on the page > Inspect', 'Go to the **Console** tab', 'You’ll see outputs from `console.log()` here'] },
      { type: 'h3', text: 'JavaScript is Case-Sensitive' },
      {
        type: 'code',
        language: 'js',
        source: `let x = 5;
let X = 10;
console.log(x); // 5
console.log(X); // 10`,
        run: { mode: 'js', js: `let x = 5;\nlet X = 10;\nconsole.log(x);\nconsole.log(X);` },
      },
      { type: 'h3', text: 'Comments in JavaScript' },
      {
        type: 'code',
        language: 'js',
        source: `// This is a single-line comment

/*
  This is a
  multi-line comment
*/`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'JavaScript makes your website interactive.',
          'You can write it inside HTML or in separate `.js` files.',
          'Use `console.log()` to test your code.',
          'Practice by writing simple scripts and watching them work in the browser.',
        ],
      },
    ],
    sandbox: {
      title: 'Run Your First JavaScript Code',
      description: 'Edit the console.log messages or change x and X, then click Run.',
      mode: 'js',
      js: `console.log("Hello JavaScript");

// JavaScript is case-sensitive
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
    summary: 'Compare let, const, and var, explore primitive vs reference data types, copy-by-value vs copy-by-reference, and the typeof operator.',
    relatedDays: [17, 18],
    blocks: [
      { type: 'h3', text: 'What is a Variable?' },
      { type: 'p', text: 'A **variable** is a named container for storing data. In JavaScript, we can declare variables using:' },
      { type: 'code', language: 'js', source: `let name = "Harry";\nconst age = 25;\nvar city = "Delhi";` },
      { type: 'h3', text: '`let` vs `const` vs `var`' },
      {
        type: 'table',
        columns: ['Keyword', 'Reassignable?', 'Block Scoped?', 'Hoisted?'],
        rows: [
          ['`let`', 'Yes', 'Yes', 'Yes'],
          ['`const`', 'No', 'Yes', 'Yes'],
          ['`var`', 'Yes', 'No', 'Yes (but undefined)'],
        ],
      },
      { type: 'h4', text: 'Use `let` when you plan to change the value later:' },
      { type: 'code', language: 'js', source: `let score = 0;\nscore = 10;` },
      { type: 'h4', text: 'Use `const` when the value should not change:' },
      { type: 'code', language: 'js', source: `const pi = 3.14159;\n// pi = 3.14; Error` },
      { type: 'h4', text: 'Avoid `var`' },
      { type: 'list', items: ['It behaves inconsistently due to hoisting and lack of block scoping.'] },
      { type: 'h3', text: 'JavaScript Data Types' },
      { type: 'h4', text: '1. Primitive (Value) Data Types' },
      { type: 'p', text: 'These are **immutable** and stored directly in memory.' },
      {
        type: 'table',
        columns: ['Data Type', 'Example'],
        rows: [
          ['`string`', '`"Hello World"`'],
          ['`number`', '`42`, `3.14`, `-100`'],
          ['`boolean`', '`true`, `false`'],
          ['`null`', '`null`'],
          ['`undefined`', '`undefined`'],
          ['`bigint`', '`12345678901234567890n`'],
          ['`symbol`', '`Symbol("id")`'],
        ],
      },
      {
        type: 'code',
        language: 'js',
        source: `let name = "Harry";  // string
let age = 25;        // number
let isCool = true;   // boolean
let noValue = null;  // null
let notDefined;      // undefined`,
      },
      { type: 'note', text: '`typeof null` is `"object"` due to a long-standing bug in JS.' },
      { type: 'h4', text: '2. Non-Primitive (Reference) Data Types' },
      { type: 'p', text: 'These hold **references** to memory, not actual values.' },
      {
        type: 'table',
        columns: ['Type', 'Example'],
        rows: [
          ['Object', '`{ name: "Harry" }`'],
          ['Array', '`[1, 2, 3]`'],
          ['Function', '`function() {}`'],
          ['Date, RegExp, etc.', 'Built-in Objects'],
        ],
      },
      {
        type: 'code',
        language: 'js',
        source: `let person = { name: "Harry", age: 25 };        // Object
let colors = ["red", "blue", "green"];          // Array
let greet = function() { console.log("Hi") };   // Function`,
      },
      { type: 'h3', text: 'Differences Between Primitive and Reference Types' },
      {
        type: 'table',
        columns: ['Feature', 'Primitive', 'Reference'],
        rows: [
          ['Stored as', 'Value', 'Memory address (reference)'],
          ['Mutable?', 'Immutable', 'Mutable'],
          ['Copied as', 'Value', 'Reference'],
        ],
      },
      {
        type: 'code',
        language: 'js',
        source: `let a = 10;
let b = a; // Copy by value
b = 20;
console.log(a); // 10 (unchanged)

let obj1 = { x: 1 };
let obj2 = obj1; // Copy by reference
obj2.x = 2;
console.log(obj1.x); // 2 (both point to same object)`,
        run: {
          mode: 'js',
          js: `let a = 10;\nlet b = a;\nb = 20;\nconsole.log("a:", a, "b:", b);\n\nlet obj1 = { x: 1 };\nlet obj2 = obj1;\nobj2.x = 2;\nconsole.log("obj1.x:", obj1.x, "obj2.x:", obj2.x);`,
        },
      },
      { type: 'h3', text: '`typeof` Operator' },
      {
        type: 'code',
        language: 'js',
        source: `console.log(typeof "Hello");       // string
console.log(typeof 100);           // number
console.log(typeof true);          // boolean
console.log(typeof undefined);     // undefined
console.log(typeof null);          // object (quirk!)
console.log(typeof {});            // object
console.log(typeof []);            // object (array is also object)
console.log(typeof function(){});  // function`,
        run: {
          mode: 'js',
          js: `console.log(typeof "Hello");\nconsole.log(typeof 100);\nconsole.log(typeof true);\nconsole.log(typeof undefined);\nconsole.log(typeof null);\nconsole.log(typeof {});\nconsole.log(typeof []);\nconsole.log(typeof function(){});`,
        },
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `let` for changeable values, `const` for constants.',
          'Understand the difference between **primitive** (copied by value) and **reference** types (copied by reference).',
          '`typeof` is useful but not perfect (e.g., `typeof null === "object"`).',
        ],
      },
    ],
    sandbox: {
      title: 'Test Value vs Reference & typeof',
      description: 'Run to see primitive copying, reference mutation, and every typeof result.',
      mode: 'js',
      js: `let a = 10;
let b = a;
b = 20;
console.log("Primitive a:", a, "b:", b);

let obj1 = { x: 1 };
let obj2 = obj1;
obj2.x = 2;
console.log("Reference obj1.x:", obj1.x);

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
    summary: 'Follow the 5 variable naming rules, camelCase conventions, good vs bad examples, and boolean naming prefixes (is/has/can).',
    relatedDays: [17],
    blocks: [
      { type: 'h3', text: 'Rules for Naming Variables' },
      { type: 'h4', text: '1. Variable names must begin with a letter, underscore `_`, or dollar sign `$`.' },
      {
        type: 'code',
        language: 'js',
        source: `let name;\nlet _count;\nlet $price;\n\n// Invalid:\n// let 1user; // cannot start with a number`,
      },
      { type: 'h4', text: '2. Use camelCase for variable names.' },
      { type: 'p', text: 'In JavaScript, the convention is to use **camelCase**, where the first word is lowercase and each new word starts with an uppercase letter:' },
      { type: 'code', language: 'js', source: `let userName;\nlet totalAmount;\nlet isLoggedIn;` },
      { type: 'h4', text: '3. Be descriptive and meaningful.' },
      { type: 'code', language: 'js', source: `let age = 25;      // Good\nlet userAge = 25;  // Better\nlet a = 25;        // Poor` },
      { type: 'h4', text: '4. Avoid using reserved keywords.' },
      { type: 'code', language: 'js', source: `// let let;      // Invalid\n// let function; // Invalid` },
      { type: 'h4', text: '5. No spaces or special characters.' },
      { type: 'code', language: 'js', source: `// let user name; // Invalid\n// let user-name; // Invalid\nlet user_name;    // Valid, but camelCase is preferred` },
      { type: 'h3', text: 'Good Examples' },
      { type: 'code', language: 'js', source: `let firstName = "John";\nlet totalPrice = 100;\nlet isAvailable = true;` },
      { type: 'h3', text: 'Bad Examples' },
      { type: 'code', language: 'js', source: `let x = "John";        // Not descriptive\nlet user_123_abc = 25; // Unclear naming\n// let 1user = "Alice"; // Invalid syntax` },
      { type: 'h3', text: 'Boolean Variable Naming' },
      { type: 'p', text: 'When naming variables that store `true` or `false`, use prefixes like `is`, `has`, or `can` to make their intent clear:' },
      { type: 'code', language: 'js', source: `let isLoggedIn = true;\nlet hasAccess = false;\nlet canEdit = true;` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: ['Use camelCase.', 'Choose meaningful names.', 'Start names with a letter, `_`, or `$`.', 'Avoid JavaScript keywords.', 'Avoid spaces and special characters.'],
      },
    ],
    sandbox: {
      title: 'Test Valid Variable Names',
      description: 'Try uncommenting an invalid name like `let 1user = "Alice"` to see the SyntaxError!',
      mode: 'js',
      js: `let firstName = "John";
let totalPrice = 100;
let _count = 3;
let $price = 49.99;
let isLoggedIn = true;
let hasAccess = false;
let canEdit = true;

console.log({ firstName, totalPrice, _count, $price, isLoggedIn, hasAccess, canEdit });`,
    },
  },
  {
    slug: 'operators-in-javascript',
    order: 38,
    part: 'javascript',
    title: 'Operators in JavaScript',
    pages: 'pp. 133–135',
    summary: 'Master arithmetic, assignment, comparison (== vs ===), logical (&&, ||, !), and ternary operators.',
    relatedDays: [18],
    blocks: [
      { type: 'p', text: 'Operators are symbols used to **perform operations** on values and variables. For example, you use `+` to add two numbers, `=` to assign values, and `==` to compare values.' },
      { type: 'h3', text: '1. Arithmetic Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Description', 'Example', 'Result'],
        rows: [
          ['`+`', 'Addition', '`5 + 2`', '`7`'],
          ['`-`', 'Subtraction', '`5 - 2`', '`3`'],
          ['`*`', 'Multiplication', '`5 * 2`', '`10`'],
          ['`/`', 'Division', '`10 / 2`', '`5`'],
          ['`%`', 'Modulus (Remainder)', '`5 % 2`', '`1`'],
          ['`**`', 'Exponentiation', '`2 ** 3`', '`8`'],
          ['`++`', 'Increment', '`let x = 1; x++`', '`2`'],
          ['`--`', 'Decrement', '`let x = 2; x--`', '`1`'],
        ],
      },
      { type: 'h3', text: '2. Assignment Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Example', 'Same As'],
        rows: [
          ['`=`', '`x = 5`', 'Assign 5 to x'],
          ['`+=`', '`x += 2`', '`x = x + 2`'],
          ['`-=`', '`x -= 3`', '`x = x - 3`'],
          ['`*=`', '`x *= 4`', '`x = x * 4`'],
          ['`/=`', '`x /= 2`', '`x = x / 2`'],
          ['`%=`', '`x %= 2`', '`x = x % 2`'],
        ],
      },
      { type: 'h3', text: '3. Comparison Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Description', 'Example', 'Result'],
        rows: [
          ['`==`', 'Equal (loose)', "`5 == '5'`", '`true`'],
          ['`===`', 'Strict equal (type + value)', "`5 === '5'`", '`false`'],
          ['`!=`', 'Not equal', "`5 != '5'`", '`false`'],
          ['`!==`', 'Strict not equal', "`5 !== '5'`", '`true`'],
          ['`>`', 'Greater than', '`5 > 3`', '`true`'],
          ['`<`', 'Less than', '`5 < 3`', '`false`'],
          ['`>=`', 'Greater than or equal', '`5 >= 5`', '`true`'],
          ['`<=`', 'Less than or equal', '`3 <= 5`', '`true`'],
        ],
      },
      { type: 'h3', text: '4. Logical Operators' },
      {
        type: 'table',
        columns: ['Operator', 'Description', 'Example', 'Result'],
        rows: [
          ['`&&`', 'Logical AND', '`true && false`', '`false`'],
          ['`||`', 'Logical OR', '`true || false`', '`true`'],
          ['`!`', 'Logical NOT', '`!true`', '`false`'],
        ],
      },
      {
        type: 'code',
        language: 'js',
        source: `let age = 20;
if (age > 18 && age < 60) {
  console.log("You are eligible");
}`,
      },
      { type: 'h3', text: '5. Ternary Operator' },
      { type: 'p', text: 'A shorthand way to write simple `if...else`.' },
      {
        type: 'code',
        language: 'js',
        source: `let age = 17;
let result = age >= 18 ? "Adult" : "Minor";
console.log(result); // "Minor"`,
        run: { mode: 'js', js: `let age = 17;\nlet result = age >= 18 ? "Adult" : "Minor";\nconsole.log(result);` },
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use arithmetic operators to perform math.',
          'Use assignment operators to update variables.',
          'Use comparison and logical operators for decision making.',
          'Ternary operator is a cleaner way to write simple conditions.',
        ],
      },
    ],
    sandbox: {
      title: 'Test All JS Operators',
      description: 'Compare loose == vs strict === and experiment with arithmetic and ternary expressions.',
      mode: 'js',
      js: `console.log("5 + 2 =", 5 + 2, "| 5 % 2 =", 5 % 2, "| 2 ** 3 =", 2 ** 3);
console.log("5 == '5':", 5 == '5');
console.log("5 === '5':", 5 === '5');
console.log("true && false:", true && false);
console.log("true || false:", true || false);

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
    summary: 'Make decisions in code using if, else, else-if ladders, nested if statements, and the ternary operator.',
    relatedDays: [18, 19],
    blocks: [
      { type: 'h3', text: 'What is an If-Else Statement?' },
      { type: 'p', text: 'An `if` statement is used to run a block of code only if a specified condition is true. You can use `else` or `else if` to run different blocks of code based on different conditions.' },
      { type: 'h3', text: 'Basic Syntax' },
      {
        type: 'code',
        language: 'js',
        source: `if (condition) {
  // code to run if condition is true
} else {
  // code to run if condition is false
}`,
      },
      { type: 'h3', text: 'Example' },
      {
        type: 'code',
        language: 'js',
        source: `let age = 18;

if (age >= 18) {
  console.log("You are an adult.");
} else {
  console.log("You are a minor.");
}`,
      },
      { type: 'h3', text: 'if-else-if Ladder' },
      {
        type: 'code',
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
      },
      { type: 'h3', text: 'Nested `if` Statements' },
      {
        type: 'code',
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
      },
      { type: 'h3', text: 'Using the Ternary Operator (Short Form)' },
      {
        type: 'code',
        language: 'js',
        source: `let isLoggedIn = true;
let message = isLoggedIn ? "Welcome back!" : "Please log in.";
console.log(message);`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `if` to test a condition.',
          'Use `else` for an alternative block if the condition is false.',
          'Use `else if` to test multiple conditions.',
          'The ternary operator is a compact way to write simple `if-else` logic.',
        ],
      },
    ],
    sandbox: {
      title: 'Test Grade Ladder & Nested If',
      description: 'Change score or hasID and re-run to test every branch.',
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
    summary: 'Store key-value pairs, access via dot or bracket notation, mutate/delete properties, check keys, nest objects, and write methods with this.',
    relatedDays: [22],
    blocks: [
      { type: 'p', text: 'Objects in JavaScript are used to store collections of **key-value pairs**. They are one of the most important and widely used data types in the language.' },
      { type: 'h3', text: 'Creating an Object' },
      { type: 'code', language: 'js', source: `let person = {\n  name: "Alice",\n  age: 30,\n  isEmployed: true\n};` },
      { type: 'h3', text: 'Accessing Object Properties' },
      { type: 'code', language: 'js', source: `console.log(person.name);   // "Alice"\nconsole.log(person["age"]); // 30` },
      { type: 'p', text: 'Use bracket notation when the property name is stored in a variable or contains special characters:' },
      { type: 'code', language: 'js', source: `let key = "isEmployed";\nconsole.log(person[key]); // true` },
      { type: 'h3', text: 'Modifying, Adding & Deleting Properties' },
      {
        type: 'code',
        language: 'js',
        source: `// Modifying
person.age = 31;
person["name"] = "Bob";

// Adding
person.city = "Delhi";
person["hobby"] = "Reading";

// Deleting
delete person.hobby;`,
      },
      { type: 'h3', text: 'Checking if a Property Exists' },
      {
        type: 'code',
        language: 'js',
        source: `console.log("age" in person);              // true
console.log(person.hasOwnProperty("city")); // true`,
      },
      { type: 'h3', text: 'Looping Through Object Properties' },
      {
        type: 'code',
        language: 'js',
        source: `for (let key in person) {
  console.log(key + ": " + person[key]);
}`,
      },
      { type: 'h3', text: 'Nested Objects' },
      {
        type: 'code',
        language: 'js',
        source: `let student = {
  name: "John",
  address: {
    city: "Mumbai",
    pin: 400001
  }
};

console.log(student.address.city); // "Mumbai"`,
      },
      { type: 'h3', text: 'Objects and Functions (Methods)' },
      {
        type: 'code',
        language: 'js',
        source: `let user = {
  name: "Sara",
  greet: function () {
    console.log("Hello, " + this.name);
  }
};

user.greet(); // "Hello, Sara"`,
      },
      { type: 'p', text: 'Shorthand syntax for methods:' },
      {
        type: 'code',
        language: 'js',
        source: `let user = {
  name: "Sara",
  greet() {
    console.log("Hello, " + this.name);
  }
};`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: ['Objects store key-value pairs.', 'Access and modify properties with dot or bracket notation.', 'Use `for...in` to loop through properties.'],
      },
    ],
    sandbox: {
      title: 'Objects, Nesting & Methods',
      description: 'Run to see property access, modification, for...in iteration, nested objects, and shorthand methods.',
      mode: 'js',
      js: `let person = { name: "Alice", age: 30, isEmployed: true };
let key = "isEmployed";
console.log(person.name, person["age"], person[key]);

person.age = 31;
person.city = "Delhi";
console.log("age in person:", "age" in person);

for (let k in person) {
  console.log(k + ": " + person[k]);
}

let user = {
  name: "Sara",
  greet() {
    console.log("Hello, " + this.name);
  }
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
    summary: 'Repeat tasks cleanly using for, while, do...while, for...of, and for...in loops.',
    relatedDays: [19],
    blocks: [
      { type: 'p', text: 'Loops allow you to execute a block of code multiple times, which is useful for tasks like iterating over arrays or repeating operations until a condition changes.' },
      { type: 'h3', text: '1. `for` Loop' },
      {
        type: 'code',
        language: 'js',
        source: `for (let i = 0; i < 5; i++) {
  console.log(i); // prints 0, 1, 2, 3, 4
}`,
      },
      {
        type: 'list',
        items: [
          '**initialization**: executed once before the loop starts (e.g., `let i = 0`)',
          '**condition**: checked before each iteration; if `true`, the loop continues',
          '**finalExpression**: executed at the end of each iteration (e.g., `i++`)',
        ],
      },
      { type: 'h3', text: '2. `while` Loop' },
      {
        type: 'code',
        language: 'js',
        source: `let count = 0;
while (count < 3) {
  console.log(count); // prints 0, 1, 2
  count++;
}`,
      },
      { type: 'h3', text: '3. `do...while` Loop' },
      {
        type: 'code',
        language: 'js',
        source: `let num = 0;
do {
  console.log(num); // prints 0
  num++;
} while (num < 1);`,
        explanation: 'The loop body executes **at least once**, then the condition is checked.',
      },
      { type: 'h3', text: '4. `for...of` Loop' },
      { type: 'p', text: 'Purpose: Iterate over iterable objects (arrays, strings, etc.).' },
      {
        type: 'code',
        language: 'js',
        source: `let colors = ["red", "green", "blue"];
for (let color of colors) {
  console.log(color);
}`,
      },
      { type: 'h3', text: '5. `for...in` Loop' },
      { type: 'p', text: 'Purpose: Iterate over the keys of an object.' },
      {
        type: 'code',
        language: 'js',
        source: `let person = { name: "Alice", age: 30 };
for (let prop in person) {
  console.log(prop + ": " + person[prop]);
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '`for`: general-purpose loop with counter.',
          '`while`: loop based on a condition.',
          '`do...while`: condition checked after first execution.',
          '`for...of`: iterate over iterable values.',
          '`for...in`: iterate over object keys.',
        ],
      },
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
let person = { name: "Alice", age: 30 };
for (let prop in person) console.log(prop + ": " + person[prop]);`,
    },
  },
  {
    slug: 'control-flow-in-javascript',
    order: 42,
    part: 'javascript',
    title: 'Control Flow in JavaScript',
    pages: 'pp. 147–149',
    summary: 'Combine if/else if/else, switch statements (with break and default), loops, and break/continue to steer execution.',
    relatedDays: [19],
    blocks: [
      { type: 'p', text: 'Control flow means **how your code runs step-by-step**, and how you can make decisions or repeat actions. JavaScript runs code from top to bottom, but you can control the flow using:' },
      {
        type: 'list',
        items: ['Conditional statements (`if`, `else`, `switch`)', 'Loops (`for`, `while`, `do...while`)'],
      },
      { type: 'h3', text: '1. `if`, `else if`, and `else`' },
      {
        type: 'code',
        language: 'js',
        source: `let age = 18;
if (age >= 18) {
  console.log("You are an adult");
} else if (age >= 13) {
  console.log("You are a teenager");
} else {
  console.log("You are a child");
}`,
      },
      { type: 'h3', text: '2. `switch` Statement' },
      { type: 'p', text: 'Use this when you have **multiple fixed cases** to check.' },
      {
        type: 'code',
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
      },
      {
        type: 'list',
        items: ['Use `break` to stop after each case.', '`default` runs if no cases match.'],
      },
      { type: 'h3', text: '3. Loops Recap' },
      {
        type: 'code',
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
      },
      { type: 'h3', text: '4. `break` and `continue`' },
      {
        type: 'code',
        language: 'js',
        source: `for (let i = 1; i <= 5; i++) {
  if (i === 3) continue; // skip 3
  console.log(i);        // 1, 2, 4, 5
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `if`, `else if`, and `else` to control logic.',
          'Use `switch` for multiple case checking.',
          'Use loops to repeat actions.',
          'Use `break` to stop loops, and `continue` to skip one turn.',
        ],
      },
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
    summary: 'Exit loops early with break and skip single iterations cleanly with continue.',
    relatedDays: [19],
    blocks: [
      { type: 'h3', text: '`break` Statement' },
      { type: 'p', text: 'The `break` statement is used to **exit a loop prematurely**, before the loop condition evaluates to `false`.' },
      {
        type: 'code',
        language: 'js',
        source: `for (let i = 0; i < 10; i++) {
  if (i === 5) {
    break; // exits the loop when i equals 5
  }
  console.log(i);
}`,
        output: '0\n1\n2\n3\n4',
        run: {
          mode: 'js',
          js: `for (let i = 0; i < 10; i++) {\n  if (i === 5) break;\n  console.log(i);\n}`,
        },
      },
      { type: 'h3', text: '`continue` Statement' },
      { type: 'p', text: 'The `continue` statement **skips the current iteration** of a loop and proceeds to the next one.' },
      {
        type: 'code',
        language: 'js',
        source: `for (let i = 0; i < 10; i++) {
  if (i % 2 === 0) {
    continue; // skips even numbers
  }
  console.log(i);
}`,
        output: '1\n3\n5\n7\n9',
        run: {
          mode: 'js',
          js: `for (let i = 0; i < 10; i++) {\n  if (i % 2 === 0) continue;\n  console.log(i);\n}`,
        },
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Statement', 'Purpose', 'Effect'],
        rows: [
          ['`break`', 'Exit the loop entirely', 'Stops loop execution'],
          ['`continue`', 'Skip current iteration', 'Moves to the next iteration immediately'],
        ],
      },
    ],
    sandbox: {
      title: 'Compare break vs continue',
      description: 'Run both loops side by side and try changing the stop/skip condition.',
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
    summary: 'Write reusable code with declarations, parameters, return values, function expressions, arrow functions, and local scope.',
    relatedDays: [20],
    blocks: [
      { type: 'p', text: 'A **function** is a block of code that performs a specific task. Instead of repeating the same code again and again, you can write it once in a function and call it whenever needed.' },
      { type: 'h3', text: '1. Function Declaration' },
      { type: 'code', language: 'js', source: `function greet() {\n  console.log("Hello, JavaScript!");\n}\n\ngreet(); // Call the function` },
      { type: 'h3', text: '2. Function with Parameters' },
      { type: 'code', language: 'js', source: `function greetUser(name) {\n  console.log("Hello, " + name);\n}\n\ngreetUser("Ali"); // Output: Hello, Ali` },
      { type: 'h3', text: '3. Function with Return Value' },
      { type: 'code', language: 'js', source: `function add(a, b) {\n  return a + b;\n}\n\nlet result = add(5, 3); // 8\nconsole.log(result);` },
      { type: 'h3', text: '4. Function Expressions' },
      { type: 'code', language: 'js', source: `const sayHi = function() {\n  console.log("Hi there!");\n};\n\nsayHi();` },
      { type: 'h3', text: '5. Arrow Functions (ES6+)' },
      { type: 'code', language: 'js', source: `const square = (num) => {\n  return num * num;\n};\n\nconsole.log(square(4)); // 16` },
      { type: 'p', text: 'One-liner version (if only returning a value):' },
      { type: 'code', language: 'js', source: `const multiply = (a, b) => a * b;\nconsole.log(multiply(2, 3)); // 6` },
      { type: 'h3', text: '6. Scope (Simple Explanation)' },
      { type: 'p', text: 'Variables declared inside a function are **local** and can’t be accessed outside.' },
      {
        type: 'code',
        language: 'js',
        source: `function showAge() {
  let age = 25;
  console.log(age);
}

showAge();
// console.log(age); // Error: age is not defined`,
      },
      { type: 'h3', text: '7. Why Use Functions?' },
      {
        type: 'list',
        items: [
          'Organize code into reusable pieces',
          'Avoid repetition',
          'Make your code cleaner and easier to understand',
          'Useful in handling events and user interactions',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `function` to define reusable code blocks.',
          'Pass data using parameters and return results with `return`.',
          'Store functions in variables or use arrow functions for brevity.',
          'Functions help you write cleaner and modular code.',
        ],
      },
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

greetUser("Ali");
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
    summary: 'Store ordered lists and manipulate them using indexing, push/pop/shift/unshift, looping, map(), filter(), includes(), indexOf(), slice(), and join().',
    relatedDays: [21],
    sourceNote: 'PDF pages 160–162 repeat the Common Array Methods through Summary section from pages 157–159; consolidated here once cleanly.',
    blocks: [
      { type: 'p', text: 'An **array** is a collection of items stored in a single variable. It lets you store multiple values — like a list of names, numbers, or even other arrays.' },
      { type: 'h3', text: '1. Creating Arrays' },
      { type: 'code', language: 'js', source: `let fruits = ["apple", "banana", "mango"];\nlet numbers = [10, 20, 30, 40];\nlet mixed = [1, "hello", true];` },
      { type: 'h3', text: '2. Accessing and Modifying Elements' },
      { type: 'p', text: 'Arrays use **zero-based indexing**.' },
      {
        type: 'code',
        language: 'js',
        source: `let fruits = ["apple", "banana", "mango"];
console.log(fruits[0]); // "apple"
fruits[1] = "orange";   // change "banana" to "orange"
console.log(fruits);    // ["apple", "orange", "mango"]`,
      },
      { type: 'h3', text: '3. Array Length' },
      { type: 'code', language: 'js', source: `let colors = ["red", "green", "blue"];\nconsole.log(colors.length); // 3` },
      { type: 'h3', text: '4. Common Array Methods' },
      {
        type: 'code',
        language: 'js',
        source: `colors.push("yellow"); // Add item at the end
colors.pop();          // Remove last item
colors.shift();        // Remove first item
colors.unshift("pink"); // Add item at the beginning`,
      },
      { type: 'h3', text: '5. Looping Through Arrays' },
      {
        type: 'code',
        language: 'js',
        source: `let fruits = ["apple", "banana", "mango"];

for (let i = 0; i < fruits.length; i++) {
  console.log(fruits[i]);
}

for (let fruit of fruits) {
  console.log(fruit);
}`,
      },
      { type: 'h3', text: '6. `map()` – Transform Array' },
      {
        type: 'code',
        language: 'js',
        source: `let numbers = [1, 2, 3];
let doubled = numbers.map(num => num * 2);
console.log(doubled); // [2, 4, 6]`,
      },
      { type: 'h3', text: '7. `filter()` – Filter Items' },
      {
        type: 'code',
        language: 'js',
        source: `let scores = [30, 50, 90, 20];
let passed = scores.filter(score => score >= 50);
console.log(passed); // [50, 90]`,
      },
      { type: 'h3', text: '8. Other Useful Methods' },
      {
        type: 'table',
        columns: ['Method', 'Description'],
        rows: [
          ['`includes()`', 'Checks if an item exists in the array'],
          ['`indexOf()`', 'Finds index of an item'],
          ['`slice()`', 'Extracts part of the array'],
          ['`join()`', 'Joins array into a string'],
        ],
      },
      {
        type: 'code',
        language: 'js',
        source: `let names = ["Ali", "Sara", "John"];
console.log(names.includes("Sara")); // true
console.log(names.indexOf("John"));  // 2
console.log(names.join(" - "));      // Ali - Sara - John`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Arrays store lists of data in one variable.',
          'Use indexing to access or update items.',
          'Common methods like `push`, `pop`, `map`, `filter` make array handling easier.',
          'Looping is essential for displaying or processing lists.',
        ],
      },
    ],
    sandbox: {
      title: 'Test map(), filter(), push/pop & join()',
      description: 'Run all array transformations and inspect the outputs.',
      mode: 'js',
      js: `let colors = ["red", "green", "blue"];
colors.push("yellow");
colors.shift();
colors.unshift("pink");
console.log("colors:", colors);

let numbers = [1, 2, 3];
console.log("doubled:", numbers.map(num => num * 2));

let scores = [30, 50, 90, 20];
console.log("passed:", scores.filter(score => score >= 50));

let names = ["Ali", "Sara", "John"];
console.log("includes Sara:", names.includes("Sara"));
console.log("indexOf John:", names.indexOf("John"));
console.log("joined:", names.join(" - "));`,
    },
  },
  {
    slug: 'strings-in-javascript',
    order: 46,
    part: 'javascript',
    title: 'Strings in JavaScript',
    pages: 'pp. 163–165',
    summary: 'Declare strings with single/double quotes or backticks, check .length, handle multiline strings, indexing, immutability, and concatenation.',
    relatedDays: [18, 21],
    blocks: [
      { type: 'h3', text: 'What is a String?' },
      { type: 'p', text: 'A **string** is a sequence of characters used to represent text. In JavaScript, strings are written inside **single quotes, double quotes, or backticks**.' },
      { type: 'code', language: 'js', source: `let single = 'Hello';\nlet double = "World";\nlet template = \`Hello World\`;` },
      { type: 'h3', text: 'Declaring Strings & Length' },
      { type: 'code', language: 'js', source: `let msg = "Hello";\nconsole.log(msg.length); // 5` },
      { type: 'h3', text: 'Multiline Strings' },
      {
        type: 'code',
        language: 'js',
        source: `// Using \\n
let text = "Line 1\\nLine 2\\nLine 3";
console.log(text);

// Using template literals (backticks)
let multiline = \`This is line 1
This is line 2
This is line 3\`;
console.log(multiline);`,
      },
      { type: 'h3', text: 'String Indexing' },
      { type: 'code', language: 'js', source: `let word = "JavaScript";\nconsole.log(word[0]); // "J"\nconsole.log(word[4]); // "S"` },
      { type: 'h3', text: 'Strings are Immutable' },
      { type: 'p', text: 'You **cannot change** a specific character in a string directly.' },
      {
        type: 'code',
        language: 'js',
        source: `let greeting = "Hello";
greeting[0] = "Y"; // This will not work
console.log(greeting); // Still "Hello"`,
      },
      { type: 'h3', text: 'Concatenation (Combining Strings)' },
      {
        type: 'code',
        language: 'js',
        source: `let firstName = "Salman";
let lastName = "Khan";
let fullName = firstName + " " + lastName;
console.log(fullName); // "Salman Khan"`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Strings are sequences of characters.',
          'Use single, double, or backticks to define them.',
          'Strings are immutable.',
          'You can access characters using indices.',
          'Use `+` for concatenation or backticks for string interpolation.',
        ],
      },
    ],
    sandbox: {
      title: 'Test String Immutability & Indexing',
      description: 'See why greeting[0] = "Y" leaves "Hello" unchanged.',
      mode: 'js',
      js: `let word = "JavaScript";
console.log("length:", word.length, "word[0]:", word[0], "word[4]:", word[4]);

let greeting = "Hello";
greeting[0] = "Y";
console.log("Still:", greeting);

let firstName = "Salman";
let lastName = "Khan";
console.log(firstName + " " + lastName);`,
    },
  },
  {
    slug: 'template-literals-js',
    order: 47,
    part: 'javascript',
    title: 'Template Literals in JavaScript',
    pages: 'p. 166',
    summary: 'Interpolate variables and expressions inside backtick strings with ${} and write effortless multiline strings.',
    relatedDays: [18, 22],
    blocks: [
      { type: 'p', text: 'Template literals are a way to work with strings in JavaScript that allow for easier multi-line strings and **string interpolation**.' },
      {
        type: 'code',
        language: 'js',
        source: `let name = "Salman";
let message = \`Hello, \${name}!\`;
console.log(message); // "Hello, Salman!"`,
      },
      { type: 'p', text: 'Template literals are enclosed in backticks (`` ` ``) and can contain placeholders for variables or expressions, which are wrapped in `${}`.' },
      { type: 'h3', text: 'Multiline Strings with Template Literals' },
      {
        type: 'code',
        language: 'js',
        source: `let multiline = \`This is line 1
This is line 2
This is line 3\`;
console.log(multiline);`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: ['Template literals use backticks.', 'They allow for string interpolation with `${}`.', 'Multi-line strings can be created easily without escape characters.'],
      },
    ],
    sandbox: {
      title: 'Test Template Literals',
      description: 'Try placing math expressions like ${2 + 3} inside the backticks!',
      mode: 'js',
      js: `let name = "Salman";
let message = \`Hello, \${name}!\`;
console.log(message);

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
    summary: 'Master all 12 essential string methods: length, case conversion, trim, includes, indexOf/lastIndexOf, startsWith/endsWith, slice, substring, replace, split, charAt, and repeat.',
    relatedDays: [21],
    blocks: [
      { type: 'p', text: 'JavaScript provides many built-in methods to work with strings — to inspect, modify, or extract information from them. **All string methods return a new string or value.** The original string remains unchanged.' },
      {
        type: 'code',
        label: 'All 12 string methods',
        language: 'js',
        source: `// 1. length
let text = "JavaScript";
console.log(text.length); // 10

// 2. toUpperCase() and toLowerCase()
let name = "Ali";
console.log(name.toUpperCase()); // "ALI"
console.log(name.toLowerCase()); // "ali"

// 3. trim()
let input = "   Hello World   ";
console.log(input.trim()); // "Hello World"

// 4. includes()
let msg = "Learn JavaScript";
console.log(msg.includes("Java"));   // true
console.log(msg.includes("Python")); // false

// 5. indexOf() and lastIndexOf()
let str = "banana";
console.log(str.indexOf("a"));     // 1
console.log(str.lastIndexOf("a")); // 5

// 6. startsWith() and endsWith()
let title = "Frontend Developer";
console.log(title.startsWith("Front")); // true
console.log(title.endsWith("Dev"));     // false

// 7. slice(start, end)
let word = "JavaScript";
console.log(word.slice(0, 4)); // "Java"
console.log(word.slice(4));    // "Script"

// 8. substring(start, end)
console.log("Coding".substring(0, 3)); // "Cod"

// 9. replace(old, new)
console.log("I love Python".replace("Python", "JavaScript"));
console.log("apple apple apple".replace(/apple/g, "banana"));

// 10. split(separator)
console.log("HTML,CSS,JavaScript".split(",")); // ["HTML", "CSS", "JavaScript"]

// 11. charAt(index)
console.log("JavaScript".charAt(0)); // "J"

// 12. repeat(count)
console.log("ha".repeat(3)); // "hahaha"`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Method', 'Description'],
        rows: [
          ['`.length`', 'String length'],
          ['`.toUpperCase()`', 'Convert to uppercase'],
          ['`.toLowerCase()`', 'Convert to lowercase'],
          ['`.trim()`', 'Remove spaces from both ends'],
          ['`.includes()`', 'Check if string contains a value'],
          ['`.indexOf()`', 'Index of first occurrence'],
          ['`.lastIndexOf()`', 'Index of last occurrence'],
          ['`.startsWith()`', 'Check if string starts with a substring'],
          ['`.endsWith()`', 'Check if string ends with a substring'],
          ['`.slice()`', 'Extract part of a string'],
          ['`.replace()`', 'Replace a part of the string'],
          ['`.split()`', 'Convert string to array'],
          ['`.charAt()`', 'Get character at specific position'],
          ['`.repeat()`', 'Repeat a string multiple times'],
        ],
      },
    ],
    sandbox: {
      title: 'Run All 12 String Methods',
      description: 'Edit the sample strings and re-run to inspect every transformed value.',
      mode: 'js',
      js: `console.log("JavaScript".length);
console.log("Ali".toUpperCase(), "Ali".toLowerCase());
console.log("   Hello World   ".trim());
console.log("Learn JavaScript".includes("Java"));
console.log("banana".indexOf("a"), "banana".lastIndexOf("a"));
console.log("Frontend Developer".startsWith("Front"), "Frontend Developer".endsWith("Dev"));
console.log("JavaScript".slice(0, 4), "JavaScript".slice(4));
console.log("Coding".substring(0, 3));
console.log("I love Python".replace("Python", "JavaScript"));
console.log("apple apple apple".replace(/apple/g, "banana"));
console.log("HTML,CSS,JavaScript".split(","));
console.log("JavaScript".charAt(0));
console.log("ha".repeat(3));`,
    },
  },
]

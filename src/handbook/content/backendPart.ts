import type { HandbookChapter } from '../types'

const MONGO_FULL_SEED = `// Switch to school database
use school

// Insert sample teachers
db.teachers.insertMany([
  {
    _id: ObjectId("507f1f77bcf86cd799439011"),
    name: 'Dr. Kumar',
    subject: 'MongoDB',
    experience: 5
  },
  {
    _id: ObjectId("507f1f77bcf86cd799439012"),
    name: 'Prof. Sharma',
    subject: 'Node.js',
    experience: 8
  },
  {
    _id: ObjectId("507f1f77bcf86cd799439013"),
    name: 'Ms. Patel',
    subject: 'Express',
    experience: 3
  }
])

// Insert sample students with teacher references
db.students.insertMany([
  { name: 'Ali',    age: 22, course: 'MongoDB', enrolled: true,  teacherId: ObjectId("507f1f77bcf86cd799439011"), grades: [85, 90, 88] },
  { name: 'Sara',   age: 20, course: 'Node.js', enrolled: true,  teacherId: ObjectId("507f1f77bcf86cd799439012"), grades: [92, 88, 95] },
  { name: 'Ahmed',  age: 24, course: 'Express', enrolled: true,  teacherId: ObjectId("507f1f77bcf86cd799439013"), grades: [78, 82, 85] },
  { name: 'Fatima', age: 21, course: 'MongoDB', enrolled: true,  teacherId: ObjectId("507f1f77bcf86cd799439011"), grades: [95, 93, 97] },
  { name: 'Ravi',   age: 23, course: 'Node.js', enrolled: false, teacherId: ObjectId("507f1f77bcf86cd799439012"), grades: [70, 75, 72] }
])`

export const backendPart: HandbookChapter[] = [
  {
    slug: 'intro-to-nodejs',
    order: 67,
    part: 'backend',
    title: 'Introduction to Node.js',
    pages: 'pp. 210–212',
    summary: 'Learn why backends exist, what Node.js is, its V8 & non-blocking features, and client-side vs server-side JavaScript.',
    relatedDays: [53],
    blocks: [
      { type: 'h3', text: 'Why Do We Need a Backend?' },
      { type: 'p', text: 'In web development, **frontend** and **backend** are two key parts of an application:' },
      {
        type: 'list',
        items: [
          'The **frontend** is what users see and interact with — buttons, forms, and text. It runs in the browser.',
          'The **backend** handles storing/retrieving data from databases, authenticating users (login/signup), processing business logic, securing sensitive operations, and handling API requests from the frontend.',
        ],
      },
      { type: 'p', text: 'Without a backend, a website can’t store user data, communicate with a database, or perform secure tasks.' },
      { type: 'h4', text: 'Example: To-Do List App' },
      {
        type: 'list',
        items: [
          'The **frontend** displays the tasks and lets the user add or remove them.',
          'The **backend** saves these tasks to a database, so they’re still there when the user comes back later.',
        ],
      },
      { type: 'h3', text: 'Introduction to Node.js' },
      { type: 'p', text: '**Node.js** is a runtime environment that lets you run JavaScript on the **server**, not just in the browser.' },
      { type: 'h4', text: 'Key Features of Node.js' },
      {
        type: 'list',
        items: [
          'Built on Chrome’s V8 JavaScript engine',
          'Handles many requests at once using non-blocking (asynchronous) code',
          'Has a large ecosystem of libraries (called **npm**)',
          'Great for building APIs, real-time apps (like chat apps), and full-stack JavaScript projects',
        ],
      },
      { type: 'h3', text: 'Server-side vs Client-side JavaScript' },
      {
        type: 'table',
        columns: ['Feature', 'Client-side (Browser)', 'Server-side (Node.js)'],
        rows: [
          ['Runs on', 'User’s browser', 'Web server'],
          ['Use case', 'Displaying content, UI interaction', 'Storing data, handling logic'],
          ['Access to system resources', 'Limited (sandboxed)', 'Full access (file system, network)'],
          ['Performance', 'Depends on user’s device', 'Depends on server'],
          ['Examples', 'Form validation, animations', 'Database queries, user authentication'],
        ],
      },
      { type: 'h3', text: 'Why the Difference Matters' },
      {
        type: 'list',
        items: [
          'Running JavaScript in the **client** is good for creating interactive webpages, but it’s limited and not secure for sensitive operations.',
          'Running JavaScript in the **server** (with Node.js) allows you to perform secure tasks and manage application logic centrally.',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'A **backend** is essential for dynamic websites that need to store data, handle users, or connect to databases.',
          '**Node.js** lets you write backend code using JavaScript, making full-stack development more accessible.',
          '**Client-side** JavaScript is for user interaction; **server-side** JavaScript (via Node.js) handles the logic and data behind the scenes.',
        ],
      },
    ],
    sandbox: {
      title: 'Run Server-Side JavaScript in Node Simulator',
      description: 'Try reading virtual file.txt using the built-in fs module!',
      mode: 'node',
      code: `const fs = require('fs');
const data = fs.readFileSync('file.txt', 'utf8');
console.log("Server read file.txt ->");
console.log(data);`,
    },
  },
  {
    slug: 'installing-nodejs-and-npm',
    order: 68,
    part: 'backend',
    title: 'Installing Node.js and npm',
    pages: 'pp. 213–214',
    summary: 'Download Node.js LTS from nodejs.org, verify with node -v and npm -v, and understand what npm manages.',
    relatedDays: [35, 53],
    blocks: [
      { type: 'p', text: 'To run JavaScript on the server and build backend applications with Node.js, you first need to install **Node.js**. When you install Node.js, **npm** (Node Package Manager) is installed automatically.' },
      { type: 'h3', text: 'Step 1: Download Node.js' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Go to the official Node.js website: `https://nodejs.org`',
          '**LTS (Long-Term Support)**: Recommended for most users. It’s stable and reliable.',
          '**Current**: Has the latest features but may not be as stable.',
          'Download the **LTS version** for your operating system (Windows, macOS, or Linux).',
        ],
      },
      { type: 'h3', text: 'Step 2: Install Node.js on Windows and macOS' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Run the installer you downloaded.',
          'Accept the license agreement and choose the default options.',
          'After installation, Node.js and npm will be available globally on your system.',
        ],
      },
      { type: 'h3', text: 'Step 3: Verify Installation' },
      { type: 'code', language: 'bash', source: `node -v\nnpm -v` },
      { type: 'h3', text: 'What is npm?' },
      {
        type: 'list',
        items: [
          'Install open-source packages and libraries (called “modules”)',
          'Manage project dependencies',
          'Run scripts for building, testing, and starting your app',
        ],
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Install Node.js from `https://nodejs.org`',
          'Node.js includes npm, which is used to manage packages',
          'Use your terminal to verify the installation with `node -v` and `npm -v`',
        ],
      },
    ],
    sandbox: {
      title: 'Simulate Checking Node Core Modules',
      description: 'Inspect simulated __filename, __dirname, and path utilities right in the browser.',
      mode: 'node',
      code: `const path = require('path');
console.log("File:", __filename);
console.log("Dir:", __dirname);
console.log("Basename:", path.basename(__filename));`,
    },
  },
  {
    slug: 'using-npm-packages-with-express',
    order: 69,
    part: 'backend',
    title: 'Using npm Packages in Node.js (with Express)',
    pages: 'pp. 215–217',
    summary: 'Initialize a project with npm init -y, install express, start a server, use node --watch, and uninstall packages.',
    relatedDays: [35, 55],
    blocks: [
      { type: 'h3', text: 'Step 1: Initialize a New Project' },
      { type: 'code', language: 'bash', source: `mkdir my-npm-app\ncd my-npm-app\nnpm init -y` },
      { type: 'p', text: 'This creates a `package.json` file that keeps track of your project’s dependencies.' },
      { type: 'h3', text: 'Step 2: Install Express' },
      { type: 'code', language: 'bash', source: `npm install express` },
      { type: 'p', text: 'After installing, you’ll see a `node_modules` folder and a `package-lock.json` file created. The `package.json` file will list Express under `dependencies`.' },
      { type: 'h3', text: 'Step 3: Create a Simple Server with Express' },
      {
        type: 'code',
        label: 'app.js',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

const port = 3000;
app.listen(port, () => {
  console.log(\`Server is running at http://localhost:\${port}\`);
});`,
      },
      { type: 'h3', text: 'Step 4: Run Your App' },
      { type: 'code', language: 'bash', source: `node app.js` },
      { type: 'p', text: 'Visit `http://localhost:3000` in your browser. You should see: `Hello from Express!`' },
      { type: 'h3', text: 'Step 5: Use Node.js Watch Mode' },
      { type: 'p', text: 'Node.js supports watch mode natively (from version 18 and above), automatically restarting on save.' },
      { type: 'code', language: 'bash', source: `node --watch app.js` },
      { type: 'h3', text: 'Step 6: Uninstall a Package' },
      { type: 'code', language: 'bash', source: `npm uninstall express` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Initialized a Node.js project using `npm init -y`',
          'Installed an npm package (`express`)',
          'Used it in a basic server file (`app.js`)',
          'Ran the app using both normal and watch mode (`node` and `node --watch`)',
          'Learned how to uninstall packages with `npm uninstall`',
        ],
      },
    ],
    sandbox: {
      title: 'Test Your First Express App Live',
      description: 'Click Run, then use the HTTP Tester to send GET / and change the response text!',
      mode: 'node',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/',
      code: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

const port = 3000;
app.listen(port, () => {
  console.log(\`Server is running at http://localhost:\${port}\`);
});`,
    },
  },
  {
    slug: 'creating-simple-nodejs-app',
    order: 70,
    part: 'backend',
    title: 'Creating a Simple Node.js Application',
    pages: 'pp. 218–220',
    summary: 'Build a raw "Hello, World!" HTTP server using Node’s built-in http module without any external framework.',
    relatedDays: [53],
    blocks: [
      { type: 'h3', text: 'Step 1–3: Create Folder, Initialize & Create `app.js`' },
      { type: 'code', language: 'bash', source: `mkdir my-node-app\ncd my-node-app\nnpm init -y\ntouch app.js` },
      {
        type: 'code',
        label: 'app.js',
        language: 'js',
        source: `const http = require('http');

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello, World!\\n');
});

const port = 3000;
server.listen(port, () => {
  console.log(\`Server running at http://localhost:\${port}/\`);
});`,
        output: 'Server running at http://localhost:3000/',
      },
      { type: 'h3', text: 'Step 4: Run the Application' },
      { type: 'code', language: 'bash', source: `node app.js` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'You created a new folder and initialized a Node.js project.',
          'You wrote a simple server using Node’s built-in `http` module.',
          'You started the server and accessed it in your browser.',
        ],
      },
    ],
    sandbox: {
      title: 'Run Built-in http.createServer',
      description: 'Send a GET request in the HTTP Tester to see the plain-text response!',
      mode: 'node',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/',
      code: `const http = require('http');

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Hello, World!\\n');
});

const port = 3000;
server.listen(port, () => {
  console.log(\`Server running at http://localhost:\${port}/\`);
});`,
    },
  },
  {
    slug: 'nodejs-modules',
    order: 71,
    part: 'backend',
    title: 'Node.js Modules',
    pages: 'pp. 221–222',
    summary: 'Organize backend code using Core modules (fs, http, path), Local modules (math.js), and Third-party npm modules.',
    relatedDays: [53],
    blocks: [
      { type: 'p', text: 'Modules in Node.js are reusable pieces of code that help organize programs into separate files and components.' },
      { type: 'h3', text: '1. Core Modules' },
      { type: 'p', text: 'Built into Node.js, no need to install. Example: `fs`, `http`, `path`.' },
      {
        type: 'code',
        language: 'js',
        source: `const fs = require('fs');
const data = fs.readFileSync('file.txt', 'utf8');
console.log(data);`,
      },
      { type: 'h3', text: '2. Local Modules' },
      { type: 'p', text: 'Custom modules created in your project.' },
      {
        type: 'code',
        label: 'math.js',
        language: 'js',
        source: `function add(a, b) {
  return a + b;
}

module.exports = { add };`,
      },
      {
        type: 'code',
        label: 'app.js',
        language: 'js',
        source: `const math = require('./math');
console.log(math.add(5, 3));`,
      },
      { type: 'h3', text: '3. Third-party Modules' },
      { type: 'p', text: 'Installed via npm (Node Package Manager). Example: `express`, `lodash`.' },
      {
        type: 'code',
        language: 'js',
        source: `// After: npm install express
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.listen(3000);`,
      },
      { type: 'h3', text: 'Exporting and Importing' },
      {
        type: 'list',
        items: ['Use `module.exports` to export', 'Use `require()` to import'],
      },
      { type: 'h3', text: 'Summary' },
      { type: 'p', text: 'Node.js modules keep code organized, reusable, and maintainable across built-in modules, custom files, and third-party packages.' },
    ],
    sandbox: {
      title: 'Multi-File Local Module Demo',
      description: 'Switch between app.js and math.js tabs, edit add(), and click Run!',
      mode: 'node',
      entry: 'app.js',
      files: {
        'math.js': `function add(a, b) {
  return a + b;
}
module.exports = { add };`,
      },
      code: `const math = require('./math');
console.log("math.add(5, 3) =", math.add(5, 3));

const fs = require('fs');
console.log("file.txt ->", fs.readFileSync('file.txt', 'utf8'));`,
    },
  },
  {
    slug: 'es6-modules-vs-commonjs',
    order: 72,
    part: 'backend',
    title: 'ES6 Modules vs CommonJS in Node.js',
    pages: 'pp. 223–225',
    summary: 'Compare require/module.exports (CommonJS) vs import/export (ES6 Modules) side by side.',
    relatedDays: [53],
    blocks: [
      { type: 'h3', text: '1. CommonJS (CJS)' },
      { type: 'list', items: ['File Extension: `.js`', 'Import Syntax: `require()`', 'Export Syntax: `module.exports` or `exports`'] },
      {
        type: 'code',
        label: 'CommonJS (math.js / app.js)',
        language: 'js',
        source: `// math.js
function add(a, b) {
  return a + b;
}
module.exports = { add };

// app.js
const math = require('./math');
console.log(math.add(2, 3));`,
      },
      { type: 'h3', text: '2. ES6 Modules (ESM)' },
      { type: 'list', items: ['File Extension: `.mjs` or `.js` with `"type": "module"` in `package.json`', 'Import Syntax: `import`', 'Export Syntax: `export` / `export default`'] },
      {
        type: 'code',
        label: 'ES6 Modules (math.mjs / app.mjs)',
        language: 'js',
        source: `// math.mjs
export function add(a, b) {
  return a + b;
}

// app.mjs
import { add } from './math.mjs';
console.log(add(2, 3));`,
      },
      { type: 'h3', text: 'Key Differences' },
      {
        type: 'table',
        columns: ['Feature', 'CommonJS (CJS)', 'ES6 Modules (ESM)'],
        rows: [
          ['Syntax', '`require`, `module.exports`', '`import`, `export`'],
          ['File extension', '`.js`', '`.mjs` or `.js` with `"type": "module"`'],
          ['Loading style', 'Synchronous', 'Asynchronous'],
          ['Support', 'Default in Node.js', 'Modern Node.js (14+)'],
          ['Top-level await', 'Not supported', 'Supported'],
          ['Used in', 'Node.js traditionally', 'Both frontend and backend'],
        ],
      },
      { type: 'h3', text: 'When to Use What & Mixing CJS and ESM' },
      {
        type: 'list',
        items: [
          'Use **CommonJS** for older Node.js projects or legacy packages.',
          'Use **ES6 Modules** for new projects aligned with modern JavaScript standards.',
          'Mixing types can be tricky: you can’t `require()` an ES6 module directly, and `import` of a CJS module generally uses default import.',
        ],
      },
    ],
    sandbox: {
      title: 'Run ES6 Module Import/Export Demo',
      description: 'Inspect both app.mjs and math.mjs tabs and click Run.',
      mode: 'node',
      entry: 'app.mjs',
      files: {
        'math.mjs': `export function add(a, b) {
  return a + b;
}`,
      },
      code: `import { add } from './math.mjs';
console.log("ESM add(2, 3) =", add(2, 3));`,
    },
  },
  {
    slug: 'nodejs-wrapper-function-special-variables',
    order: 73,
    part: 'backend',
    title: 'Node.js Wrapper Function and Special Variables',
    pages: 'pp. 226–228',
    summary: 'See how Node wraps every CommonJS file to give it private scope plus exports, require, module, __filename, and __dirname.',
    relatedDays: [53],
    blocks: [
      { type: 'p', text: 'In Node.js, every JavaScript file is wrapped inside a special function before it is executed. This allows each file to have its own **private scope**, preventing variables from leaking into the global scope.' },
      {
        type: 'code',
        label: 'Module Wrapper Function',
        language: 'js',
        source: `(function(exports, require, module, __filename, __dirname) {
  // Your entire file code lives here
});`,
      },
      { type: 'h3', text: 'Special Variables in Node.js' },
      {
        type: 'list',
        items: [
          '`__filename`: Returns the absolute path of the current file.',
          '`__dirname`: Returns the absolute path of the directory that contains the current file.',
          '`exports` and `module.exports`: Used to export variables or functions from a module.',
          '`require`: Used to import modules.',
          '`module`: Represents the current module and contains metadata about it.',
        ],
      },
      { type: 'h3', text: 'Why This Matters' },
      {
        type: 'list',
        items: [
          'Code isolation (no global scope pollution)',
          'Access to helpful variables like `__dirname` and `__filename`',
          'A consistent module system using CommonJS',
        ],
      },
      {
        type: 'code',
        label: 'test.js',
        language: 'js',
        source: `console.log('Filename:', __filename);
console.log('Directory:', __dirname);`,
      },
    ],
    sandbox: {
      title: 'Inspect __filename & __dirname',
      description: 'Run test.js inside the simulated Node.js module wrapper.',
      mode: 'node',
      entry: 'test.js',
      code: `console.log('Filename:', __filename);
console.log('Directory:', __dirname);`,
    },
  },
  {
    slug: 'intro-to-expressjs',
    order: 74,
    part: 'backend',
    title: 'Introduction to Express.js',
    pages: 'pp. 249–250',
    summary: 'Understand why Express.js simplifies Node.js servers with built-in routing, middleware, and static file serving.',
    relatedDays: [55],
    blocks: [
      { type: 'p', text: '**Express.js** is a fast, unopinionated, and minimalist web framework for Node.js. It simplifies the process of building web servers and APIs using JavaScript.' },
      { type: 'h3', text: 'Why Use Express.js Over Node.js Core Modules?' },
      {
        type: 'table',
        columns: ['Raw Node.js', 'Express.js'],
        rows: [
          ['Manually parse requests and handle routes', 'Built-in routing support'],
          ['No built-in middleware, form data, sessions', 'Middleware support for requests and responses'],
          ['Manual static file streaming', 'Easily serve static files'],
          ['More boilerplate code', 'Simplifies API and web app development'],
        ],
      },
      { type: 'h3', text: 'Real-World Use Cases' },
      {
        type: 'list',
        items: ['REST APIs', 'Web applications (with HTML templating)', 'Backend for mobile and single-page apps', 'Server-side rendering setups'],
      },
      { type: 'h3', text: 'Installing & Your First Express App' },
      { type: 'code', language: 'bash', source: `npm install express` },
      {
        type: 'code',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});`,
      },
      {
        type: 'list',
        items: [
          '`express()` creates an Express app.',
          '`app.get()` defines a route handler.',
          '`app.listen()` starts the server.',
        ],
      },
    ],
    sandbox: {
      title: 'Test Express Server Live',
      description: 'Run and send GET / in the HTTP Tester!',
      mode: 'node',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/',
      code: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});`,
    },
  },
  {
    slug: 'installing-setting-up-expressjs',
    order: 75,
    part: 'backend',
    title: 'Installing and Setting Up Express.js',
    pages: 'pp. 251–252',
    summary: 'Walk through initializing an Express project, creating index.js, running the server, and testing localhost:3000.',
    relatedDays: [55],
    blocks: [
      { type: 'code', language: 'bash', source: `mkdir express-intro\ncd express-intro\nnpm init -y\nnpm install express` },
      {
        type: 'code',
        label: 'index.js',
        language: 'js',
        source: `const express = require('express');
const app = express();

// Define a basic GET route
app.get('/', (req, res) => {
  res.send('Welcome to Express.js!');
});

// Start the server
app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});`,
        output: 'Welcome to Express.js!',
      },
      { type: 'code', label: 'Run server', language: 'bash', source: `node index.js` },
      { type: 'h3', text: 'Understanding the Code' },
      {
        type: 'list',
        items: [
          '`express()` initializes the app.',
          '`app.get()` sets up a route for GET requests to the `/` path.',
          '`res.send()` sends a simple text response.',
          '`app.listen()` starts the server on the specified port.',
        ],
      },
    ],
    sandbox: {
      title: 'Run index.js Setup Example',
      description: 'Add a second route like app.get("/about", ...) and test it in the HTTP Tester!',
      mode: 'node',
      entry: 'index.js',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/',
      code: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Welcome to Express.js!');
});

app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});`,
    },
  },
  {
    slug: 'routing-in-expressjs',
    order: 76,
    part: 'backend',
    title: 'Routing in Express.js',
    pages: 'pp. 253–255',
    summary: 'Handle GET, POST, PUT, DELETE requests, dynamic route parameters (req.params), and query parameters (req.query).',
    relatedDays: [55, 56],
    blocks: [
      { type: 'p', text: '**Routing** refers to how an application responds to client requests to specific paths (URLs) using HTTP methods such as `GET`, `POST`, `PUT`, `DELETE`, etc.' },
      {
        type: 'code',
        label: 'Route Methods in Express',
        language: 'js',
        source: `app.get('/', (req, res) => res.send('Home Page'));
app.get('/about', (req, res) => res.send('About Page'));
app.post('/contact', (req, res) => res.send('Contact form submitted'));
app.put('/user/:id', (req, res) => res.send(\`Update user with ID \${req.params.id}\`));
app.delete('/user/:id', (req, res) => res.send(\`Delete user with ID \${req.params.id}\`));`,
      },
      { type: 'h3', text: 'Route Parameters' },
      { type: 'p', text: 'Named segments of the URL prefixed with a colon (`:`), accessible via `req.params`.' },
      {
        type: 'code',
        language: 'js',
        source: `app.get('/user/:id', (req, res) => {
  const userId = req.params.id;
  res.send(\`User ID is \${userId}\`);
});`,
      },
      { type: 'h3', text: 'Query Parameters' },
      { type: 'p', text: 'Added to the URL after a `?` and accessible using `req.query`.' },
      {
        type: 'code',
        language: 'js',
        source: `// URL: /search?term=node
app.get('/search', (req, res) => {
  const searchTerm = req.query.term;
  res.send(\`You searched for \${searchTerm}\`);
});`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `app.METHOD()` to define routes.',
          'Use `req.params` to get route parameters.',
          'Use `req.query` for query parameters.',
        ],
      },
    ],
    sandbox: {
      title: 'Interactive Express Route Tester',
      description: 'Click any registered route chip — or try /user/99 and /search?term=express!',
      mode: 'node',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/search?term=node',
      code: `const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Home Page'));
app.get('/about', (req, res) => res.send('About Page'));
app.post('/contact', (req, res) => res.send('Contact form submitted'));
app.get('/user/:id', (req, res) => res.send(\`User ID is \${req.params.id}\`));
app.put('/user/:id', (req, res) => res.send(\`Update user with ID \${req.params.id}\`));
app.delete('/user/:id', (req, res) => res.send(\`Delete user with ID \${req.params.id}\`));
app.get('/search', (req, res) => res.send(\`You searched for \${req.query.term}\`));

app.listen(3000, () => console.log('Express router ready on port 3000'));`,
    },
  },
  {
    slug: 'what-is-mongodb',
    order: 77,
    part: 'backend',
    title: 'What is MongoDB?',
    pages: 'pp. 256–257',
    summary: 'Learn the document data model (Databases -> Collections -> Documents in BSON) and compare MongoDB vs relational databases.',
    relatedDays: [58],
    blocks: [
      { type: 'p', text: '**MongoDB** is a NoSQL **document-oriented database** designed for modern application development. Unlike relational databases, it stores data in: **Databases → Collections → Documents** (JSON/BSON).' },
      { type: 'h3', text: 'Key Features of MongoDB' },
      {
        type: 'list',
        items: [
          '**Document-Based Storage**: BSON (binary JSON) documents.',
          '**Schema-less**: Each document can have a different structure.',
          '**High Performance**: Built for high read/write throughput.',
          '**Horizontal Scalability**: Supports sharding to handle large datasets.',
          '**Rich Query Language**: Nested queries, filters, and aggregation.',
        ],
      },
      { type: 'h3', text: 'MongoDB vs Relational Databases' },
      {
        type: 'table',
        columns: ['Feature', 'MongoDB', 'Relational DB (e.g., MySQL)'],
        rows: [
          ['Data Model', 'Document', 'Table/Row'],
          ['Schema', 'Flexible (Schema-less)', 'Fixed (Predefined Schema)'],
          ['Relationships', 'Embedded or Referenced', 'Foreign Keys'],
          ['Query Language', 'BSON-based', 'SQL'],
          ['Best Use Cases', 'Real-time apps, analytics', 'Financial systems, complex joins'],
        ],
      },
      { type: 'h3', text: 'When to Use MongoDB' },
      {
        type: 'list',
        items: ['Content management systems (CMS)', 'Social media applications', 'Product catalogs or inventory systems', 'Real-time analytics dashboards', 'IoT and sensor data storage'],
      },
    ],
    sandbox: {
      title: 'Explore the Pre-Seeded school Database',
      description: 'Run queries against the exact teachers & students collections from the handbook!',
      mode: 'mongo',
      code: `db.teachers.find({})\ndb.students.find({})`,
    },
  },
  {
    slug: 'setting-up-mongodb',
    order: 78,
    part: 'backend',
    title: 'Setting Up MongoDB',
    pages: 'pp. 258–260',
    summary: 'Install MongoDB locally (Windows/macOS/Linux), set up MongoDB Atlas & Compass, and connect from Node.js using MongoClient.',
    relatedDays: [58],
    blocks: [
      { type: 'h3', text: 'Local Installation (Windows / macOS / Linux)' },
      { type: 'list', ordered: true, items: ['**Windows**: Download the MSI installer from MongoDB Community Download Center, enable as a service, and run `mongod`.'] },
      { type: 'code', label: 'macOS (Homebrew)', language: 'bash', source: `brew tap mongodb/brew\nbrew install mongodb-community\nbrew services start mongodb-community` },
      { type: 'code', label: 'Linux (Ubuntu)', language: 'bash', source: `sudo apt update\nsudo apt install -y mongodb\nsudo systemctl start mongodb` },
      { type: 'h3', text: 'Using MongoDB Atlas (Cloud Setup)' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Visit `https://www.mongodb.com/cloud/atlas` and create a **free cluster** (Shared Tier).',
          'Choose cloud provider and region.',
          'Create a username and password for database access.',
          'Whitelist your IP address (or `0.0.0.0/0` for testing only).',
          'Copy your connection string:',
        ],
      },
      { type: 'code', label: 'Atlas URI & Compass Local URI', language: 'text', source: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/myDatabase?retryWrites=true&w=majority\nmongodb://localhost:27017` },
      { type: 'h3', text: 'MongoDB Compass (Optional GUI)' },
      { type: 'list', items: ['Download from `https://www.mongodb.com/products/compass` to view collections, run queries, and inspect schema visually.'] },
      { type: 'h3', text: 'Connecting to MongoDB with Node.js' },
      { type: 'code', language: 'bash', source: `npm install mongodb` },
      {
        type: 'code',
        label: 'connect.js',
        language: 'js',
        source: `const { MongoClient } = require('mongodb');
const uri = 'your_connection_string';
const client = new MongoClient(uri);

async function run() {
  await client.connect();
  const db = client.db('test');
  const collection = db.collection('students');
  const result = await collection.find().toArray();
  console.log(result);
  await client.close();
}
run();`,
      },
    ],
    sandbox: {
      title: 'Query the Simulated school Database',
      description: 'Verify your connection in the in-browser mongosh simulator — click Run!',
      mode: 'mongo',
      code: `use school\ndb.students.find({}, { _id: 0, name: 1, course: 1 })`,
    },
  },
  {
    slug: 'mongodb-create-and-read',
    order: 79,
    part: 'backend',
    title: 'Create and Read Documents',
    pages: 'pp. 261–266',
    summary: 'Seed the school database and practice insertOne, insertMany, findOne, find, projections, sort, and limit.',
    relatedDays: [59],
    blocks: [
      { type: 'p', text: 'This section covers `insertOne()`, `insertMany()`, `find()`, `findOne()`, and basic filters & projections. All examples use **MongoDB Shell (`mongosh`) syntax** — runnable live below!' },
      { type: 'h3', text: 'Setting Up Sample Data (`school` DB)' },
      { type: 'code', label: 'Exact PDF seed script (pp. 261–263)', language: 'js', source: MONGO_FULL_SEED },
      { type: 'h3', text: 'Inserting Documents' },
      {
        type: 'code',
        label: 'insertOne & insertMany',
        language: 'js',
        source: `db.students.insertOne({
  name: 'Priya', age: 19, course: 'MongoDB', enrolled: true,
  teacherId: ObjectId("507f1f77bcf86cd799439011"),
  grades: [88, 91, 89]
})

db.students.insertMany([
  { name: 'Kabir', age: 20, course: 'Node.js', enrolled: true, teacherId: ObjectId("507f1f77bcf86cd799439012"), grades: [84, 87, 86] },
  { name: 'Zara', age: 22, course: 'Express', enrolled: true, teacherId: ObjectId("507f1f77bcf86cd799439013"), grades: [90, 92, 94] }
])`,
      },
      { type: 'h3', text: 'Reading Documents, Projections, Limit & Sort' },
      {
        type: 'code',
        language: 'js',
        source: `db.students.findOne({ name: 'Ali' })
db.students.find({ course: 'MongoDB' })
db.students.find({})

// Projections
db.students.find({}, { _id: 0, name: 1, age: 1 })
db.students.find({}, { name: 1, course: 1, grades: 1 })

// Limit & Sort
db.students.find().limit(3)
db.students.find().sort({ age: -1 })

// Combined
db.students.find({ course: 'MongoDB' }, { name: 1, grades: 1, _id: 0 }).sort({ age: 1 })

// Teachers collection
db.teachers.find()
db.teachers.findOne({ subject: 'Node.js' })
db.teachers.find({ experience: { $gt: 5 } })`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `insertOne()` and `insertMany()` to add data',
          'Use `findOne()` and `find()` to read data',
          'Use projections to control which fields are returned',
          'Use `.sort()` and `.limit()` to customize results',
        ],
      },
    ],
    sandbox: {
      title: 'Run MongoDB Create & Read Queries Live',
      description: 'Execute insertOne, find, projections, sort & limit on the real school dataset (powered by mingo). Check the Collections tab!',
      mode: 'mongo',
      code: `use school
db.students.insertOne({
  name: 'Priya',
  age: 19,
  course: 'MongoDB',
  enrolled: true,
  teacherId: ObjectId("507f1f77bcf86cd799439011"),
  grades: [88, 91, 89]
})
db.students.find({ course: 'MongoDB' }, { _id: 0, name: 1, age: 1, grades: 1 }).sort({ age: 1 })
db.teachers.find({ experience: { $gt: 5 } })`,
    },
  },
  {
    slug: 'mongodb-update-and-delete',
    order: 80,
    part: 'backend',
    title: 'Update and Delete Documents',
    pages: 'pp. 267–271',
    summary: 'Modify or remove MongoDB documents using updateOne, updateMany, $set, $unset, $inc, $push, $pull, $addToSet, replaceOne, deleteOne, deleteMany, and ObjectId.',
    relatedDays: [59],
    blocks: [
      { type: 'h3', text: 'Common Update Operators' },
      {
        type: 'list',
        items: [
          '`$set`: Sets the value of a field',
          '`$unset`: Removes a field',
          '`$inc`: Increments a numeric field',
          '`$push`: Adds an item to an array',
          '`$pull`: Removes an item from an array',
          '`$addToSet`: Adds unique items to an array',
        ],
      },
      {
        type: 'code',
        label: 'updateOne & updateMany',
        language: 'js',
        source: `db.students.updateOne({ name: 'Ali' }, { $set: { course: 'Advanced MongoDB' } })
db.students.updateMany({ enrolled: true }, { $inc: { age: 1 } })
db.students.updateMany({ course: 'MongoDB' }, { $set: { teacherId: ObjectId("507f1f77bcf86cd799439011") } })
db.students.updateOne({ name: 'Sara' }, { $push: { grades: 96 } })
db.students.updateOne({ name: 'Ravi' }, { $unset: { enrolled: "" } })
db.teachers.updateOne({ name: 'Dr. Kumar' }, { $inc: { experience: 1 } })`,
      },
      { type: 'h3', text: 'Replacing a Document (`replaceOne`)' },
      {
        type: 'code',
        language: 'js',
        source: `db.students.replaceOne(
  { name: 'Ravi' },
  {
    name: 'Ravi Kumar',
    age: 24,
    course: 'Python',
    enrolled: true,
    teacherId: ObjectId("507f1f77bcf86cd799439012"),
    grades: [80, 85, 82],
    email: 'ravi.kumar@school.edu'
  }
)`,
      },
      { type: 'h3', text: 'Deleting Documents & Working with `ObjectId`' },
      {
        type: 'code',
        language: 'js',
        source: `db.students.deleteOne({ name: 'Kabir' })
db.students.deleteMany({ enrolled: false })
db.students.deleteMany({ $expr: { $lt: [{ $avg: "$grades" }, 75] } })

// Working with ObjectId
db.teachers.updateOne(
  { _id: ObjectId("507f1f77bcf86cd799439011") },
  { $set: { office: "Room 301" } }
)`,
      },
      { type: 'h3', text: 'Practical Examples' },
      {
        type: 'code',
        language: 'js',
        source: `// Move all Express students to a different teacher
db.students.updateMany(
  { course: 'Express' },
  { $set: { teacherId: ObjectId("507f1f77bcf86cd799439012"), course: 'Advanced Express' } }
)

// Add 5 bonus points to all students of Dr. Kumar
db.students.updateMany(
  { teacherId: ObjectId("507f1f77bcf86cd799439011") },
  { $push: { grades: 5 } }
)`,
      },
    ],
    sandbox: {
      title: 'Test MongoDB Updates & Deletes Live',
      description: 'Run these updates, then open the Collections tab or click Reset DB to restore the original data!',
      mode: 'mongo',
      code: `db.students.updateOne({ name: 'Ali' }, { $set: { course: 'Advanced MongoDB' } })
db.students.updateOne({ name: 'Sara' }, { $push: { grades: 96 } })
db.teachers.updateOne({ name: 'Dr. Kumar' }, { $inc: { experience: 1 } })
db.students.find({ name: { $in: ['Ali', 'Sara'] } }, { _id: 0, name: 1, course: 1, grades: 1 })
db.teachers.find({ name: 'Dr. Kumar' })`,
    },
  },
  {
    slug: 'mongodb-query-operators-filtering',
    order: 81,
    part: 'backend',
    title: 'Query Operators and Filtering',
    pages: 'pp. 272–278',
    summary: 'Filter documents with comparison, logical, array, and $expr operators plus sorting, pagination, join-like queries, and countDocuments.',
    relatedDays: [60],
    blocks: [
      {
        type: 'code',
        label: 'Comparison & Logical Operators',
        language: 'js',
        source: `db.students.find({ age: { $gt: 21 } })
db.students.find({ age: { $gte: 18, $lte: 25 } })
db.students.find({ enrolled: { $ne: true } })
db.students.find({ course: { $in: ['MongoDB', 'Node.js'] } })
db.teachers.find({ subject: { $nin: ['Express', 'Python'] } })

db.students.find({ $or: [{ course: 'Python' }, { age: { $lt: 20 } }] })
db.students.find({ age: { $gt: 20 }, enrolled: true }) // implicit $and
db.students.find({ $and: [{ age: { $gt: 20 } }, { enrolled: true }] })
db.students.find({ course: { $not: { $eq: 'Node.js' } } })

// Complex query
db.students.find({
  enrolled: true,
  $or: [
    { course: 'MongoDB', age: { $gt: 21 } },
    { course: 'Node.js', $expr: { $gt: [{ $avg: "$grades" }, 90] } }
  ]
})`,
      },
      {
        type: 'code',
        label: 'Array Queries, Sorting, Pagination & Count',
        language: 'js',
        source: `db.students.find({ grades: 95 })
db.students.find({ grades: { $all: [90, 95] } })
db.students.find({ grades: { $size: 3 } })
db.students.find({ grades: { $elemMatch: { $gt: 90 } } })
db.students.find({ $expr: { $gt: [{ $avg: "$grades" }, 85] } })

// Sorting & Pagination
db.students.find().sort({ age: -1 })
db.students.find().sort({ course: 1, age: -1 })
db.students.find().limit(3)
db.students.find().skip(2).limit(3)

// Join-like query with teachers
db.teachers.findOne({ name: 'Dr. Kumar' })
db.students.find({ teacherId: ObjectId("507f1f77bcf86cd799439011") })

// Count operations
db.students.countDocuments({ course: 'MongoDB' })
db.students.countDocuments({ enrolled: true })`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use comparison operators (`$gt`, `$lt`, `$in`, etc.) for filtering',
          'Combine with logical operators (`$or`, `$and`) for complex queries',
          'Array operators (`$all`, `$size`, `$elemMatch`) for array fields',
          'Use `.sort()`, `.skip()`, and `.limit()` for result control',
        ],
      },
    ],
    sandbox: {
      title: 'Run Advanced MongoDB Queries Live',
      description: 'Test $gt, $in, $elemMatch, $expr/$avg, skip/limit pagination, and countDocuments!',
      mode: 'mongo',
      code: `db.students.find({ age: { $gt: 21 } }, { _id: 0, name: 1, age: 1 })
db.students.find({ course: { $in: ['MongoDB', 'Node.js'] } }, { _id: 0, name: 1, course: 1 })
db.students.find({ grades: { $elemMatch: { $gt: 90 } } }, { _id: 0, name: 1, grades: 1 })
db.students.find({ $expr: { $gt: [{ $avg: "$grades" }, 85] } }, { _id: 0, name: 1, grades: 1 })
db.students.find().sort({ age: -1 }).skip(1).limit(3)
db.students.countDocuments({ enrolled: true })`,
    },
  },
]

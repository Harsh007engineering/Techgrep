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
    summary:
      'Discover why web apps need a backend, how Node.js runs JavaScript on the server via V8 and non-blocking I/O, and how server-side JS differs from browser JS.',
    relatedDays: [53],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Explain the core responsibilities of a backend server versus a browser frontend.',
      'Describe what Node.js is and why Chrome’s V8 engine and non-blocking I/O matter.',
      'Distinguish client-side JavaScript capabilities from server-side Node.js access.',
      'Run your first server-side script that reads a file with the built-in `fs` module.',
    ],
    blocks: [
      { type: 'h3', text: 'Why Every Dynamic Web App Needs a Backend' },
      {
        type: 'p',
        text: 'A modern web application splits work between two environments. The **frontend** runs inside the user’s browser and renders everything they see and click — layouts, buttons, forms, and animations. The **backend** runs on a machine you control and handles the hidden engine room behind those screens:',
      },
      {
        type: 'list',
        items: [
          '**Persisting data**: saving and querying records inside a database so information survives refreshes and device switches.',
          '**Authentication & authorization**: verifying logins, issuing sessions or tokens, and checking who may view or edit a record.',
          '**Business logic**: computing prices, validating rules, and coordinating emails, payments, or background jobs.',
          '**Security boundaries**: protecting API keys, database credentials, and privileged checks away from curious browser DevTools.',
          '**API endpoints**: receiving HTTP requests from web or mobile clients and returning structured JSON responses.',
        ],
      },
      {
        type: 'p',
        text: 'Think of a **To-Do List app**: the browser draws the checklist and lets you type a new item, while the backend writes that task to a database and sends it back the next time you sign in from another device.',
      },
      { type: 'h3', text: 'What Is Node.js?' },
      {
        type: 'p',
        text: '**Node.js** is an open-source **JavaScript runtime** that lets you execute JavaScript outside the browser — on laptops, containers, and production servers. Instead of switching to a separate language for backend APIs, teams can write both frontend and backend code in JavaScript (or TypeScript).',
      },
      {
        type: 'list',
        items: [
          '**Powered by Chrome’s V8 engine**: compiles JavaScript into fast machine code.',
          '**Event-driven, non-blocking I/O**: handles thousands of concurrent network or file requests without spawning a heavy thread per visitor.',
          '**Massive npm ecosystem**: hundreds of thousands of reusable packages for web frameworks, databases, validation, and testing.',
          '**Ideal fit**: REST APIs, real-time apps (chat, live dashboards), CLI tools, and full-stack JavaScript projects.',
        ],
      },
      { type: 'h3', text: 'Server-Side vs Client-Side JavaScript' },
      {
        type: 'table',
        columns: ['Dimension', 'Client-Side (Browser)', 'Server-Side (Node.js)'],
        rows: [
          ['Where it runs', 'User’s browser tab', 'Your server, cloud VM, or local machine'],
          ['Primary job', 'Rendering UI, handling clicks, form UX', 'APIs, database queries, auth, business logic'],
          ['System access', 'Sandboxed (no direct disk or raw sockets)', 'Full OS access (file system, network, env vars)'],
          ['Built-in globals', '`window`, `document`, `localStorage`, DOM', '`process`, `fs`, `http`, `path`, `__dirname`'],
          ['Performance depends on', 'Each visitor’s device and browser', 'Your server CPU, memory, and architecture'],
          ['Typical examples', 'Tabs, dropdowns, client-side validation', 'Login verification, file uploads, MongoDB CRUD'],
        ],
      },
      {
        type: 'code',
        label: 'server-demo.js (Runnable in Browser Node Worker)',
        language: 'js',
        source: `const fs = require('fs');

console.log('Running on the server (no window/document here!)');
const contents = fs.readFileSync('file.txt', 'utf8');
console.log('file.txt contents:');
console.log(contents);`,
        output: `Running on the server (no window/document here!)
file.txt contents:
Hello from virtual file.txt!
This file lives inside the isolated Node.js Worker filesystem.`,
        explanation:
          'Unlike browser JavaScript — which cannot freely open arbitrary files on disk — Node.js provides the built-in `fs` module. `readFileSync` reads `file.txt` as UTF-8 text and prints it straight to the server console.',
        run: {
          mode: 'node',
          entry: 'server-demo.js',
          code: `const fs = require('fs');

console.log('Running on the server (no window/document here!)');
const contents = fs.readFileSync('file.txt', 'utf8');
console.log('file.txt contents:');
console.log(contents);`,
        },
      },
      {
        type: 'note',
        label: 'Why the Separation Matters',
        text: 'Any code shipped to a browser can be read, paused, or altered by the user. Never place secret API keys, price calculations you trust, or database passwords in frontend files — always enforce them on the server in Node.js.',
      },
      { type: 'h3', text: 'Quick Takeaway' },
      {
        type: 'list',
        items: [
          'Frontends craft the user experience; backends store data, enforce security, and serve APIs.',
          'Node.js runs JavaScript on the server with V8, non-blocking I/O, and npm.',
          'Browser APIs (`document`, `window`) do not exist in Node.js, and server APIs (`fs`, `http`) do not exist in browsers.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Trying to touch the browser DOM inside Node.js
const title = document.querySelector('h1');
console.log(title.textContent);`,
        right: `// Use Node.js server APIs instead (fs, path, http, process)
const fs = require('fs');
console.log(fs.readFileSync('file.txt', 'utf8'));`,
        why: 'Node.js has no webpage or DOM tree, so referencing `document` or `window` throws a `ReferenceError`. Server code works with files, network sockets, and databases instead.',
        language: 'js',
      },
      {
        wrong: `// Storing secrets in browser JavaScript
const dbPassword = 'super-secret-password';
fetch('https://api.example.com/admin?key=' + dbPassword);`,
        right: `// Keep secrets in server-side environment variables
const apiKey = process.env.API_KEY;
// Call the private service from your Node.js route handler`,
        why: 'Visitors can inspect every byte sent to the browser. Sensitive keys and authoritative checks belong exclusively on the backend.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Keep frontend validation for fast user feedback, and always repeat validation on the Node.js backend for security.',
      'Prefer asynchronous, non-blocking file and network APIs in production servers so one slow read does not stall other users.',
      'Store secrets and database URLs in environment variables (`process.env`), never hard-coded inside source files.',
      'Use one shared language (JavaScript or TypeScript) thoughtfully, keeping browser-only and server-only modules clearly separated.',
    ],
    practice: [
      {
        title: 'Inspect the Virtual Server Filesystem',
        prompt:
          'Write a short Node.js script that lists every file in the current directory using `fs.readdirSync()`, prints the count, and reads `file.txt`.',
        hint: 'Require `fs`, call `const files = fs.readdirSync(".")`, log `files.length` and `files`, then call `fs.readFileSync("file.txt", "utf8")`.',
        solution: `const fs = require('fs');
const files = fs.readdirSync('.');
console.log('File count:', files.length);
console.log('Files:', files);
console.log(fs.readFileSync('file.txt', 'utf8'));`,
        language: 'js',
      },
      {
        title: 'Classify Frontend vs Backend Tasks',
        prompt:
          'Given an e-commerce checkout page, write a script printing an object that separates `frontend` tasks (button spinner, inline form hints) from `backend` tasks (charge card, deduct inventory, email receipt).',
        hint: 'Use plain JavaScript arrays inside an object and log it with `console.log`.',
        solution: `const responsibilities = {
  frontend: ['Render cart UI', 'Show inline field validation', 'Disable pay button while submitting'],
  backend: ['Verify item prices from DB', 'Charge payment securely', 'Save order & email receipt'],
};
console.log(responsibilities);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which capability is available in Node.js but NOT in standard sandboxed browser JavaScript?',
        options: [
          'Reading files directly from the server filesystem via `fs`',
          'Parsing JSON strings with `JSON.parse()`',
          'Looping through arrays with `.map()`',
          'Formatting text with template literals',
        ],
        correct: 0,
        explanation:
          'Core JavaScript syntax works in both environments, while direct OS filesystem access (`fs`) is a server-side Node.js capability blocked in browsers for safety.',
      },
      {
        question: 'Why does Node.js scale well for I/O-heavy web APIs?',
        options: [
          'It translates JavaScript into HTML before serving requests',
          'It uses an event-driven, non-blocking I/O model on top of V8',
          'It disables network access by default',
          'It creates a separate operating system VM per request',
        ],
        correct: 1,
        explanation:
          'Non-blocking I/O lets Node.js kick off disk or network operations and serve other incoming requests while waiting for results to return.',
      },
    ],
    revisionNotes: [
      'Frontend = browser UI and UX; backend = databases, authentication, secrets, and API logic.',
      'Node.js is a server-side JavaScript runtime built on Chrome’s V8 engine.',
      'Non-blocking asynchronous I/O lets Node.js handle many concurrent requests efficiently.',
      'Browser globals (`window`, `document`) do not exist in Node.js; Node provides `fs`, `http`, `path`, and `process`.',
    ],
    sandbox: {
      title: 'Run Server-Side JavaScript in the Node Worker',
      description: 'Use the built-in `fs` module to read virtual `file.txt` and try logging your own server messages!',
      mode: 'node',
      entry: 'app.js',
      code: `const fs = require('fs');
const data = fs.readFileSync('file.txt', 'utf8');
console.log('Server read file.txt ->');
console.log(data);
console.log('Available files:', fs.readdirSync('.'));`,
    },
  },
  {
    slug: 'installing-nodejs-and-npm',
    order: 68,
    part: 'backend',
    title: 'Installing Node.js and npm',
    pages: 'pp. 213–214',
    summary:
      'Install the Node.js LTS release, confirm both `node` and bundled `npm` from your terminal, and understand how npm manages packages and scripts.',
    relatedDays: [35, 53],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Choose the right Node.js release channel (LTS vs Current) when installing.',
      'Verify a working installation from the command line using `node -v` and `npm -v`.',
      'Explain the three main jobs npm performs in JavaScript projects.',
      'Check Node.js module path globals inside the interactive sandbox.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Before building APIs locally, you need the **Node.js** runtime installed on your computer. Installing Node.js automatically includes **npm** (Node Package Manager) — the CLI tool for installing libraries, locking dependency versions, and running project scripts.',
      },
      { type: 'h3', text: 'Step 1: Pick the LTS Release' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Open the official download site: `https://nodejs.org`.',
          'Compare the two release lines: **LTS (Long-Term Support)** receives stability and security patches for years and is the right choice for almost every project, while **Current** ships brand-new features sooner with shorter support.',
          'Download the **LTS installer** matching your OS (Windows `.msi`, macOS `.pkg`, or Linux binary/package manager).',
        ],
      },
      { type: 'h3', text: 'Step 2: Run the Installer' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Launch the downloaded installer and accept the license terms.',
          'Keep the default options selected — they add both `node` and `npm` to your system `PATH`.',
          'Close and reopen any existing terminal window so it picks up the updated `PATH`.',
        ],
      },
      {
        type: 'tip',
        label: 'Managing Multiple Versions',
        items: [
          'If you later work on older and newer projects simultaneously, version managers like `nvm` (macOS/Linux), `nvm-windows`, or `fnm` let you switch Node versions in one command.',
        ],
      },
      { type: 'h3', text: 'Step 3: Verify in Your Terminal' },
      {
        type: 'code',
        label: 'Terminal check (CLI — not executed in browser)',
        language: 'bash',
        source: `node -v
npm -v`,
        output: `v22.14.0
10.9.2`,
        explanation:
          'Each command prints its installed version number (your exact patch version may differ, and any modern Node 20/22+ LTS works great). If a "command not found" error appears, restart your terminal or verify Node was added to `PATH`.',
      },
      { type: 'h3', text: 'What Does npm Do?' },
      {
        type: 'list',
        items: [
          '**Install packages**: pull open-source libraries (such as `express` or `mongodb`) from the npm registry into `node_modules/`.',
          '**Track dependencies**: record required packages and version ranges in `package.json` plus exact resolved versions in `package-lock.json`.',
          '**Run scripts**: execute shortcuts like `npm run dev`, `npm test`, or `npm run build` consistently across teammates’ machines.',
        ],
      },
      {
        type: 'code',
        label: 'check-env.js (Runnable Node Check)',
        language: 'js',
        source: `const path = require('path');

console.log('File:', __filename);
console.log('Directory:', __dirname);
console.log('File name only:', path.basename(__filename));
console.log('Extension:', path.extname(__filename));`,
        output: `File: /workspace/project/check-env.js
Directory: /workspace/project
File name only: check-env.js
Extension: .js`,
        explanation:
          'Once Node.js is running, built-in helpers like `path` and file globals (`__filename`, `__dirname`) let your code inspect file paths safely across Windows, macOS, and Linux.',
        run: {
          mode: 'node',
          entry: 'check-env.js',
          code: `const path = require('path');

console.log('File:', __filename);
console.log('Directory:', __dirname);
console.log('File name only:', path.basename(__filename));
console.log('Extension:', path.extname(__filename));`,
        },
      },
      { type: 'h3', text: 'Quick Takeaway' },
      {
        type: 'list',
        items: [
          'Install Node.js **LTS** from `https://nodejs.org`; npm ships bundled alongside it.',
          'Confirm both tools work via `node -v` and `npm -v`.',
          'Use npm to install dependencies, lock exact versions, and run repeatable project scripts.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Running node -v inside a JavaScript file
node -v`,
        right: `// Run node -v in your OS terminal, or check versions in JS with process.version
console.log(process.version);`,
        why: '`node -v` and `npm -v` are terminal shell commands, not JavaScript statements. Typing them inside a `.js` file produces a syntax error.',
        language: 'js',
      },
      {
        wrong: `// Concatenating file paths manually with Windows backslashes
const full = __dirname + '\\\\data\\\\notes.txt';`,
        right: `// Always let path.join handle OS separators
const path = require('path');
const full = path.join(__dirname, 'data', 'notes.txt');`,
        why: 'Hard-coded slashes break when teammates run the project on another OS. `path.join()` formats paths cleanly on Windows, macOS, and Linux.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Choose the **LTS** version for learning, production services, and shared team repos.',
      'Reopen your terminal after installing Node.js so `PATH` changes take effect immediately.',
      'Commit `package.json` and `package-lock.json` to Git, while ignoring `node_modules/`.',
      'Use `path.join()` whenever building file paths instead of string concatenation.',
    ],
    practice: [
      {
        title: 'Build a Cross-Platform File Path',
        prompt:
          'Use the built-in `path` module to combine `__dirname`, `"uploads"`, and `"avatar.png"`, then print the combined path, its extension, and its basename.',
        hint: 'Call `path.join(__dirname, "uploads", "avatar.png")`, then pass that string to `path.extname()` and `path.basename()`.',
        solution: `const path = require('path');
const target = path.join(__dirname, 'uploads', 'avatar.png');
console.log('Full path:', target);
console.log('Ext:', path.extname(target));
console.log('Name:', path.basename(target));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which Node.js download option is recommended for most learners and production apps?',
        options: [
          'LTS (Long-Term Support)',
          'Nightly unstable build',
          'Source tarball without npm',
          'Browser-only script tag',
        ],
        correct: 0,
        explanation:
          'LTS releases focus on long-term stability, security updates, and wide package compatibility.',
      },
      {
        question: 'Do you need to install npm separately after installing Node.js from nodejs.org?',
        options: [
          'Yes, npm requires a paid account',
          'Yes, npm only works on Linux',
          'No, npm is bundled automatically with Node.js',
          'No, Express replaces npm completely',
        ],
        correct: 2,
        explanation:
          'The standard Node.js installer includes npm automatically, so both `node -v` and `npm -v` work right after setup.',
      },
    ],
    revisionNotes: [
      'Download Node.js LTS from `nodejs.org`; npm comes bundled automatically.',
      'Verify setup in your terminal with `node -v` and `npm -v`.',
      'npm installs open-source packages, manages `package.json` dependencies, and runs scripts.',
      'Use `path.join()` with `__dirname` for OS-safe file paths.',
    ],
    sandbox: {
      title: 'Inspect Node Core Path Utilities',
      description: 'Run `path` helpers against simulated `__filename` and `__dirname` right in the browser.',
      mode: 'node',
      entry: 'app.js',
      code: `const path = require('path');
console.log('File:', __filename);
console.log('Dir:', __dirname);
console.log('Basename:', path.basename(__filename));
console.log('Joined:', path.join(__dirname, 'public', 'index.html'));`,
    },
  },
  {
    slug: 'using-npm-packages-with-express',
    order: 69,
    part: 'backend',
    title: 'Using npm Packages in Node.js (with Express)',
    pages: 'pp. 215–217',
    summary:
      'Initialize a Node project with `npm init -y`, install Express, run a server in normal and native `--watch` mode, and uninstall packages cleanly.',
    relatedDays: [35, 55],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Initialize a project directory with `package.json` using `npm init -y`.',
      'Explain the roles of `package.json`, `package-lock.json`, and `node_modules/`.',
      'Install Express, create a minimal server in `app.js`, and run it with `node` and `node --watch`.',
      'Remove an unused dependency cleanly using `npm uninstall`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'One of Node’s biggest strengths is npm’s vast package library. Let’s walk through the full lifecycle of a real package using **Express** (a lightweight web framework we will dive into deeply in a later topic).',
      },
      { type: 'h3', text: 'Step 1: Initialize the Project Folder' },
      {
        type: 'code',
        label: 'Initialize project (Terminal)',
        language: 'bash',
        source: `mkdir my-npm-app
cd my-npm-app
npm init -y`,
        output: `Wrote to /workspace/my-npm-app/package.json:
{
  "name": "my-npm-app",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": { "test": "echo \\"Error: no test specified\\" && exit 1" }
}`,
        explanation:
          'The `-y` flag accepts default answers and generates `package.json`, the manifest that records your project metadata, scripts, and dependencies.',
      },
      { type: 'h3', text: 'Step 2: Install Express' },
      {
        type: 'code',
        label: 'Install package (Terminal)',
        language: 'bash',
        source: `npm install express`,
        output: `added 68 packages, and audited 69 packages in 2s
found 0 vulnerabilities`,
        explanation:
          '`npm install express` downloads Express and its sub-dependencies into `node_modules/`, records `"express"` inside `package.json`, and writes exact resolved versions to `package-lock.json`.',
      },
      {
        type: 'code',
        label: 'Resulting package.json (Excerpt)',
        language: 'json',
        source: `{
  "name": "my-npm-app",
  "version": "1.0.0",
  "main": "app.js",
  "scripts": {
    "start": "node app.js",
    "dev": "node --watch app.js"
  },
  "dependencies": {
    "express": "^5.1.0"
  }
}`,
        output: `Manifest updated: express added under "dependencies"`,
        explanation:
          'Anyone cloning your repository only needs `package.json` and `package-lock.json`. Running `npm install` recreates `node_modules/` identically without committing thousands of package files to Git.',
      },
      { type: 'h3', text: 'Step 3: Create `app.js` and Write a Server' },
      {
        type: 'note',
        label: 'Windows Terminal Tip',
        text: 'On macOS/Linux you can create an empty file with `touch app.js`. On Windows PowerShell, use `New-Item app.js` or simply create `app.js` inside your code editor.',
      },
      {
        type: 'code',
        label: 'app.js (Runnable Express Server)',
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
        output: `Server is running at http://localhost:3000
GET / -> 200 OK
Hello from Express!`,
        explanation:
          'After installing Express, `require("express")` loads the third-party package from `node_modules/`. `app.get("/")` replies to home-page GET requests, and `app.listen(3000)` starts listening for incoming HTTP traffic.',
        run: {
          mode: 'node',
          entry: 'app.js',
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
      { type: 'h3', text: 'Step 4 & 5: Run Normally or with Native Watch Mode' },
      {
        type: 'code',
        label: 'Start server & auto-restart (Terminal)',
        language: 'bash',
        source: `node app.js
# Or restart automatically whenever you save a file (Node 18+):
node --watch app.js`,
        output: `Server is running at http://localhost:3000`,
        explanation:
          'Node 18+ ships built-in watch mode (`--watch`), eliminating the need for external restart tools like `nodemon` during simple local development. Stop a running server anytime with `Ctrl + C`.',
      },
      { type: 'h3', text: 'Step 6: Remove an Unused Package' },
      {
        type: 'code',
        label: 'Uninstall package (Terminal)',
        language: 'bash',
        source: `npm uninstall express`,
        output: `removed 68 packages, and audited 1 package in 1s`,
        explanation:
          '`npm uninstall` deletes the package and any orphaned sub-dependencies from `node_modules/` and removes the entry from `package.json` and `package-lock.json`.',
      },
    ],
    mistakes: [
      {
        wrong: `// Running require('express') without listing or installing it
const express = require('express');
// Error: Cannot find module 'express'`,
        right: `// Initialize package.json and install first in your terminal:
//   npm init -y && npm install express
const express = require('express');
const app = express();`,
        why: 'Third-party packages are not built into Node.js. Always run `npm install <package>` inside the project folder that contains `package.json`.',
        language: 'js',
      },
      {
        wrong: `// Forgetting to restart node app.js after editing a route
app.get('/', (req, res) => res.send('Updated message'));`,
        right: `// Run with built-in watch mode during development:
//   node --watch app.js
app.get('/', (req, res) => res.send('Updated message'));`,
        why: 'Plain `node app.js` loads your code into memory once at startup. Saving changes has no effect until you restart the process or use `--watch`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always add `node_modules/` to `.gitignore` and commit `package.json` plus `package-lock.json`.',
      'Add `"start": "node app.js"` and `"dev": "node --watch app.js"` to `package.json` scripts.',
      'Check `node -v` if `--watch` is unrecognized — upgrade to Node 20/22 LTS.',
      'Uninstall packages you stop using (`npm uninstall <pkg>`) to keep installs fast and attack surface small.',
    ],
    practice: [
      {
        title: 'Add a Second Route & Greeting',
        prompt:
          'Modify the Express server to keep `GET /` returning `"Hello from Express!"` and add `GET /status` returning `{ ok: true, framework: "express" }` as JSON.',
        hint: 'Use `res.json({ ok: true, framework: "express" })` inside a second `app.get("/status", ...)` handler.',
        solution: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.get('/status', (req, res) => {
  res.json({ ok: true, framework: 'express' });
});

app.listen(3000, () => {
  console.log('Server is running at http://localhost:3000');
});`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which command creates a default `package.json` without asking interactive prompts?',
        options: ['npm start -y', 'npm init -y', 'node --init', 'npm install --json'],
        correct: 1,
        explanation:
          '`npm init -y` accepts default values and immediately writes `package.json` in the current folder.',
      },
      {
        question: 'Which folder should normally be excluded from Git using `.gitignore`?',
        options: ['src/', 'public/', 'node_modules/', 'routes/'],
        correct: 2,
        explanation:
          '`node_modules/` can hold thousands of files and is deterministically restored anytime by running `npm install` from `package.json` and `package-lock.json`.',
      },
    ],
    revisionNotes: [
      '`npm init -y` initializes `package.json` to track project metadata, scripts, and dependencies.',
      '`npm install <pkg>` updates `node_modules/`, `package.json`, and `package-lock.json`.',
      'Use `node --watch app.js` (Node 18+) to auto-restart when files change.',
      'Use `npm uninstall <pkg>` to cleanly remove packages you no longer need.',
    ],
    sandbox: {
      title: 'Test Your First Express App Live',
      description: 'Click Run, then send `GET /` (or add `/hello`) inside the HTTP Tester.',
      mode: 'node',
      entry: 'app.js',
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
    summary:
      'Build a working HTTP server from scratch using only Node’s built-in `http` module, set status codes and headers, and inspect requests manually.',
    relatedDays: [53],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Create a zero-dependency web server with Node’s built-in `http.createServer()`.',
      'Set HTTP status codes and `Content-Type` headers before ending a response.',
      'Bind a server to a port with `server.listen()` and read the incoming `req.url` and `req.method`.',
      'Appreciate why manual `if/else` routing quickly motivates frameworks like Express.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Before using any third-party framework, build a bare-bones server using Node’s built-in **`http` module**. Seeing how raw requests (`req`) and responses (`res`) work makes Express and every backend framework click instantly.',
      },
      { type: 'h3', text: 'Step 1: Project Setup' },
      {
        type: 'code',
        label: 'Create project folder & file (Terminal)',
        language: 'bash',
        source: `mkdir my-node-app
cd my-node-app
npm init -y
# On macOS/Linux: touch app.js (on Windows PowerShell: New-Item app.js)`,
        output: `Created my-node-app/package.json and ready for app.js`,
        explanation:
          'No `npm install` step is needed here because `http` is a core module shipped inside Node.js itself.',
      },
      { type: 'h3', text: 'Step 2: Write a Raw HTTP Server' },
      {
        type: 'code',
        label: 'app.js (Hello, World! HTTP Server)',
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
        output: `Server running at http://localhost:3000/
GET / -> 200 OK
Hello, World!
`,
        explanation:
          '`createServer` accepts a callback that runs on every incoming request. You assign a status code (`200`), declare the response format with `Content-Type`, and send the body plus finish the connection using `res.end()`.',
        run: {
          mode: 'node',
          entry: 'app.js',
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
      { type: 'h3', text: 'Step 3: Inspecting Routes Manually' },
      {
        type: 'p',
        text: 'Try handling multiple paths with raw `http` — notice how you must check `req.method`, `req.path`/`req.url`, headers, and JSON serialization by hand:',
      },
      {
        type: 'code',
        label: 'manual-routes.js (Runnable Raw Routing)',
        language: 'js',
        source: `const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/health' && req.method === 'GET') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ status: 'ok', uptime: 'healthy' }));
    return;
  }

  if (req.url === '/' && req.method === 'GET') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Home page via raw http module');
    return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain');
  res.end('404 Not Found');
});

server.listen(3000, () => {
  console.log('Raw router listening on http://localhost:3000/');
});`,
        output: `Raw router listening on http://localhost:3000/
GET /health -> 200 OK
{"status":"ok","uptime":"healthy"}`,
        explanation:
          'Every branch calls `return` after `res.end()` so execution does not fall through and overwrite the response with the 404 block. Express automates this exact branching plus headers and JSON formatting.',
        run: {
          mode: 'node',
          entry: 'manual-routes.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/health',
          code: `const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/health' && req.method === 'GET') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ status: 'ok', uptime: 'healthy' }));
    return;
  }

  if (req.url === '/' && req.method === 'GET') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'text/plain');
    res.end('Home page via raw http module');
    return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain');
  res.end('404 Not Found');
});

server.listen(3000, () => {
  console.log('Raw router listening on http://localhost:3000/');
});`,
        },
      },
      { type: 'h3', text: 'Step 4: Run Locally' },
      {
        type: 'code',
        label: 'Launch server (Terminal)',
        language: 'bash',
        source: `node app.js`,
        output: `Server running at http://localhost:3000/`,
        explanation:
          'Visit `http://localhost:3000` in your browser to see `Hello, World!`. The process stays alive waiting for requests until you press `Ctrl + C`.',
      },
    ],
    mistakes: [
      {
        wrong: `const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  // Forgot res.end()!
});`,
        right: `const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Done!');
});`,
        why: 'Without calling `res.end()`, the client waits forever because Node never signals that the HTTP response is complete.',
        language: 'js',
      },
      {
        wrong: `if (req.url === '/') {
  res.end('Home');
}
res.statusCode = 404;
res.end('Not Found');`,
        right: `if (req.url === '/') {
  res.end('Home');
  return;
}
res.statusCode = 404;
res.end('Not Found');`,
        why: 'Sending a response does not exit the callback automatically. Add `return` so later code does not try to write headers or body a second time.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always set `res.statusCode` and `Content-Type` header before calling `res.end()`.',
      'Return immediately after sending a response branch to prevent double-response bugs.',
      'Use `process.env.PORT || 3000` in real apps so hosting platforms can inject their assigned port.',
      'Reach for Express (or Fastify) once you have more than a couple of routes or need JSON body parsing and middleware.',
    ],
    practice: [
      {
        title: 'Add a `/time` JSON Endpoint',
        prompt:
          'Extend the raw `http` server so `GET /time` replies with `200`, `Content-Type: application/json`, and `{ now: new Date().toISOString() }`. All other URLs should return `404`.',
        hint: 'Use `JSON.stringify({ now: new Date().toISOString() })` inside `res.end()` and remember to `return`.',
        solution: `const http = require('http');

const server = http.createServer((req, res) => {
  if (req.url === '/time' && req.method === 'GET') {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ now: new Date().toISOString() }));
    return;
  }
  res.statusCode = 404;
  res.setHeader('Content-Type', 'text/plain');
  res.end('Not Found');
});

server.listen(3000, () => console.log('Listening on 3000'));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which method finalizes and sends the response body in Node’s built-in `http` module?',
        options: ['res.finish()', 'res.end()', 'res.close()', 'server.send()'],
        correct: 1,
        explanation:
          '`res.end()` signals to the server and client that all response headers and body bytes have been sent.',
      },
      {
        question: 'Which header tells a client that the raw response body is JSON?',
        options: [
          'Accept: plain',
          'Content-Type: application/json',
          'X-Body: json-string',
          'Data-Format: object',
        ],
        correct: 1,
        explanation:
          'Setting `Content-Type` to `application/json` lets browsers, `fetch()`, and API clients parse the payload properly.',
      },
    ],
    revisionNotes: [
      'Node’s core `http` module creates servers without external packages.',
      '`http.createServer((req, res) => { ... })` runs once per HTTP request.',
      'Always set status code + `Content-Type`, call `res.end()`, and `return` after handling a branch.',
      '`server.listen(port, callback)` binds the server to a port and keeps the event loop active.',
    ],
    sandbox: {
      title: 'Run Built-in `http.createServer`',
      description: 'Send requests to `/` or edit the code to check `req.url` and `req.method` in the HTTP Tester!',
      mode: 'node',
      entry: 'app.js',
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
    summary:
      'Keep server code clean and reusable by mastering the three module categories in Node.js: Core built-ins, Local project files, and Third-party npm packages.',
    relatedDays: [53],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Classify Node.js modules as Core, Local, or Third-party.',
      'Read files and emit custom events using built-in modules (`fs`, `path`, `events`).',
      'Export functions from a local file with `module.exports` and load them via `require("./...")`.',
      'Distinguish bare package specifiers (`"express"`) from relative local paths (`"./math"`).',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Putting an entire backend inside one 1,000-line file becomes unreadable quickly. **Modules** break your application into focused, reusable files where each file exports only what other files need. Node.js organizes modules into three categories:',
      },
      { type: 'h3', text: '1. Core Modules (Built In)' },
      {
        type: 'p',
        text: 'Core modules ship directly with Node.js — zero installation required. Common examples include `fs` (files), `path` (OS-safe paths), `http` (servers), `url` (URL parsing), and `events` (custom event emitters).',
      },
      {
        type: 'code',
        label: 'core-fs.js (Core Module: fs)',
        language: 'js',
        source: `const fs = require('fs');
const data = fs.readFileSync('file.txt', 'utf8');
console.log(data);`,
        output: `Hello from virtual file.txt!
This file lives inside the isolated Node.js Worker filesystem.`,
        explanation:
          'Passing `"fs"` with no `./` prefix tells Node.js to load its built-in file system module. Passing `"utf8"` decodes the file into a readable string instead of raw binary bytes.',
        run: {
          mode: 'node',
          entry: 'core-fs.js',
          code: `const fs = require('fs');
const data = fs.readFileSync('file.txt', 'utf8');
console.log(data);`,
        },
      },
      {
        type: 'code',
        label: 'core-events.js (Core Modules: path & events)',
        language: 'js',
        source: `const path = require('path');
const { EventEmitter } = require('events');

const bus = new EventEmitter();
bus.on('uploaded', (name) => {
  console.log('Saved file with ext:', path.extname(name));
});

bus.emit('uploaded', 'report-final.csv');`,
        output: `Saved file with ext: .csv`,
        explanation:
          'Notice how you can destructure `{ EventEmitter }` straight from `require("events")`. The Worker supports `fs`, `path`, `http`, `url`, and `events` out of the box.',
        run: {
          mode: 'node',
          entry: 'core-events.js',
          code: `const path = require('path');
const { EventEmitter } = require('events');

const bus = new EventEmitter();
bus.on('uploaded', (name) => {
  console.log('Saved file with ext:', path.extname(name));
});

bus.emit('uploaded', 'report-final.csv');`,
        },
      },
      { type: 'h3', text: '2. Local Modules (Your Own Files)' },
      {
        type: 'p',
        text: 'Any helper file you author becomes a local module. Export functions or objects using `module.exports`, then load them from another file using a **relative path** starting with `./` or `../`.',
      },
      {
        type: 'code',
        label: 'math.js + app.js (Multi-File Local Module)',
        language: 'js',
        source: `// math.js
function add(a, b) {
  return a + b;
}

module.exports = { add };

// app.js
const math = require('./math');
console.log(math.add(5, 3));`,
        output: `8`,
        explanation:
          'Leaving out `.js` in `require("./math")` works automatically in CommonJS. The `./` prefix is mandatory — without it, Node looks inside `node_modules/` instead of your folder.',
        run: {
          mode: 'node',
          entry: 'app.js',
          files: {
            'math.js': `function add(a, b) {
  return a + b;
}

module.exports = { add };`,
          },
          code: `const math = require('./math');
console.log(math.add(5, 3));`,
        },
      },
      { type: 'h3', text: '3. Third-Party Modules (npm Packages)' },
      {
        type: 'p',
        text: 'Packages installed via `npm install` (such as `express` or `lodash`) are loaded by their package name without `./`.',
      },
      {
        type: 'code',
        label: 'third-party-express.js (After: npm install express)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.listen(3000, () => {
  console.log('Express module listening on port 3000');
});`,
        output: `Express module listening on port 3000
GET / -> 200 OK
Hello World`,
        explanation:
          'Because `"express"` has no `./` prefix and is not a core module, Node searches upward through `node_modules/` directories until it finds the installed package.',
        run: {
          mode: 'node',
          entry: 'third-party-express.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/',
          code: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello World');
});

app.listen(3000, () => {
  console.log('Express module listening on port 3000');
});`,
        },
      },
      { type: 'h3', text: 'Quick Takeaway' },
      {
        type: 'list',
        items: [
          '**Core**: built in (`fs`, `path`, `http`, `events`) — no install needed.',
          '**Local**: your files — export via `module.exports`, import with `./` or `../`.',
          '**Third-party**: installed via npm (`express`) — imported by bare package name.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Missing ./ prefix when importing your own file
const math = require('math');`,
        right: `// Include ./ for local project modules
const math = require('./math');`,
        why: 'Without `./` or `../`, Node treats `"math"` as a core or npm module and throws `Cannot find module \'math\'`.',
        language: 'js',
      },
      {
        wrong: `// Reassigning exports directly breaks CommonJS export
exports = { add };`,
        right: `// Reassign module.exports (or attach properties to exports)
module.exports = { add };`,
        why: 'Node returns `module.exports`, not the local `exports` alias. Overwriting `exports` detaches it from `module.exports`, leaving callers with `{}`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Give each module a single clear responsibility (e.g., `routes/`, `services/`, `utils/`).',
      'Prefer `module.exports = { ... }` for exporting multiple named helpers cleanly.',
      'Use destructuring on import (`const { add } = require("./math")`) so dependencies stay obvious at the top of each file.',
      'Avoid circular imports where file A requires file B while file B requires file A.',
    ],
    practice: [
      {
        title: 'Add `multiply` and `subtract` to `math.js`',
        prompt:
          'Expand `math.js` in the sandbox to export `add`, `subtract`, and `multiply`. Destructure all three inside `app.js` and log the results.',
        hint: 'Use `module.exports = { add, subtract, multiply }` and `const { add, subtract, multiply } = require("./math")`.',
        solution: `// math.js
function add(a, b) { return a + b; }
function subtract(a, b) { return a - b; }
function multiply(a, b) { return a * b; }
module.exports = { add, subtract, multiply };

// app.js
const { add, subtract, multiply } = require('./math');
console.log(add(8, 3), subtract(8, 3), multiply(8, 3));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'How does Node resolve `require("./helpers/format")`?',
        options: [
          'As a core module inside Node.js',
          'As a package inside `node_modules/`',
          'As a local file relative to the current file’s directory',
          'By downloading it from the internet',
        ],
        correct: 2,
        explanation:
          'Any specifier starting with `./` or `../` is resolved as a local file module relative to the importing file.',
      },
      {
        question: 'Which statement correctly exports a single object containing `add` and `sub` in CommonJS?',
        options: [
          'exports = { add, sub };',
          'module.exports = { add, sub };',
          'return { add, sub };',
          'module.export({ add, sub });',
        ],
        correct: 1,
        explanation:
          'CommonJS always exposes the value stored on `module.exports`. Overwriting the `exports` variable directly breaks the reference.',
      },
    ],
    revisionNotes: [
      'Three module types: Core (`fs`, `http`, `path`, `events`), Local (`./file`), and Third-party (`express`).',
      'CommonJS exports with `module.exports` and imports with `require()`.',
      'Relative prefixes (`./`, `../`) distinguish your files from core or npm modules.',
    ],
    sandbox: {
      title: 'Multi-File Local Module Demo',
      description: 'Switch between `app.js` and `math.js` tabs, edit `add()`, and click Run!',
      mode: 'node',
      entry: 'app.js',
      files: {
        'math.js': `function add(a, b) {
  return a + b;
}
module.exports = { add };`,
      },
      code: `const math = require('./math');
console.log('math.add(5, 3) =', math.add(5, 3));

const fs = require('fs');
console.log('file.txt ->', fs.readFileSync('file.txt', 'utf8'));`,
    },
  },
  {
    slug: 'es6-modules-vs-commonjs',
    order: 72,
    part: 'backend',
    title: 'ES6 Modules vs CommonJS in Node.js',
    pages: 'pp. 223–225',
    summary:
      'Compare CommonJS (`require` / `module.exports`) and ES6 Modules (`import` / `export`) side by side, including file extensions, top-level `await`, and interop.',
    relatedDays: [53],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Write equivalent local modules in both CommonJS and ES6 Module syntax.',
      'Enable ES6 Modules in Node.js using either `.mjs` or `"type": "module"` in `package.json`.',
      'Compare CJS vs ESM loading behavior, top-level `await`, and frontend/backend reuse.',
      'Avoid the most common pitfalls when mixing CommonJS and ES6 Modules.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Node.js supports two module formats: **CommonJS (CJS)** — its historic default — and **ES6 Modules (ESM)** — the official JavaScript standard shared with browsers and modern frameworks.',
      },
      { type: 'h3', text: '1. CommonJS (CJS)' },
      {
        type: 'list',
        items: [
          'File extension: `.js` (default when `package.json` omits `"type"`).',
          'Import syntax: `require("./math")`.',
          'Export syntax: `module.exports = ...` or `exports.name = ...`.',
        ],
      },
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
console.log('CJS:', math.add(2, 3));`,
        output: `CJS: 5`,
        explanation:
          'CommonJS loads modules synchronously at runtime, so `require()` can even be called conditionally inside functions or `if` blocks.',
        run: {
          mode: 'node',
          entry: 'app.js',
          files: {
            'math.js': `function add(a, b) {
  return a + b;
}
module.exports = { add };`,
          },
          code: `const math = require('./math');
console.log('CJS:', math.add(2, 3));`,
        },
      },
      { type: 'h3', text: '2. ES6 Modules (ESM)' },
      {
        type: 'list',
        items: [
          'File extension: `.mjs`, or plain `.js` when `package.json` sets `"type": "module"`.',
          'Import syntax: `import { add } from "./math.mjs"` (include the extension!).',
          'Export syntax: named `export` and/or `export default`.',
        ],
      },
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
console.log('ESM:', add(2, 3));`,
        output: `ESM: 5`,
        explanation:
          'ES6 Modules use static `import` / `export` declarations analyzed before execution. Note that Node.js requires the explicit `.mjs` or `.js` file extension on relative ESM imports.',
        run: {
          mode: 'node',
          entry: 'app.mjs',
          files: {
            'math.mjs': `export function add(a, b) {
  return a + b;
}`,
          },
          code: `import { add } from './math.mjs';
console.log('ESM:', add(2, 3));`,
        },
      },
      { type: 'h3', text: 'Side-by-Side Comparison' },
      {
        type: 'table',
        columns: ['Feature', 'CommonJS (CJS)', 'ES6 Modules (ESM)'],
        rows: [
          ['Syntax', '`require`, `module.exports`', '`import`, `export`'],
          ['File extension', '`.js` (or `.cjs`)', '`.mjs` or `.js` with `"type": "module"`'],
          ['Loading style', 'Synchronous', 'Asynchronous & statically analyzed'],
          ['Node support', 'Default historically', 'Native in modern Node.js (14+)'],
          ['Top-level `await`', 'Not supported', 'Supported'],
          ['Where used', 'Traditional Node.js packages', 'Both browsers and modern backends'],
        ],
      },
      { type: 'h3', text: 'Choosing a System & Mixing CJS with ESM' },
      {
        type: 'list',
        items: [
          'Pick **ESM** for greenfield projects so backend utilities match browser JavaScript and support top-level `await`.',
          'Keep **CommonJS** when maintaining existing CJS codebases or older tools expecting `require()`.',
          'Be careful when mixing: traditionally you cannot `require()` an ESM file (modern Node 22+ adds support for synchronous graphs, while async top-level `await` modules still require `import()`). Conversely, importing a CJS package from ESM works reliably via a default import (`import pkg from "pkg"`).',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Omitting the file extension in a real Node.js ESM import
import { add } from './math';`,
        right: `// Include the exact extension in ESM relative imports
import { add } from './math.mjs';`,
        why: 'Unlike CommonJS, Node’s native ES module loader does not guess `.js` or `.mjs` extensions on relative imports — omitting the extension throws `ERR_MODULE_NOT_FOUND`.',
        language: 'js',
      },
      {
        wrong: `// Mixing require and export in the same file
export function greet() { return 'hi'; }
const fs = require('fs');`,
        right: `// Pick one module syntax consistently per file
import fs from 'node:fs';
export function greet() { return 'hi'; }`,
        why: 'A file is parsed as either CommonJS or ESM, never both at once.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Choose one module system per project and declare it explicitly (`"type": "module"` or `"type": "commonjs"`) in `package.json`.',
      'Always include file extensions on relative ESM imports (`./math.js` or `./math.mjs`).',
      'Use `node:` prefixes (`import fs from "node:fs"`) so built-in imports are unmistakable.',
      'Prefer named exports (`export function ...`) for helper libraries so refactors and tree-shaking stay crisp.',
    ],
    practice: [
      {
        title: 'Convert a Helper to ESM Default + Named Exports',
        prompt:
          'Write `format.mjs` exporting a default function `titleCase(text)` and a named constant `SEP = " | "`. Import both in `app.mjs` and print `"Node | Express"`.',
        hint: 'Use `import titleCase, { SEP } from "./format.mjs"` (or import separately in the Worker).',
        solution: `// format.mjs
export const SEP = ' | ';
export default function titleCase(word) {
  return word[0].toUpperCase() + word.slice(1).toLowerCase();
}

// app.mjs
import titleCase from './format.mjs';
import { SEP } from './format.mjs';
console.log(titleCase('node') + SEP + titleCase('express'));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which `package.json` field lets `.js` files use `import` and `export` in Node.js?',
        options: [
          '"syntax": "es6"',
          '"type": "module"',
          '"modules": true',
          '"loader": "import"',
        ],
        correct: 1,
        explanation:
          'Setting `"type": "module"` in `package.json` switches `.js` files in that package from CommonJS to ES6 Modules.',
      },
      {
        question: 'Which module format supports top-level `await` out of the box?',
        options: ['CommonJS only', 'ES6 Modules only', 'Neither', 'Only JSON files'],
        correct: 1,
        explanation:
          'ES6 Modules load asynchronously and natively allow `await` at the top level of a module without wrapping it in an `async` function.',
      },
    ],
    revisionNotes: [
      'CommonJS uses `.js`, `require()`, and `module.exports`; it loads synchronously.',
      'ESM uses `.mjs` (or `.js` + `"type": "module"`), `import`, and `export`; it supports top-level `await`.',
      'Always include file extensions on relative ESM imports.',
      'Stick to one module system consistently across each project.',
    ],
    sandbox: {
      title: 'Run ES6 Module Import/Export Demo',
      description: 'Inspect both `app.mjs` and `math.mjs` tabs, try adding a new export, and click Run.',
      mode: 'node',
      entry: 'app.mjs',
      files: {
        'math.mjs': `export function add(a, b) {
  return a + b;
}`,
      },
      code: `import { add } from './math.mjs';
console.log('ESM add(2, 3) =', add(2, 3));`,
    },
  },
  {
    slug: 'nodejs-wrapper-function-special-variables',
    order: 73,
    part: 'backend',
    title: 'Node.js Wrapper Function and Special Variables',
    pages: 'pp. 226–228',
    summary:
      'Learn how Node wraps every CommonJS file in a private function, isolating scope and injecting `exports`, `require`, `module`, `__filename`, and `__dirname`.',
    relatedDays: [53],
    difficulty: 'Intermediate',
    readMinutes: 6,
    objectives: [
      'Recognize the five parameters of Node’s CommonJS Module Wrapper Function.',
      'Use `__filename` and `__dirname` to print and construct accurate file paths.',
      'Explain how the wrapper prevents top-level variables from leaking into global scope.',
      'Know the ESM equivalent (`import.meta.url`) when working with ES6 Modules.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Ever wondered how `require`, `module`, and `__dirname` appear inside every CommonJS file without you declaring them — or why two files can both declare `const count = 0` without clashing? Before executing a `.js` CommonJS file, Node.js silently wraps its contents inside a function:',
      },
      {
        type: 'code',
        label: 'Module Wrapper Function (Conceptual Blueprint)',
        language: 'js',
        source: `(function(exports, require, module, __filename, __dirname) {
  // Your entire file code executes inside this private scope
  const secret = 'only visible inside this file';
  console.log('Inside wrapper:', __filename);
});`,
        output: `Inside wrapper: /workspace/project/wrapper-demo.js`,
        explanation:
          'This wrapper turns every file into its own isolated function scope. Variables declared with `const`, `let`, or `var` stay local to that file unless explicitly exported through `module.exports`.',
        run: {
          mode: 'node',
          entry: 'wrapper-demo.js',
          code: `const secret = 'only visible inside this file';
console.log('Inside wrapper:', __filename);`,
        },
      },
      { type: 'h3', text: 'The Five Injected Special Variables' },
      {
        type: 'list',
        items: [
          '`__filename`: absolute path to the currently running file (e.g., `/workspace/project/app.js`).',
          '`__dirname`: absolute path to the folder containing that file (e.g., `/workspace/project`).',
          '`exports` & `module.exports`: hooks used to expose functions, objects, or classes to importers.',
          '`require`: the helper function that loads core, local, and npm modules.',
          '`module`: an object describing the current file (its `id`, `filename`, `exports`, and loaded state).',
        ],
      },
      {
        type: 'code',
        label: 'test.js (Runnable Special Variables Check)',
        language: 'js',
        source: `console.log('Filename:', __filename);
console.log('Directory:', __dirname);`,
        output: `Filename: /workspace/project/test.js
Directory: /workspace/project`,
        explanation:
          'Notice how `__dirname` never includes a trailing slash or the filename itself, making it safe to pass straight into `path.join(__dirname, "file.txt")`.',
        run: {
          mode: 'node',
          entry: 'test.js',
          code: `console.log('Filename:', __filename);
console.log('Directory:', __dirname);`,
        },
      },
      {
        type: 'code',
        label: 'isolation.js (Private Scope Proof)',
        language: 'js',
        source: `// helper.js sets its own local "apiVersion"
const helper = require('./helper');
const apiVersion = 'app-v2';

console.log('App local:', apiVersion);
console.log('Helper exported:', helper.apiVersion);`,
        output: `App local: app-v2
Helper exported: helper-v1`,
        explanation:
          'Even though both files declare `const apiVersion`, the module wrapper isolates each file’s scope so neither variable collides with or overwrites the other.',
        run: {
          mode: 'node',
          entry: 'isolation.js',
          files: {
            'helper.js': `const apiVersion = 'helper-v1';
module.exports = { apiVersion };`,
          },
          code: `const helper = require('./helper');
const apiVersion = 'app-v2';

console.log('App local:', apiVersion);
console.log('Helper exported:', helper.apiVersion);`,
        },
      },
      {
        type: 'note',
        label: 'What About ES6 Modules?',
        text: 'ES Modules (`.mjs` or `"type": "module"`) do **not** use the CommonJS wrapper, so `__filename` and `__dirname` are undefined there. In Node 20.11+, use `import.meta.filename` and `import.meta.dirname` (or `fileURLToPath(import.meta.url)` in older Node versions).',
      },
      { type: 'h3', text: 'Why This Matters' },
      {
        type: 'list',
        items: [
          'Zero accidental global scope pollution across files.',
          'Reliable absolute paths via `__dirname` even when a script is launched from a different working directory.',
          'Clean, predictable CommonJS imports and exports.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Relying on relative "./config.json" when running node from another folder
const cfg = fs.readFileSync('config.json', 'utf8');`,
        right: `// Anchor paths to the file's directory using __dirname
const path = require('path');
const cfg = fs.readFileSync(path.join(__dirname, 'config.json'), 'utf8');`,
        why: 'Relative `fs` paths resolve from the terminal’s current working directory, not the script’s folder. Anchoring to `__dirname` works no matter where you launch `node`.',
        language: 'js',
      },
      {
        wrong: `// Using __dirname directly inside an ES Module (.mjs)
import fs from 'node:fs';
console.log(__dirname); // ReferenceError`,
        right: `// Use import.meta.dirname in modern ES Modules (Node 20.11+)
console.log(import.meta.dirname);`,
        why: 'The CommonJS wrapper function only runs for CommonJS modules; ESM provides metadata on `import.meta` instead.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Combine `path.join(__dirname, ...)` whenever reading data files bundled next to your code.',
      'Never attach values to `globalThis` just to share data between modules — export them explicitly.',
      'Inspect `module` metadata when debugging unexpected caching or path resolution issues.',
      'Use `import.meta.dirname` / `import.meta.filename` inside ES Modules (Node 20.11+).',
    ],
    practice: [
      {
        title: 'Prove Module Scope Isolation',
        prompt:
          'Create `counter.js` with a private `let count = 0` variable and exported `inc()` function. In `app.js`, declare your own `const count = 999`, call `counter.inc()` twice, and log both values to confirm they never collide.',
        hint: 'Export `{ inc }` from `counter.js` where `inc` increments and returns the private `count`.',
        solution: `// counter.js
let count = 0;
function inc() {
  count += 1;
  return count;
}
module.exports = { inc };

// app.js
const counter = require('./counter');
const count = 999;
console.log('counter.inc() #1:', counter.inc());
console.log('counter.inc() #2:', counter.inc());
console.log('app local count:', count);`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which five arguments does Node.js pass into the CommonJS Module Wrapper Function?',
        options: [
          'window, document, fetch, console, process',
          'exports, require, module, __filename, __dirname',
          'req, res, next, err, app',
          'import, export, default, path, fs',
        ],
        correct: 1,
        explanation:
          'Node wraps CommonJS code in `(function(exports, require, module, __filename, __dirname) { ... })`.',
      },
      {
        question: 'What does `__dirname` represent inside `/workspace/project/test.js`?',
        options: [
          '/workspace/project/test.js',
          'test.js',
          '/workspace/project',
          '/',
        ],
        correct: 2,
        explanation:
          '`__dirname` holds the absolute directory path containing the current file, without the filename itself.',
      },
    ],
    revisionNotes: [
      'Every CommonJS file runs inside `(function(exports, require, module, __filename, __dirname) { ... })`.',
      'The wrapper gives every file its own private scope (no global leaks).',
      '`__filename` = full path of current file; `__dirname` = full path of its parent folder.',
      'ES Modules omit `__filename`/`__dirname` and use `import.meta.filename` / `import.meta.dirname` instead.',
    ],
    sandbox: {
      title: 'Inspect `__filename` & `__dirname`',
      description: 'Run `test.js` inside the simulated Node.js module wrapper and inspect `path.join(__dirname, "file.txt")`.',
      mode: 'node',
      entry: 'test.js',
      code: `const path = require('path');
console.log('Filename:', __filename);
console.log('Directory:', __dirname);
console.log('Target file:', path.join(__dirname, 'file.txt'));`,
    },
  },
  {
    slug: 'intro-to-expressjs',
    order: 74,
    part: 'backend',
    title: 'Introduction to Express.js',
    pages: 'pp. 249–250',
    summary:
      'See why Express.js is the go-to minimalist web framework for Node.js, trace the HTTP request/response flow, and run your first middleware-powered Express app.',
    relatedDays: [55],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Explain how Express.js reduces boilerplate compared to Node’s raw `http` module.',
      'Trace an HTTP request through middleware, route handler, database layer, and response.',
      'Identify the roles of `express()`, `app.use()`, `app.get()`, and `app.listen()`.',
      'Run a live Express server with custom logging middleware inside the browser Worker.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**Express.js** is a fast, unopinionated, and minimalist web framework built on top of Node.js. Rather than forcing a rigid folder layout, it hands you clean primitives for routing, middleware, headers, and JSON responses so you can ship APIs and web apps quickly.',
      },
      {
        type: 'diagram',
        id: 'http-flow',
        caption: 'Request/response flow through client, Express middleware, route handler, and MongoDB.',
      },
      { type: 'h3', text: 'Raw Node.js `http` vs Express.js' },
      {
        type: 'table',
        columns: ['Task', 'Raw Node.js `http`', 'Express.js'],
        rows: [
          ['Routing URLs & methods', 'Manual `if (req.url === ... && req.method === ...)`', 'Declarative `app.get()`, `app.post()`, `:id` params'],
          ['Middleware pipeline', 'Build your own chaining function', 'Built-in `app.use((req, res, next) => ...)`'],
          ['Parsing JSON bodies', 'Read stream chunks + `JSON.parse`', 'One-liner `app.use(express.json())`'],
          ['Static assets', 'Manually read files & detect MIME types', '`express.static("public")`'],
          ['JSON responses', 'Set header + `JSON.stringify` + `res.end`', '`res.status(200).json(data)`'],
        ],
      },
      { type: 'h3', text: 'Where Express Shines' },
      {
        type: 'list',
        items: [
          'REST and JSON APIs for web, mobile, and single-page apps.',
          'Server-rendered web applications using template engines.',
          'BFF (Backend-for-Frontend) layers aggregating internal microservices.',
          'Rapid prototypes and production Node services with rich middleware ecosystems.',
        ],
      },
      { type: 'h3', text: 'Install Express' },
      {
        type: 'code',
        label: 'Install Express (Terminal)',
        language: 'bash',
        source: `npm install express`,
        output: `added 68 packages, and audited 69 packages in 2s`,
        explanation:
          'Install Express inside any folder that already has a `package.json` created with `npm init -y`.',
      },
      { type: 'h3', text: 'Your First Express App' },
      {
        type: 'code',
        label: 'app.js (Minimal Express Server)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from Express!');
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});`,
        output: `Server is running on port 3000
GET / -> 200 OK
Hello from Express!`,
        explanation:
          '`express()` builds the application instance, `app.get()` registers a handler for GET requests to `/`, and `app.listen()` starts accepting HTTP connections on port 3000.',
        run: {
          mode: 'node',
          entry: 'app.js',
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
      { type: 'h3', text: 'Adding Middleware with `app.use()`' },
      {
        type: 'p',
        text: 'Middleware functions run **between** the incoming request and your route handler. They can log traffic, attach headers, verify auth tokens, or parse JSON — then call `next()` to pass control downstream. Our built-in Node Worker executes `app.use()` chains live!',
      },
      {
        type: 'code',
        label: 'middleware-app.js (Runnable `app.use()` Middleware Demo)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.use((req, res, next) => {
  console.log(\`[LOG] \${req.method} \${req.path}\`);
  next();
});

app.get('/api/status', (req, res) => {
  res.status(200).json({ ok: true, service: 'techgrep-api' });
});

app.listen(3000, () => {
  console.log('Middleware server ready on port 3000');
});`,
        output: `Middleware server ready on port 3000
[LOG] GET /api/status
GET /api/status -> 200 OK
{
  "ok": true,
  "service": "techgrep-api"
}`,
        explanation:
          'Every request passes through `app.use(...)` first, logging the HTTP method and path. Calling `next()` hands execution to `/api/status`, which responds with HTTP `200` and formatted JSON.',
        run: {
          mode: 'node',
          entry: 'middleware-app.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/api/status',
          code: `const express = require('express');
const app = express();

app.use((req, res, next) => {
  console.log(\`[LOG] \${req.method} \${req.path}\`);
  next();
});

app.get('/api/status', (req, res) => {
  res.status(200).json({ ok: true, service: 'techgrep-api' });
});

app.listen(3000, () => {
  console.log('Middleware server ready on port 3000');
});`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Forgetting to call next() inside middleware
app.use((req, res, next) => {
  console.log(req.method, req.path);
  // Missing next() — request hangs forever!
});`,
        right: `// Always either call next() or send a response
app.use((req, res, next) => {
  console.log(req.method, req.path);
  next();
});`,
        why: 'Middleware controls whether the request moves forward. Skipping both `next()` and `res.send()`/`res.json()` leaves the client waiting with no reply.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Register shared middleware (`express.json()`, loggers) **above** your route handlers.',
      'Use `res.status(code).json(payload)` for APIs so clients receive accurate HTTP codes and `application/json`.',
      'Keep route handlers thin by delegating complex logic and DB calls to helper modules.',
      'Name middleware clearly and always pass errors to `next(err)` when something fails.',
    ],
    practice: [
      {
        title: 'Build a Request Header Middleware',
        prompt:
          'Add an `app.use()` middleware that calls `res.setHeader("X-Powered-By", "Techgrep")` and logs each request before forwarding to `GET /ping` returning `{ pong: true }`.',
        hint: 'Call `res.setHeader(...)`, log `req.method` and `req.path`, then call `next()`.',
        solution: `const express = require('express');
const app = express();

app.use((req, res, next) => {
  res.setHeader('X-Powered-By', 'Techgrep');
  console.log('Request:', req.method, req.path);
  next();
});

app.get('/ping', (req, res) => {
  res.json({ pong: true });
});

app.listen(3000, () => console.log('Ready on 3000'));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'What happens if an Express middleware neither sends a response nor calls `next()`?',
        options: [
          'Express automatically returns 200 OK',
          'Express restarts the server',
          'The request stalls without reaching later routes',
          'Express skips to the last route handler',
        ],
        correct: 2,
        explanation:
          'Express waits for the middleware to either terminate the response (`res.send`/`res.json`) or invoke `next()` to advance the chain.',
      },
      {
        question: 'Which statement accurately describes Express.js?',
        options: [
          'A relational database replacing MongoDB',
          'A minimalist, unopinionated Node.js web framework',
          'A browser CSS animation library',
          'A replacement for the V8 JavaScript engine',
        ],
        correct: 1,
        explanation:
          'Express layers routing, middleware, and response helpers cleanly on top of Node.js’s built-in HTTP capabilities.',
      },
    ],
    revisionNotes: [
      'Express simplifies routing, middleware, static files, and JSON responses over raw `http`.',
      'Flow: Client → `app.use()` Middleware → Route Handler → Database → JSON/HTML Response.',
      'Always call `next()` in middleware unless you end the response right there.',
      '`express()` creates the app, `app.get()` adds routes, and `app.listen()` binds a port.',
    ],
    sandbox: {
      title: 'Test Express Server & Middleware Live',
      description: 'Run the server, send `GET /`, and watch the middleware log inside the Console panel!',
      mode: 'node',
      entry: 'app.js',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/',
      code: `const express = require('express');
const app = express();

app.use((req, res, next) => {
  console.log(\`[MW] \${req.method} \${req.path}\`);
  next();
});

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
    summary:
      'Set up a clean Express project from scratch, boot `index.js`, parse incoming JSON bodies with `express.json()`, and test both `GET` and `POST` endpoints.',
    relatedDays: [55],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Scaffold a fresh Express project (`mkdir`, `npm init -y`, `npm install express`).',
      'Explain every line of a starter `index.js` Express server.',
      'Enable `express.json()` middleware to accept `POST` JSON request bodies.',
      'Verify endpoints live with `GET /` and `POST /feedback` in the HTTP Tester.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Let’s put together a clean, repeatable Express starter project step by step — first locally in the terminal, then enhanced with JSON body parsing so your server can receive data too.',
      },
      { type: 'h3', text: 'Step 1: Create & Install' },
      {
        type: 'code',
        label: 'Project scaffold (Terminal)',
        language: 'bash',
        source: `mkdir express-intro
cd express-intro
npm init -y
npm install express`,
        output: `Wrote package.json and installed express into node_modules/`,
        explanation:
          'These four commands create an isolated project directory, generate `package.json`, and record `express` under `dependencies`.',
      },
      { type: 'h3', text: 'Step 2: Create `index.js`' },
      {
        type: 'code',
        label: 'index.js (Starter Express Server)',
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
        output: `Server is running on http://localhost:3000
GET / -> 200 OK
Welcome to Express.js!`,
        explanation:
          'Every line has a single clear job: import Express, call `express()`, register a GET handler on `/`, and bind port `3000`.',
        run: {
          mode: 'node',
          entry: 'index.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/',
          code: `const express = require('express');
const app = express();

// Define a basic GET route
app.get('/', (req, res) => {
  res.send('Welcome to Express.js!');
});

// Start the server
app.listen(3000, () => {
  console.log('Server is running on http://localhost:3000');
});`,
        },
      },
      { type: 'h3', text: 'Step 3: Run & Test Locally' },
      {
        type: 'code',
        label: 'Run server (Terminal)',
        language: 'bash',
        source: `node index.js`,
        output: `Server is running on http://localhost:3000`,
        explanation:
          'Open `http://localhost:3000` in your browser and you should see `Welcome to Express.js!`. During active edits, use `node --watch index.js`.',
      },
      { type: 'h3', text: 'Step 4: Accept `POST` JSON Bodies' },
      {
        type: 'p',
        text: 'Real APIs receive JSON payloads from forms and frontend `fetch()` calls. Registering `app.use(express.json())` tells Express to parse incoming JSON bodies into `req.body` — fully testable in our Worker’s HTTP Tester!',
      },
      {
        type: 'code',
        label: 'json-post.js (Express `express.json()` + POST)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.use(express.json());

app.post('/feedback', (req, res) => {
  const { name, message } = req.body || {};
  res.status(201).json({ received: true, from: name, message });
});

app.listen(3000, () => {
  console.log('JSON API ready on http://localhost:3000');
});`,
        output: `JSON API ready on http://localhost:3000
POST /feedback -> 201 Created
{
  "received": true,
  "from": "Asha",
  "message": "Love the clean setup!"
}`,
        explanation:
          '`express.json()` runs before `app.post("/feedback")`, parses the raw JSON payload into a JavaScript object on `req.body`, and lets the handler reply with HTTP `201 Created`.',
        run: {
          mode: 'node',
          entry: 'json-post.js',
          isServer: true,
          defaultMethod: 'POST',
          defaultPath: '/feedback',
          defaultBody: '{\n  "name": "Asha",\n  "message": "Love the clean setup!"\n}',
          code: `const express = require('express');
const app = express();

app.use(express.json());

app.post('/feedback', (req, res) => {
  const { name, message } = req.body || {};
  res.status(201).json({ received: true, from: name, message });
});

app.listen(3000, () => {
  console.log('JSON API ready on http://localhost:3000');
});`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Registering express.json() AFTER the POST route
app.post('/feedback', (req, res) => {
  res.json(req.body); // undefined!
});
app.use(express.json());`,
        right: `// Register express.json() BEFORE routes that read req.body
app.use(express.json());
app.post('/feedback', (req, res) => {
  res.json(req.body);
});`,
        why: 'Express executes middleware and routes top-to-bottom in the order they are registered. Placing `express.json()` after a route means it never runs for that request.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Place `app.use(express.json())` right after `const app = express()`.',
      'Check required fields inside `req.body` and return `400 Bad Request` when input is incomplete.',
      'Use HTTP `201` when a `POST` route successfully creates a new resource.',
      'Read `const port = process.env.PORT || 3000` so deployment platforms can assign the port.',
    ],
    practice: [
      {
        title: 'Add a `/about` Route & Validate `POST /notes`',
        prompt:
          'Add `GET /about` returning `"About this API"` and `POST /notes` using `express.json()` that returns `400` if `req.body.title` is missing or `201` with `{ id: 1, title }` otherwise.',
        hint: 'Check `if (!req.body?.title) return res.status(400).json({ error: "title is required" });`.',
        solution: `const express = require('express');
const app = express();
app.use(express.json());

app.get('/about', (req, res) => res.send('About this API'));

app.post('/notes', (req, res) => {
  if (!req.body || !req.body.title) {
    return res.status(400).json({ error: 'title is required' });
  }
  res.status(201).json({ id: 1, title: req.body.title });
});

app.listen(3000, () => console.log('Running on 3000'));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Why must `app.use(express.json())` appear before `app.post(...)` routes?',
        options: [
          'Express rejects syntax errors otherwise',
          'Express executes middleware and routes sequentially in registration order',
          'It automatically starts MongoDB',
          'It changes GET routes into POST routes',
        ],
        correct: 1,
        explanation:
          'Middleware only runs for requests that pass through it before hitting a matching route handler.',
      },
      {
        question: 'Which HTTP status code best indicates a `POST` request created a new item?',
        options: ['200 OK', '201 Created', '304 Not Modified', '404 Not Found'],
        correct: 1,
        explanation:
          'Status `201 Created` communicates that the request succeeded and resulted in a newly created resource.',
      },
    ],
    revisionNotes: [
      'Scaffold Express projects with `mkdir`, `npm init -y`, and `npm install express`.',
      'Basic app shape: `express()` → middleware (`app.use`) → routes (`app.get`/`app.post`) → `app.listen()`.',
      'Add `app.use(express.json())` above routes that read JSON `req.body`.',
      'Use `res.status(201).json(...)` for successful resource creation.',
    ],
    sandbox: {
      title: 'Run `index.js` Setup Example',
      description: 'Test `GET /`, or add a `POST` route with `express.json()` and send JSON via the HTTP Tester!',
      mode: 'node',
      entry: 'index.js',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/',
      code: `const express = require('express');
const app = express();

app.use(express.json());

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
    summary:
      'Map HTTP verbs (`GET`, `POST`, `PUT`, `DELETE`) to handlers, extract dynamic `req.params` and `req.query` values, parse JSON bodies, and return clean 404 fallbacks.',
    relatedDays: [55, 56],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Define REST-style handlers with `app.get()`, `app.post()`, `app.put()`, and `app.delete()`.',
      'Capture dynamic URL segments with `:param` notation via `req.params`.',
      'Read optional filter/search values after `?` via `req.query`.',
      'Combine `express.json()` `POST` handling with a trailing 404 middleware fallback.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**Routing** decides how your Express server responds when a client hits a specific URL path with an HTTP method (`GET` to read, `POST` to create, `PUT` to update, `DELETE` to remove).',
      },
      { type: 'h3', text: 'HTTP Method Routes' },
      {
        type: 'code',
        label: 'routes.js (GET, POST, PUT, DELETE)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Home Page'));
app.get('/about', (req, res) => res.send('About Page'));
app.post('/contact', (req, res) => res.send('Contact form submitted'));
app.put('/user/:id', (req, res) => res.send(\`Update user with ID \${req.params.id}\`));
app.delete('/user/:id', (req, res) => res.send(\`Delete user with ID \${req.params.id}\`));

app.listen(3000, () => console.log('Routes registered on port 3000'));`,
        output: `Routes registered on port 3000
GET /about -> 200 OK
About Page`,
        explanation:
          'Express matches **both** the HTTP verb and the path pattern. A `POST /about` will not trigger `app.get("/about")`.',
        run: {
          mode: 'node',
          entry: 'routes.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/about',
          code: `const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('Home Page'));
app.get('/about', (req, res) => res.send('About Page'));
app.post('/contact', (req, res) => res.send('Contact form submitted'));
app.put('/user/:id', (req, res) => res.send(\`Update user with ID \${req.params.id}\`));
app.delete('/user/:id', (req, res) => res.send(\`Delete user with ID \${req.params.id}\`));

app.listen(3000, () => console.log('Routes registered on port 3000'));`,
        },
      },
      { type: 'h3', text: 'Route Parameters (`req.params`)' },
      {
        type: 'p',
        text: 'Prefix a path segment with a colon (`:id`) to capture dynamic values directly from the URL path. Every captured string appears on `req.params`.',
      },
      {
        type: 'code',
        label: 'params.js (Dynamic Route Parameter)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.get('/user/:id', (req, res) => {
  const userId = req.params.id;
  res.send(\`User ID is \${userId}\`);
});

app.listen(3000, () => console.log('Params demo ready'));`,
        output: `Params demo ready
GET /user/42 -> 200 OK
User ID is 42`,
        explanation:
          'Requesting `/user/42` sets `req.params.id` to `"42"` (always a string — convert with `Number()` if doing arithmetic).',
        run: {
          mode: 'node',
          entry: 'params.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/user/42',
          code: `const express = require('express');
const app = express();

app.get('/user/:id', (req, res) => {
  const userId = req.params.id;
  res.send(\`User ID is \${userId}\`);
});

app.listen(3000, () => console.log('Params demo ready'));`,
        },
      },
      { type: 'h3', text: 'Query Parameters (`req.query`)' },
      {
        type: 'p',
        text: 'Optional key-value pairs after `?` — like `/search?term=node` — are parsed automatically onto `req.query`.',
      },
      {
        type: 'code',
        label: 'query.js (Query String Parameters)',
        language: 'js',
        source: `const express = require('express');
const app = express();

// URL: /search?term=node
app.get('/search', (req, res) => {
  const searchTerm = req.query.term;
  res.send(\`You searched for \${searchTerm}\`);
});

app.listen(3000, () => console.log('Query demo ready'));`,
        output: `Query demo ready
GET /search?term=node -> 200 OK
You searched for node`,
        explanation:
          'Query parameters work cleanly for search terms, sorting, and pagination because they are optional and do not change the route path.',
        run: {
          mode: 'node',
          entry: 'query.js',
          isServer: true,
          defaultMethod: 'GET',
          defaultPath: '/search?term=node',
          code: `const express = require('express');
const app = express();

// URL: /search?term=node
app.get('/search', (req, res) => {
  const searchTerm = req.query.term;
  res.send(\`You searched for \${searchTerm}\`);
});

app.listen(3000, () => console.log('Query demo ready'));`,
        },
      },
      { type: 'h3', text: 'POST JSON Bodies & Custom 404 Fallback' },
      {
        type: 'code',
        label: 'users-api.js (POST JSON + Trailing 404 Middleware)',
        language: 'js',
        source: `const express = require('express');
const app = express();

app.use(express.json());

app.post('/users', (req, res) => {
  const { name, course } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  res.status(201).json({ created: true, name, course: course || 'Node.js' });
});

// Runs only if no earlier route matched
app.use((req, res) => {
  res.status(404).json({ error: \`Route \${req.method} \${req.path} not found\` });
});

app.listen(3000, () => console.log('Users API ready'));`,
        output: `Users API ready
POST /users -> 201 Created
{
  "created": true,
  "name": "Meera",
  "course": "Express"
}`,
        explanation:
          'Combining `express.json()` with a trailing `app.use()` catch-all turns unmatched routes into consistent JSON `404` responses instead of plain-text errors.',
        run: {
          mode: 'node',
          entry: 'users-api.js',
          isServer: true,
          defaultMethod: 'POST',
          defaultPath: '/users',
          defaultBody: '{\n  "name": "Meera",\n  "course": "Express"\n}',
          code: `const express = require('express');
const app = express();

app.use(express.json());

app.post('/users', (req, res) => {
  const { name, course } = req.body || {};
  if (!name) return res.status(400).json({ error: 'name required' });
  res.status(201).json({ created: true, name, course: course || 'Node.js' });
});

// Runs only if no earlier route matched
app.use((req, res) => {
  res.status(404).json({ error: \`Route \${req.method} \${req.path} not found\` });
});

app.listen(3000, () => console.log('Users API ready'));`,
        },
      },
      { type: 'h3', text: 'Quick Takeaway' },
      {
        type: 'list',
        items: [
          'Use `app.METHOD(path, handler)` for `GET`, `POST`, `PUT`, and `DELETE`.',
          'Use `req.params` for required dynamic path segments (`:id`).',
          'Use `req.query` for optional filters, sorting, and search strings (`?term=node`).',
          'Use `express.json()` + `req.body` for JSON payloads and a trailing `app.use()` for 404 JSON.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Putting dynamic :id BEFORE a static route with the same prefix
app.get('/user/:id', (req, res) => res.send('User ' + req.params.id));
app.get('/user/profile', (req, res) => res.send('My Profile'));`,
        right: `// Register specific static routes BEFORE wildcard :id routes
app.get('/user/profile', (req, res) => res.send('My Profile'));
app.get('/user/:id', (req, res) => res.send('User ' + req.params.id));`,
        why: 'Express picks the first matching route. `/user/:id` matches `/user/profile` with `id = "profile"`, shadowing the static route below it.',
        language: 'js',
      },
      {
        wrong: `// Confusing req.params and req.query for /search?term=node
app.get('/search', (req, res) => res.send(req.params.term)); // undefined`,
        right: `// Read ?key=value pairs from req.query
app.get('/search', (req, res) => res.send(\`You searched for \${req.query.term}\`));`,
        why: 'Values after `?` live in `req.query`, while `:named` path segments live in `req.params`.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always define static routes (`/user/profile`) above parameterized routes (`/user/:id`).',
      'Use `req.params` to identify a resource and `req.query` to filter, search, or paginate.',
      'Validate missing query parameters with sensible defaults (`req.query.term || ""`).',
      'Add a final `app.use()` 404 middleware returning structured JSON for unknown API routes.',
    ],
    practice: [
      {
        title: 'Add a `/courses/:slug` Filter Route',
        prompt:
          'Extend the router with `GET /courses/:slug` that reads optional `?level=` from `req.query` (defaulting to `"all"`) and returns `{ course: slug, level }`.',
        hint: 'Use `req.params.slug` and `req.query.level || "all"` inside `res.json(...)`.',
        solution: `const express = require('express');
const app = express();

app.get('/courses/:slug', (req, res) => {
  res.json({
    course: req.params.slug,
    level: req.query.level || 'all',
  });
});

app.listen(3000, () => console.log('Courses route ready'));`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'For `GET /search?term=node`, where does Express store `"node"`?',
        options: ['req.params.term', 'req.query.term', 'req.body.term', 'req.headers.term'],
        correct: 1,
        explanation:
          'Key-value pairs after `?` in the URL are parsed into `req.query`.',
      },
      {
        question: 'If `/user/:id` is registered BEFORE `/user/new`, what happens on `GET /user/new`?',
        options: [
          'Express runs `/user/new` because static paths always jump ahead',
          'Express returns 404 Conflict',
          'Express runs `/user/:id` with `req.params.id === "new"`',
          'Express merges both responses together',
        ],
        correct: 2,
        explanation:
          'Express matches routes top-to-bottom and executes the first pattern that fits the URL.',
      },
    ],
    revisionNotes: [
      'Route methods: `app.get`, `app.post`, `app.put`, `app.delete`.',
      '`req.params` captures `:named` segments; `req.query` captures `?key=value` pairs.',
      'Place specific static routes before dynamic `:id` routes.',
      'Add `app.use(express.json())` for `POST` JSON bodies and a trailing `app.use()` for 404s.',
    ],
    sandbox: {
      title: 'Interactive Express Route Tester',
      description: 'Try `GET /search?term=node`, `GET /user/42`, `POST /contact`, or `PUT /user/42` in the HTTP Tester!',
      mode: 'node',
      entry: 'app.js',
      isServer: true,
      defaultMethod: 'GET',
      defaultPath: '/search?term=node',
      code: `const express = require('express');
const app = express();

app.use(express.json());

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
    summary:
      'Learn how MongoDB models data as Databases → Collections → Documents in BSON, compare it against SQL tables, and inspect the live `school` database.',
    relatedDays: [58],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Describe MongoDB’s hierarchy: Database → Collection → Document (JSON/BSON).',
      'Compare flexible document storage with rigid SQL table/row schemas.',
      'Recognize real-world workloads where MongoDB excels versus strict relational databases.',
      'Run your first read queries against the pre-seeded `school` database.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**MongoDB** is a popular **NoSQL document database**. Instead of splitting records across rigid tables and rows, it stores flexible JSON-like records called **documents** (encoded internally as **BSON** — Binary JSON, which adds rich types like `ObjectId` and `Date`).',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Database**: a top-level container (for example, `school`).',
          '**Collection**: a group of related documents (like `students` and `teachers`, roughly analogous to SQL tables).',
          '**Document**: one individual record containing key-value pairs, nested objects, and arrays (roughly analogous to a SQL row).',
        ],
      },
      { type: 'h3', text: 'Core Strengths of MongoDB' },
      {
        type: 'list',
        items: [
          '**Natural mapping to JavaScript**: documents look just like JS objects, reducing translation friction in Node/Express APIs.',
          '**Flexible schema**: two documents in the same collection can carry different optional fields as products evolve.',
          '**Embedded data & high throughput**: keep closely related arrays (like `grades`) inside a single document for fast single-read lookups.',
          '**Horizontal scaling**: built-in **sharding** spreads massive datasets across multiple servers.',
          '**Expressive querying**: rich filters, array operators, and multi-stage aggregation pipelines.',
        ],
      },
      { type: 'h3', text: 'MongoDB vs Relational Databases (e.g., MySQL / PostgreSQL)' },
      {
        type: 'table',
        columns: ['Dimension', 'MongoDB (Document)', 'Relational DB (SQL)'],
        rows: [
          ['Data model', 'Database → Collection → Document', 'Database → Table → Row / Column'],
          ['Schema', 'Flexible (schema optional at DB level)', 'Fixed predefined table schema'],
          ['Relationships', 'Embedded subdocuments or referenced IDs', 'Normalized tables + foreign keys'],
          ['Query style', 'JSON/BSON query objects & pipelines', 'SQL (`SELECT`, `JOIN`, `WHERE`)'],
          ['Great fit for', 'Catalogs, CMS, real-time feeds, evolving APIs', 'Strict double-entry ledgers, heavy multi-table joins'],
        ],
      },
      { type: 'h3', text: 'Peek Inside the Live `school` Database' },
      {
        type: 'code',
        label: 'explore-school.mongo (Runnable in Browser Mongo Simulator)',
        language: 'js',
        source: `show collections
db.teachers.find({}, { _id: 0, name: 1, subject: 1 })
db.students.find({ course: 'MongoDB' }, { _id: 0, name: 1, age: 1, grades: 1 })`,
        output: `teachers
students
[
  {
    "name": "Dr. Kumar",
    "subject": "MongoDB"
  },
  {
    "name": "Prof. Sharma",
    "subject": "Node.js"
  },
  {
    "name": "Ms. Patel",
    "subject": "Express"
  }
]
[
  {
    "age": 22,
    "grades": [
      85,
      90,
      88
    ],
    "name": "Ali"
  },
  {
    "age": 21,
    "grades": [
      95,
      93,
      97
    ],
    "name": "Fatima"
  }
]`,
        explanation:
          'Notice how each student document stores an entire `grades` array directly inside the record — no separate `student_grades` join table needed for simple reads.',
        run: {
          mode: 'mongo',
          code: `show collections
db.teachers.find({}, { _id: 0, name: 1, subject: 1 })
db.students.find({ course: 'MongoDB' }, { _id: 0, name: 1, age: 1, grades: 1 })`,
        },
      },
      { type: 'h3', text: 'Ideal MongoDB Use Cases' },
      {
        type: 'list',
        items: [
          'Content management systems (CMS) where articles hold varied blocks.',
          'Product catalogs and inventory records with category-specific attributes.',
          'Social feeds, notifications, and chat histories.',
          'Real-time analytics dashboards and IoT sensor telemetry.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Thinking "schema-less" means "no planning needed"
db.students.insertOne({ fullName: 'Nadia', score: 'ninety' });
db.students.insertOne({ name: 'Omar', grades: [80, 90] });`,
        right: `// Keep field names and types consistent across a collection
db.students.insertOne({ name: 'Nadia', age: 21, course: 'MongoDB', enrolled: true, grades: [90, 92] });`,
        why: 'MongoDB allows varied shapes, but inconsistent field names (`fullName` vs `name`) or mixed types break queries and averages. Validate document shape in your app layer (e.g., Zod or Mongoose).',
        language: 'js',
      },
    ],
    bestPractices: [
      'Embed data that is always read together and bounded in size (like a student’s `grades` array).',
      'Reference documents by `ObjectId` when entities are shared or grow unbounded (like `teacherId` pointing to `teachers`).',
      'Keep field names and data types consistent across documents in every collection.',
      'Choose SQL when strict multi-table ACID accounting joins are the core requirement, and MongoDB when flexible document shapes match your domain.',
    ],
    practice: [
      {
        title: 'Inspect Teachers and Students',
        prompt:
          'Run `show collections`, then query all teachers showing only `name` and `experience`, and find all students who are NOT enrolled (`enrolled: false`).',
        hint: 'Use `{ _id: 0, name: 1, experience: 1 }` as the second argument to `db.teachers.find(...)`.',
        solution: `show collections
db.teachers.find({}, { _id: 0, name: 1, experience: 1 })
db.students.find({ enrolled: false }, { _id: 0, name: 1, course: 1 })`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which hierarchy accurately describes how MongoDB organizes data?',
        options: [
          'Server → Rows → Tables → Cells',
          'Database → Collection → Document (BSON)',
          'Cluster → Schema → Foreign Key → JSON',
          'Folder → Spreadsheet → Tab → Formula',
        ],
        correct: 1,
        explanation:
          'A MongoDB database holds collections, and each collection holds BSON (binary JSON) documents.',
      },
      {
        question: 'What does BSON add on top of plain JSON?',
        options: [
          'CSS styling rules',
          'Binary encoding and extra types like `ObjectId` and `Date`',
          'Automatic HTML rendering',
          'Mandatory foreign key constraints',
        ],
        correct: 1,
        explanation:
          'BSON stores JSON-like data efficiently in binary form while supporting database-friendly types such as `ObjectId`, `Date`, and numeric precision types.',
      },
    ],
    revisionNotes: [
      'MongoDB hierarchy: Database → Collection → Document (stored as BSON).',
      'Flexible schemas + embedded arrays map naturally to JavaScript objects.',
      'Use embedded arrays for bounded data read together; use `ObjectId` references for shared entities.',
      'Still enforce consistent field names and types at the application layer.',
    ],
    sandbox: {
      title: 'Explore the Pre-Seeded `school` Database',
      description: 'Run queries against the exact `teachers` and `students` collections right in your browser!',
      mode: 'mongo',
      code: `show collections
db.teachers.find({})
db.students.find({})`,
    },
  },
  {
    slug: 'setting-up-mongodb',
    order: 78,
    part: 'backend',
    title: 'Setting Up MongoDB',
    pages: 'pp. 258–260',
    summary:
      'Compare local MongoDB installation vs MongoDB Atlas cloud setup, inspect databases with Compass and `mongosh`, and review how Node.js connects with `MongoClient`.',
    relatedDays: [58],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Start MongoDB locally on Windows, macOS, or Linux and verify with `mongosh`.',
      'Provision a free MongoDB Atlas cloud cluster and copy its `mongodb+srv://` URI safely.',
      'Inspect collections visually using MongoDB Compass.',
      'Understand the official Node.js `mongodb` driver `MongoClient` connection pattern.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'You can work with MongoDB in two ways: install the server locally on your machine, or create a free managed cloud cluster in **MongoDB Atlas** (fastest option for beginners).',
      },
      { type: 'h3', text: 'Option A: Local Installation' },
      {
        type: 'list',
        items: [
          '**Windows**: download the MongoDB Community MSI installer, enable "Install MongoDB as a Service", and let `mongod` run in the background.',
        ],
      },
      {
        type: 'code',
        label: 'macOS (Homebrew — Terminal)',
        language: 'bash',
        source: `brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community`,
        output: `==> Successfully started mongodb-community`,
        explanation:
          'Homebrew installs the MongoDB server and registers it as a background service that starts automatically.',
      },
      {
        type: 'code',
        label: 'Linux (Ubuntu — Terminal)',
        language: 'bash',
        source: `sudo apt update
sudo apt install -y mongodb
sudo systemctl start mongodb`,
        output: `mongodb.service started`,
        explanation:
          'Starts the local MongoDB daemon listening on default port `27017`. (On newer Ubuntu releases, follow MongoDB’s official `mongodb-org` repo for the latest version.)',
      },
      {
        type: 'code',
        label: 'Verify with modern shell (Terminal)',
        language: 'bash',
        source: `mongosh`,
        output: `Current Mongosh Log ID: 675f...
Connecting to: mongodb://127.0.0.1:27017/
test>`,
        explanation:
          'Use `mongosh` — the modern MongoDB Shell that replaced the legacy `mongo` binary removed in MongoDB 6+.',
      },
      { type: 'h3', text: 'Option B: MongoDB Atlas (Free Cloud Cluster)' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Sign in at `https://www.mongodb.com/cloud/atlas` and create a **Free Shared Cluster**.',
          'Pick a cloud provider and region close to your users.',
          'Create a database username and strong password.',
          'Allow your current IP address under Network Access (only use `0.0.0.0/0` temporarily for quick testing).',
          'Copy your connection string from the **Connect → Drivers** screen.',
        ],
      },
      {
        type: 'code',
        label: 'Connection String Formats',
        language: 'text',
        source: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/myDatabase?retryWrites=true&w=majority
mongodb://localhost:27017`,
        output: `Atlas SRV URI (cloud) / Local URI (port 27017)`,
        explanation:
          'Replace `<username>` and `<password>` with your database user credentials and store the final URI inside a `.env` file (`MONGODB_URI`) rather than committing it to Git.',
      },
      { type: 'h3', text: 'MongoDB Compass (Visual GUI)' },
      {
        type: 'p',
        text: 'Download **MongoDB Compass** from `https://www.mongodb.com/products/compass` to browse collections, test filters visually, inspect inferred field types, and run an embedded `mongosh` pane.',
      },
      { type: 'h3', text: 'Connecting from Node.js (`mongodb` Driver)' },
      {
        type: 'code',
        label: 'Install driver (Terminal)',
        language: 'bash',
        source: `npm install mongodb`,
        output: `added 13 packages, and audited 14 packages in 2s`,
        explanation:
          'Installs the official Node.js MongoDB driver inside your Express/Node project.',
      },
      {
        type: 'code',
        label: 'connect.js (Local Node.js — requires real MongoDB URI)',
        language: 'js',
        source: `const { MongoClient } = require('mongodb');
const uri = process.env.MONGODB_URI; // e.g. mongodb://localhost:27017
const client = new MongoClient(uri);

async function run() {
  try {
    await client.connect();
    const db = client.db('school');
    const collection = db.collection('students');
    const result = await collection.find().toArray();
    console.log(result);
  } finally {
    await client.close();
  }
}

run();`,
        output: `[ { _id: ObjectId('64bd2e183dd4e6402f103881'), name: 'Ali', ... }, ... ]`,
        explanation:
          'This file runs in your local Node.js environment once `mongodb` is installed and a real database is running. Wrapping `client.close()` inside `finally` guarantees the socket closes even if a query throws. Use the interactive `mongosh` block below to run queries right here in the browser!',
      },
      {
        type: 'code',
        label: 'verify-school.mongo (Runnable Browser Check)',
        language: 'js',
        source: `use school
show collections
db.students.find({}, { _id: 0, name: 1, course: 1 })`,
        output: `switched to db school
teachers
students
[
  {
    "course": "MongoDB",
    "name": "Ali"
  },
  {
    "course": "Node.js",
    "name": "Sara"
  },
  {
    "course": "Express",
    "name": "Ahmed"
  },
  {
    "course": "MongoDB",
    "name": "Fatima"
  },
  {
    "course": "Node.js",
    "name": "Ravi"
  }
]`,
        explanation:
          'Skip external installs while learning — every `mongosh` query in these lessons runs directly against the in-browser `school` simulator.',
        run: {
          mode: 'mongo',
          code: `use school
show collections
db.students.find({}, { _id: 0, name: 1, course: 1 })`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Hardcoding your Atlas password inside source code
const uri = 'mongodb+srv://admin:Pass123!@cluster0.mongodb.net/school';`,
        right: `// Load connection strings from environment variables
const uri = process.env.MONGODB_URI;`,
        why: 'Pushing database credentials to Git exposes your cluster to automated scanners within seconds. Always store secrets in `.env` and add `.env` to `.gitignore`.',
        language: 'js',
      },
      {
        wrong: `// Using the removed legacy "mongo" shell command
mongo`,
        right: `// Use the modern MongoDB Shell
mongosh`,
        why: 'The legacy `mongo` shell was deprecated and removed in MongoDB 6+; `mongosh` is the maintained CLI shell.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Use `process.env.MONGODB_URI` and keep `.env` out of Git.',
      'In Atlas, restrict Network Access to your own IP address outside quick throwaway tests.',
      'Always close one-off scripts inside `try { ... } finally { await client.close(); }`.',
      'Use `mongosh` (CLI) or MongoDB Compass (GUI) to inspect indexes and query outputs.',
    ],
    practice: [
      {
        title: 'Switch DB and Preview Names',
        prompt:
          'In the `mongosh` simulator, switch to `school`, run `show dbs`, list collections, and return only `name` and `subject` from `teachers` (excluding `_id`).',
        hint: 'Use `use school`, `show dbs`, `show collections`, and `db.teachers.find({}, { _id: 0, name: 1, subject: 1 })`.',
        solution: `use school
show dbs
show collections
db.teachers.find({}, { _id: 0, name: 1, subject: 1 })`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which CLI command opens the modern MongoDB shell on MongoDB 6+?',
        options: ['mongo-cli', 'mongosh', 'mdb-start', 'node-mongo'],
        correct: 1,
        explanation:
          '`mongosh` is the current official MongoDB Shell, replacing the deprecated `mongo` command.',
      },
      {
        question: 'Why should your Atlas connection string live in `process.env.MONGODB_URI` instead of `connect.js`?',
        options: [
          'MongoDB rejects string literals in JavaScript',
          'Environment variables prevent leaking database passwords into version control',
          'Atlas requires JSON format instead of URLs',
          'It doubles query execution speed',
        ],
        correct: 1,
        explanation:
          'Keeping secrets in environment variables prevents accidental exposure when sharing or committing code.',
      },
    ],
    revisionNotes: [
      'Install MongoDB locally (`mongod` + `mongosh`) or spin up a free Atlas cloud cluster.',
      'MongoDB Compass provides a friendly GUI for browsing collections and running queries.',
      'In Node.js, install `mongodb` and connect via `MongoClient` using `process.env.MONGODB_URI`.',
      'Use `try ... finally { await client.close() }` for one-off Node.js DB scripts.',
    ],
    sandbox: {
      title: 'Query the Simulated `school` Database',
      description: 'Verify your `mongosh` workflow instantly right here in the browser!',
      mode: 'mongo',
      code: `use school
show collections
db.students.find({}, { _id: 0, name: 1, course: 1 })`,
    },
  },
  {
    slug: 'mongodb-create-and-read',
    order: 79,
    part: 'backend',
    title: 'Create and Read Documents',
    pages: 'pp. 261–266',
    summary:
      'Seed the `school` database and master `insertOne`, `insertMany`, `findOne`, `find`, field projections, `.sort()`, and `.limit()`.',
    relatedDays: [59],
    difficulty: 'Beginner',
    readMinutes: 9,
    objectives: [
      'Seed `teachers` and `students` collections linked via `ObjectId` references.',
      'Insert single or batched records using `insertOne()` and `insertMany()`.',
      'Retrieve matching records with `findOne()` and `find()`, plus field projections.',
      'Shape result order and page size by chaining `.sort()` and `.limit()`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Create and Read are the **C** and **R** of CRUD. Every example below uses **`mongosh` syntax** running live against the exact `school` dataset (`teachers` and `students`)!',
      },
      { type: 'h3', text: 'Sample Data Setup (`school` Database)' },
      {
        type: 'note',
        label: 'Re-Seeding Tip',
        text: 'This interactive simulator already starts pre-seeded with the 3 teachers and 5 students below. Clicking Run on the seed block drops both collections first inside the runner so you get clean counts without duplicates.',
      },
      {
        type: 'code',
        label: 'Full school database seed script',
        language: 'js',
        source: MONGO_FULL_SEED,
        output: `switched to db school
{ acknowledged: true, insertedCount: 3, insertedIds: { 0: "507f1f77bcf86cd799439011", 1: "507f1f77bcf86cd799439012", 2: "507f1f77bcf86cd799439013" } }
{ acknowledged: true, insertedCount: 5, ... }`,
        explanation:
          'Each student stores a `teacherId` matching one of the fixed `ObjectId` values in `teachers` — modeling a clean one-to-many reference (Dr. Kumar → MongoDB, Prof. Sharma → Node.js, Ms. Patel → Express).',
        run: {
          mode: 'mongo',
          code: `db.teachers.drop()
db.students.drop()
${MONGO_FULL_SEED}`,
        },
      },
      { type: 'h3', text: 'Inserting Documents (`insertOne` & `insertMany`)' },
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
        output: `{ acknowledged: true, insertedId: ObjectId("65f000000000000000000101") }
{ acknowledged: true, insertedCount: 2, insertedIds: { 0: ..., 1: ... } }`,
        explanation:
          '`insertOne()` saves one document and returns its generated `insertedId`. `insertMany()` batches an array of documents in a single round-trip and returns `insertedCount`.',
        run: {
          mode: 'mongo',
          code: `db.students.insertOne({
  name: 'Priya', age: 19, course: 'MongoDB', enrolled: true,
  teacherId: ObjectId("507f1f77bcf86cd799439011"),
  grades: [88, 91, 89]
})

db.students.insertMany([
  { name: 'Kabir', age: 20, course: 'Node.js', enrolled: true, teacherId: ObjectId("507f1f77bcf86cd799439012"), grades: [84, 87, 86] },
  { name: 'Zara', age: 22, course: 'Express', enrolled: true, teacherId: ObjectId("507f1f77bcf86cd799439013"), grades: [90, 92, 94] }
])`,
        },
      },
      { type: 'h3', text: 'Reading Documents, Projections, Limit & Sort' },
      {
        type: 'code',
        label: 'findOne, find, projections, sort & limit',
        language: 'js',
        source: `db.students.findOne({ name: 'Ali' })
db.students.find({ course: 'MongoDB' })
db.students.find({})

// Projections (1 = include, 0 = exclude)
db.students.find({}, { _id: 0, name: 1, age: 1 })
db.students.find({}, { name: 1, course: 1, grades: 1 })

// Limit & Sort
db.students.find().limit(3)
db.students.find().sort({ age: -1 })

// Combined filter + projection + sort
db.students.find({ course: 'MongoDB' }, { name: 1, grades: 1, _id: 0 }).sort({ age: 1 })

// Teachers collection
db.teachers.find()
db.teachers.findOne({ subject: 'Node.js' })
db.teachers.find({ experience: { $gt: 5 } })`,
        output: `findOne('Ali') -> Ali (MongoDB, age 22)
find({ course: 'MongoDB' }, { name: 1, grades: 1, _id: 0 }).sort({ age: 1 }) -> Fatima (21), Ali (22)
teachers with experience > 5 -> Prof. Sharma (8 years)`,
        explanation:
          'Pass a filter as the first argument and a projection as the second (`_id` is included unless explicitly set to `0`). In `.sort()`, `1` means ascending and `-1` means descending.',
        run: {
          mode: 'mongo',
          code: `db.students.findOne({ name: 'Ali' })
db.students.find({ course: 'MongoDB' })
db.students.find({}, { _id: 0, name: 1, age: 1 })
db.students.find().limit(3)
db.students.find().sort({ age: -1 })
db.students.find({ course: 'MongoDB' }, { name: 1, grades: 1, _id: 0 }).sort({ age: 1 })
db.teachers.findOne({ subject: 'Node.js' })
db.teachers.find({ experience: { $gt: 5 } })`,
        },
      },
      { type: 'h3', text: 'Quick Takeaway' },
      {
        type: 'list',
        items: [
          '`insertOne()` adds one document; `insertMany([...])` adds a batch.',
          '`findOne()` returns the first matching document (or `null`); `find()` returns all matches.',
          'Projections (`{ _id: 0, name: 1 }`) keep payloads small and fast.',
          'Chain `.sort()` (`1` asc / `-1` desc) and `.limit(n)` to shape output.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `// Mixing inclusion and exclusion fields in one projection (other than _id)
db.students.find({}, { name: 1, enrolled: 0 });`,
        right: `// Include only what you need (only _id may be excluded alongside 1s)
db.students.find({}, { _id: 0, name: 1, course: 1 });`,
        why: 'MongoDB forbids mixing `1` and `0` in the same projection except when hiding `_id: 0`.',
        language: 'js',
      },
      {
        wrong: `// Passing a single object instead of an array to insertMany
db.students.insertMany({ name: 'Neha', age: 21 });`,
        right: `// Wrap documents in an array for insertMany, or use insertOne
db.students.insertMany([{ name: 'Neha', age: 21 }]);`,
        why: '`insertMany()` expects an array of documents (`[...]`); passing a plain object throws an error.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always use projections on API queries so sensitive fields (like password hashes) never leave the database.',
      'Prefer `insertMany()` over calling `insertOne()` repeatedly inside a loop.',
      'Apply `.limit()` on list queries so large collections never overload server memory.',
      'Remember `findOne()` returns `null` when nothing matches — handle that case explicitly in Node.js.',
    ],
    practice: [
      {
        title: 'Query the Youngest Two Node.js Students',
        prompt:
          'Insert a new student named `Meera` (`age: 18`, `course: "Node.js"`, `enrolled: true`, `grades: [91, 89, 94]`), then return only `name` and `age` (no `_id`) for Node.js students sorted youngest first, limited to 2.',
        hint: 'Chain `.sort({ age: 1 }).limit(2)` onto `db.students.find({ course: "Node.js" }, { _id: 0, name: 1, age: 1 })`.',
        solution: `db.students.insertOne({
  name: 'Meera',
  age: 18,
  course: 'Node.js',
  enrolled: true,
  teacherId: ObjectId("507f1f77bcf86cd799439012"),
  grades: [91, 89, 94]
})
db.students.find({ course: 'Node.js' }, { _id: 0, name: 1, age: 1 }).sort({ age: 1 }).limit(2)`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which projection returns ONLY `name` and `age` without `_id`?',
        options: [
          '{ name: 1, age: 1 }',
          '{ _id: 0, name: 1, age: 1 }',
          '{ _id: 1, name: 0, age: 0 }',
          '{ select: ["name", "age"] }',
        ],
        correct: 1,
        explanation:
          'MongoDB includes `_id` by default unless you explicitly set `_id: 0` alongside the included fields.',
      },
      {
        question: 'In `.sort({ age: -1 })`, what order are documents returned in?',
        options: ['Oldest to youngest (descending)', 'Youngest to oldest (ascending)', 'Alphabetical by name', 'Insertion order'],
        correct: 0,
        explanation:
          '`-1` sorts in descending order (highest values first); `1` sorts ascending (lowest first).',
      },
    ],
    revisionNotes: [
      '`insertOne(doc)` inserts one record; `insertMany(docs)` inserts multiple at once.',
      '`findOne(filter)` returns one doc or `null`; `find(filter, projection)` returns a cursor of matches.',
      '`_id` stays included unless you explicitly pass `_id: 0`.',
      'Chain `.sort({ field: 1 | -1 })` and `.limit(n)` to control ordering and result count.',
    ],
    sandbox: {
      title: 'Run MongoDB Create & Read Queries Live',
      description: 'Insert `Priya`, run projections, sort & limit on the real `school` dataset (powered by `mingo`).',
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
    summary:
      'Safely mutate or remove documents with `updateOne`, `updateMany`, `$set`, `$inc`, `$unset`, `$push`, `$pull`, `$addToSet`, `replaceOne`, `deleteOne`, `deleteMany`, and `ObjectId`.',
    relatedDays: [59],
    difficulty: 'Intermediate',
    readMinutes: 9,
    objectives: [
      'Choose between `updateOne()`, `updateMany()`, and full-document `replaceOne()`.',
      'Use atomic update operators (`$set`, `$unset`, `$inc`, `$push`, `$pull`, `$addToSet`) correctly.',
      'Delete documents precisely with `deleteOne()`, `deleteMany()`, and `$expr` filters.',
      'Target unique records reliably using `ObjectId("...")`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Modifying data safely in MongoDB relies on **atomic update operators** (always prefixed with `$`). Instead of overwriting an entire document when only one field changes, operators apply targeted updates in place.',
      },
      { type: 'h3', text: 'Essential Update Operators' },
      {
        type: 'list',
        items: [
          '`$set`: creates or updates specific fields without touching others.',
          '`$unset`: deletes a field completely from the document.',
          '`$inc`: adds (or subtracts with a negative number) a numeric delta.',
          '`$push`: appends a value to an array (allows duplicates).',
          '`$pull`: removes all matching values from an array.',
          '`$addToSet`: appends a value to an array **only if it is not already present**.',
        ],
      },
      {
        type: 'note',
        label: 'More Built-In Operators',
        text: 'MongoDB (and our browser simulator!) also supports `$mul` (multiply), `$min` / `$max` (conditional bounds), and `$rename` (rename a field key).',
      },
      {
        type: 'code',
        label: 'updateOne & updateMany (Runnable)',
        language: 'js',
        source: `db.students.updateOne({ name: 'Ali' }, { $set: { course: 'Advanced MongoDB' } })
db.students.updateMany({ enrolled: true }, { $inc: { age: 1 } })
db.students.updateMany({ course: 'MongoDB' }, { $set: { teacherId: ObjectId("507f1f77bcf86cd799439011") } })
db.students.updateOne({ name: 'Sara' }, { $push: { grades: 96 } })
db.students.updateOne({ name: 'Ravi' }, { $unset: { enrolled: "" } })
db.teachers.updateOne({ name: 'Dr. Kumar' }, { $inc: { experience: 1 } })`,
        output: `{ acknowledged: true, matchedCount: 1, modifiedCount: 1 }
{ acknowledged: true, matchedCount: 4, modifiedCount: 4 }
...`,
        explanation:
          'Every update returns `matchedCount` and `modifiedCount` so you can verify immediately whether your filter hit the exact documents you intended.',
        run: {
          mode: 'mongo',
          code: `db.students.updateOne({ name: 'Ali' }, { $set: { course: 'Advanced MongoDB' } })
db.students.updateMany({ enrolled: true }, { $inc: { age: 1 } })
db.students.updateMany({ course: 'MongoDB' }, { $set: { teacherId: ObjectId("507f1f77bcf86cd799439011") } })
db.students.updateOne({ name: 'Sara' }, { $push: { grades: 96 } })
db.students.updateOne({ name: 'Ravi' }, { $unset: { enrolled: "" } })
db.teachers.updateOne({ name: 'Dr. Kumar' }, { $inc: { experience: 1 } })
db.students.find({ name: { $in: ['Ali', 'Sara', 'Ravi'] } }, { _id: 0, name: 1, age: 1, course: 1, enrolled: 1, grades: 1 })`,
        },
      },
      { type: 'h3', text: 'Array Deduplication & Removal (`$addToSet` & `$pull`)' },
      {
        type: 'code',
        label: '$addToSet & $pull (Runnable)',
        language: 'js',
        source: `// Add "Docker" only if not already present (running twice adds it once)
db.students.updateOne({ name: 'Ali' }, { $addToSet: { skills: 'Docker' } })
db.students.updateOne({ name: 'Ali' }, { $addToSet: { skills: 'Docker' } })
// Remove a specific grade from Ahmed's array
db.students.updateOne({ name: 'Ahmed' }, { $pull: { grades: 78 } })
db.students.find({ name: { $in: ['Ali', 'Ahmed'] } }, { _id: 0, name: 1, skills: 1, grades: 1 })`,
        output: `Ali -> skills: ["Docker"] (no duplicate!)
Ahmed -> grades: [82, 85] (78 removed)`,
        explanation:
          'Use `$addToSet` for tags, badges, or skills that should stay unique; use `$pull` to strip matching items from an array cleanly.',
        run: {
          mode: 'mongo',
          code: `db.students.updateOne({ name: 'Ali' }, { $addToSet: { skills: 'Docker' } })
db.students.updateOne({ name: 'Ali' }, { $addToSet: { skills: 'Docker' } })
db.students.updateOne({ name: 'Ahmed' }, { $pull: { grades: 78 } })
db.students.find({ name: { $in: ['Ali', 'Ahmed'] } }, { _id: 0, name: 1, skills: 1, grades: 1 })`,
        },
      },
      { type: 'h3', text: 'Replacing an Entire Document (`replaceOne`)' },
      {
        type: 'code',
        label: 'replaceOne (Keeps `_id`, Replaces All Other Fields)',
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
)
db.students.findOne({ name: 'Ravi Kumar' })`,
        output: `{
  "_id": ObjectId("64bd2e183dd4e6402f103885"),
  "name": "Ravi Kumar",
  "age": 24,
  "course": "Python",
  "enrolled": true,
  ...
  "email": "ravi.kumar@school.edu"
}`,
        explanation:
          '`replaceOne()` swaps out every field except the immutable `_id`. Unlike `updateOne()`, any omitted old field disappears permanently.',
        run: {
          mode: 'mongo',
          code: `db.students.replaceOne(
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
)
db.students.findOne({ name: 'Ravi Kumar' })`,
        },
      },
      { type: 'h3', text: 'Deleting Documents & Matching `ObjectId`' },
      {
        type: 'code',
        label: 'deleteOne, deleteMany ($expr), and ObjectId',
        language: 'js',
        source: `db.students.deleteOne({ name: 'Kabir' })
db.students.deleteMany({ enrolled: false })
db.students.deleteMany({ $expr: { $lt: [{ $avg: "$grades" }, 75] } })

// Exact _id lookup (Ali's seeded ObjectId)
db.students.findOne({ _id: ObjectId("64bd2e183dd4e6402f103881") })

// Update a teacher by _id
db.teachers.updateOne(
  { _id: ObjectId("507f1f77bcf86cd799439011") },
  { $set: { office: "Room 301" } }
)
db.teachers.findOne({ _id: ObjectId("507f1f77bcf86cd799439011") })`,
        output: `deleteOne({ name: 'Kabir' }) -> deletedCount: 0 (not in base seed)
deleteMany({ enrolled: false }) -> deletedCount: 1 (Ravi removed)
deleteMany(avg < 75) -> deletedCount: 0 (Ravi already deleted)
findOne(Ali's ObjectId) -> Ali
Dr. Kumar updated with office: "Room 301"`,
        explanation:
          'Using `_id: ObjectId("...")` targets exactly one guaranteed-unique record — much safer than matching on a person’s name. Wrapping `$lt` and `$avg` inside `$expr` lets `deleteMany()` filter using computed expressions.',
        run: {
          mode: 'mongo',
          code: `db.students.deleteOne({ name: 'Kabir' })
db.students.deleteMany({ enrolled: false })
db.students.deleteMany({ $expr: { $lt: [{ $avg: "$grades" }, 75] } })
db.students.findOne({ _id: ObjectId("64bd2e183dd4e6402f103881") })
db.teachers.updateOne(
  { _id: ObjectId("507f1f77bcf86cd799439011") },
  { $set: { office: "Room 301" } }
)
db.teachers.findOne({ _id: ObjectId("507f1f77bcf86cd799439011") })`,
        },
      },
      { type: 'h3', text: 'Practical Bulk Updates' },
      {
        type: 'code',
        label: 'Reassign Express Students & Add Bonus Points',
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
)

db.students.find({}, { _id: 0, name: 1, course: 1, grades: 1 })`,
        output: `Ahmed -> course: "Advanced Express" (reassigned to Prof. Sharma)
Ali & Fatima -> 5 pushed onto grades array`,
        explanation:
          'Bulk updates with `updateMany()` atomically update matching documents in one statement — always preview the filter with `find()` first in production!',
        run: {
          mode: 'mongo',
          code: `db.students.updateMany(
  { course: 'Express' },
  { $set: { teacherId: ObjectId("507f1f77bcf86cd799439012"), course: 'Advanced Express' } }
)
db.students.updateMany(
  { teacherId: ObjectId("507f1f77bcf86cd799439011") },
  { $push: { grades: 5 } }
)
db.students.find({}, { _id: 0, name: 1, course: 1, grades: 1 })`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Passing plain fields without an update operator to updateOne
db.students.updateOne({ name: 'Ali' }, { age: 23 });`,
        right: `// Wrap field updates inside $set (or $inc, $push, etc.)
db.students.updateOne({ name: 'Ali' }, { $set: { age: 23 } });`,
        why: '`updateOne()` and `updateMany()` require atomic operators like `$set`. Passing a raw object throws an error to prevent accidental full-document wipes.',
        language: 'js',
      },
      {
        wrong: `// Running deleteMany with an empty filter by accident
db.students.deleteMany({});`,
        right: `// Preview with find() first, then delete with a specific filter
db.students.find({ enrolled: false });
db.students.deleteMany({ enrolled: false });`,
        why: 'An empty filter `{}` matches EVERY document in the collection and immediately empties it.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always test a filter with `find()` or `countDocuments()` before running `updateMany()` or `deleteMany()`.',
      'Prefer updating and deleting by `_id: ObjectId("...")` when targeting one specific record.',
      'Use `$addToSet` instead of `$push` whenever array entries must remain unique.',
      'Choose `updateOne()` with `$set` over `replaceOne()` unless you truly intend to wipe omitted fields.',
    ],
    practice: [
      {
        title: 'Graduate MongoDB Students Safely',
        prompt:
          'Give all `MongoDB` students a unique `"Certified"` badge via `$addToSet`, increment `Dr. Kumar`’s `experience` by `2`, and print the updated teachers and MongoDB students.',
        hint: 'Use `db.students.updateMany({ course: "MongoDB" }, { $addToSet: { badges: "Certified" } })` and `$inc: { experience: 2 }`.',
        solution: `db.students.updateMany(
  { course: 'MongoDB' },
  { $addToSet: { badges: 'Certified' } }
)
db.teachers.updateOne(
  { name: 'Dr. Kumar' },
  { $inc: { experience: 2 } }
)
db.students.find({ course: 'MongoDB' }, { _id: 0, name: 1, badges: 1 })
db.teachers.find({ name: 'Dr. Kumar' }, { _id: 0, name: 1, experience: 1 })`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which operator adds an element to an array ONLY if that element is not already present?',
        options: ['$push', '$addToSet', '$set', '$inc'],
        correct: 1,
        explanation:
          '`$addToSet` treats the array like a mathematical set, preventing duplicate values.',
      },
      {
        question: 'How does `replaceOne()` differ from `updateOne()` with `$set`?',
        options: [
          '`replaceOne()` deletes the collection afterwards',
          '`replaceOne()` replaces all fields (except `_id`), dropping any omitted old fields',
          '`replaceOne()` modifies every document in the collection',
          '`updateOne()` changes the document’s `_id`',
        ],
        correct: 1,
        explanation:
          '`$set` edits only the specified fields, whereas `replaceOne()` swaps out the whole document body while keeping `_id` intact.',
      },
    ],
    revisionNotes: [
      'Updates require atomic operators: `$set`, `$unset`, `$inc`, `$push`, `$pull`, `$addToSet`.',
      '`replaceOne()` replaces the entire document except `_id`.',
      '`deleteOne()` removes the first match; `deleteMany()` removes all matches (supports `$expr`).',
      'Preview filters with `find()` before bulk mutations, and match unique records by `ObjectId`.',
    ],
    sandbox: {
      title: 'Test MongoDB Updates & Deletes Live',
      description: 'Run updates, then inspect the Collections tab or click Reset DB to restore the seed data!',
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
    summary:
      'Master comparison, logical (`$or`, `$and`, `$not`, `$nor`), array (`$all`, `$size`, `$elemMatch`), and `$expr` queries plus pagination, join-like lookups, `countDocuments`, and `.aggregate()` pipelines.',
    relatedDays: [60],
    difficulty: 'Intermediate',
    readMinutes: 10,
    objectives: [
      'Filter ranges and sets with `$gt`, `$gte`, `$lt`, `$lte`, `$ne`, `$in`, and `$nin`.',
      'Combine conditions with `$or`, implicit/explicit `$and`, `$not`, `$nor`, and `$expr`.',
      'Query array elements using exact matches, `$all`, `$size`, and `$elemMatch`.',
      'Paginate with `.sort().skip().limit()`, run join-like lookups, count matches, and build `.aggregate()` pipelines.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'MongoDB query documents are expressive mini-programs. By combining comparison, logical, array, and expression operators — plus multi-stage **aggregation pipelines** — you can answer rich analytics questions directly inside the database.',
      },
      { type: 'h3', text: 'Comparison & Logical Operators' },
      {
        type: 'code',
        label: 'Comparison, Logical ($or, $and, $not, $nor) & Complex Query',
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
db.students.find({ $nor: [{ course: 'MongoDB' }, { course: 'Node.js' }] })

// Complex query: enrolled + (MongoDB & age > 21 OR Node.js & avg grade > 90)
db.students.find({
  enrolled: true,
  $or: [
    { course: 'MongoDB', age: { $gt: 21 } },
    { course: 'Node.js', $expr: { $gt: [{ $avg: "$grades" }, 90] } }
  ]
})`,
        output: `age > 21 -> Ali (22), Ahmed (24), Ravi (23)
$nor(MongoDB, Node.js) -> Ahmed (Express)
Complex query -> Ali (MongoDB, age 22), Sara (Node.js, avg 91.67)`,
        explanation:
          'Comma-separated keys create an implicit `$and`. Use `$in` / `$nin` for allow/deny lists, `$nor` to reject every condition in an array, and `$expr` whenever comparing computed fields like `$avg`.',
        run: {
          mode: 'mongo',
          code: `db.students.find({ age: { $gt: 21 } }, { _id: 0, name: 1, age: 1 })
db.students.find({ age: { $gte: 18, $lte: 25 } }, { _id: 0, name: 1, age: 1 })
db.students.find({ enrolled: { $ne: true } }, { _id: 0, name: 1, enrolled: 1 })
db.students.find({ course: { $in: ['MongoDB', 'Node.js'] } }, { _id: 0, name: 1, course: 1 })
db.teachers.find({ subject: { $nin: ['Express', 'Python'] } }, { _id: 0, name: 1, subject: 1 })
db.students.find({ $or: [{ course: 'Python' }, { age: { $lt: 20 } }] })
db.students.find({ age: { $gt: 20 }, enrolled: true }, { _id: 0, name: 1, age: 1 })
db.students.find({ $and: [{ age: { $gt: 20 } }, { enrolled: true }] }, { _id: 0, name: 1, age: 1 })
db.students.find({ course: { $not: { $eq: 'Node.js' } } }, { _id: 0, name: 1, course: 1 })
db.students.find({ $nor: [{ course: 'MongoDB' }, { course: 'Node.js' }] }, { _id: 0, name: 1, course: 1 })
db.students.find({
  enrolled: true,
  $or: [
    { course: 'MongoDB', age: { $gt: 21 } },
    { course: 'Node.js', $expr: { $gt: [{ $avg: "$grades" }, 90] } }
  ]
}, { _id: 0, name: 1, course: 1, age: 1, grades: 1 })`,
        },
      },
      { type: 'h3', text: 'Array Queries, Pagination, Join-Like Lookups & Counts' },
      {
        type: 'code',
        label: 'Array Queries, Sorting, Pagination, Join-like & countDocuments',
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

// Combined top MongoDB students
db.students.find({ course: 'MongoDB' }).sort({ grades: -1 }).limit(3)

// Join-like query with teachers
db.teachers.findOne({ name: 'Dr. Kumar' })
db.students.find({ teacherId: ObjectId("507f1f77bcf86cd799439011") })

// Count operations
db.students.countDocuments({ course: 'MongoDB' })
db.students.countDocuments({ enrolled: true })`,
        output: `grades: 95 -> Sara, Fatima
grades $all [90, 95] -> [] (no student scored both exact values 90 and 95)
grades $elemMatch > 90 -> Sara, Fatima
$expr avg > 85 -> Ali, Sara, Fatima
top MongoDB students -> Fatima, Ali
Dr. Kumar's students -> Ali, Fatima
countDocuments({ course: 'MongoDB' }) -> 2
countDocuments({ enrolled: true }) -> 4`,
        explanation:
          'Notice how `$all: [90, 95]` checks that BOTH exact values exist inside the array (returning `[]` on our seed), while `$elemMatch: { $gt: 90 }` matches when at least one single score beats 90 (`Sara` and `Fatima`). Pagination combines `.sort()`, `.skip()`, and `.limit()`.',
        run: {
          mode: 'mongo',
          code: `db.students.find({ grades: 95 }, { _id: 0, name: 1, grades: 1 })
db.students.find({ grades: { $all: [90, 95] } }, { _id: 0, name: 1, grades: 1 })
db.students.find({ grades: { $size: 3 } }, { _id: 0, name: 1 })
db.students.find({ grades: { $elemMatch: { $gt: 90 } } }, { _id: 0, name: 1, grades: 1 })
db.students.find({ $expr: { $gt: [{ $avg: "$grades" }, 85] } }, { _id: 0, name: 1, grades: 1 })
db.students.find({}, { _id: 0, name: 1, age: 1 }).sort({ age: -1 })
db.students.find({}, { _id: 0, name: 1, course: 1, age: 1 }).sort({ course: 1, age: -1 })
db.students.find({}, { _id: 0, name: 1 }).limit(3)
db.students.find({}, { _id: 0, name: 1 }).skip(2).limit(3)
db.students.find({ course: 'MongoDB' }, { _id: 0, name: 1, grades: 1 }).sort({ grades: -1 }).limit(3)
db.teachers.findOne({ name: 'Dr. Kumar' })
db.students.find({ teacherId: ObjectId("507f1f77bcf86cd799439011") }, { _id: 0, name: 1, course: 1 })
db.students.countDocuments({ course: 'MongoDB' })
db.students.countDocuments({ enrolled: true })`,
        },
      },
      { type: 'h3', text: 'Aggregation Pipelines (`.aggregate()`)' },
      {
        type: 'p',
        text: 'When `find()` is not enough, MongoDB’s **aggregation pipeline** transforms documents through sequential stages (`$match` → `$group` → `$project` → `$sort`). Our browser Mongo Worker runs real `mingo` aggregation pipelines!',
      },
      {
        type: 'code',
        label: 'course-analytics.mongo (Runnable `.aggregate()` Pipeline)',
        language: 'js',
        source: `// Enrolled student count & average age per course
db.students.aggregate([
  { $match: { enrolled: true } },
  { $group: { _id: '$course', count: { $sum: 1 }, avgAge: { $avg: '$age' } } },
  { $sort: { count: -1, _id: 1 } }
])

// Rank every student by average grade
db.students.aggregate([
  { $project: { _id: 0, name: 1, course: 1, avgGrade: { $avg: '$grades' } } },
  { $sort: { avgGrade: -1 } }
])`,
        output: `[
  { "_id": "MongoDB", "count": 2, "avgAge": 21.5 },
  { "_id": "Express", "count": 1, "avgAge": 24 },
  { "_id": "Node.js", "count": 1, "avgAge": 20 }
]
Top ranked: Fatima (95), Sara (91.67), Ali (87.67), Ahmed (81.67), Ravi (72.33)`,
        explanation:
          '`$match` filters first (just like `find()`), `$group` summarizes records by `_id: "$course"`, and `$sort` ranks the summarized output. `$project` computes derived fields like `avgGrade` without altering stored documents.',
        run: {
          mode: 'mongo',
          code: `db.students.aggregate([
  { $match: { enrolled: true } },
  { $group: { _id: '$course', count: { $sum: 1 }, avgAge: { $avg: '$age' } } },
  { $sort: { count: -1, _id: 1 } }
])
db.students.aggregate([
  { $project: { _id: 0, name: 1, course: 1, avgGrade: { $avg: '$grades' } } },
  { $sort: { avgGrade: -1 } }
])`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `// Using $gt directly against a calculated average without $expr
db.students.find({ { $avg: '$grades' }: { $gt: 85 } });`,
        right: `// Wrap aggregation expressions inside $expr
db.students.find({ $expr: { $gt: [{ $avg: '$grades' }, 85] } });`,
        why: 'Aggregation expressions like `$avg` only run inside `find()` when wrapped in `$expr` (or inside an `.aggregate()` stage).',
        language: 'js',
      },
      {
        wrong: `// Forgetting .sort() before .skip() and .limit() pagination
db.students.find().skip(2).limit(2);`,
        right: `// Always sort deterministically before paginating
db.students.find().sort({ age: 1 }).skip(2).limit(2);`,
        why: 'Without a deterministic `.sort()`, page 2 can duplicate or miss records whenever documents move on disk.',
        language: 'js',
      },
    ],
    bestPractices: [
      'Always place `$match` early in `.aggregate()` pipelines so fewer documents flow into `$group` and `$sort`.',
      'Always pair `.skip().limit()` pagination with a deterministic `.sort()`.',
      'Prefer `countDocuments(filter)` over fetching every document into Node.js just to read `.length`.',
      'Use `$in` for clean multi-value matches instead of verbose `$or` lists on the same field.',
    ],
    practice: [
      {
        title: 'Aggregate Average Grade per Course',
        prompt:
          'Write an `.aggregate()` pipeline on `students` that computes each student’s `avgGrade` using `$project`, filters to `avgGrade >= 85` using `$match`, and sorts highest first.',
        hint: 'Stages: `$project` → `$match: { avgGrade: { $gte: 85 } }` → `$sort: { avgGrade: -1 }`.',
        solution: `db.students.aggregate([
  { $project: { _id: 0, name: 1, course: 1, avgGrade: { $avg: '$grades' } } },
  { $match: { avgGrade: { $gte: 85 } } },
  { $sort: { avgGrade: -1 } }
])`,
        language: 'js',
      },
      {
        title: 'Find Enrolled Students Teaching Under Dr. Kumar',
        prompt:
          'Filter `students` where `enrolled: true` AND `teacherId` matches Dr. Kumar (`ObjectId("507f1f77bcf86cd799439011")`), sorted by `age` ascending, showing only `name` and `age`.',
        hint: 'Combine both conditions in one filter object (implicit `$and`) and chain `.sort({ age: 1 })`.',
        solution: `db.students.find(
  { enrolled: true, teacherId: ObjectId("507f1f77bcf86cd799439011") },
  { _id: 0, name: 1, age: 1 }
).sort({ age: 1 })`,
        language: 'js',
      },
    ],
    quiz: [
      {
        question: 'Which operator matches documents whose array contains at least one element meeting a condition?',
        options: ['$size', '$elemMatch', '$in', '$nor'],
        correct: 1,
        explanation:
          '`$elemMatch` tests whether at least one element in an array satisfies the supplied query criteria (e.g., `{ $gt: 90 }`).',
      },
      {
        question: 'Which stage filters documents inside an `.aggregate()` pipeline?',
        options: ['$where', '$match', '$filterBy', '$having'],
        correct: 1,
        explanation:
          '`$match` filters documents in an aggregation pipeline and works best near the start of the pipeline.',
      },
    ],
    revisionNotes: [
      'Comparison: `$gt`, `$gte`, `$lt`, `$lte`, `$eq`, `$ne`, `$in`, `$nin`.',
      'Logical: `$and` (implicit with multiple keys), `$or`, `$not`, `$nor`.',
      'Arrays & expressions: exact value, `$all`, `$size`, `$elemMatch`, and `$expr`.',
      'Use `.sort().skip().limit()` for pagination, `countDocuments()` for counts, and `.aggregate()` for summaries.',
    ],
    sandbox: {
      title: 'Run Advanced MongoDB Queries & Pipelines Live',
      description: 'Test `$gt`, `$in`, `$elemMatch`, `$expr/$avg`, pagination, `countDocuments`, and `.aggregate()`!',
      mode: 'mongo',
      code: `db.students.find({ age: { $gt: 21 } }, { _id: 0, name: 1, age: 1 })
db.students.find({ course: { $in: ['MongoDB', 'Node.js'] } }, { _id: 0, name: 1, course: 1 })
db.students.find({ grades: { $elemMatch: { $gt: 90 } } }, { _id: 0, name: 1, grades: 1 })
db.students.find({ $expr: { $gt: [{ $avg: "$grades" }, 85] } }, { _id: 0, name: 1, grades: 1 })
db.students.find().sort({ age: -1 }).skip(1).limit(3)
db.students.countDocuments({ enrolled: true })
db.students.aggregate([
  { $match: { enrolled: true } },
  { $group: { _id: '$course', count: { $sum: 1 }, avgAge: { $avg: '$age' } } },
  { $sort: { count: -1, _id: 1 } }
])`,
    },
  },
]

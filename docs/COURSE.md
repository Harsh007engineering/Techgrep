# Full-Stack Web Development in 90 Days

[Back to Techgrep](../README.md) · [Start the app](../README.md#quick-start) · [Development guide](DEVELOPMENT.md)

**90 daily tutorials · 6 phases · 153 practical tasks · 270 knowledge-check questions**

Choose any day from the roadmap in Techgrep or press **Ctrl/⌘ + K** to search by day number, title, or topic. Every lesson teaches its assigned topics from scratch before moving into a worked example, common mistakes, recap, practical task, and knowledge check.

[Web, HTML & CSS foundations](#phase-1) · [JavaScript & the browser](#phase-2) · [Modern frontend with React 19](#phase-3) · [Backend engineering](#phase-4) · [Security, testing & deployment](#phase-5) · [Full-stack capstones](#phase-6)

## Phase 1

**Web, HTML & CSS foundations** · How the web works, HTML5, CSS, Tailwind v4 & Git

| Day                                                        | Lesson                                                  | Topics                                                                   | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------ | ----------- | ---: | ------------------------ |
| [01](../curriculum/full-stack-web-dev/days01to08.ts#L5)    | How the Web Works, Developer Tools & Your First Page    | Client-Server & DNS, HTTP Request/Response, HTML, CSS & JS Roles         | Foundation  | ~30m | HTTP & Middleware Tracer |
| [02](../curriculum/full-stack-web-dev/days01to08.ts#L256)  | HTML Text, Links, Images & Lists                        | Heading Hierarchy, Inline Emphasis, Links & Attributes                   | Foundation  | ~30m | DOM Event Radar          |
| [03](../curriculum/full-stack-web-dev/days01to08.ts#L504)  | Semantic HTML, Landmarks & Page Structure               | Semantic vs Generic Tags, Page Landmarks, Accessibility Tree             | Foundation  | ~30m | DOM Event Radar          |
| [04](../curriculum/full-stack-web-dev/days01to08.ts#L748)  | HTML Forms, Inputs & Built-in Accessibility             | Form Labels & IDs, Input Types & Controls, Names & FormData              | Foundation  | ~35m | DOM Event Radar          |
| [05](../curriculum/full-stack-web-dev/days01to08.ts#L996)  | CSS Basics: Selectors, Cascade & Specificity            | External Stylesheets, CSS Selectors, Cascade & Specificity               | Foundation  | ~35m | Layout Physics           |
| [06](../curriculum/full-stack-web-dev/days01to08.ts#L1252) | CSS Units, Display & the Box Model                      | CSS Units, Display Modes, Box Model Layers                               | Foundation  | ~35m | Layout Physics           |
| [07](../curriculum/full-stack-web-dev/days01to08.ts#L1508) | CSS Positioning, Stacking Context & Layering            | Normal Flow & static, relative & absolute, fixed & sticky                | Concept     | ~35m | Layout Physics           |
| [08](../curriculum/full-stack-web-dev/days01to08.ts#L1753) | Flexbox: One-Dimensional Layouts & Alignment            | Flex Container & Axes, Alignment & gap, Wrapping & Sizing                | Concept     | ~35m | Layout Physics           |
| [09](../curriculum/full-stack-web-dev/days09to16.ts#L5)    | CSS Grid: Two-Dimensional Layouts & Auto-Placement      | Grid vs Flexbox, display: grid & fr math, minmax(0, 1fr) safety          | Concept     | ~30m | Layout Physics           |
| [10](../curriculum/full-stack-web-dev/days09to16.ts#L464)  | Responsive Design & Mobile-First Media Queries          | Viewport meta tag, Mobile-first CSS, min-width vs max-width              | Concept     | ~30m | Layout Physics           |
| [11](../curriculum/full-stack-web-dev/days09to16.ts#L901)  | CSS Custom Properties, Theming & Transitions            | Design tokens & var(), :root & subtree scope, currentColor & fallbacks   | Concept     | ~30m | Layout Physics           |
| [12](../curriculum/full-stack-web-dev/days09to16.ts#L1420) | Tailwind CSS v4 Fundamentals & Utility Workflow         | Utility-first CSS, v4 CSS-first setup, Spacing scale math                | Foundation  | ~30m | Layout Physics           |
| [13](../curriculum/full-stack-web-dev/days09to16.ts#L1780) | Tailwind v4 States, Dark Mode & Container Queries       | Responsive prefixes, Focus, group & peer, @theme design tokens           | Concept     | ~30m | Layout Physics           |
| [14](../curriculum/full-stack-web-dev/days09to16.ts#L2175) | Git Fundamentals: Snapshots, Staging & .gitignore       | Why version control & CLI, Git setup & git init, Three Git areas         | Foundation  | ~30m | Git & GitHub Graph       |
| [15](../curriculum/full-stack-web-dev/days09to16.ts#L2534) | Git Branches, Merging, Conflicts & GitHub PRs           | Branches & switch -c, Merges & conflicts, revert, reset & stash          | Concept     | ~35m | Git & GitHub Graph       |
| [16](../curriculum/full-stack-web-dev/days09to16.ts#L2900) | Phase 1 Project: Build & Ship a Responsive Landing Page | Project architecture, Mobile-first pricing grid, Tokens & <dialog> modal | Integration | ~35m | Git & GitHub Graph       |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 2

**JavaScript & the browser** · JS basics, DOM, async, fetch & TypeScript intro

| Day                                                        | Lesson                                                        | Topics                                                                                                    | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ----------- | ---: | ------------------------ |
| [17](../curriculum/full-stack-web-dev/days17to25.ts#L5)    | JavaScript Basics: Variables, Types & Operators               | Browser vs Node.js, Console & Modules, const, let & var                                                   | Foundation  | ~30m | Event Loop Machine       |
| [18](../curriculum/full-stack-web-dev/days17to25.ts#L251)  | Control Flow: Conditionals, Truthiness & Loops                | if / else if / else, switch & Ternary, Truthy & Falsy                                                     | Foundation  | ~30m | Event Loop Machine       |
| [19](../curriculum/full-stack-web-dev/days17to25.ts#L477)  | Functions, Parameters, Scope & Pure Logic                     | Function Syntax Forms, Parameters & return, Scope & TDZ                                                   | Foundation  | ~35m | Event Loop Machine       |
| [20](../curriculum/full-stack-web-dev/days17to25.ts#L703)  | Arrays & Transforming Data                                    | Indexing & .length, Mutating vs Safe Methods, Spread & Rest Syntax                                        | Concept     | ~35m | Event Loop Machine       |
| [21](../curriculum/full-stack-web-dev/days17to25.ts#L932)  | Objects, Destructuring & JSON                                 | Object Literals & Keys, Destructuring & Spread, Object Helpers                                            | Concept     | ~35m | Event Loop Machine       |
| [22](../curriculum/full-stack-web-dev/days17to25.ts#L1159) | Closures, `this`, Prototypes & Classes                        | Closures & Private State, this Call-Site Rules, Fixing Lost this                                          | Concept     | ~35m | Event Loop Machine       |
| [23](../curriculum/full-stack-web-dev/days17to25.ts#L1387) | Error Handling & ES Modules                                   | Error Types & Stacks, try / catch / finally, Throwing Errors                                              | Concept     | ~35m | Event Loop Machine       |
| [24](../curriculum/full-stack-web-dev/days17to25.ts#L1612) | Reading & Safely Updating the DOM                             | The DOM Tree, Selecting Elements, Creating & Styling Nodes                                                | Foundation  | ~30m | DOM Event Radar          |
| [25](../curriculum/full-stack-web-dev/days17to25.ts#L1839) | Browser Events, Bubbling & Event Delegation                   | addEventListener & Event, Capture, Target & Bubble, target vs currentTarget                               | Concept     | ~35m | DOM Event Radar          |
| [26](../curriculum/full-stack-web-dev/days26to34.ts#L5)    | Forms, Validation & Accessible Feedback                       | submit event on <form>, preventDefault() vs stopPropagation(), FormData & form.elements                   | Concept     | ~30m | DOM Event Radar          |
| [27](../curriculum/full-stack-web-dev/days26to34.ts#L454)  | Browser Storage & Safe Client Persistence                     | localStorage vs sessionStorage vs cookies, String-only API & JSON, Versioned keys & runtime validation    | Concept     | ~28m | DOM Event Radar          |
| [28](../curriculum/full-stack-web-dev/days26to34.ts#L879)  | Asynchronous JS: Promises & Chaining                          | Single-threaded non-blocking model, Callbacks & nesting pain, Three Promise states                        | Concept     | ~30m | Event Loop Machine       |
| [29](../curriculum/full-stack-web-dev/days26to34.ts#L1272) | async/await & Concurrent Requests                             | async return values & await, try / catch / finally, Avoiding await-in-a-loop waterfalls                   | Concept     | ~32m | Event Loop Machine       |
| [30](../curriculum/full-stack-web-dev/days26to34.ts#L1644) | The Event Loop, Microtasks & Batching                         | Call stack & Web APIs, Task vs microtask queues, Exact execution order tracing                            | Concept     | ~32m | Event Loop Machine       |
| [31](../curriculum/full-stack-web-dev/days26to34.ts#L2005) | HTTP Requests with fetch & Error Handling                     | HTTP request & response anatomy, Two-step fetch & body parsing, response.ok vs network rejection          | Concept     | ~30m | HTTP & Middleware Tracer |
| [32](../curriculum/full-stack-web-dev/days26to34.ts#L2380) | Controlling Async Flows: AbortController, Debounce & Throttle | Why rapid events break naive apps, AbortController & one-way AbortSignal, Trailing debounce & cancel()    | Walkthrough | ~35m | Event Loop Machine       |
| [33](../curriculum/full-stack-web-dev/days26to34.ts#L2794) | Intro to TypeScript for JavaScript Developers                 | Static types vs runtime JS (erasure), Annotations & type inference, interface vs type                     | Foundation  | ~32m | Event Loop Machine       |
| [34](../curriculum/full-stack-web-dev/days26to34.ts#L3165) | Phase 2 Project: Interactive Search & Saved Bookmarks App     | Safe DOM & event delegation, Generation counter + AbortController, Duplicate-submit lock with try/finally | Integration | ~35m | Event Loop Machine       |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 3

**Modern frontend with React 19** · Vite, components, state, hooks, routing & actions

| Day                                                        | Lesson                                                    | Topics                                                                                                   | Type        | Time | Optional X-Ray     |
| ---------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------- | ---: | ------------------ |
| [35](../curriculum/full-stack-web-dev/days35to43.ts#L5)    | Modern Tooling: npm, package.json & Vite                  | Node.js LTS & npm, package.json & lockfiles, npm scripts & ci                                            | Foundation  | ~30m | Event Loop Machine |
| [36](../curriculum/full-stack-web-dev/days35to43.ts#L339)  | Your First React 19 App: Components & JSX                 | UI as a function of data, createRoot & mounting, JSX syntax rules                                        | Foundation  | ~30m | Render Flasher     |
| [37](../curriculum/full-stack-web-dev/days35to43.ts#L710)  | Conditional Rendering, Lists & Stable Keys                | if, ternary & && rendering, The 0 && <Item /> gotcha, Rendering arrays with .map()                       | Concept     | ~30m | Render Flasher     |
| [38](../curriculum/full-stack-web-dev/days35to43.ts#L1055) | Interactivity & State with useState                       | Event handlers (onClick, onChange), Why local variables fail, useState & render snapshots                | Foundation  | ~30m | Render Flasher     |
| [39](../curriculum/full-stack-web-dev/days35to43.ts#L1413) | Immutable Updates for Objects & Arrays                    | Object.is reference checks, Object spread & nested updates, Array add, filter & map                      | Concept     | ~30m | Render Flasher     |
| [40](../curriculum/full-stack-web-dev/days35to43.ts#L1770) | Controlled Forms & Client-Side Form UX                    | Controlled vs uncontrolled inputs, Text, checkbox, select & textarea, Single form state object           | Concept     | ~32m | Render Flasher     |
| [41](../curriculum/full-stack-web-dev/days35to43.ts#L2187) | Side Effects, Dependencies & useEffect Cleanup            | Pure rendering vs effects, When NOT to use useEffect, Dependency array modes                             | Concept     | ~34m | Render Flasher     |
| [42](../curriculum/full-stack-web-dev/days35to43.ts#L2556) | Thinking in React: Component Structure & Lifting State    | 5-step Thinking in React, Minimal state vs derived data, Single source of truth                          | Concept     | ~30m | Render Flasher     |
| [43](../curriculum/full-stack-web-dev/days35to43.ts#L2926) | Reusable Custom Hooks                                     | The two Rules of Hooks, Sharing logic, not state, useHistory with undo stack                             | Concept     | ~34m | Render Flasher     |
| [44](../curriculum/full-stack-web-dev/days44to52.ts#L5)    | Refs, DOM Access & useImperativeHandle                    | useRef vs useState, DOM focus, scroll & selection, React 19 direct ref prop                              | Concept     | ~28m | Render Flasher     |
| [45](../curriculum/full-stack-web-dev/days44to52.ts#L562)  | React Design Systems with Tailwind v4                     | Reusable Button, Badge & MediaTile, Static class lookup maps, Fallback variants & native prop forwarding | Walkthrough | ~30m | Layout Physics     |
| [46](../curriculum/full-stack-web-dev/days44to52.ts#L1061) | Sharing State: Context & useReducer                       | Prop drilling vs scoped Context, React 19 <Context value={...}>, Nested provider overrides               | Concept     | ~32m | Render Flasher     |
| [47](../curriculum/full-stack-web-dev/days44to52.ts#L1616) | Client-Side Routing with React Router                     | MPAs vs SPAs, URL anatomy, pushState & popstate, Safe decodeURIComponent                                 | Concept     | ~30m | DOM Event Radar    |
| [48](../curriculum/full-stack-web-dev/days44to52.ts#L2177) | External Stores & Data Fetching Patterns                  | UI state vs server state, useSyncExternalStore, Referential snapshot stability                           | Concept     | ~32m | Render Flasher     |
| [49](../curriculum/full-stack-web-dev/days44to52.ts#L2622) | React 19 Actions, Optimistic UI & Suspense                | Form action & FormData, useActionState pending & errors, useOptimistic & rollback                        | Concept     | ~32m | Render Flasher     |
| [50](../curriculum/full-stack-web-dev/days44to52.ts#L3182) | React Performance: Profiling, useMemo & React.memo        | Render vs DOM commit, React DevTools Profiler, useMemo, useCallback & React.memo                         | Concept     | ~30m | Render Flasher     |
| [51](../curriculum/full-stack-web-dev/days44to52.ts#L3629) | Frontend Security & Web Accessibility Checklist           | JSX auto-escaping limits, Safe outbound URL validation, Keyboard navigation & focus traps                | Concept     | ~28m | DOM Event Radar    |
| [52](../curriculum/full-stack-web-dev/days44to52.ts#L4025) | Phase 3 Project: Build an Interactive Analytics Dashboard | Non-mutating sort & useMemo selector, Live feed useEffect teardown, Stable key={row.id} inline notes     | Integration | ~35m | Render Flasher     |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 4

**Backend engineering** · Node.js, REST, Express 5, MongoDB, Mongoose & SQL

| Day                                                        | Lesson                                                   | Topics                                                                                                       | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------- | ---: | ------------------------ |
| [53](../curriculum/full-stack-web-dev/days53to60.ts#L5)    | Backend Architecture & Node.js Fundamentals              | Request lifecycle, Node.js runtime, ES modules                                                               | Foundation  | ~30m | Event Loop Machine       |
| [54](../curriculum/full-stack-web-dev/days53to60.ts#L388)  | Node.js EventEmitter, Buffers & Streams                  | EventEmitter, Buffer & UTF-8, Stream chunking                                                                | Concept     | ~35m | Event Loop Machine       |
| [55](../curriculum/full-stack-web-dev/days53to60.ts#L844)  | Designing REST APIs & HTTP Semantics                     | REST principles, HTTP methods, Status codes                                                                  | Foundation  | ~30m | HTTP & Middleware Tracer |
| [56](../curriculum/full-stack-web-dev/days53to60.ts#L1136) | Your First Express 5 Server & Routing                    | Express 5 setup, Routing & params, express.json()                                                            | Foundation  | ~35m | HTTP & Middleware Tracer |
| [57](../curriculum/full-stack-web-dev/days53to60.ts#L1514) | Middleware Pipelines & Request Logging                   | Middleware pipeline, (req, res, next), Execution order                                                       | Concept     | ~30m | HTTP & Middleware Tracer |
| [58](../curriculum/full-stack-web-dev/days53to60.ts#L1871) | Express 5 Error Handling & Validation with Zod           | Express 5 async errors, Error middleware, Trust boundaries                                                   | Concept     | ~35m | HTTP & Middleware Tracer |
| [59](../curriculum/full-stack-web-dev/days53to60.ts#L2234) | Databases Explained: SQL vs. NoSQL & MongoDB Basics      | Why databases exist, SQL vs. NoSQL, Documents & BSON                                                         | Foundation  | ~30m | Aggregation Conveyor     |
| [60](../curriculum/full-stack-web-dev/days53to60.ts#L2551) | MongoDB CRUD & Query Operators                           | insert/find/update/delete, Atomic update operators, Filter operators                                         | Foundation  | ~35m | Aggregation Conveyor     |
| [61](../curriculum/full-stack-web-dev/days61to68.ts#L5)    | Data Modeling: Embedding vs. Referencing & Atomic Writes | Access-pattern-first modeling, Embedding vs referencing, Order snapshots & integer cents                     | Concept     | ~30m | Aggregation Conveyor     |
| [62](../curriculum/full-stack-web-dev/days61to68.ts#L438)  | Indexes, Query Plans & Cursor Pagination                 | Collection scans vs B-tree indexes, Compound indexes & ESR rule, Reading explain(executionStats)             | Concept     | ~30m | Aggregation Conveyor     |
| [63](../curriculum/full-stack-web-dev/days61to68.ts#L805)  | Mongoose Schemas, Models & Validation                    | Mongoose vs native MongoDB driver, Schema types, validators & strict mode, validateSync() & error inspection | Concept     | ~30m | Aggregation Conveyor     |
| [64](../curriculum/full-stack-web-dev/days61to68.ts#L1224) | MongoDB Aggregation Pipelines                            | Assembly-line stage thinking, Early $match filtering, $project vs $set reshaping                             | Concept     | ~30m | Aggregation Conveyor     |
| [65](../curriculum/full-stack-web-dev/days61to68.ts#L1602) | Joins, Facets & Conditional Optimistic Writes            | $lookup left outer join, $arrayElemAt & $ifNull fallbacks, $facet one-pass pagination                        | Concept     | ~32m | Aggregation Conveyor     |
| [66](../curriculum/full-stack-web-dev/days61to68.ts#L2040) | Connecting React & Express Full-Stack                    | client/ + server/ layout, Vite dev proxy vs CORS, Reusable api.js fetch wrapper                              | Walkthrough | ~30m | HTTP & Middleware Tracer |
| [67](../curriculum/full-stack-web-dev/days61to68.ts#L2475) | Relational Databases & SQL Essentials                    | Tables, primary & foreign keys, Core SQL CRUD queries, INNER JOIN vs LEFT JOIN                               | Foundation  | ~35m | Aggregation Conveyor     |
| [68](../curriculum/full-stack-web-dev/days61to68.ts#L2834) | Phase 4 Project: Build the Inventory & Orders API        | Express 5 + Zod + MongoDB service, GET /inventory/:sku & POST /orders, Atomic reservation & server pricing   | Integration | ~35m | Aggregation Conveyor     |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 5

**Security, testing & deployment** · Auth, RBAC, CORS, tests, live data, Docker & deploy

| Day                                                        | Lesson                                                       | Topics                                                                                                                                           | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ | ----------- | ---: | ------------------------ |
| [69](../curriculum/full-stack-web-dev/days69to76.ts#L5)    | Password Hashing, Salts & Authentication Basics              | Plaintext vs fast vs slow password hashes, Hashing vs encryption, Random per-password salts and cost factors                                     | Foundation  | ~30m | HTTP & Middleware Tracer |
| [70](../curriculum/full-stack-web-dev/days69to76.ts#L364)  | Sessions, JWTs & Rotating Refresh Cookies                    | Stateless HTTP: server sessions vs JWTs, Short-lived access JWTs with jose, HttpOnly, Secure, SameSite=Strict refresh cookies                    | Concept     | ~35m | HTTP & Middleware Tracer |
| [71](../curriculum/full-stack-web-dev/days69to76.ts#L764)  | Authorization, Roles, Ownership & Common Web Vulnerabilities | 401 vs 403 vs 404 access decisions, RBAC role checks and tenant ownership (IDOR), NoSQL operator injection and SQL parameterization              | Concept     | ~32m | HTTP & Middleware Tracer |
| [72](../curriculum/full-stack-web-dev/days69to76.ts#L1090) | CORS, Security Headers & Rate Limiting                       | Origins and Same-Origin Policy vs curl, OPTIONS preflight before auth, Exact allowlists, credentials, and Vary: Origin                           | Concept     | ~30m | HTTP & Middleware Tracer |
| [73](../curriculum/full-stack-web-dev/days69to76.ts#L1422) | Automated Testing: Unit, Integration & End-to-End            | Why automated tests beat manual clicking, Testing pyramid: unit, integration, E2E, Built-in node:test and node:assert/strict                     | Foundation  | ~35m | HTTP & Middleware Tracer |
| [74](../curriculum/full-stack-web-dev/days69to76.ts#L1770) | Real-Time Web Apps: Polling, SSE & WebSockets                | Comparing short polling, SSE, and WebSockets, Authenticated SSE streams and Last-Event-ID replay, Cleanup on res.on('close') and heartbeat pings | Concept     | ~32m | Event Loop Machine       |
| [75](../curriculum/full-stack-web-dev/days69to76.ts#L2133) | Docker, Docker Compose & CI with GitHub Actions              | Images vs containers ("works on my machine"), Minimal non-root Dockerfile and .dockerignore, docker-compose.yml DNS, volumes, healthchecks       | Foundation  | ~35m | Git & GitHub Graph       |
| [76](../curriculum/full-stack-web-dev/days69to76.ts#L2449) | Deploying Full-Stack Apps to Production                      | Local vs production differences and secrets, Serving React dist/ with Express 5 SPA fallback, Reverse proxies, HTTPS, CORS, and Secure cookies   | Integration | ~35m | HTTP & Middleware Tracer |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 6

**Full-stack capstones** · PulseBoard & BeaconWatch

### PulseBoard

Six guided milestone tutorials and a release review. [Local project guide](../kits/pulseboard/README.md)

| Day                                                        | Lesson                                                    | Topics                                      | Type           | Time | Optional X-Ray           |
| ---------------------------------------------------------- | --------------------------------------------------------- | ------------------------------------------- | -------------- | ---: | ------------------------ |
| [77](../curriculum/full-stack-web-dev/days77to83.ts#L6)    | PulseBoard 1 — Workspace memberships & switcher pipeline  | MongoDB, Aggregation, Multi-Tenancy         | Milestone 1    | ~25m | Aggregation Conveyor     |
| [78](../curriculum/full-stack-web-dev/days77to83.ts#L244)  | PulseBoard 2 — Role-protected issue transitions           | Express, Authorization, Multi-Tenancy       | Milestone 2    | ~25m | HTTP & Middleware Tracer |
| [79](../curriculum/full-stack-web-dev/days77to83.ts#L486)  | PulseBoard 3 — Stable compound cursor for sprint backlog  | MongoDB, Pagination, Indexing               | Milestone 3    | ~25m | Aggregation Conveyor     |
| [80](../curriculum/full-stack-web-dev/days77to83.ts#L729)  | PulseBoard 4 — Optimistic Kanban drag-and-drop & rollback | React, Optimistic UI, Drag and Drop         | Milestone 4    | ~25m | Render Flasher           |
| [81](../curriculum/full-stack-web-dev/days77to83.ts#L970)  | PulseBoard 5 — Reconciling live versioned board updates   | React, Effects, Subscriptions               | Milestone 5    | ~25m | Render Flasher           |
| [82](../curriculum/full-stack-web-dev/days77to83.ts#L1197) | PulseBoard 6 — Docker Compose review stack & PR merge     | Docker Compose, Networking, Volumes         | Milestone 6    | ~25m | Git & GitHub Graph       |
| [83](../curriculum/full-stack-web-dev/days77to83.ts#L1437) | PulseBoard 7 — Concurrent sprint release review           | Full-Stack, Optimistic Concurrency, MongoDB | Release review | ~30m | HTTP & Middleware Tracer |

### BeaconWatch

Six guided milestone tutorials and a release review. [Local project guide](../kits/beaconwatch/README.md)

| Day                                                        | Lesson                                                      | Topics                                | Type           | Time | Optional X-Ray           |
| ---------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------- | -------------- | ---: | ------------------------ |
| [84](../curriculum/full-stack-web-dev/days84to90.ts#L6)    | BeaconWatch 1 — Safe monitor registry CRUD API              | Express, Zod, Security                | Milestone 1    | ~25m | HTTP & Middleware Tracer |
| [85](../curriculum/full-stack-web-dev/days84to90.ts#L249)  | BeaconWatch 2 — Bounded health-check worker & timeouts      | Node.js, Concurrency, AbortController | Milestone 2    | ~25m | Event Loop Machine       |
| [86](../curriculum/full-stack-web-dev/days84to90.ts#L484)  | BeaconWatch 3 — Uptime & nearest-rank p95 latency metrics   | MongoDB, Aggregation, Metrics         | Milestone 3    | ~25m | Aggregation Conveyor     |
| [87](../curriculum/full-stack-web-dev/days84to90.ts#L744)  | BeaconWatch 4 — Incident hysteresis state machine           | State Machines, React, useReducer     | Milestone 4    | ~25m | Render Flasher           |
| [88](../curriculum/full-stack-web-dev/days84to90.ts#L982)  | BeaconWatch 5 — Idempotent webhook delivery & retries       | Node.js, Idempotency, Retries         | Milestone 5    | ~25m | Event Loop Machine       |
| [89](../curriculum/full-stack-web-dev/days84to90.ts#L1222) | BeaconWatch 6 — Accessible live SVG status page             | SVG, Accessibility, React             | Milestone 6    | ~25m | Layout Physics           |
| [90](../curriculum/full-stack-web-dev/days84to90.ts#L1484) | BeaconWatch 7 — Full incident status console release review | Full-Stack, Security, Event Bus       | Release review | ~30m | HTTP & Middleware Tracer |

[Back to the course overview](#full-stack-web-development-in-90-days)

<!-- Generated from the curriculum with npm run docs:course. -->

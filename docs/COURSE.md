# Full-Stack Web Development in 90 Days

[Back to Techgrep](../README.md) · [Start the app](../README.md#quick-start) · [Development guide](DEVELOPMENT.md)

**90 daily tutorials · 6 phases · 107 practical tasks · 270 knowledge-check questions**

Choose any day from the roadmap in Techgrep or press **Ctrl/⌘ + K** to search by day number, title, or topic. Every lesson teaches its assigned topics from scratch before moving into a worked example, common mistakes, recap, practical task, and knowledge check.

[Web foundations](#phase-1) · [JavaScript & the browser](#phase-2) · [Modern React](#phase-3) · [Backend engineering](#phase-4) · [Security & delivery](#phase-5) · [Full-stack capstones](#phase-6)

## Phase 1

**Web foundations** · HTML, CSS, Tailwind v4, Git & GitHub

| Day                                                        | Lesson                                                         | Topics                                                         | Type        | Time | Optional X-Ray     |
| ---------------------------------------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------- | ----------- | ---: | ------------------ |
| [01](../curriculum/full-stack-web-dev/days01to07.ts#L5)    | Semantic HTML & Document Structure                             | HTML5, Semantic elements, Landmarks                            | Foundation  | ~20m | DOM Event Radar    |
| [02](../curriculum/full-stack-web-dev/days01to07.ts#L286)  | Accessible HTML Forms & Labels                                 | HTML forms, Labels & ARIA, Input validation                    | Foundation  | ~25m | DOM Event Radar    |
| [03](../curriculum/full-stack-web-dev/days01to07.ts#L531)  | The CSS Box Model & box-sizing                                 | CSS box model, box-sizing, Padding & border                    | Foundation  | ~20m | Layout Physics     |
| [04](../curriculum/full-stack-web-dev/days01to07.ts#L774)  | Flexbox Layout & Toolbar Alignment                             | Flexbox, Main & cross axes, Auto margins                       | Concept     | ~25m | Layout Physics     |
| [05](../curriculum/full-stack-web-dev/days01to07.ts#L1038) | CSS Grid & Automatic Track Placement                           | CSS Grid, fr units & gap, minmax(0, 1fr)                       | Concept     | ~25m | Layout Physics     |
| [06](../curriculum/full-stack-web-dev/days01to07.ts#L1272) | Responsive Design & Media Queries                              | Mobile-first CSS, Media queries, Breakpoints                   | Concept     | ~25m | Layout Physics     |
| [07](../curriculum/full-stack-web-dev/days01to07.ts#L1522) | CSS Custom Properties & Scoped Theming                         | Custom properties, Inheritance, Fallbacks                      | Concept     | ~20m | Layout Physics     |
| [08](../curriculum/full-stack-web-dev/days08to15.ts#L5)    | Tailwind CSS v4 Utility-First Fundamentals                     | Tailwind v4, Utility classes, Spacing scale                    | Foundation  | ~20m | Layout Physics     |
| [09](../curriculum/full-stack-web-dev/days08to15.ts#L232)  | Tailwind Layout Grids & Tabular Typography                     | Grid utilities, Equal tracks, tabular-nums                     | Concept     | ~25m | Layout Physics     |
| [10](../curriculum/full-stack-web-dev/days08to15.ts#L474)  | Tailwind Interactive, Group & Peer States                      | Responsive prefixes, focus-visible, group & peer               | Concept     | ~25m | Layout Physics     |
| [11](../curriculum/full-stack-web-dev/days08to15.ts#L716)  | Tailwind v4 @theme, Dark Mode & Container Queries              | @theme tokens, Custom dark variant, Container queries          | Concept     | ~25m | Layout Physics     |
| [12](../curriculum/full-stack-web-dev/days08to15.ts#L955)  | Git Basics, Staging, Commits & .gitignore                      | Git snapshots, Staging index, git diff                         | Foundation  | ~25m | Git & GitHub Graph |
| [13](../curriculum/full-stack-web-dev/days08to15.ts#L1194) | Git Branches, Merging, Conflicts & Revert                      | Branches & merges, Merge conflicts, git revert                 | Concept     | ~25m | Git & GitHub Graph |
| [14](../curriculum/full-stack-web-dev/days08to15.ts#L1426) | GitHub Remotes, Forks & Pull Requests                          | Remotes & forks, fetch vs. pull, Feature branches              | Concept     | ~25m | Git & GitHub Graph |
| [15](../curriculum/full-stack-web-dev/days08to15.ts#L1678) | Phase 1 Integration: Pricing Page, Native Dialog & PR Workflow | Responsive pricing, Native <dialog>, Accessibility & top layer | Integration | ~30m | Git & GitHub Graph |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 2

**JavaScript & the browser** · Closures, DOM, promises & concurrency

| Day                                                        | Lesson                                                   | Topics                                                                 | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------------------- | ----------- | ---: | ------------------------ |
| [16](../curriculum/full-stack-web-dev/days16to23.ts#L5)    | Function scope, block scope & pure functions             | Call frames, Block scope & TDZ, Default parameters                     | Foundation  | ~20m | Event Loop Machine       |
| [17](../curriculum/full-stack-web-dev/days16to23.ts#L316)  | Closures & private state                                 | Lexical environments, Factory functions, Independent bindings          | Concept     | ~20m | Event Loop Machine       |
| [18](../curriculum/full-stack-web-dev/days16to23.ts#L584)  | Understanding this, callbacks & bind                     | Call-site rules, call, apply & bind, Arrow functions                   | Concept     | ~20m | DOM Event Radar          |
| [19](../curriculum/full-stack-web-dev/days16to23.ts#L861)  | Prototypes, constructors & shared methods                | The new operator, Prototype chain, Own vs shared data                  | Concept     | ~22m | Event Loop Machine       |
| [20](../curriculum/full-stack-web-dev/days16to23.ts#L1164) | ES modules, named & default exports & live bindings      | Module scope, Named vs default exports, Live bindings                  | Concept     | ~20m | Event Loop Machine       |
| [21](../curriculum/full-stack-web-dev/days16to23.ts#L1433) | Safe DOM rendering with textContent & replaceChildren    | DOM nodes vs HTML strings, XSS prevention, textContent                 | Foundation  | ~20m | DOM Event Radar          |
| [22](../curriculum/full-stack-web-dev/days16to23.ts#L1667) | DOM events, bubbling, delegation & closest               | Event phases, target vs currentTarget, Event delegation                | Concept     | ~22m | DOM Event Radar          |
| [23](../curriculum/full-stack-web-dev/days16to23.ts#L1910) | Form submit events, preventDefault & validation          | submit event, preventDefault vs stopPropagation, Number.isInteger      | Concept     | ~20m | DOM Event Radar          |
| [24](../curriculum/full-stack-web-dev/days24to32.ts#L5)    | Promises, chaining & error propagation                   | Promise states, .then() chaining, Detached promises                    | Concept     | ~22m | Event Loop Machine       |
| [25](../curriculum/full-stack-web-dev/days24to32.ts#L257)  | async/await, concurrency & Promise.allSettled            | async/await execution, Serial vs concurrent, Promise.all vs allSettled | Concept     | ~22m | Event Loop Machine       |
| [26](../curriculum/full-stack-web-dev/days24to32.ts#L496)  | The event loop, microtasks & batching                    | Call stack, Microtask vs task queue, queueMicrotask                    | Concept     | ~22m | Event Loop Machine       |
| [27](../curriculum/full-stack-web-dev/days24to32.ts#L762)  | fetch, URL encoding & HTTP error handling                | Two-step fetch, response.ok, encodeURIComponent                        | Concept     | ~22m | HTTP & Middleware Tracer |
| [28](../curriculum/full-stack-web-dev/days24to32.ts#L989)  | Cancel superseded searches with AbortController          | AbortController, One-way AbortSignal, Ignoring AbortError              | Concept     | ~22m | Event Loop Machine       |
| [29](../curriculum/full-stack-web-dev/days24to32.ts#L1257) | Debouncing user input with timers                        | Trailing debounce, clearTimeout / timer ID 0, Forwarding this & args   | Walkthrough | ~20m | Event Loop Machine       |
| [30](../curriculum/full-stack-web-dev/days24to32.ts#L1517) | Throttling high-frequency events                         | Leading throttle, Throttle vs debounce, Monotonic clocks               | Walkthrough | ~20m | Event Loop Machine       |
| [31](../curriculum/full-stack-web-dev/days24to32.ts#L1753) | Web Storage, JSON parsing & safe defaults                | localStorage strings, Versioned keys, JSON shape validation            | Concept     | ~20m | DOM Event Radar          |
| [32](../curriculum/full-stack-web-dev/days24to32.ts#L2001) | Integrating Phase 2 — race-free live search & safe saves | Generation counters, Duplicate-submit locks, AbortController cleanup   | Integration | ~28m | Event Loop Machine       |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 3

**Modern React** · React 19, hooks, form actions & design systems

| Day                                                        | Lesson                                            | Topics                                                          | Type        | Time | Optional X-Ray     |
| ---------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------- | ----------- | ---: | ------------------ |
| [33](../curriculum/full-stack-web-dev/days33to42.ts#L5)    | React components, JSX, props & composition        | Components, JSX compilation, Props & destructuring              | Foundation  | ~25m | Render Flasher     |
| [34](../curriculum/full-stack-web-dev/days33to42.ts#L310)  | State & immutable array/object updates            | useState, Render snapshots, Object.is equality                  | Concept     | ~25m | Render Flasher     |
| [35](../curriculum/full-stack-web-dev/days33to42.ts#L580)  | Rendering lists, reconciliation & stable keys     | List rendering, Reconciliation, Stable keys                     | Concept     | ~25m | Render Flasher     |
| [36](../curriculum/full-stack-web-dev/days33to42.ts#L849)  | State batching & functional updater queues        | Event batching, Render snapshots, Stale closures                | Concept     | ~20m | Render Flasher     |
| [37](../curriculum/full-stack-web-dev/days33to42.ts#L1120) | Side effects, dependencies & useEffect cleanup    | useEffect lifecycle, Dependency array, Cleanup functions        | Concept     | ~30m | Render Flasher     |
| [38](../curriculum/full-stack-web-dev/days33to42.ts#L1379) | Building reusable custom hooks                    | Custom hooks, Rules of hooks, Shared logic vs state             | Concept     | ~25m | Render Flasher     |
| [39](../curriculum/full-stack-web-dev/days33to42.ts#L1645) | Refs, React 19 ref prop & useImperativeHandle     | useRef, DOM refs, React 19 ref prop                             | Concept     | ~25m | Render Flasher     |
| [40](../curriculum/full-stack-web-dev/days33to42.ts#L1917) | Design-system button variants with Tailwind       | Tailwind variant maps, Static class scanning, Fallback variants | Walkthrough | ~20m | Layout Physics     |
| [41](../curriculum/full-stack-web-dev/days33to42.ts#L2188) | Container-aware React components & slots          | Container queries, Tailwind @container, Flex truncation         | Walkthrough | ~25m | Layout Physics     |
| [42](../curriculum/full-stack-web-dev/days33to42.ts#L2442) | Sharing scoped state with React Context           | createContext, React 19 provider syntax, useContext             | Concept     | ~25m | Render Flasher     |
| [43](../curriculum/full-stack-web-dev/days43to51.ts#L5)    | External Stores and useSyncExternalStore          | useSyncExternalStore, Subscriptions, Snapshots                  | Concept     | ~22m | Render Flasher     |
| [44](../curriculum/full-stack-web-dev/days43to51.ts#L291)  | Client-Side Routing, URLs, and Browser History    | URL Parsing, Dynamic Routes, Browser History                    | Concept     | ~25m | DOM Event Radar    |
| [45](../curriculum/full-stack-web-dev/days43to51.ts#L581)  | State Machines with useReducer                    | useReducer, State Machines, Transition Guards                   | Concept     | ~24m | Render Flasher     |
| [46](../curriculum/full-stack-web-dev/days43to51.ts#L843)  | React 19 Form Actions and useActionState          | Form Actions, useActionState, FormData                          | Concept     | ~25m | Render Flasher     |
| [47](../curriculum/full-stack-web-dev/days43to51.ts#L1136) | Optimistic UI with useOptimistic and Transitions  | useOptimistic, useTransition, Rollback                          | Concept     | ~25m | Render Flasher     |
| [48](../curriculum/full-stack-web-dev/days43to51.ts#L1455) | Suspense Boundaries and React 19 use()            | Suspense, use() API, Promise Identity                           | Concept     | ~25m | Event Loop Machine |
| [49](../curriculum/full-stack-web-dev/days43to51.ts#L1762) | Performance and Memoization with useMemo          | useMemo, React.memo, Object.is                                  | Concept     | ~22m | Render Flasher     |
| [50](../curriculum/full-stack-web-dev/days43to51.ts#L2031) | Safe Links and URL Origin Validation in React     | XSS Prevention, URL Origin, Allowlisting                        | Concept     | ~20m | DOM Event Radar    |
| [51](../curriculum/full-stack-web-dev/days43to51.ts#L2315) | Integrating Phase 3: Reliable Analytics Dashboard | Immutable Sort, useMemo, Effect Cleanup                         | Integration | ~30m | Render Flasher     |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 4

**Backend engineering** · Node.js, Express 5, MongoDB & Mongoose

| Day                                                        | Lesson                                               | Topics                                                 | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------ | ----------- | ---: | ------------------------ |
| [52](../curriculum/full-stack-web-dev/days52to59.ts#L5)    | Node.js EventEmitter & Listener Cleanup              | node:events, EventEmitter, Synchronous Dispatch        | Foundation  | ~20m | Event Loop Machine       |
| [53](../curriculum/full-stack-web-dev/days52to59.ts#L266)  | Node.js Streams, Pipeline & Backpressure             | Streams, Readable.from, Async Generators               | Concept     | ~25m | Event Loop Machine       |
| [54](../curriculum/full-stack-web-dev/days52to59.ts#L514)  | Buffers, UTF-8 Decoding & Line Framing               | Buffer, UTF-8, TextDecoder                             | Concept     | ~25m | Event Loop Machine       |
| [55](../curriculum/full-stack-web-dev/days52to59.ts#L782)  | Express 5 Routing, Params & Query Strings            | Express 5, HTTP Methods, req.params                    | Foundation  | ~20m | HTTP & Middleware Tracer |
| [56](../curriculum/full-stack-web-dev/days52to59.ts#L1018) | REST Lifecycle: POST 201, Location & DELETE 204      | express.json(), 201 Created, Location Header           | Concept     | ~20m | HTTP & Middleware Tracer |
| [57](../curriculum/full-stack-web-dev/days52to59.ts#L1264) | Express Middleware Pipeline & Request Tracing        | Middleware, next(), Pipeline Order                     | Concept     | ~20m | HTTP & Middleware Tracer |
| [58](../curriculum/full-stack-web-dev/days52to59.ts#L1476) | Express 5 Async Errors & Safe Error Responses        | Express 5, Error Middleware, res.headersSent           | Concept     | ~25m | HTTP & Middleware Tracer |
| [59](../curriculum/full-stack-web-dev/days52to59.ts#L1722) | Request Validation at the API Boundary with Zod      | Zod, z.strictObject, safeParse                         | Concept     | ~25m | HTTP & Middleware Tracer |
| [60](../curriculum/full-stack-web-dev/days60to68.ts#L5)    | Cursor (Keyset) Pagination for Changing Feeds        | Cursor Pagination, Keyset Queries, Lookahead limit + 1 | Concept     | ~25m | HTTP & Middleware Tracer |
| [61](../curriculum/full-stack-web-dev/days60to68.ts#L244)  | MongoDB Data Modeling: Embedding vs. Referencing     | MongoDB, Data Modeling, Embedding vs Referencing       | Concept     | ~25m | Aggregation Conveyor     |
| [62](../curriculum/full-stack-web-dev/days60to68.ts#L461)  | Atomic Conditional Updates in MongoDB                | Atomic Updates, Race Conditions, $gte                  | Concept     | ~25m | Aggregation Conveyor     |
| [63](../curriculum/full-stack-web-dev/days60to68.ts#L686)  | Compound Indexes & Prefix Sorting Rules              | Compound Indexes, B-Tree Prefix, ESR Rule              | Concept     | ~25m | Aggregation Conveyor     |
| [64](../curriculum/full-stack-web-dev/days60to68.ts#L877)  | Mongoose Schemas, Validation & Virtuals              | Mongoose, Schema Validation, strict Mode               | Concept     | ~25m | Aggregation Conveyor     |
| [65](../curriculum/full-stack-web-dev/days60to68.ts#L1103) | MongoDB Aggregation Pipelines                        | Aggregation Pipeline, $match, $unwind                  | Concept     | ~30m | Aggregation Conveyor     |
| [66](../curriculum/full-stack-web-dev/days60to68.ts#L1347) | Joins & Metadata with $lookup and $facet             | $lookup, Left Outer Join, $arrayElemAt / $ifNull       | Concept     | ~25m | Aggregation Conveyor     |
| [67](../curriculum/full-stack-web-dev/days60to68.ts#L1606) | Optimistic Concurrency with HTTP ETags & If-Match    | ETag, If-Match, Optimistic Concurrency                 | Concept     | ~25m | HTTP & Middleware Tracer |
| [68](../curriculum/full-stack-web-dev/days60to68.ts#L1847) | Integrating Phase 4: Hardened Inventory & Orders API | Express 5, Zod Validation, Atomic updateOne            | Integration | ~30m | Aggregation Conveyor     |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 5

**Security & delivery** · Authentication, live data, tests & CI

| Day                                                        | Lesson                                                | Topics                                                                        | Type        | Time | Optional X-Ray           |
| ---------------------------------------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------------------- | ----------- | ---: | ------------------------ |
| [69](../curriculum/full-stack-web-dev/days69to76.ts#L5)    | Secure password hashing with bcrypt & salts           | Password hashing, Salts & work factor, bcryptjs async API                     | Foundation  | ~25m | HTTP & Middleware Tracer |
| [70](../curriculum/full-stack-web-dev/days69to76.ts#L319)  | JWTs & rotating HttpOnly refresh cookies              | Access JWTs with jose, Opaque refresh tokens, HttpOnly cookie flags           | Concept     | ~28m | HTTP & Middleware Tracer |
| [71](../curriculum/full-stack-web-dev/days69to76.ts#L671)  | Authorization, roles, ownership & preventing IDOR     | 401 vs 403 status codes, RBAC roles, Tenant ownership & IDOR                  | Concept     | ~26m | HTTP & Middleware Tracer |
| [72](../curriculum/full-stack-web-dev/days69to76.ts#L1011) | CORS, origins & preflight requests                    | Same-origin policy, Origins & CORS headers, OPTIONS preflight                 | Concept     | ~25m | HTTP & Middleware Tracer |
| [73](../curriculum/full-stack-web-dev/days69to76.ts#L1324) | Rate limiting & writing effective tests               | Fixed-window buckets, HTTP 429 & Retry-After, Injectable clocks               | Concept     | ~26m | HTTP & Middleware Tracer |
| [74](../curriculum/full-stack-web-dev/days69to76.ts#L1666) | Real-time communication with WebSockets               | Polling vs SSE vs WebSockets, Validating JSON frames, Sequence deduplication  | Concept     | ~26m | Event Loop Machine       |
| [75](../curriculum/full-stack-web-dev/days69to76.ts#L1956) | CI pipelines with GitHub Actions & YAML               | YAML syntax & indentation, Pull-request triggers, Least-privilege permissions | Concept     | ~25m | Git & GitHub Graph       |
| [76](../curriculum/full-stack-web-dev/days69to76.ts#L2243) | Integrating Phase 5: authenticated Server-Sent Events | SSE wire format, Auth before streaming, Last-Event-ID replay                  | Integration | ~30m | HTTP & Middleware Tracer |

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

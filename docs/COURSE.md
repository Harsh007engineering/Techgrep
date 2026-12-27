# Full-Stack Web Development in 90 Days

[Back to Techgrep](../README.md) · [Start the app](../README.md#quick-start) · [Author a lesson](../CONTRIBUTING.md)

**90 lessons · 6 phases · 340 behavioral checks**

Choose a day in the roadmap or use **Ctrl/⌘ + K** in Techgrep to search by title. Each day number below links to the lesson source on GitHub, including its reference answer. Try the exercise in the app first if you want to avoid spoilers.

[Web foundations](#phase-1) · [JavaScript & the browser](#phase-2) · [Modern React](#phase-3) · [Backend engineering](#phase-4) · [Security & delivery](#phase-5) · [Full-stack capstones](#phase-6)

## Phase 1

**Web foundations** · HTML, CSS, Tailwind v4, Git & GitHub

| Day                                                           | Lab                                | Challenge       | X-Ray              | Checks |
| ------------------------------------------------------------- | ---------------------------------- | --------------- | ------------------ | -----: |
| [01](../curriculum/full-stack-web-dev/foundations.ts#L4)      | Give a page structure              | Build from spec | DOM Event Radar    |      4 |
| [02](../curriculum/full-stack-web-dev/core.ts#L5)             | Make the invite form accessible    | Incident        | DOM Event Radar    |      4 |
| [03](../curriculum/full-stack-web-dev/core.ts#L64)            | Stop a card from overflowing       | Incident        | Layout Physics     |      3 |
| [04](../curriculum/full-stack-web-dev/core.ts#L121)           | Align a flexible toolbar           | Build from spec | Layout Physics     |      3 |
| [05](../curriculum/full-stack-web-dev/core.ts#L188)           | Build a photo contact sheet        | Refactor        | Layout Physics     |      3 |
| [06](../curriculum/full-stack-web-dev/core.ts#L250)           | Design a responsive results page   | Incident        | Layout Physics     |      4 |
| [07](../curriculum/full-stack-web-dev/core.ts#L312)           | Scope a theme without duplication  | Refactor        | Layout Physics     |      3 |
| [08](../curriculum/full-stack-web-dev/utilities.ts#L5)        | Assemble a utility-first profile   | Build from spec | Layout Physics     |      4 |
| [09](../curriculum/full-stack-web-dev/utilities.ts#L66)       | Refactor a cluttered metrics row   | Refactor        | Layout Physics     |      4 |
| [10](../curriculum/full-stack-web-dev/utilities.ts#L134)      | Expose keyboard and pointer states | Incident        | Layout Physics     |      5 |
| [11](../curriculum/full-stack-web-dev/utilities.ts#L208)      | Theme a container-aware widget     | Build from spec | Layout Physics     |      5 |
| [12](../curriculum/full-stack-web-dev/versionControl.ts#L5)   | Commit only the intended files     | Build from spec | Git & GitHub Graph |      4 |
| [13](../curriculum/full-stack-web-dev/versionControl.ts#L62)  | Reconcile two price changes        | Incident        | Git & GitHub Graph |      3 |
| [14](../curriculum/full-stack-web-dev/versionControl.ts#L116) | Ship through a protected branch    | Build from spec | Git & GitHub Graph |      4 |
| [15](../curriculum/full-stack-web-dev/versionControl.ts#L179) | Rescue a pricing release           | Boss lab        | Git & GitHub Graph |      6 |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 2

**JavaScript & the browser** · Closures, DOM, promises & concurrency

| Day                                                       | Lab                                  | Challenge       | X-Ray                    | Checks |
| --------------------------------------------------------- | ------------------------------------ | --------------- | ------------------------ | -----: |
| [16](../curriculum/full-stack-web-dev/javascript.ts#L5)   | Isolate a checkout calculation       | Incident        | Event Loop Machine       |      3 |
| [17](../curriculum/full-stack-web-dev/javascript.ts#L53)  | Build private ticket counters        | Build from spec | Event Loop Machine       |      3 |
| [18](../curriculum/full-stack-web-dev/javascript.ts#L113) | Keep this across callbacks           | Incident        | DOM Event Radar          |      3 |
| [19](../curriculum/full-stack-web-dev/javascript.ts#L169) | Share behavior through prototypes    | Refactor        | Event Loop Machine       |      3 |
| [20](../curriculum/full-stack-web-dev/javascript.ts#L235) | Publish a small ES module            | Build from spec | Event Loop Machine       |      3 |
| [21](../curriculum/full-stack-web-dev/browser.ts#L5)      | Render comments as text              | Attack & patch  | DOM Event Radar          |      3 |
| [22](../curriculum/full-stack-web-dev/browser.ts#L76)     | Delegate actions on a changing list  | Incident        | DOM Event Radar          |      3 |
| [23](../curriculum/full-stack-web-dev/browser.ts#L149)    | Validate a booking at submit time    | Build from spec | DOM Event Radar          |      3 |
| [24](../curriculum/full-stack-web-dev/browser.ts#L215)    | Preserve a promise chain             | Incident        | Event Loop Machine       |      3 |
| [25](../curriculum/full-stack-web-dev/browser.ts#L273)    | Load independent panels concurrently | Refactor        | Event Loop Machine       |      3 |
| [26](../curriculum/full-stack-web-dev/browser.ts#L329)    | Batch a burst into one microtask     | Refactor        | Event Loop Machine       |      3 |
| [27](../curriculum/full-stack-web-dev/requests.ts#L9)     | Handle HTTP failures explicitly      | Incident        | HTTP & Middleware Tracer |      3 |
| [28](../curriculum/full-stack-web-dev/requests.ts#L66)    | Cancel superseded searches           | Build from spec | Event Loop Machine       |      4 |
| [29](../curriculum/full-stack-web-dev/requests.ts#L138)   | Debounce an autosave draft           | Refactor        | Event Loop Machine       |      3 |
| [30](../curriculum/full-stack-web-dev/requests.ts#L202)   | Throttle map position updates        | Incident        | Event Loop Machine       |      3 |
| [31](../curriculum/full-stack-web-dev/requests.ts#L267)   | Recover damaged browser preferences  | Attack & patch  | DOM Event Radar          |      4 |
| [32](../curriculum/full-stack-web-dev/searchBoss.ts#L11)  | Stabilize live search                | Boss lab        | Event Loop Machine       |      4 |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 3

**Modern React** · React 19, hooks, form actions & design systems

| Day                                                       | Lab                                     | Challenge       | X-Ray              | Checks |
| --------------------------------------------------------- | --------------------------------------- | --------------- | ------------------ | -----: |
| [33](../curriculum/full-stack-web-dev/components.ts#L5)   | Compose reusable release cards          | Build from spec | Render Flasher     |      3 |
| [34](../curriculum/full-stack-web-dev/components.ts#L74)  | Update one item immutably               | Incident        | Render Flasher     |      3 |
| [35](../curriculum/full-stack-web-dev/components.ts#L150) | Keep drafts attached to their rows      | Incident        | Render Flasher     |      3 |
| [36](../curriculum/full-stack-web-dev/components.ts#L216) | Queue state updates safely              | Incident        | Render Flasher     |      3 |
| [37](../curriculum/full-stack-web-dev/components.ts#L280) | Disconnect obsolete subscriptions       | Incident        | Render Flasher     |      3 |
| [38](../curriculum/full-stack-web-dev/hooks.ts#L5)        | Extract a reusable undo hook            | Build from spec | Render Flasher     |      3 |
| [39](../curriculum/full-stack-web-dev/hooks.ts#L77)       | Expose a scoped editor handle           | Build from spec | Render Flasher     |      3 |
| [40](../curriculum/full-stack-web-dev/hooks.ts#L148)      | Build a button variant contract         | Refactor        | Layout Physics     |      4 |
| [41](../curriculum/full-stack-web-dev/hooks.ts#L222)      | Compose a responsive media tile         | Build from spec | Layout Physics     |      3 |
| [42](../curriculum/full-stack-web-dev/hooks.ts#L291)      | Scope settings with Context             | Build from spec | Render Flasher     |      3 |
| [43](../curriculum/full-stack-web-dev/dataFlow.ts#L5)     | Subscribe to an external store          | Refactor        | Render Flasher     |      3 |
| [44](../curriculum/full-stack-web-dev/dataFlow.ts#L71)    | Route deep links without losing history | Build from spec | DOM Event Radar    |      3 |
| [45](../curriculum/full-stack-web-dev/dataFlow.ts#L152)   | Model a guarded checkout reducer        | Refactor        | Render Flasher     |      4 |
| [46](../curriculum/full-stack-web-dev/dataFlow.ts#L225)   | Submit with a React 19 action           | Build from spec | Render Flasher     |      3 |
| [47](../curriculum/full-stack-web-dev/dataFlow.ts#L298)   | Roll back an optimistic star            | Incident        | Render Flasher     |      3 |
| [48](../curriculum/full-stack-web-dev/dashboard.ts#L5)    | Scope a Suspense boundary               | Build from spec | Event Loop Machine |      3 |
| [49](../curriculum/full-stack-web-dev/dashboard.ts#L73)   | Memoize the expensive selector          | Refactor        | Render Flasher     |      3 |
| [50](../curriculum/full-stack-web-dev/dashboard.ts#L141)  | Guard outbound resource links           | Attack & patch  | DOM Event Radar    |      3 |
| [51](../curriculum/full-stack-web-dev/dashboard.ts#L203)  | Repair the analytics dashboard          | Boss lab        | Render Flasher     |      6 |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 4

**Backend engineering** · Node.js, Express 5, MongoDB & Mongoose

| Day                                                      | Lab                                      | Challenge       | X-Ray                    | Checks |
| -------------------------------------------------------- | ---------------------------------------- | --------------- | ------------------------ | -----: |
| [52](../curriculum/full-stack-web-dev/nodeCore.ts#L5)    | Scope Node event listeners               | Incident        | Event Loop Machine       |      3 |
| [53](../curriculum/full-stack-web-dev/nodeCore.ts#L66)   | Stream an export with backpressure       | Refactor        | Event Loop Machine       |      3 |
| [54](../curriculum/full-stack-web-dev/nodeCore.ts#L135)  | Decode split UTF-8 records               | Incident        | Event Loop Machine       |      3 |
| [55](../curriculum/full-stack-web-dev/routes.ts#L5)      | Separate collection and detail routes    | Build from spec | HTTP & Middleware Tracer |      4 |
| [56](../curriculum/full-stack-web-dev/routes.ts#L80)     | Create and remove resources consistently | Incident        | HTTP & Middleware Tracer |      4 |
| [57](../curriculum/full-stack-web-dev/routes.ts#L168)    | Restore the middleware pipeline          | Incident        | HTTP & Middleware Tracer |      3 |
| [58](../curriculum/full-stack-web-dev/routes.ts#L240)    | Map rejected handlers to safe errors     | Attack & patch  | HTTP & Middleware Tracer |      3 |
| [59](../curriculum/full-stack-web-dev/contracts.ts#L5)   | Validate the write boundary with Zod     | Attack & patch  | HTTP & Middleware Tracer |      4 |
| [60](../curriculum/full-stack-web-dev/contracts.ts#L84)  | Page a changing feed by cursor           | Refactor        | HTTP & Middleware Tracer |      4 |
| [61](../curriculum/full-stack-web-dev/contracts.ts#L158) | Model an immutable purchase snapshot     | Build from spec | Aggregation Conveyor     |      3 |
| [62](../curriculum/full-stack-web-dev/contracts.ts#L220) | Reserve stock with one guarded update    | Incident        | Aggregation Conveyor     |      3 |
| [63](../curriculum/full-stack-web-dev/mongo.ts#L5)       | Design a compound index for a feed       | Refactor        | Aggregation Conveyor     |      4 |
| [64](../curriculum/full-stack-web-dev/mongo.ts#L62)      | Define a Mongoose document contract      | Build from spec | Aggregation Conveyor     |      3 |
| [65](../curriculum/full-stack-web-dev/mongo.ts#L129)     | Rank products by paid revenue            | Build from spec | Aggregation Conveyor     |      3 |
| [66](../curriculum/full-stack-web-dev/inventory.ts#L5)   | Join suppliers without losing products   | Incident        | Aggregation Conveyor     |      3 |
| [67](../curriculum/full-stack-web-dev/inventory.ts#L75)  | Reject stale inventory writes            | Integration     | HTTP & Middleware Tracer |      4 |
| [68](../curriculum/full-stack-web-dev/inventory.ts#L152) | Harden the Inventory & Orders API        | Boss lab        | Aggregation Conveyor     |      5 |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 5

**Security & delivery** · Authentication, live data, tests & CI

| Day                                                     | Lab                                        | Challenge       | X-Ray                    | Checks |
| ------------------------------------------------------- | ------------------------------------------ | --------------- | ------------------------ | -----: |
| [69](../curriculum/full-stack-web-dev/security.ts#L5)   | Repair legacy password storage             | Attack & patch  | HTTP & Middleware Tracer |      3 |
| [70](../curriculum/full-stack-web-dev/security.ts#L73)  | Rotate refresh cookies on every use        | Attack & patch  | HTTP & Middleware Tracer |      4 |
| [71](../curriculum/full-stack-web-dev/security.ts#L176) | Enforce object ownership and roles         | Attack & patch  | HTTP & Middleware Tracer |      4 |
| [72](../curriculum/full-stack-web-dev/delivery.ts#L10)  | Separate preflight from authentication     | Attack & patch  | HTTP & Middleware Tracer |      4 |
| [73](../curriculum/full-stack-web-dev/delivery.ts#L93)  | Test and enforce a rate budget             | Attack & patch  | HTTP & Middleware Tracer |      4 |
| [74](../curriculum/full-stack-web-dev/delivery.ts#L181) | Bridge live WebSocket messages             | Build from spec | Event Loop Machine       |      3 |
| [75](../curriculum/full-stack-web-dev/delivery.ts#L252) | Repair the pull-request pipeline           | Incident        | Git & GitHub Graph       |      4 |
| [76](../curriculum/full-stack-web-dev/streaming.ts#L10) | Replace polling with a secure event stream | Boss lab        | HTTP & Middleware Tracer |      5 |

[Back to the course overview](#full-stack-web-development-in-90-days)

## Phase 6

**Full-stack capstones** · PulseBoard & BeaconWatch

### PulseBoard

Complete six graded pull request milestones and a release review. [Local project guide](../kits/pulseboard/README.md)

| Day                                                       | Lab                                 | Challenge              | X-Ray                    | Checks |
| --------------------------------------------------------- | ----------------------------------- | ---------------------- | ------------------------ | -----: |
| [77](../curriculum/full-stack-web-dev/workspaces.ts#L7)   | Scope the workspace switcher        | PR 1 · Build from spec | Aggregation Conveyor     |      4 |
| [78](../curriculum/full-stack-web-dev/workspaces.ts#L88)  | Protect issue transitions by role   | PR 2 · Attack & patch  | HTTP & Middleware Tracer |      5 |
| [79](../curriculum/full-stack-web-dev/workspaces.ts#L192) | Stabilize the sprint backlog cursor | PR 3 · Refactor        | Aggregation Conveyor     |      4 |
| [80](../curriculum/full-stack-web-dev/kanban.ts#L5)       | Make Kanban moves optimistic        | PR 4 · Incident        | Render Flasher           |      5 |
| [81](../curriculum/full-stack-web-dev/sync.ts#L5)         | Reconcile live board updates        | PR 5 · Incident        | Render Flasher           |      4 |
| [82](../curriculum/full-stack-web-dev/shipping.ts#L5)     | Ship a reproducible review stack    | PR 6 · Integration     | Git & GitHub Graph       |      6 |
| [83](../curriculum/full-stack-web-dev/pulseRelease.ts#L6) | Review a concurrent sprint release  | Release review         | HTTP & Middleware Tracer |      7 |

### BeaconWatch

Complete six graded pull request milestones and a release review. [Local project guide](../kits/beaconwatch/README.md)

| Day                                                         | Lab                                      | Challenge              | X-Ray                    | Checks |
| ----------------------------------------------------------- | ---------------------------------------- | ---------------------- | ------------------------ | -----: |
| [84](../curriculum/full-stack-web-dev/monitors.ts#L7)       | Open a safe monitor registry             | PR 1 · Attack & patch  | HTTP & Middleware Tracer |      5 |
| [85](../curriculum/full-stack-web-dev/worker.ts#L6)         | Bound the health-check loop              | PR 2 · Refactor        | Event Loop Machine       |      5 |
| [86](../curriculum/full-stack-web-dev/metrics.ts#L5)        | Calculate uptime and tail latency        | PR 3 · Build from spec | Aggregation Conveyor     |      5 |
| [87](../curriculum/full-stack-web-dev/incidents.ts#L6)      | Stop flapping incident alerts            | PR 4 · Incident        | Render Flasher           |      5 |
| [88](../curriculum/full-stack-web-dev/notifications.ts#L14) | Deliver incident webhooks once per event | PR 5 · Refactor        | Event Loop Machine       |      5 |
| [89](../curriculum/full-stack-web-dev/charts.ts#L5)         | Draw a live, accessible status page      | PR 6 · Build from spec | Layout Physics           |      7 |
| [90](../curriculum/full-stack-web-dev/beaconRelease.ts#L6)  | Release the incident status console      | Release review         | HTTP & Middleware Tracer |      8 |

[Back to the course overview](#full-stack-web-development-in-90-days)

<!-- Generated from the curriculum with npm run docs:course. -->

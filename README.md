# Techgrep

**Learn full-stack web development step by step across 90 daily tutorials.** Techgrep is a local browser-based learning platform with complete beginner-friendly written lessons, worked examples, topic-aligned practical tasks, knowledge checks, optional interactive visualizers, and two downloadable MERN capstones.

[Quick start](#quick-start) · [Browse all 90 days](docs/COURSE.md) · [Capstones](#capstones) · [Development](docs/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home-light.png" alt="Techgrep home page with the Full-Stack Web Development track and roadmap" width="1440">
</picture>

## Quick start

Install [Node.js](https://nodejs.org/) 22.12 or newer with npm. Node 24 is recommended.

```sh
npm ci
npm start
```

Prefer a launcher? Extract the full project folder and open the launcher inside it.

| Windows                           | macOS                                                               | Linux                      |
| --------------------------------- | ------------------------------------------------------------------- | -------------------------- |
| Double-click `start-techgrep.bat` | Double-click `start-techgrep.command` or run `sh start-techgrep.sh` | Run `sh start-techgrep.sh` |

The first launch installs locked dependencies (if not already installed), builds the app, and opens [Techgrep on your computer](http://127.0.0.1:4173/). Keep the terminal open while you study. Press **Ctrl+C** to stop. The platform runs completely locally with no account, API keys, Docker, or database server required for reading the tutorials.

## What a day looks like

Every lesson puts **learning before practice**, following the 6-phase, 90-day sequence from beginner foundations to full-stack integration:

1. **Read the tutorial.** Clear explanations written for beginners starting from scratch—what each concept is, why it matters, how it works, and how to use it—with annotated code snippets, expected outputs, and comparison tables.
2. **Follow the worked example.** Walk through a concrete, realistic scenario step by step to see how today's concepts fit together in complete code.
3. **Avoid common mistakes & recap.** Review the pitfalls beginners hit most often, side-by-side fixes, and a concise recap you can scan in seconds.
4. **Practice & check understanding.** Complete a small, topic-aligned practical task with a saveable checklist and optional reference solution, then answer quick comprehension questions with instant explanations.
5. **Explore visually (optional).** Jump directly to the matching model inside **X-Ray Lab** whenever you want an interactive diagram of the concept—nothing is gated or locked behind exercises.

## Course map

**Full-Stack Web Development** is the live track. AI Engineering, Java & OOPS, and Python remain planned tracks with topic previews.

| Days                                | Skills                                                                | Project / milestone focus                               |
| ----------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------- |
| [01–16](docs/COURSE.md#phase-1)     | How the web works, HTML5, CSS, Flexbox, Grid, Tailwind v4 & Git       | Responsive landing page, accessible modal & PR workflow |
| [17–34](docs/COURSE.md#phase-2)     | JS fundamentals, DOM, storage, async/await, `fetch` & TypeScript intro | Race-free live search & saved bookmarks app             |
| [35–52](docs/COURSE.md#phase-3)     | npm, Vite, React 19, state, hooks, Router, actions & accessibility    | Interactive analytics dashboard                         |
| [53–68](docs/COURSE.md#phase-4)     | Node.js, REST, Express 5, Zod, MongoDB, Mongoose, full-stack & SQL    | Inventory & Orders API                                  |
| [69–76](docs/COURSE.md#phase-5)     | Auth, JWTs, RBAC, OWASP, CORS, testing, real-time, Docker & deploy    | Production deployment & CI workflow                     |
| [77–83](docs/COURSE.md#pulseboard)  | Workspaces, roles, cursors, optimistic Kanban and Docker Compose      | PulseBoard, a collaborative sprint tracker              |
| [84–90](docs/COURSE.md#beaconwatch) | Health checks, uptime, p95 latency, alerts and status pages           | BeaconWatch, a monitoring and status platform           |

[Browse all 90 daily tutorials →](docs/COURSE.md)

## Inside Techgrep

- **Course roadmap** with topic tags, reading times, phase progress bars, and live lesson/topic filtering.
- **X-Ray Lab** (`/x-ray`) with seven standalone interactive visualizers: Layout Physics, Event Loop Machine, Render Flasher, HTTP & Middleware Tracer, Aggregation Conveyor, Git & GitHub Graph, and DOM Event Radar.
- **Local progress tracking** (`localStorage`, v2 format with automatic migration from v1 backups). Mark days complete, track practical checklists, save quiz answers, flag lessons for review, and export/import JSON backups from the profile menu.
- **Keyboard search (`Ctrl/⌘ + K`)** finds any day number, title, topic, phase, planned track, or X-Ray visualizer.
- **Light and dark themes**, responsive mobile/tablet/desktop layouts, and keyboard-accessible controls.

## Capstones

Phase 6 walks through two full-stack MERN projects across 14 milestone tutorials (7 per project). Download the runnable local project kits from any capstone lesson or build both ZIPs with `npm run kits`.

- [**PulseBoard**](kits/pulseboard/README.md) — collaborative sprint tracker with workspaces, roles, compound cursors, optimistic Kanban moves, live updates, and Docker Compose.
- [**BeaconWatch**](kits/beaconwatch/README.md) — monitoring and status console with monitor CRUD, bounded health checks, uptime & p95 metrics, incident hysteresis, webhook retries, and an accessible live SVG status page.

## Development and verification

Techgrep uses **TypeScript, React 19, Vite, Tailwind CSS v4, and React Router 7**.

```sh
npm ci
npm run build
npm run docs:check
npm run verify:curriculum
npm run browsers
npm test
npm run test:accessibility
```

`npm run build` packages both capstone ZIPs, runs strict TypeScript type-checking, builds the production bundle, and validates required assets. `npm run verify:curriculum` checks all 90 days for completeness, structure, unique content, valid languages/X-Ray IDs, answer indexes, zero placeholders, and word counts.

# Techgrep

**Learn full-stack web development by shipping a small change every day.** Techgrep is a browser-based learning platform with a 90-day course, seven interactive visualizers, a live code editor and two MERN capstones.

[Quick start](#quick-start) · [Browse all 90 days](docs/COURSE.md) · [Capstones](#capstones) · [Development](docs/DEVELOPMENT.md) · [Contributing](CONTRIBUTING.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home-light.png" alt="Techgrep home page with the Full-Stack Web Development track and roadmap" width="1440">
</picture>

## Quick start

Install [Node.js](https://nodejs.org/) 22.12 or newer with npm. Node 24 is recommended. Clone the repository and start Techgrep.

```sh
git clone https://github.com/Harsh007engineering/Techgrep.git
cd Techgrep
npm start
```

Prefer a launcher? [Download the source ZIP](https://github.com/Harsh007engineering/Techgrep/archive/refs/heads/main.zip), extract it and open the launcher in the project folder.

| Windows                           | macOS                                                               | Linux                      |
| --------------------------------- | ------------------------------------------------------------------- | -------------------------- |
| Double-click `start-techgrep.bat` | Double-click `start-techgrep.command` or run `sh start-techgrep.sh` | Run `sh start-techgrep.sh` |

The first launch downloads the locked dependencies, builds the app and opens [Techgrep on your computer](http://127.0.0.1:4173/). Keep the terminal open while you learn. Press **Ctrl+C** to stop. The course runs locally without an account, API keys, Docker or a database server.

## What a day looks like

On **Day 32**, a slow search for `a` overwrites the newer result for `ab`. Submitting twice also saves twice. Your job is to reproduce the race and make the search reliable.

1. **Play.** Change the order in which requests finish in the Event Loop Machine.
2. **Predict.** Decide what the interface should show if the old request ignores cancellation. Read the explanation to unlock the Studio.
3. **Fix or build.** Edit the code in CodeMirror. Try it in the live preview. If you get stuck, open **Under the hood** or reveal a hint, from a small nudge to an annotated diff.
4. **Verify.** Run the checks. They exercise out-of-order responses, duplicate submissions, failed saves and listener cleanup.

![Day 32 in the dark Studio with the live search ticket, JavaScript editor and four passing behavioral tests](docs/screenshots/studio.png)

The 90 days include **340 behavioral checks**. Depending on the lesson, they inspect rendered pages, computed CSS, console output, HTTP responses, stored documents or the Git commit graph. You can solve a ticket in your own way.

## Course map

**Full-Stack Web Development** is the live track. AI Engineering, Java & OOPS and Python are planned tracks with topic previews.

| Days                                | Skills                                                            | What you fix or ship                                |
| ----------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------- |
| [01–15](docs/COURSE.md#phase-1)     | Semantic HTML, accessible forms, CSS, Tailwind v4, Git and GitHub | A responsive pricing page, modal and merge conflict |
| [16–32](docs/COURSE.md#phase-2)     | JavaScript, the DOM, promises, fetch and storage                  | A race-free live search                             |
| [33–51](docs/COURSE.md#phase-3)     | React 19, hooks, routing, actions and optimistic UI               | An analytics dashboard with fewer wasted renders    |
| [52–68](docs/COURSE.md#phase-4)     | Node streams, Express 5, validation, MongoDB and Mongoose         | An inventory and orders API                         |
| [69–76](docs/COURSE.md#phase-5)     | Sessions, permissions, CORS, live data, testing and CI            | An authenticated event stream                       |
| [77–83](docs/COURSE.md#pulseboard)  | Workspaces, roles, pagination and live updates                    | PulseBoard, a collaborative sprint tracker          |
| [84–90](docs/COURSE.md#beaconwatch) | Health checks, uptime, p95 latency and incident handling          | BeaconWatch, a monitoring and status platform       |

[Browse the complete syllabus with every lab, visualizer and test count →](docs/COURSE.md)

## Inside the workbench

Open **X-Ray Lab** to experiment independently of the course. Resize CSS containers, [rehearse a Git pull request](docs/screenshots/git-lab.png), step through the event loop, trace a DOM click, inspect React renders, follow Express middleware or rearrange a MongoDB pipeline.

| Shortcut                | Action                                              |
| ----------------------- | --------------------------------------------------- |
| Ctrl/⌘ + K              | Find a day, track, visualizer or page               |
| Ctrl/⌘ + Enter          | Run the current lesson's tests                      |
| Ctrl/⌘ + Shift + H      | Toggle teaching hints                               |
| Arrow keys on a divider | Resize a pane. Double-click to restore its default. |

**Progress stays in this browser.** Resume your draft from Home, flag a lesson for review or check the mastery grid for clean solves and solves with hints. Use the profile menu to export a track as JSON before changing browsers, devices or ports. Import only trusted backups because they include executable lesson drafts.

## Capstones

Each project has **six graded pull request milestones and a release review**. Try the optional **Take It Off-Rails** extension or download the full project from any capstone lesson.

- [**PulseBoard**](kits/pulseboard/README.md) lets you switch workspaces, move issues between Kanban lanes and watch changes arrive in another tab.
- [**BeaconWatch**](kits/beaconwatch/README.md) lets you simulate service failures, follow incident transitions, retry notifications and publish status changes to a local public view.

The downloadable projects include React, Tailwind, Express, MongoDB, tests, a Compose file and a README. Extract the whole ZIP. To build both ZIPs directly from this repository, run `npm ci` and `npm run kits`, then open `public/kits/`.

## Development and verification

Techgrep uses **TypeScript, React 19, Vite, Tailwind CSS v4 and CodeMirror 6**. The browser exercises run in isolated frames and workers. Git and GitHub use an in-memory graph, Express uses a local HTTP transport, and MongoDB exercises use Mingo. The downloadable projects run real servers against MongoDB. Use fictional data and trusted code in the labs.

```sh
npm ci
npm run browsers
npm run build
npm run docs:check
npm run verify:curriculum
npm test
```

The build includes TypeScript checks. The curriculum verifier runs every starter and solution through the Studio's grading adapters, checking that each starter fails a behavioral requirement and each solution passes. Playwright covers the learner journey, previews, saved progress and responsive layouts in both themes.

- [Development guide](docs/DEVELOPMENT.md) covers the runtime boundaries, accessibility checks, optional kit tests and troubleshooting.
- [Adding a track](ADDING_A_TRACK.md) explains the catalog, runner adapters and visualizer registry.
- [Contributing](CONTRIBUTING.md) describes lesson design, test quality and local review.

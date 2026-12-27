# Developing Techgrep

[Project overview](../README.md) · [Course guide](COURSE.md) · [Lesson design](../CONTRIBUTING.md) · [Add a track](../ADDING_A_TRACK.md)

## Run a development server

Use Node.js 22.12 or newer with npm. Node 24 is recommended. From the repository root, run the following commands.

```sh
npm ci
npm run browsers
npm run dev
```

Use the local URL printed by Vite for development. The launcher uses a different port, so export your progress from the profile menu before switching between the two.

## Find the right file

| Area                        | Starting point                                                                                                      |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Course order and content    | [Phase definitions and lesson lists](../curriculum/full-stack-web-dev/index.ts)                                     |
| Routes, search and progress | [App shell](../src/main.tsx), [navigation](../src/navigation.tsx), [saved state](../src/progress.ts)                |
| Lesson flow                 | [Studio](../src/Studio.tsx), [editor](../src/Editor.tsx), [output and assertions](../src/Output.tsx)                |
| Interactive models          | [X-Ray registry](../src/xray/index.tsx)                                                                             |
| Code execution              | [Adapter interface](../src/types.ts), [runner selection](../src/runtime/adapter.ts), [browser runtimes](../sandbox) |
| Downloadable MERN projects  | [Shared files](../kits/shared), [project packaging](../scripts/kits.mjs)                                            |
| Quality checks              | [Curriculum verifier](../scripts/verify.mjs), [browser tests](../tests)                                             |

## What runs where

- The platform uses TypeScript, React 19, Vite, Tailwind CSS v4, React Router and CodeMirror 6. [TrackRegistry](../src/tracks.ts) holds the catalog. The [visualizers](../src/xray/index.tsx) load on demand from a lesson ID and JSON preset. See [Adding a track](../ADDING_A_TRACK.md).
- Browser UI and JS run in opaque sandboxed frames. The page bundle uses the browser DOM, Sucrase, React, and the Tailwind compiler, including [CSS-first theme tokens](https://tailwindcss.com/docs/theme). Checks can mount different viewport widths. The state tester mirrors parsed hover and focus-visible selectors onto test attributes for repeatable pointer and keyboard checks.
- Server exercises use a local worker for most runs. Node-compatible events, streams, buffers and paths are bundled. Express 5 runs with an in-memory HTTP transport that exercises the router and [async error handling](https://expressjs.com/en/guide/error-handling/). The API client reuses the current preview session. Editing or refreshing starts a fresh one. Tests have independent state. Auth and combined React/API labs run in the isolated frame, with Web Crypto available on a secure local origin.
- Mingo runs document queries, updates and aggregation. Schema exercises use [Mongoose browser validation](https://mongoosejs.com/docs/browser.html). Index exercises use an instrumented ordered index. The local kits use a MongoDB server and the official Node driver.
- Git and GitHub use an in-memory commit graph. CI and Compose exercises parse YAML and evaluate supported job, service and readiness behavior. They never run learner shell commands. Network requests, streaming channels and clocks in exercises use local fixtures. The kit servers supply real HTTP and event streams.
- The frame policy blocks external resource loads and direct access to platform storage. Common loops have a work budget and the controller limits execution time. Use trusted learning code. Browser isolation cannot bound all CPU or memory usage, particularly in same-thread DOM work. This is a local learning environment. There is no server-side identity, proctoring or tamper-proof grading.

For deeper study, compare the exercises with [React's optimistic updates](https://react.dev/reference/react/useOptimistic), [OWASP password storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html), [refresh token rotation](https://www.rfc-editor.org/rfc/rfc9700.html), [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS), [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) and [Compose readiness](https://docs.docker.com/compose/how-tos/startup-order/). Test credentials and hashing cost settings in a lesson are for classroom use.

## Build and verify

On a fresh checkout, use `npm ci` and `npm run browsers`. Playwright installs its Chromium shell under `.cache/pw`. Use `npm run browsers -- --all` for Firefox and WebKit too. The repository-level npm configuration keeps the cache local and disables package lifecycle downloads. All build tasks are explicit. `npm run dev` prepares the sandbox bundles and kits before starting Vite. After editing `sandbox/`, rerun `npm run runtimes`.

| Command                      | Evidence                                                                                                          |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `npm run docs:check`         | All 90 day links, phase boundaries and check counts in the [course guide](COURSE.md)                              |
| `npm run check:env`          | Local toolchain and Chromium startup                                                                              |
| `npm run typecheck`          | Strict project, content and test types                                                                            |
| `npm run build`              | Browser bundles, deterministic capstone ZIPs, typecheck and production output                                     |
| `npm run verify:curriculum`  | All 90 records, clone detection, and 180 executions through the same grading adapters as the Studio               |
| `npm run test:runtimes`      | Browser, DOM, worker, Express, MongoDB, Git, workflow, integration and loop checks                                |
| `npm test`                   | Production Playwright interaction tests, all starter and solution previews, progress and screenshots              |
| `npm run test:accessibility` | Automated WCAG A/AA host-page checks with axe. Intentionally broken lesson frames have separate behavioral tests. |
| `npm run verify:kits`        | Extract both downloads, lint, test, build, run with temporary MongoDB and interact in Chromium                    |
| `npm run test:launcher`      | Smoke checks, same-port reuse, restart and saved state through the launcher                                       |

Build before running the production UI checks. `npm test -- audit` reruns the visual matrix. Screenshots go to `artifacts/audit/`. The curriculum verifier writes per-day results to `artifacts/curriculum.json`. Use `npm run verify:curriculum -- 52-68` for a subset or set `TECHGREP_BROWSER` to `firefox` or `webkit` for another engine.

The optional kit verifier downloads its database binary under `.cache/mongodb` on first use. It checks the Compose and CI plans locally. Executing Docker builds requires a separate Docker environment. No workflow is submitted to GitHub.

## Keep the public course guide current

The [syllabus](COURSE.md) is generated from the live track. After moving a lesson or editing a title, challenge, model or check, run `npm run docs:course` and include the updated guide in your change. Run `npm run docs:check` to verify that each entry points to its definition.

## Troubleshooting

- **The launcher reports an occupied port.** Close the other service or set `TECHGREP_PORT` to a free port. Returning to the original port restores access to its browser storage. Set `TECHGREP_NO_OPEN=1` to keep the launcher from opening another tab.
- **A browser test cannot find Chromium.** Run `npm run browsers` from the project root after installing the locked packages. The browser version must match Playwright.
- **An edit to the runtime does not appear.** Rebuild with `npm run runtimes` and reload the lesson. For production previews, run `npm run build` again.
- **A downloaded capstone is missing its shared files.** Unzip the complete project. The source folders under `kits/` are inputs to the packager. After `npm run kits`, both assembled ZIPs are in `public/kits/`.

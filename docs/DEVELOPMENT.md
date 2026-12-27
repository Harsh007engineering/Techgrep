# Developing Techgrep

[Project overview](../README.md) · [Course guide](COURSE.md) · [Add a track](../ADDING_A_TRACK.md)

## Run a development server

Use Node.js 22.12 or newer with npm. Node 24 is recommended.

```sh
npm ci
npm run dev
```

Vite serves the app locally (typically `http://127.0.0.1:5173`). The production launcher (`npm start`) uses `http://127.0.0.1:4173/`. Export your progress JSON from the profile menu before switching ports or browsers.

## Project structure

| Area                            | Starting point                                                                                                    |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Course order & 90 tutorials     | [Index](../curriculum/full-stack-web-dev/index.ts) and `curriculum/full-stack-web-dev/days*.ts`                   |
| Shared data types               | [src/types.ts](../src/types.ts)                                                                                   |
| App shell & routes              | [src/main.tsx](../src/main.tsx), [src/navigation.tsx](../src/navigation.tsx), [src/Pages.tsx](../src/Pages.tsx)   |
| Tutorial reader & practice flow | [src/LessonPage.tsx](../src/LessonPage.tsx), [src/CodeBlock.tsx](../src/CodeBlock.tsx), [src/lesson.css](../src/lesson.css) |
| Saved progress & backup import  | [src/progress.ts](../src/progress.ts) (`techgrep:v2:<slug>`, auto-migrates `v1`)                                  |
| Standalone interactive models   | [src/xray/index.tsx](../src/xray/index.tsx) (plus [src/runtime/git.ts](../src/runtime/git.ts) for GitGraph)      |
| Downloadable MERN capstone kits | [kits/shared](../kits/shared), [scripts/kits.mjs](../scripts/kits.mjs)                                            |
| Verification & docs generation  | [scripts/verify.mjs](../scripts/verify.mjs), [scripts/course-map.mjs](../scripts/course-map.mjs), [tests](../tests) |

## Verification commands

| Command                        | What it verifies                                                                                      |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `npm run docs:course`          | Regenerates `docs/COURSE.md` from `curriculum/full-stack-web-dev/index.ts`                            |
| `npm run docs:check`           | Confirms `docs/COURSE.md` matches the live 90-day curriculum and source line links                    |
| `npm run typecheck`            | Strict TypeScript check across `src`, `curriculum`, and `tests`                                       |
| `npm run build`                | Packages capstone ZIPs, runs typecheck, builds `dist/`, and validates assets                          |
| `npm run verify:curriculum`    | Audits all 90 daily tutorials (structure, uniqueness, word count, questions, tasks, no placeholders)  |
| `npm run browsers`             | Installs Playwright's Chromium shell under `.cache/pw`                                                |
| `npm test`                     | Runs Playwright E2E tests against the built preview server                                            |
| `npm run test:accessibility`   | Runs automated WCAG 2.0/2.1 A/AA checks with axe across desktop light and mobile dark states          |
| `npm run verify:kits`          | Extracts both capstone ZIPs, lints, tests, builds, and runs them against a temporary local MongoDB    |
| `npm run test:launcher`        | Runs launcher smoke checks against `scripts/start.mjs`                                                |

## Authoring or editing a lesson

Each day in `curriculum/full-stack-web-dev/days*.ts` conforms to the `Lesson` interface in [src/types.ts](../src/types.ts). After editing lessons, run:

```sh
npm run docs:course
npm run verify:curriculum
npm run typecheck
```

## Troubleshooting

- **Port already in use.** Close the other process or set `TECHGREP_PORT` to a free port before running `npm start`.
- **PowerShell script execution policy.** On Windows, if `npm` fails with `PSSecurityException`, run `npm.cmd` instead (or double-click `start-techgrep.bat`).
- **Missing Playwright browser.** Run `npm run browsers` before `npm test` or `npm run test:accessibility`.

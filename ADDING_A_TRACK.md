# Add a Techgrep track

The platform has three extension points. [TrackRegistry](src/tracks.ts) describes the catalog and course order. [RunnerRegistry](src/runtime/adapter.ts) maps language or exercise IDs to execution adapters. [VisualizerRegistry](src/xray/index.tsx) lazy-loads interactive models. [The shared types](src/types.ts) define the data crossing each boundary.

## 1. Keep a planned track honest

A catalog entry with a name, slug, icon and topic summary gets a Planned card. Search focuses the card in the catalog. It has no roadmap or Studio links. Use a unique, stable lowercase slug with hyphens. Renaming a live slug requires migrating its saved progress and old links.

Update the existing registry entry when a planned track goes live. For a new track, add its own entry. For example, a team building a debugging course could use this shape once its content exists.

```ts
import { lessons as debugging, phases as debuggingPhases } from '../curriculum/debugging'

// Inside TrackRegistry
{
  name: 'Debugging for the web',
  slug: 'debugging',
  icon: 'web',
  topics: 'Event tracing, request races and performance',
  lessons: debugging,
  phases: debuggingPhases,
}
```

The built-in icon IDs are `web`, `ai`, `java` and `python`. Add a new mark in [TrackIcon](src/ui.tsx) and supply both theme colors in [styles.css](src/styles.css) if the track needs its own icon.

## 2. Write the course data

Create `curriculum/<slug>/index.ts`. Export an ordered `Lesson[]` and `Phase[]`. Split large courses into topic files and concatenate them in the index. Use consecutive day numbers starting at one. Each phase has a name, topics, inclusive start and inclusive end. Cover each day exactly once.

Read [the authoring rules](CONTRIBUTING.md), [a short HTML day](curriculum/full-stack-web-dev/foundations.ts), [an API sequence](curriculum/full-stack-web-dev/routes.ts) and [a project release](curriculum/full-stack-web-dev/pulseRelease.ts). The optional [authoring helper](curriculum/full-stack-web-dev/author.ts) expands a reference change list at content load. Every runner ultimately receives plain strings.

| Fields                                            | What the Studio uses                                                                                          |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `day`, `title`, `style`, `brief`, `goal`          | A distinct title, challenge style, up to three brief sentences and the precise ticket                         |
| `xray`, `preset`, `experiment`                    | A registered ID, serializable configuration and a specific manipulation to try                                |
| `predict`                                         | A five-item tuple containing the prompt, two choices, zero-based answer and explanation                       |
| `under`                                           | A three-item tuple for mental model, debugging and real-world takeaway                                        |
| `hints`                                           | Three levels of help. The last annotates the generated starter-to-solution diff.                              |
| `runner`, `file`, `starter`, `solution`, `checks` | The adapter ID, editor filename, two complete drafts and runtime contracts                                    |
| `fixture`, `example`, `request`                   | Optional page markup, preview program or initial in-memory HTTP request                                       |
| `git`                                             | Optional second command draft, scenario and separate repository checks                                        |
| `offRails`, `project`                             | Optional independent extension and project metadata. The current flagship uses PRs 1–6 followed by release 7. |

`route(slug, day)` builds canonical paths such as `/tracks/debugging/day-01`. The registry feeds navigation, search, course metrics, progress and the backup selector. `/progress?track=debugging` selects that course. The featured home illustration and marketing copy deliberately describe the flagship.

### Author behavioral checks

`Check.name` is unique within a lesson and states the behavior expected. `Check.run` is shipped course data, never a test derived from the learner's code. The browser adapter runs an async check body. Return `true` on success or throw a useful error. `eq(actual, expected)` compares structured values. Set `width` to run a rendered check at a particular CSS viewport width.

```ts
const check = {
  name: 'Reject an empty note without changing the collection',
  run: `
    const before = await http('GET', '/notes')
    const invalid = await http('POST', '/notes', { title: '' })
    const after = await http('GET', '/notes')
    return eq(invalid.status, 422) && eq(after.body, before.body)
  `,
}
```

Checks sharing a viewport use one fresh lesson instance. Each new verification starts clean. Make setup explicit. Some tasks intentionally test sequences of writes, retries or streamed events. Avoid dependence on unspecified wall-clock delays. Use deferred promises, controlled inputs or `until(predicate)` for rendered changes.

- DOM helpers include `$`, `all`, `css`, `text`, `click`, `type`, `render` for React, and `unmount`.
- For JS or Node use the exported `api`, `eq` and `delay`. For HTTP use `http(method, path, body, headers)` and `stream(path, headers)`. The in-memory transport is in [http.mjs](sandbox/http.mjs).
- Git checks receive repository state as `api`. Inspect commits, snapshots, refs, conflicts and review outcomes.
- The server module allowlist lives in [server.mjs](sandbox/server.mjs). Adding a package to npm alone does not expose it to the learner.

## 3. Reuse or register a runner

Use an existing ID when its sandbox already has the language and dependencies you need. `RunnerAdapter` has a short `label`, a `preview` mode (`page`, `console`, `graph` or `http`) and an async `execute(request)` method. A specialized adapter can reuse a bundled runtime. This example preloads a document fixture for DOM exercises.

```ts
import { browserExecution, RunnerRegistry } from './adapter'
import type { RunnerAdapter } from '../types'

const listLab: RunnerAdapter = {
  label: 'DOM lists',
  preview: 'page',
  execute(request) {
    return browserExecution({
      ...request,
      lesson: {
        ...request.lesson,
        runner: 'dom',
        fixture: request.lesson.fixture ?? '<ul id="items"></ul>',
      },
    })
  },
}

RunnerRegistry['dom-list'] = listLab
```

If using a separate registration module, import it once at startup and in the verifier before dispatch. A direct entry in `RunnerRegistry` needs no registration side effect. Use the same ID in course data. Add a CodeMirror grammar for new file extensions in [Editor.tsx](src/Editor.tsx).

For a new runtime such as a WASM interpreter, load it only when selected. A worker or a restricted iframe should own compilation, memory, I/O and execution. Keep the platform origin and backup storage outside learner reach. Set a time limit, terminate on `request.signal`, release ports and object URLs, and give friendly load errors. A runtime that requires shared memory may also require isolation headers and compatible local assets in both Vite and the production launcher.

- In preview mode mount in `request.container`, stream text via `onLog` and return a `Report` containing logs and results. HTTP previews can register a sender with `onClient` and signal completion with `onResponse`.
- In test mode use a fresh instance. Map actual outcomes to one `{name, pass, detail?}` per declared check. New languages can interpret the check string as language-specific fixtures or serialized contracts.
- Use `Report.error` for compilation, startup, timeout or runtime failures. A broken starter should execute to completion and fail a behavioral assertion. Never award credit by searching source text.

## 4. Add an interactive model

Implement a default React component accepting `VisualProps` under `src/xray/`. Initialize it from `preset`, supply defaults for standalone use and call `onPlay()` after a learner manipulation. Release subscriptions and timers on unmount. The shared Reset button remounts the panel. Git-like models can also bind `commands` and `setCommands`.

Add a lazy registry entry with a name, Lucide icon, one-sentence description and `component: lazy(() => import('./YourModel'))`. The model is then available through search, `/x-ray/<id>` and every lesson that references it. Use container queries so it works in the standalone lab, narrow Studio and phone layout. Give each input a label and provide keyboard access and a text alternative for visual changes.

## 5. Verify before publishing a Live card

1. Add a verification entry for the new course. [verify.mjs](scripts/verify.mjs) contains the flagship's day count, style distribution, approved IDs, boss days and capstone checks. Keep those requirements for the existing track. Adapt the data import, metadata and ranges for a new one.
2. Test the new runtime in [the probe suite](scripts/probe.mjs). Verify a failing starter, passing reference, independent valid solution, malformed input and cancellation. Test the new model with real interactions like [models.spec.ts](tests/models.spec.ts).
3. Check search, deep links, roadmap, profile import/export and two tracks with the same day number. Use only `read(track)`, `update(track, day, patch)` and `useProgress(track)` for platform progress. Confirm one track's backup cannot replace another's.
4. Run `npm run build`, `npm run verify:curriculum`, `npm run test:runtimes`, `npm test` and `npm run test:accessibility`. Include the new course and both themes in the visual audit. Review its evidence before moving the card from Planned to Live.

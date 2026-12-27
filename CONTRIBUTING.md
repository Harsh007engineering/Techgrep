# Contributing to Techgrep

## Report a problem

[Open an issue](https://github.com/Harsh007engineering/Techgrep/issues/new/choose) with the lesson number or page, browser, steps to reproduce and expected behavior. Include the name of a failing check when relevant. Please keep credentials, personal information and exported progress files out of public issues.

## Prepare a change

1. Branch from `main`. Follow the [development guide](docs/DEVELOPMENT.md) to install the locked packages and start Vite.
2. Keep the change focused. For a bug, include a test that reproduces it. For UI changes, check keyboard navigation, both themes and a mobile width.
3. For curriculum changes, update the lesson and tests together. Run `npm run docs:course` to refresh the [90-day guide](docs/COURSE.md) and review any changed links.
4. Open a pull request describing the behavior, how you tested it and any limitations. Include screenshots for visible changes. Keep generated builds, downloads, caches and learner data out of the change.

See [Adding a track](ADDING_A_TRACK.md) for the registry, runtime and storage contracts.

## Building lessons

A lesson has one job. By the end, a learner should be able to point at a behavior, explain what caused it, and reproduce the fix in a different project.

## Editorial checks

- Lead with a concrete problem in three sentences or fewer. Explain the user impact, name a clear goal and make each acceptance condition observable.
- Give the learner a small experiment in the X-Ray and a prediction with a plausible wrong answer. Explain what changes and why, whichever answer they pick.
- Include a mental model, a diagnostic technique a developer can reuse and an engineering trade-off in Under the Hood.
- Write the first hint as a question about the mechanism. Point to the relevant API or location in the second. Annotate the reference change in the third.
- Alternate implementation, debugging, refactoring, defensive testing and integration. A later exercise should ask learners to transfer an earlier skill to a new context.
- For a boss or capstone, add an ungraded extension with a decision the learner has to make. Avoid giving the solution away.

## Test design

Exercise a meaningful failure and a successful path. Vary the inputs and include a boundary case when possible. Use computed layout at different viewport sizes for CSS, actual DOM interactions for UI and status, headers, body and stored data for APIs. For Git, inspect the commit graph and file snapshots. Never inspect learner source to decide whether to award credit.

When testing asynchronous work, control which request finishes first. Use a deferred promise for races, a disposable dataset for persistence and an explicit event sequence for real-time updates. Keep all data fictional and tests offline. Never ask for a real credential, external endpoint or personal information.

Run the same adapters in curriculum verification and in the learner's studio. A syntax error, failed dependency or sandbox timeout is an invalid starter. A correct reference must pass the whole suite.

## Local review

Run `npm run build`, `npm run docs:check`, `npm run verify:curriculum` and `npm test`. Check the lesson using only a keyboard and at a narrow phone width. Inspect both themes, the preview, the test messages, all hints, the saved draft and the reset path.

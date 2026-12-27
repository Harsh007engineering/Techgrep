# PulseBoard

A local MERN reference for days 77–83. You can create issues, move them between lanes, page through the backlog and observe updates in a second tab. The workspace and demo member selectors simulate verified sessions for study. Keep the project on your own machine and use fictional data.

## Start a sprint

Extract the **entire** ZIP. In the folder containing `docker-compose.yml`, run `docker compose up --build` with Docker Compose v2 and open [PulseBoard on port 3080](http://127.0.0.1:3080). The first build downloads dependencies. The app waits for the MongoDB health check before starting. [Compose startup order](https://docs.docker.com/compose/how-tos/startup-order/) explains the readiness gate.

Use `docker compose down` to stop the stack. The named volume retains sprint data. To run without Docker, install Node 24 and run `npm ci`, `npm run build`, then `npm start` with the environment variable `MONGO_URL` set to a local database such as `mongodb://127.0.0.1:27017/pulseboard`. The direct server listens on port 3000 by default.

## Reproduce the release review

1. Open two tabs on Skyline as Ada. Add a unique issue in the first and watch it arrive in the second.
2. Pause live sync in the first tab. In the second tab, move the issue to In progress.
3. In the first tab, drag the stale issue to Done or use the card's select control. Confirm the conflict warning and the authoritative In progress lane. Resume sync and try again.
4. Switch to Bay Studio as Ada. Verify that the reader can see cards and cannot move them. Switch to Lee and check editing access.
5. Create more than nine issues to exercise the descending compound cursor and the Load older issues button.

## Review the implementation

- `project.mjs` contains the membership fixture, the indexed query, write validation and conditional version update. A single atomic update matches workspace, id and version.
- `client.jsx` renders the responsive board. A temporary per-card override displays an optimistic move. A failed request discards that override and reloads the current board.
- `server.mjs` hosts the compiled React client, health endpoint and a server-sent event stream per workspace. The event invalidates a snapshot. The browser then reads fresh authorized data.
- `.github/workflows/checks.yml` runs on pull requests to main. It lints, tests, builds and checks the Docker image. No deployment step or credentials are included.

## Test and extend

Run `npm run lint` and `npm test`. Set `MONGO_TEST_URL` to a loopback MongoDB URI to enable the integration suite. It creates a uniquely named temporary database, tests simultaneous writers, then drops only that database.

Replace the fixture identities with verified sessions before considering any shared deployment. A multi-instance system would also need distributed invalidation. For an independent extension, add a versioned history of moves and a comparison view for stale edits.

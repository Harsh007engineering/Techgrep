# BeaconWatch

This local MERN reference implements the monitoring, reporting and incident workflow from days 84–90. The app probes three fixed HTTP fixtures on its own loopback port. A local notification receiver supports retry drills without third-party credentials. Use fictional data. The console models an operator session and has no production authentication.

## Start a drill

Extract the entire ZIP. In the folder containing `docker-compose.yml`, run `docker compose up --build` with Docker Compose v2. Visit the [operator console](http://127.0.0.1:3081) and the [public status view](http://127.0.0.1:3081/?view=public) in separate tabs. The first build needs network access for packages and images.

The named volume preserves data across `docker compose down` and the next startup. To run without Docker, use Node 24, run `npm ci` and `npm run build`, set `MONGO_URL` to a local database such as `mongodb://127.0.0.1:27017/beaconwatch`, then run `npm start`. This direct server uses port 3000 by default.

1. Wait for the first checks to populate. Add a Docs monitor. The worker checks new monitors and refreshes each according to its own interval.
2. On Public API, click **Fail check** three times before the next scheduled success. A manual check schedules the next check from now. Compare the incident history and graph in both tabs.
3. Click **Pass check** twice. The timeline should show one opening and one resolution. The worker writes an outbox record alongside each transition and delivers to the local receiver with a stable key.
4. Pause or remove the new monitor and refresh the public view. Removing a monitor also removes its local history.

## Inspect the design

- `project.mjs` keeps up to 96 checks per monitor. The MongoDB aggregation uses successful checks divided by total checks, then calculates exact nearest-rank p95 from measured durations. Timeouts count as failed checks and have no numeric latency. This differs from an [approximate percentile](https://www.mongodb.com/docs/manual/reference/operator/aggregation/percentile/).
- The last 20 samples power the SVG chart. The health badge follows the three-fail, two-pass rule. `server.mjs` emits an invalidation message and `client.jsx` fetches a new public summary.
- The single-process worker limits active work, uses a deadline on HTTP requests, and targets only the fixture allowlist. `/receiver` deduplicates by event id. Temporarily return HTTP 503 from that route to exercise outbox retry and replay after a restart.
- A public display mode hides the operator controls. An actual deployment needs authenticated operator routes and a separate access boundary. Do not publish this demo.

## Verify and extend

Run `npm run lint` and `npm test`. Set `MONGO_TEST_URL` to a loopback MongoDB URI for the integration tests. They create temporary isolated test databases and remove them after the suite. The supplied pull-request workflow runs lint, tests, the client build and Docker image build.

For an independent milestone, add a second local notification receiver with its own delivery state. Measure recovery time and document how you prevent successful deliveries from being sent again.

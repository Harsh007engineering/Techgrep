import { lesson, check as c, scenario as s } from './author'
import { pulse } from './projects'
export const shipping = [
  lesson({
    day: 82,
    project: pulse(6),
    title: 'Ship a reproducible review stack',
    style: 'Integration',
    runner: 'docker',
    xray: 'git',
    preset: { scenario: 'team' },
    brief:
      'PulseBoard starts before MongoDB is ready and drops sprint data when containers are replaced. Reviewers need a reproducible local build behind a protected main branch.',
    goal: 'Complete the Compose blueprint. Build web from this folder, wait for healthy mongo, connect to the pulseboard database, persist /data/db in a named volume, and publish only web on 127.0.0.1:3080 to port 3000. In Git, sync main, add release.md on branch deploy, publish it and merge an approved PR.',
    experiment:
      'Compare main and origin/main, then run git pull origin main. Create the deploy branch and use write release.md "Local stack" before staging and publishing the PR.',
    predict: [
      'Both containers are running, but the database refuses the first connection. What changes startup order until its probe succeeds?',
      'depends_on with condition service_healthy',
      'Publishing database port 27017',
      0,
      'A health dependency gates startup on the probe result. Host port mappings control reachability from outside the Compose network.',
    ],
    under: [
      'Each service has its own loopback address. Compose gives services internal DNS names, so web should connect to mongo. A named volume keeps the database files across a container replacement.',
      'The console is an offline model of this two-service contract. Use mapping syntax for environment, short port and volume syntax, and keep the supplied mongo probe. Compare a cold startup with a ready one. The local kit contains the actual Dockerfile and Compose project.',
      'Limit a local demo to loopback and keep database ports internal. Treat the PR as a review of migration, rollback and health behavior. Real processes also need retry policies if a dependency fails after startup.',
    ],
    hints: [
      'Database readiness, service discovery, durable data and host exposure are four separate settings. Verify the Git graph in X-Ray too.',
      'Set web.depends_on.mongo.condition to service_healthy. Use mongodb://mongo:27017/pulseboard and a top-level volumes mapping. Map data:/data/db for mongo. Publish a single web port and keep the database internal.',
      'The named volume outlives a replacement. The web process waits for the database ping. A reviewed merge on the synchronized deploy branch preserves the team’s existing README.',
    ],
    offRails:
      'Run the downloaded kit locally, create an issue, recreate the web and database containers and confirm persistence. Write an independent reviewer checklist for migrations and rollback, then automate a health check in a CI job.',
    starter: `services:
  web:
    build: .
    environment:
      MONGO_URL: mongodb://localhost:27017/pulseboard
    ports:
      - "3080:3000"
    depends_on:
      - mongo
  mongo:
    image: mongo:8
    ports:
      - "27017:27017"
    healthcheck:
      test: ["CMD", "mongosh", "--quiet", "--eval", "db.adminCommand('ping')"]
      interval: 5s
      timeout: 5s
      retries: 12`,
    solution: [
      ['mongodb://localhost', 'mongodb://mongo'],
      ['"3080:3000"', '"127.0.0.1:3080:3000"'],
      ['      - mongo', '      mongo:\n        condition: service_healthy'],
      ['    ports:\n      - "27017:27017"', '    volumes:\n      - data:/data/db'],
      ['      retries: 12', '      retries: 12\nvolumes:\n  data: {}'],
    ],
    example: `const cold=compose(api,{ready:false}),hot=compose(api);return {cold:cold.status,afterPing:hot.status,connected:hot.connected,database:hot.database,endpoints:hot.endpoints}`,
    checks: [
      c(
        'A cold database holds the web process until readiness',
        `compose(api,{ready:false}).status==='waiting'&&compose(api).status==='running'&&compose(api).healthy`,
      ),
      c(
        'The ready app connects by service name to pulseboard',
        `compose(api).connected&&compose(api).database==='pulseboard'`,
      ),
      c(
        'The host exposes only the loopback web endpoint',
        `eq(compose(api).endpoints,[{service:'web',ip:'127.0.0.1',host:3080,container:3000}])`,
      ),
      s(
        'Replacing the database container preserves a saved issue',
        `const cluster=compose(api);cluster.insert({id:7,title:'Write release'});cluster.recreate();return eq(cluster.read(7),{id:7,title:'Write release'})`,
      ),
    ],
    git: {
      scenario: 'team',
      starter: 'git status',
      solution: `git pull origin main
git switch -c deploy
write release.md "Local stack"
git add release.md
git commit -m "Document local stack"
git push origin deploy
gh pr create --title "Review local containers"
gh pr review --approve
gh pr merge`,
      checks: [
        c(
          'The deploy tip reached protected main through review',
          `api.pr?.status==='merged'&&api.pr.branch==='deploy'&&api.remote.deploy===api.refs.deploy&&api.nodes.find(n=>n.id===api.remote.main)?.parents.includes(api.refs.deploy)`,
        ),
        s(
          'Release notes and the upstream README coexist in the merge',
          `const files=api.nodes.find(n=>n.id===api.remote.main).files;return !!files['release.md']&&files['README.md']==='Welcome contributors'`,
        ),
      ],
    },
  }),
]

// A deterministic subset of GitHub Actions for the lesson. It never invokes a shell.
// Model fresh runners, trigger filters, prerequisites and failure propagation.
export function workflow(doc, { event = 'pull_request', base = 'main', fail = '' } = {}) {
  const on = doc?.on
  const pattern = typeof on === 'string' ? [on] : Array.isArray(on) ? on : Object.keys(on || {})
  const branches = on?.[event]?.branches
  if (!pattern.includes(event) || (branches && !branches.includes(base)))
    return { status: 'skipped', steps: [] }
  const steps = []
  let failed = false
  const jobs = Object.entries(doc.jobs || {})
  if (!jobs.length) return { status: 'invalid', steps }
  for (const [job, config] of jobs) {
    let checkout = false,
      runtime = false,
      installed = false
    const push = (task, ok) => {
      const status = failed ? 'skipped' : ok && task !== fail ? 'passed' : 'failed'
      steps.push({ job, task, status })
      if (status === 'failed') failed = true
    }
    if (!config?.['runs-on']) push('missing runner', false)
    for (const step of config?.steps || []) {
      if (step.uses) {
        const [action, version] = String(step.uses).split('@')
        if (action === 'actions/checkout') {
          checkout = !!version
          push('checkout', checkout)
        } else if (action === 'actions/setup-node') {
          runtime = !!version && Number(step.with?.['node-version']) === 24
          push('node', runtime)
        } else push('unsupported action', false)
      } else
        for (const line of String(step.run || '')
          .split('\n')
          .flatMap((s) => s.split('&&'))) {
          const cmd = line.trim().split(' ').filter(Boolean).join(' ')
          if (!cmd) continue
          if (cmd === 'npm ci') {
            installed = checkout && runtime
            push('install', installed)
          } else if (cmd === 'npm run lint') push('lint', installed)
          else if (cmd === 'npm test' || cmd === 'npm run test') push('test', installed)
          else if (cmd === 'npm run build') push('build', installed)
          else if (cmd === 'docker build .' || cmd === 'docker build -t app .')
            push(
              'image',
              checkout && installed && steps.some((s) => s.task === 'build' && s.status === 'passed'),
            )
          else push('unsupported step', false)
        }
    }
  }
  return { status: failed ? 'failed' : 'passed', steps }
}

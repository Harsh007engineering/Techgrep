type Files = Record<string, string>
type Commit = { id: string; parents: string[]; message: string; files: Files; branch: string }
type Divergence = { file: string; ours: string; theirs: string }
type Pending = { from: string; conflicts: Divergence[]; rebase?: Commit[]; message: string }
export type Repository = {
  initialized: boolean
  head: string
  refs: Files
  tree: Files
  index: Files
  nodes: Commit[]
  tracking: Files
  remote: Files
  stash: { tree: Files; index: Files; base: Files }[]
  protected: boolean
  fork: boolean
  pending?: Pending
  pr?: {
    branch: string
    tip: string
    status: 'open' | 'changes requested' | 'approved' | 'merged'
    title: string
  }
  transcript: { cmd: string; out: string; failed?: boolean }[]
}
const changed = (a: Files, b: Files) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((f) => a[f] !== b[f])
export const fileDiff = changed
function node(r: Repository, id: string) {
  return r.nodes.find((n) => n.id === id)
}
const snapshot = (r: Repository, id?: string) => (id ? node(r, id)?.files || {} : {})
export const headTree = (r: Repository) => snapshot(r, r.refs[r.head])
const copy = (r: Repository, id: string) => {
  r.index = { ...snapshot(r, id) }
  r.tree = { ...r.index }
}
function makeCommit(r: Repository, message: string, parents = [r.refs[r.head]].filter(Boolean)) {
  const id = 'c' + (r.nodes.length + 1)
  r.nodes.push({ id, parents, files: { ...r.index }, branch: r.head, message })
  r.refs[r.head] = id
  return id
}
function history(r: Repository, id: string) {
  const ids = new Set<string>()
  const pending = [id]
  while (pending.length) {
    const current = pending.shift()!
    if (current && !ids.has(current)) {
      ids.add(current)
      pending.push(...(node(r, current)?.parents || []))
    }
  }
  return [...ids]
}
const name = (s: string) => {
  if (
    !s ||
    !/^[-.\w/]+$/.test(s) ||
    ['constructor', 'prototype', '__proto__', 'toString'].includes(s) ||
    s.includes('..') ||
    s.startsWith('-')
  )
    throw Error('Use a valid name.')
  return s
}
function resolve(r: Repository, ref = 'HEAD') {
  const [target, count] = ref.replace(/\^$/, '~1').split('~')
  const safe = name(target)
  let id =
    safe === 'HEAD'
      ? r.refs[r.head]
      : safe.startsWith('origin/')
        ? r.tracking[safe.slice(7)]
        : r.refs[safe] || node(r, safe)?.id
  if (count != null)
    for (let j = 0; j < Math.min(500, Number(count || 1)); j++) id = node(r, id || '')?.parents[0] || ''
  if (!id || !node(r, id)) throw Error('Unknown revision ' + ref + '. See git log or git branch.')
  return id
}
function mustBeClean(r: Repository) {
  if (r.pending) throw Error('Resolve the pending operation first.')
  if (changed(headTree(r), r.index).length || changed(r.tree, r.index).length)
    throw Error('Commit or stash your changes first.')
}
function patch(r: Repository, base: Files, incoming: Files) {
  const conflicts: Divergence[] = []
  for (const f of changed(base, incoming)) {
    if (r.tree[f] !== base[f] && r.tree[f] !== incoming[f]) {
      const ours = r.tree[f] ?? '',
        theirs = incoming[f] ?? ''
      conflicts.push({ file: f, ours, theirs })
      r.tree[f] = `<<<<<<< HEAD\n${ours}\n=======\n${theirs}\n>>>>>>> incoming`
    } else if (incoming[f] === undefined) {
      delete r.index[f]
      delete r.tree[f]
    } else r.index[f] = r.tree[f] = incoming[f]
  }
  return conflicts
}
function replay(r: Repository, list: Commit[]) {
  for (const [i, old] of list.entries()) {
    const conflicts = patch(r, snapshot(r, old.parents[0]), old.files)
    if (conflicts.length) {
      r.pending = { from: old.id, conflicts, rebase: list.slice(i + 1), message: old.message }
      return 'Rebase paused. Resolve, add, then git rebase --continue.'
    }
    makeCommit(r, old.message)
  }
  return 'Rebased onto ' + r.refs[r.head]
}
function merge(r: Repository, id: string) {
  mustBeClean(r)
  const current = r.refs[r.head]
  const local = history(r, current),
    other = history(r, id)
  if (local.includes(id)) return 'Already up to date.'
  if (!current || other.includes(current)) {
    r.refs[r.head] = id
    copy(r, id)
    return 'Fast-forward to ' + id
  }
  const base = other.find((x) => local.includes(x))
  const conflicts = patch(r, snapshot(r, base), snapshot(r, id))
  if (conflicts.length) {
    r.pending = { from: id, conflicts, message: 'Merge ' + id + ' into ' + r.head }
    return (
      'CONFLICT in ' + conflicts.map((c) => c.file).join(', ') + '. Resolve the file, add it and commit.'
    )
  }
  return 'Merged at ' + makeCommit(r, 'Merge ' + id, [current, id])
}
function initial(which: string): Repository {
  const r: Repository = {
    initialized: which !== 'intro',
    head: 'main',
    refs: {},
    remote: {},
    tracking: {},
    tree: {},
    index: {},
    nodes: [],
    stash: [],
    fork: false,
    protected: which === 'team' || which === 'pricing',
    transcript: [],
  }
  if (which === 'intro') {
    r.tree = { 'index.html': '<h1>Hello</h1>', '.env': 'SAMPLE=local', 'notes.txt': 'Scratch notes' }
    return r
  }
  r.tree = { 'README.md': 'Studio', 'price.txt': 'Basic $8' }
  r.index = { ...r.tree }
  makeCommit(r, 'Initial snapshot', [])
  r.remote.main = r.tracking.main = 'c1'
  if (which === 'conflict' || which === 'pricing') {
    r.head = 'pricing'
    r.refs.pricing = 'c1'
    r.tree['price.txt'] = r.index['price.txt'] = 'Basic $12'
    makeCommit(r, 'Revise monthly price')
    r.head = 'main'
    copy(r, 'c1')
    r.tree['price.txt'] = r.index['price.txt'] = 'Starter $8'
    r.tree['README.md'] = r.index['README.md'] = 'Studio · plans'
    makeCommit(r, 'Rename plan')
    r.remote.main = r.tracking.main = 'c3'
    if (which === 'pricing') {
      r.head = 'pricing'
      copy(r, 'c2')
    }
  }
  if (which === 'team') {
    r.tree['README.md'] = r.index['README.md'] = 'Welcome contributors'
    r.remote.main = makeCommit(r, 'Teammate edits guide')
    r.refs.main = 'c1'
    copy(r, 'c1')
  }
  if (which === 'play') r.tree['home.css'] = 'display: grid'
  return r
}
function ignored(r: Repository, f: string) {
  if (r.index[f] !== undefined) return false
  return (r.tree['.gitignore'] || '')
    .split(/\s+/)
    .filter(Boolean)
    .some((pattern) =>
      pattern.startsWith('*')
        ? f.endsWith(pattern.slice(1))
        : pattern.endsWith('/')
          ? f.startsWith(pattern)
          : f === pattern,
    )
}
function differences(a: Files, b: Files) {
  return (
    changed(a, b)
      .map((f) => f + '\n− ' + (a[f] ?? '∅') + '\n+ ' + (b[f] ?? '∅'))
      .join('\n') || 'No differences'
  )
}
function runLine(r: Repository, line: string): string {
  const args = (line.match(/"[^"]*"|'[^']*'|[^\s]+/g) || []).map((a) => a.replace(/^["']|["']$/g, ''))
  const prefix = args[0] === 'git' || args[0] === 'gh' ? args.shift() : ''
  const [cmd, a, b] = args
  const tip = () => r.refs[r.head]
  const status = () => ({
    staged: changed(headTree(r), r.index),
    working: changed(r.index, r.tree).filter((f) => !ignored(r, f)),
  })
  const flag = (k: string) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined)
  if (cmd === 'help')
    return 'write FILE TEXT · cat FILE · git status/add/commit/diff/log/branch/switch/merge/stash/rebase/reset/revert/fetch/pull/push · resolve FILE ours|theirs|both · gh pr create/review/merge'
  if (cmd === 'init') {
    r.initialized = true
    return 'Initialized repository on main'
  }
  if (cmd === 'write' || cmd === 'edit') {
    r.tree[name(a)] = args.slice(2).join(' ')
    return 'Saved ' + a
  }
  if (cmd === 'rm') {
    delete r.tree[name(a)]
    if (prefix) delete r.index[a]
    return 'Removed ' + a
  }
  if (cmd === 'cat') return r.tree[name(a)] ?? 'No such file'
  if (!r.initialized) throw Error('Run git init first.')
  switch (cmd) {
    case 'status':
      return (
        'On ' +
        r.head +
        '\nStaged: ' +
        (status().staged.join(', ') || 'none') +
        '\nUnstaged: ' +
        (status().working.join(', ') || 'none')
      )
    case 'add': {
      if (!a) throw Error('Specify a path or .')
      const files = a === '.' || a === '-A' ? changed(r.index, r.tree) : args.slice(1)
      for (const key of files) {
        const f = name(key)
        if (ignored(r, f)) continue
        if (r.tree[f] === undefined) {
          if (r.index[f] === undefined) throw Error('No such path: ' + f)
          delete r.index[f]
        } else r.index[f] = r.tree[f]
        if (r.pending)
          r.pending.conflicts = r.pending.conflicts.filter(
            (c) => c.file !== f || r.tree[f]?.includes('<<<<<<<'),
          )
      }
      return 'Staged: ' + (status().staged.join(', ') || 'none')
    }
    case 'commit': {
      if (r.pending?.conflicts.length) throw Error('Resolve all conflicts and git add the files.')
      if (r.pending?.rebase) throw Error('Use git rebase --continue.')
      const message = flag('-m') || r.pending?.message
      if (!message) throw Error('Supply a message with git commit -m "message".')
      if (!status().staged.length && !r.pending) throw Error('Nothing staged.')
      const id = makeCommit(r, message, r.pending ? [tip(), r.pending.from] : undefined)
      r.pending = undefined
      return '[' + r.head + ' ' + id + '] ' + message
    }
    case 'diff':
      return args.includes('--staged') || args.includes('--cached')
        ? differences(headTree(r), r.index)
        : differences(
            r.index,
            Object.fromEntries(Object.entries(r.tree).filter(([f]) => Object.hasOwn(r.index, f))),
          )
    case 'log':
      return (
        history(r, tip())
          .map((id) => id + ' ' + node(r, id)?.message)
          .join('\n') || 'No commits yet'
      )
    case 'branch': {
      if (!a)
        return Object.entries(r.refs)
          .map(([k, v]) => (k === r.head ? '* ' : '  ') + k + ' ' + v)
          .join('\n')
      if (r.refs[name(a)]) throw Error('Branch already exists.')
      r.refs[a] = resolve(r, b)
      return 'Created ' + a + ' at ' + r.refs[a]
    }
    case 'checkout':
    case 'switch': {
      if (r.pending) throw Error('Resolve the pending operation first.')
      const create = a === '-c' || a === '-b'
      const target = name(create ? b : a)
      if (create && Object.hasOwn(r.refs, target)) throw Error('Branch already exists.')
      if (!create && !Object.hasOwn(r.refs, target))
        throw Error('Unknown branch. Try git switch -c ' + target)
      const nextId = create ? resolve(r, args[3]) : r.refs[target]
      const base = headTree(r),
        next = snapshot(r, nextId)
      const paths = changed(base, next)
      // A new branch at HEAD can carry both staged and unstaged edits.
      // Refuse the whole switch before overwriting a path with a local edit.
      const collision = paths.find((f) => r.index[f] !== base[f] || r.tree[f] !== r.index[f])
      if (collision)
        throw Error('Switch would overwrite ' + collision + '. Commit or stash the edit first.')
      for (const f of paths) {
        if (next[f] === undefined) {
          delete r.tree[f]
          delete r.index[f]
        } else r.tree[f] = r.index[f] = next[f]
      }
      if (create) r.refs[target] = nextId
      r.head = target
      return 'Switched to ' + target
    }
    case 'merge':
      return merge(r, resolve(r, a))
    case 'resolve': {
      const conflict = r.pending?.conflicts.find((c) => c.file === a)
      if (!conflict || !['ours', 'theirs', 'both'].includes(b))
        throw Error('Choose a conflicted file and ours, theirs or both.')
      r.tree[a] =
        b === 'both'
          ? conflict.ours + '\n' + conflict.theirs
          : b === 'ours'
            ? conflict.ours
            : conflict.theirs
      return 'Edited ' + a + '. Stage with git add ' + a + '.'
    }
    case 'rebase': {
      if (a === '--continue') {
        const op = r.pending
        if (!op?.rebase || op.conflicts.length) throw Error('No resolved rebase ready.')
        makeCommit(r, op.message)
        r.pending = undefined
        return replay(r, op.rebase)
      }
      mustBeClean(r)
      const onto = resolve(r, a),
        upstream = history(r, onto)
      const unique = history(r, tip())
        .filter((id) => !upstream.includes(id))
        .reverse()
        .map((id) => node(r, id)!)
        .filter((n) => n.parents.length < 2)
      r.refs[r.head] = onto
      copy(r, onto)
      return replay(r, unique)
    }
    case 'stash': {
      if (a === 'list') return r.stash.map((_, i) => 'stash@{' + i + '}').join('\n') || 'No stashes'
      if (a === 'pop' || a === 'apply') {
        const s = r.stash.at(-1)
        if (!s) throw Error('No stashes.')
        mustBeClean(r)
        const paths = changed(s.base, s.tree)
        if (paths.some((f) => r.tree[f] !== s.base[f] && r.tree[f] !== s.tree[f]))
          throw Error('Stash overlaps the current tip. Apply it on the original branch first.')
        for (const f of paths) {
          if (s.tree[f] === undefined) delete r.tree[f]
          else r.tree[f] = s.tree[f]
        }
        if (args.includes('--index')) {
          for (const f of changed(s.base, s.index)) {
            if (s.index[f] === undefined) delete r.index[f]
            else r.index[f] = s.index[f]
          }
        }
        if (a === 'pop') r.stash.pop()
        return 'Restored work'
      }
      const include = args.includes('-u') || args.includes('--include-untracked')
      const base = headTree(r)
      const leftovers = Object.fromEntries(
        Object.entries(r.tree).filter(
          ([f]) => !Object.hasOwn(r.index, f) && !Object.hasOwn(base, f) && (!include || ignored(r, f)),
        ),
      )
      const stored = Object.fromEntries(
        Object.entries(r.tree).filter(([f]) => !Object.hasOwn(leftovers, f)),
      )
      if (!changed(base, stored).length && !status().staged.length) return 'No changes to stash'
      r.stash.push({ tree: stored, index: { ...r.index }, base })
      copy(r, tip())
      Object.assign(r.tree, leftovers)
      return 'Saved work on ' + r.head
    }
    case 'reset': {
      const mode = a?.startsWith('--') ? a : '--mixed'
      const id = resolve(r, a?.startsWith('--') ? b : a)
      if (!['--soft', '--mixed', '--hard'].includes(mode)) throw Error('Choose --soft, --mixed or --hard.')
      const untracked = Object.entries(r.tree).filter(
        ([f]) => !Object.hasOwn(r.index, f) && !Object.hasOwn(headTree(r), f),
      )
      r.refs[r.head] = id
      if (mode === '--hard') {
        copy(r, id)
        for (const [f, data] of untracked) if (!Object.hasOwn(r.tree, f)) r.tree[f] = data
      } else if (mode !== '--soft') r.index = { ...snapshot(r, id) }
      r.pending = undefined
      return 'HEAD now at ' + id + ' (' + mode + ')'
    }
    case 'revert': {
      mustBeClean(r)
      const original = node(r, resolve(r, a))!
      if (original.parents.length > 1) throw Error('Select a non-merge commit in this sandbox.')
      const conflicts = patch(r, original.files, snapshot(r, original.parents[0]))
      if (conflicts.length) {
        copy(r, tip())
        throw Error('Revert conflicts with later edits. No changes were applied.')
      }
      return 'Added ' + makeCommit(r, 'Revert ' + original.message)
    }
    case 'repo':
      if (a === 'fork') {
        r.fork = true
        return 'Forked origin into your workspace.'
      }
      break
    case 'remote':
      return 'origin  github.local/team/studio' + (r.fork ? '\nfork  github.local/you/studio' : '')
    case 'fetch':
      r.tracking = { ...r.remote }
      return 'Updated origin refs. Local files unchanged.'
    case 'pull':
      r.tracking = { ...r.remote }
      return merge(r, resolve(r, 'origin/' + (b || r.head)))
    case 'push': {
      const branch = name(
        args
          .slice(1)
          .filter((s) => !s.startsWith('-') && s !== 'origin' && s !== 'fork')
          .at(-1) || r.head,
      )
      const id = resolve(r, branch)
      if (r.protected && branch === 'main') throw Error('Protected main. Push a branch and request review.')
      if (r.remote[branch] && !history(r, id).includes(r.remote[branch]))
        throw Error('Non-fast-forward push. Fetch and integrate first.')
      r.remote[branch] = r.tracking[branch] = id
      if (r.pr?.branch === branch && r.pr.status !== 'merged' && r.pr.tip !== id) {
        r.pr.tip = id
        r.pr.status = 'open'
      }
      return 'Pushed ' + branch + ' to origin at ' + id
    }
    case 'pr': {
      if (a === 'create') {
        if (r.head === 'main' || r.remote[r.head] !== tip() || !tip() || r.remote.main === tip())
          throw Error('Push a feature branch with a change first.')
        r.pr = {
          branch: r.head,
          tip: tip(),
          status: 'open',
          title: flag('--title') || node(r, tip())!.message,
        }
      } else if (!r.pr) throw Error('Open a PR first.')
      else if (a === 'review') {
        if (r.pr.status === 'merged') throw Error('Already merged.')
        r.pr.status = args.includes('--approve') || b === 'approve' ? 'approved' : 'changes requested'
      } else if (a === 'merge') {
        if (r.pr.status !== 'approved') throw Error('Review approval required.')
        const main = r.remote.main
        if (!history(r, r.pr.tip).includes(main)) throw Error('Sync main before merging.')
        const id = 'c' + (r.nodes.length + 1)
        r.nodes.push({
          id,
          parents: [main, r.pr.tip],
          message: 'Merge PR: ' + r.pr.title,
          branch: 'origin/main',
          files: { ...snapshot(r, r.pr.tip) },
        })
        r.remote.main = id
        r.pr.status = 'merged'
      } else throw Error('Use gh pr create, review or merge.')
      return 'PR · ' + r.pr.title + ' · ' + r.pr.status
    }
  }
  throw Error('Unsupported command. Type help for options.')
}
export function simulate(script: string, scenario = 'play'): Repository {
  const r = initial(scenario)
  const lines = script
    .split('\n')
    .map((s) => s.trim())
    .filter((s) => s && !s.startsWith('#'))
  if (lines.length > 200 || script.length > 20000)
    throw Error('Keep the simulation under 200 commands and 20,000 characters.')
  for (const cmd of lines) {
    try {
      r.transcript.push({ cmd, out: runLine(r, cmd) })
    } catch (e) {
      r.transcript.push({ cmd, out: (e as Error).message, failed: true })
    }
  }
  return r
}

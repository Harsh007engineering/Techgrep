import { useEffect, useMemo, useRef, useState } from 'react'
import { GitBranch, Cloud, ArrowUp, GitPullRequest } from 'lucide-react'
import { simulate, headTree, fileDiff, type Repository } from '../runtime/git'
import type { VisualProps } from '.'

function Graph({ repo: r }: { repo: Repository }) {
  const [active, select] = useState('')
  const lanes = [
    ...new Set(['main', ...r.nodes.map((n) => (n.branch === 'origin/main' ? 'main' : n.branch))]),
  ]
  const coords = (n: (typeof r.nodes)[number]) => ({
    x: 64 + r.nodes.indexOf(n) * 116,
    y: 45 + lanes.indexOf(n.branch === 'origin/main' ? 'main' : n.branch) * 92,
  })
  const current = r.refs[r.head]
  const focus = r.nodes.find((n) => n.id === (active || current))
  const area = useRef<HTMLDivElement>(null)
  useEffect(() => {
    area.current?.scrollTo({ left: area.current.scrollWidth })
    select('')
  }, [r.nodes.length])
  return (
    <>
      <div className="dag" ref={area}>
        {r.nodes.length ? (
          <svg
            role="group"
            aria-label="Commit ancestry"
            width={r.nodes.length * 116 + 14}
            height={lanes.length * 92 + 12}
          >
            {r.nodes.flatMap((n) =>
              n.parents.map((id) => {
                const a = coords(n),
                  b = coords(r.nodes.find((c) => c.id === id)!)
                return (
                  <path
                    key={id + n.id}
                    d={`M${b.x} ${b.y} C${b.x + 48} ${b.y} ${a.x - 48} ${a.y} ${a.x} ${a.y}`}
                    fill="none"
                    stroke={b.y === a.y ? 'var(--border)' : 'var(--accent)'}
                    strokeWidth="2.5"
                  />
                )
              }),
            )}
            {r.nodes.map((n) => {
              const { x, y } = coords(n)
              const refs = Object.keys(r.refs).filter((k) => r.refs[k] === n.id)
              const remote = Object.keys(r.remote).filter((k) => r.remote[k] === n.id)
              const head = (current === n.id ? 'HEAD → ' : '') + refs.join(', ').slice(0, 13)
              const origin = remote.length ? 'origin/' + remote.join(', ').slice(0, 10) : ''
              return (
                <g
                  key={n.id}
                  transform={`translate(${x} ${y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={[head, n.id, origin, n.message].filter(Boolean).join(' ')}
                  onClick={() => select(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      select(n.id)
                    }
                  }}
                >
                  <title>{n.message}</title>
                  {focus === n && <circle r="16" fill="var(--selected)" />}
                  <circle
                    r="9"
                    stroke="var(--surface)"
                    strokeWidth="3"
                    fill={
                      current === n.id ? 'var(--accent)' : y === 45 ? 'var(--secondary)' : 'var(--green)'
                    }
                  />
                  <text y="-21">{head} </text>
                  <text y="27">{n.id} </text>
                  <text y="42" className="remote-label">
                    {origin}
                  </text>
                </g>
              )
            })}
          </svg>
        ) : (
          <div className="empty">The first commit will appear here.</div>
        )}
      </div>
      {focus && (
        <details className="commit-details">
          <summary>
            {focus.id} · {focus.message} · {focus.parents.join(' + ') || 'root'}
          </summary>
          <pre>{JSON.stringify(focus.files, null, 2)}</pre>
        </details>
      )}
    </>
  )
}
export default function GitGraph({ preset, commands, setCommands, onPlay }: VisualProps) {
  const [local, save] = useState('')
  const [line, type] = useState('')
  const [history, setHistory] = useState(0)
  const terminal = useRef<HTMLDivElement>(null)
  const script = commands ?? local
  const scenario = String(preset.scenario || 'play')
  const { r, error } = useMemo(() => {
    try {
      return { r: simulate(script, scenario), error: '' }
    } catch (e) {
      return { r: simulate('', scenario), error: String(e) }
    }
  }, [script, scenario])
  const act = (value: string) => {
    if (!value.trim()) return
    const next = (script.trimEnd() + '\n' + value.trim()).trim()
    if (setCommands) setCommands(next)
    else save(next)
    type('')
    setHistory(0)
    onPlay()
  }
  useEffect(() => {
    terminal.current?.scrollTo({ top: terminal.current.scrollHeight })
  }, [script])
  const untracked = fileDiff(r.index, r.tree)
  const staged = fileDiff(headTree(r), r.index)
  const short = (f: string[]) => (f.length ? f.join(', ') : 'Clean')
  const labels = r.pending
    ? [
        'git status',
        'git add .',
        r.pending.rebase ? 'git rebase --continue' : 'git commit -m "Resolve plans"',
      ]
    : !r.initialized
      ? ['git init', 'git status', 'help']
      : [
          'git status',
          'git diff',
          'git add .',
          'git commit -m "Update layout"',
          'git branch',
          'git log',
          'git stash',
          'git stash pop',
          'git fetch',
          'git push origin ' + r.head,
        ]
  return (
    <div className="xray-body git-sim">
      <div className="git-bins">
        <div>
          <b>Working tree</b>
          <span>{short(untracked)}</span>
        </div>
        <div>
          <b>Staging area</b>
          <span>{short(staged)}</span>
        </div>
        <div>
          <b>
            <GitBranch />
            Local HEAD
          </b>
          <span>
            {r.head} · {r.refs[r.head] || 'unborn'}
          </span>
        </div>
        <div>
          <b>
            <Cloud />
            GitHub origin
          </b>
          <span>
            {Object.keys(r.remote)
              .map((k) => k + ' ' + r.remote[k])
              .join(' · ') || 'No remote'}
          </span>
        </div>
      </div>
      <Graph repo={r} />
      <div className="repo-files">
        <details>
          <summary>Files ({Object.keys(r.tree).length})</summary>
          <pre>{JSON.stringify(r.tree, null, 2)}</pre>
        </details>
        <details>
          <summary>Branches ({Object.keys(r.refs).length})</summary>
          <pre>{JSON.stringify({ local: r.refs, tracking: r.tracking }, null, 2)}</pre>
        </details>
        <span>Stash · {r.stash.length}</span>
      </div>
      {r.pending?.conflicts.map((c) => (
        <div className="conflict" key={c.file}>
          <strong>Resolve {c.file}</strong>
          <div className="x-controls">
            {(['ours', 'theirs', 'both'] as const).map((side) => (
              <button key={side} onClick={() => act('resolve ' + c.file + ' ' + side)}>
                {side === 'both' ? 'Keep both' : side + ' · ' + c[side]}
              </button>
            ))}
          </div>
          <p className="x-note">
            Or enter write {c.file} "combined text". Stage the result to clear this conflict.
          </p>
        </div>
      ))}
      <div className="terminal">
        <div ref={terminal} className="history" role="log">
          <div>Local sandbox · use help for commands</div>
          {r.transcript.map(({ cmd, out, failed }, i) => (
            <div key={i}>
              <span>$ {cmd}</span>
              <pre className={failed ? 'bad' : ''}>{out}</pre>
            </div>
          ))}
          {error && <pre>{error}</pre>}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            act(line)
          }}
        >
          <span>$</span>
          <input
            aria-label="Git terminal"
            value={line}
            autoComplete="off"
            spellCheck={false}
            placeholder="Enter a command"
            onChange={(e) => type(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault()
                const index = Math.max(
                  0,
                  Math.min(r.transcript.length, history + (e.key === 'ArrowUp' ? 1 : -1)),
                )
                setHistory(index)
                type(r.transcript.at(-index)?.cmd && index ? r.transcript.at(-index)!.cmd : '')
              }
            }}
          />
          <button aria-label="Run command">
            <ArrowUp size={16} />
          </button>
        </form>
      </div>
      <div className="x-controls chips">
        {labels.map((s) => (
          <button key={s} onClick={() => act(s)}>
            {s}
          </button>
        ))}
      </div>
      <div className="pr">
        <strong>
          <GitPullRequest size={16} />
          Pull request {r.pr ? '· ' + r.pr.status : ''}
        </strong>
        {r.pr && (
          <p>
            {r.pr.title} · {r.pr.branch} → main
          </p>
        )}
        <div className="x-controls chips">
          <button onClick={() => act('gh pr create')}>Open PR</button>
          <button onClick={() => act('gh pr review --request-changes')}>Request changes</button>
          <button onClick={() => act('gh pr review --approve')}>Approve</button>
          <button onClick={() => act('gh pr merge')}>Merge PR</button>
        </div>
      </div>
      <details className="x-help">
        <summary>Command reference</summary>
        <p>
          Use write FILE TEXT to edit a file and cat FILE to inspect it. Try git init, git status, git add
          FILE, git diff --staged, git commit -m "Summary" and git log.
        </p>
        <p>
          Move work with git switch -c NAME, git branch NAME, git switch NAME, git merge NAME, git rebase
          NAME, git stash and git stash pop. Compare git reset --soft HEAD~1, git reset --hard HEAD~1 and
          git revert HEAD.
        </p>
        <p>
          Use gh repo fork, git fetch, git pull origin main and git push -u origin NAME. The buttons run
          simulated gh pr commands. These operations never touch a real remote.
        </p>
      </details>
    </div>
  )
}

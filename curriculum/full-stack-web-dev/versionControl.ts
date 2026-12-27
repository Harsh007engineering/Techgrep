import { lesson, check as c, scenario as s } from './author'

export const versionControl = [
  lesson({
    day: 12,
    title: 'Commit only the intended files',
    style: 'Build from spec',
    runner: 'git',
    xray: 'git',
    preset: { scenario: 'intro' },
    brief:
      'Your first site lives beside scratch notes and a local environment file. You need a reproducible snapshot without committing either of those files.',
    goal: 'Initialize Git on main. Write .gitignore with .env and notes.txt, stage the site and ignore file, and make one descriptive commit. Leave an unstaged edit to index.html containing “Draft”.',
    experiment:
      'Run git init and git status in the terminal. Use write .gitignore ".env notes.txt" in this simulator, then compare git diff with git diff --staged as you add files.',
    predict: [
      'After git add, you edit that file again and commit. Which version enters history?',
      'The version at the last add',
      'The latest version on disk',
      0,
      'git add copies content into the index. A plain commit snapshots that index, leaving newer edits in the working tree.',
    ],
    under: [
      'Git stores snapshots. The working tree holds your current files, the index holds the proposed snapshot, and HEAD normally points through a branch to a commit.',
      'Use git diff to compare work with the index, git diff --staged to compare the index with HEAD, and git log to see history. In a real .gitignore put one pattern per line.',
      'Review staged changes before committing. Ignore rules keep untracked files out of a future add, but cannot remove sensitive content already committed.',
    ],
    hints: [
      'Choose the snapshot before you make the draft edit. Inspect the three state boxes after every operation.',
      'Write .gitignore first. Stage only index.html and .gitignore, inspect the staged diff, then commit with -m.',
      'The final write changes only the working copy. git log shows one snapshot and git diff shows exactly the uncommitted draft.',
    ],
    starter: `git status`,
    solution: `git init
write .gitignore ".env notes.txt"
git add .
git diff --staged
git commit -m "Publish the first homepage"
write index.html "<h1>Draft</h1>"
git diff
git log`,
    checks: [
      c(
        'One named root commit is reachable through main',
        `api.initialized&&api.head==='main'&&api.nodes.length===1&&api.refs.main===api.nodes[0].id&&api.nodes[0].message.length>=5`,
      ),
      c(
        'The original homepage and only the ignore file are committed',
        `eq(Object.keys(api.nodes[0]?.files||{}).sort(),['.gitignore','index.html'])&&api.nodes[0].files['index.html']==='<h1>Hello</h1>'`,
      ),
      c(
        'Both private paths remain on disk and are ignored',
        `['.env','notes.txt'].every(k=>api.tree[k]&&api.index['.gitignore']?.includes(k)&&!api.index[k])`,
      ),
      c(
        'The draft remains only in the working tree',
        `api.tree['index.html'].includes('Draft')&&api.index['index.html']===api.nodes[0]?.files['index.html']`,
      ),
    ],
  }),
  lesson({
    day: 13,
    title: 'Reconcile two price changes',
    style: 'Incident',
    runner: 'git',
    xray: 'git',
    preset: { scenario: 'conflict' },
    brief:
      'Marketing renamed a plan on main while billing changed its price on pricing. A teammate also needs a safe way to undo a published mistake.',
    goal: 'Merge pricing into main. Resolve price.txt as “Starter $12” and keep both parents. Commit a temporary “Oops” edit to README.md, then undo it with a new inverse commit. Leave no changes staged.',
    experiment:
      'Run git merge pricing. Inspect both versions of price.txt. Try a resolution, then edit the file to combine the two decisions.',
    predict: [
      'Which operation undoes a shared change without moving the branch back?',
      'git reset --hard HEAD~1',
      'git revert HEAD',
      1,
      'Revert records an inverse patch as a new child. Reset moves a reference and hard reset also replaces the index and tracked working files.',
    ],
    under: [
      'A three-way merge compares two tips with their common ancestor. Rebase instead copies unique changes onto a different base, creating new commit identities. Both can stop on a conflict.',
      'Use write price.txt "Starter $12", add the resolved file and commit. On a scratch branch, stash unfinished work before switching. Compare git stash pop, git rebase main and git reset --soft HEAD~1 in the graph.',
      'Rebase private work to simplify a review. Coordinate before rewriting shared commits. Revert is easier for collaborators to pull and keeps the audit trail.',
    ],
    hints: [
      'Preserve both independent business decisions in the file and both lines of development in history.',
      'After merging, use write, git add price.txt and git commit. Create an ordinary commit for the mistaken README edit before reverting its tip.',
      'The merge is a two-parent commit. The next two single-parent commits cancel each other’s file changes without deleting the mistake from history.',
    ],
    starter: `git log
git branch`,
    solution: `git merge pricing
write price.txt "Starter $12"
git add price.txt
git commit -m "Combine plan name and price"
write README.md "Oops"
git add README.md
git commit -m "Temporarily change readme"
git revert HEAD`,
    checks: [
      c(
        'The history joins both divergent tips',
        `api.nodes.some(n=>n.parents.includes('c2')&&n.parents.includes('c3')&&n.files['price.txt']==='Starter $12')`,
      ),
      c(
        'The working tree and index match the combined plan',
        `api.head==='main'&&!api.pending&&api.tree['price.txt']==='Starter $12'&&eq(api.index,api.tree)&&eq(api.tree,api.nodes.find(n=>n.id===api.refs.main).files)`,
      ),
      s(
        'The mistake survives below a new inverse commit',
        `const tip=api.nodes.find(n=>n.id===api.refs.main);const bad=api.nodes.find(n=>n.id===tip.parents[0]);return bad?.files['README.md']==='Oops'&&tip.files['README.md']==='Studio · plans'&&bad.parents.length===1&&api.nodes.find(n=>n.id===bad.parents[0])?.parents.length===2`,
      ),
    ],
  }),
  lesson({
    day: 14,
    title: 'Ship through a protected branch',
    style: 'Build from spec',
    runner: 'git',
    xray: 'git',
    preset: { scenario: 'team' },
    brief:
      'A teammate updated the guide on GitHub. The repository requires review before changes reach main.',
    goal: 'Fork and sync the repository. Create a docs branch, commit a new setup.md containing “npm ci”, push it, and open a PR. Obtain approval, merge, then pull the reviewed main locally.',
    experiment:
      'Run git fetch and inspect Branches. Compare origin/main with local main before and after git pull origin main. Try pushing main to see branch protection.',
    predict: [
      'What does fetch change when a teammate has pushed?',
      'The remote-tracking reference',
      'Your checked-out files',
      0,
      'Fetch downloads objects and advances the remote-tracking reference. Pull also integrates that history into the checked-out branch.',
    ],
    under: [
      'A remote is a named repository. A fork gives you a writable copy. A pull request proposes integrating one branch into another and ties comments and checks to revisions.',
      'If a PR cannot merge, inspect whether main is ahead, the branch has been pushed, and approval covers the newest commit. Try Request changes, add another commit and push again.',
      'Keep a PR focused. Give it a descriptive title, reproduction steps and evidence for the behavior. Merge only after required checks and review pass.',
    ],
    hints: [
      'Separate synchronization, authoring and review. Keep local main pointing at the shared history.',
      'Use gh repo fork, then switch -c docs after pulling. A push publishes the branch, and the buttons below the terminal simulate a teammate’s review.',
      'Once the PR merges, GitHub has a new commit. Switching back and pulling updates both local main and its remote-tracking reference.',
    ],
    starter: `git remote -v
git status`,
    solution: `gh repo fork
git fetch
git pull origin main
git switch -c docs
write setup.md "Run npm ci"
git add setup.md
git commit -m "Document reproducible install"
git push -u origin docs
gh pr create --title "Document local setup"
gh pr review --approve
gh pr merge
git switch main
git pull origin main`,
    checks: [
      c(
        'A fork and published docs tip exist',
        `api.fork&&!!api.refs.docs&&api.refs.docs===api.remote.docs`,
      ),
      c(
        'The approved docs PR produced a remote merge commit',
        `api.pr?.branch==='docs'&&api.pr.status==='merged'&&api.nodes.find(n=>n.id===api.remote.main)?.parents.includes(api.refs.docs)`,
      ),
      c(
        'The checked-out main is synchronized with origin',
        `api.head==='main'&&api.refs.main===api.tracking.main&&api.tracking.main===api.remote.main&&api.remote.main!=='c2'`,
      ),
      c(
        'Both the teammate’s edit and the setup instructions survive',
        `api.tree['README.md']==='Welcome contributors'&&api.tree['setup.md']?.includes('npm ci')`,
      ),
    ],
  }),
  lesson({
    day: 15,
    title: 'Rescue a pricing release',
    style: 'Boss lab',
    runner: 'tailwind',
    xray: 'git',
    preset: { scenario: 'pricing' },
    brief:
      'The pricing page overflows phones and its upgrade dialog cannot be dismissed. Your branch also conflicts with a plan rename on main.',
    goal: 'Stack the plans below md and use three equal columns from 768px. Keep a native, labeled dialog inside the viewport with working Upgrade and Close buttons. On pricing merge main, resolve price.txt to “Starter $12”, push and merge an approved PR.',
    experiment:
      'Run git merge main in the graph. Resolve the conflict and complete the PR review here. Then repair the interface in Studio.',
    predict: [
      'What happens if you set a 700px dialog width on a 360px screen and remove its max-width?',
      'The dialog can extend off-screen',
      'The fixed width always shrinks to fit',
      0,
      'A fixed width does not negotiate with the viewport. Bound the dialog using a responsive width and a maximum, then test the smallest layout.',
    ],
    under: [
      'A modal opened with showModal enters the top layer. The browser moves focus inside and makes the page behind it inert. CSS controls the panel’s geometry independently.',
      'Inspect the page at 360 and 768 pixels. Check dialog.open after each click and verify aria-labelledby references a real heading. The separate Git checks read the graph produced in X-Ray.',
      'A release review covers interaction, accessibility, responsive behavior and integration history. A passing layout cannot compensate for a PR that removes another team’s work.',
    ],
    hints: [
      'Set the smallest layout first. Treat opening and closing as two transitions and publishing as a separate dependency.',
      'Use grid-cols-1 md:grid-cols-3 and a viewport-bounded dialog. Bind showModal() and close(). In Git, combine the conflicting edits, then publish pricing.',
      'A native dialog supplies focus management. Center it with m-auto and bound it to 90vw. The merge commit records both tips before the approved PR moves origin/main.',
    ],
    starter: `<main class="grid grid-cols-3 gap-4">
  <article class="p-4 bg-slate-100">Free · $0</article>
  <article class="p-4 bg-blue-100">
    Starter · $12
    <button id="upgrade" class="block bg-blue-600 text-white rounded-lg p-2">Upgrade</button>
  </article>
  <article class="p-4 bg-slate-100">Team · $24</article>
</main>
<dialog class="w-[700px] max-w-none p-6">
  <h2 id="heading">Confirm plan</h2>
  <button id="close">Close</button>
</dialog>
<script>
  const modal = document.querySelector('dialog')
  document.querySelector('#upgrade').onclick = () => modal.show()
</script>`,
    solution: [
      ['grid grid-cols-3', 'grid grid-cols-1 md:grid-cols-3'],
      [
        '<dialog class="w-[700px] max-w-none',
        '<dialog aria-labelledby="heading" class="m-auto w-[90vw] max-w-md rounded-xl',
      ],
      [
        'modal.show()',
        `modal.showModal()
  document.querySelector('#close').onclick = () => modal.close()`,
      ],
    ],
    checks: [
      c(
        'All three plans are stacked and contained',
        `all('article').length===3&&all('article').every((n,i,a)=>n.offsetWidth===$('main').clientWidth&&(!i||n.offsetTop>a[i-1].offsetTop))&&document.documentElement.scrollWidth<=innerWidth`,
        360,
      ),
      s(
        'Upgrade opens a labeled modal that fits the phone',
        `await click('#upgrade');const dlg=$('dialog'),box=dlg.getBoundingClientRect();return dlg.open&&dlg.matches(':modal')&&box.left>=0&&box.right<=innerWidth&&document.getElementById(dlg.getAttribute('aria-labelledby'))?.textContent==='Confirm plan'`,
        360,
      ),
      s(
        'Close dismisses the visible upgrade dialog',
        `if(!$('dialog').open)await click('#upgrade');if(!$('dialog').open)return false;await click('#close');return !$('dialog').open`,
        360,
      ),
      c(
        'Tablet cards share a single row equally',
        `all('article').every(n=>n.offsetTop===$('article').offsetTop&&Math.abs(n.offsetWidth-$('article').offsetWidth)<=1)`,
        768,
      ),
    ],
    git: {
      scenario: 'pricing',
      starter: 'git branch',
      solution: `git merge main
write price.txt "Starter $12"
git add price.txt
git commit -m "Preserve plan and price"
git push origin pricing
gh pr create
gh pr review --approve
gh pr merge`,
      checks: [
        c(
          'Pricing contains a resolved merge of both tips',
          `api.nodes.some(n=>n.parents.includes('c2')&&n.parents.includes('c3')&&n.files['price.txt']==='Starter $12')&&!api.pending`,
        ),
        c(
          'A reviewed pricing PR reaches origin/main',
          `api.pr?.status==='merged'&&api.pr.branch==='pricing'&&api.nodes.find(n=>n.id===api.remote.main)?.files['price.txt']==='Starter $12'`,
        ),
      ],
    },
    offRails:
      'Design a yearly billing switch with keyboard support. Include a PR note explaining currency rounding, a focus-return check, and a screenshot at the narrowest supported width.',
  }),
]

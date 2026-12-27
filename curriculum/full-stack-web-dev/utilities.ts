import { lesson, check as c, scenario as s } from './author'

export const utilities = [
  lesson({
    day: 8,
    title: 'Assemble a utility-first profile',
    style: 'Build from spec',
    runner: 'tailwind',
    xray: 'layout',
    preset: { utilities: 'flex items-center gap-4 p-5 rounded-xl' },
    brief:
      'A directory card needs a readable avatar and a compact identity block. The lab compiles Tailwind v4 classes directly in the browser.',
    goal: 'Style the article as a centered flex row with 16px gap, 20px padding and 12px corners. Make the avatar a 48px circle. Give the name weight 600 and the role a 14px font.',
    experiment:
      'Enter p-5 gap-4 rounded-xl in the translator. Compare the spacing expressions with the radius token.',
    predict: [
      'Does p-5 mean five pixels of padding in the default theme?',
      'Yes, exactly 5px',
      'No, five steps of the spacing scale',
      1,
      'The default spacing unit is 0.25rem. Five steps use 1.25rem, which is 20px at the lab’s 16px root size.',
    ],
    under: [
      'Utilities are small CSS rules composed on an element. Flex alignment belongs on a container, while size, radius and type weight usually belong on its children.',
      'Open the compiled rule for a class before adding another. If two classes target the same property, their order in the compiled stylesheet decides the winner.',
      'A constrained spacing scale keeps separate teams aligned. Reach for arbitrary values when the design really needs an exception.',
    ],
    hints: [
      'Style the relationship between the two children first, then each child.',
      'Try flex items-center with gap-4 and p-5. size-12 sets both dimensions, and rounded-full makes equal sides circular.',
      'The article sets layout and rhythm. The avatar owns its size, while font-semibold and text-sm create the typographic hierarchy.',
    ],
    starter: `<article class="bg-slate-100">
  <div class="bg-blue-600 text-white grid place-items-center">AD</div>
  <div>
    <h2>Ada Das</h2>
    <p>Interface engineer</p>
  </div>
</article>`,
    solution: [
      ['bg-slate-100', 'bg-slate-100 flex items-center gap-4 p-5 rounded-xl'],
      ['bg-blue-600', 'size-12 rounded-full bg-blue-600'],
      ['<h2>', '<h2 class="font-semibold">'],
      ['<p>', '<p class="text-sm">'],
    ],
    checks: [
      c(
        'The two blocks form a centered flex row',
        `css('article').display==='flex'&&css('article').alignItems==='center'&&css('article').flexDirection==='row'&&eq(css('article').gap,'16px')`,
      ),
      c(
        'The surface has 20px padding and a 12px radius',
        `eq(css('article').padding,'20px')&&eq(css('article').borderRadius,'12px')`,
      ),
      c(
        'The avatar measures 48px in both directions and is round',
        `$('article div').offsetWidth===48&&$('article div').offsetHeight===48&&parseFloat(css('article div').borderRadius)>=24`,
      ),
      c(
        'Type distinguishes the name from the role',
        `eq(css('h2').fontWeight,'600')&&eq(css('p').fontSize,'14px')`,
      ),
    ],
  }),
  lesson({
    day: 9,
    title: 'Refactor a cluttered metrics row',
    style: 'Refactor',
    runner: 'tailwind',
    xray: 'layout',
    preset: { layout: 'grid', utilities: 'grid grid-cols-3 gap-3 text-2xl font-bold tabular-nums' },
    brief:
      'The analytics row uses uneven widths and a patchwork of margins. Totals jump as figures update.',
    goal: 'Use three equal grid tracks with 12px gaps. Give each stat 16px padding. Use 24px bold tabular numbers and 12px uppercase labels. Preserve the layout when a value grows.',
    experiment:
      'Switch from Grid to Flexbox, narrow the container, then compare grid-cols-3 with gap-3 in the translator.',
    predict: [
      'What does tabular-nums change in a supporting font?',
      'Digits receive equal advance widths',
      'The text becomes right-aligned',
      0,
      'Tabular figures keep each digit the same width. Alignment and the number of digits are separate layout concerns.',
    ],
    under: [
      'A grid gives every stat the same track definition. Zero minimum tracks can shrink, and a gap sets consistent space only between cards.',
      'Avoid combining individual margins with grid gaps. Inspect the second column’s left edge and the first column’s right edge to measure the gutter.',
      'Typography can prevent distracting movement. Reserve space for changing numbers and use tabular figures in frequently updated displays.',
    ],
    hints: [
      'Move repeated spacing concerns to the parent and remove arbitrary widths.',
      'grid-cols-3 uses equal flexible tracks. For values combine text-2xl, font-bold and tabular-nums. Put uppercase and text-xs on labels.',
      'The grid owns column size and spacing. Uniform article padding keeps the reading edge stable even if the last value changes.',
    ],
    starter: `<section class="flex gap-1">
  <article class="w-32 bg-slate-100 p-2">
    <div>Views</div><strong>1,802</strong>
  </article>
  <article class="w-24 bg-slate-100 p-2">
    <div>Clicks</div><strong>412</strong>
  </article>
  <article class="w-40 bg-slate-100 p-2">
    <div>Orders</div><strong>84</strong>
  </article>
</section>`,
    solution: [
      ['flex gap-1', 'grid grid-cols-3 gap-3'],
      ['w-32 ', ''],
      ['w-24 ', ''],
      ['w-40 ', ''],
      ['p-2', 'p-4'],
      ['<div>', '<div class="text-xs uppercase">'],
      ['<strong>', '<strong class="text-2xl font-bold tabular-nums">'],
    ],
    checks: [
      s(
        'Equal tracks survive a six-digit order count',
        `all('strong')[2].textContent='123456';const widths=all('article').map(n=>n.offsetWidth);return css('section').display==='grid'&&widths.length===3&&Math.max(...widths)-Math.min(...widths)<=1&&all('article').every(n=>n.offsetTop===$('article').offsetTop)`,
      ),
      c(
        'Grid and stat spacing match the spec',
        `css('section').gap==='12px'&&all('article').every(n=>css(n).padding==='16px')`,
      ),
      c(
        'Each metric uses bold, tabular 24px figures',
        `all('strong').every(n=>css(n).fontSize==='24px'&&css(n).fontWeight==='700'&&css(n).fontVariantNumeric.includes('tabular-nums'))`,
      ),
      c(
        'Labels render at 12px in uppercase',
        `all('article div').length===3&&all('article div').every(n=>css(n).fontSize==='12px'&&css(n).textTransform==='uppercase')`,
      ),
    ],
  }),
  lesson({
    day: 10,
    title: 'Expose keyboard and pointer states',
    style: 'Incident',
    runner: 'tailwind',
    xray: 'layout',
    preset: {
      viewport: 750,
      utilities:
        'md:flex-row hover:underline focus-visible:outline-2 group-hover:underline peer-checked:block',
    },
    brief:
      'A settings card only communicates through color. Keyboard users miss the action, and a hidden confirmation never appears.',
    goal: 'Stack the section until md, then use a row. Underline the heading on group hover. Change button background on hover and show a 2px focus-visible outline. Reveal the paragraph only when the preceding checkbox is checked.',
    experiment:
      'Move the viewport past md. Toggle group hover, then choose peer-checked and focus-visible to watch the active chips.',
    predict: [
      'Can peer-checked target a paragraph before its checkbox?',
      'Yes, if both have the same parent',
      'No, the peer must come first',
      1,
      'Tailwind uses a subsequent-sibling selector. A group instead lets a descendant respond to state on an ancestor.',
    ],
    under: [
      'A variant limits when a utility applies. md: responds to viewport width, group-hover: watches an ancestor, and peer-checked: watches a preceding sibling.',
      'Make sure the parent carries group and the input carries peer. A focus outline needs both width and a visible style. Use Tab in the preview to verify it.',
      'Pair hover affordances with a keyboard-visible state. The behavioral tests mirror pseudo-classes on the parsed rules so they also work on touch screens.',
    ],
    hints: [
      'Separate the four sources of state before choosing a variant.',
      'Use a group on section and peer on the checkbox. The paragraph starts hidden. Try outline-solid with focus-visible:outline-2.',
      'Only md changes the layout. The parent hover styles a descendant, while the checkbox affects a sibling and the button reacts to its own state.',
    ],
    starter: `<section class="flex gap-4 p-4 bg-slate-100">
  <h2>Weekly digest</h2>
  <div>
    <label for="digest">Enable</label>
    <input id="digest" type="checkbox">
    <p class="hidden">You are subscribed.</p>
  </div>
  <button class="bg-blue-600 text-white px-4">Save</button>
</section>`,
    solution: [
      ['flex gap-4', 'group flex flex-col md:flex-row gap-4'],
      ['<h2>', '<h2 class="group-hover:underline">'],
      ['<input id', '<input class="peer" id'],
      ['class="hidden"', 'class="hidden peer-checked:block"'],
      ['bg-blue-600', 'bg-blue-600 hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2'],
    ],
    checks: [
      c(
        'Mobile uses a vertical flex stack',
        `css('section').display==='flex'&&css('section').flexDirection==='column'`,
        375,
      ),
      c(
        'At md the card becomes a row',
        `css('section').display==='flex'&&css('section').flexDirection==='row'`,
        768,
      ),
      s(
        'Toggling the input reveals and hides confirmation',
        `const hidden=()=>css('p').display==='none';if(!hidden())return false;await click('input');if(hidden())return false;await click('input');return hidden()`,
      ),
      s(
        'Hovering the parent underlines the heading',
        `if(css('h2').textDecorationLine==='underline')return false;await pseudo('section','hover');return css('h2').textDecorationLine==='underline'`,
      ),
      s(
        'The action responds to its own hover and keyboard focus',
        `const base=css('button').backgroundColor;await pseudo('button','hover');if(base===css('button').backgroundColor)return false;await pseudo('button','focus-visible');return eq(css('button').outlineWidth,'2px')&&css('button').outlineStyle!=='none'`,
      ),
    ],
  }),
  lesson({
    day: 11,
    title: 'Theme a container-aware widget',
    style: 'Build from spec',
    runner: 'tailwind',
    xray: 'layout',
    preset: { layout: 'auto', container: 370, utilities: '@md:grid-cols-3 dark:bg-slate-900 bg-bay' },
    brief:
      'A weather widget lives in a sidebar and a wide dashboard on the same screen. Its layout should respond to the slot, and the host can switch themes.',
    goal: 'Use @theme to create --color-ocean (#075985) and --spacing-panel (20px). Apply them to the panel. At 448px of container width, switch the forecast from one to three columns. Make the panel #0f172a when the host has class dark.',
    experiment:
      'Keep the viewport wide while shrinking the container through 448px. Try the dark variant in the translator.',
    predict: [
      'Inside a 320px sidebar on a 1200px screen, does @md:grid-cols-3 activate?',
      'No, the container is too narrow',
      'Yes, the viewport is large',
      0,
      '@md targets the nearest query container, using 28rem in the default theme. The normal md: variant would read the viewport instead.',
    ],
    under: [
      'Tailwind v4 creates utility names from theme namespaces. --color-ocean creates a background utility, and --spacing-panel gives padding a named value.',
      'Place @container on an ancestor of the responsive element. Use @custom-variant dark to switch from operating-system preference to a host class.',
      'Container queries let a component own its layout while its host owns placement. Keep theme choices as tokens for the same reason.',
    ],
    hints: [
      'Separate brand color, dark mode and slot width into three independent decisions.',
      'In the Tailwind style block add @theme and @custom-variant dark (&:where(.dark, .dark *)). Use @container on article, then @md:grid-cols-3 on section.',
      'The article is the query container. Its child responds to the article’s content width. The host class activates a dark background without changing spacing.',
    ],
    starter: `<style type="text/tailwindcss">
  @theme { --color-cloud: #e2e8f0; }
</style>
<div id="host">
  <article>
    <section class="grid grid-cols-1 md:grid-cols-3 gap-2 bg-cloud">
      <b>Mon 21°</b><b>Tue 24°</b><b>Wed 20°</b>
    </section>
  </article>
  <button onclick="this.parentNode.classList.toggle('dark')">Toggle host mode</button>
</div>`,
    solution: [
      [
        '@theme { --color-cloud: #e2e8f0; }',
        `@theme {
    --color-ocean: #075985;
    --spacing-panel: 20px;
  }
  @custom-variant dark (&:where(.dark, .dark *));`,
      ],
      ['<article>', '<article class="@container">'],
      [
        'md:grid-cols-3 gap-2 bg-cloud',
        '@md:grid-cols-3 gap-2 p-panel bg-ocean dark:bg-[#0f172a] text-white',
      ],
    ],
    checks: [
      c(
        'The ocean token colors the padded surface',
        `eq(css('section').backgroundColor,'rgb(7, 89, 133)')&&eq(css('section').padding,'20px')`,
      ),
      s(
        'Overriding both theme tokens updates the widget',
        `const host=$('#host');host.style.setProperty('--color-ocean','#884433');host.style.setProperty('--spacing-panel','25px');const ok=css('section').backgroundColor==='rgb(136, 68, 51)'&&css('section').padding==='25px';host.removeAttribute('style');return ok`,
      ),
      s(
        'A narrow container stacks days in a wide window',
        `$('article').style.width='447px';return all('b')[0].offsetTop<all('b')[1].offsetTop&&all('b')[1].offsetTop<all('b')[2].offsetTop`,
      ),
      s(
        'At exactly 448px all days fit on one row',
        `$('article').style.width='448px';return css('article').containerType==='inline-size'&&all('b').every(b=>b.offsetTop===$('b').offsetTop)`,
      ),
      s(
        'The host toggles an independent dark palette',
        `await click('button');const dark=css('section').backgroundColor;await click('button');return eq(dark,'rgb(15, 23, 42)')&&eq(css('section').backgroundColor,'rgb(7, 89, 133)')`,
      ),
    ],
  }),
]

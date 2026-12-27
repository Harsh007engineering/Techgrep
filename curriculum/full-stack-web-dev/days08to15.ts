import type { Lesson } from '../../src/types'

export const days08to15: Lesson[] = [
  {
    day: 8,
    title: 'Tailwind CSS v4 Utility-First Fundamentals',
    kind: 'Foundation',
    topics: ['Tailwind v4', 'Utility classes', 'Spacing scale', 'Typography'],
    minutes: 20,
    overview:
      'Every CSS pattern you learned in Days 3–7—box-sizing, Flexbox, padding, radii, and type weights—shows up constantly on real pages. Tailwind CSS v4 packages those patterns as small, single-purpose utility classes you compose directly in HTML. Today you will decode the spacing scale, spot how cascade order resolves collisions, and assemble a crisp profile card.',
    objectives: [
      'Explain how utility classes differ from hand-named custom stylesheet rules.',
      'Convert Tailwind spacing steps such as p-5 and gap-4 accurately using the 0.25rem base unit.',
      'Compose flex items-center gap-4 p-5 rounded-xl with avatar sizing and typographic hierarchy classes.',
      'Predict which class wins when two utilities target the same CSS property.',
    ],
    prerequisites: 'Days 3–4 (CSS box model, Flexbox, and font weights).',
    sections: [
      {
        heading: 'Utility classes vs. custom stylesheets',
        body: [
          'In a traditional stylesheet, you invent names like .profile-card, .profile-card-avatar, and .profile-card-text-wrap, then flip back and forth between HTML and CSS to adjust every pixel. Over time, unused selectors pile up and editing one class risks breaking another page.',
          'Tailwind CSS v4 takes the opposite approach: you compose tiny single-purpose classes directly on the element—such as flex, items-center, and p-5—and Tailwind compiles only the utilities your project actually uses. In v4, you enable it with a single CSS line: @import "tailwindcss";—no bulky JavaScript config file required for standard setups.',
        ],
        code: {
          label: 'Utility composition side by side with compiled CSS',
          language: 'css',
          source: `@import "tailwindcss";

/* What Tailwind emits for class="flex items-center gap-4 p-5 rounded-xl" */
.flex         { display: flex; }
.items-center { align-items: center; }
.gap-4        { gap: calc(var(--spacing) * 4); }   /* 1rem = 16px */
.p-5          { padding: calc(var(--spacing) * 5); } /* 1.25rem = 20px */
.rounded-xl   { border-radius: var(--radius-xl); }   /* 0.75rem = 12px */`,
          explanation:
            'Every utility maps straight back to the standard CSS properties you already know. Notice how v4 even drives values with CSS custom properties like --spacing (0.25rem by default).',
        },
      },
      {
        heading: 'Decoding the spacing scale (p-5 is NOT 5px)',
        body: [
          'The number after p-, gap-, m-, or size- is a step multiplier on the theme’s spacing unit, not a literal pixel count. By default, 1 unit equals 0.25rem (4px at the browser’s standard 16px root font size).',
          'So p-5 means 5 × 0.25rem = 1.25rem = 20px of padding on all four sides, and size-12 sets both width and height to 12 × 0.25rem = 3rem = 48px. A shared scale keeps spacing consistent across an entire team without random 17px or 21px overrides creeping in.',
        ],
        table: {
          columns: ['Tailwind class', 'Scale expression', 'Computed at 16px root', 'CSS property'],
          rows: [
            ['gap-4', '4 × 0.25rem', '16px', 'gap: 1rem'],
            ['p-5', '5 × 0.25rem', '20px', 'padding: 1.25rem'],
            ['size-12', '12 × 0.25rem', '48px × 48px', 'width: 3rem; height: 3rem'],
            ['rounded-xl', 'radius-xl token', '12px', 'border-radius: 0.75rem'],
            ['rounded-full', 'infinity token', 'Circular on equal sides', 'border-radius: calc(infinity * 1px)'],
            ['text-sm', 'text-sm token', '14px', 'font-size: 0.875rem'],
            ['font-semibold', 'weight token', '600', 'font-weight: 600'],
          ],
        },
      },
      {
        heading: 'Structuring container vs. child responsibilities',
        body: [
          'Just like in pure CSS, layout relationships belong on the parent container while dimensions, circles, and text weight belong on the children. Putting flex items-center gap-4 p-5 rounded-xl on <article> aligns the avatar beside the text block with balanced padding and soft 12px corners.',
          'On the avatar div, size-12 rounded-full locks equal 48px width and height so rounded-full produces a true circle instead of a pill. On the text block, font-semibold distinguishes the name (“Ada Das”) while text-sm subtly steps down the role (“Interface engineer”) to 14px.',
        ],
        code: {
          label: 'Complete Tailwind v4 profile card',
          language: 'html',
          source: `<article class="bg-slate-100 flex items-center gap-4 p-5 rounded-xl">
  <div class="size-12 rounded-full bg-blue-600 text-white grid place-items-center">AD</div>
  <div>
    <h2 class="font-semibold">Ada Das</h2>
    <p class="text-sm">Interface engineer</p>
  </div>
</article>`,
          explanation:
            'Look at grid place-items-center on the avatar—a crisp two-class shorthand that centers “AD” both horizontally and vertically inside the 48px circle.',
        },
      },
      {
        heading: 'Cascade order when two utilities collide',
        body: [
          'Beginners often assume class="p-6 p-2" applies p-2 because it sits further right inside the HTML attribute. In reality, browsers ignore the order of tokens inside class="...". The winner is whichever rule appears later inside Tailwind’s compiled CSS stylesheet (or carries higher specificity).',
          'Always remove the conflicting class rather than stacking two padding or background classes on the same element. Reach for arbitrary values like p-[18px] only when a design genuinely requires a one-off measurement outside the scale.',
        ],
        points: [
          'HTML class attribute order has zero effect on CSS specificity or cascade.',
          'Inspect compiled CSS in DevTools when a utility unexpectedly loses to another class.',
          'Keep one spacing or typography utility per element property per breakpoint.',
        ],
      },
    ],
    workedExample: {
      title: 'Assemble a utility-first profile card',
      scenario:
        'A directory card starts with plain background colors (<article class="bg-slate-100">), an unstyled “AD” avatar div, and unstyled heading/role text. The spec calls for a centered flex row, 16px gap, 20px padding, 12px corners, a 48px circular avatar, 600-weight name, and 14px role text.',
      steps: [
        {
          label: 'Style the article container layout and surface',
          detail:
            'Add flex items-center (centered row), gap-4 (16px), p-5 (20px), and rounded-xl (12px) to <article>.',
          code: `<article class="bg-slate-100 flex items-center gap-4 p-5 rounded-xl">`,
          language: 'html',
        },
        {
          label: 'Make the avatar a 48px circle',
          detail:
            'Add size-12 (48px × 48px) and rounded-full on the blue initials div, keeping grid place-items-center so “AD” stays centered.',
          code: `<div class="size-12 rounded-full bg-blue-600 text-white grid place-items-center">AD</div>`,
          language: 'html',
        },
        {
          label: 'Add typographic hierarchy',
          detail:
            'Add font-semibold (weight 600) on <h2> and text-sm (14px) on <p>.',
          code: `<h2 class="font-semibold">Ada Das</h2>
<p class="text-sm">Interface engineer</p>`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Finished directory profile card',
        language: 'html',
        source: `<article class="bg-slate-100 flex items-center gap-4 p-5 rounded-xl">
  <div class="size-12 rounded-full bg-blue-600 text-white grid place-items-center">AD</div>
  <div>
    <h2 class="font-semibold">Ada Das</h2>
    <p class="text-sm">Interface engineer</p>
  </div>
</article>`,
      },
      result:
        'The card renders as a clean horizontal row with 20px padding, 12px rounded corners, a 16px gap, a 48px circular avatar, a bold-leaning 600-weight name, and a crisp 14px role subtitle.',
    },
    mistakes: [
      {
        title: 'Treating p-5 as 5 pixels of padding',
        why: 'Tailwind multiplies the step number by 0.25rem (4px at the default 16px root size). Writing p-5 gives 20px, not 5px; use p-[5px] only if you truly need 5px.',
        language: 'html',
        wrong: `<article class="p-20"> <!-- 80px padding! -->`,
        right: `<article class="p-5">  <!-- 20px padding -->`,
        fix: 'Divide the desired pixel value by 4 to find the default Tailwind spacing step (20 ÷ 4 = 5 → p-5).',
      },
      {
        title: 'Stacking colliding utilities expecting the last HTML class to win',
        why: 'CSS ignores token order in the HTML class attribute; stylesheet emission order determines the winner, causing surprising bugs.',
        language: 'html',
        wrong: `<article class="p-2 p-5">`,
        right: `<article class="p-5">`,
        fix: 'Delete the superseded utility class instead of appending another one for the same property.',
      },
      {
        title: 'Using rounded-full on an unequal rectangle',
        why: 'A div with w-12 h-8 and rounded-full turns into a capsule/pill rather than a circle.',
        language: 'html',
        wrong: `<div class="w-12 h-8 rounded-full">AD</div>`,
        right: `<div class="size-12 rounded-full">AD</div>`,
        fix: 'Use size-12 (equal width and height) when you want rounded-full to form a true circle.',
      },
    ],
    recap: [
      'Tailwind v4 composes single-purpose utility classes directly on HTML and emits only the CSS you use.',
      'Default spacing steps equal 0.25rem (4px at a 16px root): p-5 is 20px, gap-4 is 16px, and size-12 is 48px × 48px.',
      'Put flex alignment, gaps, and surface padding on the parent; put sizing, rounding, and type weight on children.',
      'When two utilities set the same CSS property, compiled stylesheet order—not HTML class order—decides the winner.',
      'A consistent spacing scale keeps different pages and teammates visually aligned.',
    ],
    tasks: [
      {
        title: 'Build a compact notification row with utilities',
        prompt:
          'Style a single-line alert card holding a 32px circular amber icon badge (“!”) beside a semibold title and a 14px timestamp.',
        steps: [
          'Use flex items-center gap-3 p-4 rounded-xl bg-amber-50 on the outer container.',
          'Style the badge with size-8 rounded-full bg-amber-500 text-white grid place-items-center.',
          'Give the title font-semibold and the timestamp text-sm text-slate-600.',
        ],
        expected:
          'A balanced horizontal row with 16px padding, 12px gaps, a 32px circle, and clear title/subtitle hierarchy.',
        reference: {
          label: 'Notification row HTML',
          language: 'html',
          source: `<article class="flex items-center gap-3 p-4 rounded-xl bg-amber-50">
  <div class="size-8 rounded-full bg-amber-500 text-white grid place-items-center">!</div>
  <div>
    <h3 class="font-semibold">Backup paused</h3>
    <p class="text-sm text-slate-600">Updated 4 minutes ago</p>
  </div>
</article>`,
          note: 'Check the math: p-4 = 16px, gap-3 = 12px, size-8 = 32px × 32px.',
        },
      },
    ],
    questions: [
      {
        question: 'In Tailwind’s default theme (at a 16px root font size), how much padding does p-5 apply?',
        options: ['5px', '10px', '20px', '25px'],
        correct: 2,
        explanation:
          'Each spacing step is 0.25rem (4px at a 16px root). Five steps equal 1.25rem, which computes to 20px of padding on all four sides.',
      },
      {
        question: 'An element has class="p-5 p-2". What decides which padding value wins in the browser?',
        options: [
          'p-2 always wins because it appears last in the HTML attribute',
          'p-5 always wins because 5 is greater than 2',
          'The order of those rules inside the compiled CSS stylesheet',
          'The browser averages them into p-3.5',
        ],
        correct: 2,
        explanation:
          'The order of class names in HTML never affects CSS precedence. When specificity matches, whichever declaration appears later in the compiled stylesheet wins.',
      },
      {
        question: 'Which utility pair creates a 48px × 48px circular avatar container?',
        options: [
          'w-48 h-48 rounded-xl',
          'size-12 rounded-full',
          'p-12 rounded-circle',
          'size-48 rounded-full',
        ],
        correct: 1,
        explanation:
          'size-12 sets both width and height to 12 × 0.25rem = 3rem (48px), and rounded-full turns an equal square into a circle.',
      },
    ],
    nextPreview: 'Tomorrow on Day 9, we refactor uneven analytics tiles into an equal-track Tailwind Grid with jitter-free tabular numbers.',
    xray: 'layout',
    xrayNote: 'Type p-5 gap-4 rounded-xl into the Layout X-Ray translator to compare the spacing expressions with the radius token.',
  },
  {
    day: 9,
    title: 'Tailwind Layout Grids & Tabular Typography',
    kind: 'Concept',
    topics: ['Grid utilities', 'Equal tracks', 'tabular-nums', 'Visual hierarchy'],
    minutes: 25,
    overview:
      'Uneven widths like w-32, w-24, and w-40 make analytics rows feel slapped together, and live counters shift sideways every time a “1” turns into an “8”. In this lesson you will replace brittle card widths with an equal-track Tailwind Grid and lock digit widths cleanly using tabular-nums.',
    objectives: [
      'Replace uneven flex + fixed-width cards with grid grid-cols-3 gap-3.',
      'Apply consistent outer gutter spacing on the parent and uniform padding on each card.',
      'Use text-2xl font-bold tabular-nums so changing metrics never jump horizontally.',
      'Separate uppercase metadata labels (text-xs uppercase) from bold headline figures.',
    ],
    prerequisites: 'Day 5 (CSS Grid) and Day 8 (Tailwind spacing scale and typography utilities).',
    sections: [
      {
        heading: 'Equal tracks beat hard-coded card widths',
        body: [
          'When someone builds a three-card metrics row with class="flex gap-1" and puts w-32 on Views, w-24 on Clicks, and w-40 on Orders, the cards neither align nicely nor stretch to fill wider containers. Worse, adding a six-digit count forces text to crowd one narrow card while another sits half empty.',
          'Switching the parent to grid grid-cols-3 gap-3 removes every fixed width class. Under the hood, Tailwind compiles grid-cols-3 to grid-template-columns: repeat(3, minmax(0, 1fr))—the exact safe equal-track formula you learned on Day 5.',
        ],
        code: {
          label: 'Compiled CSS behind Tailwind’s grid utilities',
          language: 'css',
          source: `.grid        { display: grid; }
.grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.gap-3       { gap: calc(var(--spacing) * 3); } /* 0.75rem = 12px */
.p-4         { padding: calc(var(--spacing) * 4); } /* 1rem = 16px */`,
          explanation:
            'Because Tailwind’s grid-cols-3 already uses minmax(0, 1fr), all three stat cards stay identical in width even when Orders grows from 84 to 123456.',
        },
      },
      {
        heading: 'Keep gutters on the parent, padding on cards',
        body: [
          'A clean spacing rule avoids mixing individual card margins (like mr-3 or mx-1) with grid gap-3. Combining them doubles the gutter unpredictably and throws off alignment with elements above and below the row.',
          'Let the <section> grid own all space between cards via gap-3 (12px), and give every <article> card identical inner breathing room via p-4 (16px). Measure from the right edge of column 1 to the left edge of column 2 in DevTools: it will always read exactly 12px.',
        ],
        points: [
          'Parent (<section>) owns column count (grid-cols-3) and gutters (gap-3).',
          'Child (<article>) owns its internal padding (p-4) and surface color (bg-slate-100).',
          'Deleting w-32, w-24, and w-40 lets the cards breathe gracefully across container widths.',
        ],
      },
      {
        heading: 'Why tabular-nums stops digits from jumping',
        body: [
          'Most interface fonts use proportional figures by default: a narrow digit like “1” takes less horizontal space than a wide digit like “8” or “0”. In body sentences that reads comfortably, yet on a live dashboard counter or receipt column, proportional widths cause the entire number and nearby columns to jitter sideways whenever figures update.',
          'Adding tabular-nums emits font-variant-numeric: tabular-nums, instructing the font to give every digit from 0 to 9 the exact same advance width. Note that tabular-nums does not right-align text for you—alignment (like text-right) is still a separate utility.',
        ],
        table: {
          columns: ['Figure style', 'Example “111,111”', 'Example “888,888”', 'Visual result'],
          rows: [
            ['Proportional (default)', 'Narrow width', 'Wide width', 'Rows shift left/right as values change'],
            ['tabular-nums', 'Same width per digit', 'Same width per digit', 'Vertical decimal points & digits line up steadily'],
          ],
        },
      },
      {
        heading: 'Clear hierarchy with label and figure typography',
        body: [
          'Metrics rows are scanned in half a second. Small uppercase labels (text-xs uppercase → 12px, uppercase) recede visually so the reader’s eye locks straight onto the bold 24px figure underneath (text-2xl font-bold tabular-nums → font-size 24px, weight 700).',
          'Also pay attention to semantic elements: <strong> naturally marks the key figure, while putting text-xs uppercase on the <div> label keeps markup clean. Reserve space generously so six-digit numbers sit comfortably beside smaller two-digit numbers without wrapping.',
        ],
        code: {
          label: 'Single refactored stat card',
          language: 'html',
          source: `<article class="bg-slate-100 p-4">
  <div class="text-xs uppercase">Orders</div>
  <strong class="text-2xl font-bold tabular-nums">123456</strong>
</article>`,
          explanation:
            'Because <strong> is inline by default, placing it inside a block card below a block <div> puts label and figure on two clean stacked lines—or add block if you apply vertical margins.',
        },
      },
    ],
    workedExample: {
      title: 'Refactor a cluttered analytics metrics row',
      scenario:
        'A dashboard row uses flex gap-1 with uneven cards (w-32, w-24, w-40), cramped p-2 padding, and unstyled labels/numbers. We need three equal tracks, 12px gaps, 16px card padding, 24px bold tabular numbers, and 12px uppercase labels that hold steady when Orders becomes 123456.',
      steps: [
        {
          label: 'Switch the parent to a three-column Grid',
          detail:
            'Replace flex gap-1 on <section> with grid grid-cols-3 gap-3.',
          code: `<section class="grid grid-cols-3 gap-3">`,
          language: 'html',
        },
        {
          label: 'Remove brittle widths and standardize padding',
          detail:
            'Delete w-32, w-24, and w-40 from the three <article> cards and change p-2 to p-4 (16px).',
          code: `<article class="bg-slate-100 p-4">`,
          language: 'html',
        },
        {
          label: 'Style labels and tabular numbers',
          detail:
            'Add text-xs uppercase to every label <div> and text-2xl font-bold tabular-nums to every <strong> figure.',
          code: `<div class="text-xs uppercase">Views</div>
<strong class="text-2xl font-bold tabular-nums">1,802</strong>`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Clean analytics metrics row',
        language: 'html',
        source: `<section class="grid grid-cols-3 gap-3">
  <article class="bg-slate-100 p-4">
    <div class="text-xs uppercase">Views</div>
    <strong class="text-2xl font-bold tabular-nums">1,802</strong>
  </article>
  <article class="bg-slate-100 p-4">
    <div class="text-xs uppercase">Clicks</div>
    <strong class="text-2xl font-bold tabular-nums">412</strong>
  </article>
  <article class="bg-slate-100 p-4">
    <div class="text-xs uppercase">Orders</div>
    <strong class="text-2xl font-bold tabular-nums">84</strong>
  </article>
</section>`,
      },
      result:
        'All three cards share identical widths on a single row with exact 12px gutters and 16px inner padding. Even when “84” jumps to “123456”, the widths match within 1px and digits align cleanly.',
    },
    mistakes: [
      {
        title: 'Leaving w-32 or w-40 inside a Grid container',
        why: 'Explicit width classes override the grid’s fluid track filling, leaving empty gaps or clipping cards instead of keeping three equal tiles.',
        language: 'html',
        wrong: `<section class="grid grid-cols-3 gap-3">
  <article class="w-32 bg-slate-100 p-4">...</article>
</section>`,
        right: `<section class="grid grid-cols-3 gap-3">
  <article class="bg-slate-100 p-4">...</article>
</section>`,
        fix: 'Let the grid tracks define card widths; remove leftover fixed width utilities.',
      },
      {
        title: 'Adding horizontal margins alongside gap-3',
        why: 'Combining mx-2 on cards with gap-3 on the grid doubles spacing unpredictably and misaligns the outer edges of the row.',
        language: 'html',
        wrong: `<section class="grid grid-cols-3 gap-3">
  <article class="mx-2 p-4">...</article>
</section>`,
        right: `<section class="grid grid-cols-3 gap-3">
  <article class="p-4">...</article>
</section>`,
        fix: 'Use gap for spacing between grid cells and padding for space inside each cell.',
      },
      {
        title: 'Expecting tabular-nums to right-align a column',
        why: 'tabular-nums equalizes individual digit widths; it does not change horizontal text alignment.',
        language: 'html',
        wrong: `<strong class="tabular-nums">84</strong> <!-- still left-aligned -->`,
        right: `<strong class="block text-right tabular-nums">84</strong>`,
        fix: 'Pair tabular-nums with text-right (on a block element) whenever aligning numeric columns along the right edge.',
      },
    ],
    recap: [
      'grid grid-cols-3 compiles to repeat(3, minmax(0, 1fr)), giving every stat card an equal flexible track.',
      'Remove fixed widths like w-24/w-32/w-40 so cards align cleanly across screen sizes.',
      'Keep spacing between cards on the parent (gap-3 = 12px) and inner space on each card (p-4 = 16px).',
      'tabular-nums assigns every digit equal advance width to stop live metrics from jittering.',
      'Pair quiet labels (text-xs uppercase) with prominent figures (text-2xl font-bold tabular-nums) for instant scanning.',
    ],
    tasks: [
      {
        title: 'Style a four-stat uptime strip',
        prompt:
          'Create a four-column Tailwind metrics row displaying Uptime, Latency, Errors, and Requests with equal tracks and tabular numbers.',
        steps: [
          'Use grid grid-cols-4 gap-3 on the wrapper <section>.',
          'Style each <article> with p-4 rounded-lg bg-slate-100 (no w-* utilities).',
          'Apply text-xs uppercase tracking-wide on labels and text-2xl font-bold tabular-nums on figures.',
          'Test swapping a two-digit number for a six-digit number and confirm card widths stay identical.',
        ],
        expected:
          'Four equal-width stat cards aligned on one baseline with 12px gutters, 16px padding, and uniform digit spacing.',
        reference: {
          label: 'Four-column uptime strip HTML',
          language: 'html',
          source: `<section class="grid grid-cols-4 gap-3">
  <article class="rounded-lg bg-slate-100 p-4">
    <div class="text-xs uppercase tracking-wide">Uptime</div>
    <strong class="text-2xl font-bold tabular-nums">99.9%</strong>
  </article>
  <article class="rounded-lg bg-slate-100 p-4">
    <div class="text-xs uppercase tracking-wide">Latency</div>
    <strong class="text-2xl font-bold tabular-nums">42ms</strong>
  </article>
  <article class="rounded-lg bg-slate-100 p-4">
    <div class="text-xs uppercase tracking-wide">Errors</div>
    <strong class="text-2xl font-bold tabular-nums">0</strong>
  </article>
  <article class="rounded-lg bg-slate-100 p-4">
    <div class="text-xs uppercase tracking-wide">Requests</div>
    <strong class="text-2xl font-bold tabular-nums">12,480</strong>
  </article>
</section>`,
          note: 'Notice tracking-wide adds gentle letter-spacing that makes small uppercase labels easier to scan.',
        },
      },
    ],
    questions: [
      {
        question: 'What does Tailwind’s tabular-nums utility change in a supporting font?',
        options: [
          'Every digit receives an equal horizontal advance width',
          'Numbers are automatically right-aligned inside their container',
          'Commas are automatically inserted every three digits',
          'The font switches permanently to italic bold',
        ],
        correct: 0,
        explanation:
          'tabular-nums sets font-variant-numeric: tabular-nums so “1” and “8” occupy identical widths, preventing horizontal jitter when totals update.',
      },
      {
        question: 'Why does grid grid-cols-3 survive a six-digit order count better than flex with w-32, w-24, and w-40?',
        options: [
          'Flexbox cannot render <strong> tags',
          'grid-cols-3 defines three equal minmax(0, 1fr) tracks on the parent instead of brittle fixed widths',
          'grid-cols-3 hides digits after four characters',
          'w-40 is ignored by Tailwind v4',
        ],
        correct: 1,
        explanation:
          'Equal fractional tracks distribute container space evenly regardless of the number of digits inside any one card.',
      },
      {
        question: 'When pairing gap-3 on a grid with uniform p-4 on each stat card, what are the computed gutter and card padding sizes?',
        options: ['3px gutter and 4px padding', '12px gutter and 16px padding', '16px gutter and 12px padding', '24px gutter and 32px padding'],
        correct: 1,
        explanation:
          'At Tailwind’s default 0.25rem (4px) spacing unit, gap-3 is 12px between tracks and p-4 is 16px inside each card.',
      },
    ],
    nextPreview: 'On Day 10, we add responsive, hover, keyboard focus-visible, group, and peer states to make static Tailwind cards truly interactive.',
    xray: 'layout',
    xrayNote: 'In the Layout X-Ray, flip between Grid and Flexbox at narrower widths and compare grid-cols-3 with gap-3 in the translator.',
  },
  {
    day: 10,
    title: 'Tailwind Interactive, Group & Peer States',
    kind: 'Concept',
    topics: ['Responsive prefixes', 'focus-visible', 'group & peer', 'Keyboard accessibility'],
    minutes: 25,
    overview:
      'Static layouts are only half an interface. Users hover cards, tap checkboxes, and press Tab across buttons on keyboards—and if a card communicates only through subtle hover color, keyboard and touch users get left behind. In Tailwind, prefix variants let you express responsive, pointer, keyboard, parent, and sibling states without writing custom CSS.',
    objectives: [
      'Stack mobile cards vertically and flip to a row at md using flex-col md:flex-row.',
      'Pair hover: styling with a visible 2px focus-visible outline for keyboard users.',
      'React to ancestor hover state with group and group-hover:.',
      'Toggle a following sibling element from a checkbox using peer and peer-checked:.',
    ],
    prerequisites: 'Days 6 and 8 (mobile-first breakpoints and Tailwind utilities).',
    sections: [
      {
        heading: 'How Tailwind variants gate utilities',
        body: [
          'A variant prefix followed by a colon tells Tailwind when a utility should apply. Responsive prefixes such as md: wrap the utility inside a mobile-first media query (@media (width >= 48rem), or 768px). Writing flex flex-col md:flex-row stacks children vertically on phones and arranges them into a horizontal row starting right at 768px.',
          'Always list the mobile default first (flex-col) and the wider override second (md:flex-row) so anyone reading the markup scans naturally from smallest screen to largest.',
        ],
        table: {
          columns: ['State source', 'Marker class required', 'Variant prefix', 'Compiled CSS mechanism'],
          rows: [
            ['Viewport width', 'None', 'md:flex-row', '@media (width >= 48rem)'],
            ['Element itself', 'None', 'hover:bg-blue-800', '.el:hover'],
            ['Keyboard focus on element', 'None', 'focus-visible:outline-2', '.el:focus-visible'],
            ['Ancestor element', 'group on parent', 'group-hover:underline', '.group:hover .el'],
            ['Preceding sibling', 'peer on earlier sibling', 'peer-checked:block', '.peer:checked ~ .el'],
          ],
        },
      },
      {
        heading: 'Pairing pointer hover with keyboard focus-visible',
        body: [
          'Mouse users rely on hover:bg-blue-800 to confirm a button is clickable. Keyboard users navigating with Tab never trigger :hover—they rely on a crisp focus ring. The :focus-visible pseudo-class shows that ring when focus arrives via keyboard (without flashing an annoying box on casual mouse clicks).',
          'Watch out for a common CSS catch: setting outline-width: 2px alone draws nothing if outline-style is none. Pair focus-visible:outline-2 with focus-visible:outline-solid so a clear 2px outline appears the instant you Tab onto the Save button.',
        ],
        code: {
          label: 'Accessible button with hover and focus-visible states',
          language: 'html',
          source: `<button class="bg-blue-600 text-white px-4 hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2">
  Save
</button>`,
          explanation:
            'Always test interactive controls by pressing Tab in the browser. A visible outline confirms focus moved cleanly without removing accessibility affordances.',
        },
      },
      {
        heading: 'Styling descendants with group and group-hover:',
        body: [
          'Sometimes hovering anywhere on a card should highlight one child inside it—for instance, underlining the “Weekly digest” heading whenever the pointer enters the <section>. Because CSS normally only styles the hovered element itself, Tailwind gives you the group pattern.',
          'Mark the ancestor container with the literal class group, then add group-hover:underline to any descendant inside it. Tailwind emits .group:hover .group-hover\\:underline, coupling parent hover cleanly to the child heading with zero JavaScript.',
        ],
        code: {
          label: 'Ancestor hover affecting a child heading',
          language: 'html',
          source: `<section class="group flex flex-col md:flex-row gap-4 p-4 bg-slate-100">
  <h2 class="group-hover:underline">Weekly digest</h2>
  <!-- controls -->
</section>`,
          explanation:
            'If you forget group on <section>, group-hover:underline silently does nothing because no ancestor matches .group:hover.',
        },
      },
      {
        heading: 'Sibling state with peer and peer-checked:',
        body: [
          'What if toggling a checkbox should reveal a hidden confirmation message sitting right next to it? Mark the checkbox with class="peer" and place class="hidden peer-checked:block" on the sibling paragraph.',
          'Here is the golden rule of CSS behind peer: Tailwind uses the subsequent-sibling combinator (~). That means the peer checkbox must appear earlier in the HTML inside the same parent than the element reacting to it. CSS cannot reach backwards to style an earlier sibling.',
        ],
        code: {
          label: 'Checkbox controlling a following confirmation message',
          language: 'html',
          source: `<div>
  <label for="digest">Enable</label>
  <input class="peer" id="digest" type="checkbox">
  <p class="hidden peer-checked:block">You are subscribed.</p>
</div>`,
          explanation:
            'Because <input class="peer"> precedes <p>, checking the box satisfies .peer:checked ~ p and switches display from none to block—pure CSS, zero JavaScript.',
        },
      },
    ],
    workedExample: {
      title: 'Expose keyboard, pointer, group, and peer states',
      scenario:
        'A weekly digest settings card stays locked in a horizontal row on phones, gives no visual cue when hovering the card, never reveals “You are subscribed.” when checked, and shows no keyboard focus ring on Save.',
      steps: [
        {
          label: 'Make the card responsive and mark it as a group',
          detail:
            'Change class="flex gap-4 p-4 bg-slate-100" to class="group flex flex-col md:flex-row gap-4 p-4 bg-slate-100", then add group-hover:underline on <h2>.',
          code: `<section class="group flex flex-col md:flex-row gap-4 p-4 bg-slate-100">
  <h2 class="group-hover:underline">Weekly digest</h2>`,
          language: 'html',
        },
        {
          label: 'Connect the checkbox peer to the confirmation message',
          detail:
            'Add class="peer" on the checkbox (which already precedes <p>) and add peer-checked:block alongside hidden on the paragraph.',
          code: `<input class="peer" id="digest" type="checkbox">
<p class="hidden peer-checked:block">You are subscribed.</p>`,
          language: 'html',
        },
        {
          label: 'Add hover and keyboard focus-visible to Save',
          detail:
            'Append hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2 to the Save button.',
          code: `<button class="bg-blue-600 hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2 text-white px-4">Save</button>`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Interactive weekly digest card',
        language: 'html',
        source: `<section class="group flex flex-col md:flex-row gap-4 p-4 bg-slate-100">
  <h2 class="group-hover:underline">Weekly digest</h2>
  <div>
    <label for="digest">Enable</label>
    <input class="peer" id="digest" type="checkbox">
    <p class="hidden peer-checked:block">You are subscribed.</p>
  </div>
  <button class="bg-blue-600 hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2 text-white px-4">Save</button>
</section>`,
      },
      result:
        'At 375px the card stacks vertically; at 768px (md) it becomes a horizontal row. Hovering the card underlines “Weekly digest”, toggling the checkbox reveals and hides “You are subscribed.”, and hovering/Tab-focusing Save darkens its background and draws a crisp 2px outline.',
    },
    mistakes: [
      {
        title: 'Placing the peer-checked target BEFORE the checkbox',
        why: 'CSS’s subsequent-sibling selector (~) can only look forward in DOM order. A paragraph placed above <input class="peer"> will never reveal.',
        language: 'html',
        wrong: `<p class="hidden peer-checked:block">You are subscribed.</p>
<input class="peer" id="digest" type="checkbox">`,
        right: `<input class="peer" id="digest" type="checkbox">
<p class="hidden peer-checked:block">You are subscribed.</p>`,
        fix: 'Always place the peer input earlier inside the same parent container than the sibling reacting to it.',
      },
      {
        title: 'Writing focus-visible:outline-2 without an outline style',
        why: 'If outline-style is none (or reset by another rule), setting width 2px draws an invisible ring—leaving keyboard users stranded.',
        language: 'html',
        wrong: `<button class="focus-visible:outline-2">Save</button>`,
        right: `<button class="focus-visible:outline-solid focus-visible:outline-2">Save</button>`,
        fix: 'Always pair outline width with an explicit style such as outline-solid (or add an offset with outline-offset-2 for clarity).',
      },
      {
        title: 'Forgetting the group marker class on the parent',
        why: 'Without class="group" on an ancestor, group-hover:underline never matches anything in the DOM.',
        language: 'html',
        wrong: `<section class="flex gap-4">
  <h2 class="group-hover:underline">Weekly digest</h2>
</section>`,
        right: `<section class="group flex gap-4">
  <h2 class="group-hover:underline">Weekly digest</h2>
</section>`,
        fix: 'Place group on the exact ancestor whose state should drive the child utility.',
      },
    ],
    recap: [
      'Prefix variants gate when utilities apply: md: checks viewport width, hover: checks pointer hover, and focus-visible: checks keyboard focus.',
      'Pair hover affordances with focus-visible:outline-solid focus-visible:outline-2 so keyboard users see every active control.',
      'group on an ancestor lets descendants respond via group-hover: without JavaScript.',
      'peer on a preceding sibling lets later siblings respond via peer-checked: using CSS’s ~ combinator.',
      'Verify every interactive card by pressing Tab and toggling controls directly—never assume color changes are enough.',
    ],
    tasks: [
      {
        title: 'Wire an accessible Terms confirmation card',
        prompt:
          'Build a card with a checkbox (“I agree to the terms”) that reveals a “Ready to continue” note when checked, and a Continue button with hover and 2px focus-visible outline.',
        steps: [
          'Connect a <label for="terms"> to <input id="terms" type="checkbox" class="peer">.',
          'Place <p class="hidden peer-checked:block text-sm text-green-700">Ready to continue</p> after the input.',
          'Add group on the outer card and group-hover:underline on its <h3>.',
          'Style the button with bg-blue-600 hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2.',
        ],
        expected:
          'Hovering the card underlines the heading, checking the box displays “Ready to continue”, and pressing Tab highlights Continue clearly.',
        reference: {
          label: 'Terms confirmation card HTML',
          language: 'html',
          source: `<div class="group rounded-xl bg-slate-100 p-4 space-y-3">
  <h3 class="font-semibold group-hover:underline">Account setup</h3>
  <div>
    <input id="terms" class="peer" type="checkbox">
    <label for="terms">I agree to the terms</label>
    <p class="hidden peer-checked:block text-sm text-green-700">Ready to continue</p>
  </div>
  <button class="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-800 focus-visible:outline-solid focus-visible:outline-2">
    Continue
  </button>
</div>`,
          note: 'Notice that the label sits after the input yet still works via for="terms", and the <p> follows both inside the same parent so peer-checked matches cleanly.',
        },
      },
    ],
    questions: [
      {
        question: 'Can peer-checked:block reveal a <p> element placed before its <input class="peer" type="checkbox">?',
        options: [
          'Yes, as long as both elements share the same parent',
          'No, the peer input must appear earlier in the HTML than the target sibling',
          'Yes, if the paragraph has id="peer"',
          'Only inside a flex-col container',
        ],
        correct: 1,
        explanation:
          'Tailwind’s peer variant compiles to CSS’s subsequent-sibling combinator (~), which only matches siblings that appear after the peer element in DOM order.',
      },
      {
        question: 'Which marker class allows a child <h2> to react when the user hovers anywhere on its parent <section>?',
        options: [
          'peer on <section> and peer-hover:underline on <h2>',
          'group on <section> and group-hover:underline on <h2>',
          'hover on <section> and underline on <h2>',
          'focus-visible on <section> and group:underline on <h2>',
        ],
        correct: 1,
        explanation:
          'group exposes ancestor state to descendants via variants like group-hover:. peer only watches a preceding sibling.',
      },
      {
        question: 'Why should interactive buttons pair hover:bg-blue-800 with focus-visible:outline-solid focus-visible:outline-2?',
        options: [
          'Hover styles only apply on mobile touch screens',
          'Keyboard users navigating with Tab never trigger :hover and need a visible focus outline with both style and width',
          'outline-2 disables hover unless outline-solid is present',
          'It changes the button from type="button" to type="submit"',
        ],
        correct: 1,
        explanation:
          'Pointer hover excludes keyboard and touch users. Providing a visible outline (both style and width) on :focus-visible ensures every user knows which control is active.',
      },
    ],
    nextPreview: 'On Day 11, we unlock Tailwind v4’s CSS-first @theme tokens, class-based dark mode, and container queries.',
    xray: 'layout',
    xrayNote: 'In the Layout X-Ray, slide the viewport past md and toggle group hover, peer-checked, and focus-visible to watch the active chips light up.',
  },
  {
    day: 11,
    title: 'Tailwind v4 @theme, Dark Mode & Container Queries',
    kind: 'Concept',
    topics: ['@theme tokens', 'Custom dark variant', 'Container queries', 'Inline size'],
    minutes: 25,
    overview:
      'Reusable widgets often sit in two wildly different slots on the exact same page—a narrow 320px sidebar beside a wide dashboard—while the host app toggles light and dark themes. Tailwind v4 solves all three cleanly in pure CSS: @theme creates design-token utilities, @custom-variant wires class-based dark mode, and @container lets a widget respond to its own slot width instead of the browser window.',
    objectives: [
      'Define custom color and spacing utilities using Tailwind v4’s CSS-first @theme namespaces.',
      'Configure class-based dark mode with @custom-variant dark (&:where(.dark, .dark *));.',
      'Distinguish viewport media queries (md:) from container queries (@container + @md:).',
      'Build a widget that owns its layout while its host controls slot width and dark mode.',
    ],
    prerequisites: 'Day 7 (CSS custom properties) and Day 10 (Tailwind variants).',
    sections: [
      {
        heading: 'CSS-first tokens with @theme namespaces',
        body: [
          'Older versions of Tailwind stored brand colors and spacing in a JavaScript tailwind.config.js file. Tailwind v4 moves configuration right into CSS via the @theme block—building directly on the CSS custom properties you mastered on Day 7.',
          'Each namespace prefix tells Tailwind which utilities to generate automatically. Declaring --color-ocean generates bg-ocean, text-ocean, and border-ocean; declaring --spacing-panel generates p-panel, m-panel, and gap-panel. Because they remain live CSS custom properties at runtime, overriding --color-ocean on a host element immediately repaints the widget inside.',
        ],
        table: {
          columns: ['@theme CSS variable', 'Example value', 'Generated utilities', 'Runtime override?'],
          rows: [
            ['--color-ocean', '#075985', 'bg-ocean, text-ocean, border-ocean', 'Yes (host.style.setProperty)'],
            ['--spacing-panel', '20px', 'p-panel, px-panel, gap-panel', 'Yes (live CSS variable)'],
            ['--font-display', '"Inter", sans-serif', 'font-display', 'Yes'],
            ['--radius-card', '16px', 'rounded-card', 'Yes'],
          ],
        },
      },
      {
        heading: 'Switching dark mode to a host class with @custom-variant',
        body: [
          'Out of the box, Tailwind’s dark: variant follows the operating system’s prefers-color-scheme media query. When an app wants a button that toggles light and dark mode on a host wrapper (or <html>), you override the dark variant in one CSS line.',
          'The selector (&:where(.dark, .dark *)) matches any element carrying class="dark" or nested inside an ancestor carrying class="dark", while :where() keeps specificity low so normal utility overrides still behave cleanly.',
        ],
        code: {
          label: 'Defining @theme tokens and class-based dark mode in Tailwind v4',
          language: 'css',
          source: `@import "tailwindcss";

@theme {
  --color-ocean: #075985;
  --spacing-panel: 20px;
}

@custom-variant dark (&:where(.dark, .dark *));`,
          explanation:
            'Now toggling classList.toggle("dark") on #host activates dark:bg-[#0f172a] on the weather panel inside without affecting anything outside #host or touching spacing tokens.',
        },
      },
      {
        heading: 'Container queries (@container) vs. viewport md:',
        body: [
          'Viewport media queries (md:) ask a flawed question for reusable widgets: “How wide is the browser window?” Inside a 320px sidebar on a 1200px laptop monitor, md:grid-cols-3 fires anyway and crushes three forecast days into tiny 90px slivers.',
          'Container queries fix that by asking “How wide is my slot?” Place @container on the ancestor wrapper (<article class="@container">), which sets container-type: inline-size. Then use @md:grid-cols-3 on its child <section>. In Tailwind’s default theme, @md triggers at 28rem (448px) of container inline width—so at 447px it stacks vertically, and at 448px it spreads across three crisp columns even inside a huge desktop screen.',
        ],
        code: {
          label: 'Viewport vs. container width mental model',
          language: 'text',
          source: `Browser window: 1200px wide
├── Main dashboard slot (900px) ──> @container >= 448px ──> @md:grid-cols-3 ACTIVE (3 columns)
└── Sidebar slot (320px)        ──> @container <  448px ──> @md:grid-cols-3 OFF    (1 column stacked)`,
          explanation:
            'The exact same widget HTML adapts automatically to whichever slot hosts it—no duplicate sidebar variant or JavaScript ResizeObserver required.',
        },
      },
      {
        heading: 'Clean ownership between widget and host',
        body: [
          'Notice how cleanly responsibilities split once you combine all three features: the host decides where the widget sits and whether dark mode is active; the widget owns its internal tokens, spacing, and container breakpoint.',
          'Always remember one key rule: @md: evaluates the nearest ancestor marked @container—never the element itself. Put @container on <article> and @md:grid-cols-3 on the <section> inside it.',
        ],
        points: [
          'Put @container on the parent wrapper (<article>), not the grid element itself.',
          'At 447px container width, grid-cols-1 stacks days; at 448px (28rem), @md:grid-cols-3 switches to one row.',
          'Theme tokens set in @theme can still be overridden dynamically on any ancestor just like regular CSS variables.',
        ],
      },
    ],
    workedExample: {
      title: 'Theme a container-aware weather widget',
      scenario:
        'A weather panel shows Mon 21°, Tue 24°, Wed 20° inside an <article> inside #host, plus a button toggling class="dark" on #host. Currently it uses a light cloud token and viewport md:grid-cols-3, crushing columns inside narrow sidebars.',
      steps: [
        {
          label: 'Add ocean, panel spacing, and class-based dark variant',
          detail:
            'Replace the @theme cloud variable with --color-ocean: #075985 and --spacing-panel: 20px, and register @custom-variant dark (&:where(.dark, .dark *));.',
          code: `@theme {
  --color-ocean: #075985;
  --spacing-panel: 20px;
}
@custom-variant dark (&:where(.dark, .dark *));`,
          language: 'css',
        },
        {
          label: 'Mark the wrapper as a query container',
          detail:
            'Add class="@container" to <article> so its child can query the slot width.',
          code: `<article class="@container">`,
          language: 'html',
        },
        {
          label: 'Switch md: to @md: and apply tokens + dark surface',
          detail:
            'Replace md:grid-cols-3 gap-2 bg-cloud with @md:grid-cols-3 gap-2 p-panel bg-ocean dark:bg-[#0f172a] text-white.',
          code: `<section class="grid grid-cols-1 @md:grid-cols-3 gap-2 p-panel bg-ocean dark:bg-[#0f172a] text-white">`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Container-aware themed weather widget',
        language: 'html',
        source: `<style type="text/tailwindcss">
  @theme {
    --color-ocean: #075985;
    --spacing-panel: 20px;
  }
  @custom-variant dark (&:where(.dark, .dark *));
</style>
<div id="host">
  <article class="@container">
    <section class="grid grid-cols-1 @md:grid-cols-3 gap-2 p-panel bg-ocean dark:bg-[#0f172a] text-white">
      <b>Mon 21°</b>
      <b>Tue 24°</b>
      <b>Wed 20°</b>
    </section>
  </article>
  <button onclick="this.parentNode.classList.toggle('dark')">Toggle host mode</button>
</div>`,
      },
      result:
        'The panel displays #075985 ocean background with 20px padding. At 447px container width (even on a wide screen), days stack vertically; at 448px all three line up on one row. Clicking “Toggle host mode” switches the panel cleanly to #0f172a while keeping its spacing and layout intact.',
    },
    mistakes: [
      {
        title: 'Using md: when a component lives inside varying slots',
        why: 'md: reads the browser window width, not the sidebar width—crushing multi-column widgets inside narrow sidebars on wide monitors.',
        language: 'html',
        wrong: `<article><section class="grid grid-cols-1 md:grid-cols-3">...</section></article>`,
        right: `<article class="@container"><section class="grid grid-cols-1 @md:grid-cols-3">...</section></article>`,
        fix: 'Wrap reusable components in @container and swap viewport prefixes for @md: container prefixes.',
      },
      {
        title: 'Forgetting @custom-variant dark when toggling a .dark class',
        why: 'By default Tailwind v4 only applies dark: under the operating system’s prefers-color-scheme media query, so toggling class="dark" on #host does nothing.',
        language: 'css',
        wrong: `@theme { --color-ocean: #075985; } /* dark: ignores .dark class */`,
        right: `@theme { --color-ocean: #075985; }
@custom-variant dark (&:where(.dark, .dark *));`,
        fix: 'Add @custom-variant dark (&:where(.dark, .dark *)); when dark mode is driven by a CSS class.',
      },
      {
        title: 'Putting @container and @md: on the exact same element',
        why: 'Container queries measure an ancestor container, never the element being queried itself.',
        language: 'html',
        wrong: `<section class="@container grid @md:grid-cols-3">...</section>`,
        right: `<article class="@container"><section class="grid @md:grid-cols-3">...</section></article>`,
        fix: 'Place @container on a wrapper parent and @md: on its descendants.',
      },
    ],
    recap: [
      'Tailwind v4’s CSS-first @theme block turns custom property namespaces like --color-ocean and --spacing-panel into utility classes.',
      'Because @theme entries stay live CSS variables, overriding them on a host ancestor updates widgets dynamically.',
      '@custom-variant dark (&:where(.dark, .dark *)); switches dark: from OS settings to a toggleable .dark class.',
      '@container sets container-type: inline-size so descendants respond with @md: (28rem / 448px) to their own slot instead of the viewport.',
      'Keep ownership clean: hosts pick slot width and theme class; widgets handle internal layout and tokens.',
    ],
    tasks: [
      {
        title: 'Author a token-themed promo card using @container',
        prompt:
          'Define --color-brand (#1d4ed8) and --spacing-card (24px) in @theme, then build a promo card that stacks icon + copy in narrow slots and switches to a 2-column row at @md.',
        steps: [
          'Declare --color-brand and --spacing-card inside @theme.',
          'Add @container to the outer wrapper and grid grid-cols-1 @md:grid-cols-2 p-card bg-brand text-white to the inner card.',
          'Resize the wrapper across 447px and 448px and verify the layout flips based on wrapper width, not viewport width.',
        ],
        expected:
          'Stacked inside a 320px sidebar on a 1200px screen; side-by-side once the wrapper hits 448px.',
        reference: {
          label: 'Container-aware promo card HTML',
          language: 'html',
          source: `<style type="text/tailwindcss">
  @theme {
    --color-brand: #1d4ed8;
    --spacing-card: 24px;
  }
</style>
<div class="@container">
  <section class="grid grid-cols-1 @md:grid-cols-2 gap-4 p-card bg-brand text-white rounded-xl">
    <strong>Annual billing</strong>
    <p>Save 20% when your team pays yearly.</p>
  </section>
</div>`,
          note: 'Try overriding style="--color-brand: #047857" on the outer div to see live token inheritance in action.',
        },
      },
    ],
    questions: [
      {
        question: 'Inside a 320px sidebar on a 1200px browser window, does @md:grid-cols-3 activate?',
        options: [
          'No, because @md queries the nearest @container (320px is below 28rem / 448px)',
          'Yes, because the 1200px viewport exceeds 768px',
          'Yes, whenever dark mode is enabled',
          'Only if grid-cols-1 is omitted',
        ],
        correct: 0,
        explanation:
          '@md targets the nearest @container ancestor using 28rem (448px) by default. Regular md: would read the 1200px viewport instead.',
      },
      {
        question: 'What utility class does Tailwind v4 automatically generate when you declare --spacing-panel: 20px inside @theme?',
        options: ['panel-spacing-20', 'p-panel (and related spacing utilities like gap-panel)', 'w-theme-panel', 'theme-p-20'],
        correct: 1,
        explanation:
          'Tailwind v4 maps @theme namespaces directly to utility families: --color-* feeds bg-/text-/border-, and --spacing-* feeds p-/m-/gap- utilities.',
      },
      {
        question: 'Why do teams add @custom-variant dark (&:where(.dark, .dark *)); in Tailwind v4?',
        options: [
          'To invert all colors globally without using dark: prefixes',
          'To activate dark: utilities from a .dark class on a host element instead of only the OS prefers-color-scheme setting',
          'To enable container queries on dark backgrounds',
          'To disable CSS custom properties in dark mode',
        ],
        correct: 1,
        explanation:
          'That custom variant lets JavaScript or server templates toggle dark mode explicitly by adding or removing the .dark class on <html> or any host container.',
      },
    ],
    nextPreview: 'On Day 12, we shift from styling to version control so every working milestone is safely snapshotted in Git.',
    xray: 'layout',
    xrayNote: 'Keep the viewport wide in the Layout X-Ray while dragging the container width through 448px to compare md against @md.',
  },
  {
    day: 12,
    title: 'Git Basics, Staging, Commits & .gitignore',
    kind: 'Foundation',
    topics: ['Git snapshots', 'Staging index', 'git diff', '.gitignore'],
    minutes: 25,
    overview:
      'Once your interface starts taking shape, saving copies named final-v2-really-final.html breaks down fast. Git records clean, reversible snapshots of your project—and gives you a staging area so scratch notes and secret .env files never leak into history. Today you will master the three Git areas and make your first intentional commit.',
    objectives: [
      'Distinguish the working tree, the staging index, and committed history (HEAD).',
      'Initialize a repository, ignore private files with .gitignore, stage intended files, and commit with a clear message.',
      'Use git diff versus git diff --staged to review exact changes before and after git add.',
      'Explain why .gitignore prevents future untracked commits but cannot erase secrets already committed.',
    ],
    prerequisites: 'Days 1–11 (comfort editing project files like index.html; no prior Git experience required).',
    sections: [
      {
        heading: 'Git’s three areas: working tree, index, and history',
        body: [
          'Git does not save changes straight from your editor into permanent history. It separates every repository into three distinct places: your working tree (the live files on disk), the staging index (a draft tray holding the exact snapshot you plan to commit next), and the repository history (immutable commits linked together, with HEAD normally pointing through a branch like main to the latest commit).',
          'That extra staging tray feels strange for five minutes, then becomes indispensable: it lets you edit three files while committing only the two that belong together.',
        ],
        code: {
          label: 'The three-stage Git snapshot flow',
          language: 'text',
          source: `Working tree (disk)  ── git add ──>  Staging index  ── git commit ──>  History (HEAD -> main)
  index.html (Draft)                 index.html (Hello)               commit c1 (Hello)
  .env (ignored)                     .gitignore                       .gitignore
  notes.txt (ignored)`,
          explanation:
            'Because git commit snapshots the staging index—NOT your latest disk edits—any newer edit saved after git add stays safely in the working tree until you stage it again.',
        },
      },
      {
        heading: 'Starting a repo and inspecting diffs',
        body: [
          'Run git init -b main (or git init in older setups) inside your project folder to create the hidden .git database. From there, git status is your compass: run it constantly to see untracked, modified, and staged files.',
          'Before committing, review what changed with two complementary commands. Plain git diff compares your working tree against the staging index (unstaged edits). git diff --staged compares the staging index against HEAD (exactly what your next commit will record).',
        ],
        table: {
          columns: ['Command', 'What it compares or does', 'When to run it'],
          rows: [
            ['git init -b main', 'Creates .git and names the default branch main', 'Once when starting a new project'],
            ['git status', 'Lists untracked, modified, and staged files', 'Before and after almost every Git step'],
            ['git diff', 'Working tree ↔ staging index', 'To check unstaged edits not yet added'],
            ['git diff --staged', 'Staging index ↔ HEAD commit', 'Right before git commit to audit the snapshot'],
            ['git log --oneline', 'Lists commit IDs and messages reachable from HEAD', 'To confirm your history reads cleanly'],
          ],
        },
      },
      {
        heading: 'Writing your first .gitignore file',
        body: [
          'Projects routinely live alongside files that must never enter Git history: local secrets inside .env, personal scratch files like notes.txt, editor caches, or installed dependency folders like node_modules/. A plain text file named .gitignore at the repository root tells Git which untracked paths to skip.',
          'Put one pattern per line inside .gitignore. You commit .gitignore itself so teammates share the exact same safety rules, while .env and notes.txt remain safely on your disk.',
        ],
        code: {
          label: 'Initializing, ignoring secrets, staging, and committing',
          language: 'bash',
          source: `git init -b main
printf ".env\\nnotes.txt\\n" > .gitignore
git status
git add .gitignore index.html
git diff --staged
git commit -m "Publish the first homepage"
git log --oneline`,
          explanation:
            'Staging files explicitly (or running git add . only after verifying .gitignore with git status) guarantees .env and notes.txt stay out of the commit. Notice in a real .gitignore, each pattern sits on its own line.',
          output: `a1b2c3d Publish the first homepage`,
        },
      },
      {
        heading: 'The critical limit of .gitignore',
        body: [
          'Beginners frequently commit an API key inside .env by accident, panic, add .env to .gitignore, and assume the secret is safe. It is NOT! .gitignore only prevents untracked files from being staged later—it cannot untrack a file Git already knows about, and it never deletes data from past commits.',
          'If a real secret ever reaches Git history (especially after pushing), rotate/revoke that secret immediately at the provider, remove it from tracking (git rm --cached .env for future commits), and clean history with a dedicated tool before sharing the repo.',
        ],
        points: [
          'Create .gitignore before your very first git add .',
          'Never store real passwords or API keys in committed files.',
          'After committing a clean snapshot, making a newer edit like “Draft” leaves it strictly in the working tree—visible via git diff, invisible to git log.',
        ],
      },
    ],
    workedExample: {
      title: 'Commit only the homepage and .gitignore',
      scenario:
        'A new folder holds index.html (<h1>Hello</h1>), a private .env file, and scratch notes in notes.txt. You want one clean root commit containing only index.html and .gitignore, followed by an unstaged “Draft” edit in index.html.',
      steps: [
        {
          label: 'Initialize Git on main and create .gitignore',
          detail:
            'Start the repository with main as the initial branch, then write .env and notes.txt on separate lines in .gitignore.',
          code: `git init -b main
printf ".env\\nnotes.txt\\n" > .gitignore
git status`,
          language: 'bash',
        },
        {
          label: 'Stage and audit before committing',
          detail:
            'Add .gitignore and index.html (verifying neither .env nor notes.txt appears), inspect git diff --staged, then record the root commit.',
          code: `git add .
git diff --staged
git commit -m "Publish the first homepage"`,
          language: 'bash',
        },
        {
          label: 'Edit index.html without staging it',
          detail:
            'Change index.html on disk to <h1>Draft</h1>. Running git diff displays the unstaged draft change while git log shows only the clean “Hello” snapshot.',
          code: `printf "<h1>Draft</h1>\\n" > index.html
git diff
git log --oneline`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete Day 12 Git sequence',
        language: 'bash',
        source: `git init -b main
printf ".env\\nnotes.txt\\n" > .gitignore
git add .
git diff --staged
git commit -m "Publish the first homepage"
printf "<h1>Draft</h1>\\n" > index.html
git diff
git log --oneline`,
      },
      result:
        'One root commit sits on main containing only .gitignore and the original <h1>Hello</h1> homepage. Both .env and notes.txt remain safely on disk ignored by Git, and the “Draft” edit lives solely in the working tree.',
    },
    mistakes: [
      {
        title: 'Expecting git commit to grab edits made after git add',
        why: 'git add copies a file’s contents into the staging index at that instant. Editing the file again afterward only changes the working tree—a plain git commit records the older staged copy.',
        language: 'bash',
        wrong: `git add index.html
printf "<h1>Draft</h1>\\n" > index.html
git commit -m "Save draft" # commits the OLD index.html!`,
        right: `printf "<h1>Draft</h1>\\n" > index.html
git add index.html
git diff --staged
git commit -m "Save draft"`,
        fix: 'Re-run git add after every edit you want included in the commit, and double-check with git diff --staged.',
      },
      {
        title: 'Adding .env to .gitignore after it was already committed',
        why: '.gitignore applies only to untracked files. Once committed, Git keeps tracking updates to .env and the old secret remains readable in git log.',
        language: 'bash',
        wrong: `git add .env
git commit -m "Add config"
printf ".env\\n" > .gitignore # too late!`,
        right: `printf ".env\\n" > .gitignore
git status # confirm .env is absent before adding
git add .gitignore index.html`,
        fix: 'Write .gitignore before the first commit; if a secret ever leaked, revoke the key immediately and remove tracking.',
      },
      {
        title: 'Writing space-separated patterns on one line in .gitignore',
        why: 'In real Git, putting ".env notes.txt" on one line tells Git to ignore a single file literally named ".env notes.txt" with a space in it—exposing both .env and notes.txt!',
        language: 'text',
        wrong: `.env notes.txt`,
        right: `.env
notes.txt`,
        fix: 'Always place one ignore pattern per line in a real .gitignore file.',
      },
    ],
    recap: [
      'Git separates every repo into working tree (disk), staging index (next snapshot), and committed history (HEAD -> branch).',
      'git diff inspects unstaged working edits; git diff --staged audits exactly what the next commit will record.',
      'A real .gitignore lists one pattern per line and keeps secrets like .env and scratch notes out of future commits.',
      '.gitignore cannot remove secrets already committed—revoke leaked credentials immediately.',
      'Run git status and git log --oneline frequently to keep your mental model aligned with Git’s.',
    ],
    tasks: [
      {
        title: 'Practice the three-area snapshot check locally',
        prompt:
          'In a fresh practice folder with app.js and local.log, initialize Git, ignore local.log, commit app.js, then make an unstaged edit and inspect both diffs.',
        steps: [
          'Run git init -b main and write local.log on its own line in .gitignore.',
          'Run git add .gitignore app.js, check git status, and commit with a clear message.',
          'Modify app.js on disk without running git add.',
          'Run git diff (shows your edit) and git diff --staged (empty!) to prove the difference.',
        ],
        expected:
          'git log --oneline lists one commit without local.log, git diff displays the unstaged edit, and git diff --staged prints nothing.',
        reference: {
          label: 'Local three-area practice commands',
          language: 'bash',
          source: `git init -b main
printf "local.log\\n" > .gitignore
git add .gitignore app.js
git commit -m "Initial app skeleton"
printf "// draft note\\n" >> app.js
git diff
git diff --staged`,
          note: 'Seeing git diff show lines while git diff --staged stays empty is the fastest way to lock in the working tree vs. index mental model.',
        },
      },
    ],
    questions: [
      {
        question: 'You run git add index.html, then edit index.html again on disk, then immediately run git commit -m "Update". Which version enters Git history?',
        options: [
          'The version from the moment you ran git add',
          'The newest version saved on disk',
          'Both versions merged into a single commit',
          'Neither—Git blocks the commit until you run git init again',
        ],
        correct: 0,
        explanation:
          'git add copies the file into the staging index. A plain git commit snapshots the staging index, leaving newer disk edits untouched in the working tree.',
      },
      {
        question: 'Which command shows the exact changes currently staged inside the index and ready to be committed?',
        options: ['git diff', 'git diff --staged', 'git log --oneline', 'git init'],
        correct: 1,
        explanation:
          'git diff compares the working tree to the staging index (unstaged edits), while git diff --staged compares the staging index to the HEAD commit.',
      },
      {
        question: 'What happens if you commit .env and only afterward add .env to .gitignore?',
        options: [
          'Git automatically erases .env from all previous commits',
          'Git ignores .env going forward and hides it from history',
          'Nothing removes it—.gitignore only skips untracked files, so .env stays tracked and in past history',
          'Git deletes .env from your local disk',
        ],
        correct: 2,
        explanation:
          'Ignore rules stop untracked files from being added accidentally. Already-committed files remain tracked and readable in history, so any leaked secret must be rotated.',
      },
    ],
    nextPreview: 'On Day 13, we create branches, resolve merge conflicts cleanly, stash drafts, and undo published mistakes safely with git revert.',
    xray: 'git',
    xrayNote: 'In the Git X-Ray, watch the Working Tree, Index, and HEAD boxes update after every git init, git add, and git commit step.',
  },
  {
    day: 13,
    title: 'Git Branches, Merging, Conflicts & Revert',
    kind: 'Concept',
    topics: ['Branches & merges', 'Merge conflicts', 'git revert', 'git stash'],
    minutes: 25,
    overview:
      'On a real team, two people edit the same project at the same time—say marketing renames a plan on main while billing adjusts its price on a pricing branch. Branches let work evolve safely in parallel, merges weave both histories back together, and git revert lets you undo a mistake on a shared branch without rewriting everyone else’s history.',
    objectives: [
      'Explain how a three-way merge produces a two-parent commit compared with git rebase.',
      'Read conflict markers, combine both business decisions cleanly, and finish the merge commit.',
      'Choose git revert over git reset --hard when undoing commits on shared branches.',
      'Use git stash and git stash pop to pause unfinished edits before switching branches.',
    ],
    prerequisites: 'Day 12 (working tree, staging index, git add, git commit, and git log).',
    sections: [
      {
        heading: 'Three-way merges vs. rebasing',
        body: [
          'A Git branch is simply a lightweight movable pointer to a commit. When main and pricing both move forward from a shared ancestor commit, running git merge pricing performs a three-way merge: Git compares the common ancestor, the tip of main, and the tip of pricing.',
          'When edits touch different files or lines, Git combines them automatically and creates a merge commit with two parents—preserving the true timeline of both branches. By contrast, git rebase replays your branch’s unique commits onto the tip of another branch with brand-new commit IDs. Rebase keeps private feature history linear, while merge preserves shared branch context cleanly.',
        ],
        table: {
          columns: ['Operation', 'What happens to history', 'Creates new commit IDs?', 'Best used when'],
          rows: [
            ['git merge pricing', 'Joins two tips with a 2-parent merge commit', 'No (keeps existing commits intact)', 'Integrating completed or shared branches'],
            ['git rebase main', 'Replays your commits on top of main', 'Yes (rewrites commit identities)', 'Tidying a private unshared branch before review'],
            ['git revert HEAD', 'Adds a new child commit with the inverse change', 'No (appends safely)', 'Undoing a mistaken commit already shared'],
            ['git reset --hard HEAD~1', 'Moves branch back and wipes index + tracked edits', 'Discards history pointers', 'Throwing away local unpushed experiments only'],
          ],
        },
      },
      {
        heading: 'Reading and resolving merge conflicts',
        body: [
          'When main renamed a plan (“Starter $10”) and pricing updated its price (“Basic $12”) on the exact same line of price.txt, Git refuses to guess. It pauses the merge, marks price.txt as unmerged, and inserts three marker lines so you can see both versions side by side.',
          'Resolving a conflict is straightforward: edit the file to represent the true combined outcome (“Starter $12”), delete all three conflict marker lines, stage the file with git add price.txt, and run git commit to record the two-parent merge commit. If you ever get stuck halfway, git merge --abort restores your branch cleanly to how it looked before merging.',
        ],
        code: {
          label: 'Conflict markers inside price.txt',
          language: 'text',
          source: `<<<<<<< HEAD
Starter $10
=======
Basic $12
>>>>>>> pricing`,
          explanation:
            'Everything between <<<<<<< HEAD and ======= is your current branch (main). Everything between ======= and >>>>>>> pricing is the incoming branch. Replace all five lines with simply: Starter $12',
        },
      },
      {
        heading: 'Undoing mistakes safely: revert vs. reset',
        body: [
          'Eventually everyone commits a mistake—like accidentally overwriting README.md with “Oops” right after merging. How you undo it depends on whether anyone else might have that commit.',
          'On shared branches like main, use git revert HEAD. Revert leaves the “Oops” commit in the audit trail and creates a brand-new child commit that cancels its changes—easy and safe for teammates to pull. By contrast, git reset --hard HEAD~1 rewinds the branch pointer backward and wipes both your staging index and tracked working files, which causes chaos if collaborators already pulled the erased commit. (For private unpushed tweaks, git reset --soft HEAD~1 moves the pointer back while keeping edits staged.)',
        ],
        code: {
          label: 'Reverting a mistaken commit safely',
          language: 'bash',
          source: `git revert HEAD --no-edit
git log --oneline --graph -n 4`,
          explanation:
            'The graph shows the merge commit (2 parents), the mistaken “Oops” commit (1 parent), and the new inverse revert commit restoring README.md cleanly above it.',
          output: `* e5f6g7h Revert "Temporarily change readme"
* d4e5f6g Temporarily change readme
*   c3d4e5f Combine plan name and price
|\\
| * b2c3d4e Update plan price on pricing
* | a1b2c3d Rename plan to Starter on main`,
        },
      },
      {
        heading: 'Shelving half-finished work with git stash',
        body: [
          'Suppose you are halfway through editing a header when a teammate asks you to switch branches right away and check a bug. Committing broken half-done code feels messy, yet switching branches can conflict with your dirty working tree.',
          'Run git stash to tuck uncommitted changes away on a temporary stack so your working tree is spotless. Switch branches, finish your urgent check, switch back, and run git stash pop to reapply your draft right where you left off.',
        ],
        points: [
          'git stash saves tracked modified/staged edits (add -u to include untracked files).',
          'git stash pop restores the newest stash and removes it from the stack.',
          'On a conflict during pop, Git leaves the stash entry saved so you never lose work.',
        ],
      },
    ],
    workedExample: {
      title: 'Reconcile two price changes and undo a README mistake',
      scenario:
        'Marketing renamed the plan on main while billing changed its price on pricing, causing a conflict in price.txt. You need to combine both decisions into “Starter $12”, preserve both parents in history, then simulate and safely undo a mistaken “Oops” commit to README.md.',
      steps: [
        {
          label: 'Start the merge and resolve price.txt',
          detail:
            'Run git merge pricing. Open price.txt, remove all conflict markers, and save the single combined line “Starter $12”.',
          code: `git merge pricing
printf 'Starter $12\\n' > price.txt`,
          language: 'bash',
        },
        {
          label: 'Stage the resolved file and finalize the merge commit',
          detail:
            'Run git add price.txt and git commit to join both branch tips in a two-parent merge commit.',
          code: `git add price.txt
git commit -m "Combine plan name and price"`,
          language: 'bash',
        },
        {
          label: 'Make and safely revert a mistaken README commit',
          detail:
            'Commit “Oops” to README.md, then run git revert HEAD so README.md returns to “Studio · plans” in a new inverse commit while leaving nothing staged.',
          code: `printf "Oops\\n" > README.md
git add README.md
git commit -m "Temporarily change readme"
git revert HEAD --no-edit`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete Day 13 merge and revert workflow',
        language: 'bash',
        source: `git merge pricing
printf 'Starter $12\\n' > price.txt
git add price.txt
git commit -m "Combine plan name and price"
printf "Oops\\n" > README.md
git add README.md
git commit -m "Temporarily change readme"
git revert HEAD --no-edit
git status`,
      },
      result:
        'History holds a two-parent merge commit containing “Starter $12” joining both main and pricing, followed by the “Oops” commit and a new revert commit restoring README.md. Working tree and staging index are completely clean.',
    },
    mistakes: [
      {
        title: 'Leaving conflict markers inside the committed file',
        why: 'Git only checks that you ran git add—it does not verify whether you deleted <<<<<<<, =======, and >>>>>>> lines, which break code and pricing pages immediately.',
        language: 'text',
        wrong: `<<<<<<< HEAD
Starter $12
>>>>>>> pricing`,
        right: `Starter $12`,
        fix: 'Remove every marker line and inspect git diff --staged before completing the merge commit.',
      },
      {
        title: 'Running git reset --hard on a shared branch',
        why: 'reset --hard rewrites branch history and discards uncommitted work, breaking teammates who already pulled those commits.',
        language: 'bash',
        wrong: `git reset --hard HEAD~1 # dangerous on shared main!`,
        right: `git revert HEAD --no-edit`,
        fix: 'Use git revert on shared history; save reset --hard strictly for local unpushed experiments.',
      },
      {
        title: 'Blindly choosing “Accept Current” on a conflict',
        why: 'Picking one side verbatim drops billing’s price increase or marketing’s plan rename instead of honoring both decisions.',
        language: 'text',
        wrong: `Starter $10`,
        right: `Starter $12`,
        fix: 'Read both sides carefully against the spec and combine them intentionally before staging.',
      },
    ],
    recap: [
      'A three-way merge compares two branch tips against their common ancestor and records a two-parent merge commit.',
      'Rebase replays private commits onto a new base with new commit IDs; never rewrite shared history without coordinating.',
      'On a conflict, combine both edits, remove all three marker lines (<<<<<<<, =======, >>>>>>>), stage, and commit.',
      'git revert creates a new inverse child commit—the safe undo for shared branches—while reset --hard rewinds and discards edits.',
      'Use git stash and git stash pop to shelve dirty edits temporarily while switching branches.',
    ],
    tasks: [
      {
        title: 'Practice a conflict resolution on a scratch repo',
        prompt:
          'Create two branches that edit the same line of note.txt, merge them, resolve the conflict cleanly, and revert a second typo commit.',
        steps: [
          'Commit “Release draft” to note.txt on main, then create branch tone with git switch -c tone and commit “Launch draft”.',
          'Switch back to main, commit “Release v1”, and run git merge tone to trigger a real conflict.',
          'Edit note.txt to “Launch v1” (no markers), run git add note.txt, and commit.',
          'Commit a typo to README.md and undo it cleanly using git revert HEAD --no-edit.',
        ],
        expected:
          'git log --oneline --graph shows a two-parent merge commit with “Launch v1” and a revert commit undoing the typo.',
        reference: {
          label: 'Scratch conflict practice commands',
          language: 'bash',
          source: `git init -b main
printf "Release draft\\n" > note.txt
git add note.txt && git commit -m "Initial note"
git switch -c tone
printf "Launch draft\\n" > note.txt
git add note.txt && git commit -m "Adjust word to Launch"
git switch main
printf "Release v1\\n" > note.txt
git add note.txt && git commit -m "Add version"
git merge tone
# Edit note.txt to "Launch v1"
printf "Launch v1\\n" > note.txt
git add note.txt && git commit -m "Combine Launch and v1"`,
          note: 'Watch how easy conflicts feel once you practice triggering and resolving one on purpose.',
        },
      },
    ],
    questions: [
      {
        question: 'Which command undoes a mistaken commit on a shared branch without moving the branch pointer backward?',
        options: ['git reset --hard HEAD~1', 'git revert HEAD', 'git stash pop', 'git init'],
        correct: 1,
        explanation:
          'git revert creates a new child commit carrying the inverse patch, preserving the audit trail so teammates can pull cleanly. reset --hard moves the pointer back and wipes index/tracked edits.',
      },
      {
        question: 'How many parent commits does a standard three-way merge commit have?',
        options: ['Zero', 'One', 'Two', 'Three'],
        correct: 2,
        explanation:
          'A merge commit joins two divergent lines of development, so it records both branch tips as its two parents.',
      },
      {
        question: 'What must you do before running git add price.txt and git commit after a merge stops on a conflict?',
        options: [
          'Run git reset --hard to clear the branch',
          'Keep the ======= line so Git remembers both authors',
          'Edit the file to combine the intended content and remove all three conflict marker lines',
          'Delete .git and re-initialize',
        ],
        correct: 2,
        explanation:
          'Leaving <<<<<<<, =======, or >>>>>>> lines in the file commits broken syntax. Clean up the markers, verify with git diff, then stage and commit.',
      },
    ],
    nextPreview: 'On Day 14, we move Git onto GitHub with forks, remotes, fetch vs. pull, feature branches, and pull request reviews.',
    xray: 'git',
    xrayNote: 'In the Git X-Ray, run git merge pricing and compare the graph produced by merge, revert, rebase, and reset --soft.',
  },
  {
    day: 14,
    title: 'GitHub Remotes, Forks & Pull Requests',
    kind: 'Concept',
    topics: ['Remotes & forks', 'fetch vs. pull', 'Feature branches', 'Pull requests'],
    minutes: 25,
    overview:
      'Local Git protects your own machine; GitHub connects an entire team. Real production repositories protect main so nobody pushes unreviewed code straight to customers. Today you will learn how remotes and forks relate, why fetch differs from pull, and how to ship a documentation update cleanly through a feature branch and pull request.',
    objectives: [
      'Explain what origin, a fork, and a remote-tracking reference (origin/main) represent.',
      'Contrast git fetch against git pull before synchronizing local branches.',
      'Create a feature branch, commit changes, and publish it with git push -u origin <branch>.',
      'Complete a protected-branch pull request cycle: open PR, pass review, merge, and pull updated main locally.',
    ],
    prerequisites: 'Day 13 (Git branches, merge commits, and history graphs).',
    sections: [
      {
        heading: 'Remotes, forks, and remote-tracking references',
        body: [
          'A remote is simply a named pointer to another copy of the repository—by convention called origin—hosted on GitHub or another server. A fork gives you your own writable copy of a repository under your GitHub account when you do not (or should not) push directly to the original.',
          'Inside your local repository, Git also keeps read-only bookmarks called remote-tracking references, such as origin/main. They record “where GitHub’s main branch pointed the last time I checked in”—letting you compare local main against origin/main offline at any moment.',
        ],
        code: {
          label: 'Inspecting configured remotes',
          language: 'bash',
          source: `git remote -v
git status`,
          explanation:
            'git remote -v displays the exact URLs used when fetching and pushing. Remember: origin/main is a local cached bookmark, not a live mirror until you fetch.',
          output: `origin  https://github.com/your-handle/studio-docs.git (fetch)
origin  https://github.com/your-handle/studio-docs.git (push)`,
        },
      },
      {
        heading: 'git fetch vs. git pull',
        body: [
          'When a teammate pushes a README update on GitHub, your local files do not magically change. Running git fetch downloads the new commits and slides the origin/main bookmark forward—without touching your checked-out branch or editing a single file on disk.',
          'Running git pull origin main performs two steps back to back: it fetches from origin and immediately merges (or integrates) those commits into your currently checked-out branch. Think of fetch as “check the mailbox” and pull as “check the mailbox and paste the letters into my binder.”',
        ],
        table: {
          columns: ['Command', 'Downloads commits?', 'Updates origin/main?', 'Changes local main & disk files?'],
          rows: [
            ['git fetch', 'Yes', 'Yes', 'No (always safe to inspect first)'],
            ['git pull origin main', 'Yes', 'Yes', 'Yes (integrates into checked-out branch)'],
          ],
        },
      },
      {
        heading: 'Feature branches and branch protection',
        body: [
          'On a team repository, branch protection blocks direct pushes to main—requiring every change to arrive through a reviewed pull request. Instead of working on main, sync main first, branch off with git switch -c docs, commit your new setup.md, and publish the branch with git push -u origin docs.',
          'The -u (--set-upstream) flag links your local docs branch to origin/docs so future pushes and pulls simply run git push or git pull with no extra arguments.',
        ],
        code: {
          label: 'Syncing main and publishing a docs feature branch',
          language: 'bash',
          source: `git fetch
git pull origin main
git switch -c docs
printf "Run npm ci\\n" > setup.md
git add setup.md
git commit -m "Document reproducible install"
git push -u origin docs`,
          explanation:
            'Because local main stays clean and untouched, you can easily pull future updates from origin/main or open a second independent branch without tangling unrelated changes.',
        },
      },
      {
        heading: 'Pull requests, reviews, and closing the loop',
        body: [
          'A pull request (PR) proposes merging one branch (docs) into another (main) and ties human code reviews, comments, and automated CI checks directly to your pushed commits. Keep each PR focused on one task with a clear title, steps to test, and screenshots or logs proving it works.',
          'If a teammate chooses “Request changes”, push a new commit to the same docs branch—the PR updates automatically, and approval must cover the newest commit. Once approved and merged on GitHub, finish the loop locally: switch back to main and run git pull origin main so your local machine matches the newly merged history.',
        ],
        points: [
          'Keep PRs small and single-purpose so reviewers can actually spot bugs.',
          'If a PR cannot merge, check whether main moved ahead, your branch is pushed, and approval covers the latest commit.',
          'Always pull main locally after merging a PR on GitHub before starting your next feature branch.',
        ],
      },
    ],
    workedExample: {
      title: 'Ship setup.md through a protected branch',
      scenario:
        'A teammate updated README.md to “Welcome contributors” on GitHub, and main requires pull request review before merging. You need to fork and sync the repo, add setup.md (“Run npm ci”) on a docs branch, push, get PR approval, merge, and pull main back locally.',
      steps: [
        {
          label: 'Fork and synchronize local main',
          detail:
            'Fork the repository with the GitHub CLI (or the GitHub web button), fetch remote updates, and pull origin main so your local copy includes the teammate’s README edit.',
          code: `gh repo fork --clone
git fetch
git pull origin main`,
          language: 'bash',
        },
        {
          label: 'Author and publish the docs branch',
          detail:
            'Branch off main with git switch -c docs, add setup.md containing “Run npm ci”, commit it, and push with -u to track origin/docs.',
          code: `git switch -c docs
printf "Run npm ci\\n" > setup.md
git add setup.md
git commit -m "Document reproducible install"
git push -u origin docs`,
          language: 'bash',
        },
        {
          label: 'Open, review, merge, and sync back',
          detail:
            'Create the PR, wait for teammate approval (simulated below with gh pr review), merge on GitHub, then switch to main and pull the new merge commit.',
          code: `gh pr create --title "Document local setup" --body "Adds setup.md with npm ci steps."
gh pr review --approve
gh pr merge --merge
git switch main
git pull origin main`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete Day 14 PR workflow',
        language: 'bash',
        source: `gh repo fork --clone
git fetch
git pull origin main
git switch -c docs
printf "Run npm ci\\n" > setup.md
git add setup.md
git commit -m "Document reproducible install"
git push -u origin docs
gh pr create --title "Document local setup" --body "Adds setup.md with npm ci steps."
gh pr review --approve
gh pr merge --merge
git switch main
git pull origin main`,
      },
      result:
        'A remote merge commit joins the approved docs branch into origin/main. Your local main, origin/main, and remote main all point to the same tip, preserving both the teammate’s README edit and your new setup.md file.',
    },
    mistakes: [
      {
        title: 'Working directly on main when main is protected',
        why: 'GitHub rejects direct pushes to a protected main branch, forcing you to retroactively move commits onto a new feature branch.',
        language: 'bash',
        wrong: `git switch main
git commit -m "Add docs"
git push origin main # rejected by branch protection!`,
        right: `git switch -c docs
git commit -m "Document reproducible install"
git push -u origin docs`,
        fix: 'Create a short-lived feature branch right after syncing main so every change opens cleanly as a PR.',
      },
      {
        title: 'Expecting git fetch to update your checked-out files',
        why: 'fetch downloads objects and advances origin/main, leaving local main and your working files unchanged until you pull or merge.',
        language: 'bash',
        wrong: `git fetch
cat README.md # still shows the OLD README!`,
        right: `git fetch
git pull origin main
cat README.md # now shows the updated README`,
        fix: 'Run git fetch to inspect safely, then git pull origin main when you are ready to integrate updates into your local branch.',
      },
      {
        title: 'Forgetting to pull main after merging a PR on GitHub',
        why: 'Merging on GitHub advances origin/main on the server only; starting your next branch from a stale local main causes unnecessary conflicts later.',
        language: 'bash',
        wrong: `gh pr merge
git switch main
git switch -c next-feature # branches off stale main!`,
        right: `gh pr merge
git switch main
git pull origin main
git switch -c next-feature`,
        fix: 'Make switching to main and pulling part of your muscle memory after every merged PR.',
      },
    ],
    recap: [
      'origin names the remote repository, forks give you a writable copy, and origin/main caches the remote’s last-known tip.',
      'git fetch updates objects and remote-tracking refs without altering disk files; git pull also merges into your checked-out branch.',
      'Branch off an up-to-date main with git switch -c <branch> and push with git push -u origin <branch>.',
      'Pull requests attach code review, CI checks, and approvals directly to your newest pushed commit.',
      'After merging on GitHub, switch back to main and run git pull origin main before starting new work.',
    ],
    tasks: [
      {
        title: 'Draft a clear pull request checklist',
        prompt:
          'Practice authoring a clean PR description for your docs branch so a busy teammate can review it in two minutes.',
        steps: [
          'Write a crisp imperative title describing the user-facing change (e.g., “Document reproducible local install”).',
          'Summarize why the change matters in one sentence.',
          'List exact verification steps (such as cloning fresh and running npm ci).',
          'Verify locally with git log origin/main..docs that no unrelated commits tagged along.',
        ],
        expected:
          'A focused, scannable PR body naming the problem, change, and proof of verification.',
        reference: {
          label: 'Example PR body template',
          language: 'text',
          source: `Title: Document reproducible local install

Summary:
Adds setup.md explaining how new contributors install dependencies cleanly with npm ci.

Verification:
- Checked git diff origin/main..docs contains only setup.md
- Confirmed npm ci matches package-lock.json cleanly`,
          note: 'Good PR descriptions speed up reviews dramatically and double as searchable release documentation months later.',
        },
      },
    ],
    questions: [
      {
        question: 'When a teammate pushes a new commit to GitHub, what does git fetch change locally?',
        options: [
          'Only the downloaded objects and the remote-tracking reference (such as origin/main)',
          'Your currently checked-out working tree files on disk',
          'Both local main and every uncommitted draft file',
          'The teammate’s GitHub pull request status',
        ],
        correct: 0,
        explanation:
          'git fetch safely downloads commits and updates origin/main without touching your checked-out branch. git pull takes the second step of integrating those commits locally.',
      },
      {
        question: 'Why does git push -u origin docs include the -u flag the first time you publish a branch?',
        options: [
          'It uploads uncommitted working tree files too',
          'It links local docs to its upstream origin/docs branch so future git push and git pull need no extra arguments',
          'It bypasses branch protection rules on main',
          'It deletes docs immediately after pushing',
        ],
        correct: 1,
        explanation:
          '-u (--set-upstream) configures branch tracking between your local branch and its remote counterpart on origin.',
      },
      {
        question: 'After your docs pull request is approved and merged on GitHub, what keeps your local main synchronized?',
        options: [
          'Nothing—GitHub pushes directly into your laptop automatically',
          'Switching back to main and running git pull origin main',
          'Running git init again in the project folder',
          'Running git revert HEAD on docs',
        ],
        correct: 1,
        explanation:
          'Merging on GitHub creates a new commit only on the remote server. Switching to main and pulling brings both local main and origin/main up to date.',
      },
    ],
    nextPreview: 'Tomorrow on Day 15, we integrate all of Phase 1 by rescuing a responsive pricing page, a native accessible <dialog>, and a conflicting release PR.',
    xray: 'git',
    xrayNote: 'In the Git X-Ray, run git fetch and compare origin/main against local main before and after pulling—then test pushing directly to protected main.',
  },
  {
    day: 15,
    title: 'Phase 1 Integration: Pricing Page, Native Dialog & PR Workflow',
    kind: 'Integration',
    topics: ['Responsive pricing', 'Native <dialog>', 'Accessibility & top layer', 'Release PR'],
    minutes: 30,
    overview:
      'Real releases never fail in just one layer at a time. Today’s pricing page overflows phones, its upgrade modal stretches off screen and cannot be closed, and your pricing branch conflicts with a plan rename on main. You will combine responsive Tailwind grids, a native accessible <dialog>, and Git conflict + PR review skills to ship the whole release cleanly.',
    objectives: [
      'Stack pricing plans vertically below md and render three equal columns from 768px upward.',
      'Open a native <dialog> with showModal(), wire close(), and link aria-labelledby to its heading.',
      'Bound modal width safely to any phone viewport using m-auto w-[90vw] max-w-md.',
      'Resolve the pricing/main conflict to “Starter $12”, push, and merge an approved release PR.',
    ],
    prerequisites: 'Days 1–14 (semantic HTML, ARIA labels, responsive Tailwind grids, and Git merge + PR workflows).',
    sections: [
      {
        heading: 'Making the pricing grid phone-safe first',
        body: [
          'The broken starter page declares class="grid grid-cols-3 gap-4" directly on <main>. On a 360px phone, three cards squeeze side by side into tiny ~110px slivers and push the Upgrade button right across the viewport edge.',
          'Remember Day 6’s mobile-first rule: start stacked with grid-cols-1, then promote to three equal columns at the 768px tablet breakpoint with md:grid-cols-3. Every card now fills the full container width cleanly at 360px, and all three sit side by side equally starting at 768px.',
        ],
        code: {
          label: 'Mobile-first responsive pricing grid',
          language: 'html',
          source: `<main class="grid grid-cols-1 md:grid-cols-3 gap-4">
  <article class="p-4 bg-slate-100">Free · $0</article>
  <article class="p-4 bg-blue-100">
    Starter · $12
    <button id="upgrade" class="block bg-blue-600 text-white rounded-lg p-2">Upgrade</button>
  </article>
  <article class="p-4 bg-slate-100">Team · $24</article>
</main>`,
          explanation:
            'At 360px, scrollWidth matches innerWidth and each card stacks vertically. At 768px, all three articles share identical tops and widths within 1px.',
        },
      },
      {
        heading: 'Native <dialog>: why showModal() beats show()',
        body: [
          'HTML provides a native <dialog> element so you do not have to hand-roll fragile focus traps or z-index hacks. However, how you open it matters enormously. Calling modal.show() opens a non-modal box inline—the page behind stays clickable, there is no backdrop, pressing Escape does nothing, and dialog.matches(":modal") is false.',
          'Calling modal.showModal() promotes the dialog into the browser’s top layer above every z-index, dims the page behind with ::backdrop, makes background content inert (unclickable and unreachable via Tab), moves keyboard focus inside automatically, and lets Escape dismiss it. Wire your Close button to modal.close() so users always have a clear exit.',
        ],
        table: {
          columns: ['Behavior', 'Custom <div> overlay', 'dialog.show()', 'dialog.showModal()'],
          rows: [
            ['Top layer above z-index', 'Manual z-index hacks', 'No', 'Yes (native top layer)'],
            ['Background inert / blocked', 'Manual JS required', 'No', 'Yes (automatic)'],
            ['Moves focus inside & Escape closes', 'Manual JS required', 'No', 'Yes (native)'],
            ['Matches :modal CSS pseudo-class', 'No', 'No', 'Yes'],
          ],
        },
      },
      {
        heading: 'Viewport-bounded geometry and accessible labeling',
        body: [
          'A native dialog gives you focus management for free—CSS still controls its size and position. The starter code traps the dialog at w-[700px] max-w-none, which hangs 340px off the right edge of a 360px phone!',
          'Replace that rigid width with m-auto w-[90vw] max-w-md rounded-xl p-6. On a 360px phone, 90vw equals 324px—snug, centered, and safely inside [0, 360]. On a wide desktop, max-w-md caps it at a comfortable 448px. Finally, add aria-labelledby="heading" pointing to <h2 id="heading">Confirm plan</h2> so screen readers announce the dialog’s purpose the instant focus enters.',
        ],
        code: {
          label: 'Accessible, viewport-bounded dialog wiring',
          language: 'html',
          source: `<dialog aria-labelledby="heading" class="m-auto w-[90vw] max-w-md rounded-xl p-6">
  <h2 id="heading">Confirm plan</h2>
  <button id="close">Close</button>
</dialog>
<script>
  const modal = document.querySelector('dialog')
  document.querySelector('#upgrade').onclick = () => modal.showModal()
  document.querySelector('#close').onclick = () => modal.close()
</script>`,
          explanation:
            'Because Tailwind v4 resets margins with Preflight, adding m-auto explicitly re-centers the top-layer dialog vertically and horizontally. Always verify both dialog.open === true after Upgrade and dialog.open === false after Close.',
        },
      },
      {
        heading: 'Coordinating UI fixes with the release branch conflict',
        body: [
          'Even flawless CSS cannot ship a release if your Git merge erases another team’s rename. While you repaired the pricing UI on branch pricing, main updated the plan name in price.txt. Merge main into your pricing branch before finalizing the PR so you resolve the conflict locally where you can inspect and test everything.',
          'Combine both decisions into “Starter $12”, commit the two-parent merge, push pricing to origin, open a PR describing both the UI and conflict-resolution verification, obtain approval, and merge into protected main.',
        ],
        points: [
          'A real release review checks layout, interaction, accessibility, and integration history.',
          'Check both 360px (phone stack + dialog bounds) and 768px (equal 3-column tablet row) before requesting review.',
          'Verify the PR includes the resolved merge commit containing “Starter $12” before merging.',
        ],
      },
    ],
    workedExample: {
      title: 'Rescue the pricing release end to end',
      scenario:
        'Three bugs block launch: pricing cards overflow 360px phones, clicking Upgrade opens a 700px non-modal dialog with no label or Close handler, and branch pricing conflicts with main over price.txt.',
      steps: [
        {
          label: 'Stack pricing cards below md',
          detail:
            'Change class="grid grid-cols-3 gap-4" on <main> to class="grid grid-cols-1 md:grid-cols-3 gap-4".',
          code: `<main class="grid grid-cols-1 md:grid-cols-3 gap-4">`,
          language: 'html',
        },
        {
          label: 'Label and bound the native dialog',
          detail:
            'Add aria-labelledby="heading" and replace w-[700px] max-w-none with m-auto w-[90vw] max-w-md rounded-xl p-6.',
          code: `<dialog aria-labelledby="heading" class="m-auto w-[90vw] max-w-md rounded-xl p-6">`,
          language: 'html',
        },
        {
          label: 'Wire showModal() and close()',
          detail:
            'Switch modal.show() to modal.showModal() and attach modal.close() to the #close button.',
          code: `const modal = document.querySelector('dialog')
document.querySelector('#upgrade').onclick = () => modal.showModal()
document.querySelector('#close').onclick = () => modal.close()`,
          language: 'js',
        },
        {
          label: 'Resolve the Git conflict and merge the approved PR',
          detail:
            'On branch pricing, merge main, resolve price.txt to “Starter $12” with markers removed, commit, push, open a PR, get approval, and merge.',
          code: `git merge main
printf 'Starter $12\\n' > price.txt
git add price.txt
git commit -m "Preserve plan and price"
git push origin pricing
gh pr create --title "Rescue pricing release" --body "Fixes mobile grid, modal bounds/close, and price.txt conflict."
gh pr review --approve
gh pr merge --merge`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Rescued pricing page HTML & script',
        language: 'html',
        source: `<main class="grid grid-cols-1 md:grid-cols-3 gap-4">
  <article class="p-4 bg-slate-100">Free · $0</article>
  <article class="p-4 bg-blue-100">
    Starter · $12
    <button id="upgrade" class="block bg-blue-600 text-white rounded-lg p-2">Upgrade</button>
  </article>
  <article class="p-4 bg-slate-100">Team · $24</article>
</main>
<dialog aria-labelledby="heading" class="m-auto w-[90vw] max-w-md rounded-xl p-6">
  <h2 id="heading">Confirm plan</h2>
  <button id="close">Close</button>
</dialog>
<script>
  const modal = document.querySelector('dialog')
  document.querySelector('#upgrade').onclick = () => modal.showModal()
  document.querySelector('#close').onclick = () => modal.close()
</script>`,
      },
      result:
        'At 360px, all three plans stack cleanly with zero sideways scroll, Upgrade opens a centered labeled modal fitting inside 324px, and Close dismisses it. At 768px, all three cards sit evenly on one row. In Git, a two-parent merge commit preserves “Starter $12” and reaches origin/main via an approved PR.',
    },
    mistakes: [
      {
        title: 'Opening a modal dialog with modal.show() instead of modal.showModal()',
        why: 'show() renders a non-modal box that skips the top layer, fails :modal checks, leaves background buttons clickable, and ignores Escape.',
        language: 'js',
        wrong: `document.querySelector('#upgrade').onclick = () => modal.show()`,
        right: `document.querySelector('#upgrade').onclick = () => modal.showModal()`,
        fix: 'Call showModal() whenever you need a blocking confirmation dialog with native focus trapping and Escape dismissal.',
      },
      {
        title: 'Giving a dialog a fixed width with max-w-none',
        why: 'Fixed widths like w-[700px] never shrink for phones, extending past the 360px viewport edge and hiding controls.',
        language: 'html',
        wrong: `<dialog class="w-[700px] max-w-none p-6">`,
        right: `<dialog aria-labelledby="heading" class="m-auto w-[90vw] max-w-md rounded-xl p-6">`,
        fix: 'Bound modals with a viewport-relative width (w-[90vw]) and a readable maximum (max-w-md).',
      },
      {
        title: 'Shipping UI fixes while overwriting another branch’s text during merge',
        why: 'A clean responsive grid does not excuse accidentally dropping marketing’s plan rename or billing’s price update during conflict resolution.',
        language: 'text',
        wrong: `Basic $12`,
        right: `Starter $12`,
        fix: 'Inspect git diff before merging the PR and confirm every conflicting file preserves both teams’ intended decisions.',
      },
    ],
    recap: [
      'Mobile-first Tailwind grids (grid-cols-1 md:grid-cols-3) stack cleanly on 360px phones and expand to three equal columns at 768px.',
      'Native <dialog> opened with showModal() enters the top layer, traps focus, makes the page inert, and matches :modal.',
      'Always wire Close to modal.close(), label the dialog via aria-labelledby, and bound width with m-auto w-[90vw] max-w-md.',
      'Merge main into your feature branch and verify combined conflict resolution before opening or merging a release PR.',
      'You now have the full Phase 1 foundation: semantic HTML, accessible forms, CSS layout & tokens, Tailwind v4, and collaborative Git.',
    ],
    tasks: [
      {
        title: 'Build a phone-safe account deletion dialog',
        prompt:
          'Author a button and native <dialog> that confirms deleting a workspace, styled to fit 360px phones and desktop screens alike.',
        steps: [
          'Add aria-labelledby="delete-title" pointing to <h2 id="delete-title">Delete workspace?</h2>.',
          'Style the dialog with m-auto w-[90vw] max-w-sm rounded-xl p-6.',
          'Wire the trigger to showModal() and a Cancel button to close().',
          'Open it at 360px and verify box.left >= 0, box.right <= 360, and Escape closes the dialog.',
        ],
        expected:
          'The modal centers inside 324px on a 360px phone, makes the background inert, announces “Delete workspace?”, and dismisses via Cancel or Escape.',
        reference: {
          label: 'Accessible delete dialog',
          language: 'html',
          source: `<button id="open-delete" class="rounded-lg bg-red-600 px-4 py-2 text-white">Delete</button>
<dialog aria-labelledby="delete-title" class="m-auto w-[90vw] max-w-sm rounded-xl p-6 space-y-4">
  <h2 id="delete-title" class="text-lg font-semibold">Delete workspace?</h2>
  <p class="text-sm text-slate-600">This removes all saved notes permanently.</p>
  <button id="cancel-delete" class="rounded-lg bg-slate-200 px-4 py-2">Cancel</button>
</dialog>
<script>
  const dlg = document.querySelector('dialog')
  document.querySelector('#open-delete').onclick = () => dlg.showModal()
  document.querySelector('#cancel-delete').onclick = () => dlg.close()
</script>`,
          note: 'Extra stretch: add a yearly billing toggle with keyboard support and write a PR note detailing rounding, focus return, and a 360px screenshot.',
        },
      },
    ],
    questions: [
      {
        question: 'What happens if you give a <dialog> class="w-[700px] max-w-none" on a 360px phone screen?',
        options: [
          'The dialog automatically shrinks to fit 360px because it is in the top layer',
          'The dialog can extend off-screen because a fixed width with max-w-none does not negotiate with the viewport',
          'The browser refuses to open the dialog',
          'showModal() overrides max-w-none with 90vw automatically',
        ],
        correct: 1,
        explanation:
          'Native top-layer behavior manages stacking and focus, not CSS sizing. Always bound dialogs using responsive units like w-[90vw] max-w-md and test on narrow viewports.',
      },
      {
        question: 'Which key difference separates dialog.showModal() from dialog.show()?',
        options: [
          'showModal() puts the dialog in the top layer, makes the background inert, manages focus, and matches :modal',
          'show() is faster because it disables CSS classes',
          'showModal() automatically submits forms inside the dialog',
          'show() requires aria-labelledby while showModal() ignores it',
        ],
        correct: 0,
        explanation:
          'show() creates a non-modal inline overlay without blocking the background or activating :modal. Use showModal() for true modal dialogs.',
      },
      {
        question: 'Before merging the pricing release PR into protected main, which combination verifies the full Phase 1 fix?',
        options: [
          'Desktop screenshot only—Git conflicts can be ignored after approval',
          'Stacked 360px cards, bounded labeled modal with working Close, equal 768px row, resolved “Starter $12” merge commit, and approved PR',
          'Forcing a direct push to main with git push --force',
          'Replacing <dialog> with a plain <div> and removing aria-labelledby',
        ],
        correct: 1,
        explanation:
          'A complete release review covers responsive layout, keyboard/screen-reader accessibility, interactive state transitions, and clean collaborative merge history.',
      },
    ],
    nextPreview: 'Phase 1 is complete! Next, Phase 2 dives into modern JavaScript, DOM events, state, and async data fetching.',
    xray: 'git',
    xrayNote: 'In the Git X-Ray, run git merge main on pricing, resolve price.txt to “Starter $12”, and complete the PR approval flow before checking the UI.',
  },
]

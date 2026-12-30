import type { Lesson } from '../../src/types'

export const days09to16: Lesson[] = [
  {
    day: 9,
    title: 'CSS Grid: Two-Dimensional Layouts & Auto-Placement',
    kind: 'Concept',
    topics: [
      'Grid vs Flexbox',
      'display: grid & fr math',
      'minmax(0, 1fr) safety',
      'Spanning & auto-placement',
      'Responsive auto-fit cards',
    ],
    minutes: 30,
    overview:
      "Yesterday you mastered Flexbox, which excels at lining items up along a single row or column. Real interfaces, however, constantly ask you to align rows and columns at the exact same time—think dashboards, photo galleries, calendars, and pricing tables. CSS Grid solves two-dimensional layout cleanly in a handful of lines, letting the browser calculate flexible tracks, subtract gaps accurately, and pack cards automatically without fragile percentage math.",
    objectives: [
      'Choose confidently between Flexbox (one-dimensional) and CSS Grid (two-dimensional) for any interface section.',
      'Define explicit tracks using `grid-template-columns`, `repeat()`, `fr` units, and `gap`, and calculate exact pixel widths by hand.',
      'Prevent horizontal track blowout caused by long text or code blocks using `minmax(0, 1fr)`.',
      'Build self-adapting responsive card grids with `repeat(auto-fit, minmax())` and targeted `grid-column: span 2` highlights.',
    ],
    prerequisites:
      'Days 6–8 (CSS box model, sizing units, positioning, and Flexbox).',
    sections: [
      {
        heading: 'Grid vs Flexbox: One Dimension vs Two',
        body: [
          "Think of Flexbox like a clothesline: you hang shirts side by side along a single line, and if the line runs out of room, items wrap onto a second clothesline that does not care how wide the shirts above it were. CSS Grid is more like a muffin tin or a spreadsheet: every cell sits inside strict vertical columns and horizontal rows at the same time, so row 2 lines up perfectly underneath row 1.",
          "Beginners often ask whether Grid replaces Flexbox. It does not—professional front-end developers use both together inside the same page. Reach for Grid to shape the outer page skeleton, dashboards, forms with aligned labels, and card catalogs where columns must stay crisp from top to bottom. Reach for Flexbox inside each card or toolbar to push a button to the right edge or align an icon beside its text.",
          "A good mental shortcut is content-first versus layout-first. When you want items to stay as wide as their text (like navigation links or tag pills), Flexbox lets content push the spacing naturally. When you want a disciplined matrix of equal or proportional columns regardless of how long each heading happens to be, Grid lets the layout dictate the size of every cell.",
        ],
        table: {
          columns: ['Question', 'Choose Flexbox', 'Choose CSS Grid'],
          rows: [
            ['Layout axes', 'One axis at a time (row OR column)', 'Two axes together (rows AND columns)'],
            ['Typical UI', 'Navbars, button rows, media headers, card footers', 'Page shells, dashboards, galleries, bento layouts'],
            ['Alignment across rows', 'Each wrapped row sizes independently', 'Columns stay vertically aligned across every row'],
            ['Sizing philosophy', 'Content-first (items negotiate space)', 'Layout-first (tracks define the slots)'],
          ],
        },
        code: {
          label: 'Outer Grid + Inner Flex Pattern',
          language: 'css',
          source: `.catalog {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}

.card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 1.25rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
}`,
          explanation:
            '`.catalog` owns the two-dimensional matrix of three equal columns, while each `.card` switches to a vertical Flex container so its heading sits at the top and its action button anchors cleanly to the bottom edge.',
        },
      },
      {
        heading: 'Tracks, repeat(), and How fr Subtracts gap First',
        body: [
          "The moment you write `display: grid` on a container, its direct children become grid items arranged inside invisible horizontal and vertical channels called **tracks**. You define column tracks with `grid-template-columns` and row tracks with `grid-template-rows`. Notice that `gap` (formerly `grid-gap`) adds gutters only *between* adjacent tracks—never along the outer left or right edges of the grid.",
          "The `fr` unit stands for **fraction of the remaining free space**. Crucially, the browser subtracts fixed sizes (like `px` or `rem`) and *all* `gap` gutters first, then slices whatever space is left among the `fr` tracks. That single rule eliminates the classic percentage bug where `width: 50%` plus `width: 50%` plus `gap: 20px` quietly overflows the container by `20px`.",
          "Typing `1fr 1fr 1fr 1fr` gets repetitive quickly, so CSS provides `repeat(count, track)`. Writing `repeat(4, 1fr)` creates four identical flexible columns in one readable call. You can even mix fixed and flexible tracks—for example `240px repeat(2, 1fr)` creates a crisp sidebar beside two evenly split content columns.",
        ],
        points: [
          'Grid **tracks** are the columns and rows; **grid lines** are the numbered dividers between them (a 3-column grid has 4 vertical lines numbered 1 through 4).',
          'Always compute `gap` *before* dividing remaining pixels by total `fr` shares.',
          'Omit `grid-template-rows` when content height varies—the browser automatically creates implicit rows tall enough for your content.',
        ],
        code: {
          label: 'Calculating Exact fr Track Widths',
          language: 'css',
          source: `.dashboard-row {
  width: 900px;
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 20px;
}`,
          explanation:
            'In a `900px` container with 2 columns, there is 1 interior gap of `20px`. The browser subtracts `20px` first (`900 - 20 = 880px`). Next it adds the fractions (`1 + 2 = 3` shares), giving `1fr = 880 / 3 = 293.33px` and `2fr = 586.67px`.',
          output: `Container width : 900.00px
Gap subtracted  : -20.00px (1 gap between 2 columns)
Remaining space : 880.00px across 3fr (1fr = 293.33px)
Column 1 (1fr)  : 293.33px
Column 2 (2fr)  : 586.67px
Check total     : 293.33 + 20.00 + 586.67 = 900.00px`,
        },
      },
      {
        heading: 'Preventing Track Blowout with minmax(0, 1fr) and Spanning',
        body: [
          "Here is the single most surprising quirk in CSS Grid: writing `1fr` does not actually mean \"shrink all the way down to zero if needed.\" Under the hood, `1fr` expands to `minmax(auto, 1fr)`, where the minimum size is based on the widest unbreakable piece of content inside that cell—such as a long URL, a wide `<pre>` code block, or a Flex row that refuses to wrap. Suddenly one stubborn child pushes its column past the container edge and ruins the whole page.",
          "The fix is wonderfully simple: write `minmax(0, 1fr)` instead of bare `1fr`. Setting the minimum bound to `0` grants the browser permission to keep the column strictly within its fraction share, allowing text to wrap or a code block to scroll horizontally inside its own box instead of blowing out the entire layout.",
          "Once your tracks are safe, you can make certain featured cards stand out across two columns with `grid-column: span 2` (or vertically with `grid-row: span 2`). Notice why `span 2` beats hard-coded coordinates like `grid-column: 1 / 3` for dynamic feeds: `span 2` lets the browser figure out *where* the card starts based on surrounding items, whereas hard-coded line numbers force you to rewrite CSS every time you add, reorder, or hide a card.",
        ],
        code: {
          label: 'Safe Tracks and Relative Spanning',
          language: 'css',
          source: `.article-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 1.5rem;
}

.snippet-box {
  overflow-x: auto; /* Scrolls inside the box, never pushes the column */
}

.bento-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.card-featured {
  grid-column: span 2; /* Spans 2 tracks from wherever auto-placement puts it */
}`,
          explanation:
            '`minmax(0, 1fr)` shields the main column from horizontal blowout even when `.snippet-box` holds an 80-character line of code. Meanwhile, `.card-featured` politely claims two adjacent columns without locking itself to a rigid row coordinate.',
        },
      },
      {
        heading: 'Auto-Placement and Responsive auto-fit Card Grids',
        body: [
          "CSS Grid places children automatically from left to right, wrapping to a new row whenever the next item does not fit—just like words flowing in a paragraph. You can even set `grid-auto-flow: dense` to let small cards backfill gaps left behind by wide `span 2` items, though use `dense` cautiously on interactive content because visual order can drift out of sync with keyboard `Tab` order and screen readers.",
          "Better yet, CSS Grid can build responsive card galleries **without a single media query** by combining `repeat()`, `auto-fit`, and `minmax()`. Look at `grid-template-columns: repeat(auto-fit, minmax(240px, 1fr))`. Read it aloud like English: \"Pack as many columns into this row as will fit, keeping every column at least `240px` wide, and divide any leftover horizontal space evenly so the row fills edge to edge.\"",
          "Beginners often confuse `auto-fit` with its cousin `auto-fill`. Both create as many `240px` tracks as fit across the container. When a row has *more* cards than fit, they look identical. They diverge when you only have 2 cards inside a wide `1000px` row: `auto-fill` keeps the 2 empty phantom tracks open (leaving blank space on the right), whereas `auto-fit` collapses empty tracks to `0px` so your 2 real cards stretch gracefully across the whole row.",
        ],
        table: {
          columns: ['Behavior', 'auto-fit', 'auto-fill'],
          rows: [
            ['Full rows (e.g., 6 cards at 240px)', 'Fills row cleanly with equal columns', 'Fills row cleanly with equal columns'],
            ['Sparse row (2 cards in 1000px)', 'Collapses empty tracks; cards expand to ~492px each', 'Keeps 4 tracks reserved; 2 cards stay ~240px with blank right space'],
            ['Best use case', 'Pricing rows, feature grids, product catalogs', 'Strict calendar slots or reserved skeleton columns'],
          ],
        },
        code: {
          label: 'Zero-Media-Query Responsive Gallery',
          language: 'css',
          source: `.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 16px;
}`,
          explanation:
            'Wrapping `240px` inside `min(100%, 240px)` is a smart bonus safeguard: even on an extra-tiny viewport narrower than `240px`, the card shrinks to `100%` rather than overflowing sideways.',
          output: `Viewport  360px -> 1 column  (360px wide)
Viewport  600px -> 2 columns (292px each; 600 - 16 gap = 584 / 2)
Viewport  900px -> 3 columns (289.33px each; 900 - 32 gaps = 868 / 3)
Viewport 1200px -> 4 columns (288px each; 1200 - 48 gaps = 1152 / 4)`,
        },
      },
    ],
    workedExample: {
      title: 'Building a Bento Analytics Dashboard Grid',
      scenario:
        'A team needs a clean analytics dashboard with four metric tiles, one wide traffic chart card, and an activity log containing long endpoint URLs. The grid must align tightly on a 1000px desktop, never blow out from long URLs, and stack neatly into one column on a 360px phone.',
      steps: [
        {
          label: 'Step 1 — Establish safe grid tracks',
          detail:
            'Start with `display: grid` and three `minmax(0, 1fr)` columns so long endpoint paths wrap or scroll cleanly inside the activity card instead of stretching the column.',
          code: `.bento {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}`,
          language: 'css',
        },
        {
          label: 'Step 2 — Promote the primary chart card with span 2',
          detail:
            'Instead of locking the chart to specific line numbers (`1 / 3`), apply `grid-column: span 2` so future reordering works automatically.',
          code: `.bento-wide {
  grid-column: span 2;
}`,
          language: 'css',
        },
        {
          label: 'Step 3 — Make the container collapse on small screens',
          detail:
            'For a strict bento dashboard where spanning 2 columns on a phone would cause overflow, switch the base mobile layout to 1 column and introduce the 3-column template once there is room.',
          code: `.bento {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

@media (min-width: 768px) {
  .bento {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .bento-wide {
    grid-column: span 2;
  }
}`,
          language: 'css',
        },
        {
          label: 'Step 4 — Guard long URLs inside the activity card',
          detail:
            'Apply `overflow-wrap: anywhere` on URL strings (or `overflow-x: auto` on code blocks) so they respect the `minmax(0, 1fr)` boundary cleanly.',
          code: `.endpoint-url {
  overflow-wrap: anywhere;
  font-family: ui-monospace, monospace;
}`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Complete Bento Dashboard (HTML + CSS)',
        language: 'html',
        source: `<section class="bento" aria-label="Analytics overview">
  <article class="tile"><h3>Active Users</h3><p>4,280</p></article>
  <article class="tile"><h3>Conversion</h3><p>3.8%</p></article>
  <article class="tile"><h3>Uptime</h3><p>99.98%</p></article>
  <article class="tile bento-wide">
    <h3>Daily Traffic</h3>
    <p>Chart area spans two balanced columns on tablet and desktop.</p>
  </article>
  <article class="tile">
    <h3>Latest Endpoint</h3>
    <p class="endpoint-url">/api/v2/reports/monthly-export-very-long-identifier</p>
  </article>
</section>

<style>
  .bento {
    max-width: 1000px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .tile {
    padding: 20px;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    background: #ffffff;
  }
  .endpoint-url {
    overflow-wrap: anywhere;
    font-family: ui-monospace, monospace;
    font-size: 0.875rem;
  }
  @media (min-width: 768px) {
    .bento {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    .bento-wide {
      grid-column: span 2;
    }
  }
</style>`,
      },
      result:
        'At 1000px, the three metric tiles sit cleanly on row 1 at 322.67px each (`1000 - 32 = 968 / 3`). Row 2 pairs the 661.33px chart (`322.67 * 2 + 16`) with the 322.67px activity card, and the long endpoint wraps neatly inside its borders. At 360px, every tile stacks in one clean column with zero horizontal scroll.',
    },
    mistakes: [
      {
        title: 'Using bare 1fr when children contain long text or code',
        why: 'Bare `1fr` resolves to `minmax(auto, 1fr)`, so an unbreakable URL or `<pre>` block forces the track wider than its allotted fraction and pushes siblings off-screen.',
        wrong: `.layout {
  display: grid;
  grid-template-columns: 240px 1fr;
}`,
        right: `.layout {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
}`,
        language: 'css',
        fix: 'Replace `1fr` with `minmax(0, 1fr)` whenever a column holds dynamic text, code snippets, or nested Flex rows.',
      },
      {
        title: 'Mixing percentage widths with gap',
        why: '`gap` is added between tracks, so `50% 50%` plus `gap: 24px` totals `100% + 24px` and creates an unexpected horizontal scrollbar.',
        wrong: `.two-col {
  display: grid;
  grid-template-columns: 50% 50%;
  gap: 24px;
}`,
        right: `.two-col {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px;
}`,
        language: 'css',
        fix: 'Use `fr` units instead of percentages for flexible grid columns so the browser automatically subtracts `gap` first.',
      },
      {
        title: 'Hard-coding line numbers on every card in a dynamic feed',
        why: 'Pinning every item with `grid-column: 2 / 4; grid-row: 1 / 2;` causes cards to overlap or leave ugly holes as soon as items are added, filtered, or removed.',
        wrong: `.featured {
  grid-column: 1 / 3;
  grid-row: 1 / 2;
}`,
        right: `.featured {
  grid-column: span 2;
}`,
        language: 'css',
        fix: 'Let CSS Grid auto-place cards naturally and use relative `span 2` only on elements that need extra width.',
      },
    ],
    recap: [
      'Use CSS Grid for two-dimensional row-and-column structure and Flexbox for one-dimensional alignment inside components.',
      'The browser subtracts fixed track sizes and every `gap` gutter first before dividing remaining space across `fr` shares.',
      'Write `minmax(0, 1fr)` instead of bare `1fr` so unbreakable content cannot blow out your grid tracks.',
      'Prefer auto-placement with `grid-column: span 2` over fragile hard-coded line coordinates.',
      'Use `repeat(auto-fit, minmax(240px, 1fr))` for fluid card grids that adapt smoothly without media queries.',
    ],
    tasks: [
      {
        title: 'Task 1: Build a Self-Adapting Course Catalog Grid',
        prompt:
          'Create an HTML and CSS catalog displaying five course cards using `auto-fit` and `minmax()`, with a crisp gap and internal Flex alignment so every card link sits at the same bottom edge.',
        steps: [
          'Wrap five `<article class="course">` elements inside a `<section class="catalog">`. Give one card an extra sentence of description so heights would normally disagree.',
          'Style `.catalog` with `display: grid`, `gap: 1.25rem`, and `grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr))`.',
          'Turn each `.course` into a vertical Flex column (`display: flex; flex-direction: column;`) and push its action link down with `margin-top: auto`.',
          'Resize your browser window from `1200px` down to `360px` and confirm the column count steps down cleanly without horizontal overflow.',
        ],
        expected:
          'Cards automatically arrange into 4, 3, 2, and 1 columns as the window narrows, every row shares aligned top/bottom borders, and every "Start lesson" link lines up along the exact same horizontal baseline.',
        reference: {
          label: 'Reference Solution (HTML + CSS)',
          language: 'html',
          source: `<section class="catalog">
  <article class="course">
    <h3>HTML Foundations</h3>
    <p>Structure documents semantically.</p>
    <a href="#html">Start lesson</a>
  </article>
  <article class="course">
    <h3>CSS Grid Mastery</h3>
    <p>Build two-dimensional dashboards, auto-fit card galleries, and resilient tracks that never overflow.</p>
    <a href="#grid">Start lesson</a>
  </article>
  <article class="course">
    <h3>Responsive Design</h3>
    <p>Adapt pages smoothly from phone to desktop.</p>
    <a href="#rwd">Start lesson</a>
  </article>
  <article class="course">
    <h3>Design Tokens</h3>
    <p>Theme entire apps with custom properties.</p>
    <a href="#tokens">Start lesson</a>
  </article>
  <article class="course">
    <h3>Git Workflows</h3>
    <p>Track history safely with branches and PRs.</p>
    <a href="#git">Start lesson</a>
  </article>
</section>

<style>
  .catalog {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
    gap: 1.25rem;
  }
  .course {
    display: flex;
    flex-direction: column;
    padding: 1.25rem;
    border: 1px solid #cbd5e1;
    border-radius: 0.75rem;
  }
  .course a {
    margin-top: auto;
    padding-top: 1rem;
    font-weight: 600;
  }
</style>`,
          note: 'Notice how combining outer Grid with inner Flex (`margin-top: auto` on the link) solves uneven description lengths cleanly.',
        },
      },
      {
        title: 'Task 2: Proof a Sidebar Layout Against Long Content',
        prompt:
          'Build a fixed-sidebar documentation page containing a 90-character `<pre>` code line inside the main pane, and compare bare `1fr` against `minmax(0, 1fr)`.',
        steps: [
          'Create a `<div class="docs">` holding an `<aside>` sidebar and a `<main>` panel containing a `<pre><code>` line with no spaces.',
          'First test `grid-template-columns: 220px 1fr;` and observe how the browser pushes the entire page wider than your viewport.',
          'Switch to `grid-template-columns: 220px minmax(0, 1fr);` and add `overflow-x: auto;` on the `<pre>` element.',
          'Confirm the horizontal scrollbar now appears strictly inside the code box while the outer page stays locked to the viewport width.',
        ],
        expected:
          'The sidebar remains exactly `220px` wide, the main pane fills the remaining space without overflowing, and only the `<pre>` block scrolls horizontally.',
        reference: {
          label: 'Reference Fix',
          language: 'css',
          source: `.docs {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 1.5rem;
}

.docs pre {
  overflow-x: auto;
  padding: 1rem;
  background: #0f172a;
  color: #f8fafc;
  border-radius: 0.5rem;
}`,
          note: 'Both pieces work together: `minmax(0, 1fr)` constrains the track, and `overflow-x: auto` gives the oversized code a clean escape hatch.',
        },
      },
    ],
    questions: [
      {
        question:
          'A `940px` container uses `display: grid; grid-template-columns: 1fr 2fr 1fr; gap: 20px;`. What are the exact computed widths of the three columns?',
        options: [
          '235px, 470px, 235px',
          '225px, 450px, 225px',
          '230px, 460px, 230px',
          '220px, 440px, 220px',
        ],
        correct: 1,
        explanation:
          'Three columns create two interior gaps totaling `2 × 20px = 40px`. Subtracting gaps first leaves `940 - 40 = 900px`. Dividing across `1 + 2 + 1 = 4` shares gives `1fr = 225px` and `2fr = 450px`, so the tracks are `225px, 450px, 225px`.',
      },
      {
        question:
          'Why does `grid-template-columns: 240px minmax(0, 1fr)` prevent horizontal blowout better than `grid-template-columns: 240px 1fr`?',
        options: [
          'It disables CSS `gap` when the screen shrinks below 768px.',
          'It automatically hides any child element wider than the column.',
          'Bare `1fr` defaults to `minmax(auto, 1fr)`, letting wide content push the column past its share; `0` allows the track to shrink safely.',
          'It converts the grid into a Flexbox container on mobile devices.',
        ],
        correct: 2,
        explanation:
          'Because `1fr` behaves like `minmax(auto, 1fr)`, long unbreakable URLs or `<pre>` blocks establish a large automatic minimum width that blows out the track. Setting the minimum to `0` lets the column stay within its allocated fraction.',
      },
      {
        question:
          'You have only 2 cards inside a wide `1000px` grid using `repeat(auto-fit, minmax(240px, 1fr))`. How does `auto-fit` behave compared with `auto-fill`?',
        options: [
          '`auto-fit` collapses the unused empty tracks so the 2 cards expand across the full `1000px` row.',
          '`auto-fit` centers the 2 cards inside blank columns while keeping them `240px` wide.',
          '`auto-fit` stacks the 2 cards vertically until 4 cards exist.',
          'There is no difference between `auto-fit` and `auto-fill` when rows are partially empty.',
        ],
        correct: 0,
        explanation:
          '`auto-fill` preserves empty phantom tracks so items stay close to their minimum width with unused blank space on the right, while `auto-fit` collapses empty tracks to `0px` so the 2 visible cards stretch evenly across the row.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Toggle the Layout X-Ray to see column tracks, row baselines, `gap` gutters, and `span 2` cells drawn over the live coordinate grid.',
    nextPreview:
      'Up next in Day 10: Responsive Design & Mobile-First Media Queries—learning how `<meta name="viewport">`, inclusive breakpoint math, and fluid images make pages look sharp from 360px phones to widescreen laptops.',
  },

  {
    day: 10,
    title: 'Responsive Design & Mobile-First Media Queries',
    kind: 'Concept',
    topics: [
      'Viewport meta tag',
      'Mobile-first CSS',
      'min-width vs max-width',
      'Content-based breakpoints',
      'Fluid images & DevTools',
    ],
    minutes: 30,
    overview:
      "A single web page you publish today might be read on a `360px` budget Android phone on a bus, a `768px` tablet propped on a kitchen counter, and a `1440px` laptop monitor at a desk. Responsive web design lets one HTML document gracefully reshape itself for every viewport without shipping separate mobile sites. Today you will learn how the viewport meta tag unlocks real phone widths, why mobile-first CSS dramatically reduces overrides, and how to eliminate horizontal scrolling for good.",
    objectives: [
      'Explain why `<meta name="viewport" content="width=device-width, initial-scale=1">` is mandatory on every responsive HTML page.',
      'Write cleaner, smaller stylesheets using a mobile-first strategy with progressive `min-width` media queries.',
      'Avoid inclusive boundary collisions at `767px` / `768px` when comparing `min-width` and `max-width` rules.',
      'Choose breakpoints from content pressure, make images fluid with `max-width: 100%`, and verify layouts in DevTools Device Toolbar.',
    ],
    prerequisites:
      'Day 9 (CSS Grid) and Days 6–8 (CSS units, box model, and Flexbox).',
    sections: [
      {
        heading: 'Why Viewport Sizes Vary & the Viewport Meta Tag',
        body: [
          "Early websites were built for fixed `960px` desktop monitors. When the first smartphones arrived with tiny `320px` screens, mobile browsers solved the mismatch with a clever hack: they pretended the screen was `980px` wide, rendered the desktop site into that virtual canvas, and shrank everything down until the text looked like ants. Unless you explicitly tell the browser otherwise, modern phones *still* fall back to that zoomed-out simulation.",
          "Adding `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">` inside `<head>` turns off the simulation. `width=device-width` tells the browser to match CSS layout pixels to the device's actual logical width (for example `390px` on many phones), and `initial-scale=1` sets the starting zoom level to 100%. Note that we are talking about **CSS pixels**, not raw hardware dots—a sharp Retina screen packs 2 or 3 physical pixels inside each CSS pixel so text stays crisp without shrinking.",
          "One critical accessibility rule: never add `maximum-scale=1` or `user-scalable=no`. People with low vision rely on pinch-to-zoom to read articles and form labels comfortably, and blocking zoom fails accessibility guidelines while fixing zero real layout problems.",
        ],
        points: [
          'Place `<meta name="viewport" ...>` near the top of `<head>` on every single HTML page you build.',
          'CSS pixels measure consistent visual size across standard and high-DPI displays.',
          'Never block user zooming with `user-scalable=no` or `maximum-scale=1`.',
        ],
        code: {
          label: 'Essential Document Head Setup',
          language: 'html',
          source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Responsive Guide</title>
  </head>
  <body>
    <main class="container">Hello, every screen size!</main>
  </body>
</html>`,
          explanation:
            'Without line 5, a media query targeting `768px` can behave unexpectedly on a phone because the browser pretends the phone is roughly `980px` wide.',
        },
      },
      {
        heading: 'Mobile-First CSS: Build Simple, Enhance Upward',
        body: [
          "Natural HTML is already wonderfully mobile-friendly! Paragraphs, headings, images, and cards stack cleanly in a single vertical column with zero extra CSS. **Mobile-first design** leans into that gift: your base rules (outside any media query) style the narrowest phone layout cleanly—comfortable font sizes, generous touch targets, full-width buttons, and stacked sections.",
          "Then, only when the screen grows wider, you layer `@media (min-width: ...)` queries to introduce extra columns, horizontal navigation bars, and sidebars. Think of building a house with a solid studio apartment base and gently unlocking extra rooms as the lot widens, instead of building a mansion first and knocking down walls with hammer overrides for phones.",
          "Desktop-first CSS (`max-width` overrides) forces you to write a desktop rule (`display: flex; width: 33%; padding: 48px;`) and then undo all three properties later (`display: block; width: 100%; padding: 16px;`). Mobile-first CSS also loads leaner on slow phone connections because base styles are concise and desktop-only rules stay safely dormant.",
        ],
        code: {
          label: 'Mobile-First vs Desktop-First Comparison',
          language: 'css',
          source: `/* Mobile-first: clean additive rules */
.feature-grid {
  display: grid;
  gap: 1rem;
  padding: 1rem;
}

@media (min-width: 768px) {
  .feature-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    padding: 2rem;
  }
}

@media (min-width: 1024px) {
  .feature-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}`,
          explanation:
            'Notice how phones immediately receive a clean 1-column grid with `1rem` padding. At `768px` we only *add* `grid-template-columns` and bump padding—nothing gets undone or overwritten unnecessarily.',
        },
      },
      {
        heading: 'min-width vs max-width & Inclusive Boundary Math',
        body: [
          "Both `min-width` and `max-width` are **inclusive** comparisons. That means `@media (min-width: 768px)` applies whenever viewport width is `>= 768px` (`768px`, `769px`, `1200px`, and so on). Likewise, `@media (max-width: 767px)` applies whenever viewport width is `<= 767px` (`360px`, `766px`, `767px`).",
          "Here is where bugs sneak in: beginners sometimes pair `@media (max-width: 768px)` with `@media (min-width: 768px)`. At a viewport width of *exactly* `768px` (which happens constantly on portrait tablets!), **both** queries match simultaneously, creating conflicting styles where whichever block sits lower in the file silently wins. Even worse, zoomed browsers or fractional display scaling can occasionally sit at `767.5px`, matching *neither* `max-width: 767px` nor `min-width: 768px`!",
          "Sticking purely to mobile-first `min-width` avoids the gap and overlap completely because base styles cover everything below `768px` automatically. If you ever need an upper bound in modern CSS, Media Queries Level 4 range syntax (`@media (width < 768px)`) removes the `.5px` blind spot cleanly.",
        ],
        table: {
          columns: ['Media Query', 'Matches Widths', 'At 767px', 'At 767.5px', 'At 768px'],
          rows: [
            ['Base CSS (no query)', 'All widths', 'Yes', 'Yes', 'Yes'],
            ['@media (max-width: 767px)', 'width <= 767px', 'Yes', 'No (gap!)', 'No'],
            ['@media (max-width: 768px)', 'width <= 768px', 'Yes', 'Yes', 'Yes (overlap!)'],
            ['@media (min-width: 768px)', 'width >= 768px', 'No', 'No', 'Yes'],
            ['@media (width < 768px)', 'width < 768px', 'Yes', 'Yes', 'No (clean!)'],
          ],
        },
        code: {
          label: 'Zero-Gap Boundary Pattern',
          language: 'css',
          source: `/* Base styles cover 0px up to 767.99px automatically */
.nav-links {
  display: none;
}

@media (min-width: 768px) {
  .nav-links {
    display: flex;
    gap: 1.5rem;
  }
  .menu-toggle {
    display: none;
  }
}`,
          explanation:
            'Because the mobile menu sits outside every media query, there is never a dead zone at `767.5px` and never a double-match collision at `768px`.',
          output: `Width 767px   -> .menu-toggle visible, .nav-links hidden
Width 767.5px -> .menu-toggle visible, .nav-links hidden
Width 768px   -> .menu-toggle hidden,  .nav-links flex row`,
        },
      },
      {
        heading: 'Content Breakpoints, Fluid Images & DevTools Testing',
        body: [
          "Should you create breakpoints specifically for \"iPhone 15\" (`393px`) and \"iPad Mini\" (`768px`)? No! Phone sizes change every single autumn, and desktop users resize windows freely. Instead, pick breakpoints **by content**: start with your narrow mobile view, slowly drag the viewport wider, and add a breakpoint right at the moment sentences stretch past ~75 characters, cards look awkwardly bloated, or two elements suddenly have comfortable room to sit side by side.",
          "Images are the number one culprit behind broken phone layouts because a `1600px` JPEG insists on displaying at `1600px` unless constrained. Putting `img { max-width: 100%; height: auto; display: block; }` inside your base stylesheet tells every image: \"Never grow wider than your parent container, keep your original aspect ratio so you never look squished, and drop the tiny inline baseline gap beneath the bottom edge.\" Adding `width` and `height` HTML attributes lets the browser reserve space early so the page does not jump while images load.",
          "Finally, test every page systematically in your browser's **DevTools Device Toolbar** (`Ctrl+Shift+M` on Windows/Linux or `Cmd+Shift+M` on macOS). Check three core widths at minimum: **`360px`** (compact phone), **`768px`** (tablet portrait), and **`1280px`** (standard laptop). Watch for the dreaded sideways wiggle—if a horizontal scrollbar appears, look for a fixed `width: 500px`, an oversized `<img>`, or a `100vw` element colliding with a vertical scrollbar.",
        ],
        code: {
          label: 'Fluid Media Reset & Safe Container',
          language: 'css',
          source: `*, *::before, *::after {
  box-sizing: border-box;
}

img, picture, svg, video {
  max-width: 100%;
  height: auto;
  display: block;
}

.page-shell {
  width: min(100% - 2rem, 72rem);
  margin-inline: auto;
}`,
          explanation:
            '`width: min(100% - 2rem, 72rem)` gives phones an automatic `1rem` gutter on both left and right edges while capping desktop lines cleanly at `72rem` (`1152px`).',
        },
        points: [
          'Always test slowly *between* breakpoints (`360px`, `520px`, `767px`, `768px`, `1024px`, `1280px`), not just at textbook presets.',
          'Prefer `width: 100%` over `width: 100vw` because `100vw` includes the vertical scrollbar width on Windows/Linux and triggers horizontal overflow.',
          'Give hero photos an `aspect-ratio` (like `16 / 9`) paired with `object-fit: cover` when cropping banners consistently.',
        ],
      },
    ],
    workedExample: {
      title: 'Refitting a Rigid Hero Section for Phones, Tablets & Laptops',
      scenario:
        'A starter hero section breaks badly on phones: it uses a fixed `width: 960px` container, an unconstrained `800px` product screenshot, and desktop-first `max-width: 768px` overrides that collide right at `768px`. Let us convert it into a crisp mobile-first section.',
      steps: [
        {
          label: 'Step 1 — Verify the viewport meta tag and fluid media base',
          detail:
            'Confirm `<meta name="viewport" content="width=device-width, initial-scale=1">` is present in `<head>` and constrain images with `max-width: 100%; height: auto; display: block;`.',
          code: `<meta name="viewport" content="width=device-width, initial-scale=1" />`,
          language: 'html',
        },
        {
          label: 'Step 2 — Replace the fixed 960px width with a fluid container',
          detail:
            'Swap `width: 960px` for `width: min(100% - 2rem, 68rem)` and stack the headline and image vertically by default.',
          code: `.hero {
  width: min(100% - 2rem, 68rem);
  margin-inline: auto;
  display: grid;
  gap: 1.5rem;
  padding-block: 2rem;
}`,
          language: 'css',
        },
        {
          label: 'Step 3 — Introduce the two-column layout cleanly at content pressure',
          detail:
            'Dragging the DevTools slider shows the text and screenshot sit comfortably side by side starting around `768px` (`48rem`), so add a single `min-width: 768px` query.',
          code: `@media (min-width: 768px) {
  .hero {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: center;
    gap: 3rem;
    padding-block: 4rem;
  }
}`,
          language: 'css',
        },
        {
          label: 'Step 4 — Scale typography gently with clamp()',
          detail:
            'Rather than jumping awkwardly from `28px` to `48px`, `clamp(1.75rem, 4vw, 3rem)` lets the heading grow smoothly across every intermediate width.',
          code: `.hero h1 {
  font-size: clamp(1.75rem, 4vw, 3rem);
  line-height: 1.15;
}`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Mobile-First Hero Component (HTML + CSS)',
        language: 'html',
        source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>PulseBoard Hero</title>
    <style>
      *, *::before, *::after { box-sizing: border-box; }
      body { margin: 0; font-family: system-ui, sans-serif; color: #0f172a; }
      img { max-width: 100%; height: auto; display: block; border-radius: 12px; }

      .hero {
        width: min(100% - 2rem, 68rem);
        margin-inline: auto;
        display: grid;
        gap: 1.5rem;
        padding-block: 2rem;
      }
      .hero h1 {
        margin: 0 0 0.75rem;
        font-size: clamp(1.75rem, 4vw, 3rem);
        line-height: 1.15;
      }
      .cta {
        display: inline-block;
        padding: 0.75rem 1.25rem;
        border-radius: 8px;
        background: #0284c7;
        color: #ffffff;
        text-decoration: none;
        font-weight: 600;
      }
      @media (min-width: 768px) {
        .hero {
          grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
          align-items: center;
          gap: 3rem;
          padding-block: 4rem;
        }
      }
    </style>
  </head>
  <body>
    <section class="hero">
      <div>
        <h1>Monitor uptime without waking up the whole team</h1>
        <p>Clear incident alerts built for calm engineering teams.</p>
        <a class="cta" href="#pricing">See pricing</a>
      </div>
      <img src="dashboard.png" width="800" height="500" alt="PulseBoard uptime overview" />
    </section>
  </body>
</html>`,
      },
      result:
        'At `360px`, the headline wraps comfortably in three lines with `16px` gutters and the screenshot scales cleanly to `328px × 205px`. At `768px`, the exact boundary flips cleanly into a balanced two-column split with zero overlap. At `1280px`, the hero centers cleanly at `1088px` max width.',
    },
    mistakes: [
      {
        title: 'Forgetting the viewport meta tag',
        why: 'Without `<meta name="viewport" content="width=device-width, initial-scale=1">`, mobile browsers emulate a ~980px desktop screen and zoom everything out tiny, making your media queries misfire.',
        wrong: `<head>
  <title>My Site</title>
</head>`,
        right: `<head>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>My Site</title>
</head>`,
        language: 'html',
        fix: 'Add `<meta name="viewport" content="width=device-width, initial-scale=1">` to every HTML document.',
      },
      {
        title: 'Overlapping max-width and min-width on the exact same pixel',
        why: 'Both `max-width: 768px` and `min-width: 768px` are inclusive, so at `768px` both blocks apply and fight over your styles.',
        wrong: `@media (max-width: 768px) { .grid { display: block; } }
@media (min-width: 768px) { .grid { display: grid; } }`,
        right: `.grid { display: block; }

@media (min-width: 768px) {
  .grid { display: grid; }
}`,
        language: 'css',
        fix: 'Write base mobile styles outside media queries and layer `min-width` queries upward only.',
      },
      {
        title: 'Locking images to rigid pixel dimensions',
        why: 'Setting `width: 500px; height: 300px;` forces horizontal overflow on `360px` phones and distorts photos whose natural aspect ratio differs.',
        wrong: `.hero img {
  width: 500px;
  height: 300px;
}`,
        right: `.hero img {
  max-width: 100%;
  height: auto;
  display: block;
}`,
        language: 'css',
        fix: 'Use `max-width: 100%; height: auto;` (or `aspect-ratio` + `object-fit: cover` when intentionally cropping).',
      },
    ],
    recap: [
      'Always include `<meta name="viewport" content="width=device-width, initial-scale=1">` and never disable user pinch-to-zoom.',
      'Style the simple single-column phone layout first, then layer `@media (min-width: ...)` enhancements as space grows.',
      'Remember `min-width` and `max-width` are inclusive—avoid writing both on the exact same pixel (`768px`).',
      'Pick breakpoints where your content starts looking cramped or overly wide, not for specific phone brand names.',
      'Prevent horizontal scroll using `max-width: 100%; height: auto;` on media, `width: min(...)` containers, and DevTools tests at `360px`, `768px`, and `1280px`.',
    ],
    tasks: [
      {
        title: 'Task 1: Convert a Desktop-First Card Row to Mobile-First',
        prompt:
          'Start with a broken 3-column desktop-first layout that overflows on phones, and refactor it into a clean mobile-first stylesheet with zero `max-width` queries.',
        steps: [
          'Build three `<article class="plan">` cards inside `.plans`, each holding a heading, image placeholder, and paragraph.',
          'Write base `.plans` styles for `360px` phones: single column, `1rem` gap, `width: min(100% - 2rem, 64rem)`, centered.',
          'Add `@media (min-width: 768px)` for 2 columns and `@media (min-width: 1024px)` for 3 columns.',
          'Verify in DevTools Device Toolbar at `360px`, `767px`, `768px`, and `1280px` that there is never a horizontal scrollbar.',
        ],
        expected:
          'Phones display 1 crisp stacked column, `768px` switches immediately to 2 columns, `1024px+` shows 3 columns, and `document.documentElement.scrollWidth <= window.innerWidth` at every width.',
        reference: {
          label: 'Reference Mobile-First CSS',
          language: 'css',
          source: `img {
  max-width: 100%;
  height: auto;
  display: block;
}

.plans {
  width: min(100% - 2rem, 64rem);
  margin-inline: auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1rem;
}

@media (min-width: 768px) {
  .plans {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .plans {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 1.5rem;
  }
}`,
          note: 'Zero `max-width` queries needed, zero overlapping boundary bugs, and every track is protected with `minmax(0, 1fr)`.',
        },
      },
      {
        title: 'Task 2: Horizontal Scroll Bug Hunt',
        prompt:
          'Diagnose and fix three classic overflow culprits inside a sample page at `360px` width using Chrome or Firefox DevTools.',
        steps: [
          'Open DevTools (`F12`), enable Device Toolbar (`Ctrl+Shift+M` / `Cmd+Shift+M`), and set width to `360px`.',
          'Temporarily paste `outline: 1px solid red;` on `*` inside the Styles panel to spot which element pokes past the right edge.',
          'Replace any `width: 100vw` wrapper with `width: 100%`, any fixed `width: 480px` card with `max-width: 100%`, and any raw `<img>` with `max-width: 100%; height: auto;`.',
          'Remove the temporary red outline and confirm sideways dragging no longer moves the page.',
        ],
        expected:
          'The red debug outline cleanly stops at the right edge of the `360px` viewport with zero horizontal scrollbars.',
        reference: {
          label: 'Quick Overflow Debug CSS (Temporary Only)',
          language: 'css',
          source: `/* Paste temporarily in DevTools to spot overflow culprits */
* {
  outline: 1px solid rgba(220, 38, 38, 0.5);
}`,
          note: 'Remember to use `outline` instead of `border` while debugging—`outline` never adds extra layout width!',
        },
      },
    ],
    questions: [
      {
        question:
          'A stylesheet contains both `@media (max-width: 768px)` and `@media (min-width: 768px)`. What happens on a tablet whose viewport is exactly `768px` wide?',
        options: [
          'Neither query matches because `768px` sits strictly between them.',
          'Only `min-width: 768px` matches because it always has higher specificity.',
          'Both queries match simultaneously because both comparisons are inclusive, so conflicting rules resolve by source order.',
          'The browser throws a CSS syntax error and ignores both blocks.',
        ],
        correct: 2,
        explanation:
          'Both `max-width` (`<=`) and `min-width` (`>=`) include their boundary number. At `768px`, both queries match at the same time—one reason mobile-first `min-width` rules are cleaner and safer.',
      },
      {
        question:
          'Why do responsive pages look tiny and zoomed out on smartphones if you forget `<meta name="viewport" content="width=device-width, initial-scale=1">`?',
        options: [
          'Smartphones ignore all CSS files without the viewport meta tag.',
          'Mobile browsers emulate a wide desktop canvas (around `980px`) and shrink it down to fit the phone screen.',
          'Images automatically double in physical pixel size.',
          'Flexbox and Grid only run when `initial-scale=1` is declared.',
        ],
        correct: 1,
        explanation:
          'To keep legacy fixed-width websites usable, mobile browsers default to a virtual desktop viewport around `980px` wide unless `<meta name="viewport" content="width=device-width, initial-scale=1">` instructs them to match the actual CSS device width.',
      },
      {
        question:
          'Which CSS declaration keeps an image responsive inside any card without stretching or squishing its proportions?',
        options: [
          '`width: 100%; height: 300px;`',
          '`width: 400px; max-height: 100%;`',
          '`max-width: 100%; height: auto; display: block;`',
          '`min-width: 100vw; height: auto;`',
        ],
        correct: 2,
        explanation:
          '`max-width: 100%` caps the image to its container width without forcing small icons to pixelate, `height: auto` preserves its natural aspect ratio, and `display: block` removes the extra baseline space beneath inline images.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Use the Layout X-Ray while sliding between `360px`, `768px`, and `1280px` to spot exactly when media queries trigger and catch overflowing boxes immediately.',
    nextPreview:
      'Up next in Day 11: CSS Custom Properties, Theming & Transitions—learning how design tokens, `:root` inheritance, light/dark themes, and reduced-motion-safe animations keep styling maintainable.',
  },

  {
    day: 11,
    title: 'CSS Custom Properties, Theming & Transitions',
    kind: 'Concept',
    topics: [
      'Design tokens & var()',
      ':root & subtree scope',
      'currentColor & fallbacks',
      'Light/dark theming',
      'Transitions & reduced motion',
    ],
    minutes: 30,
    overview:
      "Imagine scattering the hex code `#0284c7` across 60 separate CSS rules, and then your designer asks to nudge the brand color to deep teal—or add a dark mode. Without variables, every tiny visual change turns into a risky search-and-replace chore. CSS custom properties let you store named **design tokens** right inside the browser's live cascade, re-theme entire subtrees in three lines of CSS, and pair them with smooth, accessible transitions that respect every visitor's motion preferences.",
    objectives: [
      'Store reusable design decisions as semantic CSS custom properties inside `:root`.',
      'Override tokens inside subtrees like `.urgent` or `[data-theme="dark"]`, and supply safe defaults with `var(--token, fallback)` and `currentColor`.',
      'Build a clean light/dark theme layer honoring both `@media (prefers-color-scheme: dark)` and explicit theme toggles.',
      'Craft subtle `transition` and `@keyframes` micro-animations while honoring `@media (prefers-reduced-motion: reduce)`.',
    ],
    prerequisites:
      'Day 5 (CSS cascade, specificity, and inheritance) and Day 10 (media queries).',
    sections: [
      {
        heading: 'Design Tokens as CSS Custom Properties',
        body: [
          "A **design token** is simply a named decision—like \"our main card surface color,\" \"our primary accent,\" or \"our default corner radius.\" In native CSS, you define a token using a **custom property** whose name begins with two dashes (`--color-accent`), and read it back anywhere with the `var()` function (`var(--color-accent)`). Unlike variables in older build tools, custom properties stay alive inside the browser at runtime.",
          "Notice the huge difference between literal names and semantic names. If you name a token `--blue: #0284c7;` and your company later rebrands to forest green, you are stuck with a lie (`--blue: #047857;`). Naming tokens by **purpose**—such as `--color-bg`, `--color-surface`, `--color-ink`, and `--color-accent`—keeps every component readable through any redesign or dark-mode swap.",
          "Two quick syntax rules save beginners hours of confusion: custom property names are **case-sensitive** (`--color-BG` and `--color-bg` are completely different variables), and custom properties do not work directly inside `@media (...)` conditions—they belong inside style declarations like `color`, `background`, `padding`, and `box-shadow`.",
        ],
        table: {
          columns: ['Token Name (Semantic)', 'Light Mode Value', 'Role in the UI'],
          rows: [
            ['--color-bg', '#f8fafc', 'Outer page canvas behind cards'],
            ['--color-surface', '#ffffff', 'Card, modal, and panel backgrounds'],
            ['--color-ink', '#0f172a', 'Primary readable body and heading text'],
            ['--color-muted', '#475569', 'Secondary captions, hints, and timestamps'],
            ['--color-accent', '#0284c7', 'Buttons, active links, and focus indicators'],
          ],
        },
        code: {
          label: 'Defining Core Tokens on :root',
          language: 'css',
          source: `:root {
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-ink: #0f172a;
  --color-muted: #475569;
  --color-accent: #0284c7;
  --radius-card: 0.75rem;
}

body {
  background-color: var(--color-bg);
  color: var(--color-ink);
}

.card {
  background-color: var(--color-surface);
  border-radius: var(--radius-card);
}`,
          explanation:
            'Every rule reads from the same single source of truth on `:root`. Changing `--color-accent` in one place updates buttons, links, and active badges instantly.',
        },
      },
      {
        heading: ':root Scope, Inheritance Overrides, Fallbacks & currentColor',
        body: [
          "`:root` selects the highest element in the document tree (`<html>` in HTML documents, with slightly higher specificity than the bare `html` tag). Because CSS custom properties **inherit downward** just like `color` and `font-family`, any token defined on `:root` automatically becomes visible inside every card, button, header, and footer on the page.",
          "Here is where custom properties become genuinely magical: any ancestor element can **override** a token strictly for its own subtree. Put `--color-accent: #dc2626;` on `.urgent`, and suddenly the heading, left border, and action button inside that urgent banner all turn crisp red—without writing a single `.urgent .btn` or `.urgent h3` override selector! Normal cards outside `.urgent` remain untouched.",
          "Two everyday helpers pair wonderfully with tokens. First, `var(--badge-bg, #e2e8f0)` accepts an optional **fallback value** used whenever `--badge-bg` is undefined in the current scope. Second, the built-in keyword `currentColor` mirrors the element's computed `color` property—ideal for inline SVG icons (`stroke=\"currentColor\"`) and matching subtle borders so they re-color automatically during hovers and theme switches.",
        ],
        code: {
          label: 'Subtree Overrides, Fallbacks & currentColor',
          language: 'css',
          source: `:root {
  --color-accent: #0284c7;
}

.alert {
  border-left: 4px solid var(--color-accent);
  color: var(--color-accent);
  background: var(--alert-bg, #f1f5f9);
}

.alert-icon {
  stroke: currentColor; /* Always matches .alert's text color */
}

.urgent {
  --color-accent: #dc2626;
  --alert-bg: #fef2f2;
}`,
          explanation:
            'Adding the `.urgent` class updates both `--color-accent` and `--alert-bg` for the entire element and every descendant inside it. Even `.alert-icon` turns red automatically through `currentColor`.',
          output: `Normal .alert         -> border: #0284c7 | bg: #f1f5f9 (fallback) | icon: #0284c7
.alert.urgent         -> border: #dc2626 | bg: #fef2f2 (override) | icon: #dc2626`,
        },
      },
      {
        heading: 'Light & Dark Theme Switching Basics',
        body: [
          "Once your stylesheet talks strictly in semantic tokens instead of hard-coded hex values, building dark mode takes remarkably little CSS. You only redefine the color tokens inside a dark scope—your cards, buttons, headings, and borders never need duplicate `.dark .card` rules scattered across files.",
          "Great theming respects **both** the visitor's operating system preference and an explicit in-app toggle. `@media (prefers-color-scheme: dark)` automatically delivers dark surfaces to visitors who prefer dark mode in macOS, Windows, iOS, or Android. Adding a selector like `[data-theme=\"dark\"]` on `<html>` lets a future toggle switch override the OS preference whenever the user clicks a sun/moon button.",
          "Remember to pair custom dark tokens with the native CSS property `color-scheme: light dark;` (or `color-scheme: dark;` inside `[data-theme=\"dark\"]`). That single line tells the browser to paint built-in scrollbars, date pickers, checkboxes, and form backgrounds to match your theme instead of flashing stark white boxes inside a dark page.",
        ],
        points: [
          'Soften pure `#000000` backgrounds to deep slate (`#0f172a` or `#111827`) and off-white ink (`#f1f5f9`) to reduce harsh eye glare.',
          'Check text contrast in *both* light and dark themes—accent blues that read crisply on white often need a lighter tint (`#38bdf8`) on dark slate.',
          'Include `color-scheme` so browser-rendered inputs and scrollbars harmonize with your theme.',
        ],
        code: {
          label: 'System Preference + Explicit Attribute Theme',
          language: 'css',
          source: `:root {
  color-scheme: light;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-ink: #0f172a;
  --color-accent: #0284c7;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    color-scheme: dark;
    --color-bg: #0f172a;
    --color-surface: #1e293b;
    --color-ink: #f1f5f9;
    --color-accent: #38bdf8;
  }
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --color-bg: #0f172a;
  --color-surface: #1e293b;
  --color-ink: #f1f5f9;
  --color-accent: #38bdf8;
}`,
          explanation:
            'Look at `:root:not([data-theme="light"])`: it honors the OS dark setting by default while still letting a user explicitly pick light mode if they toggle it on.',
        },
      },
      {
        heading: 'Smooth Transitions, @keyframes & Reduced Motion',
        body: [
          "Subtle motion helps people understand state changes: a button that gently lifts on hover or a notification panel that eases smoothly into view feels responsive and calm. CSS gives you two motion tools: **`transition`** smoothly interpolates between *two* states (like default and `:hover`), while **`@keyframes`** defines a multi-step timeline (including continuous loops like a live status dot).",
          "Performance matters even on small animations. Stick to **`transform`** (translate, scale, rotate) and **`opacity`** whenever possible. Browsers animate those two properties directly on the graphics layer at a silky 60fps. Animating layout properties like `width`, `height`, `top`, or `margin` forces the browser to recalculate surrounding elements on every single frame, creating choppy jank.",
          "Just as importantly, flashing, pulsing, or sliding motion can trigger dizziness, nausea, or migraines for people with vestibular disorders. Always pair your animations with **`@media (prefers-reduced-motion: reduce)`** to turn off bouncing, pulsing, or sweeping transforms while preserving clear instant state changes like color feedback.",
        ],
        table: {
          columns: ['Feature', 'transition', '@keyframes + animation'],
          rows: [
            ['States covered', '2 states (A -> B and back)', 'Any number of stops (0%, 50%, 100%)'],
            ['Trigger', 'Needs a state change (:hover, :focus, class)', 'Runs automatically on load or state toggle'],
            ['Looping', 'Runs once per change', 'Can repeat (`infinite`) or run once'],
            ['Best properties', '`transform`, `opacity`, `background-color`', '`transform`, `opacity`'],
          ],
        },
        code: {
          label: 'Compositor-Friendly Motion with Accessibility Guard',
          language: 'css',
          source: `.btn {
  background-color: var(--color-accent);
  transition: transform 160ms ease, background-color 160ms ease;
}

.btn:hover {
  transform: translateY(-2px);
}

@keyframes pulse-dot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.35); opacity: 0.55; }
}

.status-dot {
  animation: pulse-dot 2s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .btn,
  .status-dot {
    transition: none;
    animation: none;
  }
  .btn:hover {
    transform: none;
  }
}`,
          explanation:
            'Only `transform`, `opacity`, and `background-color` are transitioned, keeping frame rates smooth. Visitors who enable Reduced Motion in OS settings immediately receive calm, static controls.',
        },
      },
    ],
    workedExample: {
      title: 'Themeable Status Banner with Urgent Subtree & Safe Motion',
      scenario:
        'An uptime app displays two status banners using the exact same `.banner` HTML markup: one calm operational notice and one urgent outage alert. Both must adapt smoothly to dark mode and disable decorative pulsing when reduced motion is enabled.',
      steps: [
        {
          label: 'Step 1 — Define semantic light and dark tokens on :root',
          detail:
            'Create surface, ink, border, and accent tokens so components never mention raw hex values directly.',
          code: `:root {
  color-scheme: light;
  --color-surface: #ffffff;
  --color-ink: #0f172a;
  --color-accent: #059669;
  --color-tint: #ecfdf5;
}

:root[data-theme="dark"] {
  color-scheme: dark;
  --color-surface: #1e293b;
  --color-ink: #f8fafc;
  --color-accent: #34d399;
  --color-tint: #064e3b;
}`,
          language: 'css',
        },
        {
          label: 'Step 2 — Style .banner once using tokens and currentColor',
          detail:
            'Reference `--color-accent` and `--color-tint` (with fallbacks) and tie the icon stroke to `currentColor`.',
          code: `.banner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  border-radius: 0.75rem;
  background: var(--color-tint, #f1f5f9);
  border: 1px solid var(--color-accent);
  color: var(--color-ink);
}
.dot {
  width: 0.625rem;
  height: 0.625rem;
  border-radius: 999px;
  background: var(--color-accent);
  animation: pulse 2s ease-in-out infinite;
}`,
          language: 'css',
        },
        {
          label: 'Step 3 — Override only tokens for .urgent',
          detail:
            'Rather than repeating border, dot, and background rules, redefine just `--color-accent` and `--color-tint` inside `.urgent`.',
          code: `.urgent {
  --color-accent: #dc2626;
  --color-tint: #fef2f2;
}
:root[data-theme="dark"] .urgent {
  --color-accent: #f87171;
  --color-tint: #450a0a;
}`,
          language: 'css',
        },
        {
          label: 'Step 4 — Add the prefers-reduced-motion safeguard',
          detail:
            'Stop the pulsing animation cleanly whenever the visitor requests reduced motion.',
          code: `@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.3); opacity: 0.6; }
}
@media (prefers-reduced-motion: reduce) {
  .dot { animation: none; }
}`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Complete Themeable Status Banners',
        language: 'html',
        source: `<html lang="en" data-theme="light">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      :root {
        color-scheme: light;
        --color-bg: #f8fafc;
        --color-ink: #0f172a;
        --color-accent: #059669;
        --color-tint: #ecfdf5;
      }
      :root[data-theme="dark"] {
        color-scheme: dark;
        --color-bg: #0f172a;
        --color-ink: #f8fafc;
        --color-accent: #34d399;
        --color-tint: #064e3b;
      }
      body {
        background: var(--color-bg);
        color: var(--color-ink);
        font-family: system-ui, sans-serif;
        display: grid;
        gap: 1rem;
        padding: 1.5rem;
      }
      .banner {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1rem 1.25rem;
        border-radius: 0.75rem;
        background: var(--color-tint, #f1f5f9);
        border: 1px solid var(--color-accent);
        transition: transform 150ms ease;
      }
      .banner:hover { transform: translateY(-2px); }
      .dot {
        width: 0.625rem;
        height: 0.625rem;
        border-radius: 999px;
        background: var(--color-accent);
        flex-shrink: 0;
        animation: pulse 2s ease-in-out infinite;
      }
      .urgent {
        --color-accent: #dc2626;
        --color-tint: #fef2f2;
      }
      :root[data-theme="dark"] .urgent {
        --color-accent: #f87171;
        --color-tint: #450a0a;
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); opacity: 1; }
        50%      { transform: scale(1.3); opacity: 0.6; }
      }
      @media (prefers-reduced-motion: reduce) {
        .banner { transition: none; }
        .banner:hover { transform: none; }
        .dot { animation: none; }
      }
    </style>
  </head>
  <body>
    <div class="banner"><span class="dot" aria-hidden="true"></span>All API regions operational.</div>
    <div class="banner urgent"><span class="dot" aria-hidden="true"></span>EU webhook queue delayed by 4 minutes.</div>
  </body>
</html>`,
      },
      result:
        'Switching `data-theme="light"` to `data-theme="dark"` re-themes both banners and native scrollbars instantly without touching a single line of `.banner` layout CSS. The `.urgent` class swaps only two custom properties to color border, dot, and tint together, while reduced-motion users see zero distracting pulses.',
    },
    mistakes: [
      {
        title: 'Naming tokens after literal colors instead of roles',
        why: 'If `--brand-blue` is ever rebranded to purple or green, every stylesheet reads like a contradiction.',
        wrong: `:root {
  --blue-button: #7c3aed;
}`,
        right: `:root {
  --color-accent: #7c3aed;
}`,
        language: 'css',
        fix: 'Name custom properties after what they do (`--color-accent`, `--color-surface`, `--color-danger`), not what hue they happen to be today.',
      },
      {
        title: 'Writing transition: all or animating layout properties',
        why: '`transition: all` accidentally animates unexpected properties (like font size or border width on theme switch), and animating `height`/`width` triggers sluggish layout recalculations.',
        wrong: `.card {
  transition: all 0.3s ease;
}`,
        right: `.card {
  transition: transform 180ms ease, box-shadow 180ms ease;
}`,
        language: 'css',
        fix: 'List exact compositor-friendly properties (`transform`, `opacity`, or subtle color changes) with short `150ms–250ms` durations.',
      },
      {
        title: 'Shipping @keyframes loops without prefers-reduced-motion',
        why: 'Continuous pulsing or sliding can cause physical discomfort for visitors sensitive to motion.',
        wrong: `.spinner {
  animation: pulse 1.5s infinite;
}`,
        right: `.spinner {
  animation: pulse 1.5s infinite;
}
@media (prefers-reduced-motion: reduce) {
  .spinner { animation: none; }
}`,
        language: 'css',
        fix: 'Wrap or override every non-essential transition and `@keyframes` loop with `@media (prefers-reduced-motion: reduce)`.',
      },
    ],
    recap: [
      'Define semantic design tokens (`--color-bg`, `--color-surface`, `--color-accent`) on `:root` so changes propagate from one source of truth.',
      'Override custom properties on ancestor classes like `.urgent` or `[data-theme="dark"]` to re-theme whole subtrees effortlessly.',
      'Use `var(--token, fallback)` for resilient defaults and `currentColor` so inline SVG icons inherit surrounding text color.',
      'Pair custom light/dark tokens with `color-scheme` and respect both OS `prefers-color-scheme` and explicit theme overrides.',
      'Animate `transform` and `opacity` smoothly with `transition` or `@keyframes`, and always respect `@media (prefers-reduced-motion: reduce)`.',
    ],
    tasks: [
      {
        title: 'Task 1: Build a Themeable Card Pair with .urgent Override',
        prompt:
          'Create two identical cards—one standard and one `.urgent`—powered completely by CSS custom properties and testable in both light and dark modes by changing one attribute on `<html>`.',
        steps: [
          'Define `--color-bg`, `--color-surface`, `--color-ink`, and `--color-accent` on `:root`, plus dark overrides on `:root[data-theme="dark"]`.',
          'Style `.card` and `.card button` using only `var(...)` calls (zero raw hex codes inside component selectors).',
          'Add `.urgent { --color-accent: #dc2626; }` and apply `urgent` only to the second card in HTML.',
          'Toggle `data-theme="dark"` on `<html>` in DevTools Elements panel and verify every border, button, and SVG icon updates cleanly.',
        ],
        expected:
          'Both light and dark themes remain crisp and readable, and the `.urgent` card re-colors its border, heading accent, and button strictly through inherited custom property overrides.',
        reference: {
          label: 'Reference Token Architecture',
          language: 'css',
          source: `:root {
  color-scheme: light;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-ink: #0f172a;
  --color-accent: #0284c7;
}
:root[data-theme="dark"] {
  color-scheme: dark;
  --color-bg: #0f172a;
  --color-surface: #1e293b;
  --color-ink: #f8fafc;
  --color-accent: #38bdf8;
}
.urgent {
  --color-accent: #dc2626;
}
.card {
  background: var(--color-surface);
  color: var(--color-ink);
  border: 2px solid var(--color-accent);
  border-radius: 0.75rem;
  padding: 1.25rem;
}
.card button {
  background: var(--color-accent);
  color: #ffffff;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
}`,
          note: 'Notice zero duplicated `.card button` rules were needed for `.urgent` or dark mode!',
        },
      },
      {
        title: 'Task 2: Test Reduced Motion Emulation in DevTools',
        prompt:
          'Add a gentle hover lift and pulsing live badge to a button, then verify your `@media (prefers-reduced-motion: reduce)` rule using browser DevTools emulation.',
        steps: [
          'Add `transition: transform 160ms ease;` and `.btn:hover { transform: translateY(-2px); }` to your button.',
          'Add a `pulse` `@keyframes` animation on a small green `.live-dot` circle.',
          'Add `@media (prefers-reduced-motion: reduce)` disabling both the transition/transform lift and the dot animation.',
          'Open DevTools Rendering panel (Command Menu -> "Show Rendering") and toggle "Emulate CSS media feature prefers-reduced-motion" to `reduce`.',
        ],
        expected:
          'With `no preference`, the dot pulses smoothly and the button lifts slightly on hover; with `reduce`, both stay completely still.',
        reference: {
          label: 'Reference Reduced-Motion Block',
          language: 'css',
          source: `@media (prefers-reduced-motion: reduce) {
  .btn { transition: none; }
  .btn:hover { transform: none; }
  .live-dot { animation: none; }
}`,
          note: 'Emulating OS accessibility flags inside DevTools lets you test real accessibility behavior in seconds without changing system settings.',
        },
      },
    ],
    questions: [
      {
        question:
          '`:root` sets `--color-accent: #0284c7;`, `.urgent` sets `--color-accent: #dc2626;`, and `.btn` sets `background: var(--color-accent);`. What background color does `<div class="urgent"><button class="btn">Retry</button></div>` receive?',
        options: [
          '`#0284c7`, because `:root` always overrides regular class selectors.',
          '`#dc2626`, because CSS custom properties inherit from the nearest ancestor defining them.',
          'Transparent, because two rules defined the same variable name.',
          'It throws a CSS error until `!important` is added to `.urgent`.',
        ],
        correct: 1,
        explanation:
          'Custom properties participate directly in CSS inheritance. Inside `.urgent`, the nearest inherited value of `--color-accent` is `#dc2626`, so `.btn` resolves to red without needing `.urgent .btn`.',
      },
      {
        question:
          'What does `background: var(--badge-bg, #e2e8f0);` render when `--badge-bg` has never been defined anywhere in the document?',
        options: [
          'Transparent background.',
          'Invalid declaration ignored completely.',
          '`#e2e8f0`, the fallback argument supplied after the comma.',
          'Pure black (`#000000`).',
        ],
        correct: 2,
        explanation:
          'The second argument in `var(name, fallback)` provides a safe default value whenever the named custom property is unset in the current scope.',
      },
      {
        question:
          'Which pair of CSS properties is best to animate for silky 60fps micro-interactions—and what media query should guard decorative loops?',
        options: [
          'Animate `width` and `margin`, guarded by `@media (max-width: 768px)`.',
          'Animate `transform` and `opacity`, guarded by `@media (prefers-reduced-motion: reduce)`.',
          'Animate `all` and `height`, guarded by `@media (color-scheme: dark)`.',
          'Animate `top` and `padding`, guarded by `@media (hover: hover)`.',
        ],
        correct: 1,
        explanation:
          '`transform` and `opacity` run efficiently on the compositor layer without recalculating surrounding page layout, and `@media (prefers-reduced-motion: reduce)` protects visitors sensitive to motion.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Open the Layout X-Ray to inspect inherited custom property tokens, computed values under `.urgent` or dark mode, and active transition timing.',
    nextPreview:
      'Up next in Day 12: Tailwind CSS v4 Fundamentals & Utility Workflow—discover how a modern CSS-first utility framework speeds up everything you just learned without abandoning real CSS.',
  },

  {
    day: 12,
    title: 'Tailwind CSS v4 Fundamentals & Utility Workflow',
    kind: 'Foundation',
    topics: [
      'Utility-first CSS',
      'v4 CSS-first setup',
      'Spacing scale math',
      'Layout & typography',
      'Cascade & discipline',
    ],
    minutes: 30,
    overview:
      "You now know real CSS—box model, Flexbox, Grid, responsive media queries, and custom properties. That foundation makes today's tool effortless to understand instead of magic! **Tailwind CSS v4** ships those exact CSS declarations as tiny, predictable single-purpose classes you apply straight onto HTML elements, eliminating awkward invented class names and keeping production stylesheets feather-light. Today we set up Tailwind v4 the modern CSS-first way with Vite, learn the `4px` spacing math, and uncover how CSS cascade layers actually decide which class wins.",
    objectives: [
      'Explain what utility-first CSS is and why engineering teams pair it with semantic components.',
      'Configure Tailwind CSS v4 in a Vite project using `@tailwindcss/vite` and `@import "tailwindcss";` without needing `tailwind.config.js`.',
      'Calculate exact pixel sizes on the spacing scale (`p-4` = `16px`, `p-5` = `20px`) and combine layout and typography utilities including `tabular-nums`.',
      'Avoid arbitrary bracket clutter and predict winners when conflicting utilities coexist using compiled CSS `@layer` cascade order.',
    ],
    prerequisites:
      'Days 6–11 (box model, Flexbox, Grid, responsive design, and CSS custom properties).',
    sections: [
      {
        heading: 'What Utility-First CSS Is & Why Teams Use It',
        body: [
          "With traditional CSS, you spend surprising mental energy inventing class names like `.pricing-card-header-inner-left` and bouncing constantly back and forth between `index.html` and `styles.css`. Worse, six months later, nobody dares delete an old class because it might secretly style a checkout button on another page—so stylesheets only ever grow.",
          "**Utility-first CSS** flips that workflow around. Instead of writing bespoke CSS rules for every box, you compose elements from small, reusable classes where each class does one clear job: `p-4` sets `padding: 1rem`, `flex` sets `display: flex`, `rounded-lg` rounds corners, and `font-semibold` sets weight `600`. When you delete a card from HTML, its styles vanish automatically too!",
          "Crucially, Tailwind is **not** replacing CSS knowledge—it is a fast shorthand *for* CSS knowledge. If you already know `align-items: center`, you immediately recognize `items-center`. And because Tailwind restricts options to a thoughtful scale of spacing, colors, and type sizes, your whole site looks cohesive without extra effort.",
        ],
        table: {
          columns: ['Concern', 'Traditional Separate CSS', 'Utility-First (Tailwind v4)'],
          rows: [
            ['Naming effort', 'Invent wrapper names for every block', 'Mostly unnecessary—compose classes directly'],
            ['Where styles live', 'Split across HTML and CSS files', 'Co-located right beside the markup you edit'],
            ['Deleting old UI', 'Risk leaving orphaned dead CSS behind', 'Unused utilities are automatically omitted on build'],
            ['Consistency', 'Easy to drift (`13px`, `15px`, `17px`)', 'Anchored to one shared spacing & color scale'],
          ],
        },
        code: {
          label: 'Same Card: Classic CSS vs Utility Classes',
          language: 'html',
          source: `<!-- Classic approach: needs a separate .stat-card stylesheet block -->
<article class="stat-card">
  <p class="stat-label">Monthly Revenue</p>
  <p class="stat-value">$12,480</p>
</article>

<!-- Utility-first approach: readable at a single glance -->
<article class="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
  <p class="text-sm text-slate-600">Monthly Revenue</p>
  <p class="mt-1 text-2xl font-semibold tabular-nums text-slate-900">$12,480</p>
</article>`,
          explanation:
            'Anyone inspecting the second card immediately sees its padding, border, shadow, font scale, and number alignment without opening a second file.',
        },
      },
      {
        heading: 'Tailwind v4 CSS-First Setup with @tailwindcss/vite',
        body: [
          "If you find older tutorials online mentioning `npx tailwindcss init`, `tailwind.config.js`, and `@tailwind base; @tailwind components; @tailwind utilities;`, pause—those instructions are for Tailwind **v3**. Tailwind **v4** simplified setup dramatically to a clean **CSS-first** architecture built directly on native CSS features.",
          "In a Vite project, setup takes just three tiny steps: install `tailwindcss` and `@tailwindcss/vite`, register the Vite plugin inside `vite.config.ts`, and write a single line—`@import \"tailwindcss\";`—inside your main CSS file (`src/index.css`). There is no mandatory JavaScript config file and no manual `content: [...]` glob list to maintain.",
          "During development and builds, Tailwind v4 automatically scans your HTML, JSX, and TypeScript files, spots every utility class you actually wrote, and generates a tiny compiled stylesheet containing *only* those exact declarations wrapped inside native CSS `@layer` blocks.",
        ],
        code: {
          label: 'Minimal Tailwind v4 + Vite Setup',
          language: 'js',
          source: `// Install in your terminal:
// npm install tailwindcss @tailwindcss/vite

// vite.config.ts
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss()],
})

// src/index.css  (entire file!)
// @import "tailwindcss";`,
          explanation:
            'That single `@import "tailwindcss";` statement imports Tailwind v4 theme variables, Preflight base resets, and the utility generator triggered automatically by `@tailwindcss/vite`.',
          output: `Compiled CSS structure produced by Tailwind v4:
@layer theme, base, components, utilities;
@layer theme   { :root { --spacing: 0.25rem; ... } }
@layer base    { /* Preflight resets */ }
@layer utilities {
  .flex { display: flex; }
  .p-5  { padding: calc(var(--spacing) * 5); } /* 1.25rem = 20px */
}`,
        },
      },
      {
        heading: 'The Spacing Scale, Layout Helpers & Typography',
        body: [
          "Tailwind v4 computes spacing from one clean base variable: `--spacing: 0.25rem` (`4px` at the browser's default `16px` root font size). Multiply any numeric suffix by `0.25rem` (or `4px`) to know its exact rendered size in your head! For instance, `p-4` is `4 × 0.25rem = 1rem = 16px`, `p-5` is `5 × 4px = 20px`, and `gap-3` is `3 × 4px = 12px`. That works identically across padding (`p-`, `px-`, `py-`), margin (`m-`, `mt-`, `mx-`), gaps (`gap-`), and sizing (`w-`, `h-`).",
          "Layout utilities mirror the Flexbox and Grid properties you learned in Days 8 and 9 almost word for word. Pair `flex items-center justify-between` to build horizontal toolbars with vertical centering, or `grid grid-cols-3 gap-3` to lay out a balanced three-column matrix with `12px` gutters. Notice `grid-cols-3` uses `repeat(3, minmax(0, 1fr))` under the hood—so you get Day 9's blowout protection automatically!",
          "For typography, utilities like `text-sm` (`0.875rem` / `14px`), `text-2xl` (`1.5rem` / `24px`), `font-semibold` (`600`), and `tracking-tight` establish instant visual hierarchy. Keep **`tabular-nums`** in your toolkit for prices, dashboards, timers, and table columns: it activates monospaced digit widths (`font-variant-numeric: tabular-nums`) so `1` and `8` occupy the exact same horizontal slot and numbers stop jittering sideways as values change.",
        ],
        table: {
          columns: ['Class', 'Compiled Formula', 'rem (at 16px root)', 'px (at 16px root)'],
          rows: [
            ['gap-2', 'calc(0.25rem * 2)', '0.5rem', '8px'],
            ['gap-3', 'calc(0.25rem * 3)', '0.75rem', '12px'],
            ['p-4', 'calc(0.25rem * 4)', '1rem', '16px'],
            ['p-5', 'calc(0.25rem * 5)', '1.25rem', '20px'],
            ['p-6', 'calc(0.25rem * 6)', '1.5rem', '24px'],
            ['mt-8', 'calc(0.25rem * 8)', '2rem', '32px'],
          ],
        },
        code: {
          label: 'Layout & Typography Utilities Working Together',
          language: 'html',
          source: `<div class="grid grid-cols-3 gap-3">
  <div class="flex items-center justify-between rounded-lg border p-4">
    <span class="text-sm font-medium text-slate-600">Users</span>
    <span class="text-2xl font-semibold tabular-nums text-slate-900">1,048</span>
  </div>
  <div class="flex items-center justify-between rounded-lg border p-4">
    <span class="text-sm font-medium text-slate-600">Active</span>
    <span class="text-2xl font-semibold tabular-nums text-slate-900">312</span>
  </div>
  <div class="flex items-center justify-between rounded-lg border p-4">
    <span class="text-sm font-medium text-slate-600">Alerts</span>
    <span class="text-2xl font-semibold tabular-nums text-emerald-700">0</span>
  </div>
</div>`,
          explanation:
            'Every class maps directly to standard CSS: `grid-cols-3` generates `repeat(3, minmax(0, 1fr))`, `gap-3` sets `12px`, `p-4` sets `16px`, and `tabular-nums` aligns all three numeric columns crisply.',
        },
      },
      {
        heading: 'Avoiding Arbitrary Clutter & Compiled Cascade Order',
        body: [
          "Tailwind lets you write escape-hatch **arbitrary values** in square brackets—like `w-[342px]`, `p-[13px]`, or `bg-[#1d4ed9]`. They are handy for rare one-offs (like matching a third-party widget's exact width), *not* as your daily default. If every component uses random bracket values, you lose the whole benefit of a cohesive design system and recreate messy inline styles with extra punctuation.",
          "Before reaching for a bracket value, pause and check the nearest scale step (`p-3` = `12px`, `p-4` = `16px`, `p-5` = `20px`). If your brand truly needs a repeated custom size or hex color, define it once as a design token in CSS using `@theme` (covered tomorrow in Day 13) so the whole app shares one clean name.",
          "Finally, understand this subtle CSS truth that trips up nearly every beginner: **the order you write classes inside `class=\"...\"` does NOT decide which class wins!** Suppose an element reads `class=\"p-8 p-4\"`. Both classes have identical specificity inside `@layer utilities`. CSS breaks ties strictly by which rule appears *later inside the compiled stylesheet*—where `.p-8` sits after `.p-4`! So both `class=\"p-4 p-8\"` and `class=\"p-8 p-4\"` render `32px` padding. Never leave conflicting utilities on the same element; remove the one you do not want.",
        ],
        points: [
          'Stick to scale steps (`p-4`, `gap-3`, `text-sm`) 95% of the time; save arbitrary `[...]` values for genuine one-off constraints.',
          'HTML `class` attribute order has zero effect on CSS specificity or tie-breaking—only compiled stylesheet order inside `@layer utilities` counts.',
          'Because Tailwind v4 puts Preflight inside `@layer base` and utilities inside `@layer utilities`, utility classes always override base resets cleanly without `!important`.',
        ],
        code: {
          label: 'Why Class Order in HTML Does Not Decide the Winner',
          language: 'html',
          source: `<!-- Both divs render IDENTICAL 2rem (32px) padding! -->
<div class="p-4 p-8 bg-slate-100">Order A</div>
<div class="p-8 p-4 bg-slate-100">Order B</div>

<!-- Correct: keep exactly one padding utility -->
<div class="p-4 bg-slate-100">Clean 16px padding</div>`,
          explanation:
            'In Tailwind v4 compiled output, `.p-4` is declared before `.p-8` inside `@layer utilities`, so `.p-8` wins regardless of whether you typed it first or second in HTML.',
        },
      },
    ],
    workedExample: {
      title: 'Rebuilding a Team Summary Bar in Tailwind v4',
      scenario:
        'A product dashboard currently has a hand-written CSS summary bar with three KPI cells, cramped mobile padding, and numbers that jump sideways when updated. Let us convert it cleanly into Tailwind v4 utility classes.',
      steps: [
        {
          label: 'Step 1 — Start with the v4 CSS entry point',
          detail:
            'Ensure `src/index.css` contains `@import "tailwindcss";` and `@tailwindcss/vite` is active in `vite.config.ts`.',
          code: `@import "tailwindcss";`,
          language: 'css',
        },
        {
          label: 'Step 2 — Translate container layout to Grid utilities',
          detail:
            'Use `grid grid-cols-3 gap-3` for three safe `minmax(0, 1fr)` columns separated by `12px` gutters.',
          code: `<section class="grid grid-cols-3 gap-3">
  <!-- KPI cards go here -->
</section>`,
          language: 'html',
        },
        {
          label: 'Step 3 — Style each KPI card using scale tokens and Flex alignment',
          detail:
            'Apply `p-5` (`20px`), crisp borders, rounded corners, and `flex items-center justify-between` to keep labels and metrics vertically aligned.',
          code: `<article class="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-5">
  <span class="text-sm font-medium text-slate-600">Latency</span>
  <span class="text-2xl font-semibold tabular-nums text-slate-900">42ms</span>
</article>`,
          language: 'html',
        },
        {
          label: 'Step 4 — Audit for arbitrary values and conflicting classes',
          detail:
            'Verify there are zero `[...]` hacks and no duplicate utilities fighting over the same property (like `p-4 p-5`).',
          code: `<!-- Clean final check: every class earns its place -->`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Complete Tailwind v4 KPI Summary Bar',
        language: 'html',
        source: `<section class="mx-auto max-w-4xl p-4" aria-label="Service metrics">
  <div class="grid grid-cols-3 gap-3">
    <article class="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-5">
      <h2 class="text-sm font-medium text-slate-600">Monthly Requests</h2>
      <p class="text-2xl font-semibold tracking-tight tabular-nums text-slate-900">1,482,910</p>
    </article>
    <article class="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-5">
      <h2 class="text-sm font-medium text-slate-600">Median Latency</h2>
      <p class="text-2xl font-semibold tracking-tight tabular-nums text-slate-900">42ms</p>
    </article>
    <article class="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-5">
      <h2 class="text-sm font-medium text-slate-600">Uptime</h2>
      <p class="text-2xl font-semibold tracking-tight tabular-nums text-emerald-700">99.98%</p>
    </article>
  </div>
</section>`,
      },
      result:
        'Each card renders crisp `20px` padding (`p-5`), `12px` gutters (`gap-3`), `14px` labels (`text-sm`), and aligned `24px` tabular metrics (`text-2xl font-semibold tabular-nums`)—with zero custom CSS lines written.',
    },
    mistakes: [
      {
        title: 'Copying Tailwind v3 setup directives into a v4 project',
        why: 'Tailwind v4 replaces `@tailwind base; @tailwind components; @tailwind utilities;` and mandatory `tailwind.config.js` with a CSS-first `@import "tailwindcss";` setup.',
        wrong: `/* Legacy Tailwind v3 syntax */
@tailwind base;
@tailwind components;
@tailwind utilities;`,
        right: `/* Modern Tailwind v4 syntax */
@import "tailwindcss";`,
        language: 'css',
        fix: 'Use `@tailwindcss/vite` in `vite.config.ts` and a single `@import "tailwindcss";` in `src/index.css`.',
      },
      {
        title: 'Expecting HTML class order to override conflicting utilities',
        why: 'CSS never reads the order of class names in your HTML `class` attribute—it uses declaration order inside the compiled CSS stylesheet.',
        wrong: `<button class="p-8 p-4">Expecting 16px padding</button>`,
        right: `<button class="p-4">Guaranteed 16px padding</button>`,
        language: 'html',
        fix: 'Remove the conflicting class completely instead of appending a second utility at the end of `class="..."`.',
      },
      {
        title: 'Overusing arbitrary bracket values for everyday spacing and colors',
        why: 'Classes like `p-[15px] text-[13.5px] bg-[#1e41af]` defeat visual consistency and bloat your compiled CSS with near-duplicate rules.',
        wrong: `<div class="p-[15px] text-[13.5px] bg-[#1e41af] text-[#fefefe]">Card</div>`,
        right: `<div class="p-4 text-sm bg-blue-800 text-white">Card</div>`,
        language: 'html',
        fix: 'Stick to Tailwind scale utilities and define repeated brand tokens in `@theme` (Day 13).',
      },
    ],
    recap: [
      'Utility-first CSS composes small, single-purpose classes directly on markup—powered by the exact CSS concepts you already know.',
      'Tailwind CSS v4 uses CSS-first setup: `@tailwindcss/vite` plus a single `@import "tailwindcss";` line in `src/index.css`.',
      'Every spacing number multiplies `0.25rem` (`4px`): `gap-3` is `12px`, `p-4` is `16px`, and `p-5` is `20px`.',
      'Pair layout utilities (`flex`, `items-center`, `grid-cols-3`) with typography utilities (`text-sm`, `text-2xl`, `font-semibold`, `tabular-nums`).',
      'Avoid arbitrary bracket clutter, and remember that compiled CSS `@layer` order—not HTML `class` order—breaks ties between conflicting utilities.',
    ],
    tasks: [
      {
        title: 'Task 1: Build a Three-Column Metrics Strip in Tailwind v4',
        prompt:
          'Create a horizontal strip of three metric cards displaying revenue, orders, and conversion rate using only standard Tailwind v4 spacing, layout, and typography classes.',
        steps: [
          'Wrap three `<article>` cards inside a `grid grid-cols-3 gap-3` container.',
          'Give every card `p-5`, rounded corners (`rounded-xl`), and a subtle border (`border border-slate-200`).',
          'Format each card label with `text-sm text-slate-600` and each number with `text-2xl font-semibold tabular-nums`.',
          'Inspect one card in DevTools Styles panel and confirm `p-5` resolves to `1.25rem` (`20px`) inside `@layer utilities`.',
        ],
        expected:
          'Three evenly aligned metric cards separated by `12px` gutters with `20px` internal padding and aligned tabular digits.',
        reference: {
          label: 'Reference Metrics Strip',
          language: 'html',
          source: `<div class="grid grid-cols-3 gap-3 p-4">
  <article class="rounded-xl border border-slate-200 bg-white p-5">
    <p class="text-sm text-slate-600">Revenue</p>
    <p class="mt-1 text-2xl font-semibold tabular-nums text-slate-900">$18,400</p>
  </article>
  <article class="rounded-xl border border-slate-200 bg-white p-5">
    <p class="text-sm text-slate-600">Orders</p>
    <p class="mt-1 text-2xl font-semibold tabular-nums text-slate-900">412</p>
  </article>
  <article class="rounded-xl border border-slate-200 bg-white p-5">
    <p class="text-sm text-slate-600">Conversion</p>
    <p class="mt-1 text-2xl font-semibold tabular-nums text-emerald-700">4.2%</p>
  </article>
</div>`,
          note: 'Notice how `mt-1` (`4px`) gives subtle breathing room between label and figure without arbitrary pixel tweaks.',
        },
      },
      {
        title: 'Task 2: Clean Up Arbitrary Clutter & Conflicting Classes',
        prompt:
          'Refactor `<div class="p-8 p-[17px] flex items-center gap-[11px] text-[14px] font-semibold">Status</div>` down to clean, conflict-free Tailwind scale utilities.',
        steps: [
          'Spot the duplicate padding classes (`p-8` and `p-[17px]`) and decide on one crisp scale step (`p-4`).',
          'Snap `gap-[11px]` to the closest scale token (`gap-3` = `12px`).',
          'Replace `text-[14px]` with `text-sm`.',
          'Verify in DevTools that every single applied class actively contributes one non-conflicting declaration.',
        ],
        expected:
          'The refactored element uses clean scale classes (`p-4 flex items-center gap-3 text-sm font-semibold`) with zero brackets and zero dead overrides.',
        reference: {
          label: 'Cleaned Markup',
          language: 'html',
          source: `<div class="flex items-center gap-3 p-4 text-sm font-semibold">
  <span>Status</span>
  <span class="text-emerald-700">Online</span>
</div>`,
          note: 'Consistent spacing multiples across a whole app feel noticeably calmer and more polished to human eyes.',
        },
      },
    ],
    questions: [
      {
        question:
          'Assuming the default `16px` browser root font size, what exact pixel values do `p-5` and `gap-3` compile to in Tailwind CSS v4?',
        options: [
          '`p-5` = `5px`, `gap-3` = `3px`',
          '`p-5` = `25px`, `gap-3` = `15px`',
          '`p-5` = `20px`, `gap-3` = `12px`',
          '`p-5` = `32px`, `gap-3` = `16px`',
        ],
        correct: 2,
        explanation:
          'Tailwind v4 scales spacing from `--spacing: 0.25rem` (`4px`). Multiplying gives `5 × 4px = 20px` (`1.25rem`) for `p-5` and `3 × 4px = 12px` (`0.75rem`) for `gap-3`.',
      },
      {
        question:
          'How do you enable Tailwind CSS v4 inside a Vite project?',
        options: [
          'Install `@tailwindcss/vite`, register it in `vite.config.ts`, and put `@import "tailwindcss";` in your CSS file.',
          'Create a mandatory `tailwind.config.js` and paste `@tailwind all;` in `index.html`.',
          'Add `<script src="tailwind.css">` inside `<body>`.',
          'Run `git init --tailwind` inside the project root.',
        ],
        correct: 0,
        explanation:
          'Tailwind v4 moves to a CSS-first setup: `@tailwindcss/vite` handles scanning and compilation, and `@import "tailwindcss";` loads the theme, base resets, and utility layers directly in CSS.',
      },
      {
        question:
          'Why do `<div class="p-4 p-8">` and `<div class="p-8 p-4">` both render `32px` padding in Tailwind CSS?',
        options: [
          'Tailwind always selects whichever number is mathematically larger.',
          'Both classes have equal specificity, so CSS breaks ties by declaration order in the compiled stylesheet—not the order typed in HTML.',
          '`p-4` is deprecated in Tailwind v4 and ignored.',
          'The browser averages duplicate padding classes upward.',
        ],
        correct: 1,
        explanation:
          'HTML `class` attribute order never affects CSS cascade resolution. Because `.p-8` appears after `.p-4` inside Tailwind\'s compiled `@layer utilities`, `.p-8` wins in both markup orders.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Use the Layout X-Ray to inspect the live pixel boxes generated by `p-4`, `p-5`, `gap-3`, and `grid-cols-3` inside Tailwind v4\'s `@layer utilities`.',
    nextPreview:
      'Up next in Day 13: Tailwind v4 States, Dark Mode & Container Queries—unlocking responsive prefixes, accessible keyboard rings, `group`/`peer`, `@theme` tokens, and component-aware `@container` layouts.',
  },

  {
    day: 13,
    title: 'Tailwind v4 States, Dark Mode & Container Queries',
    kind: 'Concept',
    topics: [
      'Responsive prefixes',
      'Focus, group & peer',
      '@theme design tokens',
      'Class-based dark mode',
      'Container queries',
    ],
    minutes: 30,
    overview:
      "Yesterday you learned static Tailwind v4 utilities for spacing, layout, and typography. Real interfaces, however, react constantly: buttons lift on hover, keyboard users navigate with `Tab`, checkboxes reveal extra hints, cards flip into dark mode, and the exact same widget has to fit both a narrow sidebar and a wide main feed. Today you will layer Tailwind v4 **variants** (`md:`, `focus-visible:`, `group-hover:`, `peer-checked:`, `dark:`, and `@md:`) and declare custom brand tokens right inside CSS with `@theme`.",
    objectives: [
      'Build mobile-first responsive layouts using `sm:`, `md:`, and `lg:` prefixes.',
      'Style interactive and accessible states cleanly with `hover:`, `focus-visible:outline-2 outline-solid`, `disabled:`, `group`/`group-hover:`, and `peer`/`peer-checked:`.',
      'Register custom design tokens with `@theme` and enable toggleable dark mode with `@custom-variant dark (&:where(.dark, .dark *))`.',
      'Choose component-aware `@container` and `@md:` inline-size queries instead of viewport `md:` for reusable cards.',
    ],
    prerequisites:
      'Day 12 (Tailwind v4 fundamentals), Day 10 (mobile-first media queries), and Day 11 (CSS custom properties).',
    sections: [
      {
        heading: 'Mobile-First Responsive Prefixes (sm:, md:, lg:)',
        body: [
          "Tailwind turns Day 10's mobile-first media query strategy into effortless class prefixes. **Unprefixed** classes apply everywhere starting from `0px` (compact phones). Adding `sm:`, `md:`, `lg:`, `xl:`, or `2xl:` in front of *any* utility applies it from that minimum width upward (`@media (width >= ...)`).",
          "A helpful trap to avoid: `sm:` does **not** mean \"apply only on small phones.\" It means \"apply on small screens **and everything wider** (`>= 640px`).\" So `grid-cols-1 md:grid-cols-3` reads cleanly as: \"Stack in 1 column on phones, then switch to 3 columns once the viewport reaches `768px` or wider.\"",
          "Because prefixes stack cleanly across the exact same breakpoint scale, teams never have to invent custom breakpoint names for every component. Check the exact default values below—they align perfectly with Day 10's `768px` tablet boundary.",
        ],
        table: {
          columns: ['Prefix', 'Minimum Width', 'CSS Rule Generated'],
          rows: [
            ['(none)', '0px', 'Base style (applies to every viewport)'],
            ['sm:', '40rem (640px)', '@media (width >= 40rem) { ... }'],
            ['md:', '48rem (768px)', '@media (width >= 48rem) { ... }'],
            ['lg:', '64rem (1024px)', '@media (width >= 64rem) { ... }'],
            ['xl:', '80rem (1280px)', '@media (width >= 80rem) { ... }'],
          ],
        },
        code: {
          label: 'Responsive Grid & Padding Scaling',
          language: 'html',
          source: `<div class="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
  <article class="rounded-xl border border-slate-200 p-5">Feature 1</article>
  <article class="rounded-xl border border-slate-200 p-5">Feature 2</article>
  <article class="rounded-xl border border-slate-200 p-5">Feature 3</article>
  <article class="rounded-xl border border-slate-200 p-5">Feature 4</article>
</div>`,
          explanation:
            'Phones get 1 column, `640px+` unlocks 2 columns, and `1024px+` unlocks all 4 columns with wider `24px` (`gap-6`) gutters—zero hand-written `@media` blocks required.',
        },
      },
      {
        heading: 'Pointer, Keyboard, group & peer State Variants',
        body: [
          "Interactive controls need crisp visual feedback for *both* mouse pointers and keyboards. Use `hover:` for gentle pointer polish, `disabled:opacity-50 disabled:cursor-not-allowed` for unavailable actions, and **`focus-visible:`** for keyboard focus rings. Writing `focus-visible:outline-2 outline-solid focus-visible:outline-sky-600 focus-visible:outline-offset-2` gives `Tab` users a sharp accessible outline while keeping mouse clicks clean—far better than stripping outlines blindly with `outline-none`!",
          "Sometimes hovering a *parent* card should re-color or nudge a *child* icon or link inside it. Put `group` on the parent wrapper and `group-hover:text-sky-600` (or `group-hover:translate-x-1`) on the child. Tailwind compiles that directly to `.group:hover .group-hover\\:...` so the entire card feels alive as one cohesive clickable target.",
          "To react to a *sibling* element—such as highlighting a label or showing an explanation when a checkbox is ticked—add `peer` on the `<input>` and `peer-checked:` on the sibling. **Remember the CSS subsequent-sibling rule (`~`):** CSS can only look *forward* in HTML order, never backward. The `peer` input **must** sit before any element using `peer-checked:` inside the exact same parent!",
        ],
        points: [
          'Never write `focus:outline-none` without adding a clear `focus-visible:` replacement—keyboard users lose track of where they are.',
          'In Tailwind v4, `outline-2` sets width `2px` and `outline-solid` explicitly sets style `solid` for crisp cross-browser focus rings.',
          'For `peer-checked:` to work, the `<input class="peer">` element must appear *earlier* in the DOM than its styled sibling inside the same parent.',
        ],
        code: {
          label: 'Accessible Button, group Hover Card & peer Checkbox',
          language: 'html',
          source: `<!-- Accessible button states -->
<button
  class="rounded-lg bg-sky-600 px-4 py-2 font-semibold text-white
         hover:bg-sky-700
         focus-visible:outline-2 outline-solid focus-visible:outline-sky-600 focus-visible:outline-offset-2
         disabled:cursor-not-allowed disabled:opacity-50">
  Save changes
</button>

<!-- Parent-to-child interaction with group -->
<a href="#docs" class="group block rounded-xl border border-slate-200 p-4 hover:border-sky-500">
  <h3 class="font-semibold group-hover:text-sky-700">Read the guide</h3>
  <p class="text-sm text-slate-600">Arrow nudges right on card hover
    <span class="inline-block transition group-hover:translate-x-1">-&gt;</span>
  </p>
</a>

<!-- Sibling state with peer (input MUST come first!) -->
<label class="flex flex-wrap items-center gap-2">
  <input type="checkbox" class="peer size-4 accent-sky-600" />
  <span class="font-medium peer-checked:text-sky-700">Enable weekly digest</span>
  <span class="hidden w-full text-sm text-slate-600 peer-checked:block">
    Sent every Monday at 9:00 AM.
  </span>
</label>`,
          explanation:
            'Every single interaction—hover lift, keyboard ring, disabled fade, parent-child highlight, and checkbox-revealed helper copy—runs purely in HTML and compiled CSS.',
        },
      },
      {
        heading: 'Custom @theme Tokens & Class-Based Dark Mode',
        body: [
          "Remember Day 11's semantic design tokens? Tailwind v4 brings them directly into its compiler using **`@theme`** right inside `src/index.css`! Define `--color-ocean: #0284c7;` or `--spacing-panel: 1.75rem;` inside `@theme`, and Tailwind *automatically* generates real utility classes—`bg-ocean`, `text-ocean`, `border-ocean`, `p-panel`, `gap-panel`—plus exposes them as standard CSS custom properties in `:root`!",
          "Tailwind's `dark:` variant automatically follows the operating system's `prefers-color-scheme: dark` setting out of the box. Many apps also include a manual sun/moon switch that toggles a `.dark` class on `<html>`. In Tailwind v4, enabling class-based dark mode takes one crystal-clear line right beneath `@import \"tailwindcss\";`:",
          "`@custom-variant dark (&:where(.dark, .dark *));` — read that selector carefully. `:where(...)` keeps specificity at zero so your normal utilities still override cleanly, and matching both `.dark` itself and `.dark *` activates `dark:` styles anywhere inside the dark root!",
        ],
        code: {
          label: 'Custom Tokens & Dark Variant in src/index.css',
          language: 'css',
          source: `@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-ocean: #0284c7;
  --color-ocean-dark: #0369a1;
  --spacing-panel: 1.75rem;
}`,
          explanation:
            'Adding those lines inside `src/index.css` unlocks utilities like `bg-ocean`, `hover:bg-ocean-dark`, `p-panel`, and class-toggled `dark:bg-slate-900` across your entire app.',
          output: `Generated utility examples:
.bg-ocean        { background-color: var(--color-ocean); }
.p-panel         { padding: var(--spacing-panel); } /* 28px */
.dark\\:bg-slate-900:where(.dark, .dark *) {
  background-color: var(--color-slate-900);
}`,
        },
      },
      {
        heading: 'Container Queries (@container & @md:) vs Viewport md:',
        body: [
          "Here is a classic layout bug that viewport media queries *cannot* solve. Suppose you design a gorgeous profile card that stacks on phones (`grid-cols-1`) and goes side-by-side on tablets (`md:flex`). Now drop that exact same card into a narrow `280px` sidebar inside a `1280px` laptop screen. Because the **viewport** is `1280px`, `md:flex` fires—and crams the avatar and bio sideways into a tiny squished `280px` box!",
          "**Container queries** fix this by asking \"how wide is my *parent box*?\" instead of \"how wide is the entire browser window?\" In Tailwind v4, container query support is built straight in with zero plugins: add **`@container`** to the card's parent wrapper, then swap `md:` for **`@md:`** (`28rem` / `448px`) on the inner elements.",
          "Now your card adapts gracefully *wherever* it lives—stacking neatly inside a narrow `280px` sidebar, while stretching smoothly into a rich horizontal layout inside a `700px` main article column on the very same page!",
        ],
        table: {
          columns: ['Feature', 'Viewport Query (md:)', 'Container Query (@md:)'],
          rows: [
            ['Measures', 'Whole browser viewport width', 'Nearest ancestor with `@container`'],
            ['Default threshold', '`md:` = `48rem` (`768px`)', '`@md:` = `28rem` (`448px`)'],
            ['Best for', 'Outer page shell, header nav, full-width grids', 'Reusable cards, widgets, sidebar/main components'],
            ['Sidebar inside 1280px laptop', 'Thinks it has 1280px (squishes!)', 'Knows it has 280px (stacks cleanly!)'],
          ],
        },
        code: {
          label: 'Reusable Card with @container and @md:',
          language: 'html',
          source: `<!-- Outer wrapper defines the query container -->
<div class="@container">
  <article class="flex flex-col gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700 @md:flex-row @md:items-center @md:gap-5">
    <img src="avatar.jpg" alt="Maya Patel" class="size-16 rounded-full object-cover" />
    <div>
      <h3 class="text-base font-semibold text-slate-900 dark:text-slate-100">Maya Patel</h3>
      <p class="text-sm text-slate-600 dark:text-slate-300">Frontend Engineer — Layout &amp; A11y</p>
    </div>
  </article>
</div>`,
          explanation:
            'Drop this identical snippet inside a `280px` sidebar and it stacks vertically. Drop it inside a `600px` main feed and `@md:flex-row` switches it side-by-side automatically.',
        },
      },
    ],
    workedExample: {
      title: 'Building a Reusable Theme-Aware Billing Card',
      scenario:
        'Design a compact billing summary card using our `@theme` `--color-ocean` and `--spacing-panel` tokens, `.dark` mode classes, a `peer-checked:` annual-savings hint, accessible `focus-visible:` ring, and `@container` responsiveness so it works inside either a sidebar or main column.',
      steps: [
        {
          label: 'Step 1 — Declare custom tokens and dark variant in CSS',
          detail:
            'Configure `@custom-variant dark` and `@theme` tokens (`--color-ocean`, `--spacing-panel`) directly in `src/index.css`.',
          code: `@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-ocean: #0284c7;
  --spacing-panel: 1.5rem;
}`,
          language: 'css',
        },
        {
          label: 'Step 2 — Wrap the card in @container and style dark mode',
          detail:
            'Use `@container` on the parent so internal layout shifts at `@md:` (`448px`) container width instead of viewport width.',
          code: `<div class="@container">
  <article class="rounded-2xl border border-slate-200 bg-white p-panel dark:border-slate-700 dark:bg-slate-900">
    <!-- Header & toggle -->
  </article>
</div>`,
          language: 'html',
        },
        {
          label: 'Step 3 — Place the peer checkbox before its dependent badge',
          detail:
            'Because CSS subsequent-sibling selectors only match *later* siblings, put `<input class="peer">` before the "2 months free!" message.',
          code: `<label class="mt-4 flex flex-wrap items-center gap-2">
  <input type="checkbox" class="peer size-4 accent-ocean" />
  <span class="text-sm font-medium text-slate-800 dark:text-slate-100">Bill annually</span>
  <span class="hidden rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-ocean peer-checked:inline-block dark:bg-sky-950">
    Save 2 months
  </span>
</label>`,
          language: 'html',
        },
        {
          label: 'Step 4 — Add a keyboard-accessible action button',
          detail:
            'Combine `hover:`, `focus-visible:outline-2 outline-solid`, and `disabled:` states for complete keyboard and mouse polish.',
          code: `<button class="mt-4 w-full rounded-lg bg-ocean px-4 py-2 font-semibold text-white hover:opacity-90 focus-visible:outline-2 outline-solid focus-visible:outline-ocean focus-visible:outline-offset-2 @md:w-auto">
  Upgrade plan
</button>`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Complete Reusable Billing Card',
        language: 'html',
        source: `<div class="@container">
  <article class="group flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-panel text-slate-900 shadow-xs hover:border-ocean dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 @md:flex-row @md:items-center @md:justify-between">
    <div>
      <h3 class="text-lg font-semibold group-hover:text-ocean">Team Pro Plan</h3>
      <p class="text-sm text-slate-600 dark:text-slate-300">Unlimited dashboards and uptime alerts.</p>
      <label class="mt-3 flex flex-wrap items-center gap-2">
        <input type="checkbox" class="peer size-4 accent-ocean" />
        <span class="text-sm font-medium">Bill annually</span>
        <span class="hidden rounded-full bg-sky-100 px-2 py-0.5 text-xs font-semibold text-ocean peer-checked:inline-block dark:bg-sky-950">
          Save 2 months
        </span>
      </label>
    </div>
    <button
      class="w-full rounded-lg bg-ocean px-5 py-2.5 text-sm font-semibold text-white
             hover:opacity-90
             focus-visible:outline-2 outline-solid focus-visible:outline-ocean focus-visible:outline-offset-2
             disabled:cursor-not-allowed disabled:opacity-50 @md:w-auto">
      Upgrade plan
    </button>
  </article>
</div>`,
      },
      result:
        'Inside a narrow `300px` sidebar, the card stacks with a full-width button. Inside a `600px` main section, `@md:flex-row` arranges details left and the button right. Adding `.dark` to `<html>` swaps every surface cleanly, hovering highlights the heading via `group-hover:text-ocean`, checking "Bill annually" reveals the savings pill, and `Tab` shows a crisp `2px` solid ocean ring.',
    },
    mistakes: [
      {
        title: 'Placing the peer input after the element using peer-checked:',
        why: 'Under the hood, `peer-checked:` compiles to CSS subsequent-sibling selector `.peer:checked ~ .peer-checked\\:...`, which can only look *forward* in HTML order.',
        wrong: `<label>
  <span class="hidden peer-checked:inline">Saved!</span>
  <input type="checkbox" class="peer" />
</label>`,
        right: `<label>
  <input type="checkbox" class="peer" />
  <span class="hidden peer-checked:inline">Saved!</span>
</label>`,
        language: 'html',
        fix: 'Always put the `<input class="peer">` element *before* any sibling element controlled by `peer-*` variants.',
      },
      {
        title: 'Removing focus outlines without providing a focus-visible replacement',
        why: 'Deleting focus indicators makes keyboard navigation invisible and fails accessibility standards.',
        wrong: `<button class="focus:outline-none">Submit</button>`,
        right: `<button class="focus-visible:outline-2 outline-solid focus-visible:outline-sky-600 focus-visible:outline-offset-2">
  Submit
</button>`,
        language: 'html',
        fix: 'Keep clear `focus-visible:` outlines so keyboard users always see the active control while mouse users see clean clicks.',
      },
      {
        title: 'Using viewport md: inside a reusable sidebar widget',
        why: 'On a `1280px` desktop, `md:` triggers even when the widget lives inside a narrow `260px` sidebar, crushing the layout.',
        wrong: `<aside class="w-64">
  <div class="flex flex-col md:flex-row">...</div>
</aside>`,
        right: `<aside class="w-64 @container">
  <div class="flex flex-col @md:flex-row">...</div>
</aside>`,
        language: 'html',
        fix: 'Add `@container` to the card wrapper and use `@md:` so the card responds to its actual available slot.',
      },
    ],
    recap: [
      'Tailwind prefixes (`sm:`, `md:`, `lg:`) are mobile-first `min-width` rules—unprefixed classes handle phones automatically.',
      'Combine `hover:`, `disabled:`, and accessible `focus-visible:outline-2 outline-solid` rings for resilient interactive states.',
      'Use `group`/`group-hover:` for parent-to-child hover effects, and `peer`/`peer-checked:` with the `peer` placed *earlier* in the DOM.',
      'Declare brand tokens inside `@theme` (`--color-ocean`, `--spacing-panel`) and enable `.dark` class toggling with `@custom-variant dark (&:where(.dark, .dark *));`.',
      'Use `@container` and `@md:` on reusable components so they adapt to their parent box width rather than the full viewport.',
    ],
    tasks: [
      {
        title: 'Task 1: Build a Peer-Controlled Notification Toggle Row',
        prompt:
          'Create an accessible checkbox preference row that reveals a delivery schedule note only when checked and displays a sharp keyboard focus ring when tabbed onto.',
        steps: [
          'Create a `<label>` wrapping `<input type="checkbox" class="peer ...">`, title text, and a hidden schedule hint `<span>`.',
          'Add `peer-checked:block` to reveal the hint and `peer-checked:text-sky-700` to tint the title when checked.',
          'Add `focus-visible:outline-2 outline-solid focus-visible:outline-sky-600 focus-visible:outline-offset-2` to the checkbox.',
          'Test clicking with a mouse and toggling with `Tab` + `Space` to confirm both visual states work cleanly.',
        ],
        expected:
          'Unchecked shows only the clean label; checking reveals the hint immediately without JavaScript; `Tab` highlights the control with a crisp solid outline.',
        reference: {
          label: 'Reference Toggle Row',
          language: 'html',
          source: `<label class="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 p-4">
  <input
    type="checkbox"
    class="peer size-4 accent-sky-600 focus-visible:outline-2 outline-solid focus-visible:outline-sky-600 focus-visible:outline-offset-2" />
  <span class="font-medium peer-checked:text-sky-700">Email incident summaries</span>
  <span class="hidden w-full pl-6 text-sm text-slate-600 peer-checked:block">
    Delivered daily at 08:00 UTC.
  </span>
</label>`,
          note: 'Notice how `<input class="peer">` appears first, keeping the CSS subsequent-sibling rule happy.',
        },
      },
      {
        title: 'Task 2: Test One Card Inside a Narrow Sidebar and Wide Main Panel',
        prompt:
          'Render the exact same `@container` card inside both a `280px` `<aside>` and a `640px` `<main>` on the same desktop page.',
        steps: [
          'Define `--color-ocean: #0284c7;` and `--spacing-panel: 1.5rem;` inside `@theme` in `src/index.css`.',
          'Add `@custom-variant dark (&:where(.dark, .dark *));` right beneath `@import "tailwindcss";`.',
          'Build a card wrapped in `<div class="@container">` with `flex flex-col @md:flex-row p-panel` and a `bg-ocean` button.',
          'Confirm at `1280px` desktop width that the sidebar copy stacks vertically while the main copy lays out horizontally, then toggle `class="dark"` on `<html>`.',
        ],
        expected:
          'Both copies render simultaneously in different layouts matching their *own* containers, and flipping `.dark` on `<html>` themes both copies seamlessly.',
        reference: {
          label: 'Side-by-Side Container Demo',
          language: 'html',
          source: `<div class="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] p-4">
  <aside class="@container">
    <div class="flex flex-col gap-3 rounded-xl border p-panel @md:flex-row @md:items-center dark:border-slate-700 dark:bg-slate-900">
      <div class="size-10 rounded-full bg-ocean shrink-0"></div>
      <p class="text-sm font-medium">Stacked in 280px sidebar</p>
    </div>
  </aside>
  <main class="@container">
    <div class="flex flex-col gap-3 rounded-xl border p-panel @md:flex-row @md:items-center dark:border-slate-700 dark:bg-slate-900">
      <div class="size-10 rounded-full bg-ocean shrink-0"></div>
      <p class="text-sm font-medium">Horizontal inside wide main pane</p>
    </div>
  </main>
</div>`,
          note: 'Combining Day 9\'s `minmax(0, 1fr)` with Day 13\'s `@container` gives you bulletproof component architecture.',
        },
      },
    ],
    questions: [
      {
        question:
          'Why does `<p class="hidden peer-checked:block">Tip</p><input type="checkbox" class="peer">` fail to show "Tip" when checked?',
        options: [
          '`peer-checked:` only works on `<button>` elements, not `<input>`.',
          'CSS subsequent-sibling selectors (`~`) only match elements appearing *after* the `peer` in HTML order.',
          'You must also put `group` on the `<p>` tag.',
          '`hidden` always overrides `peer-checked:` in Tailwind v4.',
        ],
        correct: 1,
        explanation:
          'The `peer` variant relies on the CSS `~` (subsequent-sibling) combinator, which cannot look backward. Moving `<input class="peer">` before `<p>` fixes it instantly.',
      },
      {
        question:
          'What does adding `@custom-variant dark (&:where(.dark, .dark *));` to `src/index.css` accomplish in Tailwind v4?',
        options: [
          'It automatically inverts every image inside the browser.',
          'It disables dark mode across all operating systems.',
          'It switches `dark:` utilities to activate whenever a `.dark` class is present on an element or ancestor, enabling manual theme toggles.',
          'It compiles a separate `dark.css` file loaded only on phones.',
        ],
        correct: 2,
        explanation:
          'By default `dark:` follows OS `prefers-color-scheme: dark`. That `@custom-variant` rule tells Tailwind v4 to trigger `dark:` classes whenever `.dark` sits on `<html>` or any parent element, while keeping specificity zero via `:where()`.',
      },
      {
        question:
          'When should you choose `@container` + `@md:` instead of viewport `md:`?',
        options: [
          'When styling a reusable card or widget that might appear inside both a narrow sidebar and a wide main column on the same screen.',
          'When you want to change the browser page title on tablets.',
          'When you want fonts to ignore zoom settings.',
          'Never—viewport `md:` always measures parent box width automatically.',
        ],
        correct: 0,
        explanation:
          'Viewport `md:` only knows how wide the entire browser window is. Container queries (`@container` + `@md:`) measure the parent box directly, so reusable components look right in any slot.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Toggle the Layout X-Ray to compare container `@md:` widths (`448px`) directly against the outer viewport width (`md:` `768px`) and inspect focus outlines.',
    nextPreview:
      'Up next in Day 14: Git Fundamentals—leaving "final_v2_REAL.zip" behind forever by learning terminal navigation, snapshots, staging, diffs, and `.gitignore`.',
  },

  {
    day: 14,
    title: 'Git Fundamentals: Snapshots, Staging & .gitignore',
    kind: 'Foundation',
    topics: [
      'Why version control & CLI',
      'Git setup & git init',
      'Three Git areas',
      'Diff, commit & log loop',
      '.gitignore & secrets',
    ],
    minutes: 30,
    overview:
      "Every beginner eventually saves `index_final.html`, `index_final_v2.html`, and `index_FINAL_DONT_TOUCH.zip`—and still accidentally deletes the working version right before a deadline. **Git** is a free local time machine built specifically to end that panic. It stores lightweight named snapshots of your whole project, records who changed what and why, and lets you inspect exact line-by-line differences before saving. Today you will learn the four essential terminal commands, Git's three-area mental model, and how `.gitignore` keeps junk and secret keys safely out of history.",
    objectives: [
      'Navigate project folders confidently from the terminal using `pwd`, `ls`, `cd`, and `mkdir`.',
      'Configure your Git author identity and initialize a repository with `git init`.',
      'Use `git status`, `git add`, `git diff`, `git diff --staged`, `git commit -m`, and `git log` across the Working Tree, Staging Index, and Repository.',
      'Write a clean `.gitignore` file (`node_modules/`, `.env`, scratch notes) and explain why committed secrets must be rotated immediately.',
    ],
    prerequisites:
      'Basic comfort saving files and folders on your computer; zero prior terminal or Git experience required.',
    sections: [
      {
        heading: 'Why Version Control Exists & Four Terminal Basics',
        body: [
          "Copying project folders into zip files (`site_v2_REAL.zip`) breaks down almost immediately: you forget *why* you copied the folder, you cannot easily compare two lines between Tuesday and Friday, and two teammates editing the same file overwrite each other's work. **Version control**—and Git specifically—replaces folder copies with one smart folder containing a chronological timeline of labeled snapshots called **commits**.",
          "Before running Git commands, open your built-in terminal (VS Code's integrated terminal via `Terminal -> New Terminal` works identically on Windows, macOS, and Linux). Think of the terminal as a text-only File Explorer: instead of double-clicking icons, you type four short navigation commands.",
          "Spend two minutes getting comfortable with `pwd`, `ls`, `cd`, and `mkdir` below. Once you know where you are standing inside your filesystem (`pwd`) and how to step into your project directory (`cd`), every Git command works identically on every operating system.",
        ],
        table: {
          columns: ['Command', 'Stands For', 'What It Does'],
          rows: [
            ['pwd', 'print working directory', 'Shows the exact folder path your terminal is currently inside'],
            ['ls', 'list', 'Lists visible files and folders inside the current directory'],
            ['cd folder', 'change directory', 'Moves into `folder` (`cd ..` moves one level back up)'],
            ['mkdir name', 'make directory', 'Creates a brand-new empty folder named `name`'],
          ],
        },
        code: {
          label: 'Navigating to a Fresh Project Folder',
          language: 'bash',
          source: `mkdir pulseboard
cd pulseboard
pwd
ls`,
          explanation:
            '`mkdir pulseboard` creates the folder, `cd pulseboard` steps inside it, `pwd` verifies your location, and `ls` confirms the folder starts empty.',
          output: `/home/maya/projects/pulseboard`,
        },
      },
      {
        heading: 'Installing, Configuring & Initializing Git',
        body: [
          "Check whether Git is already installed by typing `git --version`. If your terminal prints a version number (like `git version 2.47.0`), you are ready! Otherwise, install Git from git-scm.com (or via `winget`, Homebrew, or your Linux package manager).",
          "Next, introduce yourself to Git once per computer using `git config --global`. Every commit you save permanently stamps your name and email into the snapshot metadata so teammates know who wrote each change. Setting `init.defaultBranch main` ensures new repositories start cleanly on a branch named `main`.",
          "Finally, inside your project folder, run `git init`. That single command creates a hidden `.git/` directory right beside your files. That hidden folder *is* your entire Git database and history—leave it alone and never delete it unless you deliberately want to erase all version history for that project!",
        ],
        points: [
          'Run `git config --global user.name` and `user.email` once—you do not need to repeat them for every project.',
          'Check `git status` any time you feel unsure; it is 100% read-only and never modifies or deletes your files.',
          'If you run `git init` inside your Desktop or Home folder by mistake, stop immediately and ask before committing so you do not track personal files.',
        ],
        code: {
          label: 'One-Time Identity Config & Initializing a Repo',
          language: 'bash',
          source: `git --version
git config --global user.name "Maya Patel"
git config --global user.email "maya@example.com"
git config --global init.defaultBranch main
git init
git status`,
          explanation:
            'After `git init`, Git watches this exact folder (`pulseboard/`) and reports zero commits yet on branch `main`.',
          output: `git version 2.47.0
Initialized empty Git repository in /home/maya/projects/pulseboard/.git/
On branch main

No commits yet

nothing to commit (create/copy files and use "git add" to track)`,
        },
      },
      {
        heading: 'The Three Git Areas: Working Tree, Staging Index & Repository',
        body: [
          "Most Git confusion vanishes the moment you picture **three physical spots** using a moving-box analogy. Your **Working Tree** is your messy desk—all the files you are actively editing right now. The **Staging Index** is an open cardboard box on the floor: you carefully choose *which* finished items go inside it with `git add`. The **Repository** (pointed to by `HEAD`, your current commit) is the sealed, labeled box taped shut and archived on a shelf with `git commit -m \"...\"`.",
          "Why does Git bother with a middle Staging box instead of saving everything at once? Because in real work you might fix a typo in `index.html` *and* start a half-baked experiment in `styles.css`. Staging lets you pack *only* `index.html` into a crisp, focused commit while keeping `styles.css` safely on your desk until it is ready.",
          "Pair that model with two inspect commands: **`git diff`** shows unstaged edits (comparing Working Tree against Staging Index). Once you run `git add index.html`, those changes move into the Staging box, so plain `git diff` prints *nothing*! To inspect what is packed inside the box waiting to be committed, run **`git diff --staged`** (comparing Staging Index against `HEAD`). Finally, `git log --oneline` prints your sealed history timeline.",
        ],
        table: {
          columns: ['Area', 'Analogy', 'Command to Move/Inspect'],
          rows: [
            ['Working Tree', 'Open desk where you edit files', 'Edit files normally; inspect with `git status` & `git diff`'],
            ['Staging Index', 'Open shipping box you pack selectively', '`git add <file>` to pack; `git diff --staged` to inspect'],
            ['Repository (`HEAD`)', 'Sealed labeled shelf snapshot', '`git commit -m "message"` to seal; `git log --oneline` to view'],
          ],
        },
        code: {
          label: 'The Daily Add, Diff, Commit & Log Loop',
          language: 'bash',
          source: `git status
git diff
git add index.html
git diff --staged
git commit -m "Add semantic header and hero section"
git log --oneline`,
          explanation:
            '`git diff` shows edits not yet staged; `git diff --staged` confirms the exact lines about to be sealed into the commit; `git log --oneline` displays your new snapshot ID and message.',
          output: `On branch main
Changes to be committed:
  new file:   index.html

[main (root-commit) a1b2c3d] Add semantic header and hero section
 1 file changed, 18 insertions(+)

a1b2c3d Add semantic header and hero section`,
        },
      },
      {
        heading: 'Writing .gitignore & Keeping Secrets Out of History',
        body: [
          "Not every file sitting inside your project folder belongs inside Git history. Generated dependency folders like `node_modules/` can hold tens of thousands of megabytes that anyone can reinstall with `npm install`. Build folders (`dist/`), OS thumbnails (`.DS_Store`), personal scratch notes, and especially **`.env` files containing API keys or passwords** must never be committed.",
          "Create a plain text file named `.gitignore` right at the root of your repository. Write **one pattern per line**: lines starting with `#` are comments, a trailing slash (`node_modules/`) ignores an entire directory, and exact names (`.env`) ignore sensitive files. Note an important catch: `.gitignore` only blocks *untracked* files—if you already committed a file earlier, adding it to `.gitignore` later does *not* remove it from history!",
          "This leads to a vital security habit: **deleting a committed `.env` file in a brand-new commit does NOT erase the secret!** Every old commit inside Git history still stores that API key forever, and bots scan public GitHub repositories within seconds. If you ever accidentally commit and push a secret, **rotate (revoke and regenerate) the key immediately** at the provider's dashboard before doing anything else.",
        ],
        code: {
          label: 'Starter .gitignore File (One Pattern per Line)',
          language: 'text',
          source: `# Installed dependencies (recreate via npm install)
node_modules/

# Build output generated by Vite
dist/

# Secrets & environment variables — NEVER commit!
.env
.env.*
!.env.example

# OS clutter & personal scratch notes
.DS_Store
Thumbs.db
scratch.md`,
          explanation:
            'Every line ignores one clear category. Notice `!.env.example` — the leading `!` lets you safely commit a blank template showing teammate variable names without real passwords.',
        },
        points: [
          'Create `.gitignore` *before* your very first `git add` so `node_modules/` and `.env` never sneak into history.',
          'Always read `git status` before staging—prefer `git add <file>` over blind `git add .` when secrets or scratch files exist nearby.',
          'If a real API key ever enters a commit you pushed, **rotate the key first**—never rely on just deleting the file in a follow-up commit.',
        ],
      },
    ],
    workedExample: {
      title: 'Initializing a Landing Page Repo with Safe Commits',
      scenario:
        'You are starting the PulseBoard landing page. You want to initialize Git, block junk and secrets with `.gitignore`, inspect a line-by-line diff, and record two crisp atomic commits.',
      steps: [
        {
          label: 'Step 1 — Initialize Git and add .gitignore first',
          detail:
            'Initialize the repo and immediately create `.gitignore` (in your editor) listing `node_modules/`, `.env`, `dist/`, and `scratch.md`. Create a dummy `.env` locally to prove Git ignores it.',
          code: `git init
git status`,
          language: 'bash',
        },
        {
          label: 'Step 2 — Stage and commit .gitignore as Commit 1',
          detail:
            'Commit `.gitignore` right away so your safety net protects every future step. Notice `.env` never appears under untracked files!',
          code: `git add .gitignore
git commit -m "Add .gitignore for dependencies, secrets, and scratch files"`,
          language: 'bash',
        },
        {
          label: 'Step 3 — Edit index.html and compare git diff vs git diff --staged',
          detail:
            'Add a page title and `<header>` to `index.html`. Inspect it unstaged with `git diff`, stage it with `git add index.html`, verify plain `git diff` is now blank, then inspect the staged snapshot with `git diff --staged`.',
          code: `git diff
git add index.html
git diff
git diff --staged`,
          language: 'bash',
        },
        {
          label: 'Step 4 — Seal Commit 2 and read your history',
          detail:
            'Commit with a short present-tense message explaining *what* the snapshot adds, then check `git log --oneline`.',
          code: `git commit -m "Create landing page skeleton with semantic header"
git log --oneline`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete Terminal Transcript',
        language: 'bash',
        source: `git init
git status
# Untracked files: .gitignore   (.env is completely ignored!)

git add .gitignore
git commit -m "Add .gitignore for dependencies, secrets, and scratch files"

# After creating index.html:
git add index.html
git diff --staged
# +<!doctype html>
# +<html lang="en"> ...

git commit -m "Create landing page skeleton with semantic header"
git log --oneline`,
      },
      result:
        '`git log --oneline` displays two crystal-clear commits on branch `main`, your working tree reports `nothing to commit, working tree clean`, and `.env` stays safely untracked on your machine.',
    },
    mistakes: [
      {
        title: 'Running git add . blindly before creating .gitignore',
        why: '`git add .` scoops up everything in the folder—including huge `node_modules/` directories and private `.env` secrets.',
        wrong: `git add .
git commit -m "first commit"`,
        right: `# Confirm .gitignore exists and inspect status first
git status
git add .gitignore index.html src/index.css
git commit -m "Add initial landing page and .gitignore"`,
        language: 'bash',
        fix: 'Create `.gitignore` first, always run `git status`, and stage intentional files explicitly.',
      },
      {
        title: 'Checking git diff after running git add and thinking your edits vanished',
        why: 'Plain `git diff` only compares the Working Tree against the Staging Index. Once staged, those two match identically so output is empty.',
        wrong: `git add index.html
git diff        # Prints nothing!`,
        right: `git add index.html
git diff --staged`,
        language: 'bash',
        fix: 'Pass `--staged` whenever you want to review lines already placed inside the Staging Index.',
      },
      {
        title: 'Writing vague commit messages like "fix" or "wip"',
        why: 'Two weeks later, a log reading `fix / update / stuff / final` tells you nothing when hunting down which change introduced a bug.',
        wrong: `git commit -m "update"`,
        right: `git commit -m "Fix mobile horizontal scroll in pricing grid"`,
        language: 'bash',
        fix: 'Write a concise imperative message describing what the commit does and why.',
      },
    ],
    recap: [
      'Git replaces fragile `final_v2.zip` copies with lightweight, searchable snapshots inside a hidden `.git/` database.',
      'Use `pwd`, `ls`, `cd`, and `mkdir` to move cleanly in the terminal before running Git commands.',
      'Understand the three areas: Working Tree (desk), Staging Index (open box via `git add`), and Repository/`HEAD` (sealed snapshot via `git commit`).',
      'Remember `git diff` inspects unstaged edits while `git diff --staged` inspects edits ready for the next commit.',
      'Write `.gitignore` (one pattern per line: `node_modules/`, `.env`, scratch notes) early, and immediately rotate any secret that accidentally hits Git history.',
    ],
    tasks: [
      {
        title: 'Task 1: Create a Clean Practice Repo with Two Atomic Commits',
        prompt:
          'Start a brand-new folder, protect it with `.gitignore`, and record two clean commits with descriptive messages.',
        steps: [
          'Run `mkdir git-practice && cd git-practice && git init`.',
          'Create `.gitignore` containing `node_modules/`, `.env`, and `notes.txt`, plus a local dummy `notes.txt` file containing scratch text.',
          'Run `git status` to verify `notes.txt` does NOT show up as untracked, then stage and commit `.gitignore`.',
          'Create `index.html`, stage and commit it separately, then verify both commits appear in `git log --oneline`.',
        ],
        expected:
          '`git status` reports a clean working tree, `notes.txt` remains safely ignored, and `git log --oneline` prints exactly two descriptive commits.',
        reference: {
          label: 'Reference Commands',
          language: 'bash',
          source: `mkdir git-practice
cd git-practice
git init
# Create .gitignore (node_modules/, .env, notes.txt) and dummy notes.txt in your editor
git status
git add .gitignore
git commit -m "Add .gitignore rules for dependencies, secrets, and notes"
# Create index.html in your editor
git add index.html
git commit -m "Add initial index.html page"
git log --oneline`,
          note: 'Two small focused commits are far easier to review and undo than one giant dump commit.',
        },
      },
      {
        title: 'Task 2: Observe Unstaged vs Staged Diffs',
        prompt:
          'Edit a single line in `index.html` and prove to yourself how `git diff` and `git diff --staged` swap output before and after `git add`.',
        steps: [
          'Change the `<h1>` text inside `index.html` and save the file.',
          'Run `git diff` (expect red `-` old line and green `+` new line) and `git diff --staged` (expect empty output).',
          'Run `git add index.html`, then re-run both `git diff` (now empty!) and `git diff --staged` (now shows your edit!).',
          'Commit the change with `git commit -m "Update main hero headline"` and confirm `git status` is clean.',
        ],
        expected:
          'Your line moves cleanly from `git diff` into `git diff --staged`, then seals into a third commit in `git log --oneline`.',
        reference: {
          label: 'Reference Diff Commands',
          language: 'bash',
          source: `git diff
git diff --staged
git add index.html
git diff
git diff --staged
git commit -m "Update main hero headline"
git status`,
          note: 'Mastering this loop prevents accidentally committing half-finished debug code.',
        },
      },
    ],
    questions: [
      {
        question:
          'You edit `index.html`, save it, and run `git add index.html`. Immediately afterward, you run `git diff` and it prints nothing. Why?',
        options: [
          '`git add` accidentally reverted your edits.',
          'Plain `git diff` compares Working Tree to Staging Index, which now match; use `git diff --staged` to compare Staging Index to `HEAD`.',
          '`index.html` is listed inside `.gitignore`.',
          'Git only prints diffs after you push to GitHub.',
        ],
        correct: 1,
        explanation:
          'Once you stage a file, your Working Tree and Staging Index are identical. Pass `--staged` (`git diff --staged`) to inspect what is waiting to be committed compared with the last commit (`HEAD`).',
      },
      {
        question:
          'In Git\'s three-area model, which command seals the changes currently sitting inside the Staging Index into a permanent snapshot?',
        options: [
          '`git init`',
          '`git status`',
          '`git commit -m "Describe change"`',
          '`git add <file>`',
        ],
        correct: 2,
        explanation:
          '`git add` packs edits into the Staging Index, while `git commit -m "..."` seals everything staged into a new permanent commit inside the repository timeline.',
      },
      {
        question:
          'You accidentally committed an `.env` file containing a real API key and pushed it to a public repository. What is the MOST critical first step?',
        options: [
          'Delete `.env` in a new commit and push again—that erases it from GitHub.',
          'Add `.env` to `.gitignore` and ignore the old commit.',
          'Immediately rotate (revoke and regenerate) the API key at the provider, because deleting the file later leaves the secret exposed in older commits.',
          'Rename `.env` to `.env.txt` and commit it.',
        ],
        correct: 2,
        explanation:
          'Every previous commit remains readable in Git history even after a file is deleted or added to `.gitignore`. Treat any pushed secret as compromised and rotate it immediately.',
      },
    ],
    xray: 'git',
    xrayNote:
      'Watch the Git X-Ray light up Working Tree edits, staged snapshot items in the Index, and sealed commit circles moving `HEAD` forward.',
    nextPreview:
      'Up next in Day 15: Git Branches, Merging, Conflicts & GitHub PRs—building features safely on parallel branches, resolving conflict markers calmly, undoing mistakes safely, and collaborating with Pull Requests.',
  },

  {
    day: 15,
    title: 'Git Branches, Merging, Conflicts & GitHub PRs',
    kind: 'Concept',
    topics: [
      'Branches & switch -c',
      'Merges & conflicts',
      'revert, reset & stash',
      'Remotes, fetch & pull',
      'Pull requests & review',
    ],
    minutes: 35,
    overview:
      "So far every commit landed straight onto `main`—fine for a solo warm-up, risky on a real project where half-finished experiments could break the live site. **Branches** let you step onto a safe parallel timeline, experiment freely, and merge finished work back into `main` only after testing and review. Today you will master `git switch -c`, compare fast-forward and three-way merges, resolve conflict markers without panic, undo mistakes safely, and run the complete GitHub Pull Request workflow.",
    objectives: [
      'Create and switch feature branches using `git switch -c` and distinguish fast-forward merges from three-way merge commits.',
      'Read, edit, and cleanly resolve Git merge conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`).',
      'Choose safely between `git revert` (public undo), `git reset --hard` (destructive local rewind), and `git stash` (temporary shelf).',
      'Sync with GitHub remotes (`origin`), compare `git fetch` vs `git pull`, push branches with `git push -u`, and collaborate through Pull Requests on a protected `main` branch.',
    ],
    prerequisites:
      'Day 14 (Git snapshots, staging index, commits, diffs, and `.gitignore`).',
    sections: [
      {
        heading: 'Why Branches Exist, git switch -c & Merge Types',
        body: [
          "Forget the myth that a Git branch copies your whole folder like a heavy backup. A **branch** is just a tiny, movable sticky note pointing at one commit. Creating a branch takes milliseconds and uses roughly 41 bytes of disk space! Because `main` stays untouched pointing at your last working version, you can build a risky pricing redesign on `feature/pricing` and keep `main` 100% shippable at every moment.",
          "Start every new task on its own branch with **`git switch -c feature/pricing`** (`-c` stands for create; `git switch main` moves back later). Make your small commits as usual—each commit automatically slides your `feature/pricing` sticky note forward while `main` stays anchored where it started.",
          "When your feature is finished and ready to rejoin `main`, switch back (`git switch main`) and run `git merge feature/pricing`. Two outcomes can happen: if nobody changed `main` since you branched off, Git performs a **fast-forward merge**, simply sliding the `main` label forward in a straight line. If `main` *also* gained new commits in the meantime, Git combines both histories into a brand-new **three-way merge commit** that has two parent commits.",
        ],
        table: {
          columns: ['Merge Type', 'When It Happens', 'Commit History Shape'],
          rows: [
            ['Fast-forward merge', '`main` stayed completely unchanged while you worked on the branch', 'Linear timeline; `main` pointer slides right onto your branch tip'],
            ['Three-way merge commit', 'Both `main` and your branch have new commits since branching', 'Diamond shape; Git creates a new merge commit joining both parents'],
          ],
        },
        code: {
          label: 'Creating, Committing on, and Merging a Feature Branch',
          language: 'bash',
          source: `git switch -c feature/pricing
# Edit pricing.html and save
git add pricing.html
git commit -m "Add three-tier pricing grid"

git switch main
git merge feature/pricing
git branch -d feature/pricing`,
          explanation:
            '`git branch -d feature/pricing` safely deletes the sticky-note label after merging—every commit it contained now belongs safely to `main`.',
          output: `Switched to a new branch 'feature/pricing'
[feature/pricing 4d2e8f1] Add three-tier pricing grid
Switched to branch 'main'
Updating a1b2c3d..4d2e8f1
Fast-forward
 pricing.html | 28 ++++++++++++++++++++++++++++
Deleted branch feature/pricing (was 4d2e8f1).`,
        },
      },
      {
        heading: 'Reading & Resolving Merge Conflict Markers Calmly',
        body: [
          "Sooner or later, you and a teammate (or two of your own branches) will edit the exact same line of the same file. When you merge, Git pauses and prints `CONFLICT (content)`. Do **not** panic—Git has not destroyed anything! It simply refuses to guess which human sentence should survive, so it inserts plain-text **conflict markers** right into the file so *you* can decide.",
          "Look at the three marker lines: everything between `<<<<<<< HEAD` and `=======` is what currently sits on your active branch (`main`). Everything between `=======` and `>>>>>>> feature/pricing` is the incoming change from the branch being merged in. You have full creative control: keep the top version, keep the bottom version, or thoughtfully blend parts of both.",
          "The resolution checklist is always four simple steps: **(1)** edit the file so only the final desired code remains, **(2)** delete **all three** marker lines (`<<<<<<<`, `=======`, `>>>>>>>`), **(3)** stage the cleaned file with `git add <file>`, and **(4)** seal the merge commit with `git commit` (or cancel the whole merge safely at any moment with `git merge --abort`).",
        ],
        code: {
          label: 'Conflict Markers Before & After Resolution',
          language: 'html',
          source: `<!-- BEFORE: Git paused and added 3 marker lines -->
<footer>
<<<<<<< HEAD
  <p>Copyright 2026 PulseBoard Inc.</p>
=======
  <p>Copyright 2026 PulseBoard — Built for calm teams.</p>
>>>>>>> feature/pricing
</footer>

<!-- AFTER: Keep desired text, delete ALL 3 marker lines -->
<footer>
  <p>Copyright 2026 PulseBoard Inc. — Built for calm teams.</p>
</footer>`,
          explanation:
            'After editing the file, run `git add index.html` and `git commit -m "Merge feature/pricing and combine footer text"`. Notice how merging keeps both meaningful edits cleanly.',
          output: `git status
# both modified:   index.html
git add index.html
git commit -m "Merge feature/pricing and resolve footer conflict"
# [main 8c9a1b2] Merge feature/pricing and resolve footer conflict`,
        },
      },
      {
        heading: 'Safe Undo: git revert, git reset --hard & git stash',
        body: [
          "Knowing how to recover cleanly turns Git anxiety into confidence. First, meet **`git revert <commit>`**: the gold standard for undoing mistakes on shared branches like `main`. Instead of erasing history, `git revert` creates a brand-new commit containing the exact *opposite* change. Everyone's timeline stays intact, and teammates simply pull the safe fix.",
          "Contrast that with **`git reset --hard <commit>`**, which permanently discards *both* uncommitted working-tree edits and moves the branch pointer backward—potentially throwing away hours of unpushed work and rewriting shared history. Treat `reset --hard` as an emergency local-only power tool: never run it on commits you already pushed to a shared branch unless your whole team explicitly agreed.",
          "Finally, what if you are halfway through editing a messy navbar when someone shouts \"Urgent typo fix on `main`!\"? You do not need to make a fake junk commit just to switch branches. Run **`git stash push -m \"WIP navbar\"`** to tuck unfinished edits onto a neat temporary shelf, switch to `main`, fix and commit the typo, switch back, and run **`git stash pop`** to bring your edits right back onto your desk.",
        ],
        table: {
          columns: ['Command', 'Rewrites History?', 'Safe on Shared `main`?', 'Best Use Case'],
          rows: [
            ['git revert <hash>', 'No (adds new opposite commit)', 'Yes!', 'Safely undoing a bad commit already pushed to GitHub'],
            ['git reset --hard <hash>', 'Yes (drops commits & edits)', 'No — dangerous!', 'Throwing away unpushed local experiments you truly do not want'],
            ['git stash push / pop', 'No (temporary local shelf)', 'N/A (local only)', 'Parking half-finished work briefly while switching branches'],
          ],
        },
        code: {
          label: 'Safe Revert and Temporary Stash in Action',
          language: 'bash',
          source: `# Undo a broken commit safely without erasing history
git log --oneline
git revert 4d2e8f1

# Temporarily shelve half-finished work to switch branches
git stash push -m "WIP hero spacing"
git switch main
# ... fix urgent typo, commit, switch back ...
git switch feature/hero
git stash pop`,
          explanation:
            '`git revert` appends a new commit explaining the undo so teammates never hit broken sync errors. `git stash` keeps your uncommitted work safely out of the way until you return.',
        },
      },
      {
        heading: 'GitHub Remotes, Forks, fetch vs pull & Pull Requests',
        body: [
          "Your laptop's `.git/` repository works completely offline, while **GitHub** hosts a shared copy called a **remote**—by convention nicknamed **`origin`**. When contributing to an open-source repository you do not own, you first create a **fork** (your own personal copy on GitHub), clone your fork locally, and push changes there before proposing edits upstream.",
          "Two sync commands sound similar but act differently. **`git fetch`** is strictly read-only inspection: it downloads information about new commits on `origin` into hidden tracking references (`origin/main`) *without* touching your working files. **`git pull`** is simply two commands glued together: `git fetch` followed immediately by `git merge` into your active branch. Checking `git fetch` + `git status` first lets you see incoming changes before merging them.",
          "On professional teams, `main` is a **protected branch**: direct pushes are blocked. Instead, you publish your branch with **`git push -u origin feature/pricing`** (the `-u` flag remembers the upstream link so future pushes only need `git push`), then open a **Pull Request (PR)** on GitHub. Teammates review your diff line by line, automated checks run tests and builds, and once approved, the PR merges cleanly into `main`.",
        ],
        points: [
          'Always pass `-u` on your first push of a new branch: `git push -u origin feature/pricing`.',
          'Use `git fetch` to inspect safely; use `git pull` when you are ready to integrate remote commits.',
          'Write clear PR descriptions covering *what changed*, *why*, and *how you tested it* (including screenshots for UI edits).',
        ],
        code: {
          label: 'Publishing a Feature Branch for a GitHub Pull Request',
          language: 'bash',
          source: `# Inspect remote changes safely before updating local main
git fetch origin
git status

# Update local main cleanly
git switch main
git pull origin main

# Publish your branch and link upstream tracking
git switch feature/pricing
git push -u origin feature/pricing`,
          explanation:
            'After `git push -u`, GitHub shows a green "Compare & pull request" button ready for teammate review, automated checks, and safe merging into protected `main`.',
        },
      },
    ],
    workedExample: {
      title: 'Feature Branch, Real Merge Conflict & Pull Request Flow',
      scenario:
        'You branch off `main` to refine the footer tagline on `feature/footer-copy`. Meanwhile, `main` updates the same footer line with a new copyright year. Let us merge `main` cleanly into the branch, resolve the conflict, and prepare a PR.',
      steps: [
        {
          label: 'Step 1 — Branch off main and make your edit',
          detail:
            'Create `feature/footer-copy` with `git switch -c`, update `index.html`, stage, and commit.',
          code: `git switch -c feature/footer-copy
git add index.html
git commit -m "Add calm-teams tagline to footer"`,
          language: 'bash',
        },
        {
          label: 'Step 2 — Fetch and bring updated main into your branch',
          detail:
            'Updating your feature branch with `main` keeps conflict resolution *off* the protected `main` branch.',
          code: `git fetch origin
git merge origin/main`,
          language: 'bash',
        },
        {
          label: 'Step 3 — Resolve markers, verify, and commit the merge',
          detail:
            'Open `index.html`, combine the copyright year and tagline into one clean `<p>`, delete `<<<<<<<`, `=======`, and `>>>>>>>`, check visually in the browser, then commit.',
          code: `git add index.html
git commit -m "Resolve footer conflict keeping 2026 copyright and tagline"`,
          language: 'bash',
        },
        {
          label: 'Step 4 — Push your clean branch and open a PR',
          detail:
            'Push with `-u` so your branch is tracked on `origin`, then open the Pull Request on GitHub.',
          code: `git push -u origin feature/footer-copy`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete Branch-to-PR Command Sequence',
        language: 'bash',
        source: `git switch -c feature/footer-copy
# Edit footer line in index.html
git add index.html
git commit -m "Add calm-teams tagline to footer"

git fetch origin
git merge origin/main
# CONFLICT (content): Merge conflict in index.html
# Edit index.html: keep combined line & delete <<<, ===, >>> markers
git add index.html
git commit -m "Resolve footer conflict keeping 2026 copyright and tagline"

git push -u origin feature/footer-copy
# Next: Open Pull Request on GitHub -> review diff -> merge into main`,
      },
      result:
        'Your Pull Request on GitHub displays zero merge conflicts ("Able to merge"), shows reviewers one crisp diff combining both updates cleanly, and protects `main` from unreviewed pushes.',
    },
    mistakes: [
      {
        title: 'Leaving conflict markers inside source files after merging',
        why: 'Forgetting to delete `<<<<<<<`, `=======`, or `>>>>>>>` breaks HTML rendering, CSS parsing, or builds immediately.',
        wrong: `<footer>
<<<<<<< HEAD
  <p>Copyright 2026 PulseBoard</p>
</footer>`,
        right: `<footer>
  <p>Copyright 2026 PulseBoard — Built for calm teams.</p>
</footer>`,
        language: 'html',
        fix: 'Search your project for `<<<<<<<` and confirm zero markers remain before running `git add` and `git commit`.',
      },
      {
        title: 'Running git reset --hard on a shared branch',
        why: '`git reset --hard` erases commits and rewrites history, forcing teammates into messy diverged branches and losing uncommitted work permanently.',
        wrong: `git reset --hard HEAD~1
git push --force origin main`,
        right: `git revert HEAD
git push origin main`,
        language: 'bash',
        fix: 'Use `git revert <commit>` whenever undoing commits that already exist on a shared or pushed branch.',
      },
      {
        title: 'Working and pushing straight to main',
        why: 'Unfinished changes directly on `main` break teammate builds and bypass code review.',
        wrong: `git switch main
# edit 6 files
git commit -am "big change"
git push origin main`,
        right: `git switch -c feature/pricing-cards
# focused commits on feature branch
git push -u origin feature/pricing-cards`,
        language: 'bash',
        fix: 'Keep `main` clean and protected; isolate every feature or bug fix on its own branch and merge via Pull Request.',
      },
    ],
    recap: [
      'A Git branch is a lightweight movable pointer—use `git switch -c feature/name` to keep `main` always shippable.',
      'Fast-forward merges slide `main` ahead linearly; three-way merge commits join two diverged histories together.',
      'Conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) are normal—pick/blend the right code, delete all 3 marker lines, `git add`, and `git commit`.',
      'Use `git revert` to safely undo pushed commits, `git stash` to temporarily park unfinished edits, and avoid `git reset --hard` on shared history.',
      'Use `git fetch` to inspect safely, `git pull` to fetch + merge, `git push -u origin <branch>` to publish, and Pull Requests for review into protected `main`.',
    ],
    tasks: [
      {
        title: 'Task 1: Trigger and Cleanly Resolve a Real Local Merge Conflict',
        prompt:
          'Practice resolving conflict markers calmly in a throwaway local repo so your first real team conflict feels completely routine.',
        steps: [
          'In your practice repo from Day 14, create and switch to `feature/title-a` (`git switch -c feature/title-a`), change the `<h1>` text in `index.html`, and commit.',
          'Switch back to `main` (`git switch main`), edit that exact same `<h1>` line differently, and commit.',
          'Run `git merge feature/title-a` and inspect the conflict markers inside `index.html`.',
          'Edit `<h1>` to keep the combined heading, delete all three marker lines, run `git add index.html`, finish with `git commit -m "Merge feature/title-a and resolve h1 conflict"`, and verify `git log --oneline --graph`.',
        ],
        expected:
          '`index.html` contains zero marker lines, renders cleanly in the browser, and `git log --oneline --graph` shows a clean diamond merge commit with two parents.',
        reference: {
          label: 'Reference Conflict Drill',
          language: 'bash',
          source: `git switch -c feature/title-a
# Change <h1> to "PulseBoard Uptime"
git add index.html && git commit -m "Set h1 to PulseBoard Uptime"

git switch main
# Change <h1> to "Calm Uptime Monitoring"
git add index.html && git commit -m "Set h1 to Calm Uptime Monitoring"

git merge feature/title-a
# Edit index.html -> keep "PulseBoard — Calm Uptime Monitoring", remove <<<, ===, >>>
git add index.html
git commit -m "Merge feature/title-a and resolve h1 conflict"
git log --oneline --graph`,
          note: 'Notice `--graph` draws ASCII branch lines right inside your terminal!',
        },
      },
      {
        title: 'Task 2: Practice Safe Undo with git revert and git stash',
        prompt:
          'Make an intentional unwanted commit, undo it safely with `git revert`, and temporarily shelve an uncommitted edit with `git stash`.',
        steps: [
          'Add a temporary line inside `index.html`, stage, and commit it with `"Add temporary banner"`.',
          'Run `git revert HEAD --no-edit` and inspect `git log --oneline` to confirm both the original commit and its revert commit exist.',
          'Edit `index.html` without committing, then run `git stash push -m "WIP note"` and check `git status` is clean.',
          'Restore the parked edit using `git stash pop` and verify your change reappears in `git diff`.',
        ],
        expected:
          'The temporary banner vanishes safely while preserving complete audit history, and `git stash pop` brings your uncommitted edit right back.',
        reference: {
          label: 'Reference Revert & Stash Commands',
          language: 'bash',
          source: `git add index.html && git commit -m "Add temporary banner"
git revert HEAD --no-edit
git log --oneline -n 3

# After making an uncommitted edit:
git stash push -m "WIP note"
git status
git stash pop
git diff`,
          note: 'Remember: `git revert` is your go-to safety button for any commit already pushed to GitHub.',
        },
      },
    ],
    questions: [
      {
        question:
          'What is the key difference between a fast-forward merge and a three-way merge commit?',
        options: [
          'Fast-forward deletes commit messages; three-way keeps them.',
          'Fast-forward slides the branch pointer linearly when the target branch has no new commits; three-way joins two diverged branches with a new merge commit having two parents.',
          'Fast-forward only works on CSS files; three-way works on HTML.',
          'There is no difference; both always create a merge commit.',
        ],
        correct: 1,
        explanation:
          'If `main` has not moved since your branch started, Git simply advances `main` straight forward (fast-forward). When both branches gained independent commits, Git performs a three-way merge creating a new commit connecting both parent lines.',
      },
      {
        question:
          'How does `git fetch origin` differ from `git pull origin main`?',
        options: [
          '`git fetch` downloads remote tracking info without altering your working files or merging; `git pull` runs `git fetch` and immediately merges into your current branch.',
          '`git fetch` uploads your local commits; `git pull` deletes your local branch.',
          '`git fetch` works only on forks; `git pull` works only on `origin`.',
          '`git pull` never causes merge conflicts.',
        ],
        correct: 0,
        explanation:
          '`git fetch` is safe read-only inspection so you can see what changed remotely before touching your branch. `git pull` combines `fetch` + `merge` in one step.',
      },
      {
        question:
          'A bad styling commit was merged and pushed to the shared `origin/main` branch yesterday. Which command safely undoes it without rewriting teammates\' history?',
        options: [
          '`git reset --hard HEAD~1` followed by force-push',
          '`git revert <commit-hash>`',
          '`git stash pop`',
          '`rm -rf .git`',
        ],
        correct: 1,
        explanation:
          '`git revert` creates a brand-new commit reversing the faulty changes while leaving shared history intact, so teammates can pull cleanly without losing work or facing diverged branches.',
      },
    ],
    xray: 'git',
    xrayNote:
      'Use the Git X-Ray to follow commits branching off `main`, watch fast-forward vs diamond three-way merge nodes form, and inspect remote `origin/main` tracking pointers.',
    nextPreview:
      'Up next in Day 16: Phase 1 Project—bringing semantic HTML, mobile-first Tailwind/CSS Grid, design tokens, an accessible `<dialog>` modal, QA checks, and a real Git PR workflow together in one shippable landing page!',
  },

  {
    day: 16,
    title: 'Phase 1 Project: Build & Ship a Responsive Landing Page',
    kind: 'Integration',
    topics: [
      'Project architecture',
      'Mobile-first pricing grid',
      'Tokens & <dialog> modal',
      '360/768/1280 & a11y QA',
      'Feature branch, conflict & PR',
    ],
    minutes: 35,
    overview:
      "Congratulations—you have reached the Phase 1 milestone! Today you assemble every skill from Days 1–15 into one portfolio-ready project: **PulseBoard**, a responsive feature and pricing landing page built with semantic HTML, mobile-first Tailwind v4 Grid (`grid-cols-1 md:grid-cols-3`), custom `@theme` tokens with dark mode, and an accessible native `<dialog>` upgrade modal bounded safely for phones (`w-[90vw] max-w-md`). Finally, you will QA it across `360px`, `768px`, and `1280px`, resolve a simulated merge conflict, and ship it on a clean Pull Request.",
    objectives: [
      'Plan and structure a multi-section landing page using semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) before coding.',
      'Build a balanced mobile-first pricing grid (`grid-cols-1 md:grid-cols-3`) using `@theme` tokens, `tabular-nums`, and aligned CTA buttons.',
      'Implement an accessible native `<dialog>` upgrade modal using `showModal()`, `close()`, `aria-labelledby`, and `w-[90vw] max-w-md`.',
      'Execute a complete `360px` / `768px` / `1280px` + keyboard QA pass and ship on a feature branch after resolving a simulated conflict in a Pull Request.',
    ],
    prerequisites:
      'Days 1–15 (semantic HTML, forms, CSS layout/Grid, responsive design, custom properties, Tailwind v4, and Git/GitHub PR workflows).',
    sections: [
      {
        heading: 'Planning the Architecture & Creating the Feature Branch',
        body: [
          "Professional developers resist the urge to dump tags into a blank file immediately. Spend five calm minutes sketching your **document outline** and starting a dedicated feature branch (`git switch -c feature/pricing-landing`) so `main` remains clean from minute one.",
          "Our PulseBoard landing page has five crisp semantic regions: a sticky `<header>` containing `<nav>`, a hero `<section>` with a clear headline and primary CTA, a features `<section>` showing three core benefits, a three-tier pricing `<section>` (Starter, Pro, Team) where Pro is highlighted, and a clean `<footer>`.",
          "Notice how every Phase 1 tool earns its exact spot: semantic HTML gives screen readers clean landmarks, mobile-first Grid stacks effortlessly on `360px` phones and expands at `768px`, `@theme` tokens handle brand colors and dark mode cleanly, and native `<dialog>` delivers an accessible upgrade flow with minimal code.",
        ],
        table: {
          columns: ['Page Region', 'Semantic Element', 'Responsive Strategy', 'Key Accessibility Detail'],
          rows: [
            ['Top Bar', '<header> + <nav>', 'Flex row (`justify-between`), wraps safely', 'Visible `focus-visible:` ring on nav links'],
            ['Hero', '<section> inside <main>', 'Stacked mobile, balanced `max-w-3xl` center', 'Single `<h1>` describing value clearly'],
            ['Pricing Tiers', '<section id="pricing">', '`grid-cols-1 md:grid-cols-3 gap-6`', '`tabular-nums` prices; aligned CTA buttons'],
            ['Upgrade Modal', '<dialog id="upgrade-modal">', '`m-auto w-[90vw] max-w-md p-6`', '`aria-labelledby`, `showModal()`, `Escape` closes'],
            ['Footer', '<footer>', 'Flex stack mobile, `md:flex-row` wide', 'High-contrast legal and contact links'],
          ],
        },
        code: {
          label: 'Starting the Project Branch & CSS Tokens',
          language: 'css',
          source: `/* First in terminal: git switch -c feature/pricing-landing */

/* src/index.css */
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-brand: #0284c7;
  --color-brand-dark: #0369a1;
  --color-surface: #ffffff;
  --color-canvas: #f8fafc;
}`,
          explanation:
            'Centralizing brand tokens inside `@theme` generates `bg-brand`, `ring-brand`, `text-brand`, `bg-canvas`, and `bg-surface` automatically across every section and dark-mode variant.',
        },
      },
      {
        heading: 'Mobile-First Pricing Grid & Equal-Height CTA Alignment',
        body: [
          "Pricing grids test almost every CSS layout lesson together. Start mobile-first with **`grid-cols-1 md:grid-cols-3 gap-6`**: phones see three generous, tap-friendly stacked cards, while `768px` tablets and `1280px` laptops instantly snap into three balanced side-by-side `minmax(0, 1fr)` columns.",
          "Here is the classic visual polish detail that separates student mockups from production landing pages: the **Pro** card usually lists five bullet features while **Starter** lists three. Without Flexbox inside each card, the three \"Choose Plan\" buttons jump to awkward jagged heights! Adding `flex flex-col` on every `<article>` card and **`mt-auto`** on the button pushes every CTA flush onto one razor-straight bottom baseline.",
          "Highlight the recommended Pro tier subtly using `ring-2 ring-brand`, a small \"Most popular\" pill, and `tabular-nums` on `$0`, `$19`, and `$49` so decimal figures align crisply—never shout with neon blinking animations that fail Day 11's reduced-motion habits.",
        ],
        code: {
          label: 'Balanced 3-Tier Pricing Grid with Aligned Buttons',
          language: 'html',
          source: `<section id="pricing" class="mx-auto max-w-6xl px-4 py-16">
  <h2 class="text-center text-3xl font-semibold tracking-tight">Simple, predictable pricing</h2>
  <div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
    <article class="flex flex-col rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-700 dark:bg-slate-900">
      <h3 class="text-lg font-semibold">Starter</h3>
      <p class="mt-2 text-4xl font-semibold tabular-nums">$0<span class="text-base font-normal text-slate-500">/mo</span></p>
      <ul class="mt-6 mb-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <li>3 uptime monitors</li>
        <li>5-minute check interval</li>
        <li>Email alerts</li>
      </ul>
      <button type="button" data-plan="Starter"
        class="open-upgrade mt-auto w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold
               hover:bg-slate-100 focus-visible:outline-2 outline-solid focus-visible:outline-brand focus-visible:outline-offset-2
               dark:border-slate-600 dark:hover:bg-slate-800">
        Start free
      </button>
    </article>

    <article class="flex flex-col rounded-2xl bg-surface p-6 ring-2 ring-brand dark:bg-slate-900">
      <span class="w-fit rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-brand-dark dark:bg-sky-950 dark:text-sky-300">Most popular</span>
      <h3 class="mt-2 text-lg font-semibold">Pro</h3>
      <p class="mt-2 text-4xl font-semibold tabular-nums">$19<span class="text-base font-normal text-slate-500">/mo</span></p>
      <ul class="mt-6 mb-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <li>25 uptime monitors</li>
        <li>30-second check interval</li>
        <li>Slack &amp; webhook alerts</li>
        <li>Public status page</li>
        <li>90-day incident history</li>
      </ul>
      <button type="button" data-plan="Pro"
        class="open-upgrade mt-auto w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white
               hover:bg-brand-dark focus-visible:outline-2 outline-solid focus-visible:outline-brand focus-visible:outline-offset-2">
        Upgrade to Pro
      </button>
    </article>

    <article class="flex flex-col rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-700 dark:bg-slate-900">
      <h3 class="text-lg font-semibold">Team</h3>
      <p class="mt-2 text-4xl font-semibold tabular-nums">$49<span class="text-base font-normal text-slate-500">/mo</span></p>
      <ul class="mt-6 mb-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
        <li>Unlimited monitors</li>
        <li>On-call schedules</li>
        <li>SSO &amp; audit logs</li>
        <li>Priority support</li>
      </ul>
      <button type="button" data-plan="Team"
        class="open-upgrade mt-auto w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold
               hover:bg-slate-100 focus-visible:outline-2 outline-solid focus-visible:outline-brand focus-visible:outline-offset-2
               dark:border-slate-600 dark:hover:bg-slate-800">
        Choose Team
      </button>
    </article>
  </div>
</section>`,
          explanation:
            'Because CSS Grid stretches cards on the same row to equal height automatically, `flex flex-col` plus `mt-auto` anchors all three CTA buttons to the exact same bottom edge—even with 3, 5, and 4 bullets.',
        },
      },
      {
        heading: 'Accessible Native <dialog> Upgrade Modal',
        body: [
          "Hand-rolling a fake modal from `<div class=\"overlay\">` requires hundreds of lines of focus-trapping, z-index fighting, and `Escape` key listeners—and beginners almost always miss one keyboard trap. Modern HTML gives you a first-class **`<dialog>`** element that solves top-layer stacking, dimmed backdrop (`::backdrop`), background page inertness, and `Escape` closing straight out of the box!",
          "Always open a modal dialog with **`dialog.showModal()`**—never `dialog.show()`—because only `showModal()` activates the backdrop, traps focus cleanly inside the modal, and marks the background page inert for screen readers. Pair it with **`aria-labelledby=\"upgrade-title\"`** pointing to the modal's `<h2>`, plus a `<form method=\"dialog\">` cancel button that calls native close automatically without extra code (or call `dialog.close()` explicitly from script).",
          "Watch out for two subtle Tailwind v4 layout details on `<dialog>`: first, add **`m-auto`** because Tailwind v4 Preflight resets `margin: 0`, which would otherwise glue your dialog to the top-left corner! Second, bound width safely with **`w-[90vw] max-w-md`** so it never clips off the sides of a `360px` phone (`324px` wide with breathing room) while capping politely at `448px` on laptops. We include a tiny 9-line `<script>` preview right below so clicking buttons works today—Day 17 starts Phase 2 where you will master every line of JavaScript deeply!",
        ],
        points: [
          'Call `showModal()` (not `show()`) to enable top layer, `::backdrop`, background inertness, and `Escape` closing.',
          'Always connect `aria-labelledby` to the modal\'s heading `id` so screen readers announce the dialog title immediately.',
          'Add `m-auto w-[90vw] max-w-md p-6` so the dialog centers cleanly in Tailwind v4 and fits comfortably inside `360px` phones.',
        ],
        code: {
          label: 'Native Accessible <dialog> with Tiny Wiring Preview',
          language: 'html',
          source: `<dialog
  id="upgrade-modal"
  aria-labelledby="upgrade-title"
  class="m-auto w-[90vw] max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
  <h2 id="upgrade-title" class="text-xl font-semibold">Confirm your plan</h2>
  <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">
    Selected plan: <strong id="selected-plan">Pro</strong>. No credit card required during trial.
  </p>
  <form method="dialog" class="mt-6 flex justify-end gap-3">
    <button value="cancel" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium focus-visible:outline-2 outline-solid focus-visible:outline-brand">
      Cancel
    </button>
    <button value="confirm" class="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 outline-solid focus-visible:outline-brand">
      Start trial
    </button>
  </form>
</dialog>

<!-- Brief preview of Phase 2 JavaScript (covered deeply starting Day 17!) -->
<script>
  const modal = document.getElementById('upgrade-modal')
  const planLabel = document.getElementById('selected-plan')
  document.querySelectorAll('.open-upgrade').forEach((btn) => {
    btn.addEventListener('click', () => {
      planLabel.textContent = btn.dataset.plan || 'Pro'
      modal.showModal()
    })
  })
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.close()
  })
</script>`,
          explanation:
            'Clicking Cancel or Start trial submits `<form method="dialog">`, closing the modal natively. Clicking the dimmed backdrop or pressing `Escape` closes it cleanly too, returning focus right back to the button that opened it.',
        },
      },
      {
        heading: '360/768/1280 QA Checklist & Shipping via Pull Request',
        body: [
          "Never mark a page \"done\" after glancing at it on your single laptop window. Walk methodically through DevTools Device Toolbar at **`360px`**, **`768px`**, and **`1280px`**, checking overflow, button spacing, dialog margins, and contrast in both light and dark modes. Then put your mouse aside for thirty seconds and press `Tab`, `Shift+Tab`, `Enter`, and `Escape`—every interactive link and button must show a crisp `focus-visible:` outline and close cleanly.",
          "With QA green, ship like a real engineering team on your feature branch. Commit your landing page cleanly, simulate a teammate updating the footer on `main` (so you practice conflict resolution one more time under real project conditions!), merge `main` into `feature/pricing-landing`, strip every conflict marker, re-verify the browser renders cleanly, and push with **`git push -u origin feature/pricing-landing`**.",
          "Write a thoughtful Pull Request summary listing what you built, which breakpoints and keyboard paths you tested, and screenshots from `360px`, `768px`, and `1280px`. That finishes Phase 1 with a real, portfolio-grade workflow from blank folder to merged PR!",
        ],
        table: {
          columns: ['Check', '360px (Phone)', '768px (Tablet)', '1280px (Laptop)'],
          rows: [
            ['Horizontal scroll', 'None (`scrollWidth <= 360`)', 'None (`scrollWidth <= 768`)', 'None (`scrollWidth <= 1280`)'],
            ['Pricing columns', '1 stacked column', '3 equal columns', '3 equal columns centered'],
            ['CTA alignment', 'Full-width, generous tap area', 'Aligned bottom baseline', 'Aligned bottom baseline'],
            ['`<dialog>` modal', '`324px` (`90vw`), centered', 'Capped at `448px` (`max-w-md`)', 'Capped at `448px`, dim backdrop'],
            ['Keyboard & a11y', '`Tab` ring visible; `Escape` closes', '`Tab` ring visible; `Escape` closes', '`Tab` ring visible; `Escape` closes'],
          ],
        },
        code: {
          label: 'Shipping the Feature Branch & Resolving a Simulated Conflict',
          language: 'bash',
          source: `# Stage and commit your verified landing page on the feature branch
git status
git add src/index.css index.html
git commit -m "Build responsive PulseBoard landing page with dialog modal"

# Bring in updated main (resolving simulated footer conflict cleanly)
git merge main
# If conflict markers appear: combine text, remove <<< / === / >>>, then:
git add index.html
git commit -m "Merge main and resolve footer copyright conflict"

# Push branch and open Pull Request on GitHub
git push -u origin feature/pricing-landing`,
          explanation:
            'Always re-check the rendered page *after* resolving a merge conflict before pushing—never push blindly after editing markers.',
          output: `Enumerating objects: 7, done.
To https://github.com/you/pulseboard.git
 * [new branch]      feature/pricing-landing -> feature/pricing-landing
branch 'feature/pricing-landing' set up to track 'origin/feature/pricing-landing'.`,
        },
      },
    ],
    workedExample: {
      title: 'Complete PulseBoard Phase 1 Landing Page Assembly',
      scenario:
        'Assemble the entire single-page PulseBoard site combining semantic landmarks, mobile-first pricing grid, `@theme` tokens, accessible `<dialog>` modal, and verified light/dark support—ready to inspect at `360px`, `768px`, and `1280px`.',
      steps: [
        {
          label: 'Step 1 — Scaffold semantic landmarks & CSS tokens',
          detail:
            'Start on `feature/pricing-landing`, include `<meta name="viewport" content="width=device-width, initial-scale=1">`, and configure `@import "tailwindcss";`, `@custom-variant dark`, and `@theme` tokens.',
          code: `git switch -c feature/pricing-landing`,
          language: 'bash',
        },
        {
          label: 'Step 2 — Add header, hero, and 3-column mobile-first pricing grid',
          detail:
            'Use `grid-cols-1 md:grid-cols-3 gap-6`, `flex flex-col` cards, `mt-auto` buttons, and `tabular-nums` prices.',
          code: `<div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3"> ... </div>`,
          language: 'html',
        },
        {
          label: 'Step 3 — Wire native <dialog> with viewport-safe width',
          detail:
            'Include `aria-labelledby`, `m-auto w-[90vw] max-w-md`, `<form method="dialog">`, and `showModal()`/`close()`.',
          code: `<dialog id="upgrade-modal" aria-labelledby="upgrade-title" class="m-auto w-[90vw] max-w-md ...">`,
          language: 'html',
        },
        {
          label: 'Step 4 — Run QA matrix, commit, resolve conflict & push PR',
          detail:
            'Inspect `360px`, `768px`, `1280px`, test `Tab` + `Escape`, commit cleanly, merge `main` conflict-free, and push with `-u`.',
          code: `git push -u origin feature/pricing-landing`,
          language: 'bash',
        },
      ],
      solution: {
        label: 'Complete PulseBoard Landing Page (index.html)',
        language: 'html',
        source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>PulseBoard — Calm Uptime Monitoring</title>
    <link rel="stylesheet" href="./src/index.css" />
  </head>
  <body class="bg-canvas text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">
    <header class="border-b border-slate-200 bg-surface dark:border-slate-800 dark:bg-slate-900">
      <nav class="mx-auto flex max-w-6xl items-center justify-between px-4 py-4" aria-label="Primary">
        <a href="#" class="text-lg font-semibold tracking-tight text-brand focus-visible:outline-2 outline-solid focus-visible:outline-brand">PulseBoard</a>
        <div class="flex items-center gap-4 text-sm font-medium">
          <a href="#features" class="hover:text-brand focus-visible:outline-2 outline-solid focus-visible:outline-brand">Features</a>
          <a href="#pricing" class="hover:text-brand focus-visible:outline-2 outline-solid focus-visible:outline-brand">Pricing</a>
        </div>
      </nav>
    </header>

    <main>
      <section class="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 class="text-4xl font-semibold tracking-tight md:text-5xl">Know when services slow down—before customers do</h1>
        <p class="mt-4 text-lg text-slate-600 dark:text-slate-300">Simple uptime checks, readable status pages, and calm alerts built for small teams.</p>
        <a href="#pricing" class="mt-8 inline-block rounded-lg bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 outline-solid focus-visible:outline-brand focus-visible:outline-offset-2">View plans</a>
      </section>

      <section id="features" class="mx-auto max-w-6xl px-4 py-8">
        <div class="grid grid-cols-1 gap-6 md:grid-cols-3">
          <article class="rounded-xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 class="font-semibold">Fast 30-second checks</h2>
            <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Catch outages quickly from global regions with zero noisy false positives.</p>
          </article>
          <article class="rounded-xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 class="font-semibold">Readable status pages</h2>
            <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Share clean live incident timelines customers actually trust.</p>
          </article>
          <article class="rounded-xl border border-slate-200 bg-surface p-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 class="font-semibold">Zero-stress setup</h2>
            <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">Paste a URL and get your first monitor live in under sixty seconds.</p>
          </article>
        </div>
      </section>

      <section id="pricing" class="mx-auto max-w-6xl px-4 py-16">
        <h2 class="text-center text-3xl font-semibold tracking-tight">Simple pricing</h2>
        <div class="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          <article class="flex flex-col rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 class="text-lg font-semibold">Starter</h3>
            <p class="mt-2 text-4xl font-semibold tabular-nums">$0<span class="text-base font-normal text-slate-500">/mo</span></p>
            <ul class="mt-6 mb-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>3 monitors</li><li>Email alerts</li><li>5-minute intervals</li>
            </ul>
            <button type="button" data-plan="Starter" class="open-upgrade mt-auto w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-2 outline-solid focus-visible:outline-brand dark:border-slate-600 dark:hover:bg-slate-800">Start free</button>
          </article>
          <article class="flex flex-col rounded-2xl bg-surface p-6 ring-2 ring-brand dark:bg-slate-900">
            <span class="w-fit rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-brand-dark dark:bg-sky-950 dark:text-sky-300">Most popular</span>
            <h3 class="mt-2 text-lg font-semibold">Pro</h3>
            <p class="mt-2 text-4xl font-semibold tabular-nums">$19<span class="text-base font-normal text-slate-500">/mo</span></p>
            <ul class="mt-6 mb-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>25 monitors</li><li>30-second intervals</li><li>Slack &amp; webhooks</li><li>Public status page</li><li>90-day history</li>
            </ul>
            <button type="button" data-plan="Pro" class="open-upgrade mt-auto w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 outline-solid focus-visible:outline-brand">Upgrade to Pro</button>
          </article>
          <article class="flex flex-col rounded-2xl border border-slate-200 bg-surface p-6 dark:border-slate-800 dark:bg-slate-900">
            <h3 class="text-lg font-semibold">Team</h3>
            <p class="mt-2 text-4xl font-semibold tabular-nums">$49<span class="text-base font-normal text-slate-500">/mo</span></p>
            <ul class="mt-6 mb-8 space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>Unlimited monitors</li><li>On-call schedules</li><li>SSO &amp; audit logs</li><li>Priority support</li>
            </ul>
            <button type="button" data-plan="Team" class="open-upgrade mt-auto w-full rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-100 focus-visible:outline-2 outline-solid focus-visible:outline-brand dark:border-slate-600 dark:hover:bg-slate-800">Choose Team</button>
          </article>
        </div>
      </section>
    </main>

    <footer class="border-t border-slate-200 py-8 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
      <p>Copyright 2026 PulseBoard — Built for calm teams.</p>
    </footer>

    <dialog id="upgrade-modal" aria-labelledby="upgrade-title" class="m-auto w-[90vw] max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-slate-900 shadow-xl backdrop:bg-slate-950/60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
      <h2 id="upgrade-title" class="text-xl font-semibold">Confirm upgrade</h2>
      <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">You chose the <strong id="selected-plan">Pro</strong> plan. Cancel anytime.</p>
      <form method="dialog" class="mt-6 flex justify-end gap-3">
        <button value="cancel" class="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium focus-visible:outline-2 outline-solid focus-visible:outline-brand dark:border-slate-600">Cancel</button>
        <button value="confirm" class="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark focus-visible:outline-2 outline-solid focus-visible:outline-brand">Continue</button>
      </form>
    </dialog>

    <script>
      const modal = document.getElementById('upgrade-modal')
      const planLabel = document.getElementById('selected-plan')
      document.querySelectorAll('.open-upgrade').forEach((btn) => {
        btn.addEventListener('click', () => {
          planLabel.textContent = btn.dataset.plan || 'Pro'
          modal.showModal()
        })
      })
      modal.addEventListener('click', (event) => {
        if (event.target === modal) modal.close()
      })
    </script>
  </body>
</html>`,
      },
      result:
        'At `360px`, every section stacks comfortably with zero horizontal scroll and the `<dialog>` renders centered at `324px` wide. At `768px` and `1280px`, both features and pricing expand into crisp 3-column grids with aligned CTA baselines, tabular prices, keyboard-accessible focus rings, dark-mode readiness, and a clean merged PR timeline.',
    },
    mistakes: [
      {
        title: 'Calling dialog.show() instead of dialog.showModal() or omitting w-[90vw] max-w-md',
        why: '`show()` leaves the background clickable with no backdrop or `Escape` handling, and fixed widths like `w-[480px]` clip off the sides of `360px` phones.',
        wrong: `<dialog class="w-[480px]">...</dialog>
<script>modal.show()</script>`,
        right: `<dialog class="m-auto w-[90vw] max-w-md p-6">...</dialog>
<script>modal.showModal()</script>`,
        language: 'html',
        fix: 'Use `showModal()` for modal dialogs, connect `aria-labelledby`, and bound size with `m-auto w-[90vw] max-w-md`.',
      },
      {
        title: 'Forgetting flex flex-col + mt-auto on uneven pricing cards',
        why: 'When the Pro tier has more bullet points than Starter, plain block layout leaves CTA buttons sitting at uneven jagged heights.',
        wrong: `<article class="rounded-2xl p-6">
  <ul>...</ul>
  <button>Choose Plan</button>
</article>`,
        right: `<article class="flex flex-col rounded-2xl p-6">
  <ul class="mb-8">...</ul>
  <button class="mt-auto">Choose Plan</button>
</article>`,
        language: 'html',
        fix: 'Turn each grid card into a vertical Flex container (`flex flex-col`) and add `mt-auto` on the CTA button.',
      },
      {
        title: 'Skipping 360px phone or keyboard QA before opening the Pull Request',
        why: 'Desktop screenshots miss clipped modals, tiny tap targets, horizontal scrollbars, and invisible keyboard focus states.',
        wrong: `git push -u origin feature/pricing-landing  # never tested at 360px or with Tab/Escape`,
        right: `# Verified 360px, 768px, 1280px, dark mode, Tab/Shift+Tab, Enter & Escape first
git push -u origin feature/pricing-landing`,
        language: 'bash',
        fix: 'Always run the full viewport + keyboard QA checklist before pushing and attach findings to your PR summary.',
      },
    ],
    recap: [
      'Plan semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) and create a feature branch before writing code.',
      'Combine mobile-first `grid-cols-1 md:grid-cols-3 gap-6` with `flex flex-col` + `mt-auto` so pricing buttons align cleanly on one baseline.',
      'Use `@theme` tokens and `@custom-variant dark` so brand colors and dark mode stay centralized in CSS.',
      'Build accessible modals with native `<dialog>`, `showModal()`, `close()`, `aria-labelledby`, `m-auto`, and `w-[90vw] max-w-md`.',
      'Verify `360px`, `768px`, and `1280px` plus full keyboard navigation (`Tab`, `Enter`, `Escape`) before resolving conflicts and shipping via Pull Request.',
    ],
    tasks: [
      {
        title: 'Task 1: Build & QA the Complete PulseBoard Landing Page',
        prompt:
          'Assemble the PulseBoard landing page inside your Vite + Tailwind v4 project on a `feature/pricing-landing` branch and pass every item of the responsive and keyboard QA checklist.',
        steps: [
          'Run `git switch -c feature/pricing-landing`, add `@theme` tokens and `@custom-variant dark` in `src/index.css`, and build the semantic HTML sections.',
          'Implement the `grid-cols-1 md:grid-cols-3` pricing grid with `flex flex-col`, `mt-auto` buttons, `tabular-nums`, and highlighted Pro card.',
          'Add the `<dialog>` upgrade modal with `aria-labelledby`, `m-auto w-[90vw] max-w-md`, `<form method="dialog">`, and the `showModal()`/`close()` script.',
          'Test in DevTools at `360px`, `768px`, and `1280px` (both light and `.dark`), then tab through every button, open the modal with `Enter`, and close it with `Escape`.',
        ],
        expected:
          'Zero horizontal scroll at any tested width, razor-straight pricing button alignment on tablet/laptop, centered responsive modal on `360px` phones, and crisp `focus-visible:` outlines everywhere.',
        reference: {
          label: 'Quick Console Overflow Verification',
          language: 'js',
          source: `// Paste in DevTools Console at 360px, 768px, and 1280px:
console.log({
  viewport: window.innerWidth,
  content: document.documentElement.scrollWidth,
  overflowFree: document.documentElement.scrollWidth <= window.innerWidth,
})`,
          note: '`overflowFree` should print `true` at every single tested width—including while `<dialog>` is open!',
        },
      },
      {
        title: 'Task 2: Simulate a Conflict & Ship a Clean Pull Request',
        prompt:
          'Complete the Phase 1 workflow by simulating a concurrent edit to the footer on `main`, resolving the merge conflict cleanly on your feature branch, and writing a crisp PR description.',
        steps: [
          'Commit your finished landing page cleanly on `feature/pricing-landing`.',
          'Switch to `main`, edit the `<footer>` copyright line slightly, commit, then switch back to `feature/pricing-landing` and run `git merge main`.',
          'Resolve the conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`) keeping both updates, re-verify the page in your browser, stage, and commit the merge.',
          'Push with `git push -u origin feature/pricing-landing` (or write your PR checklist locally if working offline) documenting the 3 tested widths and keyboard checks.',
        ],
        expected:
          'Zero conflict markers remain, `git log --oneline --graph` shows a clean merge commit joining `main` into `feature/pricing-landing`, and the PR summary explains what changed and how it was tested.',
        reference: {
          label: 'Reference Conflict Simulation & PR Checklist',
          language: 'bash',
          source: `git switch main
# Edit <footer> line slightly in index.html
git add index.html && git commit -m "Update footer copyright wording on main"

git switch feature/pricing-landing
git merge main
# Resolve conflict markers cleanly -> verify in browser -> remove <<<, ===, >>>
git add index.html
git commit -m "Merge main and resolve footer conflict"
git push -u origin feature/pricing-landing`,
          note: 'Congratulations—shipping a responsive, accessible, conflict-resolved PR marks the exact milestone real junior developers hit in their first sprint!',
        },
      },
    ],
    questions: [
      {
        question:
          'Why should an upgrade modal open with `dialog.showModal()` instead of `dialog.show()`?',
        options: [
          '`showModal()` automatically fetches pricing plans from a database.',
          '`showModal()` places the dialog in the top layer with a dimmed `::backdrop`, makes background content inert, traps focus inside, and lets `Escape` close it.',
          '`show()` does not work on desktop browsers.',
          '`showModal()` turns `<dialog>` into a permanent page sidebar.',
        ],
        correct: 1,
        explanation:
          'Calling `showModal()` activates every built-in modal accessibility feature—top layer stacking, `::backdrop`, background inertness, focus return on close, and native `Escape` dismissal—without fragile custom overlay scripts.',
      },
      {
        question:
          'Why is `w-[90vw] max-w-md` used on the `<dialog>` instead of a fixed `w-[480px]`?',
        options: [
          'It keeps the modal comfortably bounded inside `360px` phones (`324px` wide with margin) while capping width neatly at `448px` on tablets and laptops.',
          'Fixed pixel widths cannot be centered with `m-auto`.',
          '`max-w-md` disables dark mode inside modals.',
          'Tailwind v4 forbids pixel units inside `<dialog>`.',
        ],
        correct: 0,
        explanation:
          'A rigid `480px` modal overflows and clips sideways on `360px` mobile screens. Pairing `w-[90vw]` with `max-w-md` guarantees generous breathing room on small phones and a readable line length on large desktops.',
      },
      {
        question:
          'Inside a 3-column CSS Grid pricing row where Starter has 3 bullets and Pro has 5 bullets, which Tailwind pairing keeps all three "Choose Plan" buttons aligned on the exact bottom edge?',
        options: [
          'Adding `float-right` on each button.',
          'Adding `flex flex-col` on each pricing `<article>` card and `mt-auto` on the button.',
          'Adding `hidden md:block` on the extra bullet points.',
          'Using `position: fixed; bottom: 0;` on all three buttons.',
        ],
        correct: 1,
        explanation:
          'CSS Grid stretches equal-row cards to match the tallest card height automatically. Turning each card into a vertical Flex container (`flex flex-col`) and placing `mt-auto` on its CTA button absorbs extra vertical space above the button so all three align cleanly along the bottom.',
      },
    ],
    xray: 'git',
    xrayNote:
      'Use the Git X-Ray to trace `feature/pricing-landing` branching off `main`, integrating `main` via conflict resolution, and landing cleanly as a Pull Request.',
    nextPreview:
      'Phase 1 complete—amazing work! Up next in Phase 2, Day 17: **JavaScript Fundamentals**. You built rock-solid structure, layout, tokens, accessibility, and Git habits; now you will bring that tiny `<script>` preview to life with variables, types, functions, events, and DOM manipulation!',
  },
]

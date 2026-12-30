import type { HandbookChapter } from '../types'

export const cssPart2: HandbookChapter[] = [
  {
    slug: 'css-display-property',
    order: 27,
    part: 'css',
    title: 'The Display Property in CSS',
    pages: 'pp. 84–87',
    summary: 'Control how elements flow and occupy space using block, inline, inline-block, none, plus an intro to flex and grid.',
    relatedDays: [7, 8],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Explain how `display` shapes document flow, line breaks, and box sizing.',
      'Choose accurately between `block`, `inline`, `inline-block`, and `none`.',
      'Recognize when modern layout modes (`flex` and `grid`) are a better fit.',
      'Convert inline links into properly padded, clickable navigation items.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Every HTML element starts with a default layout behavior: some claim an entire horizontal row, while others sit comfortably inside a sentence. The CSS `display` property lets you override that default so you decide whether an element stacks vertically, flows inline, accepts explicit dimensions, acts as a layout container, or disappears altogether.',
      },
      { type: 'h3', text: 'Comparing Core Display Values' },
      {
        type: 'table',
        columns: ['Value', 'Starts new line?', 'Respects `width` / `height`?', 'Vertical `margin`', 'Takes up space?'],
        rows: [
          ['`block`', 'Yes', 'Yes', 'Works', 'Yes'],
          ['`inline`', 'No', 'No', 'Ignored', 'Yes'],
          ['`inline-block`', 'No', 'Yes', 'Works', 'Yes'],
          ['`none`', '—', '—', '—', 'No (removed from layout)'],
          ['`flex`', 'Yes (block-level container)', 'Yes', 'Works', 'Yes (1D children)'],
          ['`grid`', 'Yes (block-level container)', 'Yes', 'Works', 'Yes (2D children)'],
        ],
      },
      { type: 'h3', text: 'Common Display Values' },
      { type: 'h4', text: '1. `block`' },
      {
        type: 'list',
        items: [
          'Stretches across the **full available width** of its parent container by default.',
          'Always starts on a **new line** and pushes following elements onto the next line.',
          'Fully respects `width`, `height`, `padding`, and `margin` on all four sides.',
        ],
      },
      {
        type: 'p',
        text: 'Natural block elements include `<div>`, `<p>`, `<h1>`–`<h6>`, `<section>`, `<article>`, and `<nav>`.',
      },
      {
        type: 'code',
        label: 'Block layout',
        language: 'css',
        source: `.block-box {
  display: block;
  width: 220px;
  padding: 10px 14px;
  margin-bottom: 10px;
  background: #dce7ff;
  border-radius: 6px;
}`,
        output: 'Two labeled boxes stack vertically on separate rows, even though each is narrower than the preview.',
        explanation: 'A `block` element always claims its own line. Setting `width: 220px` shrinks the visible box, while its block break keeps the next sibling underneath it.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="block-box">First block element</div>
<div class="block-box">Second block element</div>`,
          css: `.block-box {
  display: block;
  width: 220px;
  padding: 10px 14px;
  margin-bottom: 10px;
  background: #dce7ff;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '2. `inline`' },
      {
        type: 'list',
        items: [
          'Takes up **only the width its content needs**.',
          'Flows **side by side** inside the same line with neighboring text and inline elements.',
          'Ignores `width`, `height`, `margin-top`, and `margin-bottom`. Horizontal padding and margin still apply normally.',
        ],
      },
      {
        type: 'p',
        text: 'Natural inline elements include `<span>`, `<a>`, `<strong>`, and `<em>`.',
      },
      {
        type: 'code',
        label: 'Inline flow',
        language: 'css',
        source: `span.tag {
  display: inline;
  width: 200px; /* ignored on inline */
  padding: 2px 6px;
  background: #e2f7ed;
  border-radius: 4px;
}`,
        output: 'The highlighted tag stays smoothly inside the paragraph sentence and hugs its text width.',
        explanation: 'Because `display: inline` follows text flow, the declared `width: 200px` has no effect. Only horizontal spacing and content size determine how wide the element becomes.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>CSS <span class="tag">inline</span> elements stay right inside the sentence without forcing a break.</p>`,
          css: `body {
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}
span.tag {
  display: inline;
  width: 200px; /* ignored on inline */
  padding: 2px 6px;
  background: #e2f7ed;
  color: #04754c;
  font-weight: 600;
  border-radius: 4px;
}`,
        },
      },
      {
        type: 'note',
        label: 'Watch out for vertical padding on inline elements',
        text: 'Top and bottom `padding` on an `inline` element **does** paint a background behind the element, but it does **not** push surrounding lines of text apart. Switch to `inline-block` whenever vertical spacing needs to affect layout.',
      },
      { type: 'h4', text: '3. `inline-block`' },
      {
        type: 'list',
        items: [
          'Sits **on the same line** alongside sibling elements without forcing a line break.',
          'Honors `width`, `height`, vertical `margin`, and vertical `padding` just like a block element.',
        ],
      },
      {
        type: 'code',
        label: 'Inline-block buttons',
        language: 'css',
        source: `.action-btn {
  display: inline-block;
  width: 150px;
  height: 40px;
  line-height: 40px;
  margin: 6px 8px 6px 0;
  text-align: center;
  background: #235beb;
  color: #fff;
  text-decoration: none;
  border-radius: 6px;
}`,
        output: 'Two equal-sized 150×40px blue buttons sit side by side on the same row.',
        explanation: '`inline-block` combines inline flow with full box-model sizing, making it handy for button links, badges, and compact cards when Flexbox is unnecessary.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<a href="#save" class="action-btn">Save Draft</a>
<a href="#publish" class="action-btn">Publish</a>`,
          css: `.action-btn {
  display: inline-block;
  width: 150px;
  height: 40px;
  line-height: 40px;
  margin: 6px 8px 6px 0;
  text-align: center;
  background: #235beb;
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  border-radius: 6px;
}`,
        },
      },
      { type: 'h4', text: '4. `none`' },
      {
        type: 'list',
        items: [
          'Removes the element from the visual page and layout tree completely.',
          'Takes up **zero space** — surrounding elements slide in as though it were not there.',
          'Commonly toggled with JavaScript or media queries to show and hide alerts, menus, or modals.',
        ],
      },
      {
        type: 'code',
        label: 'Hiding an element with display: none',
        language: 'css',
        source: `.alert {
  display: none;
  padding: 10px 14px;
  background: #fff0f1;
  color: #9e1c28;
  border: 1px solid #f5c2c7;
  border-radius: 6px;
}`,
        output: 'Only the paragraph before and after the alert appear; the hidden `.alert` leaves no empty gap.',
        explanation: 'Use `display: none` when an element should vanish from both sight and layout flow. (Comment out `display: none;` in the runner to reveal the alert box.)',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>Above the hidden alert.</p>
<div class="alert">Warning: hidden with display: none</div>
<p>Directly below — notice there is no gap!</p>`,
          css: `body { font-family: system-ui, sans-serif; }
.alert {
  display: none;
  padding: 10px 14px;
  background: #fff0f1;
  color: #9e1c28;
  border: 1px solid #f5c2c7;
  border-radius: 6px;
}`,
        },
      },
      {
        type: 'tip',
        label: '`display: none` vs `visibility: hidden`',
        items: [
          '`display: none` removes the element from layout and hides it from assistive tech (screen readers).',
          '`visibility: hidden` makes the element invisible while **keeping its empty box space** in the page flow.',
        ],
      },
      { type: 'h4', text: '5. `flex` and `grid` (Modern Layout Containers)' },
      {
        type: 'list',
        items: [
          '`display: flex` activates **one-dimensional** Flexbox layout (aligning items along a single row or column).',
          '`display: grid` activates **two-dimensional** Grid layout (controlling rows and columns together).',
        ],
      },
      {
        type: 'code',
        label: 'Quick preview of flex and grid',
        language: 'css',
        source: `.flex-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}

.grid-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.chip {
  padding: 10px;
  background: #eef4ff;
  border: 1px solid #b6ccfe;
  border-radius: 6px;
  text-align: center;
}`,
        output: 'Top row shows three flex items flowing horizontally; bottom section shows two equal-width grid columns.',
        explanation: 'Both `flex` and `grid` change how an element arranges its **direct children**, which you will explore deeply in the upcoming Flexbox and Grid topics.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="flex-row">
  <div class="chip">Flex 1</div>
  <div class="chip">Flex 2</div>
  <div class="chip">Flex 3</div>
</div>
<div class="grid-two">
  <div class="chip">Grid Col 1</div>
  <div class="chip">Grid Col 2</div>
</div>`,
          css: `.flex-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;
}
.grid-two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}
.chip {
  padding: 10px;
  background: #eef4ff;
  border: 1px solid #b6ccfe;
  border-radius: 6px;
  text-align: center;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Visual Side-by-Side Example' },
      {
        type: 'code',
        label: 'Side-by-side inline-block boxes',
        language: 'html',
        source: `<div style="display: inline-block; width: 100px; padding: 12px; background: lightgray;">
  Box 1
</div>
<div style="display: inline-block; width: 100px; padding: 12px; background: lightblue;">
  Box 2
</div>`,
        output: 'Box 1 (gray) and Box 2 (light blue) sit next to each other with fixed 100px widths.',
        explanation: 'Even though `<div>` defaults to `block`, overriding it with `display: inline-block` puts both boxes on one row while honoring their explicit widths.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<div style="display: inline-block; width: 100px; padding: 12px; background: lightgray;">
  Box 1
</div>
<div style="display: inline-block; width: 100px; padding: 12px; background: lightblue;">
  Box 2
</div>`,
          css: `body { font-family: system-ui, sans-serif; }`,
        },
      },
      { type: 'h3', text: 'Changing Display in Practice' },
      {
        type: 'code',
        label: 'Navigation links with inline-block',
        language: 'css',
        source: `nav {
  display: block;
  background: #eef4ff;
  padding: 6px 10px;
  border-radius: 8px;
}

nav a {
  display: inline-block;
  padding: 10px 14px;
  color: #235beb;
  text-decoration: none;
  font-weight: 600;
}`,
        output: 'A clean horizontal navigation bar with spacious, easy-to-click links inside a full-width container.',
        explanation: 'Anchor tags (`<a>`) default to `inline`, so adding `display: inline-block` gives every link a solid, padded hit target without pushing links onto separate lines.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<nav>
  <a href="#home">Home</a>
  <a href="#docs">Docs</a>
  <a href="#pricing">Pricing</a>
</nav>`,
          css: `nav {
  display: block;
  background: #eef4ff;
  padding: 6px 10px;
  border-radius: 8px;
}
nav a {
  display: inline-block;
  padding: 10px 14px;
  color: #235beb;
  text-decoration: none;
  font-weight: 600;
}
nav a:hover {
  background: #dce7ff;
  border-radius: 6px;
}`,
        },
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `span.pill {\n  width: 140px;\n  height: 40px;\n  margin-top: 20px;\n}`,
        right: `span.pill {\n  display: inline-block;\n  width: 140px;\n  height: 40px;\n  margin-top: 20px;\n}`,
        why: '`<span>` defaults to `display: inline`, which ignores `width`, `height`, and vertical margins. Switching to `inline-block` activates all box dimensions while keeping it inline.',
      },
      {
        language: 'css',
        wrong: `.hidden-banner {\n  visibility: hidden;\n}`,
        right: `.hidden-banner {\n  display: none;\n}`,
        why: 'When you want a closed banner or alert to collapse completely instead of leaving an awkward blank hole on the page, use `display: none`.',
      },
    ],
    bestPractices: [
      'Give navigation `<a>` links `display: inline-block` (or `flex`) with generous padding so they are easy to click on mobile screens.',
      'Reach for `display: flex` or `display: grid` for multi-column layouts instead of fighting whitespace gaps between `inline-block` boxes.',
      'Keep structural elements semantic (`<nav>`, `<section>`, `<article>`) and adjust their visual flow with CSS `display` rather than swapping them for `<div>` or `<span>`.',
      'Toggle a utility class containing `display: none` instead of hardcoding inline styles when hiding components dynamically.',
    ],
    practice: [
      {
        title: 'Build a Status Pill Bar',
        language: 'css',
        prompt: 'Style three `<span>` elements (`All`, `Active`, `Completed`) so they sit on a single row, each with a fixed `width: 96px`, centered text, vertical padding of `8px`, and `margin-right: 8px`.',
        hint: 'Change the `<span>` display mode so it stays inline while honoring `width` and vertical padding.',
        solution: `.pill {\n  display: inline-block;\n  width: 96px;\n  padding: 8px 0;\n  margin-right: 8px;\n  text-align: center;\n  background: #eef4ff;\n  color: #235beb;\n  border-radius: 999px;\n  font-weight: 600;\n}`,
      },
      {
        title: 'Collapse an Optional Notice',
        language: 'css',
        prompt: 'Write a CSS rule for `.notice.is-hidden` that completely removes the notice from layout flow without leaving whitespace.',
        hint: 'Compare `visibility: hidden` against the `display` value that removes the box completely.',
        solution: `.notice.is-hidden {\n  display: none;\n}`,
      },
    ],
    quiz: [
      {
        question: 'Which `display` value lets an element sit beside siblings AND still respect `width`, `height`, and `margin-top`?',
        options: ['`inline`', '`block`', '`inline-block`', '`none`'],
        correct: 2,
        explanation: '`inline-block` stays within the horizontal line flow like `inline`, while honoring explicit box dimensions and vertical margins like `block`.',
      },
      {
        question: 'How does `display: none` differ from `visibility: hidden`?',
        options: [
          '`display: none` only hides text color',
          '`display: none` removes the element from layout so it occupies no space',
          '`visibility: hidden` deletes the HTML element from the DOM',
          'Both behave identically in every browser',
        ],
        correct: 1,
        explanation: '`display: none` takes the element out of layout completely, whereas `visibility: hidden` hides it visually while reserving its empty box space.',
      },
    ],
    revisionNotes: [
      '`block`: starts on a new line, spans full container width, honors all box-model properties.',
      '`inline`: shares a line, hugs content width, ignores `width`, `height`, and vertical `margin`.',
      '`inline-block`: shares a line while honoring `width`, `height`, and vertical spacing.',
      '`none`: removes the element from visual rendering and collapses its space to zero.',
      '`flex` and `grid` turn a parent container into a 1D or 2D modern layout system.',
    ],
    sandbox: {
      title: 'Test block, inline-block & none',
      description: 'Change display: inline-block to block, inline, or none to watch the boxes and nav links reflow live.',
      mode: 'web',
      defaultTab: 'css',
      html: `<nav>
  <a href="#home">Home</a>
  <a href="#about">About</a>
  <a href="#contact">Contact</a>
</nav>
<hr>
<div class="box one">Box 1</div>
<div class="box two">Box 2</div>
<div class="alert">Hidden with display: none</div>
<p>Try commenting out <code>display: none</code> on <code>.alert</code>.</p>`,
      css: `nav { display: block; background: #eef4ff; padding: 6px; border-radius: 8px; }
nav a { display: inline-block; padding: 10px 14px; color: #235beb; font-weight: 600; text-decoration: none; }
.box { display: inline-block; width: 110px; padding: 14px; margin-top: 8px; text-align: center; font-weight: 600; border-radius: 6px; }
.one { background: lightgray; }
.two { background: lightblue; }
.alert { display: none; margin-top: 10px; background: #fff0f1; color: #9e1c28; padding: 8px 12px; border-radius: 6px; }`,
    },
  },
  {
    slug: 'positioning-in-css',
    order: 28,
    part: 'css',
    title: 'Positioning in CSS',
    pages: 'pp. 88–91',
    summary: 'Place elements precisely with static, relative, absolute, fixed, sticky, offset properties (top/right/bottom/left), and z-index stacking.',
    relatedDays: [9],
    difficulty: 'Beginner',
    readMinutes: 8,
    objectives: [
      'Contrast all five `position` modes (`static`, `relative`, `absolute`, `fixed`, `sticky`).',
      'Create a positioning context with `position: relative` for `absolute` children.',
      'Apply offset properties (`top`, `right`, `bottom`, `left`) intentionally.',
      'Control overlapping layer order cleanly with `z-index`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'By default, browsers stack blocks top to bottom and flow inline content left to right. CSS `position` lets you step outside that normal flow—nudge an element slightly, pin a badge in a card corner, lock a floating action button to the viewport, or keep a section heading visible as the user scrolls.',
      },
      { type: 'h3', text: 'Overview of `position` Values' },
      {
        type: 'table',
        columns: ['Value', 'In normal flow?', 'Positioned relative to', 'Scrolls with page?'],
        rows: [
          ['`static`', 'Yes (default)', 'Normal document flow (ignores offsets)', 'Yes'],
          ['`relative`', 'Yes (original slot reserved)', 'Its own normal position', 'Yes'],
          ['`absolute`', 'No (removed from flow)', 'Nearest positioned ancestor (or `<html>`)', 'Yes'],
          ['`fixed`', 'No (removed from flow)', 'The browser viewport', 'No (stays pinned)'],
          ['`sticky`', 'Yes until threshold', 'Nearest scrolling ancestor', 'Sticks at offset threshold'],
        ],
      },
      { type: 'h4', text: '1. `static` (Default)' },
      {
        type: 'p',
        text: 'Every element starts with `position: static`. Offset rules such as `top`, `right`, `bottom`, `left`, and `z-index` have no effect on static elements.',
      },
      {
        type: 'code',
        label: 'Static default',
        language: 'css',
        source: `.box {
  position: static;
  top: 40px;  /* ignored */
  left: 60px; /* ignored */
  padding: 12px 16px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
}`,
        output: 'The box sits right at the normal top-left edge; top: 40px and left: 60px do nothing.',
        explanation: 'Offsets only activate when `position` is changed to `relative`, `absolute`, `fixed`, or `sticky`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="box">Static box (offsets ignored)</div>`,
          css: `.box {
  position: static;
  top: 40px;  /* ignored */
  left: 60px; /* ignored */
  padding: 12px 16px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '2. `relative`' },
      {
        type: 'p',
        text: 'Moves an element **relative to its own default slot**, while preserving its original empty space in the document flow so neighboring elements do not jump upward.',
      },
      {
        type: 'code',
        label: 'Relative offset',
        language: 'css',
        source: `.box {
  position: relative;
  top: 20px;
  left: 16px;
  padding: 12px;
  background: #ffe4b5;
  border-radius: 6px;
}`,
        output: 'The amber box shifts 20px down and 16px right while the dashed outline / following box stays anchored to normal flow.',
        explanation: 'Besides minor visual nudges, `position: relative` is most frequently used on a **parent container** to establish a coordinate box for `position: absolute` children.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="box">Shifted with position: relative</div>
<div class="sibling">Next element keeps its normal slot</div>`,
          css: `.box {
  position: relative;
  top: 20px;
  left: 16px;
  padding: 12px;
  background: #ffe4b5;
  border: 1px solid #d97706;
  border-radius: 6px;
  font-weight: 600;
}
.sibling {
  margin-top: 8px;
  padding: 12px;
  background: #f3f5f8;
  border-radius: 6px;
}`,
        },
      },
      { type: 'h4', text: '3. `absolute`' },
      {
        type: 'list',
        items: [
          'Pulls the element **out of normal document flow** (siblings collapse into its old space).',
          'Positions it relative to the **closest ancestor whose `position` is not `static`**.',
          'If no ancestor is positioned, it falls back to the initial containing block (`<html>`).',
        ],
      },
      {
        type: 'code',
        label: 'Badge pinned inside a card',
        language: 'css',
        source: `.parent {
  position: relative;
  padding: 24px 18px;
  background: #eef4ff;
  border: 2px dashed #235beb;
  border-radius: 8px;
}

.child {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 10px;
  background: #04754c;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  border-radius: 999px;
}`,
        output: 'A green "NEW" badge pins neatly inside the top-right corner of the blue card.',
        explanation: 'Removing `position: relative` from `.parent` would send `.child` flying up to the corner of the entire preview viewport instead of staying inside the card.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="parent">
  Product Card (relative parent)
  <span class="child">NEW</span>
</div>`,
          css: `.parent {
  position: relative;
  padding: 24px 18px;
  background: #eef4ff;
  border: 2px dashed #235beb;
  border-radius: 8px;
  font-weight: 600;
}
.child {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 10px;
  background: #04754c;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  border-radius: 999px;
}`,
        },
      },
      { type: 'h4', text: '4. `fixed`' },
      {
        type: 'list',
        items: [
          'Anchors the element directly to the **browser viewport**, independent of scrolling.',
          'Ideal for persistent top navigation banners, chat widgets, floating action buttons, or back-to-top links.',
        ],
      },
      {
        type: 'code',
        label: 'Fixed top banner',
        language: 'css',
        source: `.banner {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  padding: 10px 14px;
  background: #235beb;
  color: #fff;
  font-weight: 600;
}

.content {
  padding-top: 52px; /* avoid hiding behind banner */
}`,
        output: 'The blue banner stays glued to the top edge of the preview window even when you scroll down.',
        explanation: 'Because `fixed` lifts the banner out of flow, add matching `padding-top` to the content underneath so the first lines are not covered.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="banner">Fixed banner — scroll down!</div>
<div class="content">
  <p>Line 1: starts below the banner because of padding-top.</p>
  <p style="height: 280px; color: #636d7e;">Scroll inside this frame to verify the banner never moves.</p>
  <p>Bottom of demo content.</p>
</div>`,
          css: `body { margin: 0; font-family: system-ui, sans-serif; }
.banner {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  padding: 10px 14px;
  background: #235beb;
  color: #fff;
  font-weight: 600;
  box-sizing: border-box;
}
.content {
  padding: 52px 14px 16px;
}`,
        },
      },
      { type: 'h4', text: '5. `sticky`' },
      {
        type: 'p',
        text: '`sticky` is a hybrid of `relative` and `fixed`: it scrolls normally until it reaches a threshold offset (such as `top: 0`), then clings in place until its parent container scrolls away. Sticky headers, table titles, and sidebars rely on this behavior.',
      },
      {
        type: 'code',
        label: 'Sticky section heading',
        language: 'css',
        source: `.heading {
  position: sticky;
  top: 0;
  padding: 8px 12px;
  background: #fff;
  border-bottom: 2px solid #235beb;
  font-weight: 700;
}`,
        output: 'The heading scrolls up with its section, then sticks flush to the top edge while the paragraphs glide beneath it.',
        explanation: 'Always specify at least one inset (typically `top: 0`) and a solid `background` on sticky headings so scrolling text underneath stays legible.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p style="padding: 8px 12px; color: #636d7e;">Scroll down slightly to engage the sticky heading…</p>
<section>
  <div class="heading">Sticky Section Header</div>
  <p style="padding: 12px; height: 260px;">Notice how the header hugs top: 0 once you scroll past it, then releases when the section ends.</p>
</section>
<p style="padding: 12px; height: 140px; background: #f3f5f8;">Next section below.</p>`,
          css: `body { margin: 0; font-family: system-ui, sans-serif; }
.heading {
  position: sticky;
  top: 0;
  padding: 8px 12px;
  background: #fff;
  border-bottom: 2px solid #235beb;
  font-weight: 700;
}`,
        },
      },
      {
        type: 'warning',
        label: 'Why sticky sometimes stops working',
        text: 'Putting `overflow: hidden`, `overflow: auto`, or `overflow: scroll` on an ancestor can clip or trap a `sticky` element. If you only need horizontal clipping, use `overflow-x: clip` instead.',
      },
      { type: 'h3', text: 'Offset Properties: `top`, `right`, `bottom`, `left`' },
      {
        type: 'p',
        text: 'These four inset offsets define the distance from the relevant edge of the element’s positioning context. They only take effect on `relative`, `absolute`, `fixed`, or `sticky` elements.',
      },
      {
        type: 'code',
        label: 'Positioning with top and left',
        language: 'css',
        source: `.stage {
  position: relative;
  height: 110px;
  background: #f3f5f8;
  border-radius: 8px;
}

.box {
  position: absolute;
  top: 28px;
  left: 80px;
  padding: 10px 14px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 6px;
}`,
        output: 'The blue box sits exactly 28px down from the top and 80px in from the left inside the gray stage.',
        explanation: 'You can also combine `top` + `bottom` (or `left` + `right`) without a fixed width/height to stretch an `absolute` or `fixed` element between two edges.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="stage">
  <div class="box">top: 28px; left: 80px;</div>
</div>`,
          css: `.stage {
  position: relative;
  height: 110px;
  background: #f3f5f8;
  border-radius: 8px;
}
.box {
  position: absolute;
  top: 28px;
  left: 80px;
  padding: 10px 14px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Stacking Order with `z-index`' },
      {
        type: 'p',
        text: 'When positioned elements overlap, `z-index` controls which layer paints in front. Higher integer values stack **above** lower ones (negative values push layers behind).',
      },
      {
        type: 'code',
        label: 'Layering with z-index',
        language: 'css',
        source: `.back-card {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
}

.modal {
  position: absolute;
  top: 22px;
  left: 48px;
  z-index: 100;
}`,
        output: 'The blue `.modal` panel cleanly overlaps the front of the amber `.back-card`.',
        explanation: 'Even though `.modal` sits on top naturally in source order, changing `.back-card` to `z-index: 200` will immediately pull it forward.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="layers">
  <div class="card back-card">z-index: 1</div>
  <div class="card modal">z-index: 100 (modal)</div>
</div>`,
          css: `.layers {
  position: relative;
  height: 96px;
}
.card {
  width: 170px;
  padding: 14px;
  border-radius: 8px;
  font-weight: 600;
}
.back-card {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 1;
  background: #ffe4b5;
  border: 2px solid #d97706;
}
.modal {
  position: absolute;
  top: 26px;
  left: 56px;
  z-index: 100;
  background: #dce7ff;
  border: 2px solid #235beb;
}`,
        },
      },
      {
        type: 'note',
        label: 'Stacking contexts matter',
        text: '`z-index` compares siblings inside the **same stacking context**. A child with `z-index: 9999` still cannot rise above an outside sibling if its parent created a lower stacking context (e.g., via `position: relative; z-index: 1;`).',
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `.card {\n  padding: 20px;\n}\n.card .badge {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}`,
        right: `.card {\n  position: relative;\n  padding: 20px;\n}\n.card .badge {\n  position: absolute;\n  top: 8px;\n  right: 8px;\n}`,
        why: 'Without `position: relative` on `.card`, the `.badge` skips right past it and pins to the corner of the entire viewport (or another positioned ancestor).',
      },
      {
        language: 'css',
        wrong: `.section-title {\n  position: sticky;\n  background: #fff;\n}`,
        right: `.section-title {\n  position: sticky;\n  top: 0;\n  background: #fff;\n}`,
        why: 'A `sticky` element will never stick unless you provide a threshold inset like `top: 0` or `bottom: 0`.',
      },
    ],
    bestPractices: [
      'Reserve `absolute` and `fixed` for overlays, badges, popovers, and persistent controls — use Flexbox or Grid for main page layout.',
      'Always add matching `padding-top` or `margin-top` when placing a `fixed` header so page text is not hidden beneath it.',
      'Use a small, predictable `z-index` scale (e.g., `10` header, `100` dropdown, `1000` modal) instead of arbitrary values like `999999`.',
      'Give `sticky` headers an opaque background so scrolled content never bleeds behind the text.',
    ],
    practice: [
      {
        title: 'Pin a Notification Dot on an Avatar',
        language: 'css',
        prompt: 'Position `.dot` (a `12px × 12px` green circle) flush in the bottom-right corner of `.avatar` (`48px × 48px`).',
        hint: 'Make `.avatar` the positioning context, then offset `.dot` using `bottom` and `right`.',
        solution: `.avatar {\n  position: relative;\n  width: 48px;\n  height: 48px;\n  border-radius: 50%;\n  background: #dce7ff;\n}\n\n.dot {\n  position: absolute;\n  bottom: 2px;\n  right: 2px;\n  width: 12px;\n  height: 12px;\n  border-radius: 50%;\n  background: #16a34a;\n  border: 2px solid #fff;\n}`,
      },
      {
        title: 'Keep a Floating Back-to-Top Button Visible',
        language: 'css',
        prompt: 'Write CSS so `.to-top` stays anchored `20px` from the bottom-right corner of the viewport while scrolling, layered above normal content.',
        hint: 'Viewport-pinned elements use `position: fixed` plus `bottom`, `right`, and `z-index`.',
        solution: `.to-top {\n  position: fixed;\n  bottom: 20px;\n  right: 20px;\n  z-index: 50;\n  padding: 10px 14px;\n  border-radius: 999px;\n  background: #235beb;\n  color: #fff;\n}`,
      },
    ],
    quiz: [
      {
        question: 'An element has `position: absolute; top: 0; right: 0;`, and its direct parent has `position: static`. Where does it anchor?',
        options: [
          'The top-right corner of its direct parent',
          'Its normal position in the text flow',
          'The nearest positioned ancestor, or `<html>` if none exists',
          'Nowhere — offsets are ignored',
        ],
        correct: 2,
        explanation: 'An `absolute` element walks up the DOM tree looking for the first ancestor with `position` other than `static`. If none is found, it anchors to the initial containing block (`<html>`).',
      },
      {
        question: 'Which property must be paired with `position: sticky` for it to actually stick on scroll?',
        options: ['`display: block`', 'At least one inset such as `top: 0`', '`z-index: 100`', '`float: left`'],
        correct: 1,
        explanation: 'Without an inset threshold (`top`, `right`, `bottom`, or `left`), the browser never knows where the element should stop scrolling and stick.',
      },
    ],
    revisionNotes: [
      '`static` is the default flow and ignores `top`, `right`, `bottom`, `left`, and `z-index`.',
      '`relative` shifts visually while keeping its original space and sets a coordinate box for `absolute` children.',
      '`absolute` leaves flow and anchors to the closest non-static ancestor (or `<html>`).',
      '`fixed` stays pinned to the viewport; `sticky` toggles between scrolling and clinging at an inset threshold.',
      'Higher `z-index` values stack above lower ones within the same stacking context.',
    ],
    sandbox: {
      title: 'Relative, Absolute, Sticky & z-index Demo',
      description: 'Scroll inside the preview to watch the sticky bar hold at top: 0 while the badge pins to top-right!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="sticky-bar">Sticky header (scroll down!)</div>
<div class="parent">
  Relative parent container
  <span class="badge">NEW</span>
</div>
<div class="layer-wrap">
  <div class="box a">z-index: 1</div>
  <div class="box b">z-index: 2</div>
</div>
<p style="height: 360px; padding-top: 24px; color: #636d7e;">Keep scrolling to test sticky positioning…</p>`,
      css: `.sticky-bar { position: sticky; top: 0; background: #235beb; color: #fff; padding: 8px 12px; border-radius: 6px; font-weight: 600; z-index: 10; }
.parent { position: relative; margin-top: 14px; padding: 24px; background: #eef4ff; border: 2px dashed #235beb; border-radius: 8px; }
.badge { position: absolute; top: 8px; right: 8px; background: #04754c; color: #fff; font-size: 11px; padding: 3px 8px; border-radius: 99px; }
.layer-wrap { position: relative; height: 90px; margin-top: 16px; }
.box { position: absolute; width: 130px; height: 54px; padding: 8px; font-weight: 600; border-radius: 6px; }
.a { top: 0; left: 0; background: #ffe4b5; z-index: 1; }
.b { top: 24px; left: 50px; background: #dce7ff; border: 2px solid #235beb; z-index: 2; }`,
    },
  },
  {
    slug: 'flexbox-in-css',
    order: 29,
    part: 'css',
    title: 'Flexbox in CSS',
    pages: 'pp. 95–100',
    summary: 'Align, distribute, and wrap one-dimensional layouts using main/cross axes, flex-direction, justify-content, align-items, align-self, gap, and flex shorthand.',
    relatedDays: [8],
    difficulty: 'Intermediate',
    readMinutes: 10,
    objectives: [
      'Distinguish the main axis from the cross axis as `flex-direction` changes.',
      'Align and space flex items with `justify-content`, `align-items`, `align-self`, and `gap`.',
      'Wrap overflowing rows cleanly with `flex-wrap`.',
      'Control flexible growth and shrinking with `flex-grow`, `flex-shrink`, `flex-basis`, and `flex`.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**Flexbox** (Flexible Box Layout) is CSS’s go-to system for **one-dimensional** layouts—arranging items cleanly along either a single horizontal row or a single vertical column. It handles equal spacing, vertical centering, wrapping, and responsive resizing far more reliably than floats or inline-block hacks.',
      },
      { type: 'h3', text: 'Getting Started' },
      {
        type: 'p',
        text: 'Turn any parent element into a flex container with `display: flex`. Every **direct child** automatically becomes a flex item.',
      },
      {
        type: 'code',
        label: 'Activating Flexbox',
        language: 'css',
        source: `.container {
  display: flex;
  gap: 8px;
}

.item {
  padding: 12px 16px;
  background: #dce7ff;
  border-radius: 6px;
}`,
        output: 'All three child divs snap into a single horizontal row side by side.',
        explanation: 'Without `display: flex`, `<div>` elements stack vertically. Once turned into a flex container, direct children align along the horizontal main axis by default.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">Item A</div>
  <div class="item">Item B</div>
  <div class="item">Item C</div>
</div>`,
          css: `.container {
  display: flex;
  gap: 8px;
}
.item {
  padding: 12px 16px;
  background: #dce7ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Main Concepts' },
      {
        type: 'table',
        columns: ['Term', 'Meaning'],
        rows: [
          ['Main Axis', 'The primary flow direction (`row` runs left-to-right by default).'],
          ['Cross Axis', 'The axis perpendicular to the main axis (vertical when `row`).'],
          ['Flex Container', 'The parent element with `display: flex`.'],
          ['Flex Items', 'The direct children inside the flex container.'],
        ],
      },
      { type: 'diagram', id: 'flex-axes', caption: 'Main axis, cross axis, flex container, and flex items.' },
      { type: 'h3', text: 'Flex Direction' },
      {
        type: 'p',
        text: '`flex-direction` chooses the direction of the **main axis**: `row` (default), `row-reverse`, `column`, or `column-reverse`.',
      },
      {
        type: 'code',
        label: 'Changing flex-direction',
        language: 'css',
        source: `.container {
  display: flex;
  /* Try: row | row-reverse | column | column-reverse */
  flex-direction: row-reverse;
  gap: 8px;
}`,
        output: 'The numbered items appear in reverse horizontal order: 3, 2, 1 from left to right.',
        explanation: 'Switching to `column` rotates the main axis vertically—meaning `justify-content` now aligns vertically and `align-items` aligns horizontally.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
</div>`,
          css: `.container {
  display: flex;
  /* Try: row | row-reverse | column | column-reverse */
  flex-direction: row-reverse;
  gap: 8px;
  padding: 10px;
  background: #f3f5f8;
  border-radius: 8px;
}
.item {
  padding: 10px 18px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 700;
}`,
        },
      },
      { type: 'h3', text: 'Justify Content (Main Axis Alignment)' },
      {
        type: 'p',
        text: '`justify-content` distributes leftover space along the **main axis** (horizontally in a default `row`). Available values: `flex-start` (default), `flex-end`, `center`, `space-between`, `space-around`, and `space-evenly`.',
      },
      {
        type: 'code',
        label: 'Distributing items with justify-content',
        language: 'css',
        source: `.container {
  display: flex;
  /* Try: flex-start | flex-end | center | space-between | space-around | space-evenly */
  justify-content: space-between;
  padding: 10px;
  background: #f3f5f8;
  border-radius: 8px;
}`,
        output: 'Item 1 sits on the far left, Item 3 on the far right, and Item 2 rests centered with equal gaps between them.',
        explanation: '`space-between` puts zero space at the outer edges, while `space-evenly` makes every gap—including both edges—identical.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
</div>`,
          css: `.container {
  display: flex;
  /* Try: flex-start | flex-end | center | space-between | space-around | space-evenly */
  justify-content: space-between;
  padding: 10px;
  background: #f3f5f8;
  border-radius: 8px;
}
.item {
  padding: 10px 16px;
  background: #dce7ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 700;
}`,
        },
      },
      { type: 'diagram', id: 'flex-justify', caption: 'Visual comparison of justify-content options along the main axis.' },
      { type: 'h3', text: 'Align Items (Cross Axis Alignment)' },
      {
        type: 'p',
        text: '`align-items` aligns all children along the **cross axis** (vertically in a default `row`). Available values: `stretch` (default), `flex-start`, `flex-end`, `center`, and `baseline`.',
      },
      {
        type: 'code',
        label: 'Vertical centering with align-items',
        language: 'css',
        source: `.container {
  display: flex;
  /* Try: stretch | flex-start | flex-end | center | baseline */
  align-items: center;
  gap: 10px;
  height: 110px;
  padding: 10px;
  background: #f3f5f8;
  border-radius: 8px;
}`,
        output: 'Items of different heights line up perfectly along their vertical center inside the 110px container.',
        explanation: 'Without a cross-axis height taller than the items, `align-items` differences are hard to notice; setting `height: 110px` makes every value visually obvious.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">Short</div>
  <div class="item tall">Taller<br>Box</div>
  <div class="item">Mid</div>
</div>`,
          css: `.container {
  display: flex;
  /* Try: stretch | flex-start | flex-end | center | baseline */
  align-items: center;
  gap: 10px;
  height: 110px;
  padding: 10px;
  background: #f3f5f8;
  border-radius: 8px;
}
.item {
  padding: 8px 14px;
  background: #e2f7ed;
  border: 1px solid #04754c;
  border-radius: 6px;
  font-weight: 600;
}
.tall { padding: 18px 14px; }`,
        },
      },
      { type: 'diagram', id: 'flex-align', caption: 'Visual comparison of align-items options along the cross axis.' },
      { type: 'h3', text: 'Align Self' },
      {
        type: 'p',
        text: 'Use `align-self` on an **individual flex item** to override the container’s `align-items` value without affecting its siblings.',
      },
      {
        type: 'code',
        label: 'Overriding one item with align-self',
        language: 'css',
        source: `.container {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  height: 100px;
}

.item.special {
  align-self: flex-end;
}`,
        output: 'The first and third boxes stay pinned to the top edge while the middle green box drops to the bottom.',
        explanation: 'This is ideal for pinning a single call-to-action button or badge differently inside a shared flex row.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">Top</div>
  <div class="item special">align-self: flex-end</div>
  <div class="item">Top</div>
</div>`,
          css: `.container {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  height: 100px;
  padding: 8px;
  background: #f3f5f8;
  border-radius: 8px;
}
.item {
  padding: 8px 12px;
  background: #dce7ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}
.item.special {
  align-self: flex-end;
  background: #e2f7ed;
  border-color: #04754c;
}`,
        },
      },
      { type: 'h3', text: 'Flex Wrap' },
      {
        type: 'p',
        text: 'By default (`nowrap`), Flexbox squeezes every item onto one single line. Add `flex-wrap: wrap` (or `wrap-reverse`) so items drop gracefully onto the next line when space runs out.',
      },
      {
        type: 'code',
        label: 'Wrapping items across lines',
        language: 'css',
        source: `.container {
  display: flex;
  /* Try: nowrap | wrap | wrap-reverse */
  flex-wrap: wrap;
  gap: 8px;
}

.item {
  width: 110px;
  padding: 10px;
  text-align: center;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
}`,
        output: 'Items wrap cleanly onto multiple rows whenever the container cannot fit another 110px box.',
        explanation: 'Combining `flex-wrap: wrap` with `gap` creates fluid tag clouds, filter chips, and card rows without media queries.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">One</div>
  <div class="item">Two</div>
  <div class="item">Three</div>
  <div class="item">Four</div>
  <div class="item">Five</div>
</div>`,
          css: `.container {
  display: flex;
  /* Try: nowrap | wrap | wrap-reverse */
  flex-wrap: wrap;
  gap: 8px;
}
.item {
  width: 110px;
  padding: 10px;
  text-align: center;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Gap (Spacing Between Items)' },
      {
        type: 'p',
        text: '`gap` adds uniform space **between** flex items (and wrapped rows) without leaving extra outer margin on the first or last item.',
      },
      {
        type: 'code',
        label: 'Clean spacing with gap',
        language: 'css',
        source: `.container {
  display: flex;
  gap: 20px; /* row-gap and column-gap */
}`,
        output: 'Every pair of flex items is separated by an exact 20px gutter with zero leftover edge margin.',
        explanation: 'Using `gap` avoids writing fragile `margin-right` rules plus `:last-child { margin-right: 0 }`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">A</div>
  <div class="item">B</div>
  <div class="item">C</div>
</div>`,
          css: `.container {
  display: flex;
  gap: 20px;
  padding: 8px;
  background: #f3f5f8;
  border-radius: 8px;
}
.item {
  flex: 1;
  padding: 12px;
  background: #dce7ff;
  border-radius: 6px;
  text-align: center;
  font-weight: 700;
}`,
        },
      },
      { type: 'h3', text: 'Flex Grow, Shrink, and Basis' },
      {
        type: 'list',
        items: [
          '`flex-grow`: how much of the **remaining free space** an item should claim (`0` default; `1` shares free space equally).',
          '`flex-shrink`: how much an item may shrink when the container gets too tight (`1` default; `0` refuses to shrink).',
          '`flex-basis`: the **initial ideal size** of the item along the main axis before growing or shrinking.',
        ],
      },
      {
        type: 'code',
        label: 'Longhand grow, shrink, and basis',
        language: 'css',
        source: `.item {
  flex-grow: 1;       /* expand into extra space */
  flex-shrink: 1;     /* shrink if space is tight */
  flex-basis: 120px;  /* starting size */
}`,
        output: 'Each item starts around 120px, stretches equally to fill the row, and wraps if wrapped or shrinks if nowrap.',
        explanation: 'Setting `flex-grow: 2` on one item lets it claim **twice** the leftover space compared to siblings with `flex-grow: 1`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">1</div>
  <div class="item wide">2 (grow: 2)</div>
  <div class="item">3</div>
</div>`,
          css: `.container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.item {
  flex-grow: 1;
  flex-shrink: 1;
  flex-basis: 100px;
  padding: 12px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  text-align: center;
  font-weight: 600;
}
.wide {
  flex-grow: 2;
  background: #e2f7ed;
  border-color: #04754c;
}`,
        },
      },
      {
        type: 'code',
        label: 'Flex shorthand',
        language: 'css',
        source: `.item {
  flex: 1 1 140px; /* grow shrink basis */
}`,
        output: 'Three responsive panels expand evenly across wider containers and wrap cleanly under 140px each.',
        explanation: 'The `flex` shorthand (`grow shrink basis`) is the cleanest way to size flex items. Writing `flex: 1` expands to `flex: 1 1 0%`, making columns truly equal width.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">Panel A</div>
  <div class="item">Panel B</div>
  <div class="item">Panel C</div>
</div>`,
          css: `.container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.item {
  flex: 1 1 140px;
  padding: 14px;
  background: #dce7ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  text-align: center;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Complete Example Layout' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<div class="container">
  <div class="item">One</div>
  <div class="item">Two</div>
  <div class="item">Three</div>
</div>`,
        output: 'Three equal-width gray cards arranged horizontally with 10px gaps and centered vertically.',
        explanation: 'Each direct child `<div>` becomes a flex item governed by the `.container` rules below.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<div class="container">
  <div class="item">One</div>
  <div class="item">Two</div>
  <div class="item">Three</div>
</div>`,
          css: `.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.item {
  background: lightgray;
  padding: 20px;
  flex: 1;
  text-align: center;
  font-weight: 600;
}`,
        },
      },
      {
        type: 'code',
        label: 'CSS',
        language: 'css',
        source: `.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.item {
  background: lightgray;
  padding: 20px;
  flex: 1;
  text-align: center;
}`,
        output: 'Three equally wide cards aligned vertically in the center with a uniform 10px gap.',
        explanation: '`flex: 1` tells all three boxes to grow equally and share the entire container width, minus the two 10px gaps.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">One</div>
  <div class="item">Two</div>
  <div class="item">Three</div>
</div>`,
          css: `.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}
.item {
  background: lightgray;
  padding: 20px;
  flex: 1;
  text-align: center;
  font-weight: 600;
}`,
        },
      },
      {
        type: 'tip',
        label: 'Classic 3-line centering recipe',
        items: [
          'To center a single child both horizontally and vertically: `display: flex; justify-content: center; align-items: center;`.',
          'If you switch to `flex-direction: column`, remember the axes **swap**: `justify-content` becomes vertical and `align-items` becomes horizontal.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `.item {\n  display: flex;\n  justify-content: center;\n}`,
        right: `.container {\n  display: flex;\n  justify-content: center;\n}`,
        why: 'Flexbox layout properties (`justify-content`, `align-items`, `gap`, `flex-wrap`) belong on the **parent flex container**, not on the sibling items you want to position.',
      },
      {
        language: 'css',
        wrong: `.stack {\n  display: flex;\n  flex-direction: column;\n  align-items: center; /* trying to vertically center */\n}`,
        right: `.stack {\n  display: flex;\n  flex-direction: column;\n  justify-content: center; /* main axis is now vertical */\n}`,
        why: 'Changing `flex-direction` to `column` rotates the main axis to vertical, so `justify-content` handles vertical alignment and `align-items` handles horizontal alignment.',
      },
    ],
    bestPractices: [
      'Use `gap` on the flex container instead of child margins for consistent spacing with no edge overhang.',
      'Set `flex-wrap: wrap` on rows of buttons, tags, or cards so narrow screens never overflow horizontally.',
      'Prefer `flex: 1` (or `flex: 1 1 200px`) over hard-coded percentage widths that break when you add `gap`.',
      'Use Flexbox for 1D alignment (navbars, toolbars, form rows) and switch to CSS Grid when you need simultaneous row-and-column templates.',
    ],
    practice: [
      {
        title: 'Create a Classic Navbar',
        language: 'css',
        prompt: 'Align `.logo` on the far left and `.links` on the far right inside `.navbar`, vertically centered, with a `16px` gap between individual links.',
        hint: 'Make both `.navbar` and `.links` flex containers; use `space-between` on `.navbar`.',
        solution: `.navbar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  padding: 12px 20px;\n}\n\n.links {\n  display: flex;\n  gap: 16px;\n}`,
      },
      {
        title: 'Responsive Equal-Width Feature Row',
        language: 'css',
        prompt: 'Arrange `.card` items inside `.features` so they share space equally above `180px`, wrap onto new rows when space is tight, and stay separated by `12px`.',
        hint: 'Pair `flex-wrap: wrap` and `gap` on the parent with the three-value `flex` shorthand on each card.',
        solution: `.features {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n}\n\n.features .card {\n  flex: 1 1 180px;\n  padding: 16px;\n}`,
      },
    ],
    quiz: [
      {
        question: 'When `flex-direction: column` is set, which property controls **vertical** distribution of items?',
        options: ['`align-items`', '`justify-content`', '`flex-wrap`', '`align-self`'],
        correct: 1,
        explanation: '`justify-content` always operates along the **main axis**. In `column` mode, the main axis runs vertically.',
      },
      {
        question: 'What does `flex: 1 1 200px;` mean?',
        options: [
          'Width is locked at `200px` and cannot grow or shrink',
          '`flex-grow: 1`, `flex-shrink: 1`, `flex-basis: 200px`',
          '`flex-basis: 1px`, `flex-grow: 200`',
          'Creates 1 row and 1 column of `200px`',
        ],
        correct: 1,
        explanation: 'The `flex` shorthand always follows the order `flex-grow`, `flex-shrink`, and `flex-basis`.',
      },
    ],
    revisionNotes: [
      '`display: flex` makes direct children flex items aligned along a main axis and a perpendicular cross axis.',
      '`justify-content` aligns along the main axis; `align-items` aligns along the cross axis.',
      'Switching `flex-direction: column` swaps which direction is main vs cross.',
      'Use `align-self` for one-off item overrides, `flex-wrap: wrap` for multi-line rows, and `gap` for clean spacing.',
      '`flex: <grow> <shrink> <basis>` controls how items start, expand into extra room, and shrink when cramped.',
    ],
    sandbox: {
      title: 'Interactive Flexbox Layout',
      description: 'Try changing flex-direction to column, justify-content to space-evenly, or resize using the Mobile button!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="container">
  <div class="item">One</div>
  <div class="item tall">Two (align-self)</div>
  <div class="item">Three</div>
</div>`,
      css: `.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  min-height: 150px;
  background: #f3f5f8;
  padding: 12px;
  border-radius: 8px;
}
.item {
  background: #dce7ff;
  border: 1px solid #235beb;
  padding: 20px;
  flex: 1;
  text-align: center;
  font-weight: 600;
  border-radius: 6px;
}
.tall {
  align-self: flex-end;
  background: #e2f7ed;
  border-color: #04754c;
}`,
    },
  },
  {
    slug: 'css-grid',
    order: 30,
    part: 'css',
    title: 'CSS Grid',
    pages: 'pp. 101–105',
    summary: 'Design two-dimensional layouts in rows and columns with fr units, repeat(), gap, line placement, span, named grid-template-areas, and auto-fill/auto-fit.',
    relatedDays: [9],
    difficulty: 'Intermediate',
    readMinutes: 10,
    objectives: [
      'Define explicit row and column tracks with fixed lengths, `fr` units, and `repeat()`.',
      'Position and span items across grid lines using `grid-column` and `grid-row`.',
      'Build readable page skeletons with `grid-template-areas`.',
      'Generate responsive card grids without media queries using `auto-fill` / `auto-fit` and `minmax()`.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**CSS Grid Layout** is a true **two-dimensional** layout engine: it lets you control both **rows and columns simultaneously**. While Flexbox excels at lining items along a single axis (a navbar or toolbar), Grid shines at full-page skeletons, dashboards, and responsive card galleries.',
      },
      { type: 'h3', text: 'Flexbox vs CSS Grid at a Glance' },
      {
        type: 'table',
        columns: ['Feature', 'Flexbox', 'CSS Grid'],
        rows: [
          ['Dimensions', '1D (one row **or** one column)', '2D (rows **and** columns together)'],
          ['Best for', 'Navbars, toolbars, buttons, alignment inside a card', 'Page layouts, dashboards, photo/card galleries'],
          ['Sizing driven by', 'Content size first', 'Grid template tracks first'],
        ],
      },
      { type: 'h3', text: 'Enabling Grid' },
      {
        type: 'p',
        text: 'Add `display: grid` to a parent container so every direct child becomes a **grid item**.',
      },
      {
        type: 'code',
        label: 'Enabling a grid container',
        language: 'css',
        source: `.container {
  display: grid;
  gap: 8px;
}

.item {
  padding: 12px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
}`,
        output: 'Items stack in a single column by default with an 8px gap until you define column tracks.',
        explanation: '`display: grid` turns on Grid formatting, including `gap` support, even before columns are declared.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">Item 1</div>
  <div class="item">Item 2</div>
  <div class="item">Item 3</div>
</div>`,
          css: `.container {
  display: grid;
  gap: 8px;
}
.item {
  padding: 12px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Defining Rows and Columns' },
      {
        type: 'list',
        items: [
          '`grid-template-columns` and `grid-template-rows` define the explicit grid track sizes.',
          '`1fr` represents **one fraction of leftover free space** inside the container.',
          'You can mix rigid sizes (`px`, `rem`) freely with flexible `fr` tracks.',
        ],
      },
      {
        type: 'code',
        label: 'Mixing fixed px and flexible fr tracks',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: 140px 1fr 1fr;
  grid-template-rows: 70px auto;
  gap: 8px;
}`,
        output: 'Column 1 stays fixed at 140px while Columns 2 and 3 split the remaining width equally; row 1 is 70px tall.',
        explanation: 'Using `fr` instead of percentages prevents math headaches whenever fixed sidebars or `gap` gutters are present.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">140px</div>
  <div class="item">1fr</div>
  <div class="item">1fr</div>
  <div class="item">Row 2</div>
  <div class="item">Auto</div>
  <div class="item">Height</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-columns: 140px 1fr 1fr;
  grid-template-rows: 70px auto;
  gap: 8px;
}
.item {
  padding: 10px;
  background: #dce7ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Repeat Syntax' },
      {
        type: 'code',
        label: 'Equal columns with repeat()',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}`,
        output: 'Three identical columns fill the container width evenly across two rows.',
        explanation: '`repeat(3, 1fr)` is cleaner shorthand for writing `1fr 1fr 1fr`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">1</div>
  <div class="item">2</div>
  <div class="item">3</div>
  <div class="item">4</div>
  <div class="item">5</div>
  <div class="item">6</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}
.item {
  padding: 14px;
  background: #e2f7ed;
  border: 1px solid #04754c;
  border-radius: 6px;
  text-align: center;
  font-weight: 700;
}`,
        },
      },
      { type: 'h3', text: 'Grid Gap' },
      {
        type: 'code',
        label: 'Spacing tracks with gap',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px; /* shorthand for row-gap and column-gap */
}`,
        output: 'A crisp 20px gutter separates both the rows and the columns without touching outer edges.',
        explanation: 'Pass two values like `gap: 12px 24px;` whenever row spacing and column spacing should differ.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">A</div>
  <div class="item">B</div>
  <div class="item">C</div>
  <div class="item">D</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}
.item {
  padding: 14px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 6px;
  text-align: center;
  font-weight: 700;
}`,
        },
      },
      { type: 'h3', text: 'Placing and Spanning Items' },
      {
        type: 'p',
        text: 'Grid tracks are bordered by **1-indexed grid lines**. Writing `grid-column: 1 / 3` spans from line 1 up to (but not including) line 3—covering columns 1 and 2.',
      },
      {
        type: 'code',
        label: 'Placing items by line numbers',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.featured {
  grid-column: 1 / 3; /* covers columns 1 and 2 */
  grid-row: 1 / 2;
}`,
        output: 'The highlighted Featured card stretches across the first two columns while remaining items flow into the open slots.',
        explanation: 'Think of `1 / 3` as “start at border line 1, stop at border line 3.” A 3-column grid has 4 vertical grid lines.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item featured">Featured (1 / 3)</div>
  <div class="item">Side</div>
  <div class="item">Card 1</div>
  <div class="item">Card 2</div>
  <div class="item">Card 3</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.item {
  padding: 12px;
  background: #f3f5f8;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  text-align: center;
  font-weight: 600;
}
.featured {
  grid-column: 1 / 3;
  grid-row: 1 / 2;
  background: #dce7ff;
  border-color: #235beb;
}`,
        },
      },
      {
        type: 'code',
        label: 'Spanning with the span keyword',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.wide {
  grid-column: span 2;
}`,
        output: 'The Wide card occupies two adjacent columns without hardcoding exact starting line numbers.',
        explanation: 'Prefer `span 2` when an item simply needs extra width while still auto-flowing cleanly with other cards.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item">1</div>
  <div class="item wide">span 2</div>
  <div class="item">3</div>
  <div class="item">4</div>
  <div class="item">5</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}
.item {
  padding: 12px;
  background: #f3f5f8;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  text-align: center;
  font-weight: 600;
}
.wide {
  grid-column: span 2;
  background: #e2f7ed;
  border-color: #04754c;
}`,
        },
      },
      { type: 'h3', text: 'Named Areas (`grid-template-areas`)' },
      {
        type: 'p',
        text: 'Named grid areas let you literally sketch your page layout with words, making responsive rearrangements effortless to read.',
      },
      {
        type: 'code',
        label: 'Named layout blueprint',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 100px auto;
  gap: 8px;
}

.header  { grid-area: header; }
.sidebar { grid-area: sidebar; }
.content { grid-area: content; }
.footer  { grid-area: footer; }`,
        output: 'Header and footer span both columns; sidebar occupies the left 25% and content occupies the right 75%.',
        explanation: 'Each quoted string represents one row. Repeat a name horizontally or vertically to span that region across multiple cells (every named area must form a rectangle).',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="box header">Header</div>
  <div class="box sidebar">Sidebar</div>
  <div class="box content">Content</div>
  <div class="box footer">Footer</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 100px auto;
  gap: 8px;
}
.box { padding: 12px; border-radius: 6px; font-weight: 600; }
.header  { grid-area: header; background: #dce7ff; }
.sidebar { grid-area: sidebar; background: #ffe4b5; }
.content { grid-area: content; background: #e2f7ed; }
.footer  { grid-area: footer; background: #e2e8f0; }`,
        },
      },
      { type: 'h3', text: 'Responsive Auto-Placement (`auto-fill` & `minmax`)' },
      {
        type: 'code',
        label: 'Fluid responsive card grid',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}`,
        output: 'Cards automatically form as many 140px+ columns as fit, stretching to fill leftover width and reflowing when resized.',
        explanation: 'Toggle **Mobile / Desktop** width in the runner preview to watch the columns collapse and expand automatically—zero media queries required!',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="card">Card 1</div>
  <div class="card">Card 2</div>
  <div class="card">Card 3</div>
  <div class="card">Card 4</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 10px;
}
.card {
  padding: 18px 12px;
  background: #eef4ff;
  border: 1px solid #235beb;
  border-radius: 8px;
  text-align: center;
  font-weight: 600;
}`,
        },
      },
      {
        type: 'note',
        label: '`auto-fill` vs `auto-fit`',
        text: 'When there are fewer items than columns can fit: `auto-fill` keeps **empty ghost tracks** reserved at the end of the row, whereas `auto-fit` **collapses** empty tracks so existing items expand to fill 100% of the width.',
      },
      { type: 'h3', text: 'Complete Example' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<div class="container">
  <div class="item header">Header</div>
  <div class="item sidebar">Sidebar</div>
  <div class="item content">Content</div>
  <div class="item footer">Footer</div>
</div>`,
        output: 'A classic four-region webpage skeleton: full-width header, 1:3 sidebar/content row, and full-width footer.',
        explanation: 'Notice how flat and readable the HTML stays—every layout decision lives inside CSS `grid-template-areas`.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<div class="container">
  <div class="item header">Header</div>
  <div class="item sidebar">Sidebar</div>
  <div class="item content">Content</div>
  <div class="item footer">Footer</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 1fr auto;
  gap: 10px;
}
.header  { grid-area: header;  background: #ddd; }
.sidebar { grid-area: sidebar; background: #bbb; }
.content { grid-area: content; background: #eee; }
.footer  { grid-area: footer;  background: #ccc; }
.item { padding: 20px; font-weight: 600; }`,
        },
      },
      {
        type: 'code',
        label: 'CSS',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 1fr auto;
  gap: 10px;
}

.header  { grid-area: header;  background: #ddd; }
.sidebar { grid-area: sidebar; background: #bbb; }
.content { grid-area: content; background: #eee; }
.footer  { grid-area: footer;  background: #ccc; }

.item {
  padding: 20px;
}`,
        output: 'Full-width header and footer sandwiching a narrow sidebar next to a 3x wider main content area.',
        explanation: 'Swap `"sidebar content"` to `"content sidebar"` in the runner to move the sidebar to the right instantly without touching HTML.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">
  <div class="item header">Header</div>
  <div class="item sidebar">Sidebar</div>
  <div class="item content">Content</div>
  <div class="item footer">Footer</div>
</div>`,
          css: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 1fr auto;
  gap: 10px;
}
.header  { grid-area: header;  background: #ddd; }
.sidebar { grid-area: sidebar; background: #bbb; }
.content { grid-area: content; background: #eee; }
.footer  { grid-area: footer;  background: #ccc; }
.item { padding: 20px; font-weight: 600; }`,
        },
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `.container {\n  display: grid;\n  grid-template-areas:\n    "header header"\n    "sidebar content"\n    "sidebar footer";\n}`,
        right: `.container {\n  display: grid;\n  grid-template-areas:\n    "header header"\n    "sidebar content"\n    "footer footer";\n}`,
        why: 'Named areas must always form **rectangles** (not L-shapes). If `"footer"` stops in row 3 while `"sidebar"` extends vertically, that is valid—just make sure no single area bends into an L-shape across rows and columns.',
      },
      {
        language: 'css',
        wrong: `.card-grid {\n  display: grid;\n  grid-template-columns: 25% 25% 25% 25%;\n  gap: 16px;\n}`,
        right: `.card-grid {\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 16px;\n}`,
        why: 'Four `25%` tracks plus three `16px` gaps add up to `100% + 48px` and trigger unwanted horizontal overflow. `fr` subtracts the gap space automatically.',
      },
    ],
    bestPractices: [
      'Use `fr` units (or `minmax(0, 1fr)`) instead of percentages whenever `gap` is applied.',
      'Reach for `repeat(auto-fit, minmax(220px, 1fr))` to make responsive card galleries stretch smoothly with minimal media queries.',
      'Combine Grid for the macro page shell with Flexbox inside individual headers, buttons, or card footers.',
      'Use descriptive `grid-template-areas` names (`header`, `nav`, `main`, `aside`) so teammates understand the layout at a glance.',
    ],
    practice: [
      {
        title: 'Responsive Photo Gallery',
        language: 'css',
        prompt: 'Create a `.gallery` grid whose tiles are at least `160px` wide, expand equally to fill remaining space, and maintain a `12px` gap.',
        hint: 'Use `repeat(auto-fit, minmax(...))` on `grid-template-columns`.',
        solution: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));\n  gap: 12px;\n}`,
      },
      {
        title: 'Two-Column Hero Feature',
        language: 'css',
        prompt: 'On a 3-column grid (`.grid`), make `.hero-card` span all 3 columns along the top row using line numbers.',
        hint: 'A 3-column grid has 4 vertical grid lines (`1` through `4`).',
        solution: `.grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}\n\n.hero-card {\n  grid-column: 1 / 4;\n  grid-row: 1 / 2;\n}`,
      },
    ],
    quiz: [
      {
        question: 'In a 3-column grid, how many columns does `grid-column: 1 / 3;` occupy?',
        options: ['1 column', '2 columns (columns 1 and 2)', '3 columns', 'All columns plus the gap'],
        correct: 1,
        explanation: 'Grid line numbers start at `1` and the ending line is exclusive, so `1 / 3` spans between line 1 and line 3 (two columns).',
      },
      {
        question: 'What is the key difference between `auto-fit` and `auto-fill` in `repeat(..., minmax(150px, 1fr))`?',
        options: [
          '`auto-fill` only works on rows, not columns',
          '`auto-fit` collapses empty tracks so existing items stretch wider',
          '`auto-fit` hides overflow items automatically',
          'They always produce identical layouts',
        ],
        correct: 1,
        explanation: 'When a row has extra empty room, `auto-fit` collapses unused tracks to zero width so existing items expand, whereas `auto-fill` preserves empty tracks.',
      },
    ],
    revisionNotes: [
      'Grid is 2D (rows and columns simultaneously); Flexbox is 1D (row or column).',
      '`fr` divides leftover free space after fixed tracks and `gap` gutters are subtracted.',
      '`repeat(3, 1fr)` avoids repetition; `grid-column: 1 / 3` or `span 2` spans multiple tracks.',
      '`grid-template-areas` creates named rectangular page regions that are easy to rearrange.',
      '`repeat(auto-fill | auto-fit, minmax(min, 1fr))` creates fluid, responsive grids automatically.',
    ],
    sandbox: {
      title: 'Named Grid Areas Page Layout',
      description: 'Edit grid-template-areas (for example swap "sidebar content" to "content sidebar") to rearrange the layout instantly!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="container">
  <div class="item header">Header</div>
  <div class="item sidebar">Sidebar</div>
  <div class="item content">Content</div>
  <div class="item footer">Footer</div>
</div>`,
      css: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 120px auto;
  gap: 10px;
}
.header  { grid-area: header;  background: #ddd; }
.sidebar { grid-area: sidebar; background: #bbb; }
.content { grid-area: content; background: #eee; }
.footer  { grid-area: footer;  background: #ccc; }
.item { padding: 16px; font-weight: 600; border-radius: 6px; }`,
    },
  },
  {
    slug: 'css-media-queries',
    order: 31,
    part: 'css',
    title: 'CSS Media Queries',
    pages: 'pp. 106–109',
    summary: 'Adapt layouts for phones, tablets, desktops, orientation, pixel density, and print using mobile-first @media rules.',
    relatedDays: [10],
    difficulty: 'Intermediate',
    readMinutes: 9,
    objectives: [
      'Write `@media` rules targeting viewport width, height, orientation, resolution, and print.',
      'Build scalable mobile-first stylesheets with `min-width` breakpoints.',
      'Combine conditions with `and`, comma-separated lists (OR), and `not`.',
      'Ensure real mobile rendering by pairing media queries with the viewport meta tag.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**Media queries** apply CSS rules conditionally based on device or environment features—such as viewport width, height, portrait/landscape orientation, screen pixel density, or print mode. They are the backbone of responsive, mobile-first interfaces.',
      },
      {
        type: 'note',
        label: 'Don’t forget the viewport meta tag!',
        text: 'Mobile browsers need `<meta name="viewport" content="width=device-width, initial-scale=1.0">` in `<head>`. Without it, phones zoom out to a virtual ~980px screen and ignore mobile breakpoints.',
      },
      { type: 'h3', text: 'Basic Syntax' },
      {
        type: 'code',
        label: 'Media query structure',
        language: 'css',
        source: `/* General syntax: @media (condition) { ... } */
.banner {
  padding: 16px;
  background: #eef4ff;
  border-radius: 8px;
}

@media (max-width: 450px) {
  .banner {
    background: #e2f7ed;
  }
}`,
        output: 'Wide preview renders blue; narrow Mobile preview renders mint green.',
        explanation: 'Toggle the **Mobile / Desktop** width icon inside the runner preview to flip the condition live.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="banner">Toggle Mobile / Desktop width in the runner preview!</div>`,
          css: `.banner {
  padding: 16px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 8px;
  font-weight: 600;
}
@media (max-width: 450px) {
  .banner {
    background: #e2f7ed;
    border-color: #04754c;
  }
}`,
        },
      },
      { type: 'h3', text: 'Example: Targeting Screens Smaller Than 768px' },
      {
        type: 'code',
        label: 'Desktop-down max-width rule',
        language: 'css',
        source: `body {
  background-color: #ffffff;
  font-family: system-ui, sans-serif;
}

@media (max-width: 768px) {
  body {
    background-color: lightgray;
  }
}`,
        output: 'Turns the background light gray whenever the viewport is 768px wide or narrower.',
        explanation: 'Use the **Mobile / Desktop** toggle in the runner! Note that inside a narrow split pane, Desktop preview may already measure under `768px` — try changing `768px` to `450px` in the editor tab to see both colors immediately.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p style="padding: 12px;">Viewport <= 768px shows a lightgray background. Try lowering 768px to 450px to test inside the split runner!</p>`,
          css: `body {
  background-color: #ffffff;
  font-family: system-ui, sans-serif;
}
@media (max-width: 768px) {
  body {
    background-color: lightgray;
  }
}`,
        },
      },
      { type: 'h3', text: 'Common Media Features' },
      {
        type: 'table',
        columns: ['Media Feature', 'What it checks', 'Example'],
        rows: [
          ['`max-width`', 'Screens **up to** a maximum width', '`@media (max-width: 600px)`'],
          ['`min-width`', 'Screens **starting from** a minimum width', '`@media (min-width: 1024px)`'],
          ['`orientation`', '`portrait` (tall) or `landscape` (wide)', '`@media (orientation: landscape)`'],
          ['`max-height`', 'Available viewport height', '`@media (max-height: 500px)`'],
          ['`resolution`', 'Screen pixel density (HiDPI / Retina)', '`@media (min-resolution: 2dppx)`'],
          ['`prefers-color-scheme`', 'User OS theme preference (`light` / `dark`)', '`@media (prefers-color-scheme: dark)`'],
          ['`prefers-reduced-motion`', 'User motion-reduction accessibility setting', '`@media (prefers-reduced-motion: reduce)`'],
        ],
      },
      { type: 'h3', text: 'Responsive Layout Example (Stepped Breakpoints)' },
      {
        type: 'code',
        label: 'Stepping down padding and font size',
        language: 'css',
        source: `.container {
  padding: 20px;
  font-size: 18px;
  background: #eef4ff;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .container {
    padding: 14px;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .container {
    padding: 10px;
    font-size: 14px;
  }
}`,
        output: 'Text and padding step down from 18px/20px on desktop to 16px/14px on tablets and 14px/10px on narrow phones.',
        explanation: 'Order matters when using `max-width` queries: declare larger breakpoints first so smaller breakpoints cleanly override them below in the cascade. Toggle **Mobile / Desktop** in the runner to compare!',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">Resize or toggle Mobile / Desktop width to see padding and font-size adapt.</div>`,
          css: `.container {
  padding: 20px;
  font-size: 18px;
  background: #eef4ff;
  border-radius: 8px;
  font-family: system-ui, sans-serif;
}
@media (max-width: 768px) {
  .container {
    padding: 14px;
    font-size: 16px;
    background: #ffe4b5;
  }
}
@media (max-width: 480px) {
  .container {
    padding: 10px;
    font-size: 14px;
    background: #e2f7ed;
  }
}`,
        },
      },
      { type: 'h3', text: 'Combining Multiple Conditions' },
      {
        type: 'p',
        text: 'Chain requirements with `and`, negate with `not`, and express **OR** using a comma-separated list (e.g., `@media (max-width: 450px), (orientation: portrait)`). Modern Media Queries Level 4 also supports `or` inside feature conditions.',
      },
      {
        type: 'code',
        label: 'Targeting a width range with and',
        language: 'css',
        source: `.layout {
  display: flex;
  gap: 10px;
}

.sidebar {
  padding: 12px;
  background: #ffe4b5;
}

/* Hides sidebar strictly inside 600px–1024px */
@media (min-width: 600px) and (max-width: 1024px) {
  .sidebar {
    display: none;
  }
}`,
        output: 'The amber sidebar disappears only when the viewport falls between 600px and 1024px inclusive.',
        explanation: 'Toggle **Mobile / Desktop** inside the runner (or temporarily swap `600px` to `350px`) to watch the sidebar toggle in and out of the flex row.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="layout">
  <aside class="sidebar">Sidebar (hidden 600px–1024px)</aside>
  <main style="flex:1; padding:12px; background:#eef4ff;">Main Content</main>
</div>`,
          css: `.layout {
  display: flex;
  gap: 10px;
}
.sidebar {
  padding: 12px;
  background: #ffe4b5;
  font-weight: 600;
}
@media (min-width: 600px) and (max-width: 1024px) {
  .sidebar {
    display: none;
  }
}`,
        },
      },
      { type: 'h3', text: 'Mobile-First Approach (`min-width`)' },
      {
        type: 'p',
        text: 'Most production teams write **mobile styles as the default**, then progressively enhance the layout upward using `min-width` breakpoints.',
      },
      {
        type: 'code',
        label: 'Mobile-first scaling with min-width',
        language: 'css',
        source: `/* Mobile-first base styles */
.card {
  padding: 14px;
  font-size: 14px;
  background: #e2f7ed;
  border-radius: 8px;
}

/* Tablet and up */
@media (min-width: 768px) {
  .card {
    font-size: 16px;
    background: #eef4ff;
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .card {
    font-size: 18px;
    padding: 20px;
  }
}`,
        output: 'Small screens receive lightweight 14px styles; tablets bump to 16px; desktops expand to 18px with roomier padding.',
        explanation: 'Toggle **Mobile / Desktop** width in the runner (try changing `768px` to `420px` in the live CSS editor to trigger the tablet rule inside a split window).',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="card">Mobile-first card: scales up gracefully as viewport widens.</div>`,
          css: `.card {
  padding: 14px;
  font-size: 14px;
  background: #e2f7ed;
  border: 2px solid #04754c;
  border-radius: 8px;
  font-weight: 600;
}
@media (min-width: 768px) {
  .card {
    font-size: 16px;
    background: #eef4ff;
    border-color: #235beb;
  }
}
@media (min-width: 1024px) {
  .card {
    font-size: 18px;
    padding: 20px;
  }
}`,
        },
      },
      { type: 'h3', text: 'Media Queries for Print' },
      {
        type: 'code',
        label: 'Printer-friendly styles',
        language: 'css',
        source: `@media print {
  body {
    background: white;
    color: black;
  }
  .no-print {
    display: none;
  }
}`,
        output: 'On screen, the navigation bar remains visible; in Print Preview / PDF export, `.no-print` disappears and ink-heavy backgrounds turn white.',
        explanation: 'Print media queries keep receipts, invoices, and articles crisp on paper by stripping navigation bars, buttons, and dark backgrounds.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="no-print" style="padding:8px 12px; background:#235beb; color:#fff; border-radius:6px; margin-bottom:10px;">Nav bar (.no-print — hidden only when printed)</div>
<article style="padding:12px; border:1px solid #d6dbe3; border-radius:6px;">
  <h3>Printable Invoice</h3>
  <p>Press Ctrl+P / Cmd+P on a page using this CSS to see <code>@media print</code> apply.</p>
</article>`,
          css: `body { font-family: system-ui, sans-serif; }
@media print {
  body {
    background: white;
    color: black;
  }
  .no-print {
    display: none;
  }
}`,
        },
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `@media (max-width: 480px) {\n  .title { font-size: 16px; }\n}\n@media (max-width: 768px) {\n  .title { font-size: 20px; }\n}`,
        right: `@media (max-width: 768px) {\n  .title { font-size: 20px; }\n}\n@media (max-width: 480px) {\n  .title { font-size: 16px; }\n}`,
        why: 'On a 375px phone, **both** rules match. Putting `max-width: 768px` second lets `20px` overwrite `16px` because of cascade order.',
      },
      {
        language: 'css',
        wrong: `@media (min-width: 768px) and (max-width: 480px) {\n  .card { padding: 12px; }\n}`,
        right: `@media (max-width: 480px), (min-width: 768px) {\n  .card { padding: 12px; }\n}`,
        why: 'No screen can be simultaneously ≥ 768px **and** ≤ 480px. Use a comma `,` to mean OR when matching separate ranges.',
      },
    ],
    bestPractices: [
      'Adopt a **mobile-first** workflow (`min-width`) so small devices load minimal, clean base styles.',
      'Choose breakpoints based on where **your content breaks**, not specific phone brand widths.',
      'Include the `<meta name="viewport" content="width=device-width, initial-scale=1.0">` tag on every HTML page.',
      'Always respect user preferences like `prefers-reduced-motion` and `prefers-color-scheme` alongside viewport rules.',
    ],
    practice: [
      {
        title: 'Stack a Flex Row on Phones',
        language: 'css',
        prompt: 'Write mobile-first CSS for `.split` so it stacks vertically on phones, then flips into a horizontal row with a `20px` gap at `768px` and wider.',
        hint: 'Set `flex-direction: column` in the base rule and override it inside `@media (min-width: 768px)`.',
        solution: `.split {\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n@media (min-width: 768px) {\n  .split {\n    flex-direction: row;\n    gap: 20px;\n  }\n}`,
      },
      {
        title: 'Hide Action Buttons When Printing',
        language: 'css',
        prompt: 'Add a print media query that hides `.print-btn` and `.site-nav` while resetting `body` text to black on white.',
        hint: 'Wrap both rules inside `@media print`.',
        solution: `@media print {\n  body {\n    background: #fff;\n    color: #000;\n  }\n  .print-btn,\n  .site-nav {\n    display: none;\n  }\n}`,
      },
    ],
    quiz: [
      {
        question: 'Which approach defines simple phone styles as the default and adds rules upward using `min-width`?',
        options: ['Desktop-first', 'Mobile-first', 'Print-first', 'Fixed-width'],
        correct: 1,
        explanation: 'Mobile-first starts with small-screen base styles and progressively layers enhancements via `@media (min-width: ...)` queries.',
      },
      {
        question: 'In classic CSS media queries, how do you match condition A **or** condition B?',
        options: ['Separate them with `&&`', 'Separate them with a comma `,`', 'Separate them with `|`', 'Nest two `@media` blocks together'],
        correct: 1,
        explanation: 'A comma-separated media query list acts as logical OR (matching if any listed query evaluates to true).',
      },
    ],
    revisionNotes: [
      'Media queries adapt styles based on width, height, orientation, pixel density, print, and OS preferences.',
      'Pair them with `<meta name="viewport" content="width=device-width, initial-scale=1.0">` on every page.',
      'Mobile-first CSS uses default small-screen styles plus ascending `min-width` breakpoints.',
      'For `max-width` rules, order largest to smallest so smaller screens win the cascade.',
      'Combine conditions using `and`, comma `,` (OR), and `not`; use `@media print` for clean paper/PDF output.',
    ],
    sandbox: {
      title: 'Test Responsive Breakpoints Live',
      description: 'Click the Mobile / Desktop toggle icons in the Preview tab to trigger the media query live!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="card">
  <h2>Responsive Card</h2>
  <p>Click the phone icon above to test max-width: 450px!</p>
</div>`,
      css: `.card {
  padding: 20px;
  font-size: 17px;
  border-radius: 10px;
  background: #eef4ff;
  border: 2px solid #235beb;
}
@media (max-width: 450px) {
  .card {
    padding: 12px;
    font-size: 14px;
    background: #e2f7ed;
    border-color: #04754c;
  }
}`,
    },
  },
  {
    slug: 'css-variables-custom-properties',
    order: 32,
    part: 'css',
    title: 'CSS Variables and Custom Properties',
    pages: 'pp. 110–113',
    summary: 'Store reusable design tokens in :root with --custom-name, apply them with var(), add fallbacks, scope variables, and build light/dark themes.',
    relatedDays: [10, 11],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Declare global custom properties in `:root` using `--name: value;` syntax.',
      'Consume variables with `var()` and supply safe fallback values.',
      'Scope and override variables inside component classes for instant theming.',
      'Recognize runtime benefits such as cascade inheritance, `calc()`, and JavaScript updates.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**CSS Variables** (officially **Custom Properties**) store reusable values—brand colors, font sizes, spacing tokens, or border radii—right inside your stylesheet. Define a property with a leading double dash (`--custom-name: value;`) and read it anywhere with `var(--custom-name)`. Note that variable names are **case-sensitive** (`--brand` and `--Brand` are distinct).',
      },
      { type: 'h3', text: 'Declaring Global Variables in `:root`' },
      {
        type: 'list',
        items: [
          '`:root` targets the document root (`<html>`) with higher specificity than `html` itself.',
          'Variables defined on `:root` inherit down into **every** element in the page.',
        ],
      },
      {
        type: 'code',
        label: 'Declaring design tokens',
        language: 'css',
        source: `:root {
  --primary-color: #235beb;
  --font-size: 16px;
}

.sample {
  color: var(--primary-color);
  font-size: var(--font-size);
  font-weight: 600;
}`,
        output: 'The sample line renders in #235beb blue at 16px, pulled directly from :root.',
        explanation: 'Change `--primary-color` once in `:root` and every rule referencing `var(--primary-color)` updates immediately.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p class="sample">Styled using global :root custom properties!</p>`,
          css: `:root {
  --primary-color: #235beb;
  --font-size: 16px;
}
.sample {
  color: var(--primary-color);
  font-size: var(--font-size);
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Using a CSS Variable with `var()`' },
      {
        type: 'code',
        label: 'Reading variables across selectors',
        language: 'css',
        source: `:root {
  --primary-color: #3498db;
  --font-size: 16px;
}

body {
  color: var(--primary-color);
  font-size: var(--font-size);
}`,
        output: 'All body text inherits the 16px size and #3498db blue accent.',
        explanation: 'Unlike Sass/Less variables (compiled away at build time), CSS custom properties stay **live in the browser** and respect cascade overrides and media queries.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>Every paragraph inside <code>body</code> reads <code>--primary-color</code> and <code>--font-size</code>.</p>`,
          css: `:root {
  --primary-color: #3498db;
  --font-size: 16px;
}
body {
  color: var(--primary-color);
  font-size: var(--font-size);
  font-family: system-ui, sans-serif;
}`,
        },
      },
      { type: 'h3', text: 'Why Use CSS Variables?' },
      {
        type: 'list',
        items: [
          '**Consistency**: reuse identical brand colors, spacing, and radii everywhere.',
          '**Single source of truth**: update a token in one line instead of hunting through 15 files.',
          '**Theme switching**: flip light/dark palettes by overriding variables on a single class.',
          '**Scalable, dynamic CSS**: combine variables with `calc()` or update them from JavaScript.',
        ],
      },
      { type: 'h3', text: 'Example: Light & Dark Theming' },
      {
        type: 'code',
        label: 'Overriding variables with .dark-theme',
        language: 'css',
        source: `:root {
  --bg-color: #ffffff;
  --text-color: #14181f;
}

.panel {
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #d6dbe3;
  background-color: var(--bg-color);
  color: var(--text-color);
}

.dark-theme {
  --bg-color: #121212;
  --text-color: #ffffff;
}`,
        output: 'Two panels share the exact same `.panel` styles, yet adding `.dark-theme` flips the second panel to dark mode.',
        explanation: 'No duplicate dark-mode rules are needed for `.panel` itself—simply redefining the variables inside `.dark-theme` updates every consumer inside it.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
  <div class="panel"><strong>Light panel</strong><br>Uses :root tokens.</div>
  <div class="panel dark-theme"><strong>Dark panel</strong><br>Overrides tokens via .dark-theme.</div>
</div>`,
          css: `:root {
  --bg-color: #ffffff;
  --text-color: #14181f;
}
.panel {
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #d6dbe3;
  background-color: var(--bg-color);
  color: var(--text-color);
  font-family: system-ui, sans-serif;
}
.dark-theme {
  --bg-color: #121212;
  --text-color: #ffffff;
}`,
        },
      },
      { type: 'h3', text: 'Fallback Values' },
      {
        type: 'code',
        label: 'Supplying a default fallback inside var()',
        language: 'css',
        source: `h1 {
  color: var(--heading-color, royalblue);
}`,
        output: 'The heading displays in royalblue because `--heading-color` is not declared anywhere.',
        explanation: 'You can even nest fallbacks—for example `var(--heading-color, var(--primary-color, #111))`—to degrade safely if tokens are missing.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Fallback color in action</h1>`,
          css: `h1 {
  color: var(--heading-color, royalblue);
  font-family: system-ui, sans-serif;
}`,
        },
      },
      { type: 'h3', text: 'Scoped Variables' },
      {
        type: 'code',
        label: 'Component-scoped custom property',
        language: 'css',
        source: `.card {
  --border-radius: 12px;
  border-radius: var(--border-radius);
  padding: 14px;
  background: #eef4ff;
  border: 2px solid #235beb;
}

.outside {
  border-radius: var(--border-radius); /* undefined here -> 0 */
  padding: 14px;
  background: #f3f5f8;
  border: 2px solid #94a3b8;
}`,
        output: 'The blue `.card` has rounded 12px corners, while `.outside` remains sharp-cornered because the variable is out of scope.',
        explanation: 'Custom properties follow normal DOM inheritance: elements inside `.card` can read `--border-radius`, while siblings outside `.card` cannot.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="card">Inside .card (radius: 12px)</div>
<div class="outside" style="margin-top:10px;">Outside .card (radius ignored)</div>`,
          css: `.card {
  --border-radius: 12px;
  border-radius: var(--border-radius);
  padding: 14px;
  background: #eef4ff;
  border: 2px solid #235beb;
  font-weight: 600;
}
.outside {
  border-radius: var(--border-radius);
  padding: 14px;
  background: #f3f5f8;
  border: 2px solid #94a3b8;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Real-World Example: Tokenized Button' },
      {
        type: 'code',
        label: 'Design tokens powering a button component',
        language: 'css',
        source: `:root {
  --btn-padding: 12px 24px;
  --btn-color: #ffffff;
  --btn-bg: #2ecc71;
}

.button {
  padding: var(--btn-padding);
  color: var(--btn-color);
  background-color: var(--btn-bg);
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}`,
        output: 'A crisp green button styled purely through reusable tokens; retheme it by editing `--btn-bg` in `:root`.',
        explanation: 'To introduce a secondary variant, override only `--btn-bg` on `.button.danger` rather than repeating every padding, font, and radius rule.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<button class="button">Primary Action</button>
<button class="button" style="--btn-bg:#dc2626; margin-left:8px;">Delete</button>`,
          css: `:root {
  --btn-padding: 12px 24px;
  --btn-color: #ffffff;
  --btn-bg: #2ecc71;
}
.button {
  padding: var(--btn-padding);
  color: var(--btn-color);
  background-color: var(--btn-bg);
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
}`,
        },
      },
      {
        type: 'note',
        label: 'Mixing variables with `calc()`',
        text: 'Store a unit token like `--space: 8px;` and compute consistent scales everywhere with `padding: calc(var(--space) * 2);` (`16px`) and `gap: calc(var(--space) * 3);` (`24px`).',
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `:root {\n  --brand: #235beb;\n}\n.btn {\n  background: var(--Brand);\n}`,
        right: `:root {\n  --brand: #235beb;\n}\n.btn {\n  background: var(--brand);\n}`,
        why: 'CSS custom properties are **case-sensitive**! `--Brand` does not match `--brand`, so the background silently falls back to transparent/initial.',
      },
      {
        language: 'css',
        wrong: `:root {\n  --radius: 8px;\n}\n@media (min-width: var(--bp-md)) { /* won't work */ }`,
        right: `@media (min-width: 768px) {\n  :root { --radius: 14px; }\n}`,
        why: 'You cannot read `var()` inside a `@media` condition itself. Instead, wrap `:root` variable overrides **inside** standard media queries.',
      },
    ],
    bestPractices: [
      'Use semantic names (`--surface`, `--text-muted`, `--accent`) instead of color names (`--light-gray`, `--blue`) so dark themes stay meaningful.',
      'Declare global tokens in `:root`, and scope one-off component tweaks directly on the component class.',
      'Always provide sensible fallbacks inside `var(--token, fallback)` for reusable third-party or shared component styles.',
      'Update theme tokens inside `@media (prefers-color-scheme: dark)` or a single `.dark-theme` class rather than duplicating component CSS.',
    ],
    practice: [
      {
        title: 'Create a 2-Token Dark Mode Override',
        language: 'css',
        prompt: 'Define `--surface` and `--ink` in `:root` for light mode, apply them to `.card`, and override both inside `.theme-dark` without redeclaring `.card`.',
        hint: 'Redefine the exact same custom property names inside `.theme-dark`.',
        solution: `:root {\n  --surface: #ffffff;\n  --ink: #14181f;\n}\n\n.card {\n  background: var(--surface);\n  color: var(--ink);\n  padding: 16px;\n}\n\n.theme-dark {\n  --surface: #0f172a;\n  --ink: #f8fafc;\n}`,
      },
      {
        title: 'Safe Button Accent With Fallback',
        language: 'css',
        prompt: 'Style `.chip` so its background uses `--chip-bg`, falling back to `#eef4ff` if `--chip-bg` is not defined.',
        hint: 'Pass the fallback value as the second argument to `var()`.',
        solution: `.chip {\n  background: var(--chip-bg, #eef4ff);\n  padding: 6px 12px;\n  border-radius: 999px;\n}`,
      },
    ],
    quiz: [
      {
        question: 'Where should global CSS custom properties be declared so every element on the page can access them?',
        options: ['Inside `body *`', 'Inside `:root`', 'Inside `@variables`', 'Inside `var()`'],
        correct: 1,
        explanation: '`:root` matches the top-level `<html>` element with higher specificity, making variables declared there inherit across the entire document.',
      },
      {
        question: 'What happens if `--accent` is undefined in `color: var(--accent, teal);`?',
        options: [
          'The browser throws a CSS syntax error',
          'The property is ignored completely',
          'The browser applies `teal` as the fallback color',
          'It resets `--accent` globally to `teal`',
        ],
        correct: 2,
        explanation: 'The second argument inside `var()` acts as a fallback value used only when the requested custom property is undefined.',
      },
    ],
    revisionNotes: [
      'Declare custom properties with `--name: value;` and consume them with `var(--name, fallback)`.',
      'Variable names are **case-sensitive** (`--color` ≠ `--Color`).',
      'Declare global tokens in `:root`; scope component overrides on classes like `.card` or `.dark-theme`.',
      'CSS variables stay live at runtime, enabling instant theming, `calc()` math, and JavaScript updates.',
    ],
    sandbox: {
      title: 'Live Theme Switcher with CSS Variables',
      description: 'Click the button in the preview to toggle .dark-theme — one class swaps every variable!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="panel" id="panel">
  <h2>CSS Variables Theme</h2>
  <p>Change --btn-bg in CSS or click below to flip themes.</p>
  <button class="button" id="toggle">Toggle Dark Theme</button>
</div>`,
      css: `:root {
  --bg-color: white;
  --text-color: #14181f;
  --btn-padding: 10px 20px;
  --btn-color: #fff;
  --btn-bg: #2ecc71;
}
.panel {
  padding: 20px;
  border-radius: 10px;
  border: 1px solid #d6dbe3;
  background-color: var(--bg-color);
  color: var(--text-color);
  transition: background-color 0.25s, color 0.25s;
}
.dark-theme {
  --bg-color: #121212;
  --text-color: #ffffff;
  --btn-bg: #235beb;
}
.button {
  padding: var(--btn-padding);
  color: var(--btn-color);
  background-color: var(--btn-bg);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
}`,
      js: `document.getElementById('toggle').addEventListener('click', () => {
  document.getElementById('panel').classList.toggle('dark-theme');
});`,
    },
  },
  {
    slug: 'css-transitions-and-animations',
    order: 33,
    part: 'css',
    title: 'CSS Transitions and Animations',
    pages: 'pp. 114–118',
    summary: 'Create smooth hover transitions, @keyframes animations, looping effects, animation properties, and combined interactions without JavaScript.',
    relatedDays: [11],
    difficulty: 'Intermediate',
    readMinutes: 9,
    objectives: [
      'Animate state changes smoothly using `transition` shorthand and longhand properties.',
      'Build multi-step motion sequences with `@keyframes` and `animation`.',
      'Configure duration, delay, iteration count, direction, fill mode, and play state.',
      'Keep motion performant and accessible with `prefers-reduced-motion`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'CSS gives you two complementary motion tools without writing a line of JavaScript: **transitions** smoothly interpolate between two states (like normal → `:hover`), while **animations** run multi-step `@keyframes` sequences automatically on load or on repeat.',
      },
      { type: 'h3', text: '1. CSS Transitions' },
      {
        type: 'p',
        text: 'A transition defines how a CSS property eases from an old value to a new value whenever a trigger (hover, focus, class toggle) occurs.',
      },
      {
        type: 'code',
        label: 'Transition syntax in action',
        language: 'css',
        source: `/* Syntax: transition: property duration timing-function delay; */
.pill {
  display: inline-block;
  padding: 10px 16px;
  background: #235beb;
  color: #fff;
  border-radius: 8px;
  transition: transform 0.25s ease 0s;
}

.pill:hover {
  transform: translateY(-4px);
}`,
        output: 'Hovering lifts the blue pill smoothly upward by 4px over 0.25 seconds.',
        explanation: 'Put `transition` on the **base selector** (`.pill`), not only on `:hover`, so the element eases smoothly both in and back out.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="pill">Hover to lift me</div>`,
          css: `.pill {
  display: inline-block;
  margin-top: 8px;
  padding: 10px 16px;
  background: #235beb;
  color: #fff;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.25s ease 0s;
}
.pill:hover {
  transform: translateY(-4px);
}`,
        },
      },
      {
        type: 'list',
        items: [
          '`property`: the property to animate (e.g., `background-color`, `transform`, `opacity`).',
          '`duration`: how long the change takes (e.g., `0.3s`, `250ms`).',
          '`timing-function`: acceleration curve (`ease`, `linear`, `ease-in`, `ease-out`, `ease-in-out`).',
          '`delay`: optional wait before the transition starts (e.g., `0.1s`).',
        ],
      },
      {
        type: 'code',
        label: 'Hover color transition',
        language: 'css',
        source: `.button {
  background-color: blue;
  color: white;
  border: 0;
  padding: 10px 18px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.button:hover {
  background-color: green;
}`,
        output: 'Hovering smoothly blends the button background from blue to green over 0.3 seconds.',
        explanation: 'Explicitly naming `background-color` keeps the browser from unnecessarily watching unrelated properties.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<button class="button">Hover me</button>`,
          css: `.button {
  background-color: blue;
  color: white;
  border: 0;
  padding: 10px 18px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
}
.button:hover {
  background-color: green;
}`,
        },
      },
      { type: 'h4', text: 'Shorthand vs Longhand' },
      {
        type: 'code',
        label: 'Shorthand transition',
        language: 'css',
        source: `.demo-btn {
  padding: 10px 16px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 6px;
  transition: all 0.5s ease;
}

.demo-btn:hover {
  background: #235beb;
  color: #fff;
}`,
        output: 'Hovering animates background and text color smoothly together over half a second.',
        explanation: '`transition: all 0.5s ease;` is concise for quick demos, though production code usually lists specific properties (like `transform, opacity, background-color`) for better performance.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<button class="demo-btn">Shorthand hover</button>`,
          css: `.demo-btn {
  padding: 10px 16px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.5s ease;
}
.demo-btn:hover {
  background: #235beb;
  color: #fff;
}`,
        },
      },
      {
        type: 'code',
        label: 'Longhand transition',
        language: 'css',
        source: `.long-btn {
  padding: 10px 16px;
  background-color: #235beb;
  color: #fff;
  border: 0;
  border-radius: 6px;
  transition-property: background-color;
  transition-duration: 0.5s;
  transition-timing-function: ease;
  transition-delay: 0.1s;
}

.long-btn:hover {
  background-color: #04754c;
}`,
        output: 'After a tiny 0.1s pause, hovering glides the button background from blue to green.',
        explanation: 'Longhand properties make it crystal clear what each value controls—and let you override just one detail (like `transition-delay`) later.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<button class="long-btn">Hover (0.1s delay)</button>`,
          css: `.long-btn {
  padding: 10px 16px;
  background-color: #235beb;
  color: #fff;
  border: 0;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition-property: background-color;
  transition-duration: 0.5s;
  transition-timing-function: ease;
  transition-delay: 0.1s;
}
.long-btn:hover {
  background-color: #04754c;
}`,
        },
      },
      { type: 'h3', text: '2. CSS Animations (`@keyframes`)' },
      {
        type: 'p',
        text: 'Use `@keyframes` when you want choreographed entrance effects, spinners, pulsing badges, or self-running motion that does not require hover.',
      },
      {
        type: 'code',
        label: 'Slide-in keyframe animation',
        language: 'css',
        source: `/* Syntax: animation: name duration timing delay count direction; */
@keyframes slideIn {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.box {
  width: 120px;
  height: 70px;
  display: grid;
  place-items: center;
  background-color: #dc2626;
  color: #fff;
  border-radius: 8px;
  animation: slideIn 1s ease-in-out;
}`,
        output: 'The red box slides smoothly in from the left while fading from transparent to solid over 1 second.',
        explanation: '`from` and `to` map to `0%` and `100%`. You can add intermediate stops like `50%` for multi-stage sequences. Re-run the preview to replay the entrance!',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="box">Slide In</div>`,
          css: `@keyframes slideIn {
  from {
    transform: translateX(-100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}
.box {
  width: 120px;
  height: 70px;
  display: grid;
  place-items: center;
  background-color: #dc2626;
  color: #fff;
  font-weight: 700;
  border-radius: 8px;
  animation: slideIn 1s ease-in-out;
}`,
        },
      },
      { type: 'h3', text: 'Animation Properties Reference' },
      {
        type: 'table',
        columns: ['Property', 'Description'],
        rows: [
          ['`animation-name`', 'Name of the `@keyframes` block to execute'],
          ['`animation-duration`', 'Length of one animation cycle (e.g., `1s`, `600ms`)'],
          ['`animation-delay`', 'Wait time before starting playback'],
          ['`animation-iteration-count`', 'Repeat count (number or `infinite`)'],
          ['`animation-direction`', '`normal`, `reverse`, `alternate`, or `alternate-reverse`'],
          ['`animation-fill-mode`', 'Styles retained before/after playback (`forwards`, `backwards`, `both`)'],
          ['`animation-play-state`', '`running` or `paused` (great for pausing on hover)'],
        ],
      },
      { type: 'h3', text: 'Looping Animations' },
      {
        type: 'code',
        label: 'Infinite pulse effect',
        language: 'css',
        source: `.pulse {
  display: inline-block;
  padding: 12px 20px;
  background: #e2f7ed;
  color: #04754c;
  font-weight: 700;
  border-radius: 8px;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}`,
        output: 'The mint badge breathes smoothly upward to 110% size and back down continuously every 2 seconds.',
        explanation: 'Sharing `0%, 100%` ensures the start and end keyframes match seamlessly, preventing a jarring jump when the loop restarts.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:12px;"><div class="pulse">Live Pulse</div></div>`,
          css: `.pulse {
  display: inline-block;
  padding: 12px 20px;
  background: #e2f7ed;
  color: #04754c;
  font-weight: 700;
  border-radius: 8px;
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}`,
        },
      },
      { type: 'h3', text: 'Combining Transitions and Animations' },
      {
        type: 'code',
        label: 'Entrance animation + hover transition',
        language: 'css',
        source: `@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}

.card {
  display: inline-block;
  padding: 18px 22px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 10px;
  font-weight: 600;
  transition: transform 0.3s ease;
  animation: fadeIn 1s ease;
}

.card:hover {
  transform: scale(1.05);
}`,
        output: 'The card fades in smoothly on load, then gently enlarges by 5% whenever you hover over it.',
        explanation: 'Use `@keyframes` for entrance or ambient cues, and `transition` for responsive pointer/keyboard feedback.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:12px;"><div class="card">FadeIn + Hover Scale</div></div>`,
          css: `@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.card {
  display: inline-block;
  padding: 18px 22px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 10px;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.3s ease;
  animation: fadeIn 1s ease;
}
.card:hover {
  transform: scale(1.05);
}`,
        },
      },
      {
        type: 'warning',
        label: 'Respect reduced-motion accessibility settings',
        text: 'Vestibular disorders can make looping or sweeping motion uncomfortable. Wrap or tone down motion using `@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }`.',
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `.btn:hover {\n  transition: background-color 0.3s;\n  background-color: green;\n}`,
        right: `.btn {\n  background-color: blue;\n  transition: background-color 0.3s;\n}\n.btn:hover {\n  background-color: green;\n}`,
        why: 'Putting `transition` only on `:hover` animates when entering hover, then snaps back abruptly the instant the cursor leaves.',
      },
      {
        language: 'css',
        wrong: `.panel {\n  transition: all 0.3s;\n}\n.panel:hover {\n  width: 240px;\n  height: 180px;\n}`,
        right: `.panel {\n  transition: transform 0.3s ease, opacity 0.3s ease;\n}\n.panel:hover {\n  transform: scale(1.04);\n}`,
        why: 'Animating layout properties (`width`, `height`, `top`, `left`) forces the browser to recalculate layout every frame. Animating `transform` and `opacity` stays smooth at 60fps.',
      },
    ],
    bestPractices: [
      'Animate `transform` and `opacity` whenever possible for smooth, GPU-composited motion.',
      'Keep UI transitions snappy (`150ms–300ms`) so interfaces feel responsive instead of sluggish.',
      'Pause decorative infinite animations on hover (`animation-play-state: paused`) if they contain readable text.',
      'Always honor `@media (prefers-reduced-motion: reduce)` for accessible motion design.',
    ],
    practice: [
      {
        title: 'Smooth Focus/Hover Button',
        language: 'css',
        prompt: 'Transition `.cta` smoothly over `0.2s` so hovering lifts it upward `2px` and deepens its background color.',
        hint: 'List both `transform` and `background-color` inside `transition` on `.cta`.',
        solution: `.cta {\n  background-color: #235beb;\n  color: #fff;\n  transition: transform 0.2s ease, background-color 0.2s ease;\n}\n\n.cta:hover {\n  background-color: #1d4ed8;\n  transform: translateY(-2px);\n}`,
      },
      {
        title: 'Retain Final Keyframe State',
        language: 'css',
        prompt: 'Animate `.banner` with `@keyframes riseIn` over `0.6s` from `opacity: 0; transform: translateY(16px);` to `opacity: 1; transform: translateY(0);` and keep the final frame applied.',
        hint: 'Set `animation-fill-mode: forwards` (or append `forwards` in shorthand).',
        solution: `@keyframes riseIn {\n  from {\n    opacity: 0;\n    transform: translateY(16px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n.banner {\n  animation: riseIn 0.6s ease forwards;\n}`,
      },
    ],
    quiz: [
      {
        question: 'Which property tells a CSS `@keyframes` animation to keep its final frame styles after finishing?',
        options: ['`animation-direction: alternate`', '`animation-fill-mode: forwards`', '`animation-iteration-count: 1`', '`animation-play-state: paused`'],
        correct: 1,
        explanation: '`animation-fill-mode: forwards` preserves the values computed by the final keyframe once playback ends.',
      },
      {
        question: 'Which pair of CSS properties is generally the smoothest (most GPU-friendly) to animate?',
        options: ['`width` and `height`', '`margin` and `padding`', '`transform` and `opacity`', '`top` and `left`'],
        correct: 2,
        explanation: '`transform` and `opacity` bypass expensive layout recalculations and run smoothly on the compositor thread.',
      },
    ],
    revisionNotes: [
      'Use `transition` for smooth two-state interactions (`:hover`, `:focus`, class toggles).',
      'Declare `transition` on the **base selector**, not just `:hover`, so both directions animate.',
      'Use `@keyframes` + `animation` for multi-step entrances, loops (`infinite`), and self-running effects.',
      'Prefer `transform` and `opacity` for 60fps performance and keep durations crisp (150–300ms).',
      'Always respect `@media (prefers-reduced-motion: reduce)` for accessibility.',
    ],
    sandbox: {
      title: 'Live Transitions & Keyframe Animations',
      description: 'Hover the button and card to see transitions; watch pulse and fadeIn run automatically!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="row">
  <button class="button">Hover me!</button>
  <div class="pulse">Pulse</div>
  <div class="card">FadeIn + Hover Scale</div>
</div>`,
      css: `.row { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; padding: 12px; }
.button {
  background-color: #235beb; color: white; border: 0; border-radius: 8px;
  padding: 12px 18px; font-weight: 600; cursor: pointer;
  transition: background-color 0.3s ease;
}
.button:hover { background-color: #04754c; }
.pulse {
  padding: 14px 20px; border-radius: 8px; background: #e2f7ed; color: #04754c; font-weight: 700;
  animation: pulse 2s infinite;
}
@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}
.card {
  padding: 16px 20px; border-radius: 10px; background: #eef4ff; border: 1px solid #235beb;
  font-weight: 600;
  transition: transform 0.3s;
  animation: fadeIn 1s ease;
}
.card:hover { transform: scale(1.05); }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }`,
    },
  },
  {
    slug: 'css-transformations',
    order: 34,
    part: 'css',
    title: 'CSS Transformations',
    pages: 'pp. 119–122',
    summary: 'Visually move, rotate, resize, and skew elements with transform, transform-origin, combined transform order, and 3D rotation.',
    relatedDays: [11],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Apply 2D transform functions: `translate()`, `rotate()`, `scale()`, `skew()`, and `matrix()`.',
      'Shift the pivot point of rotations and scales using `transform-origin`.',
      'Explain why transform function order changes the final visual position.',
      'Introduce 3D depth with `perspective`, `rotateX()`, `rotateY()`, `rotateZ()`, and `transform-style`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'CSS **transforms** visually shift, spin, resize, or slant elements **without pushing sibling elements around**—because transformed visuals paint on a layer separate from normal layout geometry. That makes `transform` ideal for micro-interactions, cards, icons, and smooth animations.',
      },
      { type: 'h3', text: '1. The `transform` Property' },
      {
        type: 'code',
        label: 'Applying a single or combined transform',
        language: 'css',
        source: `/* Syntax: transform: function(value); */
.box {
  display: inline-block;
  padding: 14px 18px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 8px;
  transform: translateX(40px) rotate(12deg) scale(1.1);
}`,
        output: 'The blue box moves 40px right, tilts 12° clockwise, and grows 10% larger without moving surrounding elements.',
        explanation: 'Space-separate multiple transform functions inside one `transform` declaration so they stack instead of overwriting each other.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:20px;"><div class="box">Combined transform</div></div>`,
          css: `.box {
  display: inline-block;
  padding: 14px 18px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 8px;
  font-weight: 600;
  transform: translateX(40px) rotate(12deg) scale(1.1);
}`,
        },
      },
      { type: 'h3', text: '2. Core 2D Transform Functions' },
      { type: 'h4', text: 'a. `translate()` — Move' },
      {
        type: 'list',
        items: [
          '`translateX(50px)` shifts horizontally (positive moves right, negative moves left).',
          '`translateY(30px)` shifts vertically (positive moves down, negative moves up).',
          '`translate(50px, 30px)` moves along both axes at once.',
        ],
      },
      {
        type: 'code',
        label: 'Translating an element',
        language: 'css',
        source: `.box {
  transform: translateX(50px); /* moves 50px right */
}`,
        output: 'The blue box shifts 50px to the right relative to the dashed original slot.',
        explanation: 'Percentage values inside `translate()` are relative to the **element’s own size**, which powers the classic `transform: translate(-50%, -50%)` centering trick.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="display:inline-block; border:2px dashed #94a3b8; border-radius:8px; padding:2px;">
  <div class="box">translateX(50px)</div>
</div>`,
          css: `.box {
  padding: 12px 16px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
  transform: translateX(50px);
}`,
        },
      },
      { type: 'h4', text: 'b. `rotate()` — Spin' },
      {
        type: 'p',
        text: 'Positive angles spin **clockwise** (`rotate(45deg)`); negative angles spin **counter-clockwise** (`rotate(-45deg)`).',
      },
      {
        type: 'code',
        label: 'Positive and negative rotation',
        language: 'css',
        source: `.cw {
  transform: rotate(20deg);
}

.ccw {
  transform: rotate(-20deg);
}`,
        output: 'One badge tilts 20° clockwise while its neighbor tilts 20° counter-clockwise.',
        explanation: 'Angles can also be written in `turn` (e.g., `rotate(0.5turn)` = `180deg`) or `rad`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="display:flex; gap:28px; padding:24px;">
  <div class="box cw">+20deg</div>
  <div class="box ccw">-20deg</div>
</div>`,
          css: `.box {
  padding: 12px 18px;
  background: #ffe4b5;
  border: 2px solid #d97706;
  border-radius: 6px;
  font-weight: 700;
}
.cw { transform: rotate(20deg); }
.ccw { transform: rotate(-20deg); }`,
        },
      },
      { type: 'h4', text: 'c. `scale()` — Resize' },
      {
        type: 'list',
        items: [
          '`scale(1.5)` enlarges both width and height to 150%; `scale(0.8)` shrinks to 80%.',
          '`scaleX(2)` stretches horizontally only; `scaleY(0.5)` squashes vertically only.',
        ],
      },
      {
        type: 'code',
        label: 'Scaling an element proportionally',
        language: 'css',
        source: `.box {
  transform: scale(1.3); /* 1.3x bigger visually */
}`,
        output: 'The scaled badge renders 30% larger than its normal sibling while leaving document layout untouched.',
        explanation: 'Unlike changing `font-size` or `width`, `scale()` never shoves surrounding elements out of the way.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="display:flex; gap:36px; align-items:center; padding:22px;">
  <div class="box">1x</div>
  <div class="box big">scale(1.3)</div>
</div>`,
          css: `.box {
  padding: 10px 16px;
  background: #e2f7ed;
  border: 2px solid #04754c;
  border-radius: 6px;
  font-weight: 700;
}
.big { transform: scale(1.3); }`,
        },
      },
      { type: 'h4', text: 'd. `skew()` — Slant' },
      {
        type: 'list',
        items: [
          '`skew(20deg, 10deg)` slants along both the X and Y axes.',
          '`skewX(20deg)` or `skewY(10deg)` targets one axis individually.',
        ],
      },
      {
        type: 'code',
        label: 'Skewing along X and Y',
        language: 'css',
        source: `.box {
  transform: skew(20deg, 10deg);
}`,
        output: 'The rectangle slants dynamically into a tilted parallelogram.',
        explanation: 'Subtle horizontal skew (`skewX(-12deg)`) is popular for dynamic ribbon badges and stylized callouts.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:26px;"><div class="box">skew(20deg, 10deg)</div></div>`,
          css: `.box {
  display: inline-block;
  padding: 12px 18px;
  background: #eef4ff;
  border: 2px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
  transform: skew(20deg, 10deg);
}`,
        },
      },
      { type: 'h4', text: 'e. `matrix()` — 2D Matrix Shorthand' },
      {
        type: 'p',
        text: '`matrix(a, b, c, d, tx, ty)` packs scaling, skewing, rotation, and translation into one 6-value 2D matrix. Developers rarely hand-write it because it is hard to read, though browsers compute it under the hood.',
      },
      {
        type: 'code',
        label: '2D matrix() example',
        language: 'css',
        source: `.box {
  /* matrix(scaleX, skewY, skewX, scaleY, translateX, translateY) */
  transform: matrix(1.1, 0, -0.2, 1, 24, 0);
}`,
        output: 'Slightly widens, slants horizontally, and shifts the box 24px right in a single function.',
        explanation: 'Use readable named functions (`translate`, `rotate`, `scale`) in your own stylesheets; expect `matrix(...)` mostly when inspecting computed styles in DevTools.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:18px;"><div class="box">matrix(1.1, 0, -0.2, 1, 24, 0)</div></div>`,
          css: `.box {
  display: inline-block;
  padding: 12px 18px;
  background: #f3f5f8;
  border: 2px solid #475569;
  border-radius: 6px;
  font-weight: 600;
  transform: matrix(1.1, 0, -0.2, 1, 24, 0);
}`,
        },
      },
      { type: 'h3', text: '3. `transform-origin`' },
      {
        type: 'p',
        text: 'By default, rotations and scales pivot from the **center** (`50% 50%`). Override `transform-origin` to hinge from a corner or edge—for example `top left` or `bottom center`.',
      },
      {
        type: 'code',
        label: 'Pivoting from top left',
        language: 'css',
        source: `.box {
  transform: rotate(25deg);
  transform-origin: top left;
}`,
        output: 'The blue box swings downward like a door hinged at its top-left corner, unlike the center-pivoting dashed comparison.',
        explanation: 'Try changing `top left` to `bottom right` or `center` in the runner to see the pivot dot shift behavior immediately.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:26px;">
  <div class="box origin">origin: top left</div>
</div>`,
          css: `.box {
  display: inline-block;
  padding: 12px 18px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 6px;
  font-weight: 600;
}
.origin {
  transform: rotate(25deg);
  transform-origin: top left;
}`,
        },
      },
      { type: 'h3', text: '4. Order Matters When Combining Transforms' },
      {
        type: 'p',
        text: 'Transforms evaluate from **left to right** in the element’s current local coordinate system. Rotating *before* translating turns the X-axis itself, sending the box diagonally!',
      },
      {
        type: 'code',
        label: 'Comparing transform order',
        language: 'css',
        source: `.translate-first {
  transform: translateX(80px) rotate(30deg);
}

.rotate-first {
  transform: rotate(30deg) translateX(80px);
}`,
        output: 'The green box moves horizontally right and then tilts 30°; the amber box tilts first and then slides 80px downward along its tilted X-axis.',
        explanation: 'Because every transform mutates the coordinate system for the next function, swapping the order produces visibly different final positions.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div style="padding:18px; display:grid; gap:26px;">
  <div class="box translate-first">translateX → rotate</div>
  <div class="box rotate-first">rotate → translateX</div>
</div>`,
          css: `.box {
  width: 170px;
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: 600;
  font-size: 13px;
}
.translate-first {
  background: #e2f7ed;
  border: 2px solid #04754c;
  transform: translateX(80px) rotate(30deg);
}
.rotate-first {
  background: #ffe4b5;
  border: 2px solid #d97706;
  transform: rotate(30deg) translateX(80px);
}`,
        },
      },
      { type: 'h3', text: '5. 3D Transforms (Intro)' },
      {
        type: 'list',
        items: [
          '`rotateX()`, `rotateY()`, and `rotateZ()` tilt elements around three-dimensional axes.',
          'Set `perspective` on the **parent container** (e.g., `perspective: 500px;`) so receding edges appear smaller with convincing 3D depth.',
          '`transform-style: preserve-3d;` lets nested children keep their own 3D positions (useful for flip cards).',
        ],
      },
      {
        type: 'code',
        label: '3D rotation with perspective',
        language: 'css',
        source: `.scene {
  perspective: 500px;
  padding: 20px;
}

.box {
  display: inline-block;
  padding: 20px 26px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 8px;
  font-weight: 700;
  transform: rotateY(38deg);
  transform-style: preserve-3d;
}`,
        output: 'The card tilts backward into the screen along the Y-axis with realistic foreshortening.',
        explanation: 'Without `perspective` on `.scene`, `rotateY(38deg)` looks flat—like simply squashing the card horizontally with `scaleX()`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="scene"><div class="box">3D rotateY(38deg)</div></div>`,
          css: `.scene {
  perspective: 500px;
  padding: 20px;
}
.box {
  display: inline-block;
  padding: 20px 26px;
  background: #dce7ff;
  border: 2px solid #235beb;
  border-radius: 8px;
  font-weight: 700;
  transform: rotateY(38deg);
  transform-style: preserve-3d;
}`,
        },
      },
      { type: 'h3', text: 'Quick Reference Summary' },
      {
        type: 'table',
        columns: ['Transform Function', 'What It Does'],
        rows: [
          ['`translate(x, y)`', 'Shifts position without altering layout flow'],
          ['`rotate(angle)`', 'Spins clockwise (+) or counter-clockwise (−)'],
          ['`scale(x, y)`', 'Enlarges (> 1) or shrinks (< 1) visually'],
          ['`skew(ax, ay)`', 'Slants along the X and/or Y axis'],
          ['`matrix(a,b,c,d,tx,ty)`', 'Compact 2D matrix combining multiple transforms'],
        ],
      },
      {
        type: 'p',
        text: 'CSS transforms are foundational building blocks for polished UI motion—pairing seamlessly with `transition` and `@keyframes` animations.',
      },
    ],
    mistakes: [
      {
        language: 'css',
        wrong: `.card:hover {\n  transform: translateY(-6px);\n  transform: scale(1.04); /* overwrites translateY! */\n}`,
        right: `.card:hover {\n  transform: translateY(-6px) scale(1.04);\n}`,
        why: 'Writing a second `transform` declaration completely replaces the first one. Combine every function in a single space-separated `transform` property.',
      },
      {
        language: 'css',
        wrong: `.scene .card {\n  transform: rotateY(45deg);\n  /* missing perspective on .scene */\n}`,
        right: `.scene {\n  perspective: 600px;\n}\n.scene .card {\n  transform: rotateY(45deg);\n}`,
        why: 'Without `perspective` on the parent container (or as a leading `perspective(...)` function), 3D rotations appear flat instead of showing depth.',
      },
    ],
    bestPractices: [
      'Always combine multiple transform functions in one `transform` line—never repeat two separate `transform:` declarations expecting them to merge.',
      'Use `transform` instead of `left`/`top`/`width` inside hover transitions and keyframe animations to keep frames silky smooth.',
      'Set `transform-origin` deliberately for hinges, dropdown reveals, and progress bars.',
      'Keep hover scales and tilts subtle (`scale(1.03–1.06)`, `rotate(2–5deg)`) so text remains sharp and easy to read.',
    ],
    practice: [
      {
        title: 'Center Any Modal With translate',
        language: 'css',
        prompt: 'Write CSS for `.modal` using `position: fixed`, `top: 50%`, `left: 50%`, and `transform` so its center sits dead-center in the viewport regardless of its own width or height.',
        hint: 'Shift the element back by half of its own size using negative percentage `translate()`.',
        solution: `.modal {\n  position: fixed;\n  top: 50%;\n  left: 50%;\n  transform: translate(-50%, -50%);\n}`,
      },
      {
        title: 'Door-Hinge Hover Flip',
        language: 'css',
        prompt: 'Rotate `.flap` by `15deg` on hover while keeping its left edge pinned as the hinge point, smoothly animated over `0.3s`.',
        hint: 'Use `transform-origin: left center` paired with `transition: transform 0.3s ease`.',
        solution: `.flap {\n  transform-origin: left center;\n  transition: transform 0.3s ease;\n}\n\n.flap:hover {\n  transform: rotate(15deg);\n}`,
      },
    ],
    quiz: [
      {
        question: 'Which rule happens when you write two separate `transform` properties inside the same selector?',
        options: [
          'Both transforms merge automatically',
          'The second `transform` completely overwrites the first',
          'The first `transform` locks and ignores the second',
          'Only `rotate()` merges; others overwrite',
        ],
        correct: 1,
        explanation: 'CSS cascades properties independently, so a second `transform:` replaces the entire first value. Always space-separate multiple functions in one declaration.',
      },
      {
        question: 'Where should `perspective: 500px;` be placed to give child cards realistic 3D depth during `rotateY()`?',
        options: ['On the `:root` only', 'On the parent container wrapping the rotated card', 'Inside `@keyframes`', 'On `body` only when using `position: fixed`'],
        correct: 1,
        explanation: 'Setting `perspective` on the parent container establishes a shared 3D vanishing point for its direct children.',
      },
    ],
    revisionNotes: [
      '`translate`, `rotate`, `scale`, and `skew` alter visual rendering without disturbing document flow.',
      'Combine multiple functions in a single space-separated `transform` line — order evaluates left to right.',
      'Change pivot corners with `transform-origin` (default is `center` / `50% 50%`).',
      'For 3D depth (`rotateX`, `rotateY`, `rotateZ`), add `perspective` on the parent element.',
      'Pair transforms with `transition` or `@keyframes` for smooth, compositor-friendly motion.',
    ],
    sandbox: {
      title: 'Test CSS Transforms Live',
      description: 'Hover each box to see translate, rotate, scale, skew, and 3D rotateY in action!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="grid">
  <div class="box t">translate</div>
  <div class="box r">rotate</div>
  <div class="box s">scale</div>
  <div class="box k">skew</div>
  <div class="box d3">3D rotateY</div>
</div>`,
      css: `.grid { display: flex; flex-wrap: wrap; gap: 16px; padding: 20px; perspective: 500px; }
.box {
  width: 96px; height: 64px; display: grid; place-items: center;
  border-radius: 8px; background: #eef4ff; border: 2px solid #235beb;
  font-weight: 600; font-size: 12px; transition: transform 0.35s ease;
}
.t:hover { transform: translate(16px, -8px); }
.r:hover { transform: rotate(25deg); }
.s:hover { transform: scale(1.25); }
.k:hover { transform: skew(16deg, 6deg); }
.d3:hover { transform: rotateY(45deg); }`,
    },
  },
]

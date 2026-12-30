import type { HandbookChapter } from '../types'

export const cssPart2: HandbookChapter[] = [
  {
    slug: 'css-display-property',
    order: 27,
    part: 'css',
    title: 'The Display Property in CSS',
    pages: 'pp. 84–87',
    summary: 'Control element layout behavior with block, inline, inline-block, none, and an introduction to flex and grid.',
    relatedDays: [7, 8],
    blocks: [
      { type: 'p', text: 'The `display` property controls **how an element is rendered** on the page — whether it takes up a full line, shares space with others, behaves like a container, or is completely hidden. Understanding how `display` works is critical to mastering layout in CSS.' },
      { type: 'h3', text: 'Common Display Values' },
      { type: 'h4', text: '1. `block`' },
      {
        type: 'list',
        items: ['The element takes up the **full width** of its container.', 'Starts on a **new line**.'],
      },
      { type: 'p', text: 'Examples of block elements: `<div>`, `<p>`, `<h1>`–`<h6>`, `<section>`, `<article>`.' },
      { type: 'code', language: 'css', source: `div {\n  display: block;\n}` },
      { type: 'h4', text: '2. `inline`' },
      {
        type: 'list',
        items: [
          'The element takes up **only as much width as its content**.',
          'Can appear **next to** other inline elements.',
          '**Cannot set** width, height, margin-top/bottom, or padding-top/bottom effectively.',
        ],
      },
      { type: 'p', text: 'Examples: `<span>`, `<a>`, `<strong>`, `<em>`.' },
      { type: 'code', language: 'css', source: `span {\n  display: inline;\n}` },
      { type: 'h4', text: '3. `inline-block`' },
      {
        type: 'list',
        items: [
          'Behaves like `inline` **but allows width, height, margin, and padding** to be set.',
          'Does **not** force a line break.',
        ],
      },
      { type: 'code', language: 'css', source: `button {\n  display: inline-block;\n  width: 150px;\n  height: 40px;\n}` },
      { type: 'h4', text: '4. `none`' },
      {
        type: 'list',
        items: ['Completely **hides** the element from the page.', 'The element is **not rendered**, and does **not take up any space**.'],
      },
      { type: 'code', language: 'css', source: `.alert {\n  display: none;\n}`, explanation: 'Useful for toggling visibility dynamically (e.g., with JavaScript).' },
      { type: 'h4', text: '5. `flex` and `grid` (Modern Layouts)' },
      {
        type: 'list',
        items: ['`flex` enables 1D flexible layouts.', '`grid` enables 2D grid layouts.'],
      },
      { type: 'h3', text: 'Visual Example' },
      {
        type: 'code',
        language: 'html',
        source: `<div style="display: inline-block; width: 100px; background: lightgray;">
  Box 1
</div>
<div style="display: inline-block; width: 100px; background: lightblue;">
  Box 2
</div>`,
        explanation: 'These boxes appear **side by side** with a fixed width.',
        run: {
          mode: 'web',
          html: `<div style="display: inline-block; width: 100px; padding: 10px; background: lightgray;">Box 1</div>
<div style="display: inline-block; width: 100px; padding: 10px; background: lightblue;">Box 2</div>`,
        },
      },
      { type: 'h3', text: 'Changing Display in Practice' },
      {
        type: 'code',
        language: 'css',
        source: `nav {
  display: block;
}

nav a {
  display: inline-block;
  padding: 10px;
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '`block`: Full width, starts new line.',
          '`inline`: Sits within a line, no block features.',
          '`inline-block`: Inline behavior with block features.',
          '`none`: Removes the element completely.',
          '`flex` and `grid`: Modern layouts covered next.',
        ],
      },
    ],
    sandbox: {
      title: 'Test block, inline-block & none',
      description: 'Change display: inline-block to block or none to see how the layout shifts.',
      mode: 'web',
      defaultTab: 'css',
      html: `<nav>
  <a href="#">Home</a>
  <a href="#">About</a>
  <a href="#">Contact</a>
</nav>
<hr>
<div class="box one">Box 1</div>
<div class="box two">Box 2</div>
<div class="alert">Hidden with display: none</div>`,
      css: `nav { display: block; background: #eef4ff; padding: 6px; }
nav a { display: inline-block; padding: 10px; color: #235beb; font-weight: 600; }
.box { display: inline-block; width: 110px; padding: 14px; text-align: center; font-weight: 600; }
.one { background: lightgray; }
.two { background: lightblue; }
.alert { display: none; background: #fff0f1; padding: 8px; }`,
    },
  },
  {
    slug: 'positioning-in-css',
    order: 28,
    part: 'css',
    title: 'Positioning in CSS',
    pages: 'pp. 88–91',
    summary: 'Master static, relative, absolute, fixed, sticky, offset properties (top/right/bottom/left), and z-index stacking.',
    relatedDays: [9],
    sourceNote: 'PDF pages 92–94 are blank separator pages in the original handbook.',
    blocks: [
      { type: 'p', text: 'CSS positioning allows you to **move elements** from their default flow and place them **precisely** where you want on the page. It’s an essential part of creating modern, interactive layouts.' },
      { type: 'h3', text: 'The `position` Property' },
      {
        type: 'table',
        columns: ['Value', 'Description'],
        rows: [
          ['`static`', 'Default. Element stays in the normal document flow'],
          ['`relative`', 'Moves the element **relative to its normal position**'],
          ['`absolute`', 'Removes from flow; positions **relative to nearest positioned ancestor**'],
          ['`fixed`', 'Positions the element **relative to the browser window**, even on scroll'],
          ['`sticky`', 'Behaves like `relative`, but sticks to a position while scrolling'],
        ],
      },
      { type: 'h4', text: '1. `static` (Default)' },
      { type: 'code', language: 'css', source: `div {\n  position: static;\n}`, explanation: 'You **can’t move** statically positioned elements with `top`, `left`, etc.' },
      { type: 'h4', text: '2. `relative`' },
      { type: 'code', language: 'css', source: `.box {\n  position: relative;\n  top: 20px;\n  left: 10px;\n}`, explanation: 'It stays in the document flow, but shifts slightly.' },
      { type: 'h4', text: '3. `absolute`' },
      {
        type: 'list',
        items: [
          'Removes the element from normal flow.',
          'Positions it **relative to the closest ancestor with `position` set** (not `static`).',
          'If no positioned ancestor, it uses the `<html>` element.',
        ],
      },
      {
        type: 'code',
        language: 'css',
        source: `.parent {
  position: relative;
}

.child {
  position: absolute;
  top: 0;
  right: 0;
}`,
        explanation: 'The `.child` will stick to the top-right of `.parent`.',
      },
      { type: 'h4', text: '4. `fixed`' },
      {
        type: 'list',
        items: ['Stays in a fixed position **relative to the viewport**.', '**Does not move** when scrolling.'],
      },
      {
        type: 'code',
        language: 'css',
        source: `.banner {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
}`,
        explanation: 'Great for sticky headers, floating buttons, or back-to-top links.',
      },
      { type: 'h4', text: '5. `sticky`' },
      {
        type: 'list',
        items: ['Acts like `relative` until a scroll threshold is reached, then behaves like `fixed`.'],
      },
      {
        type: 'code',
        language: 'css',
        source: `.heading {
  position: sticky;
  top: 0;
  background: white;
}`,
      },
      { type: 'h3', text: '`top`, `right`, `bottom`, `left`' },
      { type: 'p', text: 'These properties **only work** with `relative`, `absolute`, `fixed`, or `sticky`.' },
      { type: 'code', language: 'css', source: `.box {\n  position: absolute;\n  top: 50px;\n  left: 100px;\n}` },
      { type: 'h3', text: '`z-index`' },
      { type: 'p', text: 'Controls the **stacking order** of overlapping elements. Higher `z-index` values appear **above** lower ones.' },
      { type: 'code', language: 'css', source: `.modal {\n  position: absolute;\n  z-index: 100;\n}` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `relative` for minor adjustments.',
          'Use `absolute` to fully control placement inside containers.',
          'Use `fixed` for elements that stay on screen while scrolling.',
          'Use `sticky` for scroll-based sticky behaviors.',
          'Always understand the **positioning context** — especially when using `absolute`.',
        ],
      },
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
    summary: 'Align, space, and wrap 1D layouts effortlessly with main/cross axes, flex-direction, justify-content, align-items, align-self, gap, and flex shorthand.',
    relatedDays: [8],
    blocks: [
      { type: 'p', text: '**Flexbox** (Flexible Box Layout) is a powerful layout system in CSS that allows you to **align, space, and distribute elements** easily — especially when building responsive layouts. It’s ideal for **one-dimensional layouts** (either a row or a column).' },
      { type: 'h3', text: 'Getting Started' },
      { type: 'p', text: 'To use Flexbox, set the parent container’s `display` to `flex`:' },
      { type: 'code', language: 'css', source: `.container {\n  display: flex;\n}`, explanation: 'Now, all direct children of `.container` become **flex items**.' },
      { type: 'h3', text: 'Main Concepts' },
      {
        type: 'table',
        columns: ['Term', 'Description'],
        rows: [
          ['Main Axis', 'The primary direction (`row` by default)'],
          ['Cross Axis', 'Perpendicular to main axis'],
          ['Flex Container', 'The parent element with `display: flex`'],
          ['Flex Items', 'The children inside the container'],
        ],
      },
      { type: 'diagram', id: 'flex-axes', caption: 'Main axis, cross axis, flex container, and flex items (p. 96).' },
      { type: 'h3', text: 'Flex Direction' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  display: flex;
  flex-direction: row;            /* default */
  flex-direction: row-reverse;
  flex-direction: column;
  flex-direction: column-reverse;
}`,
      },
      { type: 'h3', text: 'Justify Content (Main Axis Alignment)' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  justify-content: flex-start;    /* default */
  justify-content: flex-end;
  justify-content: center;
  justify-content: space-between;
  justify-content: space-around;
  justify-content: space-evenly;
}`,
      },
      { type: 'diagram', id: 'flex-justify', caption: 'Visual comparison of justify-content options (p. 97).' },
      { type: 'h3', text: 'Align Items (Cross Axis Alignment)' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  align-items: stretch;    /* default */
  align-items: flex-start;
  align-items: flex-end;
  align-items: center;
  align-items: baseline;
}`,
      },
      { type: 'diagram', id: 'flex-align', caption: 'Visual comparison of align-items options (p. 98).' },
      { type: 'h3', text: 'Align Self' },
      { type: 'p', text: 'Allows individual items to override `align-items`.' },
      { type: 'code', language: 'css', source: `.item {\n  align-self: flex-end;\n}` },
      { type: 'h3', text: 'Flex Wrap' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  flex-wrap: wrap;
  flex-wrap: nowrap;        /* default */
  flex-wrap: wrap-reverse;
}`,
      },
      { type: 'h3', text: 'Gap (Spacing Between Items)' },
      { type: 'code', language: 'css', source: `.container {\n  gap: 20px;\n}`, explanation: 'This replaces the need for margins between flex items.' },
      { type: 'h3', text: 'Flex Grow, Shrink, Basis' },
      {
        type: 'code',
        language: 'css',
        source: `.item {
  flex-grow: 1;       /* takes remaining space */
  flex-shrink: 1;     /* shrink if needed */
  flex-basis: 200px;  /* default size */
}`,
      },
      { type: 'p', text: 'Shorthand:' },
      { type: 'code', language: 'css', source: `.item {\n  flex: 1 1 200px;\n}` },
      { type: 'h3', text: 'Example Layout' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<div class="container">
  <div class="item">One</div>
  <div class="item">Two</div>
  <div class="item">Three</div>
</div>`,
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
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '`display: flex` turns a container into a Flexbox layout.',
          'Use `justify-content`, `align-items`, and `flex-direction` to control layout flow.',
          '`flex` shorthand (`grow shrink basis`) gives you fine-grained sizing control.',
          'Use `gap` instead of margins for consistent spacing.',
        ],
      },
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
    summary: 'Design powerful 2D layouts in rows and columns with fr units, repeat(), gap, span, named grid-template-areas, and auto-fill/minmax.',
    relatedDays: [9],
    blocks: [
      { type: 'p', text: 'CSS Grid Layout is a **two-dimensional** layout system that allows you to design web pages in **rows and columns**. It gives you complete control over both axes, unlike Flexbox which is mostly one-dimensional.' },
      { type: 'h3', text: 'Enabling Grid' },
      { type: 'code', language: 'css', source: `.container {\n  display: grid;\n}`, explanation: 'All direct children of this container become **grid items**.' },
      { type: 'h3', text: 'Defining Rows and Columns' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: 200px 1fr 1fr;
  grid-template-rows: 100px auto;
}`,
      },
      {
        type: 'list',
        items: ['`1fr` means “1 fraction of remaining space”', 'You can mix fixed units (e.g. `px`) with flexible ones (`fr`)'],
      },
      { type: 'h3', text: 'Repeat Syntax' },
      { type: 'code', language: 'css', source: `.container {\n  grid-template-columns: repeat(3, 1fr);\n}`, explanation: 'Creates 3 equal-width columns.' },
      { type: 'h3', text: 'Grid Gap' },
      { type: 'code', language: 'css', source: `.container {\n  gap: 20px; /* shorthand for row-gap and column-gap */\n}` },
      { type: 'h3', text: 'Placing Items' },
      {
        type: 'code',
        language: 'css',
        source: `.item {
  grid-column: 1 / 3; /* spans column 1 to 2 (exclusive of 3) */
  grid-row: 2 / 3;
}`,
      },
      { type: 'p', text: 'You can also use `span`:' },
      { type: 'code', language: 'css', source: `.item {\n  grid-column: span 2;\n}` },
      { type: 'h3', text: 'Named Areas (Optional but Powerful)' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-areas:
    "header header"
    "sidebar content"
    "footer footer";
  grid-template-columns: 1fr 3fr;
  grid-template-rows: auto 1fr auto;
}

.header  { grid-area: header; }
.sidebar { grid-area: sidebar; }
.content { grid-area: content; }
.footer  { grid-area: footer; }`,
      },
      { type: 'h3', text: 'Auto-Placement' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
}`,
        explanation: 'This makes the layout responsive, automatically filling space with flexible-width items.',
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
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'CSS Grid is **perfect for page layouts** with rows and columns.',
          '`grid-template-columns` and `grid-template-rows` define structure.',
          'Use `grid-column` and `grid-row` to place or span items.',
          'Named grid areas make your layout more readable and semantic.',
          'Auto-fill and auto-fit allow responsive grids.',
        ],
      },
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
    summary: 'Adapt designs for phones, tablets, desktops, orientation, pixel density, and print using mobile-first @media rules.',
    relatedDays: [10],
    blocks: [
      { type: 'p', text: '**Media Queries** allow you to create responsive designs by applying CSS rules based on the device’s characteristics — such as screen width, height, orientation, and resolution. They are essential for building **mobile-first, responsive** websites.' },
      { type: 'h3', text: 'Basic Syntax' },
      { type: 'code', language: 'css', source: `@media (condition) {\n  /* CSS rules */\n}` },
      { type: 'h3', text: 'Example: Target screens smaller than 768px' },
      {
        type: 'code',
        language: 'css',
        source: `@media (max-width: 768px) {
  body {
    background-color: lightgray;
  }
}`,
        explanation: 'This CSS will apply **only** when the screen width is 768px or less.',
      },
      { type: 'h3', text: 'Common Conditions' },
      {
        type: 'table',
        columns: ['Media Feature', 'Description', 'Example'],
        rows: [
          ['`max-width`', 'Target screens **up to** a width', '`@media (max-width: 600px)`'],
          ['`min-width`', 'Target screens **starting from** a width', '`@media (min-width: 1024px)`'],
          ['`orientation`', 'Target `portrait` or `landscape` mode', '`@media (orientation: landscape)`'],
          ['`max-height`', 'Target screen height', '`@media (max-height: 500px)`'],
          ['`resolution`', 'Target pixel density', '`@media (min-resolution: 2dppx)`'],
        ],
      },
      { type: 'h3', text: 'Responsive Layout Example' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  padding: 20px;
  font-size: 18px;
}

@media (max-width: 768px) {
  .container {
    padding: 10px;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .container {
    font-size: 14px;
  }
}`,
      },
      { type: 'h3', text: 'Combining Multiple Conditions' },
      {
        type: 'code',
        language: 'css',
        source: `@media (min-width: 600px) and (max-width: 1024px) {
  .sidebar {
    display: none;
  }
}`,
        explanation: 'You can combine conditions using `and`, `or`, or `not`.',
      },
      { type: 'h3', text: 'Mobile-First Approach' },
      { type: 'p', text: 'Start with styles for small screens, then use `min-width` to add enhancements for larger screens.' },
      {
        type: 'code',
        language: 'css',
        source: `/* Mobile-first (default) */
.card {
  font-size: 14px;
}

/* Tablet and up */
@media (min-width: 768px) {
  .card {
    font-size: 16px;
  }
}

/* Desktop and up */
@media (min-width: 1024px) {
  .card {
    font-size: 18px;
  }
}`,
      },
      { type: 'h3', text: 'Media Queries for Print' },
      {
        type: 'code',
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
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Media queries help build **responsive** and **accessible** websites.',
          'Use `min-width` for mobile-first, scalable layouts.',
          'Combine media queries for precise control across devices.',
        ],
      },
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
    blocks: [
      { type: 'p', text: '**CSS Variables**, also called **Custom Properties**, allow you to store values in a reusable way — making your CSS more maintainable and dynamic. They follow the pattern `--custom-name: value;`.' },
      { type: 'h3', text: 'Declaring a CSS Variable' },
      {
        type: 'code',
        language: 'css',
        source: `:root {
  --primary-color: #3498db;
  --font-size: 16px;
}`,
      },
      {
        type: 'list',
        items: [
          '`:root` is the highest-level selector (like `html`) — variables here are **global**.',
          'Variables declared inside `:root` can be used throughout your stylesheet.',
        ],
      },
      { type: 'h3', text: 'Using a CSS Variable' },
      {
        type: 'code',
        language: 'css',
        source: `body {
  color: var(--primary-color);
  font-size: var(--font-size);
}`,
      },
      { type: 'h3', text: 'Why Use CSS Variables?' },
      {
        type: 'list',
        items: [
          'Consistency',
          'Easy to update (change in one place)',
          'Theme support (light/dark mode)',
          'Cleaner, scalable CSS',
        ],
      },
      { type: 'h3', text: 'Example: Theming with CSS Variables' },
      {
        type: 'code',
        language: 'css',
        source: `:root {
  --bg-color: white;
  --text-color: black;
}

body {
  background-color: var(--bg-color);
  color: var(--text-color);
}

.dark-theme {
  --bg-color: #121212;
  --text-color: #ffffff;
}`,
        explanation: 'Now just add `class="dark-theme"` to `<body>` or a wrapper div to switch themes.',
      },
      { type: 'h3', text: 'Fallback Values' },
      {
        type: 'code',
        language: 'css',
        source: `h1 {
  color: var(--heading-color, blue);
}`,
        explanation: 'If `--heading-color` is not set, `blue` will be used instead.',
      },
      { type: 'h3', text: 'Scoped Variables' },
      {
        type: 'code',
        language: 'css',
        source: `.card {
  --border-radius: 10px;
  border-radius: var(--border-radius);
}`,
        explanation: 'Only elements within `.card` can access this variable.',
      },
      { type: 'h3', text: 'Real-World Example' },
      {
        type: 'code',
        language: 'css',
        source: `:root {
  --btn-padding: 12px 24px;
  --btn-color: #fff;
  --btn-bg: #2ecc71;
}

.button {
  padding: var(--btn-padding);
  color: var(--btn-color);
  background-color: var(--btn-bg);
  border: none;
  border-radius: 6px;
  cursor: pointer;
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `--variable-name` to declare and `var(--variable-name)` to use.',
          'Declare in `:root` for global usage.',
          'Support theming, dynamic styles, and cleaner code.',
          'Can be scoped or overridden for flexibility.',
        ],
      },
    ],
    sandbox: {
      title: 'Live Theme Switcher with CSS Variables',
      description: 'Click the button in the preview to toggle .dark-theme — one class swaps every variable!',
      mode: 'web',
      html: `<div class="panel" id="panel">
  <h2>CSS Variables Theme</h2>
  <p>Change --btn-bg in style.css or click below to flip themes.</p>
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
  transition: all 0.25s;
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
    blocks: [
      { type: 'p', text: 'CSS provides powerful tools for creating smooth, engaging user experiences through **transitions** and **animations**. These effects can enhance the visual appeal and usability of your website without needing JavaScript.' },
      { type: 'h3', text: '1. CSS Transitions' },
      { type: 'p', text: 'A **transition** is used to change CSS properties smoothly over a given duration.' },
      { type: 'code', language: 'css', source: `selector {\n  transition: property duration timing-function delay;\n}` },
      {
        type: 'list',
        items: [
          '`property`: The CSS property to animate (e.g., `background-color`, `transform`, etc.)',
          '`duration`: How long the transition lasts (e.g., `0.3s`, `1s`)',
          '`timing-function`: The pace of the transition (`ease`, `linear`, `ease-in`, `ease-out`, etc.)',
          '`delay`: Optional delay before starting',
        ],
      },
      {
        type: 'code',
        label: 'Hover transition',
        language: 'css',
        source: `.button {
  background-color: blue;
  color: white;
  transition: background-color 0.3s ease;
}

.button:hover {
  background-color: green;
}`,
      },
      { type: 'h4', text: 'Shorthand vs Longhand' },
      { type: 'code', label: 'Shorthand', language: 'css', source: `transition: all 0.5s ease;` },
      {
        type: 'code',
        label: 'Longhand',
        language: 'css',
        source: `transition-property: background-color;
transition-duration: 0.5s;
transition-timing-function: ease;
transition-delay: 0s;`,
      },
      { type: 'h3', text: '2. CSS Animations' },
      { type: 'p', text: 'CSS animations allow more complex, **keyframe-based** changes over time.' },
      { type: 'code', language: 'css', source: `selector {\n  animation: animation-name duration timing-function delay iteration-count direction;\n}` },
      { type: 'h4', text: 'Keyframes' },
      {
        type: 'code',
        language: 'css',
        source: `@keyframes slideIn {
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
  width: 100px;
  height: 100px;
  background-color: red;
  animation: slideIn 1s ease-in-out;
}`,
      },
      { type: 'h3', text: 'Animation Properties' },
      {
        type: 'table',
        columns: ['Property', 'Description'],
        rows: [
          ['`animation-name`', 'Name of the `@keyframes` to use'],
          ['`animation-duration`', 'How long the animation takes'],
          ['`animation-delay`', 'Delay before starting'],
          ['`animation-iteration-count`', 'Number of times to run (or `infinite`)'],
          ['`animation-direction`', '`normal`, `reverse`, `alternate`'],
          ['`animation-fill-mode`', 'Defines final state: `forwards`, `backwards`, `both`'],
          ['`animation-play-state`', '`running` or `paused`'],
        ],
      },
      { type: 'h3', text: 'Looping Animations' },
      {
        type: 'code',
        language: 'css',
        source: `.pulse {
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
      },
      { type: 'h3', text: 'Combining Transitions and Animations' },
      {
        type: 'code',
        language: 'css',
        source: `.card {
  transition: transform 0.3s;
}
.card:hover {
  transform: scale(1.05);
}

@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
.card {
  animation: fadeIn 1s ease;
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use **transitions** for smooth changes on hover, focus, etc.',
          'Use **animations** for keyframe-driven effects like entrance, bounce, etc.',
          'Keep animations subtle and purposeful — avoid overwhelming the user.',
        ],
      },
    ],
    sandbox: {
      title: 'Live Transitions & Keyframe Animations',
      description: 'Hover the button and card to see transitions; watch pulse and slideIn run automatically!',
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
    summary: 'Visually move, rotate, resize, and skew elements with transform, transform-origin, combined transforms, and 3D rotation.',
    relatedDays: [11],
    blocks: [
      { type: 'p', text: 'CSS **transforms** allow you to visually manipulate elements by rotating, scaling, skewing, or translating them. Transforms are applied using the `transform` property.' },
      { type: 'h3', text: '1. `transform` Property' },
      { type: 'code', language: 'css', source: `selector {\n  transform: function(value);\n}` },
      { type: 'p', text: 'Multiple functions can be combined:' },
      { type: 'code', language: 'css', source: `transform: translateX(50px) rotate(45deg) scale(1.2);` },
      { type: 'h3', text: '2. Types of Transformations' },
      { type: 'h4', text: 'a. `translate()`' },
      { type: 'code', language: 'css', source: `.box {\n  transform: translateX(50px); /* Move 50px to the right */\n}` },
      { type: 'list', items: ['`translateY(30px)` – moves vertically', '`translate(50px, 30px)` – moves on both axes'] },
      { type: 'h4', text: 'b. `rotate()`' },
      { type: 'code', language: 'css', source: `.box {\n  transform: rotate(45deg); /* Rotate 45 degrees */\n}` },
      { type: 'code', language: 'css', source: `transform: rotate(-45deg);` },
      { type: 'h4', text: 'c. `scale()`' },
      { type: 'code', language: 'css', source: `.box {\n  transform: scale(1.5); /* Increase size by 1.5x */\n}` },
      { type: 'list', items: ['`scaleX(2)` – scales horizontally', '`scaleY(0.5)` – scales vertically'] },
      { type: 'h4', text: 'd. `skew()`' },
      { type: 'code', language: 'css', source: `.box {\n  transform: skew(20deg, 10deg); /* Skew in X and Y */\n}` },
      { type: 'list', items: ['`skewX(20deg)`', '`skewY(10deg)`'] },
      { type: 'h4', text: 'e. `matrix()`' },
      { type: 'p', text: 'A shorthand to apply multiple transformations using a 2D matrix. Rarely used directly because it’s less readable.' },
      { type: 'h3', text: '3. Transform Origin' },
      { type: 'p', text: 'By default, transforms are applied relative to the **center** of the element. You can change this with `transform-origin`.' },
      { type: 'code', language: 'css', source: `.box {\n  transform: rotate(45deg);\n  transform-origin: top left;\n}` },
      { type: 'h3', text: '4. Combining Multiple Transforms' },
      { type: 'code', language: 'css', source: `.box {\n  transform: translateX(100px) rotate(30deg) scale(1.2);\n}`, explanation: 'The **order matters**: transforms are applied from left to right.' },
      { type: 'h3', text: '5. 3D Transforms (Intro Only)' },
      {
        type: 'list',
        items: ['`rotateX()`, `rotateY()`, and `rotateZ()` add 3D rotation.', '`perspective` property is needed to see 3D depth.'],
      },
      { type: 'code', language: 'css', source: `.box {\n  transform: rotateY(45deg);\n  transform-style: preserve-3d;\n}` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Transform Function', 'Description'],
        rows: [
          ['`translate()`', 'Moves element'],
          ['`rotate()`', 'Rotates element'],
          ['`scale()`', 'Resizes element'],
          ['`skew()`', 'Slants element'],
          ['`matrix()`', 'Combines multiple transforms'],
        ],
      },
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

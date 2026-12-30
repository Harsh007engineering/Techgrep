import type { HandbookChapter } from '../types'

export const cssPart1: HandbookChapter[] = [
  {
    slug: 'intro-to-css',
    order: 19,
    part: 'css',
    title: 'Introduction to CSS',
    pages: 'pp. 50–53',
    summary:
      'Discover how CSS separates visual design from HTML structure, the three ways to connect stylesheets, how the cascade resolves conflicts, and how every rule is written.',
    relatedDays: [6],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Explain the separation of concerns between HTML structure and CSS presentation.',
      'Attach CSS using inline attributes, internal <style> tags, and external .css files.',
      'Read the anatomy of a CSS rule: selector, property, value, and declaration block.',
      'Predict which style wins using the cascade: importance, specificity, and source order.',
    ],
    blocks: [
      {
        type: 'p',
        text: '**CSS (Cascading Style Sheets)** controls how HTML elements look and sit on the screen — their colors, fonts, spacing, borders, layout grids, and motion. Think of HTML as the frame and rooms of a house, while CSS is the paint, furniture, lighting, and floor plan that makes it inviting and readable.',
      },
      { type: 'h3', text: 'Why We Need CSS' },
      {
        type: 'p',
        text: 'Without stylesheets, every webpage renders as black serif text stacked vertically on a white canvas. CSS solves that while keeping your markup clean:',
      },
      {
        type: 'list',
        items: [
          '**Visual polish** — style colors, typography, backgrounds, borders, and shadows.',
          '**Spacing and layout** — arrange sidebars, navigation bars, cards, and multi-column grids.',
          '**Responsive design** — adapt one HTML document cleanly across phones, tablets, and desktops.',
          '**Motion and feedback** — create smooth hover transitions and keyframe animations.',
          '**Separation of concerns** — keep HTML focused on meaning and structure, and CSS focused on appearance.',
        ],
      },
      { type: 'h3', text: 'Three Ways to Attach CSS to HTML' },
      {
        type: 'p',
        text: 'You can connect style rules to HTML in three ways. Each works in the browser, but they differ sharply in maintainability and reusability.',
      },
      {
        type: 'table',
        columns: ['Method', 'Where It Lives', 'Reusable?', 'Best For'],
        rows: [
          ['Inline CSS', 'Inside a tag’s `style="..."` attribute', 'No (one element)', 'Quick tests or dynamic JS overrides'],
          ['Internal CSS', 'Inside `<style>` in `<head>`', 'Single HTML page', 'Small demos or standalone email/report pages'],
          ['External CSS', 'Separate `.css` file via `<link>`', 'Yes (entire site)', 'Real projects — clean, cached, maintainable'],
        ],
      },
      { type: 'h4', text: '1. Inline CSS' },
      {
        type: 'p',
        text: 'Inline styles sit directly inside an opening HTML tag using the `style` attribute. Because they mix content with presentation, avoid them for large layouts.',
      },
      {
        type: 'code',
        label: 'inline.html',
        language: 'html',
        source: `<p style="color: royalblue; font-size: 18px; font-weight: 600;">
  Styled directly with an inline style attribute.
</p>`,
        output: 'A single paragraph renders in royal blue, 18px tall, with semi-bold weight.',
        explanation:
          'Multiple declarations sit inside the `style` quotes, separated by semicolons. Inline styles only affect that exact element, so changing 20 paragraphs means editing 20 tags.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p style="color: royalblue; font-size: 18px; font-weight: 600;">
  Styled directly with an inline style attribute.
</p>
<p>This second paragraph stays unstyled.</p>`,
          css: `/* Inline rules live on the HTML tag itself, not in this file. */`,
        },
      },
      { type: 'h4', text: '2. Internal CSS' },
      {
        type: 'p',
        text: 'Internal CSS groups rules inside a `<style>` element inside the document `<head>`. Every matching element on that page receives the styling automatically.',
      },
      {
        type: 'code',
        label: 'internal.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      p {
        color: #15803d;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <p>Every paragraph on this page turns green and bold.</p>
    <p>Even this second paragraph inherits the same rule.</p>
  </body>
</html>`,
        output: 'Both paragraphs on the page turn deep green and bold without repeating attributes.',
        explanation:
          'Placing `<style>` in `<head>` lets the browser read your design rules before painting the `<body>`. It keeps HTML cleaner than inline styles, though rules still cannot be shared across multiple HTML files.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <style>
      p {
        color: #15803d;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <p>Every paragraph on this page turns green and bold.</p>
    <p>Even this second paragraph inherits the same rule.</p>
  </body>
</html>`,
          css: `/* Internal styles are embedded inside <head><style>...</style></head>. */`,
        },
      },
      { type: 'h4', text: '3. External CSS (Recommended)' },
      {
        type: 'p',
        text: 'External CSS stores all your rules in a dedicated `.css` file linked from every HTML page. Change one line in `style.css` and your entire site updates at once — plus browsers cache the stylesheet for faster repeat visits.',
      },
      {
        type: 'code',
        label: 'style.css',
        language: 'css',
        source: `h1 {
  color: darkred;
  text-align: center;
  letter-spacing: 1px;
}`,
        output: 'The main heading turns dark red, centers horizontally, and gains subtle letter spacing.',
        explanation:
          'Putting style rules in their own `.css` file lets designers and developers edit appearance without risking accidental changes to page markup.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Welcome to CSS</h1>
<p>This page loads its styles from an external stylesheet.</p>`,
          css: `h1 {
  color: darkred;
  text-align: center;
  letter-spacing: 1px;
}`,
        },
      },
      {
        type: 'code',
        label: 'index.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <h1>Welcome to CSS</h1>
  </body>
</html>`,
        output: 'The heading displays centered in dark red because the <link> tag attaches style.css.',
        explanation:
          'The `rel="stylesheet"` attribute tells the browser what the linked file is, and `href="style.css"` points to its path relative to the HTML document.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<h1>Welcome to CSS</h1>`,
          css: `h1 {
  color: darkred;
  text-align: center;
  letter-spacing: 1px;
}`,
        },
      },
      { type: 'h3', text: 'How the “Cascade” Picks a Winner' },
      {
        type: 'p',
        text: 'Real sites often have several CSS rules targeting the same element. The **cascade** is the browser’s deterministic tie-breaking algorithm. It checks rules in this order:',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Importance (`!important`)** — a declaration marked `!important` overrides normal rules (use sparingly so stylesheets stay predictable).',
          '**Specificity** — a more targeted selector beats a broader one (inline styles beat IDs, IDs beat classes, classes beat tag names).',
          '**Order of appearance** — when specificity ties, the rule declared later in the CSS wins.',
        ],
      },
      {
        type: 'code',
        label: 'cascade-demo.css',
        language: 'css',
        source: `p {
  color: green;
}

/* Later rule with the same specificity wins */
p {
  color: navy;
}`,
        output: 'The first paragraph renders navy (later rule wins), while the second renders red (inline style wins).',
        explanation:
          'Between the two stylesheet rules, both use `p`, so specificity ties and the later declaration (`navy`) wins. On the second paragraph, the inline `style="color: red;"` has higher specificity than any tag selector, so red wins.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>Stylesheet tie-break: later rule (navy) beats earlier rule (green).</p>
<p style="color: red;">Inline style beats both stylesheet rules and turns red.</p>`,
          css: `p {
  color: green;
  font-size: 16px;
}

/* Later rule with the same specificity wins */
p {
  color: navy;
}`,
        },
      },
      {
        type: 'warning',
        label: 'Avoid Overusing !important',
        text: 'Reaching for `!important` whenever a style fails to apply quickly traps you in specificity wars. Fix the selector or source order instead, and save `!important` only for rare utility overrides or third-party styles you cannot edit.',
      },
      { type: 'h3', text: 'Anatomy of a CSS Rule' },
      {
        type: 'p',
        text: 'Every CSS rule follows the same pattern: a **selector** followed by curly braces `{}` containing one or more `property: value;` declarations.',
      },
      {
        type: 'code',
        label: 'rule-pattern.css',
        language: 'css',
        source: `/* Pattern: selector { property: value; } */
.intro {
  color: #1e293b;
  font-size: 18px;
}`,
        output: 'Text with class="intro" appears in dark slate (#1e293b) at 18px.',
        explanation:
          'Here `.intro` is the selector, `color` and `font-size` are properties, and `#1e293b` and `18px` are their values. Always end each declaration with a semicolon `;` so the browser knows where the next one begins.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p class="intro">This element matches the .intro selector.</p>
<p>This paragraph uses default browser styling.</p>`,
          css: `/* Pattern: selector { property: value; } */
.intro {
  color: #1e293b;
  font-size: 18px;
}`,
        },
      },
      {
        type: 'code',
        label: 'paragraph-rule.css',
        language: 'css',
        source: `p {
  color: black;
  font-size: 16px;
}`,
        output: 'Every <p> element renders in crisp black text at 16px.',
        explanation:
          '`p` targets all paragraph tags on the page, setting two properties inside its declaration block: `color` controls foreground text color, and `font-size` sets text height.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>First paragraph styled to 16px black text.</p>
<p>Second paragraph automatically shares the same rule.</p>`,
          css: `p {
  color: black;
  font-size: 16px;
}`,
        },
      },
      { type: 'h3', text: 'Roadmap: What Comes Next in CSS' },
      {
        type: 'list',
        items: [
          'Target elements precisely with selectors, combinators, and colors.',
          'Control space and sizing with the Box Model, units, margins, and padding.',
          'Craft polished text, backgrounds, gradients, and borders.',
          'Build responsive page layouts using Flexbox, Grid, and media queries.',
          'Add interactivity through transitions, transforms, custom properties, and animations.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<link rel="css" href="style.css" />`,
        right: `<link rel="stylesheet" href="style.css" />`,
        why: 'Browsers ignore linked CSS files unless `rel` is set to the exact keyword `"stylesheet"`.',
        language: 'css',
      },
      {
        wrong: `p {\n  color: navy\n  font-size: 16px;\n}`,
        right: `p {\n  color: navy;\n  font-size: 16px;\n}`,
        why: 'Missing the semicolon after `navy` causes the browser to treat both lines as one invalid declaration and drop both styles.',
        language: 'css',
      },
    ],
    bestPractices: [
      'Prefer external `.css` files over inline styles so one stylesheet can govern every page consistently.',
      'Write selectors cleanly and avoid scattering `!important` overrides across your stylesheets.',
      'Place `<link rel="stylesheet" ...>` inside `<head>` so pages render styled on the very first paint.',
      'Separate HTML structure from CSS design so changing your visual theme never requires rewriting markup.',
    ],
    practice: [
      {
        title: 'Convert Inline Styles to External CSS',
        prompt:
          'Write external CSS rules to style an `<h1>` in `#0f172a` centered at `28px`, and a `<p>` in `#475569` at `16px`. Ensure no inline `style` attributes are needed.',
        hint: 'Use two separate element-selector rule blocks inside your CSS file: one for `h1` and one for `p`.',
        solution: `h1 {
  color: #0f172a;
  font-size: 28px;
  text-align: center;
}

p {
  color: #475569;
  font-size: 16px;
}`,
        language: 'css',
      },
      {
        title: 'Resolve a Cascade Tie',
        prompt:
          'Suppose two `h2` rules appear in the same stylesheet — the first sets `color: crimson;` and the second sets `color: teal;`. Override both cleanly so headings with `class="alert"` stay `crimson` without using `!important`.',
        hint: 'A class selector (`.alert`) has higher specificity than a bare element selector (`h2`).',
        solution: `h2 {
  color: crimson;
}

h2 {
  color: teal;
}

.alert {
  color: crimson;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'Which method of applying CSS is recommended for multi-page websites?',
        options: [
          'Inline CSS inside every HTML tag',
          'External CSS linked with <link rel="stylesheet">',
          'Internal <style> tags repeated on every page',
          'Using !important inside HTML attributes',
        ],
        correct: 1,
        explanation:
          'External stylesheets keep HTML clean, let multiple pages share one design file, and are cached by the browser for faster loads.',
      },
      {
        question: 'If two rules target `p` with equal specificity (no inline styles or !important), which one wins?',
        options: [
          'The rule with the shorter property name',
          'The rule defined first in the stylesheet',
          'The rule defined later in the stylesheet',
          'Neither — browsers merge colors together',
        ],
        correct: 2,
        explanation:
          'When importance and specificity tie, the cascade applies source order: whichever declaration appears last overrides earlier ones.',
      },
    ],
    revisionNotes: [
      'HTML defines page structure and meaning; CSS defines visual presentation and layout.',
      'Attach CSS inline (`style=""`), internally (`<style>`), or externally (`<link rel="stylesheet" href="...">` — best practice).',
      'Every rule pairs a selector with `{ property: value; }` declarations terminated by semicolons.',
      'Cascade priority order: `!important` → specificity (inline > ID > class > element) → source order (later wins).',
    ],
    sandbox: {
      title: 'Test External CSS & the Cascade',
      description: 'Switch between HTML and CSS tabs to see how external rules, source order, and inline styles compete.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1>Welcome to CSS</h1>
<p>This paragraph inherits the later rule in the stylesheet (navy).</p>
<p class="featured">Class selectors beat element selectors (teal).</p>
<p style="color: crimson;">Inline styles beat both stylesheet rules (crimson).</p>`,
      css: `h1 {
  color: darkred;
  text-align: center;
}
p {
  color: green;
  font-size: 16px;
}
p {
  color: navy;
}
.featured {
  color: teal;
  font-weight: 600;
}`,
    },
  },
  {
    slug: 'css-syntax-and-selectors',
    order: 20,
    part: 'css',
    title: 'CSS Syntax and Selectors',
    pages: 'pp. 54–57',
    summary:
      'Target exactly the right elements using element, class, ID, universal, grouping, descendant, and combined selectors — plus clean CSS comments.',
    relatedDays: [6],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Write well-formed CSS rules including comments and semicolon-terminated declarations.',
      'Choose between element, class (.), ID (#), and universal (*) selectors appropriately.',
      'Eliminate duplicate rules using grouping selectors separated by commas.',
      'Scope styles precisely with descendant selectors and combined tag.class selectors.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Before styling a page, you need to tell the browser **which elements** a rule should affect. Selectors are the pattern-matching language CSS uses to grab tags, groups, or nested elements cleanly without editing your HTML repeatedly.',
      },
      { type: 'h3', text: 'Core CSS Syntax & Comments' },
      {
        type: 'p',
        text: 'Each rule holds a **selector** followed by a **declaration block** wrapped in `{}`. Inside, every `property: value` pair ends with a semicolon `;`. You can also add human notes anywhere with `/* ... */` comments — browsers ignore them.',
      },
      {
        type: 'code',
        label: 'syntax-example.css',
        language: 'css',
        source: `/* Style every top-level heading */
h1 {
  color: navy;
  font-size: 32px;
}`,
        output: 'The <h1> heading appears large (32px) in deep navy blue.',
        explanation:
          '`h1` is the selector, `color` and `font-size` are properties, `navy` and `32px` are values, and `{}` encloses the declaration block. CSS comments always use `/* ... */` — `//` comments are invalid in plain CSS.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Hello, Selectors!</h1>
<p>Only h1 matches this rule.</p>`,
          css: `/* Style every top-level heading */
h1 {
  color: navy;
  font-size: 32px;
}`,
        },
      },
      { type: 'h3', text: 'Quick Selector Reference' },
      {
        type: 'table',
        columns: ['Selector Type', 'Example', 'What It Matches', 'Specificity (ID, Class, Tag)'],
        rows: [
          ['Universal', '`*`', 'Every element on the page', '`(0, 0, 0)`'],
          ['Element', '`p`', 'All `<p>` tags', '`(0, 0, 1)`'],
          ['Class', '`.highlight`', 'Any tag with `class="highlight"`', '`(0, 1, 0)`'],
          ['ID', '`#main-heading`', 'The one tag with `id="main-heading"`', '`(1, 0, 0)`'],
          ['Grouping', '`h1, h2, h3`', 'All `<h1>`, `<h2>`, and `<h3>` tags', 'Per listed selector'],
          ['Descendant', '`div p`', 'Any `<p>` nested inside a `<div>`', '`(0, 0, 2)`'],
          ['Combined', '`p.note`', 'Only `<p>` tags that also have `class="note"`', '`(0, 1, 1)`'],
        ],
      },
      { type: 'h3', text: 'The 7 Essential Selectors' },
      { type: 'h4', text: '1. Element (Type) Selector' },
      {
        type: 'p',
        text: 'Matches every element sharing the same HTML tag name — great for setting base defaults across a page.',
      },
      {
        type: 'code',
        label: 'element-selector.css',
        language: 'css',
        source: `p {
  color: #4b5563;
  font-size: 16px;
}`,
        output: 'Both paragraphs turn medium gray while the <h3> heading keeps its default color.',
        explanation:
          'Element selectors have low specificity `(0, 0, 1)`, making them easy to override later with classes.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h3>Heading (unaffected)</h3>
<p>First paragraph — styled gray.</p>
<p>Second paragraph — also styled gray.</p>`,
          css: `p {
  color: #4b5563;
  font-size: 16px;
}`,
        },
      },
      { type: 'h4', text: '2. Class Selector (`.`)' },
      {
        type: 'p',
        text: 'Prefix a class name with a period `.` to style any elements carrying that `class` attribute. Classes are reusable — one element can hold several classes separated by spaces.',
      },
      {
        type: 'code',
        label: 'class-selector.css',
        language: 'css',
        source: `.highlight {
  background-color: #fef08a;
  padding: 4px 8px;
  border-radius: 4px;
}`,
        output: 'Only elements with class="highlight" get a soft yellow marker background.',
        explanation:
          'Classes work on any tag (`<p>`, `<span>`, `<div>`, etc.) and are the workhorse selector for modern reusable components.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p class="highlight">Important notice highlighted with a class.</p>
<p>Normal paragraph without the class.</p>
<span class="highlight">A span can reuse the same class too!</span>`,
          css: `.highlight {
  background-color: #fef08a;
  padding: 4px 8px;
  border-radius: 4px;
}`,
        },
      },
      { type: 'h4', text: '3. ID Selector (`#`)' },
      {
        type: 'p',
        text: 'Prefix an ID name with a hash `#` to target one unique element on the page. Never assign the same `id` to two elements.',
      },
      {
        type: 'code',
        label: 'id-selector.css',
        language: 'css',
        source: `#main-heading {
  font-family: Arial, sans-serif;
  color: #1e3a8a;
  border-bottom: 2px solid #93c5fd;
}`,
        output: 'The single element with id="main-heading" switches to Arial, deep blue, with a bottom accent line.',
        explanation:
          'ID selectors carry high specificity `(1, 0, 0)`, so they are harder to override than classes. Reserve IDs for page landmarks, form labels, or anchor links, and prefer classes for styling.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1 id="main-heading">Unique Main Heading</h1>
<h2>Regular subheading (untouched)</h2>`,
          css: `#main-heading {
  font-family: Arial, sans-serif;
  color: #1e3a8a;
  border-bottom: 2px solid #93c5fd;
  padding-bottom: 4px;
}`,
        },
      },
      { type: 'h4', text: '4. Universal Selector (`*`)' },
      {
        type: 'p',
        text: 'The asterisk `*` selects every single element on the page. Developers commonly use it at the top of a stylesheet to strip inconsistent browser default spacing.',
      },
      {
        type: 'code',
        label: 'universal-reset.css',
        language: 'css',
        source: `* {
  margin: 0;
  padding: 0;
}`,
        output: 'All default spacing around headings, paragraphs, and list items disappears tightly against the top-left edge.',
        explanation:
          'Because `*` has zero specificity `(0, 0, 0)`, any later rule can easily restore intentional spacing where you actually want it.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h2>Zeroed Heading</h2>
<p>Notice how default gaps between elements are removed.</p>
<ul><li>List item with no left padding</li></ul>`,
          css: `* {
  margin: 0;
  padding: 0;
}
h2, p, ul {
  border: 1px dashed #94a3b8;
}`,
        },
      },
      { type: 'h4', text: '5. Grouping Selectors (`,`)' },
      {
        type: 'p',
        text: 'Separate multiple selectors with commas to share one declaration block and avoid repeating identical code.',
      },
      {
        type: 'code',
        label: 'grouping-selectors.css',
        language: 'css',
        source: `h1, h2, h3 {
  color: darkblue;
  font-family: Arial, sans-serif;
}`,
        output: 'All three heading levels turn dark blue in Arial while the paragraph remains unchanged.',
        explanation:
          'Grouping keeps stylesheets DRY (Don’t Repeat Yourself). If the brand heading color changes later, you only edit one line.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Heading 1</h1>
<h2>Heading 2</h2>
<h3>Heading 3</h3>
<p>Paragraph stays default.</p>`,
          css: `h1, h2, h3 {
  color: darkblue;
  font-family: Arial, sans-serif;
}`,
        },
      },
      { type: 'h4', text: '6. Descendant Selector (space)' },
      {
        type: 'p',
        text: 'Placing a space between two selectors matches elements nested *anywhere* inside the first element — children, grandchildren, or deeper.',
      },
      {
        type: 'code',
        label: 'descendant-selector.css',
        language: 'css',
        source: `div p {
  font-style: italic;
  color: #0f766e;
}`,
        output: 'Only the paragraph inside the <div> turns italic teal; the outer paragraph stays upright and black.',
        explanation:
          'Descendant selectors let you style elements contextually based on where they live (such as links inside a `<nav>` or paragraphs inside a card `<div>`).',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>I am outside the div (normal text).</p>
<div style="border: 1px solid #cbd5e1; padding: 8px; margin-top: 8px;">
  <p>I am inside a div (italic teal!).</p>
  <section><p>Even deeply nested inside the div (italic teal!).</p></section>
</div>`,
          css: `div p {
  font-style: italic;
  color: #0f766e;
}`,
        },
      },
      { type: 'h4', text: '7. Combined Element and Class Selector (`tag.class`)' },
      {
        type: 'p',
        text: 'Attach a class directly to a tag name with **no space** between them to narrow the match to only that specific element carrying that class.',
      },
      {
        type: 'code',
        label: 'combined-selector.css',
        language: 'css',
        source: `p.note {
  color: teal;
  font-weight: 600;
}`,
        output: 'The <p class="note"> turns bold teal, while <span class="note"> and plain <p> remain unaffected.',
        explanation:
          'Notice the crucial difference: `p.note` (no space) means “a `<p>` that has class `note`.” Putting a space (`p .note`) would instead mean “an element with class `note` nested *inside* a `<p>`.”',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>Plain paragraph without class.</p>
<p class="note">Matches p.note — bold teal!</p>
<span class="note">span.note does NOT match p.note.</span>`,
          css: `p.note {
  color: teal;
  font-weight: 600;
}`,
        },
      },
      {
        type: 'tip',
        label: 'Space vs No Space',
        items: [
          '`p.note` (no space) matches `<p class="note">`.',
          '`p .note` (with a space) matches `<p><span class="note">...</span></p>`.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `p .note {\n  color: teal;\n}`,
        right: `p.note {\n  color: teal;\n}`,
        why: 'Adding a space turns the rule into a descendant selector looking for `.note` *inside* a `<p>`, so `<p class="note">` will not match.',
        language: 'css',
      },
      {
        wrong: `// Reset spacing\n* { margin: 0; }`,
        right: `/* Reset spacing */\n* { margin: 0; }`,
        why: 'Plain CSS only supports `/* ... */` comments. A `//` line is treated as broken syntax and can invalidate the following rule.',
        language: 'css',
      },
    ],
    bestPractices: [
      'Use class selectors (`.card`, `.btn-primary`) for styling instead of ID selectors so styles stay reusable and easy to override.',
      'Keep IDs strictly unique per HTML document and reserve them for anchors, form labels, or JavaScript hooks.',
      'Group selectors that share identical rules (`h1, h2, h3`) to avoid copy-pasted CSS.',
      'Keep selector nesting shallow — `div p` or `.card p` is easier to maintain than four-level chains.',
    ],
    practice: [
      {
        title: 'Target Nested Card Text',
        prompt:
          'Write CSS rules that: (1) make every `<h2>` and `<h3>` `#1e293b`, (2) give `<p>` elements inside `.card` a `#334155` color, and (3) give only `<span class="badge">` elements a `#dbeafe` background with `#1d4ed8` text.',
        hint: 'Use a grouped selector (`h2, h3`), a descendant selector (`.card p`), and a combined element+class selector (`span.badge`).',
        solution: `h2, h3 {
  color: #1e293b;
}

.card p {
  color: #334155;
}

span.badge {
  background-color: #dbeafe;
  color: #1d4ed8;
  padding: 2px 8px;
  border-radius: 999px;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'Which HTML element matches the selector `p.note`?',
        options: [
          '<span class="note">Hello</span>',
          '<p id="note">Hello</p>',
          '<p class="note">Hello</p>',
          '<div class="note"><p>Hello</p></div>',
        ],
        correct: 2,
        explanation:
          'With no space between `p` and `.note`, the selector requires a single element that is both a `<p>` tag and carries `class="note"`.',
      },
      {
        question: 'Which selector applies a rule to every single HTML element on a page?',
        options: ['html', 'body', '*', 'all'],
        correct: 2,
        explanation:
          'The universal selector (`*`) matches every element in the document tree and has `(0, 0, 0)` specificity.',
      },
    ],
    revisionNotes: [
      'A CSS rule has a selector, `{}` block, and semicolon-terminated `property: value;` pairs; comments use `/* ... */`.',
      'Use `.` for reusable classes, `#` for unique IDs, tag names for elements, and `*` for universal resets.',
      'Separate selectors with commas (`,`) to group shared styles; separate with a space (`div p`) to match descendants.',
      'Combine tag and class with no space (`p.note`) to match only that specific tag with that class.',
    ],
    sandbox: {
      title: 'Test All 7 CSS Selectors',
      description: 'Edit any selector or add a new class in the CSS tab to watch which elements update live.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1 id="main-heading">Welcome</h1>
<h2>Subheading</h2>
<p>Plain paragraph outside div.</p>
<p class="highlight">Important class highlight.</p>
<p class="note">Only p.note turns bold teal.</p>
<div>
  <p>Paragraph nested inside a div (italic!).</p>
</div>
<span class="note">span.note does not match p.note.</span>`,
      css: `h1, h2, h3 {
  color: darkblue;
}
#main-heading {
  font-family: Arial, sans-serif;
}
p {
  color: #4b5563;
}
.highlight {
  background-color: #fef08a;
  padding: 4px 8px;
}
div p {
  font-style: italic;
}
p.note {
  color: teal;
  font-weight: 700;
}`,
    },
  },
  {
    slug: 'colors-in-css',
    order: 21,
    part: 'css',
    title: 'Colors in CSS',
    pages: 'pp. 58–61',
    summary:
      'Style text, surfaces, and borders using named keywords, HEX and shorthand HEX, RGB/RGBA, HSL/HSLA, transparent, and currentColor.',
    relatedDays: [6, 7],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Apply colors to text (`color`), surfaces (`background-color`), and borders (`border`).',
      'Write colors fluently in named keywords, 3- and 6-digit HEX, RGB/RGBA, and HSL/HSLA.',
      'Control translucency cleanly with alpha channels (`0` to `1`) and `transparent`.',
      'Keep borders and icons synced automatically with text color using `currentColor`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Color guides attention, establishes brand tone, and makes text readable. CSS offers several interchangeable ways to write the exact same color — choose the format that makes editing easiest for your task.',
      },
      {
        type: 'table',
        columns: ['Format', 'Example', 'Supports Alpha?', 'Best For'],
        rows: [
          ['Named', '`crimson`, `navy`', 'No', 'Quick prototypes and demos'],
          ['HEX (6 / 3 digit)', '`#2563eb`, `#fff`', 'Optional 8-digit', 'Compact design tokens and copying from design tools'],
          ['RGB / RGBA', '`rgb(255, 0, 0)`, `rgba(0, 0, 0, 0.5)`', 'Yes (`rgba`)', 'Programmatic color values and overlays'],
          ['HSL / HSLA', '`hsl(240, 100%, 50%)`', 'Yes (`hsla`)', 'Creating tints, shades, and hover states intuitively'],
          ['`transparent`', '`background: transparent;`', 'Fully invisible', 'Ghost buttons and clearing inherited backgrounds'],
          ['`currentColor`', '`border-color: currentColor;`', 'Inherits text alpha', 'Syncing icons/borders with element text color'],
        ],
      },
      { type: 'h3', text: '6 Ways to Define Colors' },
      { type: 'h4', text: '1. Named Colors' },
      {
        type: 'p',
        text: 'CSS recognizes 140+ standard keywords like `red`, `blue`, `green`, `navy`, `black`, and `rebeccapurple` — handy for fast experiments.',
      },
      {
        type: 'code',
        label: 'named-colors.css',
        language: 'css',
        source: `h1 {
  color: red;
}`,
        output: 'The heading displays in standard bright red.',
        explanation:
          'Keywords are easy to memorize, though real design systems usually switch to HEX or HSL for exact shades.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Named Color: red</h1>`,
          css: `h1 {
  color: red;
}`,
        },
      },
      { type: 'h4', text: '2. HEX Codes & 3-Digit Shorthand' },
      {
        type: 'p',
        text: 'A hexadecimal code packs **Red, Green, and Blue** intensities into two base-16 digits each (`00` = none, `ff` = maximum): `#000000` is black, `#ffffff` is white, and `#ff0000` is pure red. When every pair repeats identical digits, you can collapse it to 3 digits.',
      },
      {
        type: 'code',
        label: 'hex-colors.css',
        language: 'css',
        source: `body {
  background-color: #f0f0f0;
}

.ink {
  color: #000000; /* black */
}

.light-card {
  background-color: #fff; /* shorthand for #ffffff (white) */
  border-left: 4px solid #ff0000; /* red */
  padding: 10px 14px;
}`,
        output: 'A light gray background holds a white card with black text and a bright red left stripe.',
        explanation:
          'Shorthand `#fff` expands to `#ffffff`, `#000` to `#000000`, and `#f0a` to `#ff00aa`. You cannot shorten values like `#f0f0f0` because the pairs differ (`f0`).',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="light-card ink">
  Shorthand <strong>#fff</strong> background on <strong>#f0f0f0</strong> page.
</div>`,
          css: `body {
  background-color: #f0f0f0;
  padding: 12px;
}

.ink {
  color: #000000; /* black */
}

.light-card {
  background-color: #fff; /* shorthand for #ffffff (white) */
  border-left: 4px solid #ff0000; /* red */
  padding: 10px 14px;
}`,
        },
      },
      { type: 'h4', text: '3. RGB (Red, Green, Blue)' },
      {
        type: 'p',
        text: 'RGB mixes light using whole numbers from `0` to `255` for each channel: `rgb(0, 0, 0)` is black, `rgb(255, 255, 255)` is white, and `rgb(255, 0, 0)` is pure red.',
      },
      {
        type: 'code',
        label: 'rgb-colors.css',
        language: 'css',
        source: `p {
  color: rgb(255, 0, 0);
  font-weight: 600;
}`,
        output: 'The paragraph renders in pure red using decimal RGB values.',
        explanation:
          'Each channel holds 256 levels (`0–255`), matching the exact same 16.7 million color palette as 6-digit HEX.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p>Text colored with rgb(255, 0, 0).</p>`,
          css: `p {
  color: rgb(255, 0, 0);
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '4. RGBA (RGB + Alpha Transparency)' },
      {
        type: 'p',
        text: 'RGBA adds a fourth **alpha** value from `0` (completely invisible) to `1` (solid opaque). It is ideal for modal backdrops and translucent cards.',
      },
      {
        type: 'code',
        label: 'rgba-overlay.css',
        language: 'css',
        source: `.overlay {
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  padding: 16px;
}`,
        output: 'A 50% translucent dark overlay sits over the striped backdrop so the pattern subtly shows through while white text stays crisp.',
        explanation:
          'Unlike the CSS `opacity` property (which fades child text too), `rgba()` only turns the *background* semi-transparent while keeping foreground text 100% opaque.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="stage">
  <div class="overlay">Semi-transparent overlay: rgba(0, 0, 0, 0.5)</div>
</div>`,
          css: `.stage {
  background: repeating-linear-gradient(
    45deg,
    #dbeafe,
    #dbeafe 12px,
    #93c5fd 12px,
    #93c5fd 24px
  );
  padding: 20px;
}

.overlay {
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  padding: 16px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '5. HSL (Hue, Saturation, Lightness)' },
      {
        type: 'p',
        text: 'HSL describes colors the way humans think about paint:',
      },
      {
        type: 'list',
        items: [
          '**Hue** — angle on the color wheel from `0` to `360` (`0` = red, `120` = green, `240` = blue).',
          '**Saturation** — color intensity from `0%` (gray) to `100%` (vivid).',
          '**Lightness** — brightness from `0%` (black) through `50%` (pure hue) to `100%` (white).',
        ],
      },
      {
        type: 'code',
        label: 'hsl-colors.css',
        language: 'css',
        source: `h2 {
  color: hsl(240, 100%, 50%);
}
.lighter {
  color: hsl(240, 100%, 70%);
}`,
        output: 'The first heading is pure vivid blue (240°); the second is a lighter tint made by raising only Lightness to 70%.',
        explanation:
          'Making lighter hover tints or darker borders in HSL only takes adjusting the third number (Lightness) instead of recalculating HEX digits.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h2>Pure blue: hsl(240, 100%, 50%)</h2>
<h2 class="lighter">Lighter tint: hsl(240, 100%, 70%)</h2>`,
          css: `h2 {
  color: hsl(240, 100%, 50%);
  margin: 6px 0;
}
.lighter {
  color: hsl(240, 100%, 70%);
}`,
        },
      },
      { type: 'h4', text: '6. HSLA (HSL + Alpha)' },
      {
        type: 'p',
        text: 'HSLA adds the same `0`–`1` alpha channel to HSL so you can build tinted glass or soft highlight bands effortlessly.',
      },
      {
        type: 'code',
        label: 'hsla-colors.css',
        language: 'css',
        source: `section {
  background-color: hsla(120, 60%, 70%, 0.35);
  padding: 14px;
  border-radius: 8px;
}`,
        output: 'A soft translucent green band lets the subtle grid pattern underneath shine through.',
        explanation:
          'Hue `120` is green, `60%` saturation softens it, `70%` lightness keeps it airy, and `0.35` alpha keeps it translucent.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="canvas">
  <section>Soft translucent tint: hsla(120, 60%, 70%, 0.35)</section>
</div>`,
          css: `.canvas {
  background: repeating-linear-gradient(
    90deg,
    #f1f5f9,
    #f1f5f9 14px,
    #cbd5e1 14px,
    #cbd5e1 28px
  );
  padding: 16px;
}

section {
  background-color: hsla(120, 60%, 70%, 0.35);
  padding: 14px;
  border-radius: 8px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Applying Colors Across Properties' },
      {
        type: 'p',
        text: 'You can mix color formats freely on `color` (text), `background-color` (surface), and `border` (outline) inside the same rule.',
      },
      {
        type: 'code',
        label: 'applying-colors.css',
        language: 'css',
        source: `h1 {
  color: navy;                 /* Text color */
  background-color: #e0e0e0;   /* Background color */
  border: 2px solid #333;      /* Border color */
  padding: 10px 14px;
}`,
        output: 'A navy heading inside a light gray box framed by a crisp 2px charcoal border.',
        explanation:
          'Notice how named (`navy`), 6-digit HEX (`#e0e0e0`), and 3-digit shorthand HEX (`#333`) all work harmoniously together.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Styled with 3 Color Formats</h1>`,
          css: `h1 {
  color: navy;                 /* Text color */
  background-color: #e0e0e0;   /* Background color */
  border: 2px solid #333;      /* Border color */
  padding: 10px 14px;
}`,
        },
      },
      { type: 'h3', text: 'Special Keywords: `transparent` & `currentColor`' },
      {
        type: 'list',
        items: [
          '**`transparent`** — clears a color completely (equivalent to `rgba(0, 0, 0, 0)`), perfect for outline/ghost buttons.',
          '**`currentColor`** — reuses the element’s computed `color` value, so borders or inline SVGs automatically match when text color changes.',
        ],
      },
      {
        type: 'code',
        label: 'current-color.css',
        language: 'css',
        source: `button {
  color: #1d4ed8;
  background-color: transparent;
  border: 2px solid currentColor;
  padding: 8px 16px;
  border-radius: 6px;
}

button.danger {
  color: #dc2626;
}`,
        output: 'The first button gets both blue text and a matching blue border; the danger button switches both text and border to red automatically.',
        explanation:
          'Using `currentColor` eliminates duplicate color rules — changing `color` once updates the border along with it.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<button>Primary Action</button>
<button class="danger">Delete Item</button>`,
          css: `button {
  color: #1d4ed8;
  background-color: transparent;
  border: 2px solid currentColor;
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 600;
  margin-right: 8px;
}

button.danger {
  color: #dc2626;
}`,
        },
      },
      {
        type: 'tip',
        label: 'Modern Space-Separated Syntax',
        items: [
          'Modern browsers also accept space-separated syntax with a slash for alpha: `rgb(255 0 0 / 0.5)` and `hsl(240 100% 50% / 0.5)`.',
          'Both classic comma syntax (`rgba`/`hsla`) and modern slash syntax are widely supported.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `.card {\n  background: rgb(0, 0, 0);\n  opacity: 0.5;\n  color: white;\n}`,
        right: `.card {\n  background: rgba(0, 0, 0, 0.5);\n  color: white;\n}`,
        why: '`opacity: 0.5` fades the entire element including its text, hurting readability. Use `rgba()` or `hsla()` when only the background should be translucent.',
        language: 'css',
      },
      {
        wrong: `.accent {\n  color: #f0f;\n  border: 2px solid #f0f0; /* unintended 4-digit alpha! */\n}`,
        right: `.accent {\n  color: #f0f;\n  border: 2px solid #f0f; /* valid 3-digit shorthand for #ff00ff */\n}`,
        why: 'HEX shorthands must be 3 digits (`#rgb`) or 6 digits (`#rrggbb`). A 4-digit HEX code sets an alpha channel (`0` = completely invisible)!',
        language: 'css',
      },
    ],
    bestPractices: [
      'Maintain accessible contrast between text and background (aim for at least 4.5:1 for normal body text).',
      'Use HSL when building color scales — keeping Hue constant while shifting Lightness creates cohesive shades.',
      'Prefer `currentColor` on outline buttons and borders so theme or hover color changes stay synced.',
      'Use `rgba()` or `hsla()` for translucent overlays instead of element-wide `opacity`.',
    ],
    practice: [
      {
        title: 'Build an Outline Button Pair with currentColor',
        prompt:
          'Create a `.btn-outline` button with a transparent background, `2px solid currentColor` border, and text color `hsl(220, 85%, 50%)`. Add a `.btn-outline.success` variant that shifts only the hue to green (`145`).',
        hint: 'Because the border uses `currentColor`, `.btn-outline.success` only needs to override `color`.',
        solution: `.btn-outline {
  color: hsl(220, 85%, 50%);
  background-color: transparent;
  border: 2px solid currentColor;
  padding: 8px 16px;
  border-radius: 6px;
}

.btn-outline.success {
  color: hsl(145, 70%, 35%);
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'Which 6-digit HEX color is identical to the shorthand `#f80`?',
        options: ['#f08000', '#ff8800', '#f80f80', '#88ff00'],
        correct: 1,
        explanation: 'Shorthand 3-digit HEX doubles each digit: `f` → `ff`, `8` → `88`, `0` → `00`, producing `#ff8800`.',
      },
      {
        question: 'In `hsl(120, 100%, 50%)`, what color does the Hue value `120` represent?',
        options: ['Red', 'Yellow', 'Green', 'Blue'],
        correct: 2,
        explanation: 'On the HSL color wheel, `0°`/`360°` is red, `120°` is pure green, and `240°` is pure blue.',
      },
    ],
    revisionNotes: [
      'CSS colors work in Named keywords, HEX (`#rrggbb` / `#rgb`), RGB/RGBA (`0–255`), and HSL/HSLA (`0–360°`, `%`, `%`).',
      'Use `rgba()`/`hsla()` alpha (`0` to `1`) for translucent backgrounds without fading inner text.',
      '`transparent` clears a color completely; `currentColor` mirrors the computed `color` property.',
      'Check text-to-background contrast so copy stays legible across devices.',
    ],
    sandbox: {
      title: 'Compare All CSS Color Formats',
      description: 'Tweak HEX, RGB, RGBA, HSL, HSLA, and currentColor values live over a patterned backdrop.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1 class="banner">Named, HEX &amp; Border</h1>
<div class="swatch named">Named: red</div>
<div class="swatch hex">HEX: #f0f0f0</div>
<div class="swatch rgb">RGB: rgb(255, 0, 0)</div>
<div class="checker">
  <div class="swatch rgba">RGBA: rgba(0, 0, 0, 0.5)</div>
  <div class="swatch hsla">HSLA: hsla(120, 60%, 70%, 0.45)</div>
</div>
<div class="swatch hsl">HSL: hsl(240, 100%, 50%)</div>
<button>Border uses currentColor</button>`,
      css: `.banner { color: navy; background: #e0e0e0; border: 2px solid #333; padding: 8px 12px; }
.swatch { padding: 8px 12px; margin: 6px 0; border-radius: 6px; font-weight: 600; }
.named { color: red; background: #fff5f5; }
.hex { background-color: #f0f0f0; color: #000000; }
.rgb { color: rgb(255, 0, 0); border: 1px solid #ddd; }
.checker { padding: 8px; border-radius: 8px; background: repeating-linear-gradient(45deg, #e2e8f0, #e2e8f0 10px, #cbd5e1 10px, #cbd5e1 20px); }
.rgba { background-color: rgba(0, 0, 0, 0.5); color: #fff; }
.hsla { background-color: hsla(120, 60%, 70%, 0.45); color: #064e3b; }
.hsl { color: hsl(240, 100%, 50%); background: #f4f6ff; }
button { color: #1d4ed8; border: 2px solid currentColor; background: transparent; padding: 8px 14px; border-radius: 6px; margin-top: 8px; font-weight: 600; }`,
    },
  },
  {
    slug: 'css-box-model',
    order: 22,
    part: 'css',
    title: 'The CSS Box Model',
    pages: 'pp. 62–65',
    summary:
      'Understand the four concentric layers of every HTML element (content, padding, border, margin) and prevent sizing bugs with box-sizing: border-box.',
    relatedDays: [7],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Identify the four Box Model layers from innermost to outermost.',
      'Calculate an element’s actual rendered width and height under `content-box`.',
      'Switch to `box-sizing: border-box` so padding and borders stay inside declared dimensions.',
      'Distinguish which layers inherit background color and how margin sits outside the box.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'To the browser’s layout engine, **every HTML element is a rectangular box** — whether it is a heading, paragraph, button, or image. The **CSS Box Model** defines the four concentric layers that wrap around that element and determine how much space it occupies on screen.',
      },
      {
        type: 'diagram',
        id: 'box-model',
        caption: 'Four concentric layers of every CSS element box: content, padding, border, and margin.',
      },
      {
        type: 'table',
        columns: ['Layer', 'Location', 'Shows Background?', 'Included in `content-box` width?', 'Included in `border-box` width?'],
        rows: [
          ['Content', 'Innermost core', 'Yes', 'Yes', 'Yes'],
          ['Padding', 'Between content and border', 'Yes', 'No (adds on top)', 'Yes'],
          ['Border', 'Wraps padding & content', 'No (uses border color)', 'No (adds on top)', 'Yes'],
          ['Margin', 'Outermost buffer', 'No (always transparent)', 'No (outside box)', 'No (outside box)'],
        ],
      },
      { type: 'h3', text: 'Inspecting Each Layer' },
      { type: 'h4', text: '1. Content' },
      {
        type: 'p',
        text: 'The inner area where text, images, or child elements actually live. `width` and `height` size this region by default.',
      },
      {
        type: 'code',
        label: 'content-layer.css',
        language: 'css',
        source: `.content-demo {
  width: 200px;
  height: 100px;
  background-color: #dbeafe;
}`,
        output: 'A solid light-blue rectangle measuring exactly 200px wide by 100px tall.',
        explanation: 'With zero padding, border, or margin, the box’s entire visual footprint equals its content dimensions.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="content-demo">200 × 100 Content</div>`,
          css: `.content-demo {
  width: 200px;
  height: 100px;
  background-color: #dbeafe;
  display: grid;
  place-items: center;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '2. Padding' },
      {
        type: 'p',
        text: 'Padding adds breathing room **inside** the box between content and border. Background color extends behind padding.',
      },
      {
        type: 'code',
        label: 'padding-layer.css',
        language: 'css',
        source: `.padding-demo {
  width: 200px;
  padding: 20px;
  background-color: #fef3c7;
}`,
        output: 'Text sits comfortably 20px away from all four edges, and the yellow background expands to 240px wide total.',
        explanation: 'Under the default `content-box`, adding `20px` padding on left and right increases total width by `40px` (`200 + 20 + 20`).',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="padding-demo">Content cushioned by 20px padding inside.</div>`,
          css: `.padding-demo {
  width: 200px;
  padding: 20px;
  background-color: #fef3c7;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '3. Border' },
      {
        type: 'p',
        text: 'The border frames the padding and content. You control its thickness, line style, and color.',
      },
      {
        type: 'code',
        label: 'border-layer.css',
        language: 'css',
        source: `.border-demo {
  width: 200px;
  padding: 16px;
  border: 2px solid black;
  background-color: #e2e8f0;
}`,
        output: 'A crisp 2px solid black frame wraps around the padded light-gray box.',
        explanation: 'The border adds another `2px` on each side (`+4px` total width and `+4px` total height) under `content-box`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="border-demo">Border wraps around padding + content.</div>`,
          css: `.border-demo {
  width: 200px;
  padding: 16px;
  border: 2px solid black;
  background-color: #e2e8f0;
}`,
        },
      },
      { type: 'h4', text: '4. Margin' },
      {
        type: 'p',
        text: 'Margin creates empty distance **outside** the border to separate sibling elements. Margins are always transparent — they never display the element’s background color.',
      },
      {
        type: 'code',
        label: 'margin-layer.css',
        language: 'css',
        source: `.margin-demo {
  margin: 30px;
  padding: 12px;
  border: 2px solid #2563eb;
  background-color: #eff6ff;
}`,
        output: 'A 30px transparent gap pushes the blue-bordered box away from the parent frame edges on every side.',
        explanation: 'Notice how the parent’s dashed neutral background shows through the 30px margin ring because margin sits outside the element’s painted surface.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="wrapper">
  <div class="margin-demo">30px transparent margin outside my border</div>
</div>`,
          css: `.wrapper {
  border: 1px dashed #94a3b8;
  background-color: #f8fafc;
  overflow: auto;
}
.margin-demo {
  margin: 30px;
  padding: 12px;
  border: 2px solid #2563eb;
  background-color: #eff6ff;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Worked Sizing Math (`content-box`)' },
      {
        type: 'code',
        label: 'box-math.css',
        language: 'css',
        source: `.box {
  width: 300px;
  height: 150px;
  padding: 20px;
  border: 5px solid gray;
  margin: 40px;
  background-color: #e0f2fe;
}`,
        output: 'The visible box renders 350px wide × 200px tall (plus an invisible 40px margin around all sides).',
        explanation:
          'Under default `content-box`: visible width = `300 + 2×20 (padding) + 2×5 (border) = 350px`; visible height = `150 + 2×20 + 2×5 = 200px`. Including margin on both sides, the element claims `430px × 280px` of layout room.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="box">300 + 40 + 10 = 350px visible width</div>`,
          css: `.box {
  width: 300px;
  height: 150px;
  padding: 20px;
  border: 5px solid gray;
  margin: 40px;
  background-color: #e0f2fe;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Fixing Layout Surprises with `box-sizing: border-box`' },
      {
        type: 'p',
        text: 'CSS defaults to `box-sizing: content-box`, where padding and borders silently inflate element widths. Adding the universal `border-box` reset makes `width` and `height` include padding and border automatically — what you declare is the exact size painted on screen.',
      },
      {
        type: 'warning',
        label: 'Why Two 50% Columns Wrap Unexpectedly',
        text: 'Under `content-box`, placing two `width: 50%` cards side by side with `padding: 16px` yields `100% + 64px`, forcing the second card onto a new line! Setting `box-sizing: border-box` eliminates that bug immediately.',
      },
      {
        type: 'code',
        label: 'border-box-reset.css',
        language: 'css',
        source: `*,
*::before,
*::after {
  box-sizing: border-box;
}

.card {
  width: 400px;
  padding: 20px;
  border: 10px solid black;
  background-color: #dcfce7;
}`,
        output: 'Even with 20px padding and a thick 10px border, the green card stays exactly 400px wide.',
        explanation:
          'With `border-box`, the browser shrinks the inner content zone to `340px` (`400 - 40 - 20`) so the total painted border-to-border width remains locked at `400px`. Remember: `margin` still lives *outside* that 400px.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="card">Total rendered width stays exactly 400px!</div>`,
          css: `*,
*::before,
*::after {
  box-sizing: border-box;
}

.card {
  width: 400px;
  padding: 20px;
  border: 10px solid black;
  background-color: #dcfce7;
  font-weight: 600;
}`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `.two-col {\n  width: 50%;\n  padding: 20px;\n  border: 2px solid #cbd5e1;\n  /* default content-box overflows 50%! */\n}`,
        right: `.two-col {\n  box-sizing: border-box;\n  width: 50%;\n  padding: 20px;\n  border: 2px solid #cbd5e1;\n}`,
        why: 'Under `content-box`, padding and borders add on top of `width: 50%`, causing two side-by-side columns to exceed `100%` and wrap.',
        language: 'css',
      },
      {
        wrong: `.card {\n  box-sizing: border-box;\n  width: 300px;\n  margin: 20px;\n  /* Assuming total space is 300px including margin */\n}`,
        right: `.card {\n  box-sizing: border-box;\n  width: 300px;\n  margin: 20px;\n  /* Border-box is 300px; margin adds 40px outside it */\n}`,
        why: '`box-sizing: border-box` only folds `padding` and `border` inside `width` and `height`. `margin` is always outside the box.',
        language: 'css',
      },
    ],
    bestPractices: [
      'Put `*, *::before, *::after { box-sizing: border-box; }` at the very top of every new stylesheet.',
      'Use `padding` to create clickable or visual space inside a component, and `margin` to separate sibling components.',
      'Open browser DevTools and hover elements to inspect the color-coded Box Model diagram live.',
      'Avoid hardcoding fixed `height` on text cards when content can wrap — prefer `min-height` and vertical padding.',
    ],
    practice: [
      {
        title: 'Calculate Exact Rendered Width',
        prompt:
          'A box has `box-sizing: border-box; width: 320px; padding: 24px; border: 6px solid #334155; margin: 16px;`. Write the CSS and compute (a) the painted border-to-border width and (b) the remaining inner content width.',
        hint: 'Subtract both left and right padding (`2 × 24px`) and both left and right border (`2 × 6px`) from `320px`.',
        solution: `/* Painted width = 320px (margin sits outside: 320 + 32 = 352px footprint)
 * Inner content width = 320 - 48 (padding) - 12 (border) = 260px */
.panel {
  box-sizing: border-box;
  width: 320px;
  padding: 24px;
  border: 6px solid #334155;
  margin: 16px;
  background-color: #f8fafc;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'Under default `content-box`, what is the visible width (border to border) of a box with `width: 200px; padding: 15px; border: 5px solid black; margin: 20px;`?',
        options: ['200px', '230px', '240px', '280px'],
        correct: 2,
        explanation:
          'Visible width = `200 + 2×15 (left/right padding) + 2×5 (left/right border) = 240px`. Margin stays outside the border.',
      },
      {
        question: 'Which Box Model layer is always transparent and never displays the element’s background color?',
        options: ['Content', 'Padding', 'Margin', 'All layers show the background'],
        correct: 2,
        explanation:
          'Background colors fill the content and padding boxes, stopping beneath the border. Margin is always transparent outside space.',
      },
    ],
    revisionNotes: [
      'Every HTML element is a rectangular box made of Content → Padding → Border → Margin.',
      'Background color fills content and padding; margin is always transparent outside the border.',
      'Default `content-box` adds padding and border *outside* declared `width`/`height`.',
      'Declare `box-sizing: border-box` globally so padding and border fit *inside* declared `width`/`height`.',
    ],
    sandbox: {
      title: 'Compare content-box vs border-box',
      description: 'Both boxes share width: 260px, padding: 20px, and border: 8px. Notice why border-box stays exact!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="content-box">content-box (painted width: 316px)</div>
<div class="border-box">border-box (painted width: 260px)</div>`,
      css: `div {
  width: 260px;
  padding: 20px;
  border: 8px solid #1e293b;
  margin: 14px 0;
  font-weight: 600;
}
.content-box {
  box-sizing: content-box;
  background: #fee2e2;
}
.border-box {
  box-sizing: border-box;
  background: #dcfce7;
}`,
    },
  },
  {
    slug: 'units-in-css',
    order: 23,
    part: 'css',
    title: 'Units in CSS',
    pages: 'pp. 66–69',
    summary:
      'Pick the right unit for every layout: absolute units (px, pt, cm, mm, in), responsive relative units (%, em, rem, vw, vh, vmin, vmax), and dynamic calc() math.',
    relatedDays: [7, 10],
    difficulty: 'Intermediate',
    readMinutes: 8,
    objectives: [
      'Distinguish fixed absolute units from responsive relative units.',
      'Prevent compounding font-size bugs by knowing when to pick `rem` over `em`.',
      'Size fluid sections using percentages, viewport units (`vw`, `vh`, `vmin`, `vmax`), and `calc()`.',
      'Avoid the silent syntax error caused by missing spaces inside `calc()`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Every width, font size, gap, or height in CSS needs a measurement unit. Choosing fixed units everywhere locks your layout on mobile screens, while thoughtful relative units let your design breathe smoothly across phones, laptops, and ultrawide monitors.',
      },
      { type: 'h3', text: '1. Absolute Units' },
      {
        type: 'p',
        text: 'Absolute units represent fixed sizes that do **not** scale with parent elements or user browser zoom settings. On screens, `px` dominates; physical units (`pt`, `cm`, `mm`, `in`) are mostly used for print stylesheets.',
      },
      {
        type: 'table',
        columns: ['Unit', 'Meaning', 'Typical Use'],
        rows: [
          ['`px`', 'CSS pixels (`96px = 1in` reference)', 'Hairline borders (`1px`), crisp shadows, small fixed icons'],
          ['`pt`', 'Points (`1/72` of an inch)', 'Print stylesheets and printable documents'],
          ['`cm`', 'Centimeters', 'Physical print dimensions'],
          ['`mm`', 'Millimeters', 'Precision print dimensions'],
          ['`in`', 'Inches (`1in = 96px = 72pt`)', 'Print page layouts'],
        ],
      },
      {
        type: 'code',
        label: 'px-unit.css',
        language: 'css',
        source: `h1 {
  font-size: 24px;
}

p {
  margin: 10px;
  border: 1px solid #cbd5e1;
  padding: 6px;
}`,
        output: 'A fixed 24px heading sits above a paragraph with an exact 10px outer margin and crisp 1px border.',
        explanation:
          'Pixels stay predictable for crisp 1px borders, though using `px` for body typography can ignore a user’s browser default font-size preference.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Fixed 24px Heading</h1>
<p>10px margin and 1px border stay constant.</p>`,
          css: `h1 {
  font-size: 24px;
}

p {
  margin: 10px;
  border: 1px solid #cbd5e1;
  padding: 6px;
}`,
        },
      },
      { type: 'h3', text: '2. Relative Units' },
      {
        type: 'p',
        text: 'Relative units compute their final pixel size dynamically from a parent container, the root `<html>` font size, or the browser viewport dimensions.',
      },
      {
        type: 'table',
        columns: ['Unit', 'Scales Relative To', 'Example Use'],
        rows: [
          ['`%`', 'Parent element’s matching dimension', 'Fluid column widths (`width: 80%`)'],
          ['`em`', 'Parent’s `font-size` (or element’s own `font-size` for padding/margin)', 'Component spacing tied to text size'],
          ['`rem`', 'Root `<html>` `font-size` (browser default `16px`)', 'Consistent typography and design-system spacing'],
          ['`vw`', '1% of viewport width', 'Full-width hero banners'],
          ['`vh`', '1% of viewport height', 'Full-screen landing sections'],
          ['`vmin`', '1% of the smaller viewport side (width or height)', 'Squares/badges that always fit on screen'],
          ['`vmax`', '1% of the larger viewport side (width or height)', 'Dramatic display headlines'],
        ],
      },
      { type: 'h4', text: 'Percentage (`%`)' },
      {
        type: 'code',
        label: 'percent-unit.css',
        language: 'css',
        source: `.parent {
  width: 100%;
  background-color: #f1f5f9;
  padding: 8px;
}

.child {
  width: 80%;
  background-color: #dbeafe;
  padding: 10px;
}`,
        output: 'The blue child bar always spans four-fifths (80%) of whatever width its parent occupies.',
        explanation:
          'Resize the preview pane and `.child` expands or shrinks smoothly without media queries.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="parent">
  <div class="child">width: 80% of parent</div>
</div>`,
          css: `.parent {
  width: 100%;
  box-sizing: border-box;
  background-color: #f1f5f9;
  padding: 8px;
}

.child {
  box-sizing: border-box;
  width: 80%;
  background-color: #dbeafe;
  padding: 10px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '`em` vs `rem` (and the Compounding Trap)' },
      {
        type: 'p',
        text: '`em` scales relative to the **parent’s** `font-size` when used on `font-size`, and relative to the **element’s own** `font-size` when used on `padding` or `margin`. Nesting `em` font sizes multiplies them together — whereas `rem` (**root em**) always points straight back to `<html>`.',
      },
      {
        type: 'code',
        label: 'em-compounding.css',
        language: 'css',
        source: `.parent {
  font-size: 16px;
}

.em-box {
  font-size: 1.5em; /* 16px × 1.5 = 24px */
}

.em-box .nested {
  font-size: 1.5em; /* 24px × 1.5 = 36px — compounds! */
}`,
        output: 'The outer box grows to 24px, and the nested box unexpectedly jumps to 36px.',
        explanation:
          'Two nested `1.5em` rules compound to `2.25×` the original size. That compounding works poorly for global text hierarchies.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="parent">
  Parent: 16px
  <div class="em-box">
    1.5em child (24px)
    <div class="nested">Nested 1.5em grandchild (36px!)</div>
  </div>
</div>`,
          css: `.parent {
  font-size: 16px;
}

.em-box {
  font-size: 1.5em; /* 16px × 1.5 = 24px */
  color: #1d4ed8;
}

.em-box .nested {
  font-size: 1.5em; /* 24px × 1.5 = 36px — compounds! */
  color: #dc2626;
}`,
        },
      },
      {
        type: 'code',
        label: 'rem-consistent.css',
        language: 'css',
        source: `html {
  font-size: 16px;
}

h1 {
  font-size: 2rem; /* Always 32px */
}

.nested-note {
  font-size: 1.25rem; /* Always 20px, regardless of parent size */
}`,
        output: 'The heading stays 32px and the nested note stays exactly 20px even inside a larger parent.',
        explanation:
          'Because `rem` anchors strictly to `<html>`, scaling the root font size once scales the entire app harmoniously without surprise multiplication.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>2rem Heading (32px)</h1>
<div style="font-size: 26px;">
  <p class="nested-note">1.25rem stays 20px even inside a 26px parent!</p>
</div>`,
          css: `html {
  font-size: 16px;
}

h1 {
  font-size: 2rem; /* Always 32px */
  margin: 0 0 8px;
}

.nested-note {
  font-size: 1.25rem; /* Always 20px, regardless of parent size */
  color: #0f766e;
  margin: 0;
}`,
        },
      },
      { type: 'h4', text: 'Viewport Units: `vw`, `vh`, `vmin`, `vmax`' },
      {
        type: 'code',
        label: 'viewport-units.css',
        language: 'css',
        source: `.hero {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #dbeafe, #ede9fe);
  display: grid;
  place-items: center;
}

.badge {
  width: 28vmin;
  height: 28vmin;
  background: #1d4ed8;
  color: #fff;
  display: grid;
  place-items: center;
  border-radius: 12px;
}`,
        output: 'A gradient hero fills the full preview width and height, centering a square badge scaled to the smaller viewport side.',
        explanation:
          '`100vw × 100vh` is classic for full-screen hero sections, while `vmin` keeps square badges safely inside both wide and tall screens. Watch out for horizontal scrollbars if `100vw` sits beside a vertical scrollbar — `width: 100%` is often safer for full-bleed sections.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="hero">
  <div class="badge">28vmin</div>
</div>`,
          css: `body {
  margin: 0;
}

.hero {
  width: 100vw;
  height: 100vh;
  background: linear-gradient(135deg, #dbeafe, #ede9fe);
  display: grid;
  place-items: center;
}

.badge {
  width: 28vmin;
  height: 28vmin;
  background: #1d4ed8;
  color: #fff;
  display: grid;
  place-items: center;
  border-radius: 12px;
  font-weight: 700;
}`,
        },
      },
      { type: 'h3', text: 'Mixing Units Dynamically with `calc()`' },
      {
        type: 'p',
        text: '`calc()` lets you combine incompatible units — such as subtracting a fixed `200px` sidebar width from `100%` fluid room.',
      },
      {
        type: 'code',
        label: 'calc-layout.css',
        language: 'css',
        source: `section {
  width: calc(100% - 200px);
  background-color: #dcfce7;
  padding: 12px;
}`,
        output: 'The green main panel automatically fills all remaining horizontal space except 200px reserved for the sidebar.',
        explanation:
          'You can use `+`, `-`, `*`, and `/` inside `calc()`. Notice the spaces around `-` — omitting them invalidates the entire rule!',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="row">
  <aside>Sidebar (200px)</aside>
  <section>Main: calc(100% - 200px)</section>
</div>`,
          css: `* { box-sizing: border-box; }
.row {
  display: flex;
  width: 100%;
}
aside {
  width: 200px;
  background: #e2e8f0;
  padding: 12px;
  font-weight: 600;
}
section {
  width: calc(100% - 200px);
  background-color: #dcfce7;
  padding: 12px;
  font-weight: 600;
}`,
        },
      },
      {
        type: 'tip',
        label: 'Mandatory Spaces in calc()',
        items: [
          'Always put spaces on **both sides** of `+` and `-`: `calc(100% - 20px)` works, whereas `calc(100%-20px)` silently fails.',
          'CSS parsers confuse `-20px` without a preceding space as a negative length token instead of subtraction.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `.main {\n  width: calc(100%-40px);\n}`,
        right: `.main {\n  width: calc(100% - 40px);\n}`,
        why: '`+` and `-` operators inside `calc()` require whitespace on both sides, or the browser discards the property.',
        language: 'css',
      },
      {
        wrong: `body { font-size: 16px; }\n.card { font-size: 1.25em; }\n.card .meta { font-size: 1.25em; } /* 25px! */`,
        right: `html { font-size: 16px; }\n.card { font-size: 1.25rem; }\n.card .meta { font-size: 1rem; } /* 16px! */`,
        why: 'Nested `em` font sizes multiply against their parent. Use `rem` for consistent typography across nesting levels.',
        language: 'css',
      },
    ],
    bestPractices: [
      'Use `rem` for typography and global spacing so layouts respect user browser font preferences.',
      'Use `%`, `vw`/`vh`, and `calc()` for fluid layouts instead of rigid pixel container widths.',
      'Reserve `px` for sharp borders (`1px`), fine outlines, and subtle shadow offsets.',
      'Use `em` intentionally when button padding should grow proportionally with that button’s own `font-size`.',
    ],
    practice: [
      {
        title: 'Fluid Content Panel Minus Fixed Gutter',
        prompt:
          'Write CSS setting `html` to `16px`, an `h1` to `2rem`, and a `.panel` whose width fills `100%` minus `48px` centered horizontally with `margin: 0 auto`.',
        hint: 'Use `calc(100% - 48px)` with spaces around the minus operator.',
        solution: `html {
  font-size: 16px;
}

h1 {
  font-size: 2rem;
}

.panel {
  box-sizing: border-box;
  width: calc(100% - 48px);
  margin: 0 auto;
  padding: 1rem;
  background-color: #eef2ff;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'If `html { font-size: 16px; }` and a parent `div` has `font-size: 24px`, how big is `font-size: 1.5rem` on a child `<p>`?',
        options: ['16px', '24px', '32px', '36px'],
        correct: 1,
        explanation: '`rem` always multiplies the root `<html>` font size (`16px × 1.5 = 24px`), ignoring the parent’s `24px`.',
      },
      {
        question: 'Which `calc()` expression is valid CSS?',
        options: [
          'width: calc(100%-200px);',
          'width: calc(100% -200px);',
          'width: calc(100% - 200px);',
          'width: calc(100%- 200px);',
        ],
        correct: 2,
        explanation: 'CSS requires spaces on both sides of `+` and `-` operators inside `calc()`.',
      },
    ],
    revisionNotes: [
      'Absolute units (`px`, `pt`, `cm`, `mm`, `in`) stay fixed; relative units scale dynamically.',
      'Use `rem` (root `<html>`) to avoid `em` compounding bugs; use `em` when button padding should scale with button text.',
      '`vw`/`vh` measure 1% of viewport width/height; `vmin`/`vmax` pick the smaller or larger side.',
      '`calc()` mixes units cleanly — always surround `+` and `-` with spaces.',
    ],
    sandbox: {
      title: 'Compare px, %, em, rem & calc()',
      description: 'Change html font-size from 16px to 20px and see rem scale cleanly while px stays rigid!',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1 class="rem-title">2rem Heading</h1>
<div class="parent">
  Parent (20px)
  <p class="em-text">1.5em child (30px)</p>
</div>
<div class="pct-box">width: 80%</div>
<div class="calc-box">width: calc(100% - 80px)</div>`,
      css: `html { font-size: 16px; }
.rem-title { font-size: 2rem; margin: 0 0 10px; }
.parent { font-size: 20px; background: #f1f5f9; padding: 8px; }
.em-text { font-size: 1.5em; margin: 4px 0 0; color: #2563eb; }
.pct-box { width: 80%; background: #dbeafe; padding: 8px; margin-top: 8px; font-weight: 600; }
.calc-box { width: calc(100% - 80px); background: #dcfce7; padding: 8px; margin-top: 8px; font-weight: 600; }`,
    },
  },
  {
    slug: 'typography-in-css',
    order: 24,
    part: 'css',
    title: 'Typography in CSS',
    pages: 'pp. 70–74',
    summary:
      'Make web text effortless to read with fallback font stacks, scalable sizes, weights, italics, alignment, line-height, spacing, text transforms, decorations, and Google Fonts.',
    relatedDays: [7, 10],
    difficulty: 'Beginner',
    readMinutes: 8,
    objectives: [
      'Build resilient `font-family` fallback stacks ending with a generic family keyword.',
      'Control hierarchy and polish with `font-size`, `font-weight`, `font-style`, and `text-align`.',
      'Tune reading comfort via unitless `line-height`, `letter-spacing`, and `word-spacing`.',
      'Style case and lines with `text-transform`, `text-decoration`, and custom Google Fonts.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Most of the web is words. Thoughtful typography transforms a wall of plain text into scannable headings, airy paragraphs, and crisp navigation links — improving both aesthetics and reading speed.',
      },
      {
        type: 'table',
        columns: ['Property', 'Example Values', 'Purpose'],
        rows: [
          ['`font-family`', `'Georgia', serif`, 'Typeface + ordered fallback list'],
          ['`font-size`', '`1rem`, `36px`', 'Height of rendered characters'],
          ['`font-weight`', '`normal`, `bold`, `100`–`900`', 'Stroke thickness / boldness'],
          ['`font-style`', '`normal`, `italic`, `oblique`', 'Slant style'],
          ['`text-align`', '`left`, `right`, `center`, `justify`', 'Horizontal line alignment'],
          ['`line-height`', '`1.5`, `1.6`', 'Vertical spacing between lines'],
          ['`letter-spacing`', '`1px`, `0.05em`', 'Gap between characters'],
          ['`word-spacing`', '`4px`, `0.2em`', 'Gap between words'],
          ['`text-transform`', '`uppercase`, `lowercase`, `capitalize`', 'Visual letter casing'],
          ['`text-decoration`', '`none`, `underline`, `overline`, `line-through`', 'Lines across/above/below text'],
        ],
      },
      { type: 'h3', text: '1. `font-family` & Fallback Stacks' },
      {
        type: 'p',
        text: 'Not every visitor has the same fonts installed. List preferred fonts from most specific to most common, quote multi-word font names, and always finish with a **generic family** (`sans-serif`, `serif`, or `monospace`).',
      },
      {
        type: 'code',
        label: 'font-stacks.css',
        language: 'css',
        source: `.sans {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.serif {
  font-family: Georgia, 'Times New Roman', serif;
}

.mono {
  font-family: 'Courier New', Courier, monospace;
}`,
        output: 'Three paragraphs compare clean sans-serif, editorial serif, and fixed-width monospace typefaces side by side.',
        explanation:
          'Browsers walk left to right through each comma-separated stack and render the first installed typeface. Ending with a generic keyword prevents unexpected fallback glitches.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p class="sans">Sans-serif — crisp for UI and dashboards.</p>
<p class="serif">Serif — classic for articles and books.</p>
<p class="mono">Monospace — aligned for code snippets.</p>`,
          css: `.sans {
  font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.serif {
  font-family: Georgia, 'Times New Roman', serif;
}

.mono {
  font-family: 'Courier New', Courier, monospace;
}`,
        },
      },
      { type: 'h3', text: '2. `font-size`, `font-weight` & `font-style`' },
      {
        type: 'code',
        label: 'size-weight-style.css',
        language: 'css',
        source: `h1 {
  font-size: 36px;
  font-weight: 700; /* same as bold */
}

p {
  font-size: 1.2rem;
  font-weight: 400; /* same as normal */
}

.light { font-weight: 100; }
.heavy { font-weight: 900; }
.italic { font-style: italic; }
.oblique { font-style: oblique; }`,
        output: 'A bold 36px headline introduces paragraphs showing light (100), normal (400), heavy (900), italic, and oblique styles.',
        explanation:
          'You can size text using `px`, `em`, `rem`, or `%`. Numeric weights run from `100` (thin) through `400` (normal) and `700` (bold) up to `900` (black) — though the chosen font must ship those weight files for all steps to look distinct.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Bold 36px Heading</h1>
<p>Normal body copy at 1.2rem (weight 400).</p>
<p class="light">Weight 100 (thin if supported by font)</p>
<p class="heavy">Weight 900 (heavy black)</p>
<p><span class="italic">Italic slant</span> vs <span class="oblique">Oblique slant</span></p>`,
          css: `h1 {
  font-size: 36px;
  font-weight: 700;
  margin: 0 0 8px;
}

p {
  font-size: 1.2rem;
  font-weight: 400;
  margin: 4px 0;
}

.light { font-weight: 100; }
.heavy { font-weight: 900; }
.italic { font-style: italic; }
.oblique { font-style: oblique; }`,
        },
      },
      { type: 'h3', text: '3. `text-align` & `line-height`' },
      {
        type: 'code',
        label: 'align-and-leading.css',
        language: 'css',
        source: `h2 {
  text-align: center;
}

.right { text-align: right; }

.article {
  text-align: justify;
  line-height: 1.6;
}`,
        output: 'The subheading centers, the caption aligns right, and the justified paragraph breathes comfortably with 1.6× line spacing.',
        explanation:
          'Always prefer unitless `line-height` (like `1.6` instead of `24px`): if a child span uses a bigger `font-size`, a unitless multiplier scales its line height automatically so lines never collide.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h2>Centered Subheading</h2>
<p class="article">
  Unitless line-height scales proportionally with any font size. Comfortable line spacing between 1.5 and 1.7 keeps multi-line paragraphs inviting and easy for the eye to track across the screen.
</p>
<p class="right">— Right-aligned caption</p>`,
          css: `h2 {
  text-align: center;
}

.right {
  text-align: right;
  color: #64748b;
  font-style: italic;
}

.article {
  text-align: justify;
  line-height: 1.6;
}`,
        },
      },
      { type: 'h3', text: '4. `letter-spacing` & `word-spacing`' },
      {
        type: 'code',
        label: 'spacing.css',
        language: 'css',
        source: `h1 {
  letter-spacing: 2px;
}

p {
  word-spacing: 5px;
}`,
        output: 'Individual letters in the heading open up by 2px, and gaps between words in the paragraph widen by 5px.',
        explanation:
          'Subtle `letter-spacing` improves uppercase labels and wide display titles; keep body `word-spacing` near defaults for natural readability.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>WIDE HEADING</h1>
<p>Extra five pixel spacing opens up gaps between every word.</p>`,
          css: `h1 {
  letter-spacing: 2px;
  font-size: 24px;
}

p {
  word-spacing: 5px;
}`,
        },
      },
      { type: 'h3', text: '5. `text-transform` & `text-decoration`' },
      {
        type: 'p',
        text: '`text-transform` changes letter case visually without modifying the underlying HTML text. `text-decoration` draws or removes **underline**, **overline**, and **line-through** lines.',
      },
      {
        type: 'code',
        label: 'transform-decoration.css',
        language: 'css',
        source: `.upper { text-transform: uppercase; }
.lower { text-transform: lowercase; }
.capitalize { text-transform: capitalize; }

a { text-decoration: none; color: #2563eb; }
.under { text-decoration: underline; }
.over { text-decoration: overline; }
.strike { text-decoration: line-through; color: #64748b; }`,
        output: 'Text transforms into UPPERCASE, lowercase, and Capitalized Words; the link loses its underline while samples demonstrate underline, overline, and line-through.',
        explanation:
          'Storing normal sentence-cased text in HTML and styling `.upper` via CSS keeps screen readers reading words naturally instead of spelling acronyms letter by letter.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<p class="upper">uppercase transform</p>
<p class="lower">LOWERCASE TRANSFORM</p>
<p class="capitalize">capitalize every word</p>
<p><a href="#">Link with text-decoration: none</a></p>
<p class="under">Underline sample</p>
<p class="over">Overline sample</p>
<p class="strike">Line-through (old price: $49)</p>`,
          css: `p { margin: 4px 0; }
.upper { text-transform: uppercase; }
.lower { text-transform: lowercase; }
.capitalize { text-transform: capitalize; }

a { text-decoration: none; color: #2563eb; font-weight: 600; }
.under { text-decoration: underline; }
.over { text-decoration: overline; }
.strike { text-decoration: line-through; color: #64748b; }`,
        },
      },
      { type: 'h3', text: '6. Loading Custom Web Fonts (Google Fonts)' },
      {
        type: 'p',
        text: 'To go beyond built-in system fonts, include a stylesheet `<link>` from Google Fonts in your `<head>` and reference the font family name in CSS. Adding `display=swap` shows readable fallback text immediately until the custom font finishes downloading.',
      },
      {
        type: 'code',
        label: 'google-fonts.html',
        language: 'html',
        source: `<link href="https://fonts.googleapis.com/css2?family=Roboto&display=swap" rel="stylesheet" />`,
        output: 'Loads Roboto from Google Fonts when online; falls back smoothly to the next font in your CSS stack when offline.',
        explanation:
          'Place this `<link>` above your own stylesheet in `<head>`. Only request the exact weights you actually use (for example `400;700`) to keep downloads fast.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<link href="https://fonts.googleapis.com/css2?family=Roboto&display=swap" rel="stylesheet" />
<p class="custom">Styled with 'Roboto' (gracefully falling back to system sans-serif offline).</p>`,
          css: `.custom {
  font-family: 'Roboto', Arial, sans-serif;
  font-size: 18px;
}`,
        },
      },
      {
        type: 'code',
        label: 'google-fonts.css',
        language: 'css',
        source: `body {
  font-family: 'Roboto', Arial, sans-serif;
}`,
        output: 'Body text uses Roboto when available, or falls back cleanly to Arial and then the system sans-serif font.',
        explanation:
          'Always include fallback fonts after a web font name so visitors on slow or offline connections still see legible text.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h3>Custom Web Font Stack</h3>
<p>If Roboto fails to download, Arial or sans-serif kicks in automatically.</p>`,
          css: `body {
  font-family: 'Roboto', Arial, sans-serif;
  line-height: 1.5;
}`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `p {\n  font-family: Helvetica Neue, Arial;\n}`,
        right: `p {\n  font-family: "Helvetica Neue", Arial, sans-serif;\n}`,
        why: 'Multi-word font names should be quoted, and omitting a generic fallback (`sans-serif`, `serif`, or `monospace`) leaves browser rendering unpredictable.',
        language: 'css',
      },
      {
        wrong: `p {\n  font-size: 16px;\n  line-height: 18px;\n}\n.big { font-size: 32px; } /* Lines overlap! */`,
        right: `p {\n  font-size: 1rem;\n  line-height: 1.6;\n}\n.big { font-size: 2rem; } /* Scales to 51.2px spacing */`,
        why: 'A fixed pixel `line-height` does not grow when child text gets larger, causing stacked lines to overlap.',
        language: 'css',
      },
    ],
    bestPractices: [
      'Use `rem` for `font-size` and unitless multipliers (`1.5`–`1.7`) for comfortable paragraph `line-height`.',
      'Always end every `font-family` stack with a generic family (`sans-serif`, `serif`, or `monospace`).',
      'Limit pages to 2 complementary font families (e.g., one display heading font, one readable body font).',
      'Keep inline link underlines visible (or clearly distinguish links with color + hover underline) for accessibility.',
    ],
    practice: [
      {
        title: 'Style a Readable Article Header',
        prompt:
          'Style an `.eyebrow` label in uppercase with `1.5px` letter-spacing at `0.75rem`, an `h1` using a serif stack at `2rem`, and body `.copy` using a sans-serif stack with `line-height: 1.6`.',
        hint: 'Pair `Georgia, serif` for the heading with `Arial, sans-serif` for body text and `text-transform: uppercase` for the eyebrow.',
        solution: `.eyebrow {
  font-family: Arial, sans-serif;
  font-size: 0.75rem;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  font-weight: 700;
  color: #2563eb;
}

h1 {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 2rem;
  margin: 4px 0 8px;
}

.copy {
  font-family: Arial, sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  color: #334155;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'Why should `line-height` usually be written as a unitless number like `1.6` instead of `24px`?',
        options: [
          'Unitless numbers load faster over HTTP',
          'Child elements with larger fonts inherit the multiplier and scale proportionally',
          'Browsers reject pixel values on line-height',
          'Unitless line-height centers text vertically inside divs',
        ],
        correct: 1,
        explanation:
          'A unitless multiplier recalculates relative to each element’s own `font-size`, preventing colliding lines when text scales.',
      },
      {
        question: 'Which `text-decoration` value draws a horizontal line straight through the middle of text?',
        options: ['underline', 'overline', 'line-through', 'strikethrough'],
        correct: 2,
        explanation: 'The valid CSS keyword is `line-through` (there is no `strikethrough` keyword in CSS).',
      },
    ],
    revisionNotes: [
      'Always quote multi-word font names and end `font-family` stacks with `sans-serif`, `serif`, or `monospace`.',
      'Use `rem` for `font-size`, unitless `1.5–1.7` for body `line-height`, and `100–900` / `normal` / `bold` for weight.',
      '`text-transform` adjusts case visually (`uppercase`, `lowercase`, `capitalize`); `text-decoration` handles `none`, `underline`, `overline`, and `line-through`.',
      'Load Google Fonts in `<head>` with `display=swap` and always keep local fallback fonts in CSS.',
    ],
    sandbox: {
      title: 'CSS Typography Playground',
      description: 'Experiment with font stacks, letter-spacing, line-height, text-transform, and decorations.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1>Typography Showcase</h1>
<h2>Centered Subheading</h2>
<p class="lead">Readable paragraphs rely on unitless line-height (1.6) and scalable rem font sizes.</p>
<p class="upper">uppercase text transform</p>
<p class="lower">LOWERCASE TEXT TRANSFORM</p>
<p class="capitalize">capitalize every word</p>
<p><a href="#">Link with no underline</a> · <span class="strike">old price</span></p>`,
      css: `body { font-family: Georgia, 'Times New Roman', serif; }
h1 { font-size: 2rem; letter-spacing: 2px; font-weight: 700; margin: 0 0 6px; }
h2 { text-align: center; color: #2563eb; margin: 6px 0; }
.lead { font-size: 1.05rem; line-height: 1.6; }
.upper { text-transform: uppercase; font-family: Arial, sans-serif; letter-spacing: 1px; }
.lower { text-transform: lowercase; }
.capitalize { text-transform: capitalize; word-spacing: 4px; }
a { text-decoration: none; color: #04754c; font-weight: 600; }
.strike { text-decoration: line-through; color: #64748b; }`,
    },
  },
  {
    slug: 'backgrounds-and-borders-in-css',
    order: 25,
    part: 'css',
    title: 'Backgrounds and Borders in CSS',
    pages: 'pp. 75–79',
    summary:
      'Design expressive surfaces using background colors, gradients, images, repeat/size/position/attachment controls, borders, individual sides, and border-radius shapes.',
    relatedDays: [7],
    difficulty: 'Beginner',
    readMinutes: 9,
    objectives: [
      'Layer solid colors, CSS gradients, and SVG/image patterns behind elements.',
      'Control tiling, scaling, alignment, and scrolling with `background-repeat`, `size`, `position`, and `attachment`.',
      'Combine background properties cleanly using shorthand (including the `/` before `background-size`).',
      'Frame elements with `border`, individual side rules, and rounded or circular `border-radius`.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Backgrounds set the mood behind your content while borders draw clear boundaries around cards, inputs, badges, and avatars. In modern CSS, you can paint solid fills, crisp gradients, or SVG/raster imagery — all without leaving your stylesheet.',
      },
      { type: 'h3', text: 'Background Properties' },
      { type: 'h4', text: '1. `background-color`' },
      {
        type: 'code',
        label: 'bg-color.css',
        language: 'css',
        source: `.box {
  background-color: lightblue;
  padding: 16px;
}`,
        output: 'A solid light-blue surface fills both the content area and 16px padding.',
        explanation: 'Always pair a solid fallback `background-color` alongside images or gradients so text stays readable if media loads slowly.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="box">Solid lightblue background fill</div>`,
          css: `.box {
  background-color: lightblue;
  padding: 16px;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: '2. `background-image` (Gradients & Inline SVG Data URIs)' },
      {
        type: 'p',
        text: '`background-image` accepts local paths, remote URLs, inline SVG data URIs (`url("data:image/svg+xml,...")`), or smooth CSS gradients like `linear-gradient(...)` and `radial-gradient(...)`.',
      },
      {
        type: 'code',
        label: 'bg-image-gradient.css',
        language: 'css',
        source: `.gradient-card {
  background-image: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff;
  padding: 20px;
  border-radius: 10px;
}

.svg-banner {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23dbeafe'/%3E%3Ccircle cx='32' cy='32' r='16' fill='%232563eb'/%3E%3C/svg%3E");
  height: 96px;
  border-radius: 10px;
}`,
        output: 'Top card displays a diagonal blue-to-violet gradient; bottom banner tiles an inline SVG blue circle pattern reliably with zero external image requests.',
        explanation:
          'Gradients are treated as CSS images inside `background-image`, and URL-encoded SVG data URIs load instantaneously with crisp scaling at any screen resolution.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="gradient-card">Diagonal linear-gradient() surface</div>
<div class="svg-banner"></div>`,
          css: `.gradient-card {
  background-image: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff;
  padding: 20px;
  border-radius: 10px;
  font-weight: 600;
  margin-bottom: 10px;
}

.svg-banner {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' fill='%23dbeafe'/%3E%3Ccircle cx='32' cy='32' r='16' fill='%232563eb'/%3E%3C/svg%3E");
  height: 96px;
  border-radius: 10px;
}`,
        },
      },
      { type: 'h4', text: '3. `background-repeat`' },
      {
        type: 'p',
        text: 'By default, images tile infinitely in both directions (`repeat`). Switch to `no-repeat`, `repeat-x` (horizontal strip), or `repeat-y` (vertical strip) to control tiling.',
      },
      {
        type: 'code',
        label: 'bg-repeat.css',
        language: 'css',
        source: `.tile {
  height: 82px;
  background-color: #f1f5f9;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Ccircle cx='18' cy='18' r='10' fill='%233b82f6'/%3E%3C/svg%3E");
  border: 1px solid #cbd5e1;
}

.repeat-both { background-repeat: repeat; }      /* Default */
.repeat-none { background-repeat: no-repeat; }
.repeat-x    { background-repeat: repeat-x; }    /* Only horizontally */
.repeat-y    { background-repeat: repeat-y; }    /* Only vertically */`,
        output: 'Four strips visually contrast tiling everywhere, once at top-left, one horizontal row, and one vertical column.',
        explanation:
          'Use `repeat` for subtle wallpaper textures and `no-repeat` for hero artwork or standalone icons.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="tile repeat-both"><span>repeat</span></div>
<div class="tile repeat-none"><span>no-repeat</span></div>
<div class="tile repeat-x"><span>repeat-x</span></div>
<div class="tile repeat-y"><span>repeat-y</span></div>`,
          css: `.tile {
  height: 82px;
  margin-bottom: 8px;
  background-color: #f1f5f9;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='36' height='36' viewBox='0 0 36 36'%3E%3Ccircle cx='18' cy='18' r='10' fill='%233b82f6'/%3E%3C/svg%3E");
  border: 1px solid #cbd5e1;
  display: flex;
  justify-content: flex-end;
  align-items: flex-start;
  padding: 4px;
}
.tile span { background: #fff; padding: 2px 6px; font-size: 12px; font-weight: 700; border-radius: 4px; }
.repeat-both { background-repeat: repeat; }
.repeat-none { background-repeat: no-repeat; }
.repeat-x    { background-repeat: repeat-x; }
.repeat-y    { background-repeat: repeat-y; }`,
        },
      },
      { type: 'h4', text: '4. `background-size`' },
      {
        type: 'code',
        label: 'bg-size.css',
        language: 'css',
        source: `.cover   { background-size: cover; }        /* Fill container, may crop edges */
.contain { background-size: contain; }      /* Fit entirely inside, no cropping */
.custom  { background-size: 100px 60px; }   /* Explicit width & height */`,
        output: '`cover` fills the whole wide box edge-to-edge (cropping top/bottom), `contain` keeps the full SVG graphic intact, and `100px 60px` stretches to exact dimensions.',
        explanation:
          'Use `cover` for full-bleed hero banners where cropping edges is acceptable, and `contain` for logos or diagrams that must never be cut off.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="frame cover"><span>cover</span></div>
<div class="frame contain"><span>contain</span></div>
<div class="frame custom"><span>100px 60px</span></div>`,
          css: `.frame {
  height: 90px;
  margin-bottom: 8px;
  border: 2px solid #94a3b8;
  background-color: #f8fafc;
  background-repeat: no-repeat;
  background-position: center;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%23dbeafe'/%3E%3Cpolygon points='60,12 108,108 12,108' fill='%232563eb'/%3E%3C/svg%3E");
  padding: 6px;
}
.frame span { background: rgba(255,255,255,0.9); padding: 2px 6px; font-size: 12px; font-weight: 700; border-radius: 4px; }
.cover   { background-size: cover; }
.contain { background-size: contain; }
.custom  { background-size: 100px 60px; }`,
        },
      },
      { type: 'h4', text: '5. `background-position`' },
      {
        type: 'code',
        label: 'bg-position.css',
        language: 'css',
        source: `.center    { background-position: center; }
.top-right { background-position: top right; }
.percent   { background-position: 80% 50%; }`,
        output: 'The blue diamond sits centered, tucked into the top-right corner, and positioned 80% across and 50% down respectively.',
        explanation:
          'You can anchor non-repeating backgrounds using keywords (`top`, `bottom`, `left`, `right`, `center`), lengths (`px`), or percentages (`50% 50%` = `center`).',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="pos center">center</div>
<div class="pos top-right">top right</div>
<div class="pos percent">80% 50%</div>`,
          css: `.pos {
  height: 76px;
  margin-bottom: 8px;
  padding: 6px 10px;
  font-weight: 600;
  border: 1px solid #cbd5e1;
  background-color: #f8fafc;
  background-repeat: no-repeat;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpolygon points='20,2 38,20 20,38 2,20' fill='%232563eb'/%3E%3C/svg%3E");
}
.center    { background-position: center; }
.top-right { background-position: top right; }
.percent   { background-position: 80% 50%; }`,
        },
      },
      { type: 'h4', text: '6. `background-attachment`' },
      {
        type: 'code',
        label: 'bg-attachment.css',
        language: 'css',
        source: `.scroll-box {
  background-attachment: scroll; /* Default: scrolls with page */
}

.fixed-box {
  background-attachment: fixed;  /* Anchored to viewport while scrolling */
}`,
        output: 'Scroll inside the preview box: the top box moves its gradient stripe normally while the fixed box pins its pattern to the viewport frame.',
        explanation:
          '`fixed` creates a simple parallax feel on desktop browsers. Note that mobile Safari often ignores `fixed` for performance reasons, so test on phones before relying on it.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="demo scroll-box">Scrollable content (attachment: scroll) — scroll down!</div>
<div class="demo fixed-box">Scrollable content (attachment: fixed) — pattern stays anchored!</div>`,
          css: `body { padding-bottom: 180px; }
.demo {
  height: 110px;
  margin-bottom: 12px;
  padding: 14px;
  font-weight: 700;
  color: #0f172a;
  border: 2px solid #64748b;
  background-image: repeating-linear-gradient(45deg, #dbeafe, #dbeafe 16px, #93c5fd 16px, #93c5fd 32px);
}
.scroll-box { background-attachment: scroll; }
.fixed-box  { background-attachment: fixed; }`,
        },
      },
      { type: 'h4', text: '7. Shorthand Property: `background`' },
      {
        type: 'code',
        label: 'bg-shorthand.css',
        language: 'css',
        source: `.hero {
  background: linear-gradient(135deg, #0ea5e9, #1d4ed8) no-repeat center center / cover;
  color: #fff;
  padding: 28px;
  border-radius: 12px;
}`,
        output: 'A single shorthand declaration paints a crisp blue gradient banner centered and sized to cover the card.',
        explanation:
          'When mixing position and size in `background` shorthand, a forward slash `/` **must** separate them: `center center / cover`.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="hero">Shorthand: image + repeat + position / size</div>`,
          css: `.hero {
  background: linear-gradient(135deg, #0ea5e9, #1d4ed8) no-repeat center center / cover;
  color: #fff;
  padding: 28px;
  border-radius: 12px;
  font-weight: 700;
}`,
        },
      },
      { type: 'h3', text: 'Border Properties' },
      { type: 'h4', text: '1. `border-width`, `border-style` & `border-color`' },
      {
        type: 'p',
        text: 'Every border needs three parts: thickness (`border-width`), line pattern (`border-style`), and color (`border-color`). Because `border-style` defaults to `none`, no border shows up until you choose a style!',
      },
      {
        type: 'code',
        label: 'border-styles.css',
        language: 'css',
        source: `.sample {
  border-width: 3px;
  border-color: darkgray;
  padding: 8px 12px;
}

.solid  { border-style: solid; }   /* Most common */
.dashed { border-style: dashed; }
.dotted { border-style: dotted; }
.double { border-style: double; border-width: 5px; }
.none   { border-style: none; }`,
        output: 'Five labeled strips compare solid, dashed, dotted, thick double, and invisible (`none`) border styles.',
        explanation:
          '`double` needs at least `3px`–`5px` width so the twin lines and gap between them are visible.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="sample solid">solid</div>
<div class="sample dashed">dashed</div>
<div class="sample dotted">dotted</div>
<div class="sample double">double</div>
<div class="sample none">none (invisible)</div>`,
          css: `.sample {
  border-width: 3px;
  border-color: darkgray;
  padding: 8px 12px;
  margin-bottom: 8px;
  font-weight: 600;
}
.solid  { border-style: solid; }
.dashed { border-style: dashed; }
.dotted { border-style: dotted; }
.double { border-style: double; border-width: 5px; }
.none   { border-style: none; background: #f1f5f9; }`,
        },
      },
      { type: 'h4', text: '2. `border` Shorthand & Individual Sides' },
      {
        type: 'code',
        label: 'border-sides.css',
        language: 'css',
        source: `.card {
  border: 2px solid #333; /* width | style | color */
  padding: 12px;
}

.mixed-sides {
  border-top: 2px solid black;
  border-right: 3px dashed #dc2626;
  border-bottom: none;
  border-left: 4px dotted #15803d;
  padding: 12px;
}`,
        output: 'Top card wears a uniform charcoal border; bottom card displays a solid top, dashed red right, no bottom, and dotted green left edge.',
        explanation:
          'Individual side borders (`border-left: 4px solid ...`) are a popular pattern for callout notes, active nav indicators, and timeline accents.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="card">Uniform shorthand: border: 2px solid #333;</div>
<div class="mixed-sides">Custom style &amp; width on each individual side</div>`,
          css: `.card {
  border: 2px solid #333;
  padding: 12px;
  margin-bottom: 12px;
}
.mixed-sides {
  border-top: 2px solid black;
  border-right: 3px dashed #dc2626;
  border-bottom: none;
  border-left: 4px dotted #15803d;
  padding: 12px;
}`,
        },
      },
      { type: 'h4', text: '3. `border-radius` (Rounded Corners & Circles)' },
      {
        type: 'code',
        label: 'border-radius.css',
        language: 'css',
        source: `button {
  border: 2px solid #1e293b;
  border-radius: 10px;
  padding: 8px 18px;
}

.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%; /* Perfect circle when width === height */
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
}`,
        output: 'A softly rounded button sits beside a perfectly circular 72px avatar badge.',
        explanation:
          '`border-radius: 50%` makes a true circle **only on square elements** (`width === height`). On wide rectangles, `50%` creates an oval/ellipse — use a large pixel value like `999px` for stadium pill buttons instead.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="row">
  <div class="avatar">TG</div>
  <button>Rounded Button (10px)</button>
</div>`,
          css: `.row { display: flex; align-items: center; gap: 16px; }
button {
  border: 2px solid #1e293b;
  border-radius: 10px;
  background: #fff;
  padding: 8px 18px;
  font-weight: 600;
}
.avatar {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 20px;
  font-weight: 700;
}`,
        },
      },
    ],
    mistakes: [
      {
        wrong: `.box {\n  border-width: 2px;\n  border-color: #334155;\n}`,
        right: `.box {\n  border: 2px solid #334155;\n}`,
        why: 'Because `border-style` defaults to `none`, setting only width and color produces no visible border at all.',
        language: 'css',
      },
      {
        wrong: `.banner {\n  background: linear-gradient(#2563eb, #1e40af) center cover;\n}`,
        right: `.banner {\n  background: linear-gradient(#2563eb, #1e40af) center / cover;\n}`,
        why: 'In `background` shorthand, `background-size` must always follow `background-position` separated by a forward slash (`/`).',
        language: 'css',
      },
    ],
    bestPractices: [
      'Always define a solid `background-color` fallback underneath background images or SVG patterns so contrast never breaks.',
      'Use CSS gradients or lightweight inline SVGs instead of heavy raster images for simple geometric backgrounds.',
      'Use `border-radius: 50%` only on equal `width`/`height` squares for circles, and `999px` for pill buttons.',
      'Check `border-style` (or use `border` shorthand) whenever a border refuses to appear.',
    ],
    practice: [
      {
        title: 'Design a Left-Accent Callout Card',
        prompt:
          'Build a `.callout` card with a diagonal gradient from `#eff6ff` to `#dbeafe`, a `4px solid #2563eb` left border (no borders on other sides), `10px` rounded corners, and `16px` padding.',
        hint: 'Reset `border: none;` first or declare only `border-left`, and use `linear-gradient(135deg, ...)`.',
        solution: `.callout {
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  border-left: 4px solid #2563eb;
  border-radius: 10px;
  padding: 16px;
  color: #1e3a8a;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'Which `background-size` value scales a background image to fill the container completely while keeping aspect ratio (cropping if needed)?',
        options: ['contain', 'repeat-x', 'cover', 'auto'],
        correct: 2,
        explanation: '`cover` fills the entire box edge to edge without distortion by cropping any overflowing edges; `contain` keeps the full image visible inside.',
      },
      {
        question: 'Why does `border-radius: 50%` turn a `120px × 60px` button into an oval instead of a pill with straight sides?',
        options: [
          'Percentage radius scales each axis independently from width and height',
          '50% only works on <img> elements',
          'Border width must be 0px for pills',
          'Buttons ignore percentage border-radius',
        ],
        correct: 0,
        explanation: '`50%` curves horizontally by 60px and vertically by 30px, creating an ellipse. Use a fixed large radius like `999px` for a pill button.',
      },
    ],
    revisionNotes: [
      'Use `background-color`, `background-image` (URLs, SVG data URIs, gradients), `repeat`, `size` (`cover`/`contain`), `position`, and `attachment`.',
      'Separate `position` and `size` with `/` inside the `background` shorthand (`center / cover`).',
      'Borders require a `border-style` (`solid`, `dashed`, `dotted`, `double`); prefer shorthand `border: 2px solid #333;`.',
      'Use `border-radius: 50%` on square boxes for circles and `999px` on rectangles for pills.',
    ],
    sandbox: {
      title: 'Backgrounds, Borders & Circles',
      description: 'Try tweaking the gradient angle, border-style, or border-radius values live.',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="hero-card">Gradient background + rounded corners</div>
<div class="sides">Different border on each side</div>
<div class="circle">50%</div>
<button class="pill">Rounded Button</button>`,
      css: `.hero-card {
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  border: 2px solid #2563eb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  font-weight: 600;
}
.sides {
  border-top: 2px solid black;
  border-right: 3px dashed #dc2626;
  border-bottom: none;
  border-left: 4px dotted #15803d;
  padding: 10px;
  margin-bottom: 12px;
}
.circle {
  width: 68px;
  height: 68px;
  border-radius: 50%;
  background: lightblue;
  display: grid;
  place-items: center;
  font-weight: 700;
  margin-bottom: 12px;
}
.pill {
  padding: 8px 18px;
  border: 2px solid #333;
  border-radius: 999px;
  background: #fff;
  font-weight: 600;
}`,
    },
  },
  {
    slug: 'margin-and-padding-in-css',
    order: 26,
    part: 'css',
    title: 'Margin and Padding in CSS',
    pages: 'pp. 80–83',
    summary:
      'Control inner cushion (padding) and outer breathing room (margin), simplify rules with 1/2/3/4-value shorthands, center blocks with margin: 0 auto, and master vertical margin collapse.',
    relatedDays: [7],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Choose correctly between inner `padding` and outer `margin` for every spacing task.',
      'Write 1-, 2-, 3-, and 4-value spacing shorthands in clockwise TRBL order.',
      'Center fixed-width block elements horizontally with `margin: 0 auto` (and right-align with `margin-left: auto`).',
      'Predict and control vertical margin collapse between stacked elements.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Clean whitespace is what separates cramped templates from polished interfaces. CSS controls spacing with two Box Model neighbors: **`padding`** adds room inside the border, while **`margin`** adds room outside the border.',
      },
      { type: 'h3', text: 'Padding vs Margin' },
      {
        type: 'table',
        columns: ['Property', 'Location', 'Shows Background?', 'Allows Negative Values?', 'Best For'],
        rows: [
          ['`padding`', 'Inside (between content and border)', 'Yes', 'No', 'Button hit area, inner card breathing room'],
          ['`margin`', 'Outside (between element and siblings)', 'No (transparent)', 'Yes', 'Gaps between cards, horizontal centering (`auto`)'],
        ],
      },
      { type: 'h3', text: 'Padding (Inner Space)' },
      {
        type: 'p',
        text: 'Padding pushes content **inward**, expanding the clickable and painted surface of a box.',
      },
      {
        type: 'code',
        label: 'padding-uniform.css',
        language: 'css',
        source: `.box {
  padding: 20px;
  background-color: #dbeafe;
  border: 2px solid #2563eb;
}`,
        output: 'Text sits exactly 20px inside every edge of the blue-bordered box.',
        explanation: 'A single value applies equally to top, right, bottom, and left.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="box">20px padding on all four sides</div>`,
          css: `.box {
  padding: 20px;
  background-color: #dbeafe;
  border: 2px solid #2563eb;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: 'Individual Padding Sides' },
      {
        type: 'code',
        label: 'padding-sides.css',
        language: 'css',
        source: `.pill {
  padding-top: 10px;
  padding-right: 24px;
  padding-bottom: 10px;
  padding-left: 24px;
  background-color: #e0f2fe;
  border: 1px solid #0284c7;
}`,
        output: 'A wide button-like box with snug top/bottom padding (10px) and generous left/right padding (24px).',
        explanation: 'Longhand properties are helpful when you only want to override one edge (such as `padding-left`) without resetting the other three.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="pill">Snug vertical, generous horizontal padding</div>`,
          css: `.pill {
  display: inline-block;
  padding-top: 10px;
  padding-right: 24px;
  padding-bottom: 10px;
  padding-left: 24px;
  background-color: #e0f2fe;
  border: 1px solid #0284c7;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: 'Padding Shorthand (TRBL — Clockwise Order)' },
      {
        type: 'p',
        text: 'Remember the clock order **T**op → **R**ight → **B**ottom → **L**eft (“TRBL”):',
      },
      {
        type: 'code',
        label: 'padding-shorthand.css',
        language: 'css',
        source: `.four  { padding: 10px 24px 10px 24px; } /* top right bottom left */
.three { padding: 8px 20px 18px; }       /* top | left-right | bottom */
.two   { padding: 10px 15px; }           /* top-bottom | right-left */
.one   { padding: 10px; }                /* all four sides */`,
        output: 'Four boxes illustrate how 4, 3, 2, and 1 shorthand values map onto top, right, bottom, and left padding.',
        explanation: 'Missing sides copy their opposite side automatically: in 2-value syntax, bottom copies top and left copies right.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="demo four">4 values: 10px 24px 10px 24px</div>
<div class="demo three">3 values: 8px 20px 18px</div>
<div class="demo two">2 values: 10px 15px</div>
<div class="demo one">1 value: 10px</div>`,
          css: `.demo {
  background: #dcfce7;
  border: 1px solid #15803d;
  margin-bottom: 8px;
  font-weight: 600;
}
.four  { padding: 10px 24px 10px 24px; }
.three { padding: 8px 20px 18px; }
.two   { padding: 10px 15px; }
.one   { padding: 10px; }`,
        },
      },
      { type: 'h3', text: 'Margin (Outer Space)' },
      {
        type: 'p',
        text: 'Margin pushes sibling elements **away** outside the border using completely transparent space.',
      },
      {
        type: 'code',
        label: 'margin-sides.css',
        language: 'css',
        source: `.card {
  margin: 24px;
  padding: 12px;
  background-color: #fff;
  border: 1px solid #cbd5e1;
}

.push-right {
  width: 180px;
  margin-top: 12px;
  margin-right: 0;
  margin-bottom: 12px;
  margin-left: auto;
  padding: 10px;
  background-color: #fef3c7;
  border: 1px solid #d97706;
}`,
        output: 'The white card floats 24px away from its wrapper frame; the amber box pushes all the way to the right edge using `margin-left: auto`.',
        explanation:
          'Setting `margin-left: auto` on a fixed-width block absorbs all leftover horizontal space on the left side, snapping the element flush right.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="stage">
  <div class="card">margin: 24px on every side</div>
  <div class="push-right">margin-left: auto → right!</div>
</div>`,
          css: `.stage { background: #f1f5f9; border: 1px dashed #94a3b8; overflow: auto; }
.card {
  margin: 24px;
  padding: 12px;
  background-color: #fff;
  border: 1px solid #cbd5e1;
  font-weight: 600;
}
.push-right {
  width: 180px;
  margin-top: 12px;
  margin-right: 0;
  margin-bottom: 12px;
  margin-left: auto;
  padding: 10px;
  background-color: #fef3c7;
  border: 1px solid #d97706;
  font-weight: 600;
}`,
        },
      },
      { type: 'h4', text: 'Margin Shorthand & Horizontal Centering (`margin: 0 auto`)' },
      {
        type: 'p',
        text: 'Margin uses the exact same TRBL shorthand rules (`4`, `3`, `2`, or `1` values). Pairing `0` top-bottom with `auto` left-right splits remaining horizontal space equally on both sides — centering the block cleanly.',
      },
      {
        type: 'code',
        label: 'margin-auto-center.css',
        language: 'css',
        source: `.container {
  width: 500px;
  max-width: 90%;
  margin: 0 auto; /* top-bottom: 0 | left-right: auto */
  padding: 16px;
  background-color: #eff6ff;
  border: 2px solid #2563eb;
}`,
        output: 'The container sits dead-center horizontally inside the preview regardless of screen width.',
        explanation:
          'For `margin: 0 auto` to work, the element must be block-level (like `<div>` or `<section>`) and narrower than its parent (`width` or `max-width`). Adding `max-width: 90%` keeps it from overflowing narrow phones.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<div class="container">Horizontally centered with margin: 0 auto;</div>`,
          css: `.container {
  box-sizing: border-box;
  width: 500px;
  max-width: 90%;
  margin: 0 auto;
  padding: 16px;
  background-color: #eff6ff;
  border: 2px solid #2563eb;
  text-align: center;
  font-weight: 600;
}`,
        },
      },
      { type: 'h3', text: 'Vertical Margin Collapse' },
      {
        type: 'p',
        text: 'In normal vertical flow, when two block margins touch directly (such as a heading’s `margin-bottom` meeting a paragraph’s `margin-top`), CSS **collapses** them into a single gap equal to the **larger** margin — never their sum.',
      },
      {
        type: 'code',
        label: 'margin-collapse.css',
        language: 'css',
        source: `h1 {
  margin-bottom: 30px;
  background-color: #fee2e2;
  padding: 8px;
}

p {
  margin-top: 20px;
  background-color: #dcfce7;
  padding: 8px;
}`,
        output: 'The vertical gap between the red heading box and green paragraph box measures 30px — NOT 50px.',
        explanation:
          'Margin collapse keeps stacked typography balanced (you get the largest requested gap instead of doubled gaps). Horizontal margins never collapse, and flex or grid items never collapse margins either.',
        run: {
          mode: 'web',
          defaultTab: 'css',
          html: `<h1>Heading (margin-bottom: 30px)</h1>
<p>Paragraph (margin-top: 20px) — gap above is 30px, NOT 50px!</p>`,
          css: `h1 {
  margin: 0 0 30px;
  background-color: #fee2e2;
  padding: 8px;
  font-size: 18px;
}

p {
  margin: 20px 0 0;
  background-color: #dcfce7;
  padding: 8px;
}`,
        },
      },
      {
        type: 'tip',
        label: 'When Margin Collapse Does NOT Happen',
        items: [
          'Horizontal margins (`margin-left` + `margin-right`) always add together.',
          'Flexbox and CSS Grid children never collapse margins — better yet, use `gap` on flex/grid containers for effortless spacing.',
          'Padding or a border separating a parent from its child prevents their vertical margins from merging.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `.wrapper {\n  margin: 0 auto;\n  /* No width set — spans 100%, so centering has no effect! */\n}`,
        right: `.wrapper {\n  width: 100%;\n  max-width: 640px;\n  margin: 0 auto;\n}`,
        why: '`margin: 0 auto` needs leftover horizontal space to distribute. A full-width block leaves zero room to center.',
        language: 'css',
      },
      {
        wrong: `/* Expecting 60px gap: */\n.top { margin-bottom: 30px; }\n.bottom { margin-top: 30px; }`,
        right: `/* Predictable single-direction spacing: */\n.top { margin-bottom: 60px; }\n.bottom { margin-top: 0; }`,
        why: 'Touching vertical margins in normal flow collapse to `max(30px, 30px) = 30px`. Favor single-direction margins (e.g., always `margin-bottom`) to stay predictable.',
        language: 'css',
      },
    ],
    bestPractices: [
      'Remember TRBL (Top, Right, Bottom, Left) clockwise order for all 4-value margin and padding shorthands.',
      'Pair `max-width` with `margin: 0 auto` to center page containers safely across mobile and desktop screens.',
      'Adopt consistent single-direction vertical margins (or Flexbox/Grid `gap`) to avoid margin-collapse surprises.',
      'Use `padding` to expand clickable button/link targets so forms and navigation feel comfortable on touchscreens.',
    ],
    practice: [
      {
        title: 'Build a Centered Card Layout',
        prompt:
          'Style a `.page` container capped at `460px` wide and centered horizontally using `margin: 0 auto`, with `16px` vertical and `20px` horizontal padding inside using shorthand.',
        hint: 'Use `max-width: 460px;`, `margin: 0 auto;`, and 2-value `padding: 16px 20px;`.',
        solution: `.page {
  box-sizing: border-box;
  width: 100%;
  max-width: 460px;
  margin: 0 auto;
  padding: 16px 20px;
  background-color: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
}`,
        language: 'css',
      },
    ],
    quiz: [
      {
        question: 'In `padding: 8px 16px 24px 32px;`, which value controls the **left** side?',
        options: ['8px', '16px', '24px', '32px'],
        correct: 3,
        explanation: '4-value shorthand runs clockwise: Top (`8px`), Right (`16px`), Bottom (`24px`), Left (`32px`).',
      },
      {
        question: 'An `<h2>` with `margin-bottom: 40px` sits directly above a `<p>` with `margin-top: 25px` in normal block flow. What is the vertical gap between them?',
        options: ['15px', '25px', '40px', '65px'],
        correct: 2,
        explanation: 'Adjacent vertical margins collapse to the larger value (`max(40px, 25px) = 40px`), not their sum.',
      },
    ],
    revisionNotes: [
      '`padding` pushes content inward (shows background, no negative values); `margin` pushes elements outward (transparent, allows negatives).',
      'Shorthand order runs clockwise (TRBL): 1 value (all), 2 values (vertical | horizontal), 3 values (top | horizontal | bottom), 4 values (T R B L).',
      'Center block containers horizontally with a constrained width/`max-width` plus `margin: 0 auto;`; push right with `margin-left: auto;`.',
      'Touching vertical block margins collapse to the larger value — use `gap` in Flex/Grid or single-direction margins for predictable rhythm.',
    ],
    sandbox: {
      title: 'Auto Centering & Margin Collapse Demo',
      description: 'Inspect the gap between <h1> and <p> — it measures 30px (max of 30 and 20), not 50px!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="container">
  <h1>Heading (margin-bottom: 30px)</h1>
  <p>Paragraph (margin-top: 20px) — gap above is 30px!</p>
  <div class="right-badge">margin-left: auto</div>
</div>`,
      css: `.container {
  box-sizing: border-box;
  width: 90%;
  max-width: 420px;
  margin: 12px auto;
  padding: 16px 20px;
  border: 2px solid #2563eb;
  background: #eff6ff;
}
h1 {
  font-size: 18px;
  margin: 0 0 30px;
  background: #fff;
  padding: 10px;
}
p {
  margin: 20px 0 12px;
  background: #dcfce7;
  padding: 10px;
}
.right-badge {
  width: fit-content;
  margin-left: auto;
  padding: 6px 12px;
  background: #fef3c7;
  border: 1px solid #d97706;
  font-weight: 600;
  font-size: 13px;
}`,
    },
  },
]

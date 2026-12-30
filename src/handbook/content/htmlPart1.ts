import type { HandbookChapter } from '../types'

const BASE_PREVIEW_CSS = `body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.55;
  color: #1e293b;
  margin: 0;
  padding: 16px;
}
h1, h2, h3, h4, h5, h6 {
  color: #0f172a;
  line-height: 1.25;
}`

const COMPACT_PREVIEW_CSS = `body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.55;
  color: #1e293b;
  margin: 0;
  padding: 16px;
}
p {
  margin: 0 0 10px;
}
p:last-child {
  margin-bottom: 0;
}`

const TABLE_PREVIEW_CSS = `body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.5;
  color: #1e293b;
  margin: 0;
  padding: 16px;
}
table {
  width: 100%;
  max-width: 440px;
  text-align: left;
}
th, td {
  padding: 8px 12px;
}
th {
  text-align: center;
}`

const SVG_LANDSCAPE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180' viewBox='0 0 320 180'%3E%3Cdefs%3E%3ClinearGradient id='sky' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0%25' stop-color='%232563eb'/%3E%3Cstop offset='100%25' stop-color='%2360a5fa'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='320' height='180' rx='10' fill='url(%23sky)'/%3E%3Ccircle cx='252' cy='50' r='22' fill='%23fde047'/%3E%3Cpolygon points='0,180 95,88 185,180' fill='%231e3a8a'/%3E%3Cpolygon points='115,180 215,72 320,180' fill='%231d4ed8'/%3E%3Crect y='146' width='320' height='34' fill='%230f172a' fill-opacity='0.35'/%3E%3Ctext x='160' y='168' font-family='Arial, sans-serif' font-size='13' fill='%23f8fafc' text-anchor='middle'%3EMountain Landscape Preview%3C/text%3E%3C/svg%3E"

const SVG_PORTRAIT =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Crect width='180' height='180' rx='14' fill='%230f766e'/%3E%3Ccircle cx='90' cy='68' r='30' fill='%23ccfbf1'/%3E%3Cpath d='M36 154 C36 118 144 118 144 154 Z' fill='%23ccfbf1'/%3E%3Ctext x='90' y='170' font-family='Arial, sans-serif' font-size='11' fill='%23f0fdfa' text-anchor='middle'%3EMy Photo%3C/text%3E%3C/svg%3E"

const SVG_REMOTE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='140' viewBox='0 0 260 140'%3E%3Crect width='260' height='140' rx='12' fill='%234338ca'/%3E%3Ccircle cx='130' cy='58' r='26' fill='none' stroke='%23e0e7ff' stroke-width='3'/%3E%3Cellipse cx='130' cy='58' rx='12' ry='26' fill='none' stroke='%23e0e7ff' stroke-width='2.5'/%3E%3Cline x1='104' y1='58' x2='156' y2='58' stroke='%23e0e7ff' stroke-width='2.5'/%3E%3Ctext x='130' y='112' font-family='Arial, sans-serif' font-size='14' fill='%23ffffff' text-anchor='middle'%3EOnline Image Placeholder%3C/text%3E%3C/svg%3E"

const SVG_SIZED =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='150' viewBox='0 0 200 150'%3E%3Crect width='200' height='150' rx='10' fill='%232563eb'/%3E%3Crect x='14' y='14' width='172' height='122' rx='6' fill='none' stroke='%23bfdbfe' stroke-width='2' stroke-dasharray='6 4'/%3E%3Ctext x='100' y='72' font-family='Arial, sans-serif' font-size='16' font-weight='bold' fill='%23ffffff' text-anchor='middle'%3E200 × 150%3C/text%3E%3Ctext x='100' y='94' font-family='Arial, sans-serif' font-size='12' fill='%23dbeafe' text-anchor='middle'%3E4:3 Sample Card%3C/text%3E%3C/svg%3E"

export const htmlPart1: HandbookChapter[] = [
  {
    slug: 'intro-to-html',
    order: 1,
    part: 'html',
    title: 'Introduction to HTML',
    pages: 'pp. 2–3',
    summary:
      'Discover how HTML defines webpage structure, learn core terms (element, tag, attribute), and build your very first HTML5 page.',
    relatedDays: [1, 2],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Explain what HTML is and how web browsers turn markup into a visual page.',
      'Distinguish clearly between elements, tags, and attributes.',
      'Identify the role of `<!DOCTYPE html>`, `<html>`, `<head>`, `<title>`, and `<body>`.',
      'Write and preview a valid first HTML5 document.',
    ],
    blocks: [
      { type: 'h3', text: 'What Is HTML?' },
      {
        type: 'p',
        text: 'HTML stands for **HyperText Markup Language**. It is the core language of the web used to describe the meaning and layout structure of a webpage—such as headings, paragraphs, links, images, and forms.',
      },
      {
        type: 'p',
        text: 'When you visit a site, browsers such as Chrome, Firefox, Edge, or Safari download its HTML file, parse the markup, and render the visual interface you read and click on.',
      },
      {
        type: 'note',
        label: 'Markup, Not Logic',
        text: 'HTML organizes content; it does **not** run loops, calculate values, or respond to business rules. Think of the three web layers as a house: **HTML** builds the walls and rooms, **CSS** paints and arranges them, and **JavaScript** wires up the switches and doors.',
      },
      { type: 'h3', text: 'Why Start With HTML?' },
      {
        type: 'list',
        items: [
          'Every webpage you open—from a simple portfolio to a full web app—outputs HTML to the browser.',
          'CSS styling rules and JavaScript interactivity both attach directly to HTML elements.',
          'Learning HTML teaches you how browsers, screen readers, and search engines understand page content behind the scenes.',
        ],
      },
      { type: 'h3', text: 'Three Terms You Will Use Daily' },
      {
        type: 'table',
        columns: ['Term', 'What It Means', 'Example'],
        rows: [
          ['**Tag**', 'A keyword wrapped in angle brackets that opens or closes markup.', '`<p>` and `</p>`, `<h1>` and `</h1>`'],
          ['**Element**', 'The complete building block: opening tag, content, and closing tag (or a void tag alone).', '`<p>Hello!</p>` or `<img src="pic.jpg" alt="Sunset">`'],
          ['**Attribute**', 'Extra configuration written as `name="value"` inside the opening tag.', '`href="https://example.com"` or `src="logo.png"`'],
        ],
      },
      { type: 'h3', text: 'Your First HTML5 Page' },
      {
        type: 'p',
        text: 'Here is a minimal, complete webpage. Press **Run** or edit the text in the live preview to see the browser re-render instantly.',
      },
      {
        type: 'code',
        label: 'index.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>This is my first HTML page.</p>
  </body>
</html>`,
        output: 'Visual preview: A large bold heading "Hello, world!" followed by a normal paragraph "This is my first HTML page." The browser tab title would read "My First Page".',
        explanation:
          '`<!DOCTYPE html>` switches the browser into modern HTML5 mode. `<html>` wraps the whole document, `<head>` holds behind-the-scenes metadata (like the tab `<title>`), and `<body>` holds everything rendered inside the browser window.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html>
  <head>
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>This is my first HTML page.</p>
  </body>
</html>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Core Rules to Remember' },
      {
        type: 'list',
        items: [
          'Most elements use **paired tags**: an opening tag like `<p>` and a matching closing tag like `</p>`, with the visible content placed between them.',
          'A few elements (called **void** or self-closing elements, such as `<br>` and `<img>`) hold no inner content and do not use a closing tag.',
          'Consistent **indentation** (2 spaces per nested level) is ignored by browsers but makes your markup far easier for humans to read and debug.',
          'Attributes always go inside the **opening** tag—never inside the closing tag—and values should be wrapped in double quotes.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<p>Welcome to HTML<p>
<a href="https://example.com">Visit</a href="https://example.com">`,
        right: `<p>Welcome to HTML</p>
<a href="https://example.com">Visit</a>`,
        why: 'The first line forgets the forward slash `/` on the closing `</p>` tag, and the second repeats the `href` attribute inside the closing tag. Closing tags only contain `/` and the tag name.',
      },
      {
        language: 'html',
        wrong: `<h1>Hello, world!
<p>This paragraph is accidentally inside the heading.</p></h1>`,
        right: `<h1>Hello, world!</h1>
<p>This paragraph sits cleanly beside the heading.</p>`,
        why: 'Leaving `<h1>` unclosed wraps following content inside the heading, distorting layout and confusing screen readers.',
      },
    ],
    bestPractices: [
      'Always write HTML tags and attribute names in lowercase (for example, `<p>` and `href`, not `<P>` or `HREF`).',
      'Wrap attribute values in double quotes (`alt="Team logo"`) for consistency and to handle spaces safely.',
      'Indent nested elements by 2 spaces so missing closing tags jump out immediately.',
      'Keep content meaning in HTML, visual appearance in CSS, and interactive behavior in JavaScript.',
    ],
    practice: [
      {
        title: 'Personal Intro Card',
        prompt: 'Write a complete HTML page whose browser tab title is "About Me", displaying your name inside an `<h1>` and a short one-sentence bio inside a `<p>`.',
        hint: 'Start with `<!DOCTYPE html>`, put `<title>` inside `<head>`, and place `<h1>` and `<p>` inside `<body>`.',
        language: 'html',
        solution: `<!DOCTYPE html>
<html>
  <head>
    <title>About Me</title>
  </head>
  <body>
    <h1>Maya Patel</h1>
    <p>I am learning HTML5 to build fast, accessible websites from scratch.</p>
  </body>
</html>`,
      },
    ],
    quiz: [
      {
        question: 'Which statement best describes HTML?',
        options: [
          'A database query language for storing user accounts',
          'A markup language that defines the structure and meaning of webpage content',
          'A styling language dedicated to animations and color palettes',
          'A compiled backend language that runs only on web servers',
        ],
        correct: 1,
        explanation:
          'HTML (HyperText Markup Language) structures webpage content using tags and elements; CSS handles styling and JavaScript adds interactivity.',
      },
      {
        question: 'Where should you place an element like `<h1>Hello</h1>` so visitors can see it on the webpage?',
        options: [
          'Above `<!DOCTYPE html>`',
          'Inside `<title>`',
          'Inside `<head>`',
          'Inside `<body>`',
        ],
        correct: 3,
        explanation:
          'Only content inside `<body>` is rendered in the main browser viewport. `<head>` and `<title>` contain metadata about the page.',
      },
    ],
    revisionNotes: [
      'HTML = HyperText Markup Language; browsers parse it to render webpages.',
      'Tags (`<p>`) define elements (`<p>Text</p>`); attributes (`href="..."`) configure opening tags.',
      '`<head>` stores metadata like `<title>`; `<body>` stores visible content.',
      'Close paired tags cleanly (`</tag>`) and indent nested markup consistently.',
    ],
    sandbox: {
      title: 'Try Your First HTML Page',
      description: 'Change the title, heading, and paragraph, or add a second `<p>` element to watch the live preview update.',
      mode: 'web',
      defaultTab: 'html',
      html: `<!DOCTYPE html>
<html>
  <head>
    <title>My First Page</title>
  </head>
  <body>
    <h1>Hello, world!</h1>
    <p>This is my first HTML page.</p>
    <p>I just edited live HTML inside the preview!</p>
  </body>
</html>`,
      css: BASE_PREVIEW_CSS,
    },
  },
  {
    slug: 'basic-html-structure',
    order: 2,
    part: 'html',
    title: 'Basic HTML Structure',
    pages: 'pp. 4–6',
    summary:
      'Learn the standard HTML5 document skeleton, what goes inside `<head>` versus `<body>`, and how to start every project cleanly.',
    relatedDays: [2],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Write the standard HTML5 boilerplate template from memory.',
      'Explain why `<!DOCTYPE html>` must appear on the very first line.',
      'List what belongs inside `<head>` (title, meta tags, CSS links) versus `<body>`.',
      'Include modern essentials such as `lang`, character encoding, and the viewport tag.',
    ],
    blocks: [
      { type: 'h3', text: 'Why Every Page Shares a Skeleton' },
      {
        type: 'p',
        text: 'Before adding headings, images, or buttons, every HTML document starts with a predictable tree of wrapper tags. That outline tells the browser which version of HTML you are using, where page metadata lives, and where visible content begins.',
      },
      { type: 'h3', text: 'The Minimal HTML5 Template' },
      {
        type: 'code',
        label: 'template.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <title>Page Title</title>
  </head>
  <body>
    <!-- Your content goes here -->
  </body>
</html>`,
        output: 'Visual preview: A blank document body (because HTML comments are hidden). The browser tab would display "Page Title".',
        explanation:
          'This compact template contains the five foundational pieces every webpage needs. You place behind-the-scenes settings in `<head>` and all visible elements inside `<body>`.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html>
  <head>
    <title>Page Title</title>
  </head>
  <body>
    <!-- Your content goes here -->
    <p>Add your visible content inside &lt;body&gt;!</p>
  </body>
</html>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Part-by-Part Breakdown' },
      {
        type: 'table',
        columns: ['Piece', 'Role', 'Visible on Page?'],
        rows: [
          ['`<!DOCTYPE html>`', 'Declares HTML5 so the browser renders in standards mode instead of legacy quirks mode. Must be line 1.', 'No'],
          ['`<html>...</html>`', 'The root container wrapping the entire document (add `lang="en"` for screen readers and search engines).', 'Wrapper'],
          ['`<head>...</head>`', 'Stores page metadata: `<title>`, `<meta>` tags (such as description and keywords), and `<link>` tags for CSS stylesheets.', 'No'],
          ['`<title>...</title>`', 'Sets the name displayed on the browser tab, bookmarks, and search result headlines.', 'Browser tab'],
          ['`<body>...</body>`', 'Contains all visible content: headings, paragraphs, links, images, lists, tables, and forms.', 'Yes'],
        ],
      },
      { type: 'h3', text: 'A Complete Page With Metadata' },
      {
        type: 'p',
        text: 'Below is a simple, complete webpage showing how the skeleton holds visible content inside `<body>`.',
      },
      {
        type: 'code',
        label: 'example.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <title>My First Web Page</title>
  </head>
  <body>
    <h1>Welcome!</h1>
    <p>This is a simple HTML page with basic structure.</p>
  </body>
</html>`,
        output: 'Visual preview: A bold heading "Welcome!" above the paragraph "This is a simple HTML page with basic structure." Tab title: "My First Web Page".',
        explanation:
          'Opening `<html>`, `<head>`, and `<body>` in clean nested order ensures browsers build the exact document tree you expect.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html>
  <head>
    <title>My First Web Page</title>
  </head>
  <body>
    <h1>Welcome!</h1>
    <p>This is a simple HTML page with basic structure.</p>
  </body>
</html>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Modern Starter Upgrade' },
      {
        type: 'p',
        text: 'Once you are comfortable with the minimal skeleton, real-world projects add `lang`, UTF-8 encoding (so emojis and international characters display properly), a mobile viewport tag, a description `<meta>` tag, and optional CSS links inside `<head>`:',
      },
      {
        type: 'code',
        label: 'modern-starter.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="A beginner-friendly starter webpage.">
    <title>Starter Page</title>
  </head>
  <body>
    <h1>Ready to Build!</h1>
    <p>This document is configured for desktop and mobile browsers.</p>
  </body>
</html>`,
        output: 'Visual preview: Heading "Ready to Build!" and paragraph "This document is configured for desktop and mobile browsers." Metadata stays invisible in `<head>`.',
        explanation:
          '`lang="en"` helps assistive technology pick the right pronunciation, `charset="UTF-8"` supports virtually every symbol and language, `viewport` prevents mobile phones from shrinking desktop layouts, and `description` helps summarize the page for search engines.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="A beginner-friendly starter webpage.">
    <title>Starter Page</title>
  </head>
  <body>
    <h1>Ready to Build!</h1>
    <p>This document is configured for desktop and mobile browsers.</p>
  </body>
</html>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      {
        type: 'tip',
        label: 'Quick Checklist',
        items: [
          'Always put `<!DOCTYPE html>` on line 1 with no blank lines or text before it.',
          'Double-check that `<html>`, `<head>`, and `<body>` are each opened once and properly closed.',
          'Place `<meta>` tags (description, keywords, charset, viewport) and stylesheet `<link>` tags inside `<head>`, never inside `<body>`.',
          'Keep indentation consistent so parent-child nesting stays obvious.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<head>
  <title>Shop Home</title>
  <h1>Welcome to the Shop</h1>
</head>
<body>
  <p>Browse our products.</p>
</body>`,
        right: `<head>
  <title>Shop Home</title>
</head>
<body>
  <h1>Welcome to the Shop</h1>
  <p>Browse our products.</p>
</body>`,
        why: 'Visible elements like `<h1>` belong in `<body>`. Putting visible markup in `<head>` breaks document structure and forces the browser to implicitly close `<head>` early.',
      },
      {
        language: 'html',
        wrong: `<!-- Page header -->
<!DOCTYPE html>
<html lang="en">
  <head><title>Demo</title></head>
  <body><p>Hello</p></body>
</html>`,
        right: `<!DOCTYPE html>
<!-- Page header -->
<html lang="en">
  <head><title>Demo</title></head>
  <body><p>Hello</p></body>
</html>`,
        why: 'Placing anything before `<!DOCTYPE html>` (even a comment in older parsers) can trigger quirks mode, altering how browsers measure layouts.',
      },
    ],
    bestPractices: [
      'Start every HTML file with `<!DOCTYPE html>` on line 1.',
      'Add `lang="en"` (or your page’s primary language code) to the `<html>` element.',
      'Include `<meta charset="UTF-8">` and the responsive `viewport` meta tag in `<head>`.',
      'Give every page a concise, unique `<title>` describing that specific page.',
    ],
    practice: [
      {
        title: 'Build a Valid Project Homepage Skeleton',
        prompt: 'Create a complete HTML5 starter page for a recipe site called "QuickBites" with `lang="en"`, UTF-8 encoding, a description meta tag, a tab title, an `<h1>` welcome heading, and a short intro paragraph.',
        hint: 'Copy the modern starter layout and customize `<meta name="description">`, `<title>`, `<h1>`, and `<p>`.',
        language: 'html',
        solution: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="description" content="Fast, everyday recipes you can cook in 20 minutes.">
    <title>QuickBites — Home</title>
  </head>
  <body>
    <h1>Welcome to QuickBites</h1>
    <p>Simple meals crafted for busy weeknights.</p>
  </body>
</html>`,
      },
    ],
    quiz: [
      {
        question: 'Why must `<!DOCTYPE html>` be the very first line of an HTML document?',
        options: [
          'It imports default fonts from the browser vendor',
          'It tells the browser to render using HTML5 standards mode instead of quirks mode',
          'It sets the background color of `<body>` to white',
          'It enables JavaScript files to run automatically',
        ],
        correct: 1,
        explanation:
          'Without `<!DOCTYPE html>` at the top of the file, browsers may fall back to legacy quirks mode with inconsistent layout calculations.',
      },
      {
        question: 'Which of the following elements belongs inside `<head>` rather than `<body>`?',
        options: [
          '`<h1>` page heading',
          '`<p>` intro paragraph',
          '`<meta name="description">` and `<link>` to CSS',
          '`<img>` hero banner',
        ],
        correct: 2,
        explanation:
          'Metadata (`<meta>`, `<title>`) and external stylesheet links (`<link rel="stylesheet">`) belong inside `<head>`, while visible content goes inside `<body>`.',
      },
    ],
    revisionNotes: [
      '`<!DOCTYPE html>` declares HTML5 and belongs on line 1.',
      '`<html lang="en">` is the root element wrapping both `<head>` and `<body>`.',
      '`<head>` stores invisible info: `<title>`, `<meta>` tags, and CSS `<link>` tags.',
      '`<body>` holds everything rendered inside the browser window.',
    ],
    sandbox: {
      title: 'Basic HTML Structure Sandbox',
      description: 'Add a `<meta name="description">` inside `<head>` and extra elements inside `<body>` while keeping the root hierarchy intact.',
      mode: 'web',
      defaultTab: 'html',
      html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My First Web Page</title>
  </head>
  <body>
    <h1>Welcome!</h1>
    <p>This is a simple HTML page with basic structure.</p>
  </body>
</html>`,
      css: BASE_PREVIEW_CSS,
    },
  },
  {
    slug: 'headings-and-paragraphs',
    order: 3,
    part: 'html',
    title: 'Headings and Paragraphs',
    pages: 'pp. 7–9',
    summary:
      'Structure readable pages using all six heading levels (`h1`–`h6`), paragraph blocks (`<p>`), and single-line breaks (`<br>`).',
    relatedDays: [2, 3],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Choose the right heading level from `<h1>` through `<h6>` to express content hierarchy.',
      'Explain why pages should generally use one `<h1>` and avoid skipping heading levels.',
      'Group sentences properly using `<p>` instead of pressing Enter or stacking `<br>` tags.',
      'Insert single line breaks cleanly with the void `<br>` element.',
    ],
    blocks: [
      { type: 'h3', text: 'Six Levels of HTML Headings' },
      {
        type: 'p',
        text: 'Headings divide a page into an outline of topics and subtopics, just like chapters and sections in a book. HTML offers six levels, from **`<h1>`** (highest importance) down to **`<h6>`** (deepest subheading):',
      },
      {
        type: 'list',
        items: [
          '`<h1>` — Main page title (largest default size)',
          '`<h2>` — Major section heading',
          '`<h3>` — Subsection inside an `<h2>`',
          '`<h4>`, `<h5>`, `<h6>` — Deeper nested subheadings (progressively smaller by default)',
        ],
      },
      {
        type: 'code',
        label: 'headings.html',
        language: 'html',
        source: `<h1>This is a Heading 1</h1>
<h2>This is a Heading 2</h2>
<h3>This is a Heading 3</h3>
<h4>This is a Heading 4</h4>
<h5>This is a Heading 5</h5>
<h6>This is a Heading 6</h6>`,
        output: 'Visual preview: Six stacked bold headings shrinking steadily from the large Heading 1 down to the tiny Heading 6.',
        explanation:
          'Browsers apply default font sizes to each heading level so the visual outline is clear even before you add CSS. However, choose headings based on **meaning**, not font size.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<h1>This is a Heading 1</h1>
<h2>This is a Heading 2</h2>
<h3>This is a Heading 3</h3>
<h4>This is a Heading 4</h4>
<h5>This is a Heading 5</h5>
<h6>This is a Heading 6</h6>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      {
        type: 'tip',
        label: 'Heading Hierarchy Rules',
        items: [
          'Use **only one `<h1>`** per page for the primary title so users and search engines immediately recognize the topic.',
          'Never pick `<h3>` or `<h4>` just to make text smaller—always control size with CSS `font-size`.',
          'Step down one level at a time (`<h1>` → `<h2>` → `<h3>`) rather than jumping from `<h1>` straight to `<h4>`.',
        ],
      },
      { type: 'h3', text: 'Paragraphs With `<p>`' },
      {
        type: 'p',
        text: 'Wrap blocks of prose inside `<p>...</p>`. Browsers automatically insert vertical spacing above and below each paragraph to keep text comfortable to scan.',
      },
      {
        type: 'code',
        label: 'paragraph.html',
        language: 'html',
        source: `<p>This is a paragraph. It can contain multiple sentences of text.</p>
<p>Pressing Enter inside your code editor does not create a new paragraph—adding a second &lt;p&gt; tag does.</p>`,
        output: 'Visual preview: Two separate blocks of body text with a clean vertical gap between them.',
        explanation:
          'HTML ignores bare line breaks inside source text. Creating separate `<p>` elements guarantees browsers and screen readers treat each block as a distinct paragraph.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is a paragraph. It can contain multiple sentences of text.</p>
<p>Pressing Enter inside your code editor does not create a new paragraph—adding a second &lt;p&gt; tag does.</p>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Single Line Breaks With `<br>`' },
      {
        type: 'p',
        text: 'When you truly need a new line **inside the same paragraph**—such as a postal address, a poem stanza, or a short sign-off—insert the `<br>` tag.',
      },
      {
        type: 'code',
        label: 'linebreak.html',
        language: 'html',
        source: `<p>This is line one.<br>This is line two.</p>`,
        output: 'Visual preview: "This is line one." directly above "This is line two." with tight single-line spacing inside one paragraph.',
        explanation:
          '`<br>` starts the following text on the next line without creating the larger gap between two separate `<p>` elements.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is line one.<br>This is line two.</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      {
        type: 'note',
        label: 'Void Element',
        text: '`<br>` is a **void (self-closing) tag** in HTML5—it wraps no content and never takes a closing `</br>` tag.',
      },
      { type: 'h3', text: 'Putting Headings and Paragraphs Together' },
      {
        type: 'code',
        label: 'blog.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <title>Headings and Paragraphs</title>
  </head>
  <body>
    <h1>My Blog</h1>
    <h2>Introduction</h2>
    <p>Welcome to my first HTML blog post!</p>

    <h2>Why I Love Coding</h2>
    <p>Coding lets you build websites, apps, and games.<br>It's fun and creative!</p>
  </body>
</html>`,
        output: 'Visual preview: A main "My Blog" title, an "Introduction" section with one paragraph, and a "Why I Love Coding" section whose paragraph wraps to a second line at `<br>`.',
        explanation:
          'Notice how the heading hierarchy flows smoothly from one `<h1>` down to two matching `<h2>` sections, each paired with concise `<p>` copy.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!DOCTYPE html>
<html>
  <head>
    <title>Headings and Paragraphs</title>
  </head>
  <body>
    <h1>My Blog</h1>
    <h2>Introduction</h2>
    <p>Welcome to my first HTML blog post!</p>

    <h2>Why I Love Coding</h2>
    <p>Coding lets you build websites, apps, and games.<br>It's fun and creative!</p>
  </body>
</html>`,
          css: BASE_PREVIEW_CSS,
        },
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<p>First paragraph.</p>
<br><br><br>
<p>Second paragraph pushed down with breaks.</p>`,
        right: `<p>First paragraph.</p>
<p>Second paragraph with proper spacing handled by CSS.</p>`,
        why: 'Stacking multiple `<br>` tags to create vertical whitespace pollutes your HTML and confuses screen readers. Use CSS `margin` for visual spacing and reserve `<br>` for actual line breaks like addresses or poetry.',
      },
      {
        language: 'html',
        wrong: `<h1>Main Article</h1>
<h4>First Section</h4>`,
        right: `<h1>Main Article</h1>
<h2>First Section</h2>`,
        why: 'Skipping from `<h1>` to `<h4>` purely for a smaller look breaks document outline navigation for assistive technology users.',
      },
    ],
    bestPractices: [
      'Keep one descriptive `<h1>` per page to anchor the topic clearly.',
      'Nest heading levels sequentially (`h1` → `h2` → `h3`) without skipping levels.',
      'Use separate `<p>` tags for separate ideas instead of pressing Enter in the editor.',
      'Reserve `<br>` for meaningful intra-paragraph breaks such as addresses, lyrics, or poems.',
    ],
    practice: [
      {
        title: 'Write a Structured Short Article',
        prompt: 'Build an HTML snippet for a mini travel guide featuring one `<h1>` destination title, two `<h2>` sections ("Highlights" and "Address"), a paragraph under each, and a 3-line address using `<br>`.',
        hint: 'Place `<br>` at the end of the first two address lines inside a single `<p>`.',
        language: 'html',
        solution: `<h1>Kyoto Weekend Guide</h1>

<h2>Highlights</h2>
<p>Walk through quiet bamboo groves early in the morning and explore neighborhood tea houses in the afternoon.</p>

<h2>Address</h2>
<p>Visitor Information Center<br>Kyoto Station Building, 2nd Floor<br>Shimogyo Ward, Kyoto</p>`,
      },
    ],
    quiz: [
      {
        question: 'How should you decide which heading tag (`h1`–`h6`) to use for a section title?',
        options: [
          'Pick the tag whose default font size matches your design mockup',
          'Follow the logical outline level of the document, then style size with CSS',
          'Always use `<h1>` for every bold line on the page',
          'Alternate `<h2>` and `<h4>` on every section for variety',
        ],
        correct: 1,
        explanation:
          'Headings express document structure for browsers, search engines, and screen readers; visual font sizes should always come from CSS.',
      },
      {
        question: 'Which statement about `<br>` is correct in HTML5?',
        options: [
          'It must be closed with `</br>`',
          'It starts a brand-new paragraph with extra bottom margin',
          'It is a void element that inserts a single line break inside existing text',
          'It should be repeated three times to separate page sections',
        ],
        correct: 2,
        explanation:
          '`<br>` is a void (self-closing) tag with no closing `</br>`. It moves content to the next line without creating a new paragraph.',
      },
    ],
    revisionNotes: [
      'HTML provides 6 heading levels (`<h1>` largest/top-level to `<h6>` deepest).',
      'Use one `<h1>` per page and keep heading order logical—style sizes with CSS.',
      'Wrap prose blocks in `<p>`; browsers collapse bare Enter newlines in source code.',
      'Use void `<br>` only for single line breaks inside a paragraph (never for layout spacing).',
    ],
    sandbox: {
      title: 'Blog Headings & Paragraphs',
      description: 'Add an `<h3>` subheading beneath "Why I Love Coding" and write an extra paragraph containing a `<br>` break.',
      mode: 'web',
      defaultTab: 'html',
      html: `<h1>My Blog</h1>
<h2>Introduction</h2>
<p>Welcome to my first HTML blog post!</p>

<h2>Why I Love Coding</h2>
<p>Coding lets you build websites, apps, and games.<br>It's fun and creative!</p>`,
      css: BASE_PREVIEW_CSS,
    },
  },
  {
    slug: 'formatting-text-in-html',
    order: 4,
    part: 'html',
    title: 'Formatting Text in HTML',
    pages: 'pp. 10–12',
    summary:
      'Add visual emphasis and semantic meaning to words with `b`, `strong`, `i`, `em`, `u`, `s`, `del`, `sub`, and `sup`.',
    relatedDays: [2, 3],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Apply inline text-formatting tags to highlight key terms, edits, formulas, and footnotes.',
      'Explain the semantic difference between `<strong>` vs `<b>` and `<em>` vs `<i>`.',
      'Use `<sub>` and `<sup>` cleanly for scientific formulas and exponents.',
      'Combine formatting tags in the proper nested order.',
    ],
    blocks: [
      {
        type: 'p',
        text: 'Inline formatting tags style specific words **inside** a sentence without breaking onto a new line. Several pairs look identical visually, yet carry different meaning for screen readers and search engines.',
      },
      { type: 'h3', text: 'Bold vs. Strong Importance' },
      {
        type: 'p',
        text: 'Both `<b>` and `<strong>` display bold text, while **`<strong>`** tells browsers, search engines, and screen readers that the words carry genuine importance or urgency.',
      },
      {
        type: 'code',
        label: 'bold.html',
        language: 'html',
        source: `<p>This is <b>bold</b> text.</p>
<p>This is <strong>important</strong> text.</p>`,
        output: 'Visual preview: Two lines where the word "bold" and the word "important" both render in bold weight.',
        explanation:
          'Use `<strong>` for warnings or critical facts (for example, "Deadline: Friday"). Use `<b>` only to draw attention visually without extra urgency, such as product names in a review.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is <b>bold</b> text.</p>
<p>This is <strong>important</strong> text.</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Italic vs. Stress Emphasis' },
      {
        type: 'p',
        text: 'Both `<i>` and `<em>` italicize text, while **`<em>`** adds spoken stress emphasis—changing how assistive technology reads the sentence aloud.',
      },
      {
        type: 'code',
        label: 'italic.html',
        language: 'html',
        source: `<p>This is <i>italic</i> text.</p>
<p>This is <em>emphasized</em> text.</p>`,
        output: 'Visual preview: Two lines where "italic" and "emphasized" appear slanted in italic style.',
        explanation:
          'Use `<em>` when emphasizing a word changes tone ("I *really* meant that"). Use `<i>` for technical terms, foreign phrases, or book/movie titles where no verbal stress is intended.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is <i>italic</i> text.</p>
<p>This is <em>emphasized</em> text.</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Underlined Text' },
      {
        type: 'p',
        text: 'The `<u>` tag draws a line underneath text. Because readers instinctively assume underlined words are clickable links, avoid using `<u>` for general emphasis.',
      },
      {
        type: 'code',
        label: 'underline.html',
        language: 'html',
        source: `<p>This is <u>underlined</u> text.</p>`,
        output: 'Visual preview: A sentence where the word "underlined" has a horizontal line beneath it.',
        explanation:
          'In modern HTML5, `<u>` is reserved for unarticulated non-textual annotations (such as flagging a misspelled word in an editor) rather than decorating ordinary headings or sentences.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is <u>underlined</u> text.</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Strikethrough and Deleted Text' },
      {
        type: 'p',
        text: 'Use `<s>` when information is no longer accurate or relevant (like an old price), and `<del>` when explicitly marking content removed during a document edit.',
      },
      {
        type: 'code',
        label: 'strike.html',
        language: 'html',
        source: `<p>This is <s>wrong</s> text.</p>
<p>Old price: <del>$100</del> New price: $80</p>`,
        output: 'Visual preview: The word "wrong" and "$100" appear with a line drawn horizontally through them; "$80" renders normally.',
        explanation:
          'Both tags render a strikethrough line by default. `<del>` specifically communicates a revision/deletion in the document history (often paired with `<ins>` for newly inserted text).',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is <s>wrong</s> text.</p>
<p>Old price: <del>$100</del> New price: $80</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Subscript and Superscript' },
      {
        type: 'p',
        text: 'Use `<sub>` to drop text below the baseline (great for chemical formulas) and `<sup>` to raise text above the baseline (great for exponents, ordinals, and footnotes).',
      },
      {
        type: 'code',
        label: 'sup-sub.html',
        language: 'html',
        source: `<p>Water is H<sub>2</sub>O.</p>
<p>E = mc<sup>2</sup></p>`,
        output: 'Visual preview: "H2O" with the "2" lowered and shrunk; "E = mc2" with the "2" raised and shrunk.',
        explanation:
          '`<sub>` and `<sup>` handle typographical shifts automatically without manual CSS positioning hacks.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>Water is H<sub>2</sub>O.</p>
<p>E = mc<sup>2</sup></p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Combining Formatting Tags' },
      {
        type: 'p',
        text: 'You can nest inline formatting tags to layer effects. Always close the **innermost** tag before closing the outer tag.',
      },
      {
        type: 'code',
        label: 'combined.html',
        language: 'html',
        source: `<p>This is <b><i>bold and italic</i></b> text.</p>`,
        output: 'Visual preview: The phrase "bold and italic" renders in both bold weight and italic slant.',
        explanation:
          'Because `<i>` opened inside `<b>`, `</i>` closes first, followed by `</b>`. Clean last-in, first-out nesting keeps every browser’s DOM tree valid.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This is <b><i>bold and italic</i></b> text.</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Quick Reference Table' },
      {
        type: 'table',
        columns: ['Tag', 'Visual Look', 'Meaning / Best Use'],
        rows: [
          ['`<b>`', 'Bold', 'Stylistic attention only (no extra importance)'],
          ['`<strong>`', 'Bold', 'Strong importance or urgency (semantic)'],
          ['`<i>`', 'Italic', 'Alternative voice, technical term, or title'],
          ['`<em>`', 'Italic', 'Spoken stress emphasis (semantic)'],
          ['`<u>`', 'Underlined', 'Non-textual annotation (avoid mimicking links)'],
          ['`<s>`', 'Line-through', 'Content that is no longer accurate or current'],
          ['`<del>`', 'Line-through', 'Text explicitly deleted in an edit'],
          ['`<sub>`', 'Lowered & smaller', 'Subscript (chemical formulas like `H2O`)'],
          ['`<sup>`', 'Raised & smaller', 'Superscript (exponents like `x2`, `1st`)'],
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<p><strong><em>Critical alert</strong></em></p>`,
        right: `<p><strong><em>Critical alert</em></strong></p>`,
        why: 'Tags must close in reverse order of opening (last opened, first closed). Crossing closing tags creates invalid overlapping nesting.',
      },
      {
        language: 'html',
        wrong: `<p><u>Please read carefully</u> before clicking submit.</p>`,
        right: `<p><strong>Please read carefully</strong> before clicking submit.</p>`,
        why: 'Underlined text looks like a hyperlink on the web and frustrates users who try to click it. Use `<strong>` or `<em>` for emphasis instead.',
      },
    ],
    bestPractices: [
      'Prefer `<strong>` and `<em>` whenever emphasis carries meaning so screen readers convey it accurately.',
      'Close nested inline tags in strict last-in, first-out order (`<b><i>...</i></b>`).',
      'Avoid `<u>` for general emphasis so users do not mistake plain text for links.',
      'Use `<sub>` and `<sup>` semantically for formulas and exponents rather than shrinking text with CSS.',
    ],
    practice: [
      {
        title: 'Write a Mini Product Promo Note',
        prompt: 'Create a short HTML promo snippet showing a product name in bold, a discounted price (`<del>` old price + `<strong>` new price), an emphasized reminder (`<em>`), and a scientific formula (`CO2`) using `<sub>`.',
        hint: 'Use two `<p>` tags so the price update and science note stay easy to read.',
        language: 'html',
        solution: `<p><b>EcoBottle Pro</b> — Was <del>$40</del>, now <strong>$29</strong>! <em>Limited stock remaining.</em></p>
<p>Helps cut single-use plastic and CO<sub>2</sub> emissions every day.</p>`,
      },
    ],
    quiz: [
      {
        question: 'What is the main advantage of `<strong>` over `<b>`?',
        options: [
          '`<strong>` makes text twice as large as `<b>`',
          '`<strong>` works only inside headings',
          '`<strong>` conveys semantic importance to screen readers and search engines',
          '`<b>` is not supported in HTML5 browsers',
        ],
        correct: 2,
        explanation:
          'Visually both render bold by default, but `<strong>` adds semantic importance that assistive technologies and search engines recognize.',
      },
      {
        question: 'Which tag correctly lowers the `2` in the chemical formula H₂O?',
        options: [
          '`<sup>2</sup>`',
          '`<sub>2</sub>`',
          '`<small>2</small>`',
          '`<del>2</del>`',
        ],
        correct: 1,
        explanation:
          '`<sub>` stands for subscript and drops characters slightly below the text baseline; `<sup>` raises characters above it.',
      },
    ],
    revisionNotes: [
      'Use `<strong>` / `<em>` for meaningful importance/stress; `<b>` / `<i>` for visual distinction alone.',
      'Avoid `<u>` for everyday emphasis because underlines signal hyperlinks.',
      '`<s>` marks outdated text; `<del>` marks edited deletions.',
      '`<sub>` sits below the baseline (`H₂O`); `<sup>` sits above (`mc²`).',
      'Always close nested tags inside-out (`<b><i>...</i></b>`).',
    ],
    sandbox: {
      title: 'All HTML Text Formatting Tags',
      description: 'Experiment with semantic and visual formatting tags side by side, or try nesting `<strong>`, `<em>`, and `<sup>`.',
      mode: 'web',
      defaultTab: 'html',
      html: `<p>This is <b>bold</b> and <strong>important</strong> text.</p>
<p>This is <i>italic</i> and <em>emphasized</em> text.</p>
<p>This is <u>underlined</u> and <s>outdated</s> text.</p>
<p>Old price: <del>$100</del> New price: <strong>$80</strong></p>
<p>Water is H<sub>2</sub>O. Energy: E = mc<sup>2</sup></p>
<p>Combined: <b><i>bold and italic</i></b></p>`,
      css: COMPACT_PREVIEW_CSS,
    },
  },
  {
    slug: 'comments-and-whitespace',
    order: 5,
    part: 'html',
    title: 'Comments and Whitespace in HTML',
    pages: 'pp. 13–14',
    summary:
      'Leave hidden developer notes with HTML comments, understand how browsers collapse extra spaces and newlines, and preserve exact formatting with `<pre>`.',
    relatedDays: [2],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Write valid HTML comments to document sections or temporarily disable markup.',
      'Explain why secrets and sensitive data must never be stored in HTML comments.',
      'Predict how browsers collapse consecutive spaces, tabs, and line breaks.',
      'Preserve intentional spacing and alignment using `<pre>`.',
    ],
    blocks: [
      { type: 'h3', text: 'HTML Comments' },
      {
        type: 'p',
        text: 'Comments are notes inside your HTML file that browsers skip when rendering the page. Developers use them to label major sections, explain tricky decisions, or temporarily hide a snippet while debugging.',
      },
      {
        type: 'code',
        label: 'comments.html',
        language: 'html',
        source: `<!-- This is a comment -->
<p>This is visible content.</p>
<!-- <p>This line will not show on the webpage.</p> -->`,
        output: 'Visual preview: Only "This is visible content." appears. Both comment lines are completely omitted from the rendered page.',
        explanation:
          'Everything between `<!--` and `-->` is ignored visually—including any HTML elements you comment out—even across multiple lines.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!-- This is a comment -->
<p>This is visible content.</p>
<!-- <p>This line will not show on the webpage.</p> -->`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      {
        type: 'warning',
        label: 'Comments Are Public in Source Code',
        text: 'Comments do not render on screen, **but anyone can read them** using Right-Click → View Page Source or browser DevTools. Never write passwords, API keys, staging URLs, or private notes inside HTML comments.',
      },
      { type: 'h3', text: 'How Browsers Handle Whitespace' },
      {
        type: 'p',
        text: 'Spaces, tabs, and Enter newlines are all called **whitespace**. Inside normal HTML elements like `<p>`, browsers collapse any run of consecutive whitespace characters into a **single space**.',
      },
      {
        type: 'code',
        label: 'whitespace.html',
        language: 'html',
        source: `<p>This      is      spaced.</p>`,
        output: 'Visual preview: "This is spaced." — all six spaces between each word collapse down to one single space.',
        explanation:
          'Whitespace collapsing is actually helpful: it lets you freely indent your HTML files for readability without breaking how sentences display on screen.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<p>This      is      spaced.</p>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Preserving Spaces With `<pre>`' },
      {
        type: 'p',
        text: 'Whenever exact spaces, indentation, and line breaks **matter**—such as code listings, terminal output, or ASCII art—wrap the text inside the `<pre>` (preformatted text) element.',
      },
      {
        type: 'code',
        label: 'pre.html',
        language: 'html',
        source: `<pre>
This   is   preformatted
    text.
</pre>`,
        output: 'Visual preview: Monospace text preserving every extra space, the newline after "preformatted", and the 4-space indent before "text.".',
        explanation:
          'By default, `<pre>` switches to a fixed-width (monospace) font and renders spaces and line breaks literally as typed inside the source file.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<pre>
This   is   preformatted
    text.
</pre>`,
          css: `body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  margin: 0;
  padding: 16px;
  color: #1e293b;
}
pre {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 12px;
  margin: 0;
}`,
        },
      },
      {
        type: 'tip',
        label: 'Clean Source Habits',
        items: [
          'Write brief, helpful comments explaining *why* a section exists, not obvious facts like `<!-- paragraph -->`.',
          'Never place `--` inside comment text or nest one HTML comment inside another—the inner `-->` ends the comment early.',
          'Use clean indentation for readability knowing HTML collapses source whitespace safely.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<!--
  Header section
  <!-- Temporary banner -->
-->
<p>Welcome!</p>`,
        right: `<!-- Header section (temporary banner disabled) -->
<p>Welcome!</p>`,
        why: 'HTML comments cannot be nested. The first `-->` closes the entire comment, leaving the second `-->` dangling as visible text on the page!',
      },
      {
        language: 'html',
        wrong: `<p>Item A     $10
Item B     $20</p>`,
        right: `<pre>Item A     $10
Item B     $20</pre>`,
        why: 'Inside `<p>`, browsers collapse both extra spaces and the newline into one flat line ("Item A $10 Item B $20"). Use `<pre>` for literal whitespace or a `<table>` for structured columns.',
      },
    ],
    bestPractices: [
      'Use HTML comments to mark major sections or temporarily test changes.',
      'Strip debugging comments and never store passwords or API tokens in markup.',
      'Never nest `<!-- ... -->` comments inside one another.',
      'Use `<pre>` only when literal spacing matters (code, logs, ASCII art); use CSS spacing for visual layouts.',
    ],
    practice: [
      {
        title: 'Comment Out a Draft & Show Aligned Text',
        prompt: 'Write a snippet with a comment labeling the section, one hidden draft `<p>` commented out, a normal `<p>` demonstrating collapsed spaces, and a `<pre>` block displaying a 2-line ASCII box or mini poem with preserved indentation.',
        hint: 'Wrap the hidden draft paragraph inside `<!--` and `-->`. Keep the `<pre>` block strictly un-commented.',
        language: 'html',
        solution: `<!-- Draft announcement section -->
<!-- <p>Old draft: Launching next month.</p> -->
<p>Spaces    here    collapse    into    one.</p>

<pre>
+----------------+
|  Hello, HTML!  |
+----------------+
</pre>`,
      },
    ],
    quiz: [
      {
        question: 'How does a browser display `<p>Learn     HTML\n   today</p>`?',
        options: [
          'With five spaces and a line break exactly as typed',
          'As "Learn HTML today" with single spaces',
          'It throws a syntax error because of the extra spaces',
          'It hides the text as a comment',
        ],
        correct: 1,
        explanation:
          'Inside normal elements like `<p>`, consecutive spaces, tabs, and newlines collapse into one single space.',
      },
      {
        question: 'Which of the following is true about HTML comments (`<!-- ... -->`)?',
        options: [
          'They are stripped out by the browser so no user can ever read them',
          'They can be safely nested as many levels deep as you like',
          'They are hidden on the rendered page, yet remain readable in View Source',
          'They automatically style text in monospace font',
        ],
        correct: 2,
        explanation:
          'HTML comments stay inside the delivered HTML file and can be viewed by anyone via View Source or DevTools—never put secrets in them.',
      },
    ],
    revisionNotes: [
      'Syntax for hidden notes: `<!-- comment text -->`.',
      'Comments are invisible on screen but public in page source—never store secrets there.',
      'Do not nest comments (`-->` closes the comment immediately).',
      'Browsers collapse multiple spaces, tabs, and newlines inside normal elements into one space.',
      'Use `<pre>` to preserve exact spaces, indentation, and line breaks in monospace font.',
    ],
    sandbox: {
      title: 'Comments, Whitespace & `<pre>`',
      description: 'Uncomment the hidden line, add extra spaces inside `<p>`, and watch `<pre>` keep every space intact.',
      mode: 'web',
      defaultTab: 'html',
      html: `<!-- This comment is hidden from view -->
<p>This is visible content.</p>
<!-- <p>Uncomment me to make me appear on the page!</p> -->

<p>This      is      spaced.</p>

<pre>
This   is   preformatted
    text.
</pre>`,
      css: `body {
  font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  line-height: 1.5;
  color: #1e293b;
  margin: 0;
  padding: 16px;
}
pre {
  background: #f1f5f9;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 10px 12px;
}`,
    },
  },
  {
    slug: 'links-and-anchor-tags',
    order: 6,
    part: 'html',
    title: 'Links and Anchor Tags',
    pages: 'pp. 15–16',
    summary:
      'Connect pages across the web with `<a>` and `href`, open tabs safely, jump to sections via `#id`, and wire up email and phone links.',
    relatedDays: [3],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Build external and internal hyperlinks using `<a>` and `href`.',
      'Open external URLs safely in a new tab with `target="_blank" rel="noopener noreferrer"`.',
      'Create same-page jump links using `id` and `#` fragments.',
      'Configure clickable `mailto:` email and `tel:` phone links.',
    ],
    blocks: [
      { type: 'h3', text: 'Creating a Basic Link' },
      {
        type: 'p',
        text: 'The anchor tag **`<a>`** turns text (or even images) into clickable links. The **`href`** (Hypertext Reference) attribute specifies the destination address.',
      },
      {
        type: 'code',
        label: 'link.html',
        language: 'html',
        source: `<a href="https://www.example.com">Visit Example</a>`,
        output: 'Visual preview: Blue underlined clickable text "Visit Example". Clicking navigates to https://www.example.com.',
        explanation:
          'Text placed between `<a>` and `</a>` becomes the visible link label. Use clear, descriptive wording (not "click here") so readers and screen readers know where the link leads.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<a href="https://www.example.com">Visit Example</a>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Opening Links in a New Tab' },
      {
        type: 'p',
        text: 'Add `target="_blank"` when you want an external destination to open in a fresh browser tab instead of replacing the current page.',
      },
      {
        type: 'code',
        label: 'new-tab.html',
        language: 'html',
        source: `<a href="https://www.google.com" target="_blank" rel="noopener noreferrer">Open Google</a>`,
        output: 'Visual preview: Blue underlined link "Open Google". In a normal browser, clicking opens Google in a new tab safely.',
        explanation:
          'Pairing `target="_blank"` with `rel="noopener noreferrer"` prevents the newly opened page from accessing or hijacking the original tab’s `window.opener` reference and protects referrer privacy.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<a href="https://www.google.com" target="_blank" rel="noopener noreferrer">Open Google</a>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Internal Links (Relative Paths)' },
      {
        type: 'p',
        text: 'When linking to another HTML file inside your own website, use a **relative path** instead of typing the full `https://` domain. Relative links work both locally on your laptop and after deploying online.',
      },
      {
        type: 'code',
        label: 'internal.html',
        language: 'html',
        source: `<a href="about.html">About Us</a>`,
        output: 'Visual preview: Blue underlined link "About Us" pointing to a sibling file named about.html in the same folder.',
        explanation:
          'Use `about.html` for a file in the same folder, `pages/about.html` for a subfolder, or `../index.html` to go up one folder.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<a href="about.html">About Us</a>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Jumping to a Section on the Same Page' },
      {
        type: 'p',
        text: 'Give any target element a unique **`id`** attribute, then point an anchor link to `#` followed by that exact `id`.',
      },
      {
        type: 'code',
        label: 'jump-link.html',
        language: 'html',
        source: `<a href="#contact">Go to Contact</a>
...
<h2 id="contact">Contact Section</h2>`,
        output: 'Visual preview: Clicking "Go to Contact" scrolls smoothly down inside the preview directly to the "Contact Section" heading.',
        explanation:
          'The `#contact` fragment matches `id="contact"` (case-sensitive). This powers table-of-contents navigation and "Back to top" buttons.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<a href="#contact">Go to Contact</a>
<div style="height: 220px; padding-top: 24px; color: #64748b;">Keep scrolling—or click the jump link above…</div>
<h2 id="contact">Contact Section</h2>
<p>You jumped right here using #contact!</p>`,
          css: BASE_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Email and Phone Links' },
      {
        type: 'p',
        text: 'Special URL schemes let visitors open their email client or dial a number with one tap on mobile devices:',
      },
      {
        type: 'code',
        label: 'mailto.html',
        language: 'html',
        source: `<a href="mailto:hello@example.com">Send Email</a>`,
        output: 'Visual preview: Blue underlined link "Send Email". Clicking asks the operating system to open a new email addressed to hello@example.com.',
        explanation:
          'The `mailto:` prefix tells browsers to launch the user’s default mail app rather than loading a webpage.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<a href="mailto:hello@example.com">Send Email</a>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      {
        type: 'code',
        label: 'tel.html',
        language: 'html',
        source: `<a href="tel:+1234567890">Call Us</a>`,
        output: 'Visual preview: Blue underlined link "Call Us". On smartphones, tapping opens the phone dialer with +1234567890 prefilled.',
        explanation:
          'Always include the country code (`+1`, `+91`, etc.) without spaces or brackets in the `href` for reliable dialing worldwide.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<a href="tel:+1234567890">Call Us</a>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Default Browser Link States' },
      {
        type: 'p',
        text: 'Before you apply any CSS, every browser styles links across four states automatically:',
      },
      {
        type: 'list',
        items: [
          '**Normal (unvisited)**: Blue and underlined',
          '**Visited**: Purple and underlined (once you have opened that destination)',
          '**Hover**: Pointer cursor appears when hovering (visual color changes can be styled with CSS `:hover`)',
          '**Active**: Red at the exact moment you press down on the link',
        ],
      },
      {
        type: 'p',
        text: 'Later in the CSS module, you will customize all four states (`:link`, `:visited`, `:hover`, `:active`) to match your design system.',
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<a href="example.com">Visit Example</a>
<a href="https://example.com" target="_blank">External Site</a>`,
        right: `<a href="https://example.com">Visit Example</a>
<a href="https://example.com" target="_blank" rel="noopener noreferrer">External Site</a>`,
        why: 'Omitting `https://` makes the browser look for a local file called `example.com` instead of a website! Also add `rel="noopener noreferrer"` whenever using `target="_blank"`.',
      },
      {
        language: 'html',
        wrong: `<a href="contact">Jump to Contact</a>
<h2 id="#contact">Contact</h2>`,
        right: `<a href="#contact">Jump to Contact</a>
<h2 id="contact">Contact</h2>`,
        why: 'The `#` symbol goes in `href="#contact"`, never inside the `id` attribute itself.',
      },
    ],
    bestPractices: [
      'Include `https://` on external URLs and use relative paths (`about.html`) for pages in your own site.',
      'Pair `target="_blank"` with `rel="noopener noreferrer"` for security and privacy.',
      'Write descriptive link text (`Read the pricing guide`) instead of vague phrases like `Click here`.',
      'Use unique `id` values on the page so `#section` jump links always land cleanly.',
    ],
    practice: [
      {
        title: 'Build a Mini Navigation & Contact Footer',
        prompt: 'Create a simple HTML page containing an internal link to `projects.html`, a safe external link opening in a new tab, a same-page jump link to `#contact`, a spacer, and a `<h2 id="contact">` section with `mailto:` and `tel:` links.',
        hint: 'Match `href="#contact"` with `id="contact"`, and include `rel="noopener noreferrer"` on the external link.',
        language: 'html',
        solution: `<p>
  <a href="projects.html">Projects</a> |
  <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">MDN Docs</a> |
  <a href="#contact">Contact</a>
</p>
<div style="height: 180px;"></div>
<h2 id="contact">Contact</h2>
<p>
  <a href="mailto:team@example.com">Email our team</a> ·
  <a href="tel:+15551234567">Call +1 555-123-4567</a>
</p>`,
      },
    ],
    quiz: [
      {
        question: 'Which markup correctly jumps down to `<section id="faq">` on the same page?',
        options: [
          '`<a href="faq">FAQ</a>`',
          '`<a href="#faq">FAQ</a>`',
          '`<a id="#faq">FAQ</a>`',
          '`<a target="faq">FAQ</a>`',
        ],
        correct: 1,
        explanation:
          'Fragment links start with `#` inside `href`, matching the exact `id` attribute (without `#`) on the target element.',
      },
      {
        question: 'Why should external links using `target="_blank"` also include `rel="noopener noreferrer"`?',
        options: [
          'Without it, the link refuses to open in Chrome',
          'It automatically turns the link green on hover',
          'It prevents the new tab from controlling the opening page and hides referrer metadata',
          'It converts HTTP URLs into `mailto:` links',
        ],
        correct: 2,
        explanation:
          '`rel="noopener noreferrer"` protects against tab-nabbing via `window.opener` and avoids leaking the referring URL to external sites.',
      },
    ],
    revisionNotes: [
      '`<a href="...">Label</a>` creates a clickable link; always use descriptive link text.',
      'External URLs need `https://`; internal pages use relative paths (`about.html`).',
      'New tabs: `target="_blank" rel="noopener noreferrer"`.',
      'Same-page jump: `href="#id"` matches an element with `id="id"`.',
      'Action schemes: `mailto:email@example.com` and `tel:+1234567890`.',
    ],
    sandbox: {
      title: 'Test Anchor Links',
      description: 'Click any link below — external navigation logs safely inside the Console tab, while `#contact` jumps straight down inside the preview.',
      mode: 'web',
      defaultTab: 'html',
      html: `<nav>
  <a href="https://www.example.com">Visit Example</a> |
  <a href="https://www.google.com" target="_blank" rel="noopener noreferrer">Open Google</a> |
  <a href="about.html">About Us</a> |
  <a href="#contact">Go to Contact</a>
</nav>
<p style="margin-top: 16px;">
  <a href="mailto:hello@example.com">Send Email</a> ·
  <a href="tel:+1234567890">Call Us</a>
</p>
<div style="height: 220px;"></div>
<h2 id="contact">Contact Section</h2>
<p>Section anchor reached!</p>`,
      css: BASE_PREVIEW_CSS,
    },
  },
  {
    slug: 'images-in-html',
    order: 7,
    part: 'html',
    title: 'Images in HTML',
    pages: 'pp. 17–18',
    summary:
      'Embed local and online images with the void `<img>` tag, write accessible `alt` descriptions, and size dimensions without distorting proportions.',
    relatedDays: [3],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Insert images using the void `<img>` element with `src` and `alt`.',
      'Write meaningful `alt` descriptions for accessibility and failed-load fallbacks.',
      'Distinguish local relative image paths from full online `https://` URLs.',
      'Set intrinsic `width` and `height` attributes while keeping the natural aspect ratio intact.',
    ],
    blocks: [
      { type: 'h3', text: 'The `<img>` Element' },
      {
        type: 'p',
        text: 'Use **`<img>`** to display graphics, illustrations, and photos. Like `<br>`, `<img>` is a **void (self-closing) tag**—it carries all its information via attributes and never takes a closing `</img>`.',
      },
      {
        type: 'code',
        label: 'img-syntax.html',
        language: 'html',
        source: `<img src="image.jpg" alt="Description of image">`,
        output: 'Visual preview: A crisp blue mountain landscape illustration (inline SVG placeholder stands in offline for image.jpg so the preview renders with zero broken requests).',
        explanation:
          'Every image needs two core attributes: **`src`** (where to fetch the image file) and **`alt`** (alternative text read aloud by screen readers and shown if the image fails to load).',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!-- Live preview uses an inline SVG data URI in place of image.jpg so it renders offline -->
<img src="${SVG_LANDSCAPE}" alt="Blue mountain landscape under a bright sun">`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      {
        type: 'list',
        items: [
          '`src` (source): A relative path to a local image file or a full `https://` image URL.',
          '`alt` (alternative text): A short, accurate description of what the image shows. If an image is purely decorative, use an empty `alt=""` so screen readers skip it cleanly.',
        ],
      },
      { type: 'h3', text: 'Local Image Paths' },
      {
        type: 'p',
        text: 'If `my-photo.jpg` sits inside the same folder as your HTML file, pass the filename directly. If it lives in an `images/` subfolder, write `src="images/my-photo.jpg"`.',
      },
      {
        type: 'code',
        label: 'local-img.html',
        language: 'html',
        source: `<img src="my-photo.jpg" alt="My Photo">`,
        output: 'Visual preview: A square teal avatar graphic labeled "My Photo" (inline SVG preview standing in for a local file).',
        explanation:
          'In your own project folder, `src="my-photo.jpg"` loads a file saved alongside `index.html`. Spelling and capitalization must match the exact filename on web servers.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!-- Live preview substitutes an inline SVG data URI for my-photo.jpg -->
<img src="${SVG_PORTRAIT}" alt="My Photo">`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Online (External) Images' },
      {
        type: 'p',
        text: 'You can also point `src` at a complete web URL hosted on a server or CDN—just be sure you have permission to use the image and know it may disappear if the remote host removes it.',
      },
      {
        type: 'code',
        label: 'online-img.html',
        language: 'html',
        source: `<img src="https://example.com/image.png" alt="Online Image">`,
        output: 'Visual preview: An indigo globe card reading "Online Image Placeholder" (offline SVG substitute for the external URL).',
        explanation:
          'External image URLs start with `https://`. Hosting critical assets locally keeps your site reliable, fast, and immune to broken third-party links.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!-- Live preview substitutes an inline SVG data URI for the remote URL -->
<img src="${SVG_REMOTE}" alt="Online Image">`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Sizing With `width` and `height`' },
      {
        type: 'p',
        text: 'Adding `width` and `height` (in CSS pixels, written as plain numbers without `px`) lets the browser reserve the exact box space **before** the image finishes downloading, preventing the page from jumping around.',
      },
      {
        type: 'code',
        label: 'sized-img.html',
        language: 'html',
        source: `<img src="pic.jpg" alt="Sample" width="200" height="150">`,
        output: 'Visual preview: A sharp 200×150 blue sample card matching a 4:3 aspect ratio with zero stretching.',
        explanation:
          'Always match the image’s natural width-to-height ratio (here 4:3). Once you learn CSS, you can pair these attributes with `max-width: 100%; height: auto;` so images scale responsively on phones.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<!-- Live preview substitutes a 200×150 inline SVG data URI for pic.jpg -->
<img src="${SVG_SIZED}" alt="200 by 150 sample card" width="200" height="150">`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      {
        type: 'tip',
        label: 'Image Essentials',
        items: [
          'Always include `alt` text: describe meaningful images briefly, or set `alt=""` on purely decorative icons.',
          'Resize and compress large photos before shipping so pages load quickly on mobile networks.',
          'Preserve the original aspect ratio when setting `width` and `height` to avoid squishing or stretching.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<img src="banner.jpg" width="400" height="100"></img>`,
        right: `<img src="banner.jpg" alt="Team workshop banner" width="400" height="200">`,
        why: 'Three problems at once: `<img>` must not have a closing `</img>`, `alt` is missing (hurting accessibility), and changing a 2:1 photo into 4:1 stretches it awkwardly.',
      },
      {
        language: 'html',
        wrong: `<img src="cat.jpg" alt="image of cat photo picture">`,
        right: `<img src="cat.jpg" alt="Orange tabby cat sleeping on a windowsill">`,
        why: 'Screen readers already announce that the element is an image—skip filler words like "image of" and describe what actually matters.',
      },
    ],
    bestPractices: [
      'Always provide a meaningful `alt` attribute (or `alt=""` for purely decorative images).',
      'Include intrinsic `width` and `height` attributes matching the image’s real ratio to prevent layout shift.',
      'Check exact file names, folders, and extensions (`.jpg`, `.png`, `.webp`, `.svg`) because web servers are case-sensitive.',
      'Prefer optimized local assets over hotlinking third-party URLs you do not control.',
    ],
    practice: [
      {
        title: 'Create a Mini Image Card With Fallback',
        prompt: 'Write HTML displaying a heading, a `200 × 150` image with descriptive `alt` text (you can paste the SVG `data:image/svg+xml,...` URL from the sandbox below to preview it offline), and a second `<img>` pointing to a missing file name so you can inspect its fallback `alt` text.',
        hint: 'Copy the `data:image/svg+xml` value for the loaded image, and use `missing-photo.jpg` for the fallback demo.',
        language: 'html',
        solution: `<h2>Featured Shot</h2>
<img
  src="${SVG_SIZED}"
  alt="200 by 150 sample card"
  width="200"
  height="150"
>

<h2>Missing Image Fallback</h2>
<img src="missing-photo.jpg" alt="Fallback description shown when the file cannot load">`,
      },
    ],
    quiz: [
      {
        question: 'Why is the `alt` attribute strongly recommended on every `<img>` tag?',
        options: [
          'It compresses the image file size automatically',
          'It provides fallback text when an image fails to load and describes it for screen readers',
          'It centers the image horizontally inside its parent',
          'It converts PNG files into SVG graphics',
        ],
        correct: 1,
        explanation:
          'Screen readers announce `alt` text to visually impaired visitors, and browsers display it whenever the image path cannot be loaded.',
      },
      {
        question: 'What happens if a square 200×200 image is rendered with `width="400" height="100"`?',
        options: [
          'The browser crops the edges cleanly with no distortion',
          'The browser refuses to display the image',
          'The image stretches horizontally and squishes vertically, distorting its proportions',
          'HTML ignores `height` and renders it at 400×400',
        ],
        correct: 2,
        explanation:
          'Forcing mismatched `width` and `height` ratios without CSS `object-fit` stretches the image out of shape.',
      },
    ],
    revisionNotes: [
      '`<img>` is a void tag—never write `</img>`.',
      '`src` sets the file path (relative or `https://`); `alt` provides accessibility and fallback text.',
      'Use `alt=""` (empty string) only for purely decorative images.',
      'Set numeric `width` and `height` matching the natural aspect ratio to avoid stretching and layout shift.',
    ],
    sandbox: {
      title: 'Test `<img>` Sizing & Alt Fallback',
      description: 'Inline SVG data URIs render both graphics reliably offline. Try changing `width="200"` or editing the broken path’s `alt` text.',
      mode: 'web',
      defaultTab: 'html',
      html: `<h3>Loaded Image (width="200" height="150")</h3>
<img
  src="${SVG_SIZED}"
  alt="Blue 200 by 150 sample card"
  width="200"
  height="150"
>

<h3>Landscape Graphic</h3>
<img
  src="${SVG_LANDSCAPE}"
  alt="Blue mountain landscape under a bright sun"
  width="320"
  height="180"
>

<h3>Broken Path Fallback (shows alt text)</h3>
<img src="my-photo.jpg" alt="My Photo — fallback shown when file is missing">`,
      css: BASE_PREVIEW_CSS,
    },
  },
  {
    slug: 'lists-in-html',
    order: 8,
    part: 'html',
    title: 'Lists in HTML',
    pages: 'pp. 19–21',
    summary:
      'Organize items cleanly using unordered bullet lists (`<ul>`), numbered ordered lists (`<ol>`), description lists (`<dl>`/`<dt>`/`<dd>`), and nested lists.',
    relatedDays: [3],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Choose correctly between `<ul>`, `<ol>`, and `<dl>` depending on the content.',
      'Build valid bulleted, numbered, and term-definition lists.',
      'Nest sub-lists properly inside parent `<li>` elements.',
      'Customize ordered list numbering with `start` and `type` when needed.',
    ],
    blocks: [
      { type: 'h3', text: 'Three Types of HTML Lists' },
      {
        type: 'p',
        text: 'Whenever you have grouped items, steps, or glossaries, real list tags give your content built-in structure and keyboard/screen-reader navigation instead of fake dashes typed in paragraphs.',
      },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Unordered List (`<ul>`)** — Bulleted items where sequence does not matter.',
          '**Ordered List (`<ol>`)** — Numbered items where step order matters.',
          '**Description List (`<dl>`)** — Pairs of terms (`<dt>`) and descriptions (`<dd>`).',
        ],
      },
      { type: 'h3', text: 'Unordered List (`<ul>`)' },
      {
        type: 'p',
        text: 'Wrap bullet items in `<ul>`, placing each entry inside its own `<li>` (list item) tag.',
      },
      {
        type: 'code',
        label: 'ul.html',
        language: 'html',
        source: `<ul>
  <li>Apples</li>
  <li>Bananas</li>
  <li>Oranges</li>
</ul>`,
        output: 'Visual preview:\n• Apples\n• Bananas\n• Oranges',
        explanation:
          'Browsers indent `<ul>` automatically and prefix each `<li>` with a round bullet marker (which you can customize or hide with CSS `list-style`).',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<ul>
  <li>Apples</li>
  <li>Bananas</li>
  <li>Oranges</li>
</ul>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Ordered List (`<ol>`)' },
      {
        type: 'p',
        text: 'Use `<ol>` when the sequence matters—such as instructions, recipes, or rankings.',
      },
      {
        type: 'code',
        label: 'ol.html',
        language: 'html',
        source: `<ol>
  <li>Wake up</li>
  <li>Brush teeth</li>
  <li>Go to work</li>
</ol>`,
        output: 'Visual preview:\n1. Wake up\n2. Brush teeth\n3. Go to work',
        explanation:
          'Browsers number items automatically so reordering steps never requires retyping numbers. You can also pass attributes like `start="3"` or `type="A"` (or `i`) when continuing a sequence.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<ol>
  <li>Wake up</li>
  <li>Brush teeth</li>
  <li>Go to work</li>
</ol>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Description List (`<dl>`)' },
      {
        type: 'p',
        text: 'Use `<dl>` for glossaries, metadata pairs, or Q&A lists. Each term goes inside **`<dt>`** (description term), followed by its explanation inside **`<dd>`** (description details).',
      },
      {
        type: 'code',
        label: 'dl.html',
        language: 'html',
        source: `<dl>
  <dt>HTML</dt>
  <dd>A markup language for creating web pages.</dd>

  <dt>CSS</dt>
  <dd>Used for styling HTML pages.</dd>
</dl>`,
        output: 'Visual preview: Each term ("HTML", "CSS") aligns on the left with its description slightly indented underneath.',
        explanation:
          'A single `<dt>` can even have multiple `<dd>` entries beneath it when one term has several definitions.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<dl>
  <dt><strong>HTML</strong></dt>
  <dd>A markup language for creating web pages.</dd>

  <dt><strong>CSS</strong></dt>
  <dd>Used for styling HTML pages.</dd>
</dl>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: 'Nesting Lists' },
      {
        type: 'p',
        text: 'You can place a second `<ul>` or `<ol>` **inside** a parent `<li>` element to represent outlines, sub-menus, or categorized shopping lists.',
      },
      {
        type: 'code',
        label: 'nested-list.html',
        language: 'html',
        source: `<ul>
  <li>Fruits
    <ul>
      <li>Apple</li>
      <li>Mango</li>
    </ul>
  </li>
  <li>Vegetables</li>
</ul>`,
        output: 'Visual preview:\n• Fruits\n  ◦ Apple\n  ◦ Mango\n• Vegetables',
        explanation:
          'Notice that the inner `<ul>` sits right inside the "Fruits" `<li>`—before its closing `</li>`. Browsers automatically indent the sub-list and switch bullets to hollow circles.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<ul>
  <li>Fruits
    <ul>
      <li>Apple</li>
      <li>Mango</li>
    </ul>
  </li>
  <li>Vegetables</li>
</ul>`,
          css: COMPACT_PREVIEW_CSS,
        },
      },
      {
        type: 'tip',
        label: 'Picking the Right List',
        items: [
          'Use `<ul>` for unordered groups like shopping lists, feature bullets, or navigation menus.',
          'Use `<ol>` whenever step order matters (recipes, setup guides, leaderboards).',
          'Use `<dl>` for term-definition pairs, key specs, or FAQ items.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<ul>
  <li>Fruits</li>
  <ul>
    <li>Apple</li>
  </ul>
</ul>`,
        right: `<ul>
  <li>Fruits
    <ul>
      <li>Apple</li>
    </ul>
  </li>
</ul>`,
        why: 'Only `<li>` elements may be direct children of `<ul>` or `<ol>`. Always nest a sub-list inside its parent `<li>` before closing `</li>`.',
      },
      {
        language: 'html',
        wrong: `<p>- Item one<br>- Item two<br>- Item three</p>`,
        right: `<ul>
  <li>Item one</li>
  <li>Item two</li>
  <li>Item three</li>
</ul>`,
        why: 'Typing manual dashes inside `<p>` hides the list structure from screen readers and prevents clean CSS styling.',
      },
    ],
    bestPractices: [
      'Place only `<li>` elements directly inside `<ul>` and `<ol>`.',
      'Always nest sub-lists inside a parent `<li>`, never as siblings of `<li>`.',
      'Choose `<ol>` for sequences and `<ul>` for unordered items rather than relying on CSS alone.',
      'Use `<dl>`/`<dt>`/`<dd>` for term-definition pairs and glossary entries.',
    ],
    practice: [
      {
        title: 'Build a Recipe Card Using Three List Types',
        prompt: 'Create HTML for a "Toast & Avocado" card containing a `<ul>` of ingredients (with one nested `<ul>` for optional toppings), an `<ol>` of 3 steps, and a `<dl>` defining Prep Time and Servings.',
        hint: 'Nest the optional toppings `<ul>` right inside the last ingredient’s `<li>` element.',
        language: 'html',
        solution: `<h3>Ingredients</h3>
<ul>
  <li>2 slices sourdough bread</li>
  <li>1 ripe avocado</li>
  <li>Optional toppings
    <ul>
      <li>Chili flakes</li>
      <li>Lemon juice</li>
    </ul>
  </li>
</ul>

<h3>Steps</h3>
<ol>
  <li>Toast the bread until golden.</li>
  <li>Mash the avocado and spread it evenly.</li>
  <li>Add toppings and serve right away.</li>
</ol>

<h3>Details</h3>
<dl>
  <dt>Prep Time</dt>
  <dd>5 minutes</dd>
  <dt>Servings</dt>
  <dd>1–2 people</dd>
</dl>`,
      },
    ],
    quiz: [
      {
        question: 'Which tags build a glossary of terms paired with their definitions?',
        options: [
          '`<ul>`, `<li>`, `<span>`',
          '`<dl>`, `<dt>`, `<dd>`',
          '`<ol>`, `<dt>`, `<li>`',
          '`<list>`, `<term>`, `<desc>`',
        ],
        correct: 1,
        explanation:
          'A description list wraps entries in `<dl>`, places each term inside `<dt>`, and puts each description inside `<dd>`.',
      },
      {
        question: 'Where must a nested `<ul>` be placed inside an outer `<ul>`?',
        options: [
          'Directly after `</ul>`',
          'Directly inside the outer `<ul>` between two `<li>` tags',
          'Inside one of the parent `<li>` elements, before its closing `</li>`',
          'Inside `<head>`',
        ],
        correct: 2,
        explanation:
          'HTML only allows `<li>` as a direct child of `<ul>` or `<ol>`, so every nested list belongs inside its parent `<li>`.',
      },
    ],
    revisionNotes: [
      '`<ul>` = unordered (bulleted) list; `<ol>` = ordered (numbered) list; both hold `<li>` items.',
      '`<dl>` = description list with `<dt>` (term) and `<dd>` (description).',
      'Always nest a child list inside a parent `<li>` before `</li>`.',
      'Use `<ol start="5">` or `type="A"` when customizing ordered list counters.',
    ],
    sandbox: {
      title: 'All Three HTML List Types',
      description: 'Edit items, add a nested `<ol>` under Vegetables, or define JavaScript inside the `<dl>`.',
      mode: 'web',
      defaultTab: 'html',
      html: `<h3>Shopping List (Unordered)</h3>
<ul>
  <li>Apples</li>
  <li>Bananas</li>
  <li>Oranges</li>
</ul>

<h3>Morning Routine (Ordered)</h3>
<ol>
  <li>Wake up</li>
  <li>Brush teeth</li>
  <li>Go to work</li>
</ol>

<h3>Definitions (Description List)</h3>
<dl>
  <dt><strong>HTML</strong></dt>
  <dd>A markup language for creating web pages.</dd>
  <dt><strong>CSS</strong></dt>
  <dd>Used for styling HTML pages.</dd>
</dl>

<h3>Nested List</h3>
<ul>
  <li>Fruits
    <ul>
      <li>Apple</li>
      <li>Mango</li>
    </ul>
  </li>
  <li>Vegetables</li>
</ul>`,
      css: BASE_PREVIEW_CSS,
    },
  },
  {
    slug: 'tables-in-html',
    order: 9,
    part: 'html',
    title: 'Tables in HTML',
    pages: 'pp. 22–24',
    summary:
      'Display structured rows and columns using `<table>`, `<tr>`, `<th>`, and `<td>`, add borders, and merge cells with `colspan` and `rowspan`.',
    relatedDays: [3],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Construct structured data tables with `<table>`, `<tr>`, `<th>`, and `<td>`.',
      'Contrast `<th>` header cells with `<td>` data cells.',
      'Add visible table borders (and explain why CSS replaces legacy `border="1"`).',
      'Merge horizontal and vertical cells accurately using `colspan` and `rowspan`.',
    ],
    blocks: [
      { type: 'h3', text: 'Building a Basic Table' },
      {
        type: 'p',
        text: 'Use **`<table>`** to display tabular data—things that belong in a spreadsheet, like schedules, pricing comparisons, or directories. Every table is built row by row:',
      },
      {
        type: 'list',
        items: [
          '`<tr>` — Table row wrapping a horizontal line of cells',
          '`<th>` — Table header cell (bold and centered by default)',
          '`<td>` — Table data cell (regular left-aligned text by default)',
        ],
      },
      {
        type: 'code',
        label: 'table.html',
        language: 'html',
        source: `<table>
  <tr>
    <th>Name</th>
    <th>Age</th>
  </tr>
  <tr>
    <td>Alice</td>
    <td>24</td>
  </tr>
  <tr>
    <td>Bob</td>
    <td>30</td>
  </tr>
</table>`,
        output: 'Visual preview: A clean two-column grid with bold "Name" and "Age" headers above "Alice / 24" and "Bob / 30", with no visible gridlines by default.',
        explanation:
          'Browsers render plain tables **without borders** until you enable them. Using `<th>` on row 1 tells both visitors and screen readers which labels describe each column.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<table>
  <tr>
    <th>Name</th>
    <th>Age</th>
  </tr>
  <tr>
    <td>Alice</td>
    <td>24</td>
  </tr>
  <tr>
    <td>Bob</td>
    <td>30</td>
  </tr>
</table>`,
          css: TABLE_PREVIEW_CSS,
        },
      },
      {
        type: 'table',
        columns: ['Name', 'Age'],
        rows: [
          ['Alice', '24'],
          ['Bob', '30'],
        ],
      },
      { type: 'h3', text: 'Adding Borders' },
      {
        type: 'p',
        text: 'For quick demos, the legacy `border="1"` attribute draws gridlines around every cell:',
      },
      {
        type: 'code',
        label: 'border.html',
        language: 'html',
        source: `<table border="1">
  <tr>
    <th>Name</th>
    <th>Age</th>
  </tr>
  <tr>
    <td>Alice</td>
    <td>24</td>
  </tr>
  <tr>
    <td>Bob</td>
    <td>30</td>
  </tr>
</table>`,
        output: 'Visual preview: The same Name/Age table now framed with crisp default gridlines around the outer box and every cell.',
        explanation:
          '`border="1"` is handy while learning HTML, though production websites replace it with CSS rules (`border: 1px solid ...; border-collapse: collapse;`) for clean, single-line borders.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<table border="1">
  <tr>
    <th>Name</th>
    <th>Age</th>
  </tr>
  <tr>
    <td>Alice</td>
    <td>24</td>
  </tr>
  <tr>
    <td>Bob</td>
    <td>30</td>
  </tr>
</table>`,
          css: TABLE_PREVIEW_CSS,
        },
      },
      { type: 'h3', text: '`<th>` Headers vs. `<td>` Data' },
      {
        type: 'list',
        items: [
          '`<th>` marks column or row labels—browsers render them **bold and centered** by default and announce them to screen readers.',
          '`<td>` holds ordinary values—rendered in normal font weight, left-aligned.',
        ],
      },
      { type: 'h3', text: 'Spanning Columns With `colspan`' },
      {
        type: 'p',
        text: 'Add `colspan="N"` to stretch one cell horizontally across `N` columns. In that row, omit the extra cells it covers so the total column count stays balanced.',
      },
      {
        type: 'code',
        label: 'colspan.html',
        language: 'html',
        source: `<table border="1">
  <tr>
    <th colspan="2">Employee Details</th>
  </tr>
  <tr>
    <th>Name</th>
    <th>Role</th>
  </tr>
  <tr>
    <td>Alice</td>
    <td>Designer</td>
  </tr>
</table>`,
        output: 'Visual preview: A single header cell "Employee Details" spanning across both the "Name" and "Role" columns above "Alice / Designer".',
        explanation:
          'Because row 1 contains one `<th>` with `colspan="2"`, it accounts for the full width of the 2-column table.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<table border="1">
  <tr>
    <th colspan="2">Employee Details</th>
  </tr>
  <tr>
    <th>Name</th>
    <th>Role</th>
  </tr>
  <tr>
    <td>Alice</td>
    <td>Designer</td>
  </tr>
</table>`,
          css: `${TABLE_PREVIEW_CSS}
table { border-collapse: collapse; }`,
        },
      },
      { type: 'h3', text: 'Spanning Rows With `rowspan`' },
      {
        type: 'p',
        text: 'Add `rowspan="N"` to stretch one cell vertically down across `N` rows. The following row(s) skip that occupied column so cells align properly.',
      },
      {
        type: 'code',
        label: 'rowspan.html',
        language: 'html',
        source: `<table border="1">
  <tr>
    <th>Name</th>
    <th>Details</th>
  </tr>
  <tr>
    <td rowspan="2">John</td>
    <td>Manager</td>
  </tr>
  <tr>
    <td>IT Department</td>
  </tr>
</table>`,
        output: 'Visual preview: "John" spans vertically across two rows beside "Manager" on the first row and "IT Department" on the second row.',
        explanation:
          'Because "John" claims column 1 on both rows, the third `<tr>` only defines one `<td>` ("IT Department"), which naturally slides into column 2.',
        run: {
          mode: 'web',
          defaultTab: 'html',
          html: `<table border="1">
  <tr>
    <th>Name</th>
    <th>Details</th>
  </tr>
  <tr>
    <td rowspan="2">John</td>
    <td>Manager</td>
  </tr>
  <tr>
    <td>IT Department</td>
  </tr>
</table>`,
          css: `${TABLE_PREVIEW_CSS}
table { border-collapse: collapse; }`,
        },
      },
      {
        type: 'note',
        label: 'Modern Table Sections',
        text: 'For larger tables, wrap header rows in `<thead>`, body rows in `<tbody>`, and add a `<caption>` title above the grid. This keeps markup organized and easier to style with CSS.',
      },
      {
        type: 'tip',
        label: 'Table Best Practices',
        items: [
          'Keep tables structured and easy to scan—every row should total the same number of columns (counting `colspan`/`rowspan`).',
          'Use `<th>` for header rows and columns so data stays meaningful.',
          'Never use `<table>` for overall webpage layout—use CSS Flexbox and Grid instead.',
        ],
      },
    ],
    mistakes: [
      {
        language: 'html',
        wrong: `<table border="1">
  <tr>
    <td rowspan="2">John</td>
    <td>Manager</td>
  </tr>
  <tr>
    <td>John</td>
    <td>IT Department</td>
  </tr>
</table>`,
        right: `<table border="1">
  <tr>
    <td rowspan="2">John</td>
    <td>Manager</td>
  </tr>
  <tr>
    <td>IT Department</td>
  </tr>
</table>`,
        why: 'When a cell has `rowspan="2"`, it already occupies column 1 on the next row. Adding another `<td>` pushes "IT Department" out into a stray third column.',
      },
      {
        language: 'html',
        wrong: `<table>
  <tr>
    <td>Sidebar menu</td>
    <td>Main article content</td>
  </tr>
</table>`,
        right: `<!-- Use semantic HTML + CSS Grid/Flexbox for page layout,
     and reserve <table> strictly for tabular data -->`,
        why: 'Using tables for page layout harms mobile responsiveness, accessibility, and maintainability.',
      },
    ],
    bestPractices: [
      'Reserve `<table>` strictly for true row-and-column data—use CSS Flexbox/Grid for page layouts.',
      'Mark column or row labels with `<th>` rather than styling `<td>` bold.',
      'Verify that every row sums to the same column count after accounting for `colspan` and `rowspan`.',
      'Style borders and spacing with CSS (`border-collapse: collapse`) in real projects instead of the legacy `border` attribute.',
    ],
    practice: [
      {
        title: 'Build a Weekly Class Schedule Table',
        prompt: 'Create a 3-column bordered table with a top header spanning all 3 columns (`colspan="3"`) titled "Study Plan", column headers ("Day", "Topic", "Hours"), and a subject spanning two days using `rowspan="2"`.',
        hint: 'When one cell uses `rowspan="2"`, give the next `<tr>` only 2 `<td>` elements instead of 3.',
        language: 'html',
        solution: `<table border="1" style="border-collapse: collapse; width: 100%;">
  <tr>
    <th colspan="3">Study Plan</th>
  </tr>
  <tr>
    <th>Day</th>
    <th>Topic</th>
    <th>Hours</th>
  </tr>
  <tr>
    <td>Monday</td>
    <td rowspan="2">HTML5 Basics</td>
    <td>2</td>
  </tr>
  <tr>
    <td>Tuesday</td>
    <td>1.5</td>
  </tr>
  <tr>
    <td>Wednesday</td>
    <td>CSS Selectors</td>
    <td>2</td>
  </tr>
</table>`,
      },
    ],
    quiz: [
      {
        question: 'Which attribute merges a table cell horizontally across three columns?',
        options: [
          '`rowspan="3"`',
          '`colspan="3"`',
          '`merge="3"`',
          '`span="3"`',
        ],
        correct: 1,
        explanation:
          '`colspan` stretches a cell across columns horizontally; `rowspan` stretches vertically across rows.',
      },
      {
        question: 'How does `<th>` differ from `<td>` by default?',
        options: [
          '`<th>` creates an entire new row automatically',
          '`<th>` adds outer borders around the table',
          '`<th>` marks a semantic table header cell, displayed bold and centered',
          '`<th>` hides text from screen readers',
        ],
        correct: 2,
        explanation:
          '`<th>` stands for table header cell: browsers style it bold and centered by default and expose its header role to assistive technology.',
      },
    ],
    revisionNotes: [
      '`<table>` wraps `<tr>` (rows), `<th>` (header cells), and `<td>` (data cells).',
      'Tables have no visible borders by default; prefer CSS `border-collapse: collapse` over legacy `border="1"` in production.',
      '`colspan="N"` merges horizontally; `rowspan="N"` merges vertically—omit covered cells in the same/next row.',
      'Use tables for structured data only, never for page layout.',
    ],
    sandbox: {
      title: 'HTML Table With `colspan` & `rowspan`',
      description: 'Experiment with adding a new row or changing `colspan` / `rowspan` and watch how columns reflow.',
      mode: 'web',
      defaultTab: 'html',
      html: `<table border="1" cellpadding="8" style="border-collapse: collapse; width: 100%;">
  <tr>
    <th colspan="2">Employee Details</th>
  </tr>
  <tr>
    <th>Name</th>
    <th>Role / Department</th>
  </tr>
  <tr>
    <td rowspan="2">John</td>
    <td>Manager</td>
  </tr>
  <tr>
    <td>IT Department</td>
  </tr>
  <tr>
    <td>Alice</td>
    <td>Age 24</td>
  </tr>
  <tr>
    <td>Bob</td>
    <td>Age 30</td>
  </tr>
</table>`,
      css: TABLE_PREVIEW_CSS,
    },
  },
]

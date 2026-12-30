import type { HandbookChapter } from '../types'

export const htmlPart1: HandbookChapter[] = [
  {
    slug: 'intro-to-html',
    order: 1,
    part: 'html',
    title: 'Introduction to HTML',
    pages: 'pp. 2–3',
    summary: 'Learn what HTML is, why it is the foundation of every website, basic terminology (element, tag, attribute), and your first HTML page.',
    relatedDays: [1, 2],
    blocks: [
      { type: 'h3', text: 'What is HTML?' },
      { type: 'p', text: 'HTML stands for **HyperText Markup Language**.' },
      { type: 'p', text: 'It is the standard language used to create and structure webpages.' },
      { type: 'p', text: 'Web browsers (like Chrome, Firefox, Safari) read HTML code and display it as websites.' },
      { type: 'h3', text: 'Why Learn HTML?' },
      {
        type: 'list',
        items: [
          'It’s the **foundation** of all websites.',
          'You need HTML to build pages before adding CSS (styling) or JavaScript (functionality).',
          'Knowing HTML helps you understand how websites work behind the scenes.',
        ],
      },
      { type: 'h3', text: 'Basic Terminology' },
      {
        type: 'list',
        items: [
          '**Element**: A piece of content in a webpage (like a paragraph, heading, or image).',
          '**Tag**: Special keywords inside angle brackets like `<p>` or `<h1>` that define elements.',
          '**Attribute**: Extra information added to tags, like `href` in links or `src` in images.',
        ],
      },
      { type: 'h3', text: 'Basic Example' },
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
        run: {
          mode: 'web',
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
        },
      },
      { type: 'h4', text: 'Explanation:' },
      {
        type: 'list',
        items: [
          '`<!DOCTYPE html>` tells the browser this is an HTML5 document.',
          '`<html>` is the root of the HTML page.',
          '`<head>` contains information about the page (not shown on screen).',
          '`<title>` sets the title seen on the browser tab.',
          '`<body>` contains everything visible on the webpage.',
        ],
      },
      { type: 'h3', text: 'Key Points' },
      {
        type: 'list',
        items: [
          'HTML is made up of **tags**.',
          'Tags usually come in pairs: an opening tag `<p>` and a closing tag `</p>`.',
          'The content goes **between** the tags.',
          'Indentation helps make code easier to read, but it’s not required.',
        ],
      },
    ],
    sandbox: {
      title: 'Try Your First HTML Page',
      description: 'Edit the heading or paragraph and watch the live preview update immediately.',
      mode: 'web',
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
    },
  },
  {
    slug: 'basic-html-structure',
    order: 2,
    part: 'html',
    title: 'Basic HTML Structure',
    pages: 'pp. 4–6',
    summary: 'Understand the standard template every HTML document follows and the exact role of DOCTYPE, html, head, title, and body.',
    relatedDays: [2],
    blocks: [
      { type: 'h3', text: 'What is the Basic Structure of an HTML Page?' },
      { type: 'p', text: 'Every HTML document follows a basic structure. This structure tells the browser how to read and display the content.' },
      { type: 'h3', text: 'Template of a Basic HTML Page' },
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
        run: {
          mode: 'web',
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
        },
      },
      { type: 'h3', text: 'Explanation of Each Part' },
      { type: 'h4', text: '1. `<!DOCTYPE html>`' },
      {
        type: 'list',
        items: ['Declares that this is an HTML5 document.', 'Must be the first line in the file.'],
      },
      { type: 'h4', text: '2. `<html>...</html>`' },
      {
        type: 'list',
        items: ['The root element of the page.', 'Wraps all the content of your HTML document.'],
      },
      { type: 'h4', text: '3. `<head>...</head>`' },
      {
        type: 'list',
        items: [
          'Contains meta-information **about** the page.',
          'This can include: the page `<title>`, links to CSS files, and meta tags (like keywords, description, etc.).',
        ],
      },
      { type: 'h4', text: '4. `<title>...</title>`' },
      { type: 'list', items: ['Sets the name shown on the browser tab.'] },
      { type: 'h4', text: '5. `<body>...</body>`' },
      {
        type: 'list',
        items: ['Contains everything visible on the page.', 'You’ll place text, images, links, forms, etc. here.'],
      },
      { type: 'h3', text: 'Example' },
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
        run: {
          mode: 'web',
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
        },
      },
      {
        type: 'tip',
        items: [
          'Always start with `<!DOCTYPE html>`.',
          'Make sure `<html>`, `<head>`, and `<body>` are properly opened and closed.',
          'Use indentation to keep your code clean and readable.',
        ],
      },
    ],
    sandbox: {
      title: 'Basic HTML Structure Sandbox',
      description: 'Practice adding elements inside <body> while keeping the <head> and root structure valid.',
      mode: 'web',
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
    },
  },
  {
    slug: 'headings-and-paragraphs',
    order: 3,
    part: 'html',
    title: 'Headings and Paragraphs',
    pages: 'pp. 7–9',
    summary: 'Organize webpage content with all six heading levels (h1–h6), paragraphs (<p>), and self-closing line breaks (<br>).',
    relatedDays: [2, 3],
    blocks: [
      { type: 'h3', text: 'Headings in HTML' },
      { type: 'p', text: 'Headings help you organize content into sections. HTML provides **6 levels** of headings:' },
      {
        type: 'list',
        items: [
          '`<h1>` – Main heading (biggest)',
          '`<h2>` – Subheading',
          '`<h3>` – Smaller subheading',
          '`<h4>`, `<h5>`, `<h6>` – Even smaller headings',
        ],
      },
      { type: 'h3', text: 'Example of Headings' },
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
        run: {
          mode: 'web',
          html: `<h1>This is a Heading 1</h1>
<h2>This is a Heading 2</h2>
<h3>This is a Heading 3</h3>
<h4>This is a Heading 4</h4>
<h5>This is a Heading 5</h5>
<h6>This is a Heading 6</h6>`,
        },
      },
      {
        type: 'tip',
        items: [
          'Use **only one `<h1>`** per page (usually for the page title).',
          'Use headings to **structure your content**, not to make text look big (that’s CSS’s job).',
        ],
      },
      { type: 'h3', text: 'Paragraphs in HTML' },
      { type: 'p', text: 'Paragraphs are written using the `<p>` tag.' },
      {
        type: 'code',
        label: 'paragraph.html',
        language: 'html',
        source: `<p>This is a paragraph. It can contain multiple sentences of text.</p>`,
        run: { mode: 'web', html: `<p>This is a paragraph. It can contain multiple sentences of text.</p>` },
      },
      { type: 'h4', text: 'Notes:' },
      {
        type: 'list',
        items: [
          'Browsers automatically add space before and after each paragraph.',
          'You don’t need to press Enter manually for new lines. Use a new `<p>` tag instead.',
        ],
      },
      { type: 'h3', text: 'Line Breaks' },
      { type: 'p', text: 'If you want to break a line **without starting a new paragraph**, use the `<br>` tag.' },
      {
        type: 'code',
        label: 'linebreak.html',
        language: 'html',
        source: `<p>This is line one.<br>This is line two.</p>`,
        run: { mode: 'web', html: `<p>This is line one.<br>This is line two.</p>` },
      },
      {
        type: 'note',
        text: '`<br>` is a **self-closing tag**, which means it doesn’t need a closing `</br>`.',
      },
      { type: 'h3', text: 'Complete Example' },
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
        run: {
          mode: 'web',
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
        },
      },
    ],
    sandbox: {
      title: 'Blog Headings & Paragraphs',
      description: 'Try adding an <h3> subheading and a third paragraph with a <br> line break.',
      mode: 'web',
      html: `<h1>My Blog</h1>
<h2>Introduction</h2>
<p>Welcome to my first HTML blog post!</p>

<h2>Why I Love Coding</h2>
<p>Coding lets you build websites, apps, and games.<br>It's fun and creative!</p>`,
    },
  },
  {
    slug: 'formatting-text-in-html',
    order: 4,
    part: 'html',
    title: 'Formatting Text in HTML',
    pages: 'pp. 10–12',
    summary: 'Highlight meaning and style text using bold, strong, italic, em, underline, strikethrough, del, sub, sup, and combined tags.',
    relatedDays: [2, 3],
    blocks: [
      { type: 'p', text: 'HTML allows you to format your text using different tags. These tags help make your content easier to read and visually appealing.' },
      { type: 'h3', text: 'Bold Text' },
      { type: 'p', text: 'Use the `<b>` or `<strong>` tag to make text bold.' },
      {
        type: 'code',
        label: 'bold.html',
        language: 'html',
        source: `<p>This is <b>bold</b> text.</p>
<p>This is <strong>important</strong> text.</p>`,
        run: { mode: 'web', html: `<p>This is <b>bold</b> text.</p>\n<p>This is <strong>important</strong> text.</p>` },
      },
      { type: 'list', items: ['`<strong>` also means the text is important (for screen readers and SEO).'] },
      { type: 'h3', text: 'Italic Text' },
      { type: 'p', text: 'Use the `<i>` or `<em>` tag to italicize text.' },
      {
        type: 'code',
        label: 'italic.html',
        language: 'html',
        source: `<p>This is <i>italic</i> text.</p>
<p>This is <em>emphasized</em> text.</p>`,
        run: { mode: 'web', html: `<p>This is <i>italic</i> text.</p>\n<p>This is <em>emphasized</em> text.</p>` },
      },
      { type: 'list', items: ['`<em>` gives extra emphasis and has meaning, especially for accessibility.'] },
      { type: 'h3', text: 'Underlined Text' },
      { type: 'p', text: 'Use the `<u>` tag to underline text.' },
      {
        type: 'code',
        label: 'underline.html',
        language: 'html',
        source: `<p>This is <u>underlined</u> text.</p>`,
        run: { mode: 'web', html: `<p>This is <u>underlined</u> text.</p>` },
      },
      { type: 'h3', text: 'Strikethrough Text' },
      { type: 'p', text: 'Use the `<s>` or `<del>` tag to show deleted or crossed-out text.' },
      {
        type: 'code',
        label: 'strike.html',
        language: 'html',
        source: `<p>This is <s>wrong</s> text.</p>
<p>Old price: <del>$100</del> New price: $80</p>`,
        run: { mode: 'web', html: `<p>This is <s>wrong</s> text.</p>\n<p>Old price: <del>$100</del> New price: $80</p>` },
      },
      { type: 'h3', text: 'Superscript and Subscript' },
      { type: 'p', text: 'Use `<sup>` for superscript (above line), `<sub>` for subscript (below line).' },
      {
        type: 'code',
        label: 'sup-sub.html',
        language: 'html',
        source: `<p>Water is H<sub>2</sub>O.</p>
<p>E = mc<sup>2</sup></p>`,
        run: { mode: 'web', html: `<p>Water is H<sub>2</sub>O.</p>\n<p>E = mc<sup>2</sup></p>` },
      },
      { type: 'h3', text: 'Combining Formats' },
      { type: 'p', text: 'You can combine formatting tags.' },
      {
        type: 'code',
        label: 'combined.html',
        language: 'html',
        source: `<p>This is <b><i>bold and italic</i></b> text.</p>`,
        run: { mode: 'web', html: `<p>This is <b><i>bold and italic</i></b> text.</p>` },
      },
      { type: 'h3', text: 'Summary of Formatting Tags' },
      {
        type: 'table',
        columns: ['Tag', 'Purpose'],
        rows: [
          ['`<b>`', 'Bold (no meaning)'],
          ['`<strong>`', 'Bold (important)'],
          ['`<i>`', 'Italic (no meaning)'],
          ['`<em>`', 'Italic (emphasis)'],
          ['`<u>`', 'Underline'],
          ['`<s>`', 'Strikethrough'],
          ['`<del>`', 'Deleted text'],
          ['`<sub>`', 'Subscript'],
          ['`<sup>`', 'Superscript'],
        ],
      },
    ],
    sandbox: {
      title: 'All HTML Text Formatting Tags',
      description: 'Test every formatting tag side by side and try combining them.',
      mode: 'web',
      html: `<p>This is <b>bold</b> and <strong>important</strong> text.</p>
<p>This is <i>italic</i> and <em>emphasized</em> text.</p>
<p>This is <u>underlined</u> and <s>wrong</s> text.</p>
<p>Old price: <del>$100</del> New price: $80</p>
<p>Water is H<sub>2</sub>O. Energy: E = mc<sup>2</sup></p>
<p>Combined: <b><i>bold and italic</i></b></p>`,
    },
  },
  {
    slug: 'comments-and-whitespace',
    order: 5,
    part: 'html',
    title: 'Comments and Whitespace in HTML',
    pages: 'pp. 13–14',
    summary: 'Write hidden notes for developers with HTML comments, see how browsers collapse whitespace, and preserve formatting with <pre>.',
    relatedDays: [2],
    blocks: [
      { type: 'h3', text: 'HTML Comments' },
      { type: 'p', text: 'Comments are notes in your HTML code that are ignored by the browser. They are useful for explaining code or leaving reminders.' },
      { type: 'h4', text: 'Syntax:' },
      {
        type: 'code',
        label: 'comments.html',
        language: 'html',
        source: `<!-- This is a comment -->
<p>This is visible content.</p>
<!-- <p>This line will not show on the webpage.</p> -->`,
        run: {
          mode: 'web',
          html: `<!-- This is a comment -->
<p>This is visible content.</p>
<!-- <p>This line will not show on the webpage.</p> -->`,
        },
      },
      { type: 'p', text: 'Comments do not appear on the webpage. They’re only visible in the source code.' },
      { type: 'h3', text: 'Whitespace in HTML' },
      { type: 'p', text: 'Whitespace includes spaces, tabs, and newlines (Enter key). HTML treats multiple spaces as a **single space**.' },
      {
        type: 'code',
        label: 'whitespace.html',
        language: 'html',
        source: `<p>This      is      spaced.</p>`,
        output: 'This is spaced.',
        run: { mode: 'web', html: `<p>This      is      spaced.</p>` },
      },
      { type: 'p', text: 'If you want to preserve spaces and line breaks, use the `<pre>` tag.' },
      {
        type: 'code',
        label: 'pre.html',
        language: 'html',
        source: `<pre>
This   is   preformatted
    text.
</pre>`,
        run: {
          mode: 'web',
          html: `<pre>
This   is   preformatted
    text.
</pre>`,
        },
      },
      {
        type: 'tip',
        items: [
          'Use comments to explain your HTML when needed.',
          'Use proper indentation (whitespace) to make your code readable, even though HTML doesn’t require it.',
        ],
      },
    ],
    sandbox: {
      title: 'Comments, Whitespace & <pre>',
      description: 'Compare how <p> collapses spaces while <pre> keeps every space and line break.',
      mode: 'web',
      html: `<!-- This comment is hidden -->
<p>This is visible content.</p>
<!-- <p>This line will not show on the webpage.</p> -->

<p>This      is      spaced.</p>

<pre>
This   is   preformatted
    text.
</pre>`,
    },
  },
  {
    slug: 'links-and-anchor-tags',
    order: 6,
    part: 'html',
    title: 'Links and Anchor Tags',
    pages: 'pp. 15–16',
    summary: 'Create clickable links with <a> and href, open new tabs, link internal pages, jump to page sections, and use mailto/tel links.',
    relatedDays: [3],
    blocks: [
      { type: 'h3', text: 'Creating Links in HTML' },
      { type: 'p', text: 'HTML uses the `<a>` tag to create links. The `href` attribute tells the browser **where** the link should go.' },
      {
        type: 'code',
        label: 'link.html',
        language: 'html',
        source: `<a href="https://www.example.com">Visit Example</a>`,
        run: { mode: 'web', html: `<a href="https://www.example.com">Visit Example</a>` },
      },
      { type: 'p', text: 'This creates a clickable link that takes you to the specified URL.' },
      { type: 'h3', text: 'Opening Links in a New Tab' },
      { type: 'p', text: 'Use the `target="_blank"` attribute to open the link in a new tab.' },
      {
        type: 'code',
        label: 'new-tab.html',
        language: 'html',
        source: `<a href="https://www.google.com" target="_blank">Open Google</a>`,
        run: { mode: 'web', html: `<a href="https://www.google.com" target="_blank">Open Google</a>` },
      },
      { type: 'h3', text: 'Linking to Other Pages (Internal Links)' },
      { type: 'p', text: 'You can also link to other pages of your own website.' },
      {
        type: 'code',
        label: 'internal.html',
        language: 'html',
        source: `<a href="about.html">About Us</a>`,
        run: { mode: 'web', html: `<a href="about.html">About Us</a>` },
      },
      { type: 'h3', text: 'Link to a Section on the Same Page' },
      { type: 'p', text: 'Use the `id` attribute and a hash (`#`) to jump to a section.' },
      {
        type: 'code',
        label: 'jump-link.html',
        language: 'html',
        source: `<a href="#contact">Go to Contact</a>
...
<h2 id="contact">Contact Section</h2>`,
        run: {
          mode: 'web',
          html: `<a href="#contact">Go to Contact</a>
<div style="height: 280px; padding-top: 24px; color: #636d7e;">Scroll space…</div>
<h2 id="contact">Contact Section</h2>
<p>You jumped right here using #contact!</p>`,
        },
      },
      { type: 'h3', text: 'Email and Phone Links' },
      {
        type: 'code',
        label: 'mailto.html',
        language: 'html',
        source: `<a href="mailto:hello@example.com">Send Email</a>`,
        run: { mode: 'web', html: `<a href="mailto:hello@example.com">Send Email</a>` },
      },
      {
        type: 'code',
        label: 'tel.html',
        language: 'html',
        source: `<a href="tel:+1234567890">Call Us</a>`,
        run: { mode: 'web', html: `<a href="tel:+1234567890">Call Us</a>` },
      },
      { type: 'h3', text: 'Styling Links (Default Behavior)' },
      {
        type: 'list',
        items: [
          '**Normal**: Blue and underlined',
          '**Visited**: Purple',
          '**Hover**: Changes color when mouse is over it',
          '**Active**: Red while clicking',
        ],
      },
      { type: 'p', text: 'These styles can be changed with CSS later.' },
    ],
    sandbox: {
      title: 'Test Anchor Links',
      description: 'Click any link below — external navigation logs safely inside the Console tab, while #contact jumps inside the preview.',
      mode: 'web',
      html: `<nav>
  <a href="https://www.example.com">Visit Example</a> |
  <a href="https://www.google.com" target="_blank">Open Google</a> |
  <a href="about.html">About Us</a> |
  <a href="#contact">Go to Contact</a>
</nav>
<p style="margin-top:16px;">
  <a href="mailto:hello@example.com">Send Email</a> ·
  <a href="tel:+1234567890">Call Us</a>
</p>
<div style="height:240px;"></div>
<h2 id="contact">Contact Section</h2>
<p>Section anchor reached!</p>`,
    },
  },
  {
    slug: 'images-in-html',
    order: 7,
    part: 'html',
    title: 'Images in HTML',
    pages: 'pp. 17–18',
    summary: 'Display local and online images with the self-closing <img> tag, src, accessible alt text, width, and height.',
    relatedDays: [3],
    blocks: [
      { type: 'h3', text: 'Adding Images' },
      { type: 'p', text: 'Use the `<img>` tag to display images in HTML. It is a **self-closing tag**, meaning it doesn’t need a closing `</img>`.' },
      { type: 'h4', text: 'Basic Syntax:' },
      {
        type: 'code',
        label: 'img-syntax.html',
        language: 'html',
        source: `<img src="image.jpg" alt="Description of image">`,
      },
      {
        type: 'list',
        items: [
          '`src` (source): The path or URL to the image file.',
          '`alt` (alternative text): Text shown if the image doesn’t load, also used by screen readers.',
        ],
      },
      { type: 'h3', text: 'Example with Local Image' },
      {
        type: 'code',
        label: 'local-img.html',
        language: 'html',
        source: `<img src="my-photo.jpg" alt="My Photo">`,
        explanation: 'Assumes `my-photo.jpg` is in the same folder as your HTML file.',
      },
      { type: 'h3', text: 'Example with Online Image' },
      {
        type: 'code',
        label: 'online-img.html',
        language: 'html',
        source: `<img src="https://example.com/image.png" alt="Online Image">`,
      },
      { type: 'h3', text: 'Image Size: Width and Height' },
      { type: 'p', text: 'You can set the size of the image using `width` and `height` attributes.' },
      {
        type: 'code',
        label: 'sized-img.html',
        language: 'html',
        source: `<img src="pic.jpg" alt="Sample" width="200" height="150">`,
      },
      { type: 'p', text: 'You can also use CSS later for better control.' },
      {
        type: 'tip',
        items: [
          'Always include the `alt` text for accessibility.',
          'Use proper image sizes to improve page loading speed.',
          'Avoid stretching images using incorrect width/height ratios.',
        ],
      },
    ],
    sandbox: {
      title: 'Test <img> Sizing & Alt Text',
      description: 'The first image uses an inline SVG data URI so it always renders offline; the second demonstrates alt fallback text.',
      mode: 'web',
      html: `<h3>Loaded Image (width=200, height=120)</h3>
<img
  src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='120'%3E%3Crect width='200' height='120' rx='10' fill='%23235beb'/%3E%3Ctext x='100' y='66' font-family='Arial' font-size='18' fill='white' text-anchor='middle'%3EHTML5 Image%3C/text%3E%3C/svg%3E"
  alt="Blue banner reading HTML5 Image"
  width="200"
  height="120"
>

<h3>Broken Path Fallback (shows alt text)</h3>
<img src="my-photo.jpg" alt="My Photo — fallback shown when file is missing">`,
    },
  },
  {
    slug: 'lists-in-html',
    order: 8,
    part: 'html',
    title: 'Lists in HTML',
    pages: 'pp. 19–21',
    summary: 'Create bulleted unordered lists (<ul>), numbered ordered lists (<ol>), description lists (<dl>/<dt>/<dd>), and nested lists.',
    relatedDays: [3],
    blocks: [
      { type: 'h3', text: 'Types of Lists' },
      { type: 'p', text: 'HTML supports three main types of lists:' },
      {
        type: 'list',
        ordered: true,
        items: [
          '**Unordered List** – Bulleted list',
          '**Ordered List** – Numbered list',
          '**Description List** – List of terms and their descriptions',
        ],
      },
      { type: 'h3', text: 'Unordered List' },
      { type: 'p', text: 'Use the `<ul>` tag for unordered lists. Each item goes inside an `<li>` tag.' },
      {
        type: 'code',
        label: 'ul.html',
        language: 'html',
        source: `<ul>
  <li>Apples</li>
  <li>Bananas</li>
  <li>Oranges</li>
</ul>`,
        output: '• Apples\n• Bananas\n• Oranges',
        run: {
          mode: 'web',
          html: `<ul>
  <li>Apples</li>
  <li>Bananas</li>
  <li>Oranges</li>
</ul>`,
        },
      },
      { type: 'h3', text: 'Ordered List' },
      { type: 'p', text: 'Use the `<ol>` tag for ordered lists.' },
      {
        type: 'code',
        label: 'ol.html',
        language: 'html',
        source: `<ol>
  <li>Wake up</li>
  <li>Brush teeth</li>
  <li>Go to work</li>
</ol>`,
        output: '1. Wake up\n2. Brush teeth\n3. Go to work',
        run: {
          mode: 'web',
          html: `<ol>
  <li>Wake up</li>
  <li>Brush teeth</li>
  <li>Go to work</li>
</ol>`,
        },
      },
      { type: 'h3', text: 'Description List' },
      { type: 'p', text: 'Use the `<dl>` tag for description lists. Terms go inside `<dt>`, and descriptions go inside `<dd>`.' },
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
        run: {
          mode: 'web',
          html: `<dl>
  <dt><strong>HTML</strong></dt>
  <dd>A markup language for creating web pages.</dd>

  <dt><strong>CSS</strong></dt>
  <dd>Used for styling HTML pages.</dd>
</dl>`,
        },
      },
      { type: 'h3', text: 'Nesting Lists' },
      { type: 'p', text: 'You can put one list inside another.' },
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
        run: {
          mode: 'web',
          html: `<ul>
  <li>Fruits
    <ul>
      <li>Apple</li>
      <li>Mango</li>
    </ul>
  </li>
  <li>Vegetables</li>
</ul>`,
        },
      },
      {
        type: 'tip',
        items: [
          'Use unordered lists for things without order (like a shopping list).',
          'Use ordered lists when the **sequence** matters.',
          'Use description lists for definitions or Q&A-style content.',
        ],
      },
    ],
    sandbox: {
      title: 'All Three HTML List Types',
      description: 'Edit items, add a nested <ol>, or define JavaScript inside the <dl>.',
      mode: 'web',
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
  <dt>HTML</dt>
  <dd>A markup language for creating web pages.</dd>
  <dt>CSS</dt>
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
    },
  },
  {
    slug: 'tables-in-html',
    order: 9,
    part: 'html',
    title: 'Tables in HTML',
    pages: 'pp. 22–24',
    summary: 'Display tabular data with <table>, <tr>, <th>, <td>, borders, colspan, and rowspan.',
    relatedDays: [3],
    blocks: [
      { type: 'h3', text: 'Creating Tables' },
      { type: 'p', text: 'Use the `<table>` tag to create tables. Inside a table, use:' },
      {
        type: 'list',
        items: ['`<tr>` for table rows', '`<td>` for table data (cells)', '`<th>` for table headers'],
      },
      { type: 'h3', text: 'Basic Table Example' },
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
        run: {
          mode: 'web',
          html: `<table border="1" cellpadding="8">
  <tr><th>Name</th><th>Age</th></tr>
  <tr><td>Alice</td><td>24</td></tr>
  <tr><td>Bob</td><td>30</td></tr>
</table>`,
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
      { type: 'p', text: 'By default, tables have no border. Use the `border` attribute to add one.' },
      {
        type: 'code',
        label: 'border.html',
        language: 'html',
        source: `<table border="1">
  ...
</table>`,
      },
      { type: 'h3', text: 'Table Headings vs Data' },
      {
        type: 'list',
        items: ['`<th>` is usually bold and centered.', '`<td>` is regular table data.'],
      },
      { type: 'h3', text: 'Spanning Columns and Rows' },
      { type: 'p', text: 'Use `colspan` and `rowspan` to merge cells.' },
      { type: 'h4', text: 'Column Span Example:' },
      {
        type: 'code',
        label: 'colspan.html',
        language: 'html',
        source: `<tr>
  <th colspan="2">Employee Details</th>
</tr>`,
      },
      { type: 'h4', text: 'Row Span Example:' },
      {
        type: 'code',
        label: 'rowspan.html',
        language: 'html',
        source: `<tr>
  <td rowspan="2">John</td>
  <td>Manager</td>
</tr>
<tr>
  <td>IT Department</td>
</tr>`,
      },
      {
        type: 'tip',
        items: [
          'Keep your tables organized and easy to read.',
          'Use headers (`<th>`) for important rows or columns.',
          'Avoid very complex tables for layout—use CSS for page design.',
        ],
      },
    ],
    sandbox: {
      title: 'HTML Table with colspan & rowspan',
      description: 'Experiment with merging cells using colspan and rowspan.',
      mode: 'web',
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
    },
  },
]

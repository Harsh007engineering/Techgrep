import type { HandbookChapter } from '../types'

export const htmlPart2: HandbookChapter[] = [
  {
    slug: 'html-forms-inputs-labels-buttons',
    order: 10,
    part: 'html',
    title: 'HTML Forms: Inputs, Labels, and Buttons',
    pages: 'pp. 25–27',
    summary: 'Collect user data with <form>, text/email/password inputs, accessible <label for> elements, placeholders, and submit buttons.',
    relatedDays: [4],
    blocks: [
      { type: 'h3', text: 'What is a Form?' },
      { type: 'p', text: 'Forms allow users to **input data** and send it to a server. Use the `<form>` tag to create a form.' },
      {
        type: 'code',
        label: 'form.html',
        language: 'html',
        source: `<form>
  <!-- form elements go here -->
</form>`,
      },
      { type: 'h3', text: 'Text Input Field' },
      { type: 'p', text: 'Use `<input type="text">` to get a single line of text from the user.' },
      {
        type: 'code',
        label: 'text-input.html',
        language: 'html',
        source: `<form>
  <label for="name">Name:</label>
  <input type="text" id="name" name="name">
</form>`,
        run: {
          mode: 'web',
          html: `<form>\n  <label for="name">Name:</label>\n  <input type="text" id="name" name="name">\n</form>`,
        },
      },
      {
        type: 'list',
        items: [
          '`<label>` is used to describe the input.',
          'The `for` attribute should match the input’s `id`.',
        ],
      },
      { type: 'h3', text: 'Password Field' },
      {
        type: 'code',
        label: 'password.html',
        language: 'html',
        source: `<label for="password">Password:</label>
<input type="password" id="password" name="password">`,
      },
      { type: 'p', text: 'This hides the characters as you type.' },
      { type: 'h3', text: 'Submit Button' },
      { type: 'p', text: 'Use `type="submit"` to create a button that submits the form.' },
      {
        type: 'code',
        label: 'submit.html',
        language: 'html',
        source: `<input type="submit" value="Submit">`,
      },
      { type: 'h3', text: 'Placeholder Text' },
      { type: 'p', text: 'You can show a hint inside the input using the `placeholder` attribute.' },
      {
        type: 'code',
        label: 'placeholder.html',
        language: 'html',
        source: `<input type="text" placeholder="Enter your name">`,
      },
      { type: 'h3', text: 'Complete Example' },
      {
        type: 'code',
        label: 'login-form.html',
        language: 'html',
        source: `<form>
  <label for="email">Email:</label>
  <input type="email" id="email" name="email" placeholder="you@example.com"><br><br>

  <label for="pass">Password:</label>
  <input type="password" id="pass" name="pass"><br><br>

  <input type="submit" value="Login">
</form>`,
        run: {
          mode: 'web',
          html: `<form>
  <label for="email">Email:</label>
  <input type="email" id="email" name="email" placeholder="you@example.com"><br><br>

  <label for="pass">Password:</label>
  <input type="password" id="pass" name="pass"><br><br>

  <input type="submit" value="Login">
</form>`,
        },
      },
      {
        type: 'tip',
        items: [
          'Always label your inputs for better accessibility.',
          'Use `name` attributes if the form is going to submit data.',
          'You’ll learn more input types in the next lesson.',
        ],
      },
    ],
    sandbox: {
      title: 'Interactive Login Form',
      description: 'Fill out the form and click Login — open the Console tab to inspect the submitted FormData!',
      mode: 'web',
      html: `<form>
  <label for="email">Email:</label>
  <input type="email" id="email" name="email" placeholder="you@example.com" required><br><br>

  <label for="pass">Password:</label>
  <input type="password" id="pass" name="pass" required><br><br>

  <input type="submit" value="Login">
</form>`,
    },
  },
  {
    slug: 'form-elements-radio-checkbox-select-textarea',
    order: 11,
    part: 'html',
    title: 'Form Elements: Radio, Checkbox, Select, Textarea',
    pages: 'pp. 28–29',
    summary: 'Handle single choices, multiple selections, dropdown menus, and multiline messages in HTML forms.',
    relatedDays: [4],
    blocks: [
      { type: 'h3', text: 'Radio Buttons' },
      { type: 'p', text: 'Use radio buttons when users need to **select only one** option from a group.' },
      {
        type: 'code',
        label: 'radio.html',
        language: 'html',
        source: `<p>Choose your gender:</p>
<input type="radio" id="male" name="gender" value="male">
<label for="male">Male</label><br>

<input type="radio" id="female" name="gender" value="female">
<label for="female">Female</label>`,
        run: {
          mode: 'web',
          html: `<form>
  <p>Choose your gender:</p>
  <input type="radio" id="male" name="gender" value="male">
  <label for="male">Male</label><br>
  <input type="radio" id="female" name="gender" value="female">
  <label for="female">Female</label><br><br>
  <button type="submit">Submit</button>
</form>`,
        },
      },
      {
        type: 'list',
        items: [
          'All radio buttons in a group should have the **same `name`**.',
          'Only one option can be selected.',
        ],
      },
      { type: 'h3', text: 'Checkboxes' },
      { type: 'p', text: 'Use checkboxes when users can **select multiple** options.' },
      {
        type: 'code',
        label: 'checkbox.html',
        language: 'html',
        source: `<p>Select your hobbies:</p>
<input type="checkbox" id="reading" name="hobby" value="reading">
<label for="reading">Reading</label><br>

<input type="checkbox" id="sports" name="hobby" value="sports">
<label for="sports">Sports</label><br>

<input type="checkbox" id="music" name="hobby" value="music">
<label for="music">Music</label>`,
      },
      { type: 'h3', text: 'Dropdown List (Select Menu)' },
      { type: 'p', text: 'Use the `<select>` tag with `<option>` to let users pick one option from a dropdown.' },
      {
        type: 'code',
        label: 'select.html',
        language: 'html',
        source: `<label for="city">Choose a city:</label>
<select id="city" name="city">
  <option value="delhi">Delhi</option>
  <option value="mumbai">Mumbai</option>
  <option value="bangalore">Bangalore</option>
</select>`,
      },
      { type: 'h3', text: 'Textarea (Multiline Input)' },
      { type: 'p', text: 'Use the `<textarea>` tag to let users type multiple lines of text.' },
      {
        type: 'code',
        label: 'textarea.html',
        language: 'html',
        source: `<label for="message">Your Message:</label><br>
<textarea id="message" name="message" rows="4" cols="30"></textarea>`,
      },
      {
        type: 'tip',
        items: [
          'Use radio buttons for single choice questions.',
          'Use checkboxes for multiple selections.',
          'Use `select` for compact dropdowns.',
          'Use `textarea` for longer user input like comments or messages.',
        ],
      },
    ],
    sandbox: {
      title: 'All Form Controls Combined',
      description: 'Pick options, write a message, submit the form, and check the Console tab to see every submitted field!',
      mode: 'web',
      html: `<form>
  <p><strong>Choose your gender:</strong></p>
  <input type="radio" id="male" name="gender" value="male">
  <label for="male">Male</label>
  <input type="radio" id="female" name="gender" value="female">
  <label for="female">Female</label>

  <p><strong>Select your hobbies:</strong></p>
  <input type="checkbox" id="reading" name="hobby" value="reading">
  <label for="reading">Reading</label><br>
  <input type="checkbox" id="sports" name="hobby" value="sports">
  <label for="sports">Sports</label><br>
  <input type="checkbox" id="music" name="hobby" value="music">
  <label for="music">Music</label>

  <p>
    <label for="city"><strong>Choose a city:</strong></label>
    <select id="city" name="city">
      <option value="delhi">Delhi</option>
      <option value="mumbai">Mumbai</option>
      <option value="bangalore">Bangalore</option>
    </select>
  </p>

  <p>
    <label for="message"><strong>Your Message:</strong></label><br>
    <textarea id="message" name="message" rows="4" cols="30"></textarea>
  </p>

  <button type="submit">Send Form</button>
</form>`,
    },
  },
  {
    slug: 'html5-semantic-tags',
    order: 12,
    part: 'html',
    title: 'HTML5 Semantic Tags',
    pages: 'pp. 30–33',
    summary: 'Master inline vs block elements and build meaningful, accessible page layouts using header, nav, main, section, article, aside, and footer.',
    relatedDays: [5],
    blocks: [
      { type: 'h3', text: 'Inline vs Block Elements in HTML' },
      { type: 'p', text: 'In HTML, elements are broadly categorized as **inline** or **block** based on how they behave in the document flow.' },
      { type: 'h4', text: 'Block Elements' },
      {
        type: 'list',
        items: [
          'Start on a **new line**.',
          'Take up the **full width** available.',
          'Can contain other block and inline elements.',
        ],
      },
      { type: 'p', text: 'Common Block Elements: `<div>`, `<p>`, `<h1>` to `<h6>`, `<section>`, `<article>`, `<ul>`, `<ol>`, `<li>`.' },
      {
        type: 'code',
        label: 'block.html',
        language: 'html',
        source: `<div>
  <h2>This is a heading</h2>
  <p>This is a paragraph inside a div.</p>
</div>`,
      },
      { type: 'h4', text: 'Inline Elements' },
      {
        type: 'list',
        items: [
          'Do **not** start on a new line.',
          'Only take up as much **width as necessary**.',
          'Usually used to style small portions of content within block elements.',
        ],
      },
      { type: 'p', text: 'Common Inline Elements: `<span>`, `<a>`, `<strong>`, `<em>`, `<img>`, `<code>`.' },
      {
        type: 'code',
        label: 'inline.html',
        language: 'html',
        source: `<p>This is a <strong>bold</strong> word and <a href="#">this is a link</a>.</p>`,
      },
      {
        type: 'table',
        columns: ['Feature', 'Block Elements', 'Inline Elements'],
        rows: [
          ['New Line', 'Yes', 'No'],
          ['Width', 'Full width', 'Width of content only'],
          ['Nesting', 'Can contain any elements', 'Only other inline elements'],
        ],
      },
      { type: 'h3', text: 'What Are Semantic Tags?' },
      { type: 'p', text: 'Semantic tags clearly describe the **meaning** of the content they contain. They help both developers and browsers understand the structure of the page.' },
      {
        type: 'list',
        items: [
          '`<div>` says nothing about its content.',
          '`<header>` clearly means it’s a page or section header.',
        ],
      },
      { type: 'h3', text: 'Common Semantic Tags' },
      {
        type: 'table',
        columns: ['Tag', 'Purpose'],
        rows: [
          ['`<header>`', 'Top section of a page or section'],
          ['`<nav>`', 'Navigation links'],
          ['`<main>`', 'Main content of the page'],
          ['`<section>`', 'A standalone section'],
          ['`<article>`', 'Self-contained content like a blog'],
          ['`<aside>`', 'Sidebar or extra info'],
          ['`<footer>`', 'Bottom section of a page or section'],
        ],
      },
      { type: 'h3', text: 'Example Usage' },
      {
        type: 'code',
        label: 'semantic.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <title>Semantic Page</title>
  </head>
  <body>
    <header>
      <h1>My Website</h1>
    </header>

    <nav>
      <a href="#">Home</a> |
      <a href="#">About</a> |
      <a href="#">Contact</a>
    </nav>

    <main>
      <section>
        <h2>Welcome</h2>
        <p>This is the welcome section.</p>
      </section>

      <article>
        <h2>Blog Post</h2>
        <p>This is a blog post inside an article tag.</p>
      </article>
    </main>

    <aside>
      <p>This is a sidebar with related links.</p>
    </aside>

    <footer>
      <p>Copyright © 2025</p>
    </footer>
  </body>
</html>`,
        run: {
          mode: 'web',
          html: `<header><h1>My Website</h1></header>
<nav><a href="#">Home</a> | <a href="#">About</a> | <a href="#">Contact</a></nav>
<main>
  <section><h2>Welcome</h2><p>This is the welcome section.</p></section>
  <article><h2>Blog Post</h2><p>This is a blog post inside an article tag.</p></article>
</main>
<aside><p>This is a sidebar with related links.</p></aside>
<footer><p>Copyright &copy; 2025</p></footer>`,
          css: `header, nav, main, aside, footer { padding: 10px 12px; margin-bottom: 8px; border-radius: 6px; border: 1px solid #d6dbe3; }
header { background: #eef4ff; }
aside { background: #f3f5f8; }
footer { font-size: 13px; color: #636d7e; }`,
        },
      },
      {
        type: 'tip',
        items: [
          'Semantic tags improve accessibility and SEO.',
          'Use them instead of generic `<div>` and `<span>` wherever possible.',
        ],
      },
    ],
    sandbox: {
      title: 'Semantic Page Layout',
      description: 'Inspect how header, nav, main, section, article, aside, and footer structure the page.',
      mode: 'web',
      html: `<header><h1>My Website</h1></header>
<nav><a href="#">Home</a> | <a href="#">About</a> | <a href="#">Contact</a></nav>
<main>
  <section><h2>Welcome</h2><p>This is the welcome section.</p></section>
  <article><h2>Blog Post</h2><p>This is a blog post inside an article tag.</p></article>
</main>
<aside><p>This is a sidebar with related links.</p></aside>
<footer><p>Copyright &copy; 2025</p></footer>`,
      css: `header, nav, section, article, aside, footer { padding: 10px 12px; margin: 6px 0; border-radius: 6px; border: 1px solid #d6dbe3; }
header { background: #eef4ff; }
aside { background: #f3f5f8; }`,
    },
  },
  {
    slug: 'html-entities-and-special-characters',
    order: 13,
    part: 'html',
    title: 'HTML Entities and Special Characters',
    pages: 'pp. 34–35',
    summary: 'Display reserved characters like <, >, &, quotes, currency symbols, arrows, and non-breaking spaces safely.',
    relatedDays: [2, 3],
    blocks: [
      { type: 'h3', text: 'What Are HTML Entities?' },
      { type: 'p', text: 'Some characters have special meaning in HTML (like `<`, `>`, `&`). To display these characters on a webpage, you need to use **HTML entities**. An entity starts with `&` and ends with `;`.' },
      { type: 'h3', text: 'Common HTML Entities' },
      {
        type: 'table',
        columns: ['Character', 'Entity Code', 'Description'],
        rows: [
          ['`<`', '`&lt;`', 'Less than'],
          ['`>`', '`&gt;`', 'Greater than'],
          ['`&`', '`&amp;`', 'Ampersand'],
          ['`"`', '`&quot;`', 'Double quote'],
          ['`\'`', '`&apos;`', 'Single quote'],
          ['`©`', '`&copy;`', 'Copyright symbol'],
          ['`®`', '`&reg;`', 'Registered symbol'],
          ['`₹`', '`&#8377;`', 'Indian Rupee sign'],
          ['`→`', '`&rarr;`', 'Right arrow'],
        ],
      },
      { type: 'h3', text: 'Example' },
      {
        type: 'code',
        label: 'entities.html',
        language: 'html',
        source: `<p>5 &lt; 10</p>
<p>Use &amp; to join strings</p>
<p>Price: &#8377;499</p>`,
        output: '5 < 10\nUse & to join strings\nPrice: ₹499',
        run: {
          mode: 'web',
          html: `<p>5 &lt; 10</p>\n<p>Use &amp; to join strings</p>\n<p>Price: &#8377;499</p>`,
        },
      },
      { type: 'h3', text: 'Non-Breaking Space' },
      { type: 'p', text: 'Use `&nbsp;` to add extra space that the browser won’t collapse.' },
      {
        type: 'code',
        label: 'nbsp.html',
        language: 'html',
        source: `<p>Hello&nbsp;&nbsp;&nbsp;World</p>`,
        run: { mode: 'web', html: `<p>Hello&nbsp;&nbsp;&nbsp;World</p>` },
      },
      {
        type: 'tip',
        items: [
          'Use entities when you want to **show special characters** as text.',
          'HTML automatically converts most symbols when needed, but using entities ensures correct display.',
        ],
      },
    ],
    sandbox: {
      title: 'Test HTML Entities Live',
      description: 'Try displaying <h1> as text using &lt;h1&gt; or add &copy;, &reg;, and &rarr;.',
      mode: 'web',
      html: `<p>5 &lt; 10 &amp; 10 &gt; 5</p>
<p>Price: &#8377;499</p>
<p>Hello&nbsp;&nbsp;&nbsp;World</p>
<p>&copy; 2025 Brand&reg; &rarr; Learn HTML</p>`,
    },
  },
  {
    slug: 'audio-and-video-embedding',
    order: 14,
    part: 'html',
    title: 'Audio and Video Embedding in HTML',
    pages: 'pp. 36–38',
    summary: 'Add sound and video with <audio>, <video>, controls, multiple <source> MIME types, and browser fallback text.',
    relatedDays: [5],
    blocks: [
      { type: 'h3', text: 'Embedding Audio' },
      { type: 'p', text: 'Use the `<audio>` tag to add sound or music to your webpage.' },
      {
        type: 'code',
        label: 'audio.html',
        language: 'html',
        source: `<audio controls>
  <source src="audio.mp3" type="audio/mpeg">
  Your browser does not support the audio element.
</audio>`,
      },
      {
        type: 'list',
        items: [
          '`controls` adds play, pause, and volume controls.',
          'The `<source>` tag specifies the audio file and type.',
        ],
      },
      { type: 'h3', text: 'Audio Formats' },
      {
        type: 'table',
        columns: ['Format', 'MIME Type'],
        rows: [
          ['MP3', '`audio/mpeg`'],
          ['OGG', '`audio/ogg`'],
          ['WAV', '`audio/wav`'],
        ],
      },
      { type: 'p', text: 'To support all browsers, you can include multiple sources:' },
      {
        type: 'code',
        label: 'multi-audio.html',
        language: 'html',
        source: `<audio controls>
  <source src="audio.mp3" type="audio/mpeg">
  <source src="audio.ogg" type="audio/ogg">
</audio>`,
      },
      { type: 'h3', text: 'Embedding Video' },
      { type: 'p', text: 'Use the `<video>` tag to add videos to your page.' },
      {
        type: 'code',
        label: 'video.html',
        language: 'html',
        source: `<video width="320" height="240" controls>
  <source src="video.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>`,
      },
      {
        type: 'list',
        items: ['`width` and `height` control the video size.', '`controls` adds playback controls.'],
      },
      { type: 'h3', text: 'Video Formats' },
      {
        type: 'table',
        columns: ['Format', 'MIME Type'],
        rows: [
          ['MP4', '`video/mp4`'],
          ['WebM', '`video/webm`'],
          ['OGG', '`video/ogg`'],
        ],
      },
      { type: 'p', text: 'You can include multiple sources to ensure browser compatibility:' },
      {
        type: 'code',
        label: 'multi-video.html',
        language: 'html',
        source: `<video controls>
  <source src="movie.mp4" type="video/mp4">
  <source src="movie.ogg" type="video/ogg">
</video>`,
      },
      {
        type: 'tip',
        items: [
          'Always provide `controls` so users can interact with media.',
          'Use multiple formats for broader browser support.',
          'Include fallback text for unsupported browsers.',
        ],
      },
    ],
    sandbox: {
      title: 'Audio & Video Controls Preview',
      description: 'See how native browser audio and video players render (point src to your own local .mp3/.mp4 files when building locally).',
      mode: 'web',
      html: `<h3>Audio Element</h3>
<audio controls>
  <source src="audio.mp3" type="audio/mpeg">
  <source src="audio.ogg" type="audio/ogg">
  Your browser does not support the audio element.
</audio>

<h3>Video Element</h3>
<video width="320" height="180" controls>
  <source src="video.mp4" type="video/mp4">
  <source src="video.ogg" type="video/ogg">
  Your browser does not support the video tag.
</video>`,
    },
  },
  {
    slug: 'iframes-and-embedding-content',
    order: 15,
    part: 'html',
    title: 'IFrames and Embedding Content',
    pages: 'pp. 39–40',
    summary: 'Embed external websites, maps, and YouTube videos using <iframe>, plus lazy loading and X-Frame-Options security.',
    relatedDays: [5],
    blocks: [
      { type: 'h3', text: 'What is an IFrame?' },
      { type: 'p', text: 'An `<iframe>` (inline frame) is used to embed another webpage or external content inside your HTML page.' },
      { type: 'h3', text: 'Basic Syntax' },
      {
        type: 'code',
        label: 'iframe.html',
        language: 'html',
        source: `<iframe src="https://example.com" width="600" height="400"></iframe>`,
      },
      {
        type: 'list',
        items: ['`src` specifies the URL of the page to embed.', '`width` and `height` set the size of the frame.'],
      },
      { type: 'h3', text: 'Example: Embed a Website' },
      {
        type: 'code',
        label: 'wiki-iframe.html',
        language: 'html',
        source: `<iframe src="https://www.wikipedia.org" width="800" height="500"></iframe>`,
      },
      { type: 'h3', text: 'Example: Embed a YouTube Video' },
      { type: 'p', text: 'YouTube provides embed code for each video.' },
      {
        type: 'code',
        label: 'youtube.html',
        language: 'html',
        source: `<iframe width="560" height="315"
  src="https://www.youtube.com/embed/dQw4w9WgXcQ"
  frameborder="0"
  allowfullscreen>
</iframe>`,
      },
      { type: 'h3', text: 'Attributes' },
      {
        type: 'table',
        columns: ['Attribute', 'Description'],
        rows: [
          ['`src`', 'URL of the page or content'],
          ['`width`, `height`', 'Size of the iframe'],
          ['`frameborder`', 'Border of the frame (0 = none)'],
          ['`allowfullscreen`', 'Allows video to go full screen'],
          ['`loading="lazy"`', 'Delays loading until iframe is visible'],
        ],
      },
      {
        type: 'note',
        label: 'Security Note',
        text: 'Some websites may **block iframe embedding** for security reasons using headers like `X-Frame-Options`.',
      },
      {
        type: 'tip',
        items: [
          'Use `<iframe>` to embed maps, videos, forms, and external tools.',
          'Always set appropriate width and height for better layout control.',
        ],
      },
    ],
    sandbox: {
      title: 'IFrame Preview with Inline srcdoc',
      description: 'Test an embedded frame safely offline using srcdoc (external sites may block embedding with X-Frame-Options).',
      mode: 'web',
      html: `<h3>Embedded Frame</h3>
<iframe
  title="Mini embedded card"
  width="100%"
  height="140"
  loading="lazy"
  style="border: 1px solid #d6dbe3; border-radius: 8px;"
  srcdoc="<body style='font-family:sans-serif;padding:16px;background:#eef4ff;'><h2>Hello from inside an &lt;iframe&gt;!</h2><p>This embedded document lives inside the outer HTML page.</p></body>"
></iframe>`,
    },
  },
  {
    slug: 'meta-tags-and-seo-basics',
    order: 16,
    part: 'html',
    title: 'Using Meta Tags and SEO Basics',
    pages: 'pp. 41–43',
    summary: 'Configure character encoding, mobile viewport, descriptions, authors, redirects, and foundational SEO inside <head>.',
    relatedDays: [5],
    blocks: [
      { type: 'h3', text: 'What Are Meta Tags?' },
      { type: 'p', text: 'Meta tags provide **information about the webpage** to browsers and search engines. They go inside the `<head>` section and do not appear on the page itself.' },
      { type: 'h3', text: 'Common Meta Tags' },
      { type: 'h4', text: '1. Charset' },
      {
        type: 'code',
        label: 'charset.html',
        language: 'html',
        source: `<meta charset="UTF-8">`,
      },
      { type: 'list', items: ['Defines the character encoding.', 'UTF-8 covers most characters in all languages.'] },
      { type: 'h4', text: '2. Viewport (Mobile Responsiveness)' },
      {
        type: 'code',
        label: 'viewport.html',
        language: 'html',
        source: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`,
      },
      { type: 'list', items: ['Makes your website mobile-friendly.', 'Tells the browser to match the screen’s width.'] },
      { type: 'h4', text: '3. Page Description' },
      {
        type: 'code',
        label: 'description.html',
        language: 'html',
        source: `<meta name="description" content="Learn HTML from scratch with simple examples.">`,
      },
      { type: 'list', items: ['Summarizes the page content.', 'Often shown in search engine results.'] },
      { type: 'h4', text: '4. Keywords (Less important today)' },
      {
        type: 'code',
        label: 'keywords.html',
        language: 'html',
        source: `<meta name="keywords" content="HTML, web development, coding">`,
      },
      { type: 'list', items: ['List of keywords related to your page.', 'Not heavily used by modern search engines.'] },
      { type: 'h4', text: '5. Author' },
      {
        type: 'code',
        label: 'author.html',
        language: 'html',
        source: `<meta name="author" content="Your Name">`,
      },
      { type: 'list', items: ['Specifies the name of the content creator.'] },
      { type: 'h4', text: '6. Refresh / Redirect (Optional)' },
      {
        type: 'code',
        label: 'refresh.html',
        language: 'html',
        source: `<meta http-equiv="refresh" content="5; url=https://example.com">`,
      },
      { type: 'list', items: ['Redirects the page after 5 seconds.'] },
      { type: 'h3', text: 'SEO Basics' },
      {
        type: 'list',
        items: [
          'Use meaningful page titles with the `<title>` tag.',
          'Include a clear meta description.',
          'Structure content using headings (`<h1>`, `<h2>`, etc.).',
          'Use semantic tags to describe content.',
          'Make sure the page loads fast and works well on mobile.',
        ],
      },
      { type: 'h3', text: 'Example Head Section' },
      {
        type: 'code',
        label: 'head.html',
        language: 'html',
        source: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Simple HTML tutorial for beginners.">
  <meta name="author" content="John Doe">
  <title>Learn HTML</title>
</head>`,
      },
      {
        type: 'tip',
        items: [
          'Good meta tags improve search visibility and user experience.',
          'Always include the viewport meta tag for mobile responsiveness.',
        ],
      },
    ],
    sandbox: {
      title: 'Inspect <head> Meta Tags with JS',
      description: 'Run this page and check the Console tab to see every <meta> tag parsed from document.head!',
      mode: 'web',
      html: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Simple HTML tutorial for beginners.">
  <meta name="author" content="John Doe">
  <title>Learn HTML</title>
</head>
<body>
  <h1>SEO &amp; Meta Tags Demo</h1>
  <p>Meta tags are invisible on screen — open the <strong>Console</strong> tab to inspect them!</p>
</body>
</html>`,
      js: `console.log("Title:", document.title);
document.querySelectorAll("meta").forEach((m) => {
  if (m.name) console.log(m.name + ":", m.content);
});`,
    },
  },
  {
    slug: 'internal-vs-external-links',
    order: 17,
    part: 'html',
    title: 'Internal vs External Links',
    pages: 'pp. 44–46',
    summary: 'Compare internal navigation, in-page section jumps, external URLs, and safe new-tab links with rel="noopener noreferrer".',
    relatedDays: [3],
    blocks: [
      { type: 'h3', text: 'Internal Links' },
      { type: 'p', text: 'Internal links connect one page of your website to another. They help users **navigate** within your site.' },
      {
        type: 'code',
        label: 'internal.html',
        language: 'html',
        source: `<a href="about.html">About Us</a>`,
      },
      { type: 'p', text: 'This opens the `about.html` page located in the same folder.' },
      { type: 'h3', text: 'Linking to a Section on the Same Page' },
      { type: 'p', text: 'Use `#id` to jump to a specific section.' },
      {
        type: 'code',
        label: 'section-jump.html',
        language: 'html',
        source: `<a href="#contact">Go to Contact Section</a>
...
<h2 id="contact">Contact Us</h2>`,
      },
      { type: 'h3', text: 'External Links' },
      { type: 'p', text: 'External links take the user to a **different website**.' },
      {
        type: 'code',
        label: 'external.html',
        language: 'html',
        source: `<a href="https://www.google.com">Visit Google</a>`,
      },
      { type: 'h3', text: 'Open External Links in a New Tab' },
      {
        type: 'code',
        label: 'external-tab.html',
        language: 'html',
        source: `<a href="https://www.example.com" target="_blank">Open Example</a>`,
      },
      { type: 'h3', text: 'Adding `rel="noopener noreferrer"` for Security' },
      { type: 'p', text: 'When using `target="_blank"`, it’s recommended to add `rel="noopener noreferrer"` to prevent security risks.' },
      {
        type: 'code',
        label: 'safe-link.html',
        language: 'html',
        source: `<a href="https://external.com" target="_blank" rel="noopener noreferrer">
  Visit External Site
</a>`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'table',
        columns: ['Link Type', 'Example'],
        rows: [
          ['Internal Link', '`href="about.html"`'],
          ['Section Jump', '`href="#section-id"`'],
          ['External Link', '`href="https://example.com"`'],
          ['New Tab + Safe', '`target="_blank" rel="noopener"`'],
        ],
      },
      {
        type: 'tip',
        items: [
          'Use internal links to connect your content and improve navigation.',
          'Use external links to reference useful outside resources.',
        ],
      },
    ],
    sandbox: {
      title: 'Compare Internal, Section & Safe External Links',
      description: 'Click any link and check the Console tab to inspect how the browser treats it.',
      mode: 'web',
      html: `<ul>
  <li><a href="about.html">Internal: About Us</a></li>
  <li><a href="#contact">Section Jump: Go to Contact Section</a></li>
  <li><a href="https://www.google.com">External: Visit Google</a></li>
  <li><a href="https://external.com" target="_blank" rel="noopener noreferrer">Safe New Tab: Visit External Site</a></li>
</ul>
<div style="height: 200px;"></div>
<h2 id="contact">Contact Us</h2>`,
    },
  },
  {
    slug: 'best-practices-clean-html',
    order: 18,
    part: 'html',
    title: 'Best Practices for Writing Clean HTML',
    pages: 'pp. 47–49',
    summary: 'Follow 10 essential habits for readable, accessible, valid, and maintainable HTML5 markup.',
    relatedDays: [5],
    blocks: [
      { type: 'h3', text: '1. Use Proper Indentation' },
      { type: 'p', text: 'Indent nested elements for better readability.' },
      {
        type: 'code',
        language: 'html',
        source: `<ul>
  <li>Item 1</li>
  <li>Item 2</li>
</ul>`,
      },
      { type: 'h3', text: '2. Always Close Your Tags' },
      { type: 'p', text: 'Even if some tags are optional, it’s best to close them properly.' },
      { type: 'code', language: 'html', source: `<p>This is correct.</p>` },
      { type: 'h3', text: '3. Use Meaningful Tag Structure' },
      { type: 'p', text: 'Use semantic tags like `<header>`, `<main>`, `<footer>` instead of relying only on `<div>`.' },
      { type: 'h3', text: '4. Include `alt` Text for Images' },
      { type: 'p', text: 'This improves accessibility and helps screen readers understand image content.' },
      { type: 'code', language: 'html', source: `<img src="photo.jpg" alt="A smiling person">` },
      { type: 'h3', text: '5. Use Lowercase for Tags and Attributes' },
      { type: 'p', text: 'HTML is not case-sensitive, but using lowercase is the standard.' },
      {
        type: 'code',
        language: 'html',
        source: `<!-- Good -->
<input type="text">

<!-- Avoid -->
<INPUT TYPE="TEXT">`,
      },
      { type: 'h3', text: '6. Organize Your Code' },
      { type: 'p', text: 'Keep your HTML structured by grouping related elements together. Use comments to separate sections.' },
      {
        type: 'code',
        language: 'html',
        source: `<!-- Navigation -->
<nav>...</nav>

<!-- Main Content -->
<main>...</main>`,
      },
      { type: 'h3', text: '7. Don’t Use Inline Styles (if possible)' },
      { type: 'p', text: 'Avoid putting CSS styles directly into HTML tags. Use external CSS files instead.' },
      {
        type: 'code',
        language: 'html',
        source: `<!-- Avoid -->
<p style="color: red;">Red text</p>

<!-- Prefer -->
<p class="red-text">Red text</p>`,
      },
      { type: 'h3', text: '8. Validate Your HTML' },
      { type: 'p', text: 'Use tools like **W3C HTML Validator** to check for errors in your code.' },
      { type: 'h3', text: '9. Keep File Names Simple and Clear' },
      { type: 'p', text: 'Use lowercase letters, dashes instead of spaces, and meaningful names.' },
      {
        type: 'code',
        language: 'text',
        source: `✔ about-us.html
✘ About Us!.html`,
      },
      { type: 'h3', text: '10. Comment Your Code (When Needed)' },
      { type: 'p', text: 'Use comments to explain complex sections or to label page areas.' },
      {
        type: 'code',
        language: 'html',
        source: `<!-- Contact Form -->
<form>...</form>`,
      },
      {
        type: 'note',
        label: 'Tip',
        text: 'Clean HTML is easier to read, debug, maintain, and scale as your website grows.',
      },
    ],
    sandbox: {
      title: 'Clean Semantic HTML Example',
      description: 'Compare external class-based styling with proper indentation, comments, and semantic tags.',
      mode: 'web',
      html: `<!-- Header -->
<header>
  <h1>Clean HTML Guide</h1>
</header>

<!-- Navigation -->
<nav>
  <a href="#intro">Intro</a> |
  <a href="#form">Contact</a>
</nav>

<!-- Main Content -->
<main id="intro">
  <p class="red-text">Styled with a CSS class instead of inline style!</p>
  <ul>
    <li>Item 1</li>
    <li>Item 2</li>
  </ul>
</main>

<!-- Contact Form -->
<form id="form">
  <label for="u">Your name:</label>
  <input id="u" type="text" placeholder="Enter your name">
  <button type="submit">Send</button>
</form>`,
      css: `.red-text { color: #b02a36; font-weight: 600; }
header { padding: 8px 12px; background: #eef4ff; border-radius: 6px; }
nav { margin: 8px 0; }`,
    },
  },
]

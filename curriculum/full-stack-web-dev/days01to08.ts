import type { Lesson } from '../../src/types'

export const days01to08: Lesson[] = [
  {
    day: 1,
    title: 'How the Web Works, Developer Tools & Your First Page',
    kind: 'Foundation',
    topics: ['Client-Server & DNS', 'HTTP Request/Response', 'HTML, CSS & JS Roles', 'VS Code & DevTools', 'First HTML Document'],
    minutes: 30,
    overview:
      "Welcome to Day 1! You do not need any coding background to start here—if you can type in a text file and open a web browser, you already have everything it takes. Today you will learn what actually happens behind the scenes when you visit a website, set up your workspace with free professional tools, and publish your very first HTML page on your own computer.",
    objectives: [
      'Explain how a browser uses DNS and HTTP requests and responses to fetch a web page from a server.',
      'Distinguish the distinct roles of HTML, CSS, and JavaScript in building any modern website.',
      'Create a clean project folder in VS Code and inspect pages using the Elements, Console, and Network tabs in DevTools.',
      'Write, save, and open a valid `index.html` document containing the essential HTML5 boilerplate.',
    ],
    prerequisites: 'None — start here! You only need a computer and a modern web browser.',
    sections: [
      {
        heading: 'What Happens When You Open a Website',
        body: [
          "Think of visiting a website like ordering lunch at a neighborhood cafe. You (the customer) sit at a table and ask for a specific dish; the waiter carries your request back to the kitchen; the kitchen prepares the meal and sends it back out on a tray. On the web, your browser (such as Chrome, Firefox, Edge, or Safari) is called the client, and the remote computer that stores the website's files is called the server.",
          "Before your browser can knock on a server's door, it needs a street address. Humans remember names like `example.com`, while computers route traffic using numeric IP addresses such as `93.184.216.34`. The DNS (Domain Name System) works like the internet's phonebook: your browser asks DNS which IP address matches the domain name, gets the number back, and then opens a connection to that server.",
          "Once connected, the browser and server talk using HTTP (Hypertext Transfer Protocol)—or its encrypted version, HTTPS, which adds a padlock to protect messages in transit. Every visit starts with an HTTP request asking for a file (like `/` for the homepage), and the server answers with an HTTP response containing a status code (such as `200 OK` when everything succeeds, or `404 Not Found` when the page is missing), metadata headers, and the page content itself.",
        ],
        table: {
          columns: ['Part', 'Cafe Analogy', 'Web Example'],
          rows: [
            ['Client', 'You reading the menu', 'Your web browser (Chrome, Firefox, Edge)'],
            ['DNS', 'Looking up the cafe street address', 'Translating `example.com` into an IP address'],
            ['HTTP Request', 'Handing your order slip to the kitchen', '`GET /index.html HTTP/1.1`'],
            ['HTTP Response', 'The tray returning with food and a receipt', '`200 OK` plus the HTML file text'],
          ],
        },
        code: {
          label: 'Simplified HTTP exchange',
          language: 'text',
          source:
            'REQUEST (browser -> server)\nGET /index.html HTTP/1.1\nHost: example.com\n\nRESPONSE (server -> browser)\nHTTP/1.1 200 OK\nContent-Type: text/html; charset=utf-8\n\n<!doctype html> ... (the page HTML arrives here)',
          explanation:
            "`GET` means 'please send me this resource.' The server replies with status `200 OK`, labels the contents as UTF-8 HTML with `Content-Type`, and attaches the actual file after a blank line.",
        },
      },
      {
        heading: 'The Web Trio: HTML, CSS, and JavaScript',
        body: [
          "Almost every website you have ever visited is delivered as three plain-text languages working side by side. Imagine building a house: first you put up the wooden framing, walls, doors, and roof so rooms have purpose; next you add paint, flooring, lighting, and furniture so the house looks inviting; finally you install electrical switches, plumbing, and garage openers so things respond when people use them.",
          "HTML (Hypertext Markup Language) is the structure and meaning—it marks headings, paragraphs, links, images, and forms. CSS (Cascading Style Sheets) is the presentation—colors, fonts, spacing, and where boxes sit on the screen. JavaScript is the behavior—opening a dropdown menu, checking a quiz answer, or loading fresh messages without refreshing the whole page.",
          "Keeping these three jobs separate makes websites much easier to read, update, and keep accessible. In Phase 1 you will focus purely on HTML and CSS until you can structure and lay out pages with confidence, and in Phase 2 you will bring in JavaScript to make them interactive.",
        ],
        points: [
          "HTML answers: 'What is this piece of content?' (a heading, a button, a photo).",
          "CSS answers: 'How should this content look and be arranged?' (navy text, rounded card, two columns).",
          "JavaScript answers: 'What should happen when the user acts?' (toggle dark mode, submit a search, update a counter).",
        ],
      },
      {
        heading: 'Setting Up VS Code, Folder Structure & Browser DevTools',
        body: [
          "You can technically write web pages in Notepad, but professionals use a code editor—a smart text editor that color-codes your tags, spots typos, and keeps your project files organized. Download Visual Studio Code (VS Code) (free on Windows, macOS, and Linux) alongside a modern browser such as Chrome, Firefox, or Edge. Create one tidy folder on your computer for all your lessons, for example `web-practice`, and put each day's work in its own subfolder.",
          "Get in the habit of naming files and folders in lowercase with hyphens and no spaces (like `my-first-site/index.html`). Web servers treat spaces awkwardly (turning them into `%20`) and some servers distinguish uppercase from lowercase, so `Index.HTML` and `index.html` would count as two completely different files online.",
          "Every modern browser includes built-in Developer Tools (DevTools)—your X-ray goggles for any website. Press `F12` (or `Ctrl+Shift+I` on Windows/Linux, `Cmd+Option+I` on macOS), or right-click anywhere on a page and choose Inspect. You will use three tabs constantly: Elements to explore the live page structure, Console to spot error messages and later run JavaScript, and Network to watch every HTTP request and status code the page sends.",
        ],
        code: {
          label: 'Clean beginner folder layout',
          language: 'text',
          source:
            'web-practice/\n  day-01/\n    index.html\n  day-02/\n    index.html\n    about.html',
          explanation:
            "Naming the main file `index.html` is a web convention: when a visitor opens a folder URL on a server, the server automatically looks for `index.html` as the homepage.",
        },
        table: {
          columns: ['DevTools Tab', 'What It Shows You', 'When Beginners Use It'],
          rows: [
            ['Elements', 'The live HTML structure and applied CSS styles', 'Checking if your tags nested right and why text looks a certain size'],
            ['Console', 'Warnings, errors, and interactive JavaScript output', 'Spotting broken files or testing quick snippets later in the course'],
            ['Network', 'Every file fetched over HTTP with status, size, and timing', 'Confirming `200 OK` vs `404 Not Found` and inspecting headers'],
          ],
        },
      },
      {
        heading: 'Anatomy of Your First HTML Page',
        body: [
          "HTML works by wrapping plain text inside tags written with angle brackets, like `<h1>Hello</h1>`. Most tags come in a matching pair: an opening tag (`<h1>`) and a closing tag with a forward slash (`</h1>`). Together, the opening tag, content, and closing tag form an element. Some lines—like metadata instructions—do not wrap content and stand alone.",
          "Before the visible page begins, browsers expect a short startup block often called boilerplate. Inside `<head>`, you place behind-the-scenes information about the page: the character encoding, mobile scaling rules, and the title shown on the browser tab. Everything a human visitor reads on the canvas goes strictly inside `<body>`.",
          "Read each line of the starter page below from top to bottom. Once you save it as `index.html`, you do not even need a web server yet—double-click the file (or drag it onto an open browser tab) and your browser will open it locally using a `file://` address in the URL bar.",
        ],
        code: {
          label: 'day-01/index.html',
          language: 'html',
          source:
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>My First Web Page</title>\n  </head>\n  <body>\n    <h1>Hello, Web!</h1>\n    <p>This is my very first HTML document opened in a browser.</p>\n  </body>\n</html>',
          explanation:
            '`<!doctype html>` tells the browser to use modern standards mode. `<html lang="en">` wraps the entire document and declares English for screen readers and translators. `<meta charset="utf-8">` ensures symbols, accents, and emoji display cleanly. `<meta name="viewport" ...>` stops phones from zooming the page out like a tiny desktop screenshot. `<title>` names the browser tab and bookmarks, while `<body>` holds the visible `<h1>` heading and `<p>` paragraph.',
          output:
            'Browser tab label: "My First Web Page"\nMain canvas displays a large bold heading "Hello, Web!" followed by a normal paragraph sentence underneath.',
        },
      },
    ],
    workedExample: {
      title: 'Building and Inspecting a Personal Welcome Page',
      scenario:
        "You want to create a simple local introduction page in VS Code, open it in your browser, and verify its structure and load request inside DevTools.",
      steps: [
        {
          label: 'Create the project folder and file',
          detail:
            "Open VS Code, choose File > Open Folder, create a folder named `day-01`, and add a new file inside it called `index.html`. Double-check that the file extension is `.html`, not `.txt`.",
        },
        {
          label: 'Add the document shell and head metadata',
          detail:
            "Start with the doctype declaration, root `<html lang=\"en\">` element, and `<head>` containing UTF-8 encoding, the viewport rule, and a descriptive tab title.",
          code: '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Sam Patel — Learning Notes</title>\n  </head>',
          language: 'html',
        },
        {
          label: 'Write visible content inside body',
          detail:
            "Add one clear main heading (`<h1>`) and two short paragraphs explaining who you are and what you want to build during this 90-day course.",
          code: '  <body>\n    <h1>Welcome to Sam\'s Web Lab</h1>\n    <p>Today I learned how DNS, servers, and HTTP deliver pages to my browser.</p>\n    <p>Next I will practice headings, links, images, and lists.</p>\n  </body>\n</html>',
          language: 'html',
        },
        {
          label: 'Open locally and check DevTools',
          detail:
            "Save the file (`Ctrl+S` or `Cmd+S`), double-click `index.html` to launch it in your browser, and press `F12`. Click Elements to confirm `<h1>` sits inside `<body>`, then open Network and refresh (`Ctrl+R` or `Cmd+R`) to see `index.html` listed as loaded from disk.",
        },
      ],
      solution: {
        label: 'day-01/index.html (complete)',
        language: 'html',
        source:
          '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Sam Patel — Learning Notes</title>\n  </head>\n  <body>\n    <h1>Welcome to Sam\'s Web Lab</h1>\n    <p>Today I learned how DNS, servers, and HTTP deliver pages to my browser.</p>\n    <p>Next I will practice headings, links, images, and lists.</p>\n  </body>\n</html>',
      },
      result:
        "The browser tab reads 'Sam Patel — Learning Notes', the address bar starts with `file:///.../day-01/index.html`, and the white canvas shows a large bold heading with two neat paragraphs underneath. In DevTools > Elements, you can expand `<head>` and `<body>` to see the exact hierarchy you wrote.",
    },
    mistakes: [
      {
        title: 'Forgetting <!doctype html> on line 1',
        why:
          "Without the doctype, browsers fall back to 'quirks mode'—an old compatibility mode designed for 1990s web pages that breaks modern layout math and CSS later.",
        wrong: '<html lang="en">\n  <head><title>Hi</title></head>\n  <body><h1>Hello</h1></body>\n</html>',
        right: '<!doctype html>\n<html lang="en">\n  <head><title>Hi</title></head>\n  <body><h1>Hello</h1></body>\n</html>',
        language: 'html',
        fix: "Always begin every HTML document with `<!doctype html>` on the very first line, with no blank lines or comments before it.",
      },
      {
        title: 'Saving the file as index.html.txt or using spaces',
        why:
          "Windows and macOS sometimes hide file extensions. If you save a file as `index.html.txt`, double-clicking opens a text editor instead of a browser, showing raw angle brackets.",
        wrong: 'My First Page.html.txt',
        right: 'my-first-page/index.html',
        language: 'text',
        fix: "Create files directly inside VS Code so it preserves exact `.html` extensions, and stick to lowercase names with hyphens.",
      },
      {
        title: 'Putting visible headings inside head',
        why:
          "The `<head>` section is strictly for metadata such as `<title>` and `<meta>` tags. Browsers try to recover from mistakes by pushing headings into `<body>`, which causes confusing structures.",
        wrong: '<head>\n  <title>About</title>\n  <h1>About Me</h1>\n</head>\n<body></body>',
        right: '<head>\n  <title>About</title>\n</head>\n<body>\n  <h1>About Me</h1>\n</body>',
        language: 'html',
        fix: "Keep only page setup metadata inside `<head>`, and place every piece of visible text, image, and link inside `<body>`.",
      },
    ],
    recap: [
      'Your browser (the client) uses DNS to look up a server IP address, then exchanges HTTP requests and responses (`200 OK`, headers, body) to load pages.',
      'HTML defines structure and meaning, CSS handles visual style and layout, and JavaScript adds interactivity.',
      'Organize projects with lowercase, hyphenated folder names and name each site homepage `index.html`.',
      'Browser DevTools (`F12`) gives you Elements (live structure), Console (errors/messages), and Network (HTTP requests and status codes).',
      'Every HTML5 file starts with `<!doctype html>`, wraps everything in `<html lang="en">`, stores metadata in `<head>`, and puts visible content in `<body>`.',
    ],
    tasks: [
      {
        title: 'Build Your Day 1 Welcome Page',
        prompt:
          "Create a folder named `welcome-page` and write a valid `index.html` introducing yourself and listing one goal you have for learning web development.",
        steps: [
          'Create `welcome-page/index.html` inside VS Code using lowercase letters and a hyphen.',
          'Include `<!doctype html>`, `<html lang="en">`, `<meta charset="utf-8">`, the viewport `<meta>` tag, and a personalized `<title>`.',
          'Add one `<h1>` heading and at least two `<p>` paragraphs inside `<body>`.',
          'Save the file, open it in your browser, and edit one sentence—then refresh to confirm the live update.',
        ],
        expected:
          "Your browser tab displays your custom title, the address bar shows a `file://` path ending in `welcome-page/index.html`, and refreshing shows your latest edit.",
        reference: {
          label: 'welcome-page/index.html',
          language: 'html',
          source:
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>About Jordan</title>\n  </head>\n  <body>\n    <h1>Hi, I am Jordan</h1>\n    <p>I am starting my full-stack web development journey today.</p>\n    <p>My goal is to build a clean personal portfolio site by the end of Phase 1.</p>\n  </body>\n</html>',
          note: "Your exact wording should be your own; check that every opening tag inside `<head>` and `<body>` matches its closing tag.",
        },
      },
      {
        title: 'Explore a Live Site with DevTools',
        prompt:
          "Open any simple public site (such as `https://example.com`) alongside your local page and inspect how the browser received it.",
        steps: [
          'Open `https://example.com` in a new browser tab and press `F12` (or right-click and select Inspect).',
          'Open the Network tab first, then press refresh (`Ctrl+R` or `Cmd+R`) so requests are recorded.',
          'Click the top document request and read its HTTP Status Code (`200`) and `Content-Type` response header.',
          'Switch to the Elements tab, hover over `<h1>`, and check that the Console tab has zero red errors.',
        ],
        expected:
          "You can name the status code returned by the server, find the `<!doctype html>` structure inside Elements, and recognize the difference between `https://` online and `file://` locally.",
      },
    ],
    questions: [
      {
        question: 'What job does DNS perform when you type a domain name like `example.com` into your browser?',
        options: [
          'It paints the colors and fonts onto the HTML skeleton.',
          'It translates the human-readable domain name into the server IP address.',
          'It compresses images so they fit inside smaller phone screens.',
          'It stores your local `index.html` file inside VS Code.',
        ],
        correct: 1,
        explanation:
          'DNS acts like the phonebook of the internet, translating names such as `example.com` into numeric IP addresses so your browser knows which server to contact. CSS handles visual styling, not DNS; image resizing and local editing happen elsewhere.',
      },
      {
        question: 'Why do modern HTML pages include `<meta name="viewport" content="width=device-width, initial-scale=1">` inside `<head>`?',
        options: [
          'To encrypt HTTP requests into HTTPS automatically.',
          'To load external fonts before the browser reads the `<body>`.',
          'To match the page width to the device screen width so mobile browsers do not shrink the site out like a tiny desktop page.',
          'To display the page title in the browser bookmark bar.',
        ],
        correct: 2,
        explanation:
          'Without the viewport meta tag, phones pretend the screen is roughly 980 pixels wide and zoom out, making text tiny and unreadable. HTTPS encryption is handled by the server and TLS, `<title>` controls the tab/bookmark name, and fonts load separately.',
      },
      {
        question: 'Which DevTools tab lets you inspect the HTTP status code (`200`, `404`) and response headers for each file a page downloads?',
        options: [
          'Network',
          'Elements',
          'Console',
          'Accessibility',
        ],
        correct: 0,
        explanation:
          'The Network tab records every HTTP request and response, including status codes, file sizes, timings, and headers. Elements shows the live HTML/CSS tree, Console shows logs and errors, and Accessibility inspects the screen-reader tree.',
      },
    ],
    xray: 'http',
    xrayNote:
      'Step through the HTTP X-ray below to watch DNS lookup, request headers, status `200 OK`, and the HTML response arrive in order.',
    nextPreview:
      'Day 02 builds on your blank HTML canvas by introducing headings, inline emphasis, links, accessible images, and properly nested lists.',
  },
  {
    day: 2,
    title: 'HTML Text, Links, Images & Lists',
    kind: 'Foundation',
    topics: ['Heading Hierarchy', 'Inline Emphasis', 'Links & Attributes', 'Images & Alt Text', 'Lists & Nesting'],
    minutes: 30,
    overview:
      "Yesterday you got a single heading and paragraph onto the screen. Today you will learn the everyday building blocks behind almost every article, guide, and documentation page on the web: structured text, clickable links across pages, crisp accessible images, and tidy nested lists.",
    objectives: [
      'Organize content using logical `<h1>`–`<h6>` heading levels, `<p>` paragraphs, `<strong>`, and `<em>`.',
      'Write HTML attributes cleanly and create external, relative, and in-page `#anchor` links with safe tab handling.',
      'Embed images using `<img>` with `src`, `width`, `height`, and thoughtful meaningful vs decorative `alt` text.',
      'Build unordered and ordered lists (`<ul>`, `<ol>`, `<li>`) that follow strict nesting and indentation rules.',
    ],
    prerequisites: 'Day 01 — you can create an `index.html` file, open it in a browser, and inspect it with DevTools.',
    sections: [
      {
        heading: 'Structuring Text with Headings, Paragraphs & Emphasis',
        body: [
          "Think of HTML headings like the table of contents in a textbook. `<h1>` is the book's title on the cover—stick to one `<h1>` per page so visitors and search engines immediately know the main topic. `<h2>` introduces major chapters, `<h3>` creates subsections inside a chapter, and so on down to `<h6>`. Never jump from `<h1>` straight to `<h4>` just because you prefer smaller text; CSS controls visual size later, while heading tags communicate outline depth.",
          "For body prose, wrap each thought in `<p>...</p>`. One surprising beginner rule is whitespace collapsing: hitting Enter five times or pressing Space ten times in HTML still renders as a single space in the browser. That freedom lets you format and indent source code cleanly without accidentally adding extra gaps on screen.",
          "To highlight words inside a paragraph, prefer `<strong>` for strong importance (warnings, key terms—browsers default to bold) and `<em>` for spoken emphasis (a stressed word—browsers default to italic). Unlike purely decorative formatting, these tags also inform screen readers how to convey meaning.",
        ],
        code: {
          label: 'Heading hierarchy and inline emphasis',
          language: 'html',
          source:
            '<h1>Beginner Sourdough Guide</h1>\n<p>Baking great bread takes patience, not expensive gear.</p>\n\n<h2>Step 1: Feed the Starter</h2>\n<p>Mix flour and water until <em>no dry lumps</em> remain.</p>\n<p><strong>Important:</strong> Keep the jar loosely covered so gas can escape.</p>\n\n<h3>When Is It Ready?</h3>\n<p>Wait until the mixture doubles in size and smells gently tangy.</p>',
          explanation:
            "Notice how `<h3>` sits cleanly beneath `<h2>` without skipping a level. `<em>` adds subtle stress to 'no dry lumps', while `<strong>` flags a crucial safety reminder.",
          output:
            'A large title, introductory paragraph, medium chapter heading, two body paragraphs (one with italic stress, one with bold warning label), and a smaller subsection heading.',
        },
      },
      {
        heading: 'Attributes & Links: Connecting Pages Together',
        body: [
          "Many HTML elements accept extra settings called attributes, written exclusively inside the opening tag as `name=\"value\"`. For example, the anchor element `<a>` creates a clickable link, and its `href` attribute (Hypertext Reference) tells the browser where to go.",
          "Links come in three everyday flavors. External URLs start with `https://` and jump to another website. Relative paths point to files inside your own folder—no `https://` needed—so your site works both locally and when uploaded later. In-page anchor links start with `#` and scroll smoothly to any element carrying a matching `id` attribute.",
          "When you want an external site to open in a fresh browser tab, add `target=\"_blank\"` paired with `rel=\"noopener noreferrer\"`. That safety pair stops the newly opened external tab from gaining control over your original tab's window or reading its full address.",
        ],
        table: {
          columns: ['Link Type', 'Example Syntax', 'Where It Goes'],
          rows: [
            ['External URL', '`<a href="https://developer.mozilla.org">MDN</a>`', 'A different website on the internet'],
            ['Same-folder file', '`<a href="about.html">About</a>`', 'Another page sitting beside `index.html`'],
            ['Subfolder / parent', '`<a href="notes/day-02.html">` or `../index.html`', 'Inside a child folder or one folder up (`..`)'],
            ['In-page jump', '`<a href="#summary">Jump to summary</a>`', 'Scrolls to `<h2 id="summary">` on the same page'],
          ],
        },
        code: {
          label: 'All link types in one snippet',
          language: 'html',
          source:
            '<p><a href="about.html">Read about this project</a></p>\n<p><a href="#troubleshooting">Jump to troubleshooting</a></p>\n<p>\n  <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">\n    MDN Web Docs (opens in new tab)\n  </a>\n</p>\n\n<h2 id="troubleshooting">Troubleshooting</h2>\n<p>Check spelling and capitalization if a relative link returns 404.</p>',
          explanation:
            "Every `href` uses double quotes. Notice the in-page link includes `#` (`href=\"#troubleshooting\"`), while the target `id` omits `#` (`id=\"troubleshooting\"`).",
        },
      },
      {
        heading: 'Images, Dimensions & Writing Useful Alt Text',
        body: [
          "The `<img>` element is a void element: it holds no text between tags, so it has no closing `</img>` tag. Instead, attributes do all the work: `src` supplies the file path (prefer local relative paths like `images/bread.jpg`), `alt` provides alternative text, and `width` and `height` declare the image's natural pixel dimensions.",
          "Why bother writing `width` and `height` if CSS might resize the picture later? Because before an image finishes downloading over a slow connection, the browser uses those numbers to calculate the exact aspect ratio and reserve blank space. Without them, text abruptly jumps downward when photos pop in—an annoying experience called layout shift.",
          "Good `alt` text describes the purpose or content of the image for blind visitors using screen readers—and appears on screen if the file fails to load. Skip filler phrases like 'image of' or 'picture of' because screen readers already announce it is an image. If an image is purely decorative (a swirling line divider or abstract background flourish), deliberately pass an empty string `alt=\"\"` so screen readers skip straight past it instead of reading out a noisy filename.",
        ],
        code: {
          label: 'Meaningful vs decorative images',
          language: 'html',
          source:
            '<!-- Meaningful photo: describe what matters -->\n<img\n  src="images/sourdough-loaf.jpg"\n  alt="Crusty round sourdough loaf sliced open on a wooden board"\n  width="640"\n  height="426"\n>\n\n<!-- Decorative flourish: empty alt tells screen readers to skip it -->\n<img src="images/dot-divider.png" alt="" width="120" height="8">',
          explanation:
            "Notice the comment syntax `<!-- ... -->` lets you leave notes for humans that browsers ignore. Never omit the `alt` attribute completely—an empty `alt=\"\"` means 'intentionally decorative,' whereas a missing `alt` forces screen readers to announce the ugly file path.",
        },
      },
      {
        heading: 'Lists, Proper Nesting & Clean Indentation',
        body: [
          "Whenever you have a group of related items, reach for a list instead of manually typing hyphens or numbers inside paragraphs. Use `<ul>` (unordered list) for collections where order does not change the meaning—like ingredients or navigation links. Use `<ol>` (ordered list) when sequence matters—like recipe steps, rankings, or installation instructions. Both accept `<li>` (list item) as their only direct children.",
          "HTML elements nest like Russian nesting dolls: the last tag you open must be the very first tag you close. If you open `<p>` and then `<strong>`, close `</strong>` before `</p>`. The same rule powers nested lists—a sub-list goes inside the parent `<li>`, right before that `<li>`'s closing tag, never floating loosely directly inside `<ul>`.",
          "Indent every nested layer by 2 spaces in VS Code. Clean indentation has zero effect on how the browser renders the page, yet it makes mismatched or missing closing tags leap off the screen immediately.",
        ],
        code: {
          label: 'Properly nested unordered and ordered lists',
          language: 'html',
          source:
            '<h2>Baking Checklist</h2>\n<ul>\n  <li>Equipment\n    <ul>\n      <li>Digital kitchen scale</li>\n      <li>Cast-iron Dutch oven</li>\n    </ul>\n  </li>\n  <li>Baking sequence\n    <ol>\n      <li>Preheat oven to 230 C</li>\n      <li>Score the dough top with a sharp blade</li>\n      <li>Bake covered for 20 minutes</li>\n    </ol>\n  </li>\n</ul>',
          explanation:
            "Both nested lists sit inside their parent `<li>` elements. Indentation makes it easy to trace every opening `<ul>`, `<ol>`, and `<li>` straight down to its matching closing tag.",
          output:
            'Outer bullet "Equipment" with two indented hollow bullets beneath it, followed by outer bullet "Baking sequence" with numbered steps 1, 2, and 3.',
        },
      },
    ],
    workedExample: {
      title: 'Building a Two-Page Book Notes Mini-Site',
      scenario:
        "You want to start a tiny two-page reading log with `index.html` and `about.html`, connecting both pages cleanly, linking out to a reference site, showing a book cover image, and summarizing takeaways with nested lists.",
      steps: [
        {
          label: 'Plan the folder and heading outline',
          detail:
            "Inside `book-notes/`, place `index.html`, `about.html`, and an `images/` subfolder containing `cover.jpg`. Give `index.html` one `<h1>` title followed by `<h2>` sections for navigation, overview, and chapter notes.",
        },
        {
          label: 'Wire relative, in-page, and external links',
          detail:
            "Add a link to `about.html` (relative), an in-page jump to `#key-ideas` (anchor), and an external link opening safely in a new tab with `rel=\"noopener noreferrer\"`.",
          code: '<ul>\n  <li><a href="about.html">About this reading log</a></li>\n  <li><a href="#key-ideas">Jump to key ideas</a></li>\n  <li><a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">Open Library</a></li>\n</ul>',
          language: 'html',
        },
        {
          label: 'Add the book cover image with dimensions and alt text',
          detail:
            "Point `src` to `images/cover.jpg`, declare `width` and `height` so the browser reserves space before loading, and write concise descriptive `alt` text.",
          code: '<img src="images/cover.jpg" alt="Paperback cover of The Design of Everyday Things showing a teapot with its spout facing the handle" width="320" height="480">',
          language: 'html',
        },
        {
          label: 'Organize chapter takeaways with a nested list',
          detail:
            "Create the target `id=\"key-ideas\"` heading, then nest a numbered `<ol>` inside an `<li>` so concepts stay clearly grouped.",
        },
      ],
      solution: {
        label: 'book-notes/index.html',
        language: 'html',
        source:
          '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Book Notes — Everyday Design</title>\n  </head>\n  <body>\n    <h1>Book Notes: Everyday Design</h1>\n    <ul>\n      <li><a href="about.html">About this reading log</a></li>\n      <li><a href="#key-ideas">Jump to key ideas</a></li>\n      <li><a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">Open Library</a></li>\n    </ul>\n\n    <h2>Overview</h2>\n    <img src="images/cover.jpg" alt="Paperback cover showing a kettle whose spout points at its own handle" width="320" height="480">\n    <p>When a door is hard to open, the fault usually lies in <em>unclear design</em>, not the person pushing it.</p>\n\n    <h2 id="key-ideas">Key Ideas</h2>\n    <ul>\n      <li><strong>Signifiers</strong> show where to act, like a flat metal plate that invites pushing.</li>\n      <li>Four quick design checks:\n        <ol>\n          <li>Can you tell what actions are possible?</li>\n          <li>Do controls clearly match what they change?</li>\n          <li>Does the system give instant feedback?</li>\n          <li>Can a mistake be undone easily?</li>\n        </ol>\n      </li>\n    </ul>\n  </body>\n</html>',
      },
      result:
        "Opening `index.html` displays a clean reading outline: three working links at the top, a cover image with reserved height (or readable fallback text if `cover.jpg` is missing), an overview paragraph with italic stress, and a neatly nested bullet-and-number takeaway list.",
    },
    mistakes: [
      {
        title: 'Skipping heading levels just to shrink text',
        why:
          "Jumping straight from `<h1>` to `<h4>` breaks the document outline that screen readers use to jump between sections. Heading numbers represent rank, never pixel size.",
        wrong: '<h1>Recipe Index</h1>\n<h4>Soups</h4>\n<p>Warm bowls for cold evenings.</p>',
        right: '<h1>Recipe Index</h1>\n<h2>Soups</h2>\n<p>Warm bowls for cold evenings.</p>',
        language: 'html',
        fix: "Step heading levels down one number at a time (`<h1>` -> `<h2>` -> `<h3>`). You will resize any heading visually with CSS starting Day 05.",
      },
      {
        title: 'Writing lazy or missing alt text on images',
        why:
          "Omitting `alt` forces screen readers to announce raw filenames like `IMG_4029_final.jpg`. Writing `alt=\"picture of a dog\"` repeats redundant words without giving useful detail.",
        wrong: '<img src="images/trail.jpg">\n<img src="images/divider.png">',
        right: '<img src="images/trail.jpg" alt="Pine forest footpath winding past a mossy stone bridge" width="600" height="400">\n<img src="images/divider.png" alt="" width="120" height="8">',
        language: 'html',
        fix: "Include `alt` on every `<img>`: describe the subject concisely for meaningful images, or set `alt=\"\"` for purely decorative ones.",
      },
      {
        title: 'Overlapping closing tags or floating nested lists',
        why:
          "Closing tags out of order forces the browser to guess how to repair your tree, and placing a `<ul>` directly inside another `<ul>` (outside any `<li>`) is invalid HTML.",
        wrong: '<p>Read this <strong>carefully</p></strong>\n<ul>\n  <li>Tea</li>\n  <ul><li>Green</li></ul>\n</ul>',
        right: '<p>Read this <strong>carefully</strong></p>\n<ul>\n  <li>Tea\n    <ul><li>Green</li></ul>\n  </li>\n</ul>',
        language: 'html',
        fix: "Always close the innermost tag first and nest sub-lists inside their parent `<li>` before `</li>`.",
      },
    ],
    recap: [
      'Use one `<h1>` per page and step down heading levels (`<h2>`, `<h3>`, ...) in logical order instead of picking tags for font size.',
      'Use `<p>` for prose, `<strong>` for importance, and `<em>` for emphasis; extra whitespace in source HTML collapses to a single space.',
      'Attributes live in the opening tag as `name="value"`; use `rel="noopener noreferrer"` alongside `target="_blank"` on external links.',
      'Always give `<img>` a `src`, `width`, `height`, and `alt`—descriptive text for meaningful visuals or `alt=""` for decorative flourishes.',
      'Keep only `<li>` directly inside `<ul>`/`<ol>`, nest sub-lists inside `<li>`, and indent 2 spaces per nesting level.',
    ],
    tasks: [
      {
        title: 'Build a Two-Page Mini Guide',
        prompt:
          "Create a folder named `my-guide` with `index.html` and `about.html` covering a hobby you enjoy (music, cooking, chess, hiking, or anything else).",
        steps: [
          'In `index.html`, add one `<h1>`, two `<h2>` sections, and at least one `<h3>` subsection using `<p>`, `<strong>`, and `<em>`.',
          'Add a relative link to `about.html`, an in-page `#faq` anchor link jumping to `<h2 id="faq">`, and one external link with `target="_blank" rel="noopener noreferrer"`.',
          'Add one `<ul>` containing a nested `<ol>` inside an `<li>` with clean 2-space indentation.',
          'Create `about.html` with a matching `<head>` boilerplate and a working link back to `index.html`. Click every link to test.',
        ],
        expected:
          "Every link navigates where expected (between pages, down to `#faq`, and safely to the external site in a new tab), and DevTools > Elements shows clean nesting with zero stray tags.",
        reference: {
          label: 'my-guide/about.html',
          language: 'html',
          source:
            '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>About — Trail Guide</title>\n  </head>\n  <body>\n    <h1>About This Guide</h1>\n    <p>I collect short weekend hiking loops and packing tips for beginners.</p>\n    <p><a href="index.html">Back to the homepage</a></p>\n  </body>\n</html>',
          note: "Check that `href=\"index.html\"` works cleanly from `about.html` because both files sit in the same `my-guide` folder.",
        },
      },
      {
        title: 'Practice Image Paths & Broken-Image Fallback',
        prompt:
          "Drop a real photo inside `my-guide/images/`, embed it in `index.html`, and verify both its dimensions and its fallback `alt` text.",
        steps: [
          'Create `my-guide/images/` and save a small `.jpg` or `.png` file inside with a lowercase hyphenated filename.',
          'Insert `<img src="images/your-file.jpg" alt="..." width="..." height="...">` using the file\'s actual dimensions.',
          'Temporarily misspell the filename in `src`, save, and refresh to see how your `alt` text rescues the broken image slot.',
          'Fix the spelling, open DevTools > Elements, and confirm the image loads with zero errors in Console.',
        ],
        expected:
          "When misspelled, the browser displays your readable `alt` text instead of nothing; when fixed, the photo renders cleanly and fills the exact reserved rectangle.",
      },
    ],
    questions: [
      {
        question: 'Why is it good practice to include `width` and `height` attributes directly on an `<img>` element?',
        options: [
          'They stop Google from indexing oversized photos.',
          'They automatically compress the image file size by half.',
          'They let the browser reserve the exact aspect-ratio space before the photo downloads, preventing page content from jumping.',
          'They replace the need for an `alt` attribute.',
        ],
        correct: 2,
        explanation:
          'When `width` and `height` are declared, browsers know how tall the image slot will be before pixels finish arriving over the network, eliminating sudden layout shifts. They do not compress files, block search indexing, or replace `alt` text.',
      },
      {
        question: 'Which `alt` attribute should you put on a purely decorative swirling divider graphic that adds no information?',
        options: [
          '`alt=""` (an empty string)',
          'Leave the `alt` attribute off completely',
          '`alt="decorative swirling divider image"`',
          '`alt="divider.png"`',
        ],
        correct: 0,
        explanation:
          'An empty `alt=""` explicitly tells screen readers to skip the decorative image quietly. Omitting `alt` causes them to announce the filename, and describing meaningless ornaments creates clutter for listeners.',
      },
      {
        question: 'Which HTML snippet correctly nests an unordered sub-list inside a parent list?',
        options: [
          '`<ul><li>Fruit</li><ul><li>Apple</li></ul></ul>`',
          '`<ol><li>Fruit</ol><ul><li>Apple</li></ul>`',
          '`<ul><p>Fruit</p><li>Apple</li></ul>`',
          '`<ul><li>Fruit<ul><li>Apple</li></ul></li></ul>`',
        ],
        correct: 3,
        explanation:
          'Only `<li>` may be a direct child of `<ul>` or `<ol>`. Therefore a nested sub-list must sit inside its parent `<li>`, right before that `</li>` closes.',
      },
    ],
    xray: 'dom',
    xrayNote:
      'Open the DOM X-ray below to see how your browser turns nested tags like `<ul>`, `<li>`, and `<a>` into a parent-child tree.',
    nextPreview:
      'Day 03 replaces generic wrapper boxes with semantic HTML5 landmarks, introduces the browser Accessibility Tree, and teaches real accessible data tables.',
  },
  {
    day: 3,
    title: 'Semantic HTML, Landmarks & Page Structure',
    kind: 'Foundation',
    topics: ['Semantic vs Generic Tags', 'Page Landmarks', 'Accessibility Tree', 'Data Tables', 'Unstyled HTML Audit'],
    minutes: 30,
    overview:
      "You can technically build an entire webpage out of generic `<div>` boxes—just like you could pack every room of a house into unmarked brown moving boxes. Today you will learn how **semantic HTML** labels every region of a page by its real purpose, helping screen readers, search engines, browsers, and future teammates understand your code at a glance.",
    objectives: [
      'Choose semantic HTML5 tags over generic `<div>` and `<span>` containers whenever meaning exists.',
      'Structure a full page using the seven core landmarks: `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, and `<footer>`.',
      'Inspect the browser Accessibility Tree in DevTools and explain how screen readers jump across landmarks.',
      'Build accessible data tables using `<caption>`, `<thead>`, `<tbody>`, `<tr>`, `<th scope>`, and `<td>`.',
    ],
    prerequisites: 'Day 02 — comfort with headings, paragraphs, links, images, lists, and nesting.',
    sections: [
      {
        heading: 'Why Semantic HTML Beats Div Soup',
        body: [
          "Imagine helping a friend move into a new apartment where 40 identical brown boxes are taped shut with zero labels. Finding the kettle takes forever. Now imagine every box has a bold label—*Kitchen Plates*, *Bedroom Lamps*, *Bathroom Towels*. **Semantic HTML** simply means picking the tag whose name matches the job of the content inside it.",
          "HTML offers two intentionally meaningless wrapper tags: **`<div>`** (a generic block container) and **`<span>`** (a generic inline container). They exist purely for grouping pieces together when you need a CSS styling hook later and no specific HTML element fits. When a file consists almost entirely of nested `<div class=\"header\">`, `<div class=\"nav\">`, and `<div class=\"footer\">`, developers call it **div soup**.",
          "Semantic tags deliver free superpowers you never have to code yourself: screen readers announce regions accurately, browser Reader Modes strip clutter cleanly, keyboard navigation works predictably, and search engines tell primary content apart from repeated site menus.",
        ],
        points: [
          "Use `<button>` for actions and `<a>` for navigation—never a clickable `<div>`.",
          "Reach for `<div>` or `<span>` *only after* confirming no semantic tag describes the content.",
          "A good sanity check: read your file with CSS completely turned off; does the outline still make total sense?",
        ],
      },
      {
        heading: 'The Seven Core Landmark Elements',
        body: [
          "Most web pages share a familiar layout skeleton built from seven semantic HTML5 elements. Six of them define broad **landmarks** or structural regions, while `<article>` and `<section>` divide content cleanly inside `<main>`. Remember one strict rule: use **only one visible `<main>` per page** so visitors know unmistakably where the primary content begins.",
          "Beginners often ask: *'When do I pick `<article>` versus `<section>`?'* Apply the **syndication test**: if you lifted this block off your page and posted it alone in an RSS feed, email newsletter, or news app, would it still make complete sense by itself? If yes—like a blog post, forum comment, or product card—use **`<article>`**. If it is a thematic chapter belonging inside a larger document—like 'Pricing FAQ' or 'Chapter 2'—use **`<section>`** and give it a heading.",
          "Also notice that `<header>` and `<footer>` are not locked to the very top or bottom of the page: an `<article>` can carry its own `<header>` (title + publish date) and `<footer>` (author bio + tags) right inside it.",
        ],
        table: {
          columns: ['Element', 'Purpose / Job', 'Typical Content'],
          rows: [
            ['`<header>`', 'Introductory band for page or article', 'Site logo, page title, publish date'],
            ['`<nav>`', 'Major navigation link group', 'Top menu, sidebar links, breadcrumb trail'],
            ['`<main>`', 'Unique core content (one visible per page)', 'Primary article, dashboard, search results'],
            ['`<article>`', 'Self-contained, reusable content unit', 'Blog post, news story, comment, recipe card'],
            ['`<section>`', 'Thematic grouping (should have a heading)', 'Chapter, feature group, FAQ area'],
            ['`<aside>`', 'Related, tangential info beside main flow', 'Author bio box, glossary note, related links'],
            ['`<footer>`', 'Closing info for page or article', 'Copyright, contact email, legal links'],
          ],
        },
        code: {
          label: 'Complete semantic page skeleton',
          language: 'html',
          source:
            '<body>\n  <header>\n    <p>Northside Library</p>\n    <nav aria-label="Main">\n      <ul>\n        <li><a href="index.html">Home</a></li>\n        <li><a href="events.html">Events</a></li>\n      </ul>\n    </nav>\n  </header>\n\n  <main>\n    <h1>Weekend Reading Newsletter</h1>\n    <article>\n      <header>\n        <h2>Three Quiet Mysteries for Rainy Days</h2>\n      </header>\n      <p>Borrow all three titles from the second-floor display table.</p>\n    </article>\n    <section>\n      <h2>Branch Updates</h2>\n      <p>Sunday hours extend until 6 PM starting next week.</p>\n    </section>\n  </main>\n\n  <aside>\n    <h2>Quick Tip</h2>\n    <p>Reserve books online using your library card number.</p>\n  </aside>\n\n  <footer>\n    <p>Northside Community Library — Open Daily</p>\n  </footer>\n</body>',
          explanation:
            "Notice `aria-label=\"Main\"` on `<nav>`—when a page has more than one `<nav>` (like top menu plus footer menu), labeling each tells screen-reader users which menu is which. Every `<section>` and `<article>` carries its own heading.",
        },
      },
      {
        heading: 'The Accessibility Tree & Screen-Reader Navigation',
        body: [
          "When your browser loads an HTML document, it actually builds **two** internal maps. First comes the **DOM** (Document Object Model)—a parent-child tree representing every element for styling and scripting. Right beside it, the browser constructs the **Accessibility Tree**, a distilled summary containing each meaningful control's **role** (heading, navigation, link, main), **name** (its label or text), and **state** (checked, expanded, disabled).",
          "Assistive software such as screen readers (VoiceOver, NVDA, TalkBack) read this Accessibility Tree aloud instead of scanning pixels visually. Because you used `<nav>`, `<main>`, and `<footer>`, a blind visitor does not have to listen through 30 top-bar links on every single page—they can press a single shortcut key to jump straight to the `main` landmark or open a list of headings.",
          "You can view this exact tree yourself! Open DevTools, pick **Elements**, look at the side pane tab called **Accessibility** (on Chrome/Edge, click the small accessibility toggle icon or expand `>>`), and watch how generic `<div>` tags vanish into plain text while semantic landmarks show up with clear roles.",
        ],
        code: {
          label: 'Adding a helpful skip-to-content pattern',
          language: 'html',
          source:
            '<a href="#main-content">Skip to main content</a>\n<header>\n  <nav aria-label="Primary">\n    <a href="index.html">Home</a>\n    <a href="books.html">Books</a>\n  </nav>\n</header>\n<main id="main-content">\n  <h1>Catalog Search</h1>\n</main>',
          explanation:
            "Pairing an in-page anchor (`#main-content`) with `<main id=\"main-content\">` lets keyboard users press Tab once and bypass long navigation bars immediately.",
          output:
            'Simplified Accessibility Tree:\n- link "Skip to main content"\n- banner (from <header>)\n  - navigation "Primary" (from <nav>)\n    - link "Home"\n    - link "Books"\n- main (from <main>)\n  - heading "Catalog Search", level 1',
        },
      },
      {
        heading: 'Real Tabular Data with HTML Tables',
        body: [
          "Sometimes information genuinely belongs in a grid of rows and columns: bus timetables, gradebooks, price comparisons, or weekly office hours. That is the exact job of HTML's **`<table>`**. Never abuse `<table>` to arrange whole webpage layouts (a dated 1990s habit that cripples mobile screens and confuses screen readers)—save layout for CSS Flexbox and Grid starting on Day 08.",
          "Inside `<table>`, build structure carefully: **`<caption>`** gives the table a visible accessible title; **`<thead>`** wraps the header row; **`<tbody>`** holds the data rows; **`<tr>`** defines one table row; **`<th>`** marks a header cell; and **`<td>`** holds a regular data cell.",
          "Always add the **`scope`** attribute to every `<th>`: use `scope=\"col\"` for column headers at the top and `scope=\"row\"` for row labels down the left edge. That way, when a screen reader lands on a cell like `10:00 AM`, it announces *'Tuesday, Hours: 10:00 AM'* instead of leaving the listener guessing which row and column it belongs to.",
        ],
        code: {
          label: 'Accessible weekly hours table',
          language: 'html',
          source:
            '<table>\n  <caption>Community Workshop Hours</caption>\n  <thead>\n    <tr>\n      <th scope="col">Day</th>\n      <th scope="col">Open</th>\n      <th scope="col">Close</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <th scope="row">Monday</th>\n      <td>9:00 AM</td>\n      <td>5:00 PM</td>\n    </tr>\n    <tr>\n      <th scope="row">Saturday</th>\n      <td>10:00 AM</td>\n      <td>2:00 PM</td>\n    </tr>\n  </tbody>\n</table>',
          explanation:
            "Every cell maps unambiguously to both a column (`Day`, `Open`, `Close`) and a row (`Monday`, `Saturday`). Visually, browsers bold `<th>` cells automatically, and CSS will add borders and spacing later.",
          output:
            'Caption: "Community Workshop Hours"\nDay       | Open     | Close\nMonday    | 9:00 AM  | 5:00 PM\nSaturday  | 10:00 AM | 2:00 PM',
        },
      },
    ],
    workedExample: {
      title: 'Refactoring Div Soup into a Semantic Community Newsletter Page',
      scenario:
        "You inherited a messy page built solely from nested `<div>` tags with a fake dash-separated schedule. Refactor it into clean, accessible HTML5 landmarks and a proper data table.",
      steps: [
        {
          label: 'Identify the hidden roles inside the div soup',
          detail:
            "Read each generic `<div class=\"...\">` and ask what job it actually performs: top logo bar -> `<header>`, link list -> `<nav>`, core story area -> `<main>`, self-contained notice -> `<article>`, sidebar tip -> `<aside>`, bottom copyright -> `<footer>`.",
        },
        {
          label: 'Wrap the primary story and secondary group',
          detail:
            "Give the page one `<h1>` inside `<main>`, mark the standalone swap-meet announcement as `<article>` with its own `<h2>`, and tuck related parking notes inside `<aside>`.",
        },
        {
          label: 'Convert the pseudo-list schedule into a `<table>`',
          detail:
            "Replace lines like `<p>Sat — 10 AM — Book Swap</p>` with a structured `<table>` featuring `<caption>`, `<thead>`, `<tbody>`, and `scope=\"col\"` / `scope=\"row\"` headers.",
        },
        {
          label: 'Perform an unstyled read-through audit',
          detail:
            "Open the refactored file directly in a browser (with zero CSS) and check DevTools > Accessibility Tree. Every landmark role should appear cleanly in logical reading order.",
        },
      ],
      solution: {
        label: 'newsletter/index.html',
        language: 'html',
        source:
          '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Oak Street Newsletter</title>\n  </head>\n  <body>\n    <header>\n      <p>Oak Street Neighborhood</p>\n      <nav aria-label="Main">\n        <ul>\n          <li><a href="#events">Events</a></li>\n          <li><a href="#schedule">Schedule</a></li>\n        </ul>\n      </nav>\n    </header>\n\n    <main>\n      <h1>Spring Newsletter</h1>\n      <article id="events">\n        <header>\n          <h2>Annual Seed &amp; Book Swap</h2>\n        </header>\n        <p>Bring two spare paperbacks or seed packets to the park pavilion.</p>\n        <footer>\n          <p>Hosted by the Garden Club</p>\n        </footer>\n      </article>\n\n      <section id="schedule">\n        <h2>Weekend Schedule</h2>\n        <table>\n          <caption>Saturday Park Events</caption>\n          <thead>\n            <tr>\n              <th scope="col">Time</th>\n              <th scope="col">Activity</th>\n              <th scope="col">Spot</th>\n            </tr>\n          </thead>\n          <tbody>\n            <tr>\n              <th scope="row">10:00 AM</th>\n              <td>Seed Swap</td>\n              <td>North Pavilion</td>\n            </tr>\n            <tr>\n              <th scope="row">1:00 PM</th>\n              <td>Repair Cafe</td>\n              <td>Picnic Shelter</td>\n            </tr>\n          </tbody>\n        </table>\n      </section>\n    </main>\n\n    <aside>\n      <h2>Parking Note</h2>\n      <p>Bike racks are open on the west entrance all afternoon.</p>\n    </aside>\n\n    <footer>\n      <p>Oak Street Association — Questions: hello@oakstreet.example</p>\n    </footer>\n  </body>\n</html>',
      },
      result:
        "Even before a single line of CSS exists, the page reads like a crisp document outline. Notice `&amp;`—the HTML entity used to write a literal `&` character safely inside HTML text. DevTools reports `banner`, `navigation`, `main`, `region`, `complementary`, and `contentinfo` landmarks cleanly.",
    },
    mistakes: [
      {
        title: 'Using `<div class="nav">` or multiple visible `<main>` elements',
        why:
          "A class name like `nav` means nothing to a browser or screen reader, and placing two visible `<main>` landmarks breaks the promise of 'jump straight to the unique content.'",
        wrong: '<div class="nav"><a href="/">Home</a></div>\n<main><p>Part 1</p></main>\n<main><p>Part 2</p></main>',
        right: '<nav aria-label="Main"><a href="/">Home</a></nav>\n<main>\n  <section><h2>Part 1</h2><p>...</p></section>\n  <section><h2>Part 2</h2><p>...</p></section>\n</main>',
        language: 'html',
        fix: "Use `<nav>` for navigation menus and keep exactly one visible `<main>` wrapping all unique page content.",
      },
      {
        title: 'Using `<section>` without a heading',
        why:
          "A `<section>` signals a distinct thematic chapter. Without a heading inside it, screen readers and outlines cannot explain what the section is about.",
        wrong: '<section>\n  <p>Just wrapping these two buttons for spacing.</p>\n</section>',
        right: '<div class="actions">\n  <p>Just wrapping these two buttons for spacing.</p>\n</div>',
        language: 'html',
        fix: "If a box only exists to group things for CSS layout and has no logical heading, `<div>` is actually the more honest, cleaner tag.",
      },
      {
        title: 'Using `<td>` with bold styling instead of `<th scope="col">`',
        why:
          "Regular `<td>` cells carry no header relationship. Blind visitors hear isolated values without knowing which column or row they belong to.",
        wrong: '<tr>\n  <td><strong>Day</strong></td>\n  <td><strong>Hours</strong></td>\n</tr>',
        right: '<tr>\n  <th scope="col">Day</th>\n  <th scope="col">Hours</th>\n</tr>',
        language: 'html',
        fix: "Mark column and row headers with `<th>` and add `scope=\"col\"` or `scope=\"row\"` inside `<thead>` and `<tbody>`.",
      },
    ],
    recap: [
      'Semantic HTML names every tag after its real meaning; keep `<div>` and `<span>` only for pure styling wrappers.',
      'Build pages around `<header>`, `<nav>`, `<main>` (one visible per page), `<article>`, `<section>`, `<aside>`, and `<footer>`.',
      'Pass the syndication test: `<article>` stands alone anywhere, while `<section>` groups a headed chapter inside a page.',
      'Browsers build an Accessibility Tree from semantic roles so screen readers and keyboard users can jump straight to landmarks.',
      'Use `<table>` strictly for genuine tabular data, always including `<caption>`, `<thead>`, `<tbody>`, and `<th scope="...">`.',
    ],
    tasks: [
      {
        title: 'Build a Semantic Local Workshop Page',
        prompt:
          "Create `workshop/index.html` using all seven core semantic elements plus an accessible workshop schedule table.",
        steps: [
          'Place a site title and `<nav aria-label="Main">` link list inside `<header>`.',
          'Wrap the page headline, at least one standalone `<article>`, and a headed `<section>` containing your `<table>` inside a single `<main>`.',
          'Give the `<table>` a `<caption>`, `<thead>`, `<tbody>`, and `<th>` cells with both `scope="col"` and `scope="row"`.',
          'Add an `<aside>` for a helpful tip and a `<footer>` with contact or event info.',
        ],
        expected:
          "Without any CSS attached, your page still reads logically from top to bottom, every table cell clearly matches its headers, and you have exactly one visible `<main>`.",
        reference: {
          label: 'workshop/index.html (table snippet)',
          language: 'html',
          source:
            '<section id="classes">\n  <h2>Upcoming Classes</h2>\n  <table>\n    <caption>Saturday Pottery Schedule</caption>\n    <thead>\n      <tr>\n        <th scope="col">Class</th>\n        <th scope="col">Time</th>\n        <th scope="col">Seats</th>\n      </tr>\n    </thead>\n    <tbody>\n      <tr>\n        <th scope="row">Hand-Built Mugs</th>\n        <td>10:00 AM</td>\n        <td>8</td>\n      </tr>\n    </tbody>\n  </table>\n</section>',
          note: "Check that each row in `<tbody>` starts with `<th scope=\"row\">` for the class name.",
        },
      },
      {
        title: 'Run an Accessibility Tree Audit',
        prompt:
          "Inspect `workshop/index.html` inside DevTools to verify how assistive technology interprets your landmarks and headings.",
        steps: [
          'Open `workshop/index.html` in Chrome, Edge, or Firefox and launch DevTools (`F12`).',
          'Open the **Accessibility** pane (inside Elements sidebar or its own tab in Firefox).',
          'Click `<header>`, `<nav>`, `<main>`, `<aside>`, and `<footer>` in turn and write down the Accessibility role reported for each.',
          'Hover over a `<td>` cell inside your table and check that its column and row headers are linked cleanly.',
        ],
        expected:
          "You see landmark roles (`banner`, `navigation`, `main`, `complementary`, `contentinfo`) rather than generic containers, and your table reports rows, columns, and headers accurately.",
      },
    ],
    questions: [
      {
        question: 'When should you choose `<article>` instead of `<section>`?',
        options: [
          'Whenever the box has a colored border around it.',
          'Whenever the content contains more than two paragraphs.',
          'Only for pages that also include a `<table>`.',
          'Whenever the block is self-contained and would still make full sense if shared on its own outside this page.',
        ],
        correct: 3,
        explanation:
          'The syndication test separates them: `<article>` wraps standalone content like a blog post, news item, or review, whereas `<section>` groups a thematic part inside a larger document.',
      },
      {
        question: 'What is the main advantage of wrapping links inside `<nav>` and core content inside `<main>` for screen-reader users?',
        options: [
          'It speeds up DNS lookups for external URLs.',
          'It populates the Accessibility Tree with landmark roles so users can jump straight to menus or main content with a shortcut.',
          'It automatically centers all text on mobile screens.',
          'It disables image downloads on slow connections.',
        ],
        correct: 1,
        explanation:
          'Semantic landmarks appear in the Accessibility Tree with explicit roles (`navigation`, `main`), letting assistive technology navigate directly instead of reading every link linearly. They do not affect DNS, centering, or image downloads.',
      },
      {
        question: 'Why do developers add `scope="col"` to `<th>` elements inside `<thead>`?',
        options: [
          'It explicitly tells screen readers that the header labels the entire column beneath it.',
          'It hides the header row when printing the page.',
          'It allows the browser to merge adjacent rows automatically.',
          'It converts table data into clickable links.',
        ],
        correct: 0,
        explanation:
          '`scope="col"` (and `scope="row"` for row headers) maps each data cell to its corresponding header so screen readers read values in context. It does not hide print headers, merge rows, or create links.',
      },
    ],
    xray: 'dom',
    xrayNote:
      'Inspect the DOM X-ray below to compare how landmark elements organize a document tree cleanly compared with unmarked generic wrappers.',
    nextPreview:
      'Day 04 turns static reading pages into interactive input collectors using accessible HTML forms, labels, validation, and `FormData`.',
  },
  {
    day: 4,
    title: 'HTML Forms, Inputs & Built-in Accessibility',
    kind: 'Foundation',
    topics: ['Form Labels & IDs', 'Input Types & Controls', 'Names & FormData', 'Validation Attributes', 'Fieldset & ARIA Help'],
    minutes: 35,
    overview:
      "Search bars, sign-up pages, checkout screens, and settings panels all share one core HTML feature: the `<form>`. Today you will build forms that feel effortless for mouse users, keyboard users, and screen readers alike—and see exactly how the browser packages every answer into named key-value pairs on submit.",
    objectives: [
      'Connect every form control to a visible `<label for="...">` matching the input `id` instead of relying on `placeholder`.',
      'Select the right control type (`text`, `email`, `password`, `number`, `checkbox`, `radio`, `<textarea>`, `<select>`).',
      'Explain how `name` attributes populate `FormData` and distinguish `<button type="submit">` from `<button type="button">`.',
      'Add built-in HTML validation (`required`, `min`, `max`, `pattern`), `<fieldset>`/`<legend>`, and `aria-describedby` helper text.',
    ],
    prerequisites: 'Day 03 — semantic landmarks, nesting, and opening the DevTools Accessibility tab.',
    sections: [
      {
        heading: 'How Forms Work & Why Every Input Needs a Real Label',
        body: [
          "Think of an HTML **`<form>`** like a paper clipboard at a clinic desk. It gathers all the answers written inside it, checks that required blanks are filled, and hands the finished sheet to the receptionist when you press Submit. Its **`action`** attribute says *where* to send the answers, and **`method`** says *how* (`get` attaches them visibly to the URL for searches/filters; `post` sends them in the HTTP request body for logins and edits, which you will wire to servers in Phase 4).",
          "Every single field needs a real **`<label>`** tied to it using two matching attributes: **`for`** on `<label>` and **`id`** on the input. Clicking the word *Email address* jumps your cursor straight into the box (a huge win on mobile thumbs!), and screen readers announce the label clearly the moment someone focuses the field.",
          "Never use the grey **`placeholder`** hint text as a replacement for `<label>`. Placeholders vanish the instant you start typing (forcing users to forget what a box asked), often fail color-contrast readability, and are treated inconsistently by screen readers. Use `<label>` for the field name, and save `placeholder` only for a short optional example like `you@example.com`.",
        ],
        code: {
          label: 'Properly labeled input vs broken placeholder-only input',
          language: 'html',
          source:
            '<form action="welcome.html" method="get">\n  <div>\n    <label for="full-name">Full name</label>\n    <input id="full-name" name="fullName" type="text" placeholder="Ada Lovelace">\n  </div>\n  <div>\n    <label for="user-email">Email address</label>\n    <input id="user-email" name="email" type="email">\n  </div>\n</form>',
          explanation:
            "`for=\"full-name\"` matches `id=\"full-name\"` character for character. Notice `name` (`fullName`, `email`) can be named separately from `id`—`id` wires labels and accessibility, while `name` labels the data sent when submitting.",
        },
      },
      {
        heading: 'Essential Input Types, Checkboxes, Radios, Textarea & Select',
        body: [
          "HTML gives you specialized controls so browsers automatically show smart keyboards on phones (an `@` key for `email`, a number pad for `number`) and hide characters for `password`. Picking the right `type` saves users effort without writing a single line of JavaScript.",
          "Choose **`checkbox`** when a visitor can tick a yes/no option or pick *multiple* choices from a list. Choose **`radio`** when they must pick *exactly one* option from a small group—and give every radio in that group the **same `name`** so selecting one automatically unchecks the others. Always include a **`value`** attribute on radios, checkboxes, and `<option>` items so the browser sends a clear choice like `plan=starter` instead of a vague `on`.",
          "For longer multi-line notes, switch to **`<textarea>`** (note: unlike `<input>`, it has a closing `</textarea>` tag). For long dropdown lists where showing ten radio buttons would clutter the screen, use **`<select>`** filled with **`<option>`** tags.",
        ],
        table: {
          columns: ['Control', 'Best Used For', 'Key Detail'],
          rows: [
            ['`type="text"`', 'Names, cities, short titles', 'Default input type if omitted'],
            ['`type="email"`', 'Email addresses', 'Mobile `@` keyboard + basic format check'],
            ['`type="password"`', 'Secret passphrases', 'Masks typed characters visually'],
            ['`type="number"`', 'Counts, age, quantity', 'Supports `min`, `max`, and `step`'],
            ['`type="checkbox"`', 'Yes/no toggle or pick many', 'Include clear `value` if grouping'],
            ['`type="radio"`', 'Pick exactly one of 2–5 options', 'Share identical `name`, distinct `value`'],
            ['`<textarea>`', 'Multi-line messages or bios', 'Has closing tag; use `rows` for height'],
            ['`<select>`', 'Pick one from a dropdown list', 'Wrap choices inside `<option value="...">`'],
          ],
        },
        code: {
          label: 'Common form controls side by side',
          language: 'html',
          source:
            '<label for="seat-count">Seats needed</label>\n<input id="seat-count" name="seats" type="number" min="1" max="10" value="1">\n\n<label for="topic">Workshop track</label>\n<select id="topic" name="track">\n  <option value="html">HTML Foundations</option>\n  <option value="css">CSS Layout</option>\n</select>\n\n<label for="notes">Accessibility needs</label>\n<textarea id="notes" name="notes" rows="3"></textarea>\n\n<label>\n  <input type="checkbox" name="updates" value="yes">\n  Send me schedule reminders\n</label>',
          explanation:
            "Notice two valid label patterns: matching `for`/`id` (preferred everywhere) and wrapping the `<input>` directly inside `<label>` for compact checkboxes.",
        },
      },
      {
        heading: 'The `name` Attribute, Buttons & What Gets Sent (`FormData`)',
        body: [
          "Here is the single most common beginner surprise with forms: if you forget the **`name`** attribute on an input, the user can type into it beautifully, yet the browser **silently leaves it out** when submitting! Think of `name` as the column header on a spreadsheet and the user's typing as the value placed inside that column.",
          "Whenever a form submits, the browser gathers every enabled control with a `name` into a built-in bundle of key-value pairs called **`FormData`**. When you use `method=\"get\"` on a local HTML file, you can watch that exact `FormData` appear right in your browser's address bar as a **query string** after `?`, like `?fullName=Ada&track=css`—an awesome zero-server way to inspect your own forms today.",
          "Always declare the **`type`** attribute on buttons inside a form. **`<button type=\"submit\">`** sends the form (and fires whenever a user presses Enter in a text field). **`<button type=\"button\">`** stays quiet until JavaScript attaches behavior later (such as 'Show password'). Without an explicit `type`, a `<button>` inside `<form>` secretly defaults to `submit` and accidentally submits the form when clicked!",
        ],
        code: {
          label: 'Buttons and FormData preview',
          language: 'html',
          source:
            '<form action="confirm.html" method="get">\n  <label for="q">Search term</label>\n  <input id="q" name="query" type="text" value="flexbox">\n  <label for="lvl">Level</label>\n  <select id="lvl" name="level">\n    <option value="beginner" selected>Beginner</option>\n    <option value="intermediate">Intermediate</option>\n  </select>\n  <button type="button">Preview tip</button>\n  <button type="submit">Search</button>\n</form>',
          explanation:
            "Clicking 'Preview tip' does not submit because its type is `button`. Clicking 'Search' packages all named inputs into `FormData` and navigates using `method=\"get\"`.",
          output:
            'Resulting URL query string:\nconfirm.html?query=flexbox&level=beginner\n\nEquivalent FormData pairs:\nquery -> "flexbox"\nlevel -> "beginner"',
        },
      },
      {
        heading: 'Built-in Validation, Fieldsets, `aria-describedby` & Server Safety',
        body: [
          "HTML offers helpful built-in checks before a single line of JavaScript is written. Add **`required`** to forbid empty submissions, **`min`** and **`max`** on numbers, **`minlength`** on text/passwords, and **`pattern`** when a value must follow a strict format (like a 5-digit postal code `[0-9]{5}`). If a visitor breaks a rule, the browser automatically stops submission, focuses the problem field, and displays a native bubble tip.",
          "When presenting a group of radio buttons or related checkboxes, wrap them in **`<fieldset>`** and put the shared question inside **`<legend>`**. Visually it draws a tidy frame; for screen readers, it announces the question (*'Shirt size, radio button Medium'*) before every single option.",
          "For extra guidance beneath an input—like password rules—give the hint paragraph an `id` and reference it from the input with **`aria-describedby=\"password-hint\"`**. Screen readers then read the label first and the helpful rule right afterward. Finally, remember one golden security rule you will revisit in Phase 4: **browser validation is a convenience for honest users, never a lock against attackers.** Anyone can open DevTools and remove `required` in two seconds, so every real backend app must always **re-validate all submitted data on the server**.",
        ],
        code: {
          label: 'Fieldset, validation attributes & aria-describedby',
          language: 'html',
          source:
            '<fieldset>\n  <legend>Preferred format</legend>\n  <label>\n    <input type="radio" name="format" value="in-person" required>\n    In person\n  </label>\n  <label>\n    <input type="radio" name="format" value="online">\n    Online livestream\n  </label>\n</fieldset>\n\n<label for="pw">Create password</label>\n<input\n  id="pw"\n  name="password"\n  type="password"\n  minlength="8"\n  required\n  aria-describedby="pw-help"\n>\n<p id="pw-help">Use at least 8 characters. Avoid reusing your email.</p>\n\n<label for="zip">Postal code</label>\n<input id="zip" name="zip" type="text" pattern="[0-9]{5}" title="Enter 5 digits">',
          explanation:
            "Putting `required` on one radio in the group makes choosing *one* option mandatory. `aria-describedby=\"pw-help\"` links the helper sentence straight to the password input in the Accessibility Tree, and `title` clarifies the `pattern` rule.",
        },
      },
    ],
    workedExample: {
      title: 'Building an Accessible Workshop Registration Form',
      scenario:
        "You are creating a local weekend coding workshop signup page (`signup.html`) that collects attendee details, session format, experience track, notes, and a password—and lets you verify the exact submitted pairs via `method=\"get\"`.",
      steps: [
        {
          label: 'Create the `<form>` and core identity fields',
          detail:
            "Wrap everything in `<form action=\"signup.html\" method=\"get\">`. Add labeled text, email, password (with `minlength=\"8\"` and `aria-describedby`), and number (`min=\"1\" max=\"5\"`) fields.",
        },
        {
          label: 'Group radio choices inside `<fieldset>` and `<legend>`',
          detail:
            "Give both attendance radios the shared `name=\"attendance\"` and distinct `value` attributes so the browser enforces a single choice and labels it cleanly for screen readers.",
          code: '<fieldset>\n  <legend>Attendance mode</legend>\n  <label><input type="radio" name="attendance" value="desk" required> Desk seat</label>\n  <label><input type="radio" name="attendance" value="remote"> Remote video</label>\n</fieldset>',
          language: 'html',
        },
        {
          label: 'Add `<select>`, `<textarea>`, and newsletter checkbox',
          detail:
            "Include a track dropdown, an optional multi-line notes box, and an explicit newsletter checkbox with `value=\"yes\"`.",
        },
        {
          label: 'Add explicit buttons and test keyboard + URL output',
          detail:
            "Finish with `<button type=\"submit\">Reserve Seat</button>`. Open `signup.html`, press Tab to step through every control in order, click labels to verify focus, try submitting blank to trigger native bubbles, and finally submit valid data to inspect the `?` query string.",
        },
      ],
      solution: {
        label: 'workshop/signup.html',
        language: 'html',
        source:
          '<!doctype html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Workshop Registration</title>\n  </head>\n  <body>\n    <main>\n      <h1>Weekend Web Workshop</h1>\n      <form action="signup.html" method="get">\n        <p>\n          <label for="attendee">Full name</label>\n          <input id="attendee" name="attendee" type="text" required>\n        </p>\n        <p>\n          <label for="email">Email address</label>\n          <input id="email" name="email" type="email" required>\n        </p>\n        <p>\n          <label for="pin">Portal passcode</label>\n          <input id="pin" name="passcode" type="password" minlength="8" required aria-describedby="pin-hint">\n        </p>\n        <p id="pin-hint">Minimum 8 characters. Real apps never send passwords with GET!</p>\n        <p>\n          <label for="guests">Seats (1 to 5)</label>\n          <input id="guests" name="seats" type="number" min="1" max="5" value="1">\n        </p>\n\n        <fieldset>\n          <legend>Attendance mode</legend>\n          <label><input type="radio" name="attendance" value="desk" required> Desk seat</label>\n          <label><input type="radio" name="attendance" value="remote"> Remote video</label>\n        </fieldset>\n\n        <p>\n          <label for="track">Learning track</label>\n          <select id="track" name="track">\n            <option value="html">HTML Foundations</option>\n            <option value="css">CSS Layouts</option>\n          </select>\n        </p>\n        <p>\n          <label for="notes">Questions or accessibility requests</label>\n          <textarea id="notes" name="notes" rows="3"></textarea>\n        </p>\n        <p>\n          <label>\n            <input type="checkbox" name="newsletter" value="yes">\n            Email me workshop slides afterward\n          </label>\n        </p>\n        <button type="submit">Reserve Seat</button>\n      </form>\n    </main>\n  </body>\n</html>',
      },
      result:
        "Submitting valid inputs reloads `signup.html` with a query string such as `?attendee=Maya&email=maya%40example.com&passcode=...&seats=2&attendance=desk&track=css&notes=&newsletter=yes`. Notice the helpful safety reminder in `#pin-hint`: real login/signup forms always use `method=\"post\"` over HTTPS so secrets never sit in browser history URLs!",
    },
    mistakes: [
      {
        title: 'Using `placeholder` instead of `<label for="...">`',
        why:
          "Placeholders disappear once typing begins, offer weak contrast, and fail to enlarge the click target. Screen-reader users lose track of what the field expects.",
        wrong: '<input type="email" placeholder="Email address">',
        right: '<label for="email">Email address</label>\n<input id="email" name="email" type="email" placeholder="you@example.com">',
        language: 'html',
        fix: "Always pair every input with a visible `<label for=\"...\">` matching the control `id`.",
      },
      {
        title: 'Forgetting `name` or giving radios different `name` attributes',
        why:
          "Inputs missing `name` never appear in `FormData`. Radios with different `name` values act independently, letting visitors check *both* 'Yes' and 'No' at the same time.",
        wrong: '<input type="radio" name="sizeSmall" value="s"> Small\n<input type="radio" name="sizeLarge" value="l"> Large',
        right: '<input type="radio" name="size" value="s"> Small\n<input type="radio" name="size" value="l"> Large',
        language: 'html',
        fix: "Give every control a clear `name`, and ensure all radios in one choice group share the exact same `name`.",
      },
      {
        title: 'Omitting `type` on buttons or treating HTML validation as security',
        why:
          "Inside `<form>`, a bare `<button>` defaults to `type=\"submit\"`, causing accidental submissions. Meanwhile, client-side `required` and `pattern` attributes can be bypassed in DevTools in seconds.",
        wrong: '<button>Show hint</button>',
        right: '<button type="button">Show hint</button>',
        language: 'html',
        fix: "Always write `type=\"button\"` or `type=\"submit\"` explicitly, and remember that real applications re-validate every field on the server.",
      },
    ],
    recap: [
      'Always wire a visible `<label for="x">` to a matching `id="x"`; treat `placeholder` only as a faint example hint, never a label.',
      'Use semantic input types (`email`, `password`, `number`, `checkbox`, `radio`, `<textarea>`, `<select>`) so keyboards and checks adapt automatically.',
      'The `name` attribute supplies keys for `FormData`; omit it and the field is skipped on submit.',
      'Declare `type="submit"` vs `type="button"` explicitly, group radios inside `<fieldset>`/`<legend>`, and link help text with `aria-describedby`.',
      'HTML validation (`required`, `min`, `max`, `pattern`) improves user experience, yet servers must always re-validate untrusted input.',
    ],
    tasks: [
      {
        title: 'Build and Keyboard-Test a Contact Form',
        prompt:
          "Create `contact.html` with a complete feedback form using labels, at least five input types, validation, and a `<fieldset>` radio group.",
        steps: [
          'Add `<form action="contact.html" method="get">` with labeled `text`, `email`, and `number` (rating 1–5) inputs.',
          'Add a `<fieldset>` with `<legend>` asking how the visitor found you, containing 3 radio buttons sharing `name="source"`.',
          'Add a `<select>` subject picker, a `<textarea>` message field, a checkbox, and an `aria-describedby` helper sentence below one input.',
          'Use only the Tab, Arrow, Space, and Enter keys (no mouse!) to fill and submit the form, then inspect the resulting `?` query string in the address bar.',
        ],
        expected:
          "Every field can be reached by Tab, radio buttons cycle via Arrow keys, blank required submissions trigger native browser warnings, and valid submissions display every `name=value` pair in the URL.",
        reference: {
          label: 'contact.html (radio & hint check)',
          language: 'html',
          source:
            '<fieldset>\n  <legend>How did you find us?</legend>\n  <label><input type="radio" name="source" value="friend" required> Friend</label>\n  <label><input type="radio" name="source" value="search"> Web search</label>\n  <label><input type="radio" name="source" value="event"> Local event</label>\n</fieldset>\n<p>\n  <label for="rating">Rating (1–5)</label>\n  <input id="rating" name="rating" type="number" min="1" max="5" aria-describedby="rating-note">\n</p>\n<p id="rating-note">5 means super helpful.</p>',
          note: "Notice you can test `aria-describedby` in DevTools > Accessibility by checking the input's 'Description' field.",
        },
      },
      {
        title: 'Prove Why Server Validation Matters',
        prompt:
          "Open your finished `contact.html` in DevTools and experience firsthand why client-side HTML checks alone cannot enforce security.",
        steps: [
          'Try submitting the form with an empty required email field and confirm the browser blocks you.',
          'Right-click the email `<input>`, pick **Inspect**, double-click the word `required` in the Elements panel, and delete it.',
          'Click Submit again without typing an email address.',
          'Notice how the browser happily submits an empty `email=` value—proving why real backends re-check everything on the server.',
        ],
        expected:
          "You see `email=` appear blank in the URL after removing `required` locally, reinforcing the distinction between helpful UX checks and true server-side validation.",
      },
    ],
    questions: [
      {
        question: 'What is the distinct job of `id` versus `name` on an `<input>` element?',
        options: [
          '`id` connects the control to its `<label for="...">` (and DOM/ARIA references), while `name` supplies the key sent in `FormData` when the form submits.',
          '`id` sends the data to the server, while `name` sets the font size.',
          'They are interchangeable aliases; a form works identically if you delete `name`.',
          '`name` is only required on `<select>` dropdowns, never on text inputs.',
        ],
        correct: 0,
        explanation:
          '`id` uniquely identifies an element on the page (used by `<label for>` and `aria-describedby`), whereas `name` is the key bundled into `FormData` on submit. Leaving off `name` omits the field completely from submitted data.',
      },
      {
        question: 'Why should `placeholder` never replace a real `<label>` element?',
        options: [
          'Because placeholders block the user from pressing Enter to submit.',
          'Because placeholders only work on `<textarea>` elements.',
          'Because placeholders disappear once you type, often have low contrast, and do not give a reliable persistent label or clickable target for users and assistive technology.',
          'Because placeholders turn `method="get"` into `method="post"`.',
        ],
        correct: 2,
        explanation:
          'Placeholders vanish when text is entered, frequently lack readable contrast, and do not provide the dependable label association that `<label for>` delivers.',
      },
      {
        question: 'If a form already uses `required`, `min`, `max`, and `pattern`, why do web apps still re-validate data on the server?',
        options: [
          'Because HTML validation only runs inside Firefox.',
          'Because users or attackers can easily disable HTML attributes in DevTools or bypass the browser entirely, so client checks only help honest users avoid typos.',
          'Because browsers strip all `name` attributes before sending requests.',
          'Because `aria-describedby` turns off HTML validation automatically.',
        ],
        correct: 1,
        explanation:
          'All modern browsers support HTML constraint validation, yet anything running on the user\'s computer can be edited or bypassed. Real apps treat client validation as polite UX and enforce truth on the server.',
      },
    ],
    xray: 'dom',
    xrayNote:
      'Use the DOM X-ray below to see how `<form>`, `<fieldset>`, `<label>`, and `<input>` connect as nested nodes inside the live page tree.',
    nextPreview:
      'Day 05 brings color, typography, and style to your semantic HTML by introducing external CSS stylesheets, selectors, the cascade, and specificity.',
  },
  {
    day: 5,
    title: 'CSS Basics: Selectors, Cascade & Specificity',
    kind: 'Foundation',
    topics: ['External Stylesheets', 'CSS Selectors', 'Cascade & Specificity', 'Inheritance', 'Colors & Typography'],
    minutes: 35,
    overview:
      "Your HTML pages already have solid structure and accessibility—now it is time to paint the walls, choose welcoming fonts, and give every element personality. Today you will connect your first external CSS file, target exact elements with selectors, learn the scoreboard rules behind the cascade and specificity, and inspect winning styles right inside DevTools.",
    objectives: [
      'Link an external `styles.css` stylesheet cleanly in `<head>` and read every part of a CSS rule.',
      'Target elements using element, `.class`, `#id`, descendant, grouping, and pseudo-class selectors.',
      'Predict which conflicting rule wins using source order, specificity `(ID, class, element)`, and inheritance.',
      'Style readable colors (`hex`, `rgb`, `hsl`) and typography, then diagnose overridden rules in DevTools.',
    ],
    prerequisites: 'Days 01–04 — you can write semantic HTML pages and open DevTools.',
    sections: [
      {
        heading: 'Connecting CSS to HTML & Anatomy of a Rule',
        body: [
          "Imagine repainting a 20-page website. If you wrote colors individually onto every paragraph with inline `style=\"...\"` attributes inside HTML, updating one brand color would mean hunting through hundreds of tags. Instead, professionals place all visual instructions in a dedicated **external `.css` file** (commonly `styles.css`) and link it once inside each HTML page's `<head>`.",
          "Look at the link tag: **`<link rel=\"stylesheet\" href=\"styles.css\">`**. Just like `<img>`, `<link>` is a void element with no closing tag. `rel=\"stylesheet\"` tells the browser what relationship the file has, and `href` points to the CSS file using the same relative paths you learned on Day 02.",
          "Every CSS instruction is called a **rule**. It starts with a **selector** (who should be styled?), followed by curly braces `{ ... }` holding one or more **declarations**. Each declaration pairs a **property** (what to change, like `color`), a colon `:`, a **value** (`#1e3a8a`), and a closing semicolon `;`. Comments in CSS use `/* ... */`—different from HTML's `<!-- ... -->`.",
        ],
        code: {
          label: 'Linking styles.css and reading one CSS rule',
          language: 'css',
          source:
            '/* Put this line inside index.html <head>: */\n/* <link rel="stylesheet" href="styles.css"> */\n\n/* A single CSS rule */\np {\n  color: #1f2937;\n  font-size: 16px;\n}',
          explanation:
            "Here `p` is the selector, `{ ... }` is the declaration block, `color: #1f2937;` is one declaration (`color` = property, `#1f2937` = value). Always end declarations with `;` so the next line parses cleanly.",
        },
      },
      {
        heading: 'Targeting Elements with Selectors',
        body: [
          "Selectors are how you point at specific pieces of your HTML without touching the markup itself. An **element selector** like `p` or `h1` styles every matching tag on the page. A **class selector** begins with a dot (`.card`) and matches any element carrying `class=\"card\"`—think of classes as **reusable nametags** you can stick onto as many elements as you want (and an element can wear multiple space-separated classes like `class=\"card featured\"`).",
          "An **ID selector** starts with a hash (`#hero`) and targets a single unique `id=\"hero\"`—use IDs sparingly in CSS because their heavy weight makes styles hard to override later. A **descendant selector** separates two selectors with a **space** (`.card p`), meaning 'any `<p>` nested *somewhere inside* `.card`.'",
          "**Pseudo-classes** begin with a single colon `:` and react to user interaction or state: **`:hover`** styles a link or button while a mouse pointer rests over it, and **`:focus-visible`** draws a crisp outline when someone navigates by keyboard Tab key—essential for accessibility!",
        ],
        table: {
          columns: ['Selector Type', 'Example', 'Matches'],
          rows: [
            ['Element', '`p`', 'Every `<p>` element on the page'],
            ['Class', '`.note`', 'Any element with `class="note"` (reusable)'],
            ['ID', '`#banner`', 'The single element with `id="banner"`'],
            ['Descendant', '`.note p`', 'Any `<p>` nested inside `.note`'],
            ['Grouping', '`h1, h2`', 'All `<h1>` and `<h2>` elements sharing styles'],
            ['Pseudo-class', '`a:hover`, `a:focus-visible`', 'Links during pointer hover or keyboard focus'],
          ],
        },
        code: {
          label: 'Common selector patterns working together',
          language: 'css',
          source:
            'h1, h2 {\n  font-family: "Georgia", serif;\n}\n\n.card {\n  background-color: #f8fafc;\n  border: 1px solid #cbd5e1;\n}\n\n.card p {\n  color: #334155;\n}\n\na:hover,\na:focus-visible {\n  color: #1d4ed8;\n  text-decoration: underline;\n}',
          explanation:
            "Notice how commas let you share declarations across selectors (`h1, h2`), while a space inside `.card p` narrows the target strictly to paragraphs inside `.card`.",
        },
      },
      {
        heading: 'The Cascade, Specificity & Inheritance',
        body: [
          "Sooner or later, two CSS rules will target the exact same paragraph with different colors. That is what the *C* in CSS (**Cascading** Style Sheets) resolves—think of it as a calm, predictable referee following a strict tie-breaking order.",
          "First, the browser calculates **specificity**—a simple three-column scoreboard: **`(ID count, Class / pseudo-class count, Element count)`**. Compare from left to right: a single **ID** (`1,0,0`) beats *any* number of classes (`0,5,0`), and a single **class** (`0,1,0`) beats *any* number of element tags (`0,0,4`). Only when two rules tie on specificity does **source order** decide: the rule appearing **later** in the file wins.",
          "Separately, **inheritance** explains why setting `color` or `font-family` on `<body>` automatically styles every heading, paragraph, and list item inside it—just like children inherit eye color from parents. Text and typography properties generally inherit, while box/layout properties (`border`, `margin`, `padding`, `background`) do *not*, so you never accidentally wrap every nested span in a thick red border!",
        ],
        table: {
          columns: ['Selector', 'Score (ID, Class, Element)', 'Why It Ranks There'],
          rows: [
            ['`p`', '`(0, 0, 1)`', '1 element tag'],
            ['`article p`', '`(0, 0, 2)`', '2 element tags (beats `p`)'],
            ['`.summary`', '`(0, 1, 0)`', '1 class (beats any number of elements)'],
            ['`article .summary:hover`', '`(0, 2, 1)`', '1 class + 1 pseudo-class + 1 element'],
            ['`#hero p`', '`(1, 0, 1)`', '1 ID (beats `.a .b .c .d`!)'],
          ],
        },
        code: {
          label: 'Specificity tie-break in action',
          language: 'css',
          source:
            '/* Score: (0, 1, 0) */\n.lead {\n  color: #0f766e;\n}\n\n/* Score: (0, 0, 1) — even though it comes LATER, it loses! */\np {\n  color: #dc2626;\n}\n\n/* Score: (0, 1, 0) — ties .lead, and wins because it appears later */\n.highlight {\n  color: #1d4ed8;\n}',
          explanation:
            'On `<p class="lead">`, teal `#0f766e` wins because `(0, 1, 0)` outscores `(0, 0, 1)` despite appearing earlier. On `<p class="lead highlight">`, blue `#1d4ed8` wins by source order.',
        },
      },
      {
        heading: 'Colors, Typography & Reading Overridden Styles in DevTools',
        body: [
          "CSS accepts several color notations that all produce the exact same pixels. **Hex codes** (`#1d4ed8`) pack red, green, and blue intensity into compact pairs of digits (0–9 and a–f). **`rgb(29, 78, 216)`** writes the same three channels as familiar 0–255 numbers. **`hsl(221, 83%, 48%)`** stands for *Hue, Saturation, Lightness*—a beginner favorite because you can keep the same hue number and simply raise Lightness from `48%` to `94%` to invent a soft matching background tint!",
          "For readable typography, give **`font-family`** a fallback stack ending in a generic keyword (`sans-serif` or `serif`) in case a visitor's computer lacks your first font. Set comfortable **`font-size`**, choose **`font-weight`** (`400` normal, `600` semibold, `700` bold), and always use a **unitless `line-height`** like `1.5` or `1.6` so line spacing scales smoothly with font size.",
          "Whenever a style refuses to appear, open DevTools > **Elements** and glance at the **Styles** pane on the right. Rules are ordered from highest winner at the top down to losers underneath, and any overridden declaration gets a **strikethrough line**. That single glance tells you instantly whether you wrote a typo (warning triangle icon) or lost a specificity match!",
        ],
        code: {
          label: 'Readable base typography with HSL colors',
          language: 'css',
          source:
            'body {\n  font-family: "Inter", "Segoe UI", system-ui, sans-serif;\n  font-size: 16px;\n  line-height: 1.6;\n  color: hsl(222, 47%, 15%);\n  background-color: hsl(210, 40%, 98%);\n}\n\n.badge {\n  color: hsl(221, 83%, 35%);\n  background-color: hsl(221, 90%, 92%);\n  font-weight: 600;\n}',
          explanation:
            "Notice how `body` sets inherited text defaults once so every paragraph stays consistent. The badge uses the exact same `221` blue hue at `35%` lightness for text and `92%` lightness for a calm tinted background with crisp contrast.",
          output:
            'Crisp dark navy text on an off-white canvas with airy 1.6 line spacing; any `.badge` displays dark blue semibold text on a pale sky-blue pill tint.',
        },
      },
    ],
    workedExample: {
      title: 'Styling a Semantic Reading Notes Page with Clean Specificity',
      scenario:
        "You have a semantic HTML reading-notes page (`index.html`) from Day 03 and want to add calm typography, a cohesive blue-slate palette, distinct note cards, and accessible hover/focus link states—without reaching for `#id` selectors or `!important`.",
      steps: [
        {
          label: 'Link `styles.css` inside `<head>`',
          detail:
            "Create `styles.css` right beside `index.html` and add `<link rel=\"stylesheet\" href=\"styles.css\">` directly after `<title>` inside `<head>`.",
        },
        {
          label: 'Set inherited defaults on `body`',
          detail:
            "Define `font-family`, `line-height: 1.6`, readable dark slate text `color`, and a soft page `background-color` so every element starts harmoniously.",
        },
        {
          label: 'Style cards with single, reusable classes',
          detail:
            "Keep specificity flat at `(0, 1, 0)` using `.note-card` and `.note-card-featured` rather than heavy `#id` rules so overrides stay effortless.",
          code: '.note-card {\n  background-color: #ffffff;\n  border: 1px solid #cbd5e1;\n}\n.note-card-featured {\n  border-left: 4px solid hsl(221, 83%, 48%);\n}',
          language: 'css',
        },
        {
          label: 'Add interactive link states and inspect in DevTools',
          detail:
            "Style `a`, `a:hover`, and `a:focus-visible` with clear contrast and a visible focus outline. Inspect `.note-card-featured` in DevTools > Styles to see both rules layer cleanly.",
        },
      ],
      solution: {
        label: 'reading-notes/styles.css',
        language: 'css',
        source:
          'body {\n  font-family: "Inter", "Segoe UI", system-ui, sans-serif;\n  line-height: 1.6;\n  color: hsl(222, 47%, 15%);\n  background-color: hsl(210, 40%, 98%);\n}\n\nh1, h2 {\n  line-height: 1.25;\n  color: hsl(222, 47%, 11%);\n}\n\na {\n  color: hsl(221, 83%, 45%);\n  text-decoration: underline;\n}\n\na:hover {\n  color: hsl(221, 83%, 30%);\n}\n\na:focus-visible {\n  outline: 2px solid hsl(221, 83%, 48%);\n  outline-offset: 2px;\n}\n\n.note-card {\n  background-color: #ffffff;\n  border: 1px solid #cbd5e1;\n  padding: 16px;\n}\n\n.note-card-featured {\n  border-left: 4px solid hsl(221, 83%, 48%);\n  background-color: hsl(221, 90%, 97%);\n}',
      },
      result:
        "Your plain black-and-white HTML transforms into a calm, legible reading page with consistent inherited fonts, crisp focus rings when tabbing, and highlighted featured notes—all achieved with low, easy-to-maintain `(0, 1, 0)` specificity.",
    },
    mistakes: [
      {
        title: 'Using `#id` selectors everywhere or slapping on `!important`',
        why:
          "`!important` and ID selectors act like shouting matches—once you use them, the only way to override them later is shouting even louder with more `!important` flags.",
        wrong: '#main-title { color: navy !important; }',
        right: '.page-title { color: hsl(222, 60%, 25%); }',
        language: 'css',
        fix: "Style components with clear, single `.class` selectors and let clean source order resolve tweaks naturally.",
      },
      {
        title: 'Missing a semicolon or misspelling a property name',
        why:
          "Unlike some programming languages that crash with loud pop-ups, CSS silently ignores broken declarations so the rest of the page can keep rendering.",
        wrong: 'p {\n  colour: navy\n  font-size: 18px;\n}',
        right: 'p {\n  color: navy;\n  font-size: 18px;\n}',
        language: 'css',
        fix: "Check DevTools > Styles whenever a property does nothing—typos and missing semicolons show a tiny warning icon right beside the line.",
      },
      {
        title: 'Confusing `.card.featured` with `.card .featured`',
        why:
          "That single space completely changes meaning: no space matches *one element wearing both classes*, whereas a space matches a `.featured` child nested *inside* `.card`.",
        wrong: '/* Matches <div class="card featured"> only */\n.card.featured { color: blue; }',
        right: '/* Matches <span class="featured"> inside <div class="card"> */\n.card .featured { color: blue; }',
        language: 'css',
        fix: "Read spaces aloud as 'inside': `.card .featured` means `.featured` inside `.card`.",
      },
    ],
    recap: [
      'Attach external stylesheets with `<link rel="stylesheet" href="styles.css">` in `<head>` instead of duplicating inline `style=""` attributes.',
      'A CSS rule pairs a selector with `{ property: value; }` declarations ending in semicolons.',
      'Prefer reusable `.class` selectors over heavy `#id` selectors, and always style `:focus-visible` for keyboard accessibility.',
      'Specificity scores `(ID, Class, Element)` beat source order; ties go to whichever rule appears later. Typography inherits; borders and spacing do not.',
      'HSL makes color adjustments intuitive, and DevTools > Styles reveals every winning and crossed-out declaration immediately.',
    ],
    tasks: [
      {
        title: 'Style Your Day 03 Semantic Page',
        prompt:
          "Create `styles.css` in your Day 03 workshop folder and link it to give the page clean typography, color contrast, and card separation.",
        steps: [
          'Link `styles.css` inside `<head>` and verify in DevTools > Network that it loads with no 404 error.',
          'Set inherited `font-family`, `line-height: 1.6`, `color`, and `background-color` on `body` using HSL values.',
          'Add reusable `.card` and `.accent` classes onto your `<article>` and `<aside>` elements in HTML and style them in CSS.',
          'Add `:hover` and `:focus-visible` styles on links, then press Tab through the page to confirm the focus outline stands out clearly.',
        ],
        expected:
          "Your page renders cohesive fonts and colors, cards have crisp borders, and pressing Tab draws an unmistakable outline around every link.",
        reference: {
          label: 'workshop/styles.css (starter)',
          language: 'css',
          source:
            'body {\n  font-family: "Inter", system-ui, sans-serif;\n  line-height: 1.6;\n  color: hsl(220, 25%, 18%);\n  background-color: hsl(210, 30%, 97%);\n}\n.card {\n  background-color: #ffffff;\n  border: 1px solid hsl(214, 32%, 85%);\n  padding: 16px;\n}\na:focus-visible {\n  outline: 2px solid hsl(221, 83%, 48%);\n  outline-offset: 2px;\n}',
          note: "Check DevTools > Network right after refreshing: if the filename is misspelled, you will spot a red status error next to `styles.css`.",
        },
      },
      {
        title: 'Trigger and Inspect a Specificity Battle',
        prompt:
          "Deliberately make three CSS rules fight over the same paragraph's color and read the referee's decision in DevTools.",
        steps: [
          'Give one paragraph `class="lead"` and write a `.lead` rule first, a `p` rule second, and a `main .lead` rule third—all setting different `color` values.',
          'Refresh and observe which color wins on screen.',
          'Right-click the paragraph, choose **Inspect**, and read the **Styles** pane from top to bottom.',
          'Notice how the losing rules are struck through, and hover over each selector in DevTools to see its `(ID, Class, Element)` specificity tooltip.',
        ],
        expected:
          "`main .lead` `(0, 1, 1)` beats `.lead` `(0, 1, 0)`, which beats `p` `(0, 0, 1)`, and you can see both crossed-out declarations in DevTools.",
      },
    ],
    questions: [
      {
        question: 'Which of these CSS selectors has the highest specificity score?',
        options: [
          '`.hero .intro .lead .text`',
          '`main section article p`',
          '`#banner p`',
          '`div.intro`',
        ],
        correct: 2,
        explanation:
          'Specificity compares `(ID, Class, Element)` from left to right. `#banner p` scores `(1, 0, 1)`, so its single ID beats `.hero .intro .lead .text` `(0, 4, 0)` and every other option.',
      },
      {
        question: 'If you set the following properties on `body`, which one is inherited automatically by nested `<p>` elements?',
        options: [
          '`border: 2px solid black`',
          '`margin: 24px`',
          '`padding: 16px`',
          '`color: #1e293b`',
        ],
        correct: 3,
        explanation:
          'Text and font properties such as `color`, `font-family`, and `line-height` inherit down to child elements. Box properties (`border`, `margin`, `padding`) never inherit automatically.',
      },
      {
        question: 'Two CSS rules have the exact same specificity score `(0, 1, 0)` and both set `color` on the same element. Which color wins?',
        options: [
          'Whichever color is darker.',
          'Whichever rule appears later in the stylesheet (source order).',
          'Whichever rule appears earlier in the stylesheet.',
          'Neither—the browser averages both colors.',
        ],
        correct: 1,
        explanation:
          'When specificity ties, the cascade uses source order: the last matching declaration read by the browser wins. Darkness and color averaging are never used.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Open the Layout X-ray below to see how CSS rules attach visual properties to individual HTML boxes on the screen.',
    nextPreview:
      'Day 06 unlocks CSS sizing mastery: relative units (`rem`, `em`, `%`, `vw`/`vh`), `display` modes, the four box model layers, and the essential `border-box` reset.',
  },
  {
    day: 6,
    title: 'CSS Units, Display & the Box Model',
    kind: 'Foundation',
    topics: ['CSS Units', 'Display Modes', 'Box Model Layers', 'Margin Collapsing', 'border-box Reset'],
    minutes: 35,
    overview:
      "Every single element on a web page—whether a giant banner, a tiny link, or a single bold word—is secretly a **rectangle** drawn by the browser. Today you will learn how to size those rectangles with smart relative units, control whether they stack or sit side by side, master the four box model layers, and defuse the classic `width: 100%` overflow bug forever.",
    objectives: [
      'Choose appropriately among `px`, `rem`, `em`, `%`, `vw`, and `vh` so typography and layouts scale cleanly.',
      'Contrast `display: block`, `inline`, `inline-block`, and `none` in terms of line breaks and sizing.',
      'Measure and adjust content, padding, border, and margin layers—including vertical margin collapsing—in DevTools.',
      'Explain why `content-box` causes overflow math and apply the universal `box-sizing: border-box` reset.',
    ],
    prerequisites: 'Day 05 — linking external stylesheets, selectors, and inspecting rules in DevTools.',
    sections: [
      {
        heading: 'Choosing the Right CSS Units: Fixed vs Relative',
        body: [
          "Measuring a website strictly in fixed pixels (`px`) is like writing instructions saying 'sit exactly 6 feet away from the fireplace' regardless of room size. Relative units behave smarter: they say 'use 1.5 times the reader's chosen comfortable text size' or 'fill 50% of the box holding you.'",
          "**`rem`** (*root em*) is the gold standard for font sizes and spacing because it scales relative to the root `<html>` font size (usually `16px` by default). If a visitor with low vision raises their browser's default font size to `20px`, every `rem` measurement grows harmoniously with them! **`em`** scales relative to the *element's own* (or parent's) font size—handy for button padding that grows with button text, yet tricky when nested because `1.2em` inside `1.2em` multiplies to `1.44em`.",
          "For layout dimensions, **`%`** measures relative to the parent container's width/height, while **`vw`** and **`vh`** measure 1% of the browser window (*viewport*) width or height (`100vh` equals full screen height).",
        ],
        table: {
          columns: ['Unit', 'Relative To', 'Best Everyday Use'],
          rows: [
            ['`px`', 'Fixed CSS pixel', 'Hairline borders (`1px`), tiny shadows, exact radii'],
            ['`rem`', 'Root `<html>` font size (default `16px`)', 'Font sizes, padding, margins, gaps (`1.5rem` = `24px`)'],
            ['`em`', 'Current element font size', 'Padding inside buttons/badges scaling with text'],
            ['`%`', 'Parent container dimension', 'Fluid widths (`width: 100%`, `max-width: 80%`)'],
            ['`vw` / `vh`', '1% of viewport width / height', 'Full-height hero bands (`min-height: 100vh`)'],
          ],
        },
        code: {
          label: 'Scaling typography and spacing with rem and em',
          language: 'css',
          source:
            'h1 {\n  font-size: 2rem;      /* 32px at default 16px root */\n  margin-bottom: 1rem;  /* 16px */\n}\n\np {\n  font-size: 1rem;      /* 16px */\n  max-width: 65ch;      /* ~65 characters wide for easy reading */\n}\n\n.pill-btn {\n  font-size: 1rem;\n  padding: 0.5em 1em;   /* Scales automatically if font-size grows */\n}',
          explanation:
            "`ch` is a neat bonus unit equal to the width of the character `0`—setting `max-width: 65ch` stops paragraphs from stretching uncomfortably wide across large monitors.",
        },
      },
      {
        heading: 'How Elements Flow: `block`, `inline`, `inline-block` & `none`',
        body: [
          "The **`display`** property decides how an element shares space with neighbors. **`block`** elements (such as `<h1>`, `<p>`, `<section>`, `<div>`) always claim a **fresh line** and expand to fill all available horizontal width. You can freely give them `width`, `height`, and all four sides of `padding` and `margin`.",
          "**`inline`** elements (such as `<span>`, `<a>`, `<strong>`, `<em>`) behave like words in a sentence—they sit side by side and wrap smoothly across lines. Crucially, inline elements **ignore `width`, `height`, and top/bottom `margin`**, and their top/bottom `padding` paints visually without pushing neighboring lines apart!",
          "**`inline-block`** blends both worlds: it stays neatly inline with neighbors while fully respecting `width`, `height`, and vertical padding/margins—ideal for pill tags or button-styled links. Finally, **`display: none`** removes an element completely from the layout and Accessibility Tree (unlike `visibility: hidden`, which leaves an invisible blank hole).",
        ],
        table: {
          columns: ['Display Value', 'New Line?', 'Honors width / height?', 'Honors Vertical Margin?'],
          rows: [
            ['`block`', 'Yes', 'Yes', 'Yes'],
            ['`inline`', 'No', 'No (ignored)', 'No (ignored)'],
            ['`inline-block`', 'No', 'Yes', 'Yes'],
            ['`none`', 'Removed completely', 'N/A', 'N/A'],
          ],
        },
        code: {
          label: 'Turning an inline link into a properly padded button',
          language: 'css',
          source:
            '.cta-link {\n  display: inline-block;\n  padding: 0.625rem 1.25rem;\n  margin-top: 1rem;\n  background-color: hsl(221, 83%, 48%);\n  color: #ffffff;\n  text-decoration: none;\n  border-radius: 6px;\n}',
          explanation:
            "Because `<a>` defaults to `inline`, adding `margin-top` or big vertical `padding` would not push surrounding content away until you upgrade it to `display: inline-block`.",
        },
      },
      {
        heading: 'The Four Box Model Layers & Margin Collapsing',
        body: [
          "Picture a framed photograph hanging on a gallery wall. The photo itself is the **content** (text or image). The thick white cardboard mat around the photo is **padding** (inner breathing room—shares the element's background color). The wooden frame around the mat is the **border**. And the empty wall space separating one framed picture from the next picture is **margin** (transparent outer push).",
          "Both `padding` and `margin` accept 1, 2, or 4 values following **clock order** (top, right, bottom, left): `padding: 1rem;` sets all four sides, `padding: 0.5rem 1rem;` sets top/bottom then left/right, and `padding: 1rem 2rem 0.5rem 0;` sets each side clockwise starting from noon.",
          "One quirky rule trips up nearly every beginner: **vertical margin collapsing**. When two stacked block paragraphs sit back-to-back—the top one with `margin-bottom: 1.5rem` (`24px`) and the bottom one with `margin-top: 1rem` (`16px`)—they do *not* stand `40px` apart! Instead, their vertical margins overlap and collapse down to the **single larger value (`24px`)**. Horizontal left/right margins and padding *never* collapse.",
        ],
        code: {
          label: 'Four box layers and shorthand clock order',
          language: 'css',
          source:
            '.callout {\n  width: 20rem;\n  padding: 1rem 1.5rem;        /* top/bottom 1rem, left/right 1.5rem */\n  border: 2px solid #94a3b8;\n  margin: 0 auto 1.5rem;       /* top 0, left/right centered, bottom 1.5rem */\n  background-color: #f8fafc;\n}',
          explanation:
            "Bonus trick! Setting `margin-left: auto` and `margin-right: auto` on a `block` element with a fixed `width` or `max-width` centers it horizontally inside its parent. Inspect this box in DevTools > Computed to see the colorful nested diagram of content, padding, border, and margin.",
          output:
            'Centered slate box with 16px top/bottom inner space, 24px left/right inner space, a 2px crisp border, and 24px space beneath it.',
        },
      },
      {
        heading: '`content-box` vs `border-box` & the Overflow Math Trap',
        body: [
          "Here is the classic layout headache that puzzles everyone on Week 1: you write `width: 100%; padding: 20px; border: 2px solid;` expecting the box to fit snugly across the screen—and suddenly a sneaky **horizontal scrollbar** appears!",
          "Why? Because CSS's historical default is **`box-sizing: content-box`**, which applies `width` *strictly to the inner photo*, then **adds** padding and border *outside* it. So `100% + 20px left + 20px right + 2px left + 2px right` equals **`100% + 44px`**, spilling right past the screen edge!",
          "Setting **`box-sizing: border-box`** flips the math to match human intuition: `width` now covers **content + padding + border combined**. Inside `width: 100%`, the inner text area automatically narrows by `44px` so the outer frame lands at *exactly* `100%`. Every modern stylesheet begins with the famous **universal reset** shown below—`*::before` and `*::after` simply ensure CSS-generated decorative pseudo-elements inherit the same sensible math too.",
        ],
        code: {
          label: 'Universal border-box reset + width comparison',
          language: 'css',
          source:
            '*, *::before, *::after {\n  box-sizing: border-box;\n}\n\n.panel {\n  width: 300px;\n  padding: 20px;\n  border: 5px solid #334155;\n}',
          explanation:
            "With `content-box` (default), `.panel` balloons to `300 + 40 + 10 = 350px` wide. With `border-box`, `.panel` measures **exactly `300px`** outer edge to outer edge, and its inner content shrinks politely to `250px`.",
          output:
            'content-box total rendered width: 350px (causes overflow at width: 100%)\nborder-box total rendered width:  300px (matches your design cleanly)',
        },
      },
    ],
    workedExample: {
      title: 'Fixing an Overflowing Profile Card & Building Predictable Spacing',
      scenario:
        "You built a profile banner card with `width: 100%`, `padding: 1.5rem`, and a `2px` border, yet it overflows its parent box, its 'Follow' link ignores vertical padding, and font sizes are stuck in rigid pixels.",
      steps: [
        {
          label: 'Put the universal `border-box` reset at line 1',
          detail:
            "Adding `*, *::before, *::after { box-sizing: border-box; }` at the very top of `styles.css` immediately pulls the overflowing `padding` and `border` back inside `width: 100%`.",
        },
        {
          label: 'Switch rigid `px` typography and spacing to `rem`',
          detail:
            "Replace `font-size: 24px` with `1.5rem` and `padding: 24px` with `1.5rem`, keeping only hairline borders in `px`.",
        },
        {
          label: 'Upgrade the action link to `inline-block`',
          detail:
            "Convert `.follow-btn` (`<a>`) to `display: inline-block` with `em` padding so it sits nicely below the bio and fully honors vertical spacing.",
          code: '.follow-btn {\n  display: inline-block;\n  padding: 0.5em 1.1em;\n  margin-top: 0.75rem;\n}',
          language: 'css',
        },
        {
          label: 'Verify exact pixels inside DevTools Box Model',
          detail:
            "Select `.profile-card`, open the **Computed** tab in DevTools, and hover over content, padding, border, and margin layers to verify total width never exceeds the parent.",
        },
      ],
      solution: {
        label: 'profile/styles.css',
        language: 'css',
        source:
          '*, *::before, *::after {\n  box-sizing: border-box;\n}\n\nbody {\n  font-family: "Inter", system-ui, sans-serif;\n  font-size: 1rem;\n  line-height: 1.6;\n  margin: 0;\n  padding: 1.5rem;\n  background-color: hsl(210, 40%, 98%);\n}\n\n.profile-card {\n  width: 100%;\n  max-width: 28rem;\n  margin: 0 auto;\n  padding: 1.5rem;\n  border: 2px solid #cbd5e1;\n  border-radius: 0.75rem;\n  background-color: #ffffff;\n}\n\n.profile-card h1 {\n  font-size: 1.5rem;\n  margin: 0 0 0.5rem;\n}\n\n.profile-card p {\n  margin: 0 0 1rem;\n  color: #475569;\n}\n\n.follow-btn {\n  display: inline-block;\n  padding: 0.5em 1.1em;\n  background-color: hsl(221, 83%, 48%);\n  color: #ffffff;\n  text-decoration: none;\n  font-weight: 600;\n  border-radius: 0.375rem;\n}',
      },
      result:
        "The card sits centered with zero horizontal scrollbar on both narrow phones and wide laptops. Its total outer width stays capped at `448px` (`28rem`) including borders and padding, and the 'Follow' button cleanly reserves clickable height and spacing.",
    },
    mistakes: [
      {
        title: 'Setting `width`, `height`, or vertical `margin` on an `inline` element',
        why:
          "Inline elements like `<span>` and `<a>` ignore explicit dimensions and vertical margins by specification—so your rule silently appears broken.",
        wrong: 'a.button {\n  width: 180px;\n  margin-top: 20px;\n}',
        right: 'a.button {\n  display: inline-block;\n  width: 180px;\n  margin-top: 20px;\n}',
        language: 'css',
        fix: "Add `display: inline-block` (or `block`) whenever a link or span needs dimensions or vertical spacing.",
      },
      {
        title: 'Adding `width: 100%` + padding + border without `border-box`',
        why:
          "Under default `content-box`, padding and border add *on top of* `100%`, pushing the box off the right edge of its container and spawning a horizontal scrollbar.",
        wrong: '.box {\n  width: 100%;\n  padding: 24px;\n  border: 2px solid #ccc;\n}',
        right: '*, *::before, *::after { box-sizing: border-box; }\n.box {\n  width: 100%;\n  padding: 1.5rem;\n  border: 2px solid #ccc;\n}',
        language: 'css',
        fix: "Start every stylesheet with the universal `box-sizing: border-box` reset so widths always stay predictable.",
      },
      {
        title: 'Expecting stacked vertical margins to add together',
        why:
          "Vertical margins between sibling block elements collapse to whichever single margin is larger—`20px` + `30px` equals `30px`, never `50px`.",
        wrong: '/* Expecting 50px gap between h2 and p */\nh2 { margin-bottom: 20px; }\np  { margin-top: 30px; }',
        right: '/* Set margin in one direction consistently (e.g. bottom) */\nh2 { margin: 0 0 1.5rem; }\np  { margin: 0 0 1rem; }',
        language: 'css',
        fix: "Pick a consistent single-direction habit (usually `margin-bottom`) so vertical rhythm never surprises you.",
      },
    ],
    recap: [
      'Use `rem` for font sizes and spacing so user browser zoom preferences work; save `px` mostly for thin borders and use `%`/`vw`/`vh` for layout spans.',
      '`block` breaks lines and accepts sizing; `inline` flows in sentences and ignores `width`/`height`/vertical margins; `inline-block` bridges both; `none` removes layout space.',
      'The four box model layers run outward from content -> padding -> border -> margin, using clock order (top, right, bottom, left).',
      'Adjacent vertical block margins collapse to the single larger margin; padding and horizontal margins never collapse.',
      'Always begin stylesheets with `*, *::before, *::after { box-sizing: border-box; }` so `width: 100%` plus padding and border never overflows.',
    ],
    tasks: [
      {
        title: 'Compare `content-box` vs `border-box` Live in DevTools',
        prompt:
          "Create `box-lab/index.html` and `box-lab/styles.css` with two identical-looking full-width callout boxes inside a `320px` wrapper—one using `content-box`, one using `border-box`.",
        steps: [
          'Create a `.wrapper` with `width: 320px; border: 2px dashed #64748b;`.',
          'Inside it, place `.box-content` (`box-sizing: content-box`) and `.box-border` (`box-sizing: border-box`), both with `width: 100%; padding: 1.5rem; border: 4px solid #1d4ed8;`.',
          'Open the page in your browser and inspect each box inside DevTools > **Computed** box diagram.',
          'Record the exact total rendered pixel width of both boxes (`376px` overflowing outside the dashed line vs `320px` fitting neatly inside).',
        ],
        expected:
          "`.box-content` visibly bursts past the right dashed border of `.wrapper`, while `.box-border` aligns flush inside the dashed border with zero overflow.",
        reference: {
          label: 'box-lab/styles.css',
          language: 'css',
          source:
            '.wrapper {\n  width: 320px;\n  border: 2px dashed #64748b;\n}\n.box-content,\n.box-border {\n  width: 100%;\n  padding: 24px;\n  border: 4px solid #1d4ed8;\n  margin-bottom: 16px;\n}\n.box-content { box-sizing: content-box; }\n.box-border  { box-sizing: border-box; }',
          note: "Check the exact math: `320 + 24 + 24 + 4 + 4 = 376px` for `content-box` versus `320px` exact for `border-box`!",
        },
      },
      {
        title: 'Build a Responsive Centered Card with `rem` and Pill Tag',
        prompt:
          "Apply the universal `border-box` reset to build an article card with a pill tag (`display: inline-block`) and verify margin collapsing between two stacked paragraphs.",
        steps: [
          'Add `*, *::before, *::after { box-sizing: border-box; }` at line 1 of your stylesheet.',
          'Build a `.card` with `width: 100%; max-width: 30rem; margin: 2rem auto; padding: 1.5rem;`.',
          'Style a `<span class="tag">CSS</span>` with `display: inline-block`, background tint, and `padding: 0.25em 0.75em`.',
          'Stack two `<p>` tags with `margin-bottom: 24px` and `margin-top: 16px` and confirm in DevTools that the gap measures `24px`, not `40px`.',
        ],
        expected:
          "The card scales down cleanly on a narrow browser window with no horizontal scrollbar, the pill tag honors vertical padding, and the orange margin bars overlap in DevTools.",
      },
    ],
    questions: [
      {
        question: 'Under CSS default `box-sizing: content-box`, what is the total rendered width of a box with `width: 300px; padding: 20px; border: 5px solid;`?',
        options: [
          '`300px`',
          '`350px`',
          '`325px`',
          '`340px`',
        ],
        correct: 1,
        explanation:
          '`content-box` adds left and right padding (`20 + 20 = 40px`) plus left and right borders (`5 + 5 = 10px`) *outside* `width: 300px`, totaling `350px`. Under `border-box`, total width would remain `300px`.',
      },
      {
        question: 'A heading has `margin-bottom: 24px` and the paragraph directly below it has `margin-top: 16px`. How much vertical space separates them in normal block flow?',
        options: [
          '`40px`',
          '`16px`',
          '`8px`',
          '`24px`',
        ],
        correct: 3,
        explanation:
          'Adjacent vertical margins on block elements collapse into the single larger value. `max(24px, 16px) = 24px`.',
      },
      {
        question: 'Which CSS unit scales typography cleanly when a reader increases their browser default font size in accessibility settings?',
        options: [
          '`rem`',
          '`px`',
          '`vw`',
          '`vh`',
        ],
        correct: 0,
        explanation:
          '`rem` scales relative to the root `<html>` font size, so changing browser font preferences scales text proportionally. `px` stays rigid, and `vw`/`vh` track window size rather than reader font preferences.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Explore the Layout X-ray below to inspect content, padding, border, and margin bands side by side and watch `border-box` keep totals exact.',
    nextPreview:
      'Day 07 lifts elements out of normal document flow with `position` (`relative`, `absolute`, `fixed`, `sticky`), `inset`, and `z-index` stacking contexts.',
  },
  {
    day: 7,
    title: 'CSS Positioning, Stacking Context & Layering',
    kind: 'Concept',
    topics: ['Normal Flow & static', 'relative & absolute', 'fixed & sticky', 'Offset & inset', 'z-index & Stacking'],
    minutes: 35,
    overview:
      "Most of a webpage stacks neatly top to bottom—until you need a red notification dot pinned to a bell icon, a navigation bar that stays visible as you scroll, or a caption floating across the bottom edge of a photo. Today you will master CSS `position`, `inset` offsets, and the secret behind why `z-index: 9999` sometimes mysteriously loses to `z-index: 2`.",
    objectives: [
      'Differentiate normal flow (`static`) from `relative`, `absolute`, `fixed`, and `sticky` positioning.',
      'Anchor `position: absolute` overlays accurately inside a `position: relative` parent using `top`/`right`/`bottom`/`left` or `inset`.',
      'Spot and fix the `overflow: hidden` trap that stops `position: sticky` headers from sticking.',
      'Predict front-to-back layering with `z-index` and explain how stacking contexts trap child elements.',
    ],
    prerequisites: 'Day 06 — the box model, display modes, and `border-box` sizing.',
    sections: [
      {
        heading: 'Normal Flow & `position: static` vs `relative`',
        body: [
          "By default, every element lives in **normal document flow** (`position: static`): blocks stack vertically like books on a shelf, and inline items run left to right. While an element is `static`, offset properties (`top`, `right`, `bottom`, `left`) and `z-index` are completely ignored.",
          "Think of **`position: relative`** like standing up from your theater seat and leaning two inches to the right: **your empty seat stays reserved** in normal flow so neighbors never slide in to steal it. You can nudge the element visually with `top` or `left`, yet layout space remains untouched.",
          "In real-world CSS, developers rarely use `relative` to shove text around—its superpower is acting as the **anchor box (containing block)** for `position: absolute` children tucked inside it!",
        ],
        code: {
          label: 'Normal flow vs nudged relative anchor',
          language: 'css',
          source:
            '.box-default {\n  position: static;  /* Default; top/left do nothing here */\n}\n\n.badge-anchor {\n  position: relative; /* Keeps its seat AND anchors absolute children */\n  display: inline-block;\n}',
          explanation:
            "Notice we did not even pass `top` or `left` to `.badge-anchor`—simply declaring `position: relative` silently turns it into a coordinate frame for any absolutely positioned badge inside.",
        },
      },
      {
        heading: 'Pinning Inside a Parent with `position: absolute`',
        body: [
          "Setting **`position: absolute`** completely lifts an element **out of normal flow**. Siblings immediately slide up as though it vanished, and the element floats freely to whatever coordinates you specify via **`top`**, **`right`**, **`bottom`**, and **`left`**—or the crisp **`inset`** shorthand (clock order: `inset: top right bottom left;`).",
          "Which box measures those coordinates? The browser walks *upward* through parent elements searching for the **nearest ancestor whose `position` is anything other than `static`** (usually `position: relative`). If it climbs all the way to `<html>` without finding one, the element flies off to anchor itself against the page edge / initial containing block instead!",
          "This pair—`position: relative` on the wrapper plus `position: absolute` on the overlay—drives notification dots, 'Sale' corner ribbons, close `×` buttons inside modals, and caption scrims across the bottom of photos.",
        ],
        code: {
          label: 'Notification badge pinned to a bell button',
          language: 'css',
          source:
            '.icon-btn {\n  position: relative;\n  display: inline-block;\n  padding: 0.6rem 0.9rem;\n}\n\n.badge {\n  position: absolute;\n  top: -0.4rem;\n  right: -0.4rem;\n  background-color: #dc2626;\n  color: #ffffff;\n  font-size: 0.75rem;\n  padding: 0.15rem 0.45rem;\n  border-radius: 999px;\n}\n\n/* Shorthand example for bottom photo caption overlay: */\n.card-caption {\n  position: absolute;\n  inset: auto 0 0 0; /* top auto, right 0, bottom 0, left 0 */\n}',
          explanation:
            "Negative offsets (`top: -0.4rem; right: -0.4rem;`) gently overlap the badge across the button's top-right corner. On `.card-caption`, `inset: auto 0 0 0` pins the caption flush across the entire bottom edge while letting its height grow with text.",
        },
      },
      {
        heading: 'Viewport & Scroll Pinning: `fixed` and `sticky`',
        body: [
          "**`position: fixed`** removes an element from flow and glues it permanently to the **browser viewport** (screen window), ignoring scrollbars. Use it for floating 'Back to top' buttons or always-on cookie banners. Because fixed elements float above content, add matching `padding-top` or `padding-bottom` to `body` or `main` so your first heading does not hide underneath!",
          "**`position: sticky`** is a clever hybrid between `relative` and `fixed`. An element scrolls normally down the page until it reaches a threshold you specify (such as **`top: 0`**), at which point it pins itself against the viewport—*until* the bottom edge of its parent container scrolls past and carries it away. Sticky headers and alphabetized contact headings rely on this exact behavior.",
          "Watch out for the number-one `sticky` gotcha: **putting `overflow: hidden` or `overflow: auto` on an ancestor element** tells the browser to trap scrolling inside that box, which silently breaks `position: sticky` relative to the main window! Use `overflow-x: clip` if you only need to clip sideways spillover without breaking sticky.",
        ],
        table: {
          columns: ['Value', 'Stays in Normal Flow?', 'Anchored To', 'Classic Use Case'],
          rows: [
            ['`static`', 'Yes', 'Normal flow', 'Default for all elements'],
            ['`relative`', 'Yes (seat reserved)', 'Its own normal spot', 'Containing block for `absolute`'],
            ['`absolute`', 'No (siblings collapse)', 'Nearest non-`static` ancestor', 'Badges, ribbons, card captions'],
            ['`fixed`', 'No (floats over page)', 'Browser viewport', 'Floating help button, modal backdrop'],
            ['`sticky`', 'Yes (until pinned)', 'Scroll viewport inside parent', 'Sticky top navbar, table header'],
          ],
        },
        code: {
          label: 'Sticky top bar with solid backdrop',
          language: 'css',
          source:
            '.site-header {\n  position: sticky;\n  top: 0;\n  background-color: #ffffff;\n  border-bottom: 1px solid #cbd5e1;\n  z-index: 10;\n}',
          explanation:
            "Without `top: 0`, `position: sticky` does nothing at all! Adding a solid `background-color` keeps scrolling body text from bleeding unreadably behind the navbar.",
        },
      },
      {
        heading: '`z-index` & Stacking Contexts: Who Sits on Top?',
        body: [
          "Flat screens still stack layers front-to-back along the invisible Z-axis (pointing straight toward your eyes). By default, browsers follow **painter's order**: elements written later in HTML paint *on top of* earlier elements. Setting **`z-index`** (an integer like `1`, `10`, `100`) overrides that order—remember it only activates on positioned elements (anything except `static`, plus flex/grid children later).",
          "Now for the puzzle that confuses even intermediate engineers: *'Why did my tooltip with `z-index: 9999` end up hidden **behind** a header with `z-index: 2`?'* Meet **stacking contexts**. Imagine two sealed office folders sitting on a desk: Folder A is stacked on the bottom (`z-index: 1`) and Folder B sits on top (`z-index: 2`). No matter how boldly you write `9999` on a sticky note stuffed *inside* Folder A, **it can never rise above Folder B!**",
          "Certain CSS declarations quietly create a brand-new stacking context folder—most commonly `position: relative/absolute/fixed/sticky` *combined with* a numeric `z-index` (anything other than `auto`), `opacity` less than `1`, or `transform`. When layering breaks, climb upward in DevTools to spot which parent sealed the lower folder!",
        ],
        code: {
          label: 'How a parent stacking context traps z-index: 9999',
          language: 'css',
          source:
            '.panel-a {\n  position: relative;\n  z-index: 1; /* Seals a stacking context at level 1 */\n}\n.panel-a .tooltip {\n  position: absolute;\n  z-index: 9999; /* Trapped inside level 1! */\n}\n\n.panel-b {\n  position: relative;\n  z-index: 2; /* Whole folder sits ABOVE panel-a and its tooltip */\n}',
          explanation:
            "Compare parents inside the same stacking context first: `.panel-b` (`2`) beats `.panel-a` (`1`), so `.tooltip` is permanently trapped underneath `.panel-b` despite wearing `9999`.",
          output:
            'Paint order from back to front:\n1. .panel-a (level 1)\n2. .panel-a .tooltip (stuck inside level 1!)\n3. .panel-b (level 2 — covers the tooltip)',
        },
      },
    ],
    workedExample: {
      title: 'Building a Sticky Header, Card Overlay & Notification Badge',
      scenario:
        "You are polishing an article feed header with three real-world positioning patterns: a sticky top navigation bar, a bell notification button with a floating unread count badge, and a featured photo card with a dark bottom caption overlay.",
      steps: [
        {
          label: 'Anchor the sticky `<header>` above scrolling cards',
          detail:
            "Give `.site-header` `position: sticky; top: 0; z-index: 20;` and a solid white background. Confirm no outer wrapper has `overflow: hidden`.",
        },
        {
          label: 'Pin the red unread count inside the bell button',
          detail:
            "Make `.notify-btn` `position: relative`, then place `.notify-badge` inside with `position: absolute; top: -0.35rem; right: -0.35rem;`.",
          code: '.notify-btn { position: relative; }\n.notify-badge { position: absolute; top: -0.35rem; right: -0.35rem; }',
          language: 'css',
        },
        {
          label: 'Layer a bottom caption overlay on the featured card',
          detail:
            "Give `.media-card` `position: relative; overflow: hidden; border-radius: 0.75rem;` (clipping image corners safely—*not* wrapping the sticky header!). Pin `.media-caption` along the bottom with `inset: auto 0 0 0;` and a semi-transparent dark backdrop so white text stays readable.",
        },
        {
          label: 'Scroll and verify layering order',
          detail:
            "Scroll down past the card: `.media-card` slides cleanly *underneath* `.site-header` because `.site-header` holds `z-index: 20` while `.media-card` creates no higher stacking context.",
        },
      ],
      solution: {
        label: 'feed/styles.css',
        language: 'css',
        source:
          '*, *::before, *::after { box-sizing: border-box; }\n\nbody {\n  margin: 0;\n  font-family: "Inter", system-ui, sans-serif;\n  line-height: 1.6;\n}\n\n.site-header {\n  position: sticky;\n  top: 0;\n  z-index: 20;\n  padding: 0.75rem 1.5rem;\n  background-color: #ffffff;\n  border-bottom: 1px solid #cbd5e1;\n}\n\n.notify-btn {\n  position: relative;\n  display: inline-block;\n  padding: 0.4rem 0.85rem;\n  border: 1px solid #94a3b8;\n  border-radius: 0.5rem;\n  background-color: #f8fafc;\n}\n\n.notify-badge {\n  position: absolute;\n  top: -0.45rem;\n  right: -0.45rem;\n  padding: 0.1rem 0.4rem;\n  border-radius: 999px;\n  background-color: #dc2626;\n  color: #ffffff;\n  font-size: 0.75rem;\n  font-weight: 700;\n}\n\n.feed {\n  max-width: 36rem;\n  margin: 2rem auto;\n  padding: 0 1rem;\n}\n\n.media-card {\n  position: relative;\n  border-radius: 0.75rem;\n  overflow: hidden;\n  margin-bottom: 2rem;\n}\n\n.media-card img {\n  display: block;\n  width: 100%;\n  height: auto;\n}\n\n.media-caption {\n  position: absolute;\n  inset: auto 0 0 0;\n  padding: 1rem;\n  background: rgba(15, 23, 42, 0.78);\n  color: #ffffff;\n}',
      },
      result:
        "Scrolling glides the featured photo cards cleanly underneath the pinned white header without bleed-through. The red `3` badge hugs the top-right corner of the bell button, and the photo caption stays anchored neatly across the card's bottom edge with strong white-on-dark contrast.",
    },
    mistakes: [
      {
        title: 'Using `position: absolute` without a `position: relative` parent',
        why:
          "Without a positioned ancestor nearby, the badge skips past the card or button and shoots off to the far corner of the entire viewport.",
        wrong: '.card { padding: 1rem; }\n.badge { position: absolute; top: 8px; right: 8px; }',
        right: '.card { position: relative; padding: 1rem; }\n.badge { position: absolute; top: 8px; right: 8px; }',
        language: 'css',
        fix: "Almost every time you write `position: absolute`, double-check which ancestor owns `position: relative`.",
      },
      {
        title: 'Putting `overflow: hidden` on a wrapper around `position: sticky`',
        why:
          "Ancestors with `overflow: hidden`, `auto`, or `scroll` become the scroll container, preventing a sticky navbar from clinging to the main window viewport.",
        wrong: '.page-wrapper { overflow: hidden; }\n.header { position: sticky; top: 0; }',
        right: '.page-wrapper { overflow-x: clip; }\n.header { position: sticky; top: 0; }',
        language: 'css',
        fix: "Remove `overflow: hidden` above sticky elements (or swap to `overflow-x: clip` when preventing horizontal spill).",
      },
      {
        title: 'Spamming `z-index: 999999` instead of checking stacking contexts',
        why:
          "Bigger numbers cannot jump outside a parent stacking context folder, and random giant numbers quickly turn stylesheets unmanageable.",
        wrong: '.popup { position: relative; z-index: 999999; }',
        right: '/* Clean small scale on top-level layers: header 20, dropdown 30, modal 40 */\n.popup { position: fixed; z-index: 40; }',
        language: 'css',
        fix: "Keep a tidy low `z-index` scale (`10`, `20`, `30`, `40`) and place modals/overlays high up in the DOM or inspect ancestors creating lower contexts.",
      },
    ],
    recap: [
      '`static` is normal document flow; `relative` keeps its space reserved and serves as an anchor for `absolute` children.',
      '`absolute` leaves flow and anchors to the nearest non-`static` ancestor using `top`/`right`/`bottom`/`left` or the `inset` shorthand.',
      '`fixed` pins to the browser viewport regardless of scrolling; `sticky` toggles between flow and pinned once reaching `top: 0`.',
      'Always keep ancestors of `position: sticky` free of `overflow: hidden` (prefer `overflow-x: clip` if needed).',
      '`z-index` only competes among siblings inside the *same* stacking context—remember `position` + numeric `z-index`, `opacity < 1`, and `transform` seal new contexts.',
    ],
    tasks: [
      {
        title: 'Build the Overlays & Sticky Header Demo',
        prompt:
          "Create `overlays/index.html` and `overlays/styles.css` combining a sticky header, a tall scrolling body, a notification badge, and a captioned card.",
        steps: [
          'Add a `<header class="site-header">` containing a title and a button with `<span class="notify-badge">3</span>` inside.',
          'Give `.site-header` `position: sticky; top: 0; z-index: 20;` and a solid background color.',
          'Build a `.media-card` (`position: relative`) with a bottom `.media-caption` using `inset: auto 0 0 0;` and a dark semi-transparent background.',
          'Add 6–8 paragraphs beneath the card so the page scrolls, and confirm cards slide underneath the sticky header cleanly.',
        ],
        expected:
          "The header pins flush to the top edge as you scroll, the red badge hugs the button corner without pushing text, and the caption covers the bottom of the card evenly.",
        reference: {
          label: 'overlays/index.html (snippet)',
          language: 'html',
          source:
            '<header class="site-header">\n  <span>Campus Feed</span>\n  <button type="button" class="notify-btn">\n    Alerts <span class="notify-badge">3</span>\n  </button>\n</header>\n<main class="feed">\n  <article class="media-card">\n    <img src="campus.jpg" alt="Sunlit courtyard walkway" width="640" height="360">\n    <p class="media-caption">Autumn lecture series starts Monday at 4 PM.</p>\n  </article>\n</main>',
          note: "Check `notify-badge` has zero `static` jump by temporarily disabling `position: relative` on `.notify-btn` in DevTools and watching it leap to the page corner!",
        },
      },
      {
        title: 'Intentionally Break & Fix Sticky and Stacking Context',
        prompt:
          "Practice diagnosing the two most notorious CSS positioning bugs inside your own file.",
        steps: [
          'Wrap your entire `<header>` and `<main>` inside `<div class="shell">` with `overflow: hidden` and watch the sticky header stop sticking on scroll.',
          'Replace `overflow: hidden` with `overflow-x: clip` (or remove it) and verify sticky behavior returns.',
          'Create two sibling `<div>` boxes (`.box-a` with `position: relative; z-index: 1;` and `.box-b` with `position: relative; z-index: 2;`), place an overlapping badge inside `.box-a` with `z-index: 9999`, and see `.box-b` paint over it.',
          'Remove `z-index: 1` from `.box-a` (or raise `.box-a` above `.box-b`) to free the badge.',
        ],
        expected:
          "You can explain in plain English why `overflow: hidden` halted sticky scrolling and why `z-index: 9999` lost while trapped inside level `1`.",
      },
    ],
    questions: [
      {
        question: 'If an element has `position: absolute; top: 0; right: 0;` and its immediate parent is `position: static`, what does it anchor itself to?',
        options: [
          'Its immediate `static` parent anyway.',
          'The next sibling element beside it.',
          'The nearest ancestor with a non-`static` position (or the initial containing block / viewport edge if none exists).',
          'It falls back to `position: sticky`.',
        ],
        correct: 2,
        explanation:
          'Absolutely positioned elements ignore `static` parents and climb upward until finding a positioned ancestor (`relative`, `absolute`, `fixed`, or `sticky`). If none exist, they anchor to the page initial containing block.',
      },
      {
        question: 'A tooltip inside `.card` has `position: absolute; z-index: 9999;`, yet it appears *behind* a sibling `.sidebar` with `position: relative; z-index: 2;`. Why?',
        options: [
          '`.card` creates a lower stacking context (for example `position: relative; z-index: 1;`), trapping its tooltip beneath `.sidebar` regardless of how big `9999` is.',
          '`z-index` stops working above `1000`.',
          '`position: absolute` ignores `z-index` completely.',
          'Tooltips must always use `position: static`.',
        ],
        correct: 0,
        explanation:
          'Children can never escape their parent stacking context. Because `.sidebar` sits at level `2` and `.card` is sealed at level `1`, every descendant inside `.card` paints behind `.sidebar`.',
      },
      {
        question: 'Why does `position: sticky; top: 0;` commonly fail to stick while scrolling down a long page?',
        options: [
          'Because `sticky` only works on `<footer>` elements.',
          'Because `sticky` requires `z-index: 999`.',
          'Because `sticky` cannot be used inside `<header>`.',
          'Because an ancestor container sets `overflow: hidden`, `auto`, or `scroll` (or the sticky element omitted an offset like `top: 0`).',
        ],
        correct: 3,
        explanation:
          'Sticky positioning requires at least one threshold offset (`top`, `bottom`, `left`, or `right`) and clips/sticks relative to its nearest scrolling ancestor—so an accidental `overflow: hidden` wrapper breaks window-level sticking.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Toggle layers in the Layout X-ray below to visualize normal flow versus lifted `absolute`/`fixed` elements and stacking order.',
    nextPreview:
      'Day 08 introduces **Flexbox**, the modern one-dimensional layout tool that replaces positioning hacks with effortless rows, columns, spacing, split navbars, and text truncation.',
  },
  {
    day: 8,
    title: 'Flexbox: One-Dimensional Layouts & Alignment',
    kind: 'Concept',
    topics: ['Flex Container & Axes', 'Alignment & gap', 'Wrapping & Sizing', 'Split Navbars', 'Truncation with min-width'],
    minutes: 35,
    overview:
      "You have seen how boxes stack, flow, and layer—now meet the layout engine that modern web developers use every single day: **Flexbox**. Whether you are lining up a navigation bar, centering an icon beside text, wrapping a row of tags, or pushing a 'Sign In' button cleanly to the right edge, Flexbox turns hours of alignment guesswork into three crisp lines of CSS.",
    objectives: [
      'Enable Flexbox with `display: flex` and trace the **main axis** vs **cross axis** for both `row` and `column` directions.',
      'Align and space flex items cleanly using `justify-content`, `align-items`, and `gap`.',
      'Control wrapping and flexible sizing with `flex-wrap`, `flex-grow`, `flex-shrink`, `flex-basis`, and the `flex: 1` shorthand.',
      'Build split navbars with `margin-left: auto` and fix overflowing truncated text using `min-width: 0`.',
    ],
    prerequisites: 'Day 07 — CSS box model, units, display modes, and positioning.',
    sections: [
      {
        heading: 'Turning on Flexbox & Understanding the Two Axes',
        body: [
          "Think of **Flexbox** like a smart bookshelf. You declare **`display: flex`** on the **parent** (the *flex container*), and its direct children instantly become **flex items** arranged along **one single dimension**—either horizontally in a **row** (the default) or vertically in a **column**.",
          "Everything in Flexbox revolves around two invisible arrows. The **main axis** runs in the direction items flow: left-to-right when **`flex-direction: row`**, or top-to-bottom when **`flex-direction: column`**. The **cross axis** always cuts *perpendicular* (at 90 degrees) across the main axis.",
          "Memorize that rotation! Beginners get stuck thinking `justify-content` always means 'horizontal.' In truth, **`justify-content` always follows the main axis**, and **`align-items` always follows the cross axis**—so switching to `flex-direction: column` rotates both properties by 90 degrees.",
        ],
        code: {
          label: 'Horizontal row vs vertical column axes',
          language: 'css',
          source:
            '/* Main axis = horizontal (->), Cross axis = vertical (v) */\n.toolbar {\n  display: flex;\n  flex-direction: row; /* Default */\n}\n\n/* Main axis = vertical (v), Cross axis = horizontal (->) */\n.stack {\n  display: flex;\n  flex-direction: column;\n}',
          explanation:
            "Changing a single word from `row` to `column` rotates the shelf upright, flipping which axis `justify-content` and `align-items` control. Remember: Flexbox applies strictly to *direct children*, never grandchildren.",
          output:
            '.toolbar lines direct children side by side left to right.\n.stack stacks direct children top to bottom, sharing column alignment controls.',
        },
      },
      {
        heading: 'Spacing & Aligning Items: `justify-content`, `align-items` & `gap`',
        body: [
          "Once Flexbox is active, three properties handle 90% of alignment work. **`justify-content`** distributes leftover space along the **main axis**: start, center, end, or spread out neatly between items with `space-between` or `space-evenly`. **`align-items`** lines items up along the **cross axis**—its default is `stretch` (making equal-height cards automatically!), while `center` vertically aligns icons with text effortlessly.",
          "Best of all, **`gap`** injects crisp, uniform gutters strictly **between** flex items—never adding awkward stray margin on the outer left or right edges! Gone are the days of writing `margin-right` on every item and hacking `:last-child { margin-right: 0; }`.",
        ],
        table: {
          columns: ['Property', 'Axis (in `row`)', 'Common Values'],
          rows: [
            ['`justify-content`', 'Main (horizontal)', '`flex-start`, `center`, `flex-end`, `space-between`, `space-evenly`'],
            ['`align-items`', 'Cross (vertical)', '`stretch` (default), `center`, `flex-start`, `flex-end`, `baseline`'],
            ['`gap`', 'Between items', '`0.5rem`, `1rem`, `0.75rem 1.25rem` (row column)'],
          ],
        },
        code: {
          label: 'Centered icon-and-label button + spaced row',
          language: 'css',
          source:
            '.action-bar {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 1rem;\n}\n\n.badge-row {\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n}',
          explanation:
            "`align-items: center` aligns buttons, headings, and small badges along their exact horizontal midline even when each item has a different height.",
        },
      },
      {
        heading: 'Wrapping, Growing & Shrinking: `flex-wrap` and `flex: 1`',
        body: [
          "By default, flex items refuse to break onto a second line—if the window gets narrow, Flexbox tries squeezing everything onto one crowded row (`flex-wrap: nowrap`). Add **`flex-wrap: wrap`** to tag bars, chip lists, or card strips so overflowing items flow gracefully onto the next line with `gap` spacing both rows and columns!",
          "To control how items divide leftover width or yield when cramped, CSS offers three properties on the **children**: **`flex-grow`** (how much extra space to claim), **`flex-shrink`** (whether to shrink when tight; `0` prevents squishing!), and **`flex-basis`** (ideal starting size before growing/shrinking).",
          "In practice, you write all three together with the **`flex`** shorthand: **`flex: 1`** (expands to `1 1 0%`) makes a main pane soak up remaining space—or divides space equally among siblings! Meanwhile **`flex: 0 0 240px`** locks a sidebar strictly at `240px` without growing or shrinking.",
        ],
        code: {
          label: 'Fixed sidebar + flexible content pane + wrapping chips',
          language: 'css',
          source:
            '.layout {\n  display: flex;\n  gap: 1.5rem;\n}\n.sidebar {\n  flex: 0 0 220px; /* Never grows, never shrinks, stays 220px */\n}\n.content {\n  flex: 1;         /* Expands to fill all remaining width */\n}\n\n.tag-list {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.5rem;\n}',
          explanation:
            "On a `900px` wide `.layout`, `.sidebar` stays exactly `220px` wide and `.content` automatically claims the remaining `656px` (after subtracting `24px` gap)—zero brittle percentage math!",
          output:
            'Sidebar stays crisp at 220px; content area stretches smoothly as you drag the browser window wider or narrower; tag chips wrap cleanly onto new lines.',
        },
      },
      {
        heading: 'Real Patterns: Split Navbars & Ellipsis Truncation (`min-width: 0`)',
        body: [
          "Here is the cleanest Flexbox trick for headers: put **`margin-left: auto`** on one item inside a flex row (for example, your 'Sign In' link or profile avatar). Auto margin greedily absorbs **all remaining free space** along the main axis right before that item—splitting your navbar effortlessly into a left group and a right group without adding extra wrapper `<div>`s or `justify-content: space-between` hacks!",
          "And here is the famous **Flexbox truncation bug** every web developer encounters sooner or later. You build a row holding an icon, a long filename (`quarterly-engineering-notes-2026.pdf`), and a date badge, and add `overflow: hidden; white-space: nowrap; text-overflow: ellipsis;` expecting `...`—yet the filename stubbornly stretches right past the edge of the screen!",
          "Why? Because flex items default to **`min-width: auto`**, meaning they refuse to shrink narrower than their longest unbreakable word! Adding **`min-width: 0`** onto that flexible text child grants Flexbox permission to shrink it cleanly so `...` truncation kicks in immediately.",
        ],
        code: {
          label: 'Split navbar + safe ellipsis truncation in a flex row',
          language: 'css',
          source:
            '.navbar {\n  display: flex;\n  align-items: center;\n  gap: 1.25rem;\n}\n.nav-account {\n  margin-left: auto; /* Pushes account controls to far right edge */\n}\n\n.file-row {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n}\n.file-name {\n  flex: 1;\n  min-width: 0;            /* Unlocks shrinking below content width! */\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n.file-date {\n  flex-shrink: 0;          /* Keeps date readable, never squished */\n}',
          explanation:
            "`min-width: 0` is the magic unlock key on `.file-name`, and `flex-shrink: 0` guarantees the date stamp on the right never collapses or wraps awkwardly.",
        },
      },
    ],
    workedExample: {
      title: 'Building a Responsive Split Navbar & Flexible File Row List',
      scenario:
        "You are laying out a compact notes workspace with three classic Flexbox bands: a split header bar, a wrapping row of filter pills, and a list of files whose long titles truncate smoothly with `...` beside a crisp timestamp.",
      steps: [
        {
          label: 'Build the split navbar with `margin-left: auto`',
          detail:
            "Make `.navbar` a flex row with `align-items: center; gap: 1rem;`. Place `margin-left: auto` on `.nav-actions` so the brand and nav links stay left while 'Sign in' glides cleanly to the far right.",
        },
        {
          label: 'Allow the filter toolbar to wrap gracefully',
          detail:
            "Give `.filter-bar` `display: flex; flex-wrap: wrap; gap: 0.5rem;` so pills flow comfortably onto two lines on narrow phones.",
        },
        {
          label: 'Create the fixed sidebar + `flex: 1` main pane',
          detail:
            "Use `.workspace { display: flex; gap: 1.5rem; }` with `.sidebar { flex: 0 0 200px; }` and `.main-pane { flex: 1; min-width: 0; }`—putting `min-width: 0` on `.main-pane` too stops any inner file row from forcing the whole column wider!",
        },
        {
          label: 'Truncate long filenames inside `.file-row`',
          detail:
            "Apply `flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis;` on `.file-name` and `flex-shrink: 0` on `.file-date`.",
        },
      ],
      solution: {
        label: 'workspace/styles.css',
        language: 'css',
        source:
          '*, *::before, *::after { box-sizing: border-box; }\n\nbody {\n  margin: 0;\n  font-family: "Inter", system-ui, sans-serif;\n  line-height: 1.5;\n  background-color: hsl(210, 40%, 98%);\n  color: hsl(222, 47%, 15%);\n}\n\n.navbar {\n  display: flex;\n  align-items: center;\n  gap: 1.25rem;\n  padding: 0.75rem 1.5rem;\n  background-color: #ffffff;\n  border-bottom: 1px solid #cbd5e1;\n}\n\n.nav-brand { font-weight: 700; }\n.nav-actions { margin-left: auto; }\n\n.workspace {\n  display: flex;\n  gap: 1.5rem;\n  max-width: 60rem;\n  margin: 1.5rem auto;\n  padding: 0 1rem;\n}\n\n.sidebar {\n  flex: 0 0 200px;\n  display: flex;\n  flex-direction: column;\n  gap: 0.5rem;\n}\n\n.main-pane {\n  flex: 1;\n  min-width: 0;\n}\n\n.filter-bar {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 0.5rem;\n  margin-bottom: 1rem;\n}\n\n.file-row {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  padding: 0.75rem 1rem;\n  background-color: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 0.5rem;\n  margin-bottom: 0.5rem;\n}\n\n.file-name {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}\n\n.file-date {\n  flex-shrink: 0;\n  font-size: 0.875rem;\n  color: #64748b;\n}',
      },
      result:
        "Dragging the browser narrower keeps the navbar cleanly split left/right, wraps filter pills without crowding, holds the sidebar steady at `200px`, keeps timestamps crisp, and smoothly trims ultra-long filenames with `...` without triggering a horizontal scrollbar!",
    },
    mistakes: [
      {
        title: 'Mixing up `justify-content` and `align-items` after switching to `column`',
        why:
          "`flex-direction: column` rotates the main axis vertically and the cross axis horizontally—so `justify-content: center` centers *vertically*, not horizontally!",
        wrong: '.stack {\n  display: flex;\n  flex-direction: column;\n  justify-content: center; /* Does NOT center horizontally! */\n}',
        right: '.stack {\n  display: flex;\n  flex-direction: column;\n  align-items: center;     /* Centers along horizontal cross axis */\n}',
        language: 'css',
        fix: "Always ask 'which way is my main axis pointing?' before picking `justify-content` vs `align-items`.",
      },
      {
        title: 'Adding `text-overflow: ellipsis` in a flex row without `min-width: 0`',
        why:
          "Because flex items default to `min-width: auto`, they refuse to shrink smaller than long unbroken filenames or URLs, forcing the row to overflow instead of truncating.",
        wrong: '.title {\n  flex: 1;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}',
        right: '.title {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n}',
        language: 'css',
        fix: "Add `min-width: 0` on the truncating flex item (and on any parent `flex: 1` wrapper holding it).",
      },
      {
        title: 'Calculating fragile width percentages plus margins instead of `gap`',
        why:
          "Mixing `width: 33.3%` with `margin: 10px` overflows `100%` and wraps items awkwardly while creating uneven outer edges.",
        wrong: '.chip { width: 33.3%; margin-right: 12px; }',
        right: '.chips { display: flex; flex-wrap: wrap; gap: 0.75rem; }\n.chip { flex: 1 1 10rem; }',
        language: 'css',
        fix: "Let `gap` handle gutters cleanly and use `flex` shorthand (`flex: 1` or `flex: 1 1 10rem`) instead of brittle manual math.",
      },
    ],
    recap: [
      '`display: flex` arranges direct children along one axis: main axis (`flex-direction`) and perpendicular cross axis.',
      '`justify-content` aligns along the main axis, `align-items` aligns along the cross axis, and `gap` adds clean gutters strictly between items.',
      '`flex-wrap: wrap` lets crowded rows break cleanly onto new lines; `flex: 1` fills remaining space while `flex: 0 0 200px` locks a fixed sidebar.',
      '`margin-left: auto` on a flex child absorbs leftover space to create effortless split navbars and toolbars.',
      'Pair `min-width: 0` with `overflow: hidden; white-space: nowrap; text-overflow: ellipsis;` whenever a flex item needs to truncate long text safely.',
    ],
    tasks: [
      {
        title: 'Build the Split Navbar & Wrapping Toolbar Page',
        prompt:
          "Create `workspace/index.html` and `workspace/styles.css` implementing a split navbar, wrapping pill bar, and fixed-sidebar + flexible main layout.",
        steps: [
          'Build `<header class="navbar">` with a brand name, two links on the left, and a "Sign in" button pushed right using `margin-left: auto`.',
          'Add a `.filter-bar` with 7–8 tag buttons using `display: flex; flex-wrap: wrap; gap: 0.5rem;`.',
          'Create `.workspace` holding a `200px` `.sidebar` (`flex: 0 0 200px`) and a `.main-pane` (`flex: 1; min-width: 0;`).',
          'Resize your browser window from wide desktop down to narrow tablet width and verify tags wrap smoothly with uniform `gap` spacing.',
        ],
        expected:
          "The 'Sign in' button stays locked flush to the right edge of the navbar, filter buttons wrap evenly onto extra rows, and `.main-pane` stretches fluidly beside the steady `200px` sidebar.",
        reference: {
          label: 'workspace/index.html (core markup)',
          language: 'html',
          source:
            '<header class="navbar">\n  <span class="nav-brand">NoteShelf</span>\n  <a href="#all">All Notes</a>\n  <a href="#shared">Shared</a>\n  <div class="nav-actions"><a href="#login">Sign in</a></div>\n</header>\n<div class="workspace">\n  <aside class="sidebar">\n    <a href="#inbox">Inbox</a>\n    <a href="#archive">Archive</a>\n  </aside>\n  <main class="main-pane">\n    <div class="file-row">\n      <span class="file-name">super-long-unbroken-meeting-transcript-2026-final-review.pdf</span>\n      <span class="file-date">Dec 27</span>\n    </div>\n  </main>\n</div>',
          note: "Notice `.nav-actions` holds the right-side button so `margin-left: auto` pushes the whole group cleanly away from the left links.",
        },
      },
      {
        title: 'Reproduce & Fix the `min-width: 0` Truncation Bug',
        prompt:
          "Add an unbroken 60-character filename into a `.file-row`, watch Flexbox push the row wide without truncating, and then fix it cleanly.",
        steps: [
          'Temporarily comment out `min-width: 0` on both `.main-pane` and `.file-name` in `workspace/styles.css`.',
          'Refresh at a narrow browser width and confirm the long filename blows past the right edge instead of showing `...`.',
          'Re-enable `min-width: 0` on `.file-name` (and `.main-pane`) and refresh.',
          'Hover over `.file-date` in DevTools to verify `flex-shrink: 0` kept the timestamp completely intact.',
        ],
        expected:
          "Without `min-width: 0`, the layout stretches horizontally and hides the ellipsis; with `min-width: 0`, the filename cleanly trims with `...` beside an intact date.",
      },
    ],
    questions: [
      {
        question: 'When a flex container uses `flex-direction: column`, which property centers its children **horizontally** across the container?',
        options: [
          '`justify-content: center`',
          '`align-items: center`',
          '`flex-wrap: center`',
          '`gap: auto`',
        ],
        correct: 1,
        explanation:
          'Switching to `flex-direction: column` rotates the main axis vertically and the cross axis horizontally. Therefore `align-items: center` centers items horizontally along the cross axis, while `justify-content: center` would center them vertically.',
      },
      {
        question: 'How does `margin-left: auto` behave on the fourth link inside a horizontal flex navbar?',
        options: [
          'It shrinks the fourth link down to `0px` wide.',
          'It centers all four links equally across the bar.',
          'It wraps the fourth link onto a new line below the others.',
          'It absorbs all remaining free main-axis space before that link, pushing it (and any items after it) to the far right edge.',
        ],
        correct: 3,
        explanation:
          'Auto margins in Flexbox greedily consume leftover space along their axis, making `margin-left: auto` the cleanest, wrapper-free pattern for split navbars and toolbars.',
      },
      {
        question: 'A long filename inside a `flex: 1` item has `overflow: hidden; white-space: nowrap; text-overflow: ellipsis;`, yet it stretches the row wider instead of showing `...`. What property fixes it?',
        options: [
          '`flex-direction: row-reverse`',
          '`position: relative`',
          '`min-width: 0` on the flex item (and any flexible parent wrapper)',
          '`box-sizing: content-box`',
        ],
        correct: 2,
        explanation:
          'Flex items default to `min-width: auto`, preventing them from shrinking smaller than their content minimum size. Setting `min-width: 0` lets Flexbox shrink the item so `overflow: hidden` and `text-overflow: ellipsis` take effect.',
      },
    ],
    xray: 'layout',
    xrayNote:
      'Explore the Layout X-ray below to flip `flex-direction`, `justify-content`, and `align-items` visually and watch both axes rotate.',
    nextPreview:
      'Next up, Day 09 steps into two-dimensional page layouts with CSS Grid, letting you align both rows and columns at the exact same time.',
  },
]

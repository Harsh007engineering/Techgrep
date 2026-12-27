import type { Lesson } from '../../src/types'

export const days01to07: Lesson[] = [
  {
    day: 1,
    title: 'Semantic HTML & Document Structure',
    kind: 'Foundation',
    topics: ['HTML5', 'Semantic elements', 'Landmarks', 'Accessibility tree'],
    minutes: 20,
    overview:
      'Every web page begins as plain HTML describing what each piece of content is—not how it looks. In this lesson you will learn how browsers turn opening and closing tags into a tree, why generic divs hide structure from screen readers, and how semantic landmarks give a field notes page reliable navigation even without CSS.',
    objectives: [
      'Explain how nested HTML opening and closing tags form a parent-child document tree.',
      'Choose semantic landmarks (<header>, <nav>, <main>, <article>, <footer>) instead of generic <div> wrappers.',
      'Wire an in-page anchor link with matching href and id attributes without losing document meaning.',
      'Inspect heading outline and landmark roles to verify a page before writing any CSS.',
    ],
    prerequisites: 'None—this lesson starts from scratch. You only need a text editor and a modern web browser.',
    sections: [
      {
        heading: 'How HTML builds a document tree',
        body: [
          'When a browser opens an HTML file, it reads tags from top to bottom and constructs a tree in memory called the Document Object Model (DOM). An opening tag such as <article> starts a branch, its matching closing tag </article> ends that branch, and every tag placed between them becomes a child node inside it.',
          'Indentation does not change how the browser builds the tree, yet clean indentation makes the hierarchy obvious to humans. Notice how in the snippet below, the link lives inside <nav>, which lives inside <header>, while the headline and paragraph live together inside <article>.',
        ],
        code: {
          label: 'Basic HTML nesting',
          language: 'html',
          source: `<header>
  <nav>
    <a href="#story">Field notes</a>
  </nav>
</header>
<main>
  <article id="story">
    <h1>Mountain light</h1>
    <p>The ridge turns gold at dawn.</p>
  </article>
</main>`,
          explanation:
            'Each container encloses related content. Closing tags always unwind in reverse order of opening tags—like nested parentheses.',
          output: `header
  └── nav
        └── a (href="#story") "Field notes"
main
  └── article (id="story")
        ├── h1 "Mountain light"
        └── p "The ridge turns gold at dawn."`,
        },
      },
      {
        heading: 'Visual layout vs. semantic meaning',
        body: [
          'A beginner can make a <div> and a <b> tag look identical to a <main> and an <h1> tag using CSS. On a bright monitor, sighted readers rely on font size, spacing, and boxes to tell a site header apart from the footer or main story.',
          'Assistive technologies such as screen readers cannot guess visual intent from generic containers. Alongside the visual layout, the browser builds an accessibility tree containing roles, names, and states. Semantic tags automatically populate landmark roles so users can jump straight to navigation or the main story with a single keystroke.',
        ],
        table: {
          columns: ['Generic tag', 'Semantic tag', 'Accessibility role', 'Purpose on the page'],
          rows: [
            ['<div> (top strip)', '<header>', 'banner (top-level)', 'Introductory masthead or site bar'],
            ['<div> (links)', '<nav>', 'navigation', 'Primary or section navigation links'],
            ['<div> (body area)', '<main>', 'main', 'Unique primary content (one per page)'],
            ['<div> (story box)', '<article>', 'article', 'Self-contained entry, post, or field note'],
            ['<b> / <div class="title">', '<h1>', 'heading (level 1)', 'Primary title introducing the document'],
            ['<div> (bottom strip)', '<footer>', 'contentinfo (top-level)', 'Site attribution, legal links, or colophon'],
          ],
        },
      },
      {
        heading: 'Connecting regions with in-page anchors',
        body: [
          'An id attribute gives one specific element a unique destination address inside the document. Pairing <a href="#story"> with <article id="story"> lets any visitor click “Field notes” and scroll straight to that article without loading a second page.',
          'Keep roles and destinations separate in your mind: id="story" creates a link target, not a semantic landmark. Wrapping the story inside <article id="story"> inside a single <main> gives you both a working jump link and meaningful landmarks.',
        ],
        code: {
          label: 'Keeping footer outside main',
          language: 'html',
          source: `<header>
  <nav><a href="#story">Field notes</a></nav>
</header>
<main>
  <article id="story">
    <h1>Mountain light</h1>
    <p>The ridge turns gold at dawn.</p>
  </article>
</main>
<footer>Trail Journal</footer>`,
          explanation:
            'Placing <footer> outside <main> tells the browser it is page-level attribution (contentinfo), not part of the story itself. That also ensures <main> wraps only the unique content of the page.',
        },
      },
      {
        heading: 'Checking structure without CSS',
        body: [
          'A reliable habit when authoring HTML is to imagine the page with every stylesheet deleted. If you can still tell where navigation lives, what the page title is, and where the main story ends, your markup is sturdy. Stylesheets can fail to load on slow networks, and search engines as well as reader modes depend directly on this skeleton.',
          'In Chrome, Edge, or Firefox DevTools, open the Elements (or Inspector) panel and switch to the Accessibility tab. You should see landmark names like banner, navigation, main, and contentinfo instead of a wall of anonymous generic nodes.',
        ],
        points: [
          'Use exactly one visible <main> landmark per page for its unique content.',
          'Reserve <h1> for the primary title of the document and descend logically (<h2>, <h3>) without skipping levels just for smaller text.',
          'Put site-wide <footer> attribution outside <main>; use a nested <footer> inside an <article> only for that article’s own author or date.',
          'Keep copy unchanged when refactoring markup—semantic tags describe structure without altering the reader’s words.',
        ],
      },
    ],
    workedExample: {
      title: 'Give the field notes page real structure',
      scenario:
        'A Trail Journal field guide displays a link, a bold title, a short paragraph, and a footer credit, yet every wrapper is a plain <div>. Screen reader users see zero landmarks when they press the landmark shortcut key.',
      steps: [
        {
          label: 'Identify the top navigation region',
          detail:
            'Wrap the jump link in <header> and <nav>. Keep href="#story" and the link text “Field notes” intact.',
          code: `<header>
  <nav><a href="#story">Field notes</a></nav>
</header>`,
          language: 'html',
        },
        {
          label: 'Promote the story wrapper to main and article',
          detail:
            'Replace the middle <div> with <main>, and turn the inner <div id="story"> into <article id="story"> so the anchor destination keeps working.',
          code: `<main>
  <article id="story">
    <h1>Mountain light</h1>
    <p>The ridge turns gold at dawn.</p>
  </article>
</main>`,
          language: 'html',
        },
        {
          label: 'Replace the bold tag and isolate the footer',
          detail:
            'Change <b>Mountain light</b> into <h1>Mountain light</h1> so the document outline starts at level 1, then replace the bottom <div> with <footer> outside <main>.',
          code: `<footer>Trail Journal</footer>`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Complete semantic field notes page',
        language: 'html',
        source: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Mountain light — Trail Journal</title>
  </head>
  <body>
    <header>
      <nav><a href="#story">Field notes</a></nav>
    </header>
    <main>
      <article id="story">
        <h1>Mountain light</h1>
        <p>The ridge turns gold at dawn.</p>
      </article>
    </main>
    <footer>Trail Journal</footer>
  </body>
</html>`,
      },
      result:
        'The page keeps every single word intact while exposing banner, navigation, main, article, heading level 1, and contentinfo landmarks. Clicking “Field notes” jumps directly to #story.',
    },
    mistakes: [
      {
        title: 'Using <b> or <div> to fake a page title',
        why: '<b> only hints at bold visual styling, and <div> carries no heading role. Screen reader users cannot list or jump to the title in the heading outline.',
        language: 'html',
        wrong: `<div id="story">
  <b>Mountain light</b>
  <p>The ridge turns gold at dawn.</p>
</div>`,
        right: `<article id="story">
  <h1>Mountain light</h1>
  <p>The ridge turns gold at dawn.</p>
</article>`,
        fix: 'Use <h1> for the primary title and control font size or weight later in CSS.',
      },
      {
        title: 'Putting the page footer inside <main>',
        why: 'When a site-wide <footer> sits inside <main>, assistive technology treats it as part of the main content rather than a separate contentinfo landmark.',
        language: 'html',
        wrong: `<main>
  <article id="story"><h1>Mountain light</h1></article>
  <footer>Trail Journal</footer>
</main>`,
        right: `<main>
  <article id="story"><h1>Mountain light</h1></article>
</main>
<footer>Trail Journal</footer>`,
        fix: 'Close </main> right after the primary content and place the page-level <footer> as its sibling.',
      },
      {
        title: 'Renaming or deleting the anchor id during refactoring',
        why: 'Replacing <div id="story"> with <article> without copying id="story" silently breaks <a href="#story">.',
        language: 'html',
        wrong: `<nav><a href="#story">Field notes</a></nav>
<main><article><h1>Mountain light</h1></article></main>`,
        right: `<nav><a href="#story">Field notes</a></nav>
<main><article id="story"><h1>Mountain light</h1></article></main>`,
        fix: 'Carry id attributes forward when swapping generic tags for semantic ones, then click every in-page link to test it.',
      },
    ],
    recap: [
      'HTML describes meaning and hierarchy as a nested tree of elements; CSS handles appearance separately.',
      'Generic <div> wrappers produce zero landmark roles in the browser accessibility tree.',
      'Use <header>, <nav>, one <main>, <article>, a single <h1>, and a top-level <footer> to expose clear navigation regions.',
      'An id attribute sets a link destination for href="#..." and does not replace a semantic role.',
      'Test your markup mentally without CSS and inspect the DevTools Accessibility tab to confirm roles.',
    ],
    tasks: [
      {
        title: 'Refactor a recipe note into landmarks',
        prompt:
          'Take a plain recipe snippet written entirely with <div> and <b> tags and convert it into semantic HTML without changing any visible text.',
        steps: [
          'Wrap the top “Jump to recipe” link inside <header> and <nav> pointing to #recipe.',
          'Wrap the recipe card in <main> and <article id="recipe">.',
          'Convert the bold title “Sourdough toast” into <h1> and move “Kitchen Notebook” into a top-level <footer>.',
          'Verify clicking “Jump to recipe” lands on #recipe and that only one <h1> and one <main> exist.',
        ],
        expected:
          'DevTools Accessibility pane lists banner, navigation, main, article, heading level 1, and contentinfo with the anchor link working.',
        reference: {
          label: 'Semantic recipe note',
          language: 'html',
          source: `<header>
  <nav><a href="#recipe">Jump to recipe</a></nav>
</header>
<main>
  <article id="recipe">
    <h1>Sourdough toast</h1>
    <p>Toast thick slices until crisp and rub with garlic.</p>
  </article>
</main>
<footer>Kitchen Notebook</footer>`,
          note: 'Notice how every landmark sits cleanly at the same structural level as our Trail Journal page—reuse this skeleton across content-driven sites.',
        },
      },
    ],
    questions: [
      {
        question: 'If every region of a page is built with <div> tags, what does a screen reader’s landmark list show?',
        options: [
          'The same header, main, and footer landmarks shown visually',
          'No landmarks generated from those <div> elements',
          'Automatic landmarks guessed from CSS class names like .header',
          'A single landmark named after the <title> element',
        ],
        correct: 1,
        explanation:
          'A <div> is purely a generic grouping container with no semantic landmark role. Class names and visual layout do not expose landmarks—only native semantic elements such as <header>, <nav>, <main>, and <footer> do.',
      },
      {
        question: 'What is the role of id="story" on <article id="story">?',
        options: [
          'It turns the element into the page’s main landmark',
          'It creates a unique destination that <a href="#story"> can jump to',
          'It forces the browser to render the article in bold text',
          'It automatically tells search engines the element is an <h1>',
        ],
        correct: 1,
        explanation:
          'An id uniquely identifies an element for in-page anchor links (href="#story"), CSS selectors, or label references. Semantic meaning comes from choosing <article> inside <main>, not from the id name.',
      },
      {
        question: 'Where should a page-level <footer> such as “Trail Journal” be placed?',
        options: [
          'Inside <main>, right below the last paragraph',
          'Inside <nav>, so links remain grouped together',
          'Outside <main>, as a sibling of <header> and <main>',
          'Inside <h1>, right next to the article title',
        ],
        correct: 2,
        explanation:
          'When placed outside <main> at the top level of <body>, <footer> receives the contentinfo landmark role for the whole page, keeping <main> focused solely on the document’s unique content.',
      },
    ],
    nextPreview: 'Next up on Day 2, we build accessible HTML forms so labels, help text, validation, and FormData all work together.',
    xray: 'dom',
    xrayNote: 'Open the optional DOM X-Ray, switch to the landmarks view, and compare clicking through semantic tags versus generic divs.',
  },
  {
    day: 2,
    title: 'Accessible HTML Forms & Labels',
    kind: 'Foundation',
    topics: ['HTML forms', 'Labels & ARIA', 'Input validation', 'FormData'],
    minutes: 25,
    overview:
      'Forms are how visitors talk back to your application—yet broken forms silently drop submissions or lock out keyboard and screen reader users. Here you will connect labels to inputs, give fields proper types and names, attach instructions with aria-describedby, and understand how native validation pairs with FormData.',
    objectives: [
      'Bind a <label> to an input using matching for and id attributes instead of relying on placeholder text.',
      'Choose type="email", name, required, and type="submit" so browsers validate and collect data into FormData.',
      'Attach supplementary instructions to a control with aria-describedby.',
      'Distinguish helpful browser-side constraint validation from mandatory server-side validation.',
    ],
    prerequisites: 'Day 1 (HTML elements, nesting, and unique id attributes).',
    sections: [
      {
        heading: 'Labels vs. placeholders vs. descriptions',
        body: [
          'In an invite form that only shows placeholder="name@example.org", the hint disappears the instant someone starts typing. Visitors forget which field they are editing, and screen readers may skip the placeholder entirely or treat it inconsistently. Visual proximity next to a text label does nothing programmatically either—clicking a disconnected <label> leaves the input unfocused.',
          'To wire a label properly, give the input a unique id and point the label’s for attribute at that exact id. Now clicking “Work email” focuses the input (giving mouse and touch users a bigger target), and assistive technology announces the label name whenever focus arrives.',
        ],
        table: {
          columns: ['Mechanism', 'HTML syntax', 'Stays visible?', 'Job in the form'],
          rows: [
            ['Label', '<label for="address">', 'Yes', 'Permanently names the control and enlarges its click target'],
            ['Placeholder', 'placeholder="name@example.org"', 'No (vanishes on input)', 'Optional short format hint—never a substitute for a label'],
            ['Description', 'aria-describedby="help"', 'Yes', 'Links extra rules or error guidance to the focused control'],
          ],
        },
      },
      {
        heading: 'Input types, names, and FormData',
        body: [
          'Three attributes govern what happens when a user fills out and submits a field. First, type="email" tells the browser to check for an email shape (and brings up an @ keyboard on phones). Second, name="email" defines the key under which the value is packaged into FormData or sent in an HTTP request—without a name, the field is silently omitted on submit.',
          'Third, notice the button type. Inside a <form>, a button with type="button" does nothing on its own unless JavaScript manually listens for clicks. Using type="submit" lets both clicking “Send invite” and pressing Enter inside the input trigger native validation and fire the form’s submit event.',
        ],
        code: {
          label: 'Reading submitted fields with FormData',
          language: 'js',
          source: `const form = document.querySelector('form')
form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  console.log(data.get('email'))
})`,
          explanation:
            'FormData reads every enabled control that carries a name attribute. If data.get("email") returns null, check whether name="email" is missing or the input is disabled.',
          output: `lee@company.org`,
        },
      },
      {
        heading: 'Connecting help text with aria-describedby',
        body: [
          'A label should stay concise—something like “Work email”. Longer instructions such as “Use your company address.” belong in a nearby paragraph so they do not clutter the field name. However, a sighted user can glance at that paragraph while a screen reader user tabbing directly into the input might never hear it.',
          'Adding aria-describedby="help" on the input links it to <p id="help">. When focus enters the field, assistive technology reads the label first, then the control role (“edit text, required”), and then the linked description. You can even list multiple space-separated IDs (for example, help text plus an error message).',
        ],
        code: {
          label: 'Linking label, input, and help text',
          language: 'html',
          source: `<label for="address">Work email</label>
<input
  type="email"
  id="address"
  name="email"
  required
  aria-describedby="help"
>
<p id="help">Use your company address.</p>`,
          explanation:
            'Notice how id="address" pairs with for="address", while id="help" pairs with aria-describedby="help". Every attribute has one clear job.',
        },
      },
      {
        heading: 'Native constraint validation and its limits',
        body: [
          'When you mark an email input with required, the browser tracks its state automatically through the ValidityState object (input.validity). An empty field sets validity.valueMissing to true, while a string like "abc" sets validity.typeMismatch to true. Calling form.checkValidity() returns false if any field fails.',
          'Native validation improves immediate feedback without extra JavaScript, but never rely on it for security. Anyone can disable HTML attributes in DevTools or send a crafted request directly with curl—so real applications always validate the email again on the server.',
        ],
        points: [
          'Empty required field → input.validity.valueMissing === true.',
          'Malformed email like "abc" → input.validity.typeMismatch === true.',
          'Disabled inputs are excluded from both validation and FormData.',
          'Always repeat email format and presence checks at the API boundary on the server.',
        ],
      },
    ],
    workedExample: {
      title: 'Fix the broken invite form',
      scenario:
        'Support receives empty invitations because visitors type over the vanishing placeholder, clicking “Work email” does not focus the input, malformed text is accepted, and clicking “Send invite” never submits the form.',
      steps: [
        {
          label: 'Connect the label to the input',
          detail:
            'Add for="address" on <label> and a matching id="address" on <input>. You can also remove the reliance on placeholder alone.',
          code: `<label for="address">Work email</label>
<input id="address" ...>`,
          language: 'html',
        },
        {
          label: 'Configure email type, FormData key, requirement, and ARIA description',
          detail:
            'Switch type="text" to type="email", add name="email" for FormData, add required to block blanks, and point aria-describedby="help" at the hint paragraph.',
          code: `<input
  type="email"
  id="address"
  name="email"
  required
  aria-describedby="help"
  placeholder="name@example.org"
>`,
          language: 'html',
        },
        {
          label: 'Turn the button into a submit trigger',
          detail:
            'Change type="button" to type="submit" so clicking the button or pressing Enter runs constraint validation and dispatches the submit event.',
          code: `<button type="submit">Send invite</button>`,
          language: 'html',
        },
      ],
      solution: {
        label: 'Accessible invite form',
        language: 'html',
        source: `<form>
  <label for="address">Work email</label>
  <input
    type="email"
    id="address"
    name="email"
    required
    aria-describedby="help"
    placeholder="name@example.org"
  >
  <p id="help">Use your company address.</p>
  <button type="submit">Send invite</button>
</form>`,
      },
      result:
        'Clicking “Work email” immediately focuses the input, screen readers announce both the label and “Use your company address.”, blank or invalid strings fail native validation, and submitting “lee@company.org” delivers that exact value under the key "email" in FormData.',
    },
    mistakes: [
      {
        title: 'Leaving <label> disconnected from <input>',
        why: 'Placing a label visually above an input does not associate them in the DOM. Clicking the label does nothing and screen readers may announce the field as unlabeled.',
        language: 'html',
        wrong: `<label>Work email</label>
<input type="email" name="email">`,
        right: `<label for="address">Work email</label>
<input id="address" type="email" name="email">`,
        fix: 'Pair for on <label> with an identical id on <input> (or wrap the input directly inside the <label>).',
      },
      {
        title: 'Omitting the name attribute',
        why: 'id connects labels and CSS, whereas name sets the key in FormData and HTTP form submissions. Without name, the browser leaves the field out when submitting.',
        language: 'html',
        wrong: `<input id="address" type="email" required>`,
        right: `<input id="address" type="email" name="email" required>`,
        fix: 'Always give every field you intend to submit a clear, unique name attribute.',
      },
      {
        title: 'Using type="button" for the primary submit button',
        why: 'A button with type="button" ignores the surrounding form—it neither triggers HTML5 validation nor fires the form’s submit event.',
        language: 'html',
        wrong: `<button type="button">Send invite</button>`,
        right: `<button type="submit">Send invite</button>`,
        fix: 'Use type="submit" for the button that submits the form, and reserve type="button" for secondary JavaScript actions like “Cancel” or “Copy link”.',
      },
    ],
    recap: [
      'A visible <label for="..."> matched to input id names the control permanently and expands its click target.',
      'Placeholder text vanishes on input and must never replace a real label.',
      'Use aria-describedby to link extra instructions or errors without bloating the label itself.',
      'type="email", name="email", required, and type="submit" unlock native validation and populate FormData.',
      'Browser validation helps users catch typos fast, while server validation protects your API from arbitrary requests.',
    ],
    tasks: [
      {
        title: 'Build an accessible feedback field',
        prompt:
          'Author a minimal feedback form asking for a display name and an optional short comment, wired for keyboard and screen reader users.',
        steps: [
          'Add a <label for="sender"> connected to a required text input with id="sender" and name="sender".',
          'Add a <p id="sender-hint"> saying “Shown next to your note.” and reference it with aria-describedby.',
          'Add a submit button labeled “Post note” using type="submit".',
          'Test submitting empty to confirm validation stops you, then inspect new FormData(form).get("sender") with a value.',
        ],
        expected:
          'Clicking either label focuses its field, submitting blank is blocked, and FormData contains the entered sender key.',
        reference: {
          label: 'Accessible feedback form',
          language: 'html',
          source: `<form>
  <label for="sender">Your name</label>
  <input id="sender" name="sender" type="text" required aria-describedby="sender-hint">
  <p id="sender-hint">Shown next to your note.</p>
  <button type="submit">Post note</button>
</form>`,
          note: 'Try reading the markup aloud from the perspective of someone who can only press Tab—every piece of context is attached right to the input.',
        },
      },
    ],
    questions: [
      {
        question: 'What happens when a visitor clicks a <label> that has no for attribute and does not wrap the <input>?',
        options: [
          'The browser focuses the closest input below it on the screen',
          'The input remains unfocused because no programmatic link exists',
          'The browser automatically submits the form instead',
          'The browser copies the label text into the input placeholder',
        ],
        correct: 1,
        explanation:
          'Visual proximity never links a label to a control. You must either match for="..." to the input’s id or nest the input inside the <label> element.',
      },
      {
        question: 'A valid email is typed into a required field, yet new FormData(form).get("email") returns null. What is the most likely cause?',
        options: [
          'The input is missing name="email" (or is disabled)',
          'The input is missing a placeholder attribute',
          'The input uses aria-describedby instead of id',
          'The <label> text is spelled differently from "email"',
        ],
        correct: 0,
        explanation:
          'FormData keys come exclusively from each enabled control’s name attribute—not from its id, placeholder, or label text.',
      },
      {
        question: 'Why must you still validate an email address on the server after adding type="email" and required in HTML?',
        options: [
          'HTML5 validation only runs in older browsers',
          'Native validation improves UX, but clients can bypass the form and send arbitrary HTTP requests',
          'type="email" never checks for the @ symbol',
          'FormData strips out required attributes before sending',
        ],
        correct: 1,
        explanation:
          'Browser-side constraint validation protects honest users from typos. Because anyone can edit DOM attributes or hit your API directly, security and data integrity checks always belong on the server boundary too.',
      },
    ],
    nextPreview: 'Tomorrow on Day 3, we switch to CSS and tame the box model so cards stop overflowing their columns.',
    xray: 'dom',
    xrayNote: 'In the DOM X-Ray, inspect label association and watch which element receives focus before and after matching for and id.',
  },
  {
    day: 3,
    title: 'The CSS Box Model & box-sizing',
    kind: 'Foundation',
    topics: ['CSS box model', 'box-sizing', 'Padding & border', 'Overflow math'],
    minutes: 20,
    overview:
      'Every HTML element renders as a rectangular box built from four concentric layers: content, padding, border, and margin. When a checkout card unexpectedly pokes past the right edge of its sidebar, the culprit is almost always the default box-sizing rule. Today you will master the exact width math so your cards fit every column cleanly.',
    objectives: [
      'Name the four layers of the CSS box model from innermost content to outermost margin.',
      'Calculate the rendered outer width of a box under content-box versus border-box.',
      'Prevent a width: 100% card with padding and border from overflowing its parent container.',
      'Verify rendered element sizes in DevTools using the box diagram and clientWidth/offsetWidth.',
    ],
    prerequisites: 'Days 1–2 (HTML structure and basic CSS selectors such as .summary and .rail).',
    sections: [
      {
        heading: 'The four concentric layers of every box',
        body: [
          'To CSS, a paragraph, button, or checkout card is a series of four nested rectangles wrapped around the text or image inside. Knowing which layer owns background color and which layer stays transparent saves hours of guesswork when spacing looks slightly off.',
          'The innermost rectangle is the content area, followed by padding (inner breathing room inside the background), then the border line, and finally the transparent margin pushing neighboring boxes away.',
        ],
        code: {
          label: 'Visualizing the four CSS box layers',
          language: 'text',
          source: `+--------------------------------------------------+
|                    margin                        |
|  +--------------------------------------------+  |
|  |                  border (2px)              |  |
|  |  +--------------------------------------+  |  |
|  |  |            padding (24px)            |  |  |
|  |  |  +--------------------------------+  |  |  |
|  |  |  |        content area            |  |  |  |
|  |  |  |   Order total — $48.00         |  |  |  |
|  |  |  +--------------------------------+  |  |  |
|  |  +--------------------------------------+  |  |
|  +--------------------------------------------+  |
+--------------------------------------------------+`,
          explanation:
            'Background colors and images extend across content and padding (stopping behind or at the border edge). Margins are always transparent space outside the border.',
        },
      },
      {
        heading: 'content-box vs. border-box arithmetic',
        body: [
          'By default, CSS uses box-sizing: content-box—meaning width only measures the innermost content rectangle. Any padding or border you add gets tacked on outside that declared width, making the card wider than you asked for.',
          'Switching to box-sizing: border-box flips the math into the budget mental model most designers expect. Now width includes content + left/right padding + left/right border. The browser shrinks the content area slightly to absorb the padding and border, while margins always stay outside both models.',
        ],
        table: {
          columns: ['Rule on .summary', 'Declared width', 'Left + right padding', 'Left + right border', 'Rendered box width'],
          rows: [
            ['box-sizing: content-box', '300px', '24px + 24px = 48px', '2px + 2px = 4px', '352px (overflows 300px rail!)'],
            ['box-sizing: border-box', '300px', '24px + 24px = 48px', '2px + 2px = 4px', '300px (248px content fits inside)'],
            ['box-sizing: border-box', '100% (in 215px rail)', '48px', '4px', '215px (163px content fits inside)'],
          ],
        },
      },
      {
        heading: 'Why width: 100% overflows a parent',
        body: [
          'Notice how subtle this bug is when you write width: 100% instead of a hard-coded pixel number. Suppose .rail is 300px wide and .summary has width: 100%, padding: 24px, and border: 2px solid #2860ed. Under content-box, 100% resolves to 300px for the content alone—then CSS adds 48px of padding and 4px of border, pushing the visible card out to 352px.',
          'Switching .summary to border-box tells CSS to cap the total width (content + padding + border) at 100% of .rail. Whether .rail is 300px wide on desktop or narrows to 215px in a tight sidebar, the card hugs its parent edge with zero horizontal spill and keeps its full 24px padding intact.',
        ],
        code: {
          label: 'Keeping a responsive card flush inside its rail',
          language: 'css',
          source: `.rail {
  width: 300px;
  background: #dae5ff;
}

.summary {
  width: 100%;
  box-sizing: border-box;
  border: 2px solid #2860ed;
  padding: 24px;
  background: #f3f7ff;
}`,
          explanation:
            'Because width stays 100% rather than a fragile pixel subtraction like 248px, changing .rail’s width to 215px or updating padding from 24px to 16px never breaks alignment.',
        },
      },
      {
        heading: 'Using a global reset and checking DevTools',
        body: [
          'Most modern stylesheets—and Tailwind CSS’s Preflight—enable border-box globally so every component behaves predictably. Adding the snippet below at the top of a plain CSS project saves you from repeating box-sizing: border-box on every single card and input.',
          'When something still extends past its container, open DevTools Computed styles and read the live box diagram. Compare the child’s getBoundingClientRect().width (or offsetWidth) against the parent’s clientWidth before ever reaching for overflow: hidden.',
        ],
        code: {
          label: 'Standard global border-box reset',
          language: 'css',
          source: `*, *::before, *::after {
  box-sizing: border-box;
}`,
          explanation:
            'The universal selector applies border-box to every element and pseudo-element. Remember that margin is still excluded—horizontal margins can still push a width: 100% element past its parent edge.',
        },
      },
    ],
    workedExample: {
      title: 'Stop the checkout card from overflowing',
      scenario:
        'A payment column (.rail) is 300px wide. Inside it, .summary declares width: 100%, box-sizing: content-box, border: 2px solid #2860ed, and padding: 24px. The card sticks out 52px to the right, and must also fit cleanly if .rail shrinks to 215px.',
      steps: [
        {
          label: 'Measure why it spills',
          detail:
            'Under content-box, 100% equals 300px for content alone. Adding left/right padding (48px) and border (4px) gives 352px—exactly 52px wider than .rail.',
        },
        {
          label: 'Switch the sizing model on .summary',
          detail:
            'Replace content-box with border-box while keeping width: 100%, padding: 24px, and border: 2px solid #2860ed untouched.',
          code: `.summary {
  width: 100%;
  box-sizing: border-box;
  border: 2px solid #2860ed;
  padding: 24px;
}`,
          language: 'css',
        },
        {
          label: 'Verify at both column widths',
          detail:
            'At 300px, .summary renders at 300px (248px content + 48px padding + 4px border) and .rail.scrollWidth equals 300. At 215px, .summary shrinks to 215px (163px content) with zero overflow.',
        },
      ],
      solution: {
        label: 'Fixed checkout card CSS',
        language: 'css',
        source: `.rail {
  width: 300px;
  background: #dae5ff;
}

.summary {
  width: 100%;
  box-sizing: border-box;
  border: 2px solid #2860ed;
  padding: 24px;
  background: #f3f7ff;
}`,
      },
      result:
        'The card aligns flush with .rail at 300px and stays flush when resized to 215px, preserving the crisp 2px blue border and generous 24px inner padding on all four sides.',
    },
    mistakes: [
      {
        title: 'Masking overflow with overflow: hidden',
        why: 'Clipping the right edge of .rail hides the problem visually, slicing off the card’s right border and padding instead of making the card fit.',
        language: 'css',
        wrong: `.rail { width: 300px; overflow: hidden; }
.summary { width: 100%; box-sizing: content-box; padding: 24px; border: 2px solid; }`,
        right: `.rail { width: 300px; }
.summary { width: 100%; box-sizing: border-box; padding: 24px; border: 2px solid; }`,
        fix: 'Diagnose the width math with DevTools and change box-sizing before ever applying overflow: hidden.',
      },
      {
        title: 'Hard-coding the subtracted content width',
        why: 'Writing width: 248px works only while the parent is 300px, padding is 24px, and border is 2px. The moment the rail shrinks to 215px, the card overflows again.',
        language: 'css',
        wrong: `.summary { width: 248px; padding: 24px; border: 2px solid #2860ed; }`,
        right: `.summary { width: 100%; box-sizing: border-box; padding: 24px; border: 2px solid #2860ed; }`,
        fix: 'Use relative sizing (width: 100%) combined with border-box so CSS recalculates content space automatically.',
      },
      {
        title: 'Assuming border-box pulls margins inside width',
        why: 'Margins always sit outside the border edge. Giving a width: 100% element margin: 0 16px still pushes its outer footprint 32px wider than its container.',
        language: 'css',
        wrong: `.summary { width: 100%; box-sizing: border-box; margin: 0 16px; }`,
        right: `.summary { box-sizing: border-box; margin: 0 16px; } /* auto width fills space minus margins */`,
        fix: 'Leave block elements at their default width: auto when adding horizontal margins, or apply padding to the parent instead.',
      },
    ],
    recap: [
      'Every CSS box stacks four layers inside-out: content, padding, border, and transparent margin.',
      'Default content-box adds padding and border on top of width, turning 300px + 24px padding + 2px border into 352px.',
      'border-box folds padding and border inside width while shrinking the content area to fit.',
      'Margin always sits outside the border, even under border-box.',
      'Setting *, *::before, *::after { box-sizing: border-box; } globally makes reusable components predictable.',
    ],
    tasks: [
      {
        title: 'Size an alert banner inside a 260px sidebar',
        prompt:
          'You have a 260px sidebar (.sidebar) containing an alert box (.alert) with 16px padding and a 4px border. Keep the alert flush inside the sidebar.',
        steps: [
          'Calculate what width .alert would render at under content-box with width: 100% (260 + 32 + 8 = 300px).',
          'Apply box-sizing: border-box and width: 100% to .alert.',
          'Confirm in DevTools that .alert.offsetWidth is 260px and its content area is 220px.',
        ],
        expected:
          'Both borders are crisp and visible with zero horizontal scrolling inside the 260px sidebar—and still flush if the sidebar changes to 200px.',
        reference: {
          label: 'Contained alert banner CSS',
          language: 'css',
          source: `.sidebar {
  width: 260px;
}

.alert {
  width: 100%;
  box-sizing: border-box;
  padding: 16px;
  border: 4px solid #be263b;
  background: #fff1f2;
}`,
          note: 'Notice the exact math: 220px content + 32px padding + 8px border = 260px total.',
        },
      },
    ],
    questions: [
      {
        question: 'How wide is a content-box element with width: 300px, padding: 24px, and border: 2px?',
        options: ['300px', '326px', '352px', '248px'],
        correct: 2,
        explanation:
          'Under content-box, width covers only the content area. Both left and right sides add 24px padding (48px total) and 2px border (4px total): 300 + 48 + 4 = 352px.',
      },
      {
        question: 'Under box-sizing: border-box, which layer still stays outside the declared width?',
        options: ['Content', 'Padding', 'Border', 'Margin'],
        correct: 3,
        explanation:
          'border-box includes content, padding, and border inside the element’s width. Margins always remain transparent space outside the border edge.',
      },
      {
        question: 'Why is width: 100% with border-box better than hard-coding width: 248px for a card inside a 300px rail?',
        options: [
          'It continues to fit automatically if the parent column width or card padding changes',
          'Hard-coded pixel values are forbidden in CSS3',
          'border-box disables margins on child paragraphs',
          'width: 100% removes the need for a border color',
        ],
        correct: 0,
        explanation:
          'Relative width lets CSS recalculate the content width whenever the parent column shrinks (say from 300px to 215px) or a designer tweaks padding.',
      },
    ],
    nextPreview: 'On Day 4, we arrange multiple boxes side by side along one axis using Flexbox.',
    xray: 'layout',
    xrayNote: 'In the Layout X-Ray, toggle content-box off on a 300px container and watch the card snap back inside the parent boundary.',
  },
  {
    day: 4,
    title: 'Flexbox Layout & Toolbar Alignment',
    kind: 'Concept',
    topics: ['Flexbox', 'Main & cross axes', 'Auto margins', 'Ellipsis truncation'],
    minutes: 25,
    overview:
      'Once individual boxes know their own sizes, the next challenge is lining them up together. Flexbox is CSS’s one-dimensional layout tool for rows and columns—ideal for navbars, button groups, and toolbars. In this lesson you will master its two axes, push actions to the far edge with an auto margin, and truncate long titles without knocking buttons off screen.',
    objectives: [
      'Distinguish the main axis (justify-content) from the cross axis (align-items) in a flex container.',
      'Space sibling controls evenly with gap and split groups cleanly using margin-right: auto.',
      'Vertically center controls of different heights inside a toolbar.',
      'Allow a long flex item title to shrink and truncate with an ellipsis using min-width: 0.',
    ],
    prerequisites: 'Day 3 (CSS box model, padding, and margin).',
    sections: [
      {
        heading: 'One-dimensional layout and the two axes',
        body: [
          'Adding display: flex to a parent container turns its direct children into flex items laid out along a single line called the main axis. By default, flex-direction is row (left to right in left-to-right languages), so the cross axis runs vertically top to bottom.',
          'Remembering which property controls which axis prevents almost all Flexbox confusion. justify-content distributes extra space along the main axis; align-items positions items across the cross axis. If you later flip to flex-direction: column, those axes rotate 90 degrees with it.',
        ],
        table: {
          columns: ['flex-direction', 'Main axis', 'justify-content moves items', 'align-items moves items'],
          rows: [
            ['row (default)', 'Horizontal (left → right)', 'Horizontally', 'Vertically'],
            ['column', 'Vertical (top → bottom)', 'Vertically', 'Horizontally'],
          ],
        },
      },
      {
        heading: 'Consistent gaps and splitting groups with auto margins',
        body: [
          'Suppose a toolbar holds three children: a document title (“Draft plan”), a “Share” button, and a “Save” button. If you try justify-content: space-between, the Share button drifts awkwardly into the middle of the bar instead of grouping next to Save.',
          'Instead, give the container gap: 16px (which puts clean space only between adjacent children) and give the heading margin-right: auto. An auto margin in Flexbox greedily absorbs all spare horizontal space on the main axis before justify-content even runs—gluing the title on the left and keeping Share and Save neatly paired 16px apart at the far right.',
        ],
        code: {
          label: 'Toolbar alignment with gap and auto margin',
          language: 'css',
          source: `.bar {
  height: 80px;
  display: flex;
  align-items: center;
  gap: 16px;
  background: #edf3ff;
}

.bar h2 {
  margin: 0 auto 0 0; /* top right bottom left */
}`,
          explanation:
            'The shorthand margin: 0 auto 0 0 clears default heading vertical margins while letting the right margin soak up every leftover pixel between the title and the Share button.',
        },
      },
      {
        heading: 'Aligning controls vertically',
        body: [
          'Default align-items is stretch, which makes items fill the full 80px height of the bar (unless they have an intrinsic height or margin), while flex-start pins them to the top edge. Setting align-items: center lines up the vertical midpoint of the heading, Share button, and Save button regardless of differences in font size or button padding.',
          'If one control ever needs to break rank—say a status badge pinned to the top edge—apply align-self: flex-start to that single child instead of restructuring the entire bar.',
        ],
        points: [
          'gap replaces fragile left/right margins on buttons so no stray gutter lingers after the final Save button.',
          'align-items: center handles vertical centering in a row; in a column it centers horizontally.',
          'Auto margins also work vertically in column containers (margin-top: auto pins a footer button to the bottom of a card).',
        ],
      },
      {
        heading: 'Shrinking long titles with min-width: 0 and ellipsis',
        body: [
          'Here is one of the most famous Flexbox surprises: if someone renames “Draft plan” to “Quarterly retrospective planning notes for engineering”, the long heading refuses to shrink and shoves both buttons right out of the toolbar! That happens because flex items default to min-width: auto, meaning “never shrink smaller than my text content’s single-line width.”',
          'Adding min-width: 0 overrides that floor so the heading can yield space to the buttons. Pair it with the classic three-property truncation combo—overflow: hidden, white-space: nowrap, and text-overflow: ellipsis—so clipped text advertises itself politely with “…”.',
        ],
        code: {
          label: 'Safe ellipsis truncation inside Flexbox',
          language: 'css',
          source: `.bar h2 {
  margin: 0 auto 0 0;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
          explanation:
            'All four shrinking rules work together: min-width: 0 lets the flex box narrow, white-space: nowrap keeps one line, overflow: hidden clips the overflow, and text-overflow: ellipsis draws the “…”.',
        },
      },
    ],
    workedExample: {
      title: 'Align a flexible document toolbar',
      scenario:
        'A toolbar (.bar) is 80px tall and holds an <h2> (“Draft plan”) plus Share and Save buttons. Currently items cling to the top edge with a tiny 4px gap, buttons sit next to the short title instead of the right edge, and a long title shoves buttons off screen at 290px wide.',
      steps: [
        {
          label: 'Center items vertically and widen the gap',
          detail:
            'Change align-items from flex-start to center and increase gap from 4px to 16px on .bar.',
          code: `.bar {
  background: #edf3ff;
  height: 80px;
  display: flex;
  align-items: center;
  gap: 16px;
}`,
          language: 'css',
        },
        {
          label: 'Push Share and Save to the right edge',
          detail:
            'Give h2 margin-right: auto (written margin: 0 auto 0 0) so the title stays left while the two buttons sit grouped 16px apart touching the right edge.',
          code: `h2 {
  margin: 0 auto 0 0;
}`,
          language: 'css',
        },
        {
          label: 'Enable graceful truncation on narrow screens',
          detail:
            'Add min-width: 0, overflow: hidden, white-space: nowrap, and text-overflow: ellipsis to h2 so a six-sentence title truncates cleanly inside a 290px toolbar.',
          code: `h2 {
  margin: 0 auto 0 0;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Complete flexible toolbar CSS',
        language: 'css',
        source: `.bar {
  background: #edf3ff;
  height: 80px;
  display: flex;
  align-items: center;
  gap: 16px;
}

h2 {
  margin: 0 auto 0 0;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}`,
      },
      result:
        'All three items sit centered vertically at the 40px midline. Save sits flush on the right edge, Share sits exactly 16px left of Save, and even a huge title inside a 290px container truncates cleanly with an ellipsis without causing horizontal overflow.',
    },
    mistakes: [
      {
        title: 'Using justify-content: space-between for a left title + right action pair',
        why: 'space-between distributes gaps equally between every pair of children, stranding the Share button in the center of the toolbar.',
        language: 'css',
        wrong: `.bar { display: flex; justify-content: space-between; align-items: center; }`,
        right: `.bar { display: flex; align-items: center; gap: 16px; }
h2 { margin-right: auto; }`,
        fix: 'Put margin-right: auto on the heading (or wrap the buttons in a flex group container) so the two actions stay together.',
      },
      {
        title: 'Forgetting min-width: 0 on a truncating flex child',
        why: 'Even with text-overflow: ellipsis and overflow: hidden, a flex item defaults to min-width: auto and refuses to shrink narrower than its unwrapped text.',
        language: 'css',
        wrong: `h2 { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }`,
        right: `h2 { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }`,
        fix: 'Always add min-width: 0 on any flex child that holds wrapping or truncating text.',
      },
      {
        title: 'Confusing align-items with justify-content',
        why: 'Writing justify-content: center on a horizontal flex row shifts items horizontally instead of centering them top-to-bottom.',
        language: 'css',
        wrong: `.bar { display: flex; justify-content: center; height: 80px; }`,
        right: `.bar { display: flex; align-items: center; height: 80px; }`,
        fix: 'Check flex-direction first: align-items always works perpendicular to the main axis.',
      },
    ],
    recap: [
      'Flexbox arranges direct children along one main axis; justify-content moves along it and align-items moves across it.',
      'In a horizontal row, align-items: center lines up the vertical midpoints of headings and buttons.',
      'gap adds clean space between siblings without leaving trailing space at the outer edges.',
      'An auto margin (margin-right: auto) absorbs leftover space before justify-content, keeping button groups tight on the far edge.',
      'Pair min-width: 0 with overflow: hidden, white-space: nowrap, and text-overflow: ellipsis so long titles shrink cleanly.',
    ],
    tasks: [
      {
        title: 'Build a card header with a truncating label and status pill',
        prompt:
          'Style a .card-head row (56px tall) containing a heading <h3> and a short status <span> badge (“Active”) pushed to the far right edge.',
        steps: [
          'Turn .card-head into a flex container with align-items: center and gap: 12px.',
          'Give h3 margin: 0 auto 0 0 and the four ellipsis truncation rules including min-width: 0.',
          'Prevent the status badge from shrinking by setting flex-shrink: 0 on span.',
          'Test with a very long h3 string inside a 240px container to confirm the pill stays readable.',
        ],
        expected:
          'The pill remains intact at the right edge while the long heading truncates gracefully with “…”.',
        reference: {
          label: 'Card header flexbox CSS',
          language: 'css',
          source: `.card-head {
  height: 56px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-head h3 {
  margin: 0 auto 0 0;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.card-head span {
  flex-shrink: 0;
}`,
          note: 'Adding flex-shrink: 0 on compact badges and icons guarantees they never squash when a heading needs extra room.',
        },
      },
    ],
    questions: [
      {
        question: 'In a horizontal flex row (flex-direction: row), which axis does align-items control?',
        options: [
          'The horizontal main axis',
          'The vertical cross axis',
          'Both axes simultaneously',
          'The z-index stacking order',
        ],
        correct: 1,
        explanation:
          'The main axis follows flex-direction (horizontal for row). align-items acts across that axis—vertically—so center lines up every item’s vertical midpoint.',
      },
      {
        question: 'Why does a long <h2> refuse to truncate with an ellipsis inside a flex row even when overflow: hidden, white-space: nowrap, and text-overflow: ellipsis are set?',
        options: [
          'text-overflow only works on <p> tags, never on headings',
          'Flex items default to min-width: auto and refuse to shrink below their content width unless you set min-width: 0',
          'Flexbox disables white-space: nowrap inside toolbars',
          'gap overrides ellipsis rendering automatically',
        ],
        correct: 1,
        explanation:
          'Without min-width: 0, the heading’s automatic minimum width prevents Flexbox from compressing it enough for overflow clipping to trigger.',
      },
      {
        question: 'How does margin-right: auto on the first item of a three-item flex row behave?',
        options: [
          'It centers all three items together in the middle of the row',
          'It consumes all spare horizontal space between the first item and the remaining two, pushing the pair to the far edge',
          'It creates identical gaps between item 1–2 and item 2–3',
          'It wraps items two and three onto a second line',
        ],
        correct: 1,
        explanation:
          'An auto margin claims every leftover pixel along the main axis before justify-content acts, grouping the Share and Save buttons cleanly against the right edge.',
      },
    ],
    nextPreview: 'Next on Day 5, we move from one dimension to two dimensions with CSS Grid and automatic track placement.',
    xray: 'layout',
    xrayNote: 'In the Layout X-Ray, switch justify-content and increase gap inside a narrow flex container to see which rule runs out of room first.',
  },
  {
    day: 5,
    title: 'CSS Grid & Automatic Track Placement',
    kind: 'Concept',
    topics: ['CSS Grid', 'fr units & gap', 'minmax(0, 1fr)', 'Auto-placement'],
    minutes: 25,
    overview:
      'Flexbox excels at a single row or column, but a gallery of photos or cards needs items aligned across both rows and columns at once. CSS Grid lets you declare the track skeleton once on the parent container and let new items flow automatically into the next open slot—no brittle hard-coded row numbers required.',
    objectives: [
      'Define equal multi-column layouts using display: grid, grid-template-columns, and repeat().',
      'Calculate how Grid subtracts gap gutters before distributing remaining width to fr units.',
      'Prevent long unbroken content from blowing out a track by writing minmax(0, 1fr) instead of 1fr.',
      'Span a featured item across multiple columns while leaving subsequent items on auto-placement.',
    ],
    prerequisites: 'Day 4 (Flexbox and gap spacing).',
    sections: [
      {
        heading: 'Defining a two-dimensional skeleton on the parent',
        body: [
          'With Flexbox, each row negotiates its own spacing independently. With CSS Grid, you draw an explicit grid of column and row tracks directly on the parent element, and every child lines up cleanly underneath the same vertical edges.',
          'The repeat() function keeps column declarations readable: repeat(3, minmax(0, 1fr)) creates three identical flexible columns without typing the same track three times.',
        ],
        table: {
          columns: ['Layout question', 'Reach for Flexbox', 'Reach for CSS Grid'],
          rows: [
            ['Number of axes', 'One (a row or a column)', 'Two (aligned rows and columns)'],
            ['Where sizing lives', 'Mostly on children (auto margins, shrink)', 'Mostly on the parent (grid-template-columns)'],
            ['Best real-world fit', 'Toolbars, nav links, button groups', 'Photo contact sheets, card dashboards, page shells'],
          ],
        },
      },
      {
        heading: 'How gap and fr units share available space',
        body: [
          'The fr unit stands for “fraction of the remaining free space.” Crucially, Grid subtracts every gap first before splitting what is left among your fr tracks. You never need to write fragile calc(33.33% - 8px) formulas by hand.',
          'Work through the numbers for a 510px container with three equal columns and a 12px gap: two gutters sit between three columns (2 × 12px = 24px). Subtracting 24px leaves 486px, so each 1fr track gets 486 ÷ 3 = 162px.',
        ],
        code: {
          label: 'Three equal Grid columns with a 12px gutter',
          language: 'css',
          source: `.gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}`,
          explanation:
            'At 510px wide, columns are 162px + 12px + 162px + 12px + 162px = 510px exactly. Shrink the container and every track scales smoothly while gaps stay crisp at 12px.',
          output: `Single track width: (510 - 24) / 3 = 162px
Two-column span:    162 + 12 + 162 = 336px`,
        },
      },
      {
        heading: 'Why minmax(0, 1fr) beats plain 1fr',
        body: [
          'Just like flex items refusing to shrink below their content width, a bare 1fr track secretly means minmax(auto, 1fr). If a single card contains a giant URL, long filename, or wide image, Grid stretches that entire column to fit it—making one column noticeably wider than its siblings.',
          'Explicitly writing minmax(0, 1fr) sets the minimum track size to 0 while keeping the maximum at 1fr. Every column stays mathematically equal even when an unexpected word arrives, leaving you in charge of wrapping or clipping text inside the cell.',
        ],
        points: [
          '1fr is shorthand for minmax(auto, 1fr) and can grow past equal share under wide content.',
          'minmax(0, 1fr) enforces equal track widths down to zero.',
          'Add overflow-wrap: anywhere or truncation inside the cell when long unbroken strings can appear.',
        ],
      },
      {
        heading: 'Spanning tracks and trusting auto-placement',
        body: [
          'When you want a featured photo (.hero) to feel twice as prominent, apply grid-column: span 2 to that single card. It covers two 162px tracks plus the 12px gap between them (336px total).',
          'Remove any hard-coded row placements like .gallery > :nth-child(4) { grid-row: 4; }. Without hard-coded slots, Grid’s auto-placement cursor fills row 1 (Hero spans columns 1–2, Kyoto fills column 3), wraps naturally to row 2 (Oslo, Udaipur, Moab), and starts row 3 cleanly the moment a photographer uploads another image.',
        ],
        code: {
          label: 'Spanning a lead shot with natural auto-placement',
          language: 'css',
          source: `.hero {
  grid-column: span 2;
  background: #9fc1ff;
}`,
          explanation:
            'Using span 2 without locking a row number keeps document order intact. Adding a sixth photo automatically starts a third row at column 1 with zero empty holes.',
        },
      },
    ],
    workedExample: {
      title: 'Refactor a brittle photo contact sheet',
      scenario:
        'A gallery holds five tiles (Alps as .hero, Kyoto, Oslo, Udaipur, Moab). Currently it uses 2fr 1fr columns, a tight 4px gap, and a hard-coded .gallery > :nth-child(4) { grid-row: 4; } rule that creates blank holes whenever a new photo arrives.',
      steps: [
        {
          label: 'Replace column tracks with three equal safe tracks',
          detail:
            'Swap 2fr 1fr for repeat(3, minmax(0, 1fr)) and widen gap from 4px to 12px on .gallery.',
          code: `.gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}`,
          language: 'css',
        },
        {
          label: 'Remove the hard-coded row position',
          detail:
            'Delete .gallery > :nth-child(4) { grid-row: 4; } so the fourth card (Udaipur) flows immediately next to Oslo in row 2.',
        },
        {
          label: 'Let the featured photo span two columns',
          detail:
            'Add grid-column: span 2 to .hero so Alps occupies columns 1–2 (plus the intervening 12px gap) on row 1, pushing Kyoto neatly into column 3.',
          code: `.hero {
  background: #9fc1ff;
  grid-column: span 2;
}`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Clean auto-placed photo contact sheet',
        language: 'css',
        source: `.gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.gallery > div {
  padding: 8px;
  background: #deebff;
  border-radius: 6px;
}

.hero {
  background: #9fc1ff;
  grid-column: span 2;
}`,
      },
      result:
        'Row 1 holds Alps (2 tracks + 12px gap) and Kyoto (1 track). Row 2 holds Oslo, Udaipur, and Moab evenly. Appending a new photo places it automatically in row 3, column 1, exactly 12px below Oslo with zero holes.',
    },
    mistakes: [
      {
        title: 'Hard-coding positions on items in a growing list',
        why: 'Pinning :nth-child(4) to grid-row: 4 decouples layout from DOM order and leaves empty rows whenever items are added or deleted.',
        language: 'css',
        wrong: `.gallery > :nth-child(4) { grid-row: 4; }`,
        right: `.hero { grid-column: span 2; } /* remaining items auto-flow */`,
        fix: 'Declare grid structure once on the parent and override only intentional spans; let auto-placement position the rest.',
      },
      {
        title: 'Thinking gap gets added after fr tracks',
        why: 'Newcomers often worry that repeat(3, 1fr) plus gap: 12px will sum to 100% + 24px and overflow just like content-box padding.',
        language: 'css',
        wrong: `.gallery { grid-template-columns: repeat(3, calc(33.33% - 8px)); gap: 12px; }`,
        right: `.gallery { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }`,
        fix: 'Trust fr units—Grid always deducts gap widths before dividing the remaining free space.',
      },
      {
        title: 'Using plain 1fr when items hold unpredictable text',
        why: 'A single long word without spaces forces a plain 1fr column wider than its neighbors, breaking the visual contact sheet.',
        language: 'css',
        wrong: `.gallery { grid-template-columns: repeat(3, 1fr); }`,
        right: `.gallery { grid-template-columns: repeat(3, minmax(0, 1fr)); }`,
        fix: 'Prefer minmax(0, 1fr) for equal-width card and gallery grids.',
      },
    ],
    recap: [
      'CSS Grid defines both rows and columns on the parent container so items stay aligned across two axes.',
      'Grid subtracts all gap widths before splitting remaining content width among fr tracks.',
      'Write minmax(0, 1fr) instead of 1fr so long unbroken content cannot stretch one column wider than its siblings.',
      'grid-column: span 2 covers two tracks plus the gap between them.',
      'Leave dynamic lists on auto-placement instead of hard-coding grid-row or grid-column numbers on individual items.',
    ],
    tasks: [
      {
        title: 'Create a 4-column feature board with a wide lead card',
        prompt:
          'Build a .board grid with four equal columns, 16px gaps, and a .featured card that spans two columns while five normal cards fill the rest cleanly.',
        steps: [
          'Set display: grid, grid-template-columns: repeat(4, minmax(0, 1fr)), and gap: 16px on .board.',
          'Add grid-column: span 2 to .featured without setting any explicit grid-row.',
          'Check row 1 (featured + 2 normal cards = 4 slots) and row 2 (3 normal cards + 1 open trailing slot).',
        ],
        expected:
          'All single-column cards match width within 1px, and .featured equals two card widths plus 16px.',
        reference: {
          label: 'Four-column feature board CSS',
          language: 'css',
          source: `.board {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}

.featured {
  grid-column: span 2;
}`,
          note: 'Try counting columns per row: 2 + 1 + 1 fills row 1 cleanly, and the remaining cards flow smoothly onto row 2.',
        },
      },
    ],
    questions: [
      {
        question: 'When using grid-template-columns: repeat(3, minmax(0, 1fr)) and gap: 12px, how does Grid account for the 12px gaps?',
        options: [
          'It adds 12px to each track, making the grid 24px wider than its container',
          'It removes the two gaps first, then divides the remaining width equally among the three tracks',
          'It shrinks only the middle track to make room for both gaps',
          'It ignores gap when fr units are used',
        ],
        correct: 1,
        explanation:
          'Grid subtracts all gutters (two 12px gaps = 24px) before sharing the remaining free space across the fr tracks—so a 510px container yields three 162px tracks.',
      },
      {
        question: 'How wide is a .hero cell with grid-column: span 2 inside that three-column grid (162px tracks, 12px gap)?',
        options: ['324px', '336px', '348px', '510px'],
        correct: 1,
        explanation:
          'A two-column span covers two tracks plus the single gap separating them: 162 + 12 + 162 = 336px.',
      },
      {
        question: 'Why should you remove .gallery > :nth-child(4) { grid-row: 4; } when building a gallery that receives new photos weekly?',
        options: [
          'grid-row is deprecated in modern browsers',
          'Hard-coded placements override auto-placement and leave empty holes as the collection grows',
          'nth-child cannot target elements inside display: grid',
          'grid-row automatically disables gap',
        ],
        correct: 1,
        explanation:
          'Leaving placement automatic keeps visual layout tied to document order so new cards always flow straight into the next open cell with zero gaps or empty rows.',
      },
    ],
    nextPreview: 'On Day 6, we make Grid and CSS layouts adapt gracefully from 360px phones up to desktop monitors using media queries.',
    xray: 'layout',
    xrayNote: 'Open the Layout X-Ray, choose Grid, and drag the gap slider to watch all three tracks recalculate in real time.',
  },
  {
    day: 6,
    title: 'Responsive Design & Media Queries',
    kind: 'Concept',
    topics: ['Mobile-first CSS', 'Media queries', 'Breakpoints', 'Horizontal overflow'],
    minutes: 25,
    overview:
      'People visit your site on 360px phones, 768px tablets, and wide desktop screens. Media queries let CSS adapt the exact same HTML to each viewport width without duplicating markup. In this lesson you will adopt the mobile-first mindset, understand inclusive breakpoint boundaries, and banish sideways phone scrolling for good.',
    objectives: [
      'Write mobile-first CSS starting with a single-column base and layering enhancements with min-width.',
      'Predict exact breakpoint behavior at 767px versus 768px for @media (min-width: 768px).',
      'Choose breakpoints based on when content needs more room rather than device brand names.',
      'Test key widths (360px, 767px, 768px, 1170px) and verify zero horizontal overflow.',
    ],
    prerequisites: 'Day 5 (CSS Grid and minmax(0, 1fr)).',
    sections: [
      {
        heading: 'Mobile-first CSS and the cascade',
        body: [
          'A media query conditionally activates CSS rules only when the viewport matches a test—such as being at least 768px wide. In a mobile-first stylesheet, the base rules outside any media query define the simplest single-column layout that fits comfortably on a small phone.',
          'You then place space-dependent upgrades later in the stylesheet inside @media (min-width: ...). Because of CSS cascade order, phones keep the clean vertical stack automatically (even if a query were ignored), while tablets and desktops layer on side-by-side columns.',
        ],
        code: {
          label: 'Mobile-first results page shell',
          language: 'css',
          source: `main {
  display: grid;
  gap: 20px;
}

aside, section {
  padding: 14px;
  background: #e7efff;
}

@media (min-width: 768px) {
  main {
    grid-template-columns: 220px minmax(0, 1fr);
  }
}`,
          explanation:
            'Below 768px, CSS Grid defaults to one column spanning 100% of main, stacking filters above results. From 768px upward, the media query activates a fixed 220px sidebar, 20px gap, and flexible results column.',
        },
      },
      {
        heading: 'min-width vs. max-width and the exact boundary',
        body: [
          'Flipping min-width and max-width is one of the easiest mistakes to make—and instantly turns a mobile layout into a cramped 300px + 1fr desktop layout squished onto a 360px phone. Always read min-width as “this width and wider” and max-width as “this width and narrower.”',
          'Both queries are inclusive of their boundary number! That means @media (min-width: 768px) matches at 768px itself, not starting at 769px. Testing strictly on both sides (767px and 768px) catches off-by-one bugs before users ever see them.',
        ],
        table: {
          columns: ['Viewport width', '@media (min-width: 768px)', '@media (max-width: 768px)', 'Expected results layout'],
          rows: [
            ['360px (phone)', 'No match', 'Matches!', 'Stacked (aside above section)'],
            ['767px (1px below)', 'No match', 'Matches!', 'Stacked (full width each)'],
            ['768px (exact boundary)', 'Matches!', 'Matches! (overlap trap)', 'Side-by-side: 220px + 20px + 528px'],
            ['1170px (desktop)', 'Matches!', 'No match', 'Side-by-side: 220px + 20px + 930px'],
          ],
        },
      },
      {
        heading: 'Choosing breakpoints by content, not device names',
        body: [
          'New devices launch at new screen widths every year, so naming breakpoints “iPhone” or “iPad” ages quickly. Instead, start narrow in your browser and drag the window wider until the content genuinely benefits from a second column—whether that happens at 600px, 768px, or 920px.',
          'Also remember to check the actual viewport width inside DevTools rather than your physical monitor size. A 1440px laptop screen running a side-by-side browser window might give your page only 720px of room—right below the 768px threshold.',
        ],
        points: [
          'Include <meta name="viewport" content="width=device-width, initial-scale=1"> in every HTML <head> so phones report their real CSS width instead of pretending to be 980px wide.',
          'Use minmax(0, 1fr) beside fixed sidebars (220px minmax(0, 1fr)) so long titles or URLs in results cannot push the page wider than the screen.',
          'If you ever mix min-width and max-width queries, never overlap the exact same number—use 767px with 768px (or modern range syntax like width < 768px).',
        ],
      },
      {
        heading: 'Detecting horizontal overflow early',
        body: [
          'On a phone, horizontal scroll makes a page wobble side to side under the user’s thumb. A quick automated check in the browser console compares document.documentElement.scrollWidth against window.innerWidth: when they are equal (or scrollWidth <= innerWidth), the page fits cleanly.',
          'If scrollWidth is larger, look for fixed pixel widths wider than 360px, unshrinking flex children, or grid tracks missing minmax(0, 1fr).',
        ],
        code: {
          label: 'Quick overflow check in DevTools Console',
          language: 'js',
          source: `const overflows = document.documentElement.scrollWidth > window.innerWidth
console.log({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth, overflows })`,
          explanation:
            'Run this line at 360px, 767px, 768px, and 1170px. Any result with overflows: true tells you immediately which element width rule broke containment.',
          output: `{ scrollWidth: 360, innerWidth: 360, overflows: false }`,
        },
      },
    ],
    workedExample: {
      title: 'Fix a backwards responsive results page',
      scenario:
        'A search results page puts filters (<aside>) and listings (<section>) inside <main>. Someone wrote @media (max-width: 768px) { main { grid-template-columns: 300px 1fr; } }, which forces a giant 300px sidebar onto phones while leaving desktops stacked in a single column.',
      steps: [
        {
          label: 'Confirm the single-column mobile base',
          detail:
            'Keep main { display: grid; gap: 20px; } outside the media query so small screens automatically stack filters above results.',
          code: `main { display: grid; gap: 20px; }
aside, section { padding: 14px; background: #e7efff; }`,
          language: 'css',
        },
        {
          label: 'Flip max-width to min-width',
          detail:
            'Change max-width: 768px to min-width: 768px so the two-column rule applies at 768px and wider instead of phones.',
        },
        {
          label: 'Right-size the sidebar and protect results',
          detail:
            'Replace 300px 1fr with 220px minmax(0, 1fr). Now at 768px, aside is 220px, gap is 20px, and section starts at 240px and fills the remaining 528px.',
          code: `@media (min-width: 768px) {
  main { grid-template-columns: 220px minmax(0, 1fr); }
}`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Mobile-first responsive results CSS',
        language: 'css',
        source: `main {
  display: grid;
  gap: 20px;
}

aside, section {
  padding: 14px;
  background: #e7efff;
}

@media (min-width: 768px) {
  main {
    grid-template-columns: 220px minmax(0, 1fr);
  }
}`,
      },
      result:
        'At 360px and 767px, filters stack cleanly above results with zero horizontal scroll. At exactly 768px, aside locks to 220px with results starting 240px to the right; at 1170px, results stretch fluidly to fill the remaining width.',
    },
    mistakes: [
      {
        title: 'Using max-width when you meant min-width',
        why: 'max-width: 768px turns the two-column desktop grid on for phones and off for desktop monitors—the exact opposite of the goal.',
        language: 'css',
        wrong: `@media (max-width: 768px) {
  main { grid-template-columns: 300px 1fr; }
}`,
        right: `@media (min-width: 768px) {
  main { grid-template-columns: 220px minmax(0, 1fr); }
}`,
        fix: 'Write base rules for narrow screens first, then gate wider multi-column layouts behind min-width.',
      },
      {
        title: 'Forgetting the boundary pixel when testing',
        why: 'Checking only 360px and 1200px misses off-by-one bugs where 768px activates two conflicting rules or stays stacked unexpectedly.',
        language: 'css',
        wrong: `@media (min-width: 769px) { /* leaves 768px tablet stacked! */ }`,
        right: `@media (min-width: 768px) { /* includes 768px cleanly */ }`,
        fix: 'Always test both 1px below (767px) and directly on (768px) every breakpoint you introduce.',
      },
      {
        title: 'Omitting the viewport meta tag in HTML',
        why: 'Without <meta name="viewport" content="width=device-width, initial-scale=1">, mobile browsers zoom out to emulate a ~980px desktop and trigger desktop queries on tiny phones.',
        language: 'html',
        wrong: `<head><title>Results</title></head>`,
        right: `<head>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Results</title>
</head>`,
        fix: 'Include the standard viewport meta tag in the <head> of every web page.',
      },
    ],
    recap: [
      'Mobile-first CSS puts the stacked single-column layout at the top level and layers multi-column upgrades inside min-width queries.',
      '@media (min-width: 768px) is inclusive: it matches at exactly 768px and above, never at 767px.',
      'Pick breakpoints where your content starts needing a new layout rather than chasing device brand names.',
      'Pair fixed sidebars with minmax(0, 1fr) so flexible main areas can shrink without causing horizontal overflow.',
      'Verify four widths—phone (360px), just below (767px), exact boundary (768px), and wide desktop (1170px).',
    ],
    tasks: [
      {
        title: 'Make a two-column profile layout stack on phones',
        prompt:
          'Write CSS for a <main> containing a photo column (.photo) and a bio column (.bio) that stacks below 640px and uses a 180px photo beside flexible text from 640px upward.',
        steps: [
          'Define display: grid and gap: 16px on main as the mobile base.',
          'Add @media (min-width: 640px) setting grid-template-columns: 180px minmax(0, 1fr).',
          'Resize DevTools across 360px, 639px, 640px, and 1000px and confirm zero horizontal scroll.',
        ],
        expected:
          'Stacked cleanly at 360px and 639px; side-by-side starting right at 640px with .bio filling the leftover space.',
        reference: {
          label: 'Mobile-first profile layout CSS',
          language: 'css',
          source: `main {
  display: grid;
  gap: 16px;
}

@media (min-width: 640px) {
  main {
    grid-template-columns: 180px minmax(0, 1fr);
  }
}`,
          note: 'Notice how 640px matches Tailwind’s sm: breakpoint—we will use those exact familiar widths starting Day 8.',
        },
      },
    ],
    questions: [
      {
        question: 'At a viewport width of exactly 768px, does @media (min-width: 768px) match?',
        options: [
          'Yes, min-width is inclusive of the boundary value',
          'No, it only matches starting at 769px',
          'Only if max-width: 1024px is also present',
          'Only on desktop browsers, never on tablets',
        ],
        correct: 0,
        explanation:
          'min-width: 768px means “768px or wider.” Testing both 767px (stacked) and 768px (side-by-side) verifies the boundary behaves as expected.',
      },
      {
        question: 'What is the main advantage of writing a mobile-first stylesheet with min-width queries?',
        options: [
          'Mobile browsers cannot understand CSS Grid otherwise',
          'Narrow screens get the simple stacked layout by default, and extra columns layer cleanly later in the cascade',
          'min-width makes images download at half file size',
          'It removes the need to test tablet breakpoints',
        ],
        correct: 1,
        explanation:
          'Starting from the smallest useful layout means phones need no overrides and every element stays legible even if a later media query does not apply.',
      },
      {
        question: 'What happens if you check document.documentElement.scrollWidth > window.innerWidth at 360px and get true?',
        options: [
          'The page fits snugly inside the 360px viewport',
          'Content overflows horizontally beyond 360px, causing sideways scrolling',
          'The media query breakpoint automatically shifts downward',
          'The browser hides all content outside 360px without scrolling',
        ],
        correct: 1,
        explanation:
          'When scrollWidth exceeds innerWidth, at least one element is wider than the viewport. Check for fixed widths, unshrinking flex children, or grid tracks missing minmax(0, 1fr).',
      },
    ],
    nextPreview: 'On Day 7, we finish pure CSS with custom properties and scoped theming so one component handles many color roles cleanly.',
    xray: 'layout',
    xrayNote: 'In the Layout X-Ray, slide the viewport width right through 768px to watch the breakpoint badge flip on at the exact pixel.',
  },
  {
    day: 7,
    title: 'CSS Custom Properties & Scoped Theming',
    kind: 'Concept',
    topics: ['Custom properties', 'Inheritance', 'Fallbacks', 'currentColor'],
    minutes: 20,
    overview:
      'Copying and pasting an entire .badge rule just to recolor one urgent alert creates maintenance debt fast. CSS custom properties (often called CSS variables) let you store design decisions inside the live cascade, override them cleanly for a single subtree, and drive both text and border from one shared token.',
    objectives: [
      'Declare a custom property on :root and read it with var(--token, fallback).',
      'Override a token on a parent subtree (such as .urgent) without rewriting child component selectors.',
      'Sync borders and text color automatically with currentColor.',
      'Name tokens after semantic roles (--accent, --danger) instead of raw hues (--blue).',
    ],
    prerequisites: 'Days 3–6 (CSS selectors, cascade order, and box styling).',
    sections: [
      {
        heading: 'Declaring and reading CSS custom properties',
        body: [
          'Any CSS property starting with two dashes (--) is a custom property. Unlike preprocessor variables in Sass that vanish at build time, CSS custom properties stay alive inside the browser’s DOM and participate in inheritance and the cascade.',
          'Define page-wide defaults inside :root (which matches the <html> root element with slightly higher specificity than the bare html selector), then read them anywhere below with var(--accent). Remember that custom property names are case-sensitive: --accent and --Accent are two completely different tokens.',
        ],
        code: {
          label: 'Defining and consuming --accent',
          language: 'css',
          source: `:root {
  --accent: #245bea;
}

.badge {
  display: inline-block;
  padding: 6px 12px;
  border: 2px solid currentColor;
  border-radius: 18px;
  color: var(--accent, black);
}`,
          explanation:
            'Every .badge anywhere under :root receives #245bea for its text—and because border references currentColor, the 2px outline automatically picks up #245bea too.',
        },
      },
      {
        heading: 'Inheritance and scoped subtree overrides',
        body: [
          'Because custom properties inherit down the DOM tree just like font-family or color, overriding --accent on an ancestor such as .urgent changes every descendant inside that container without touching unrelated elements elsewhere on the page.',
          'Notice how clean the component rule becomes: you delete .urgent .badge { color: red; } completely! Now .badge only cares about consuming --accent, and any theme wrapper (dark sidebar, urgent row, partner brand card) simply supplies a new --accent value for its subtree—even dynamically from JavaScript via element.style.setProperty().',
        ],
        code: {
          label: 'Scoping a theme to one container subtree',
          language: 'css',
          source: `:root {
  --accent: #245bea;
}

.urgent {
  --accent: #be263b;
}

/* No .urgent .badge rule needed! */`,
          explanation:
            'A normal badge inherits #245bea from :root. A badge nested inside <p class="urgent"> inherits the nearer #be263b value from .urgent, updating both text and border together.',
        },
      },
      {
        heading: 'Fallbacks and currentColor',
        body: [
          'The second argument in var(--accent, black) is a fallback value used only when --accent is undefined (or explicitly reset to initial). If someone sets --accent: 20px—which is defined, just invalid for a color property—CSS does not trigger the fallback; the declaration simply becomes invalid at computed-value time and falls back to inheritance.',
          'Meanwhile, currentColor is a built-in CSS keyword that evaluates to the element’s computed color value. Using border: 2px solid currentColor locks the badge border and text ink together forever, saving a second var() call and preventing mismatched border bugs.',
        ],
        points: [
          'Unset or initial token → var(--accent, black) resolves cleanly to black.',
          'Invalid value (like --accent: 42px for color) → fallback does NOT rescue it; inspect computed color in DevTools.',
          'Changing --accent at runtime via el.style.setProperty("--accent", "#123456") instantly repaints both color and border through currentColor.',
        ],
      },
      {
        heading: 'Naming semantic role tokens vs. raw colors',
        body: [
          'When teams first discover custom properties, they often name them --blue or --light-gray. Six months later, when a redesign swaps the brand palette from blue to forest green, --blue: #0f766e makes no sense to read.',
          'Name variables after what job they perform rather than what color they happen to be today. When tokens express roles, a theme swap changes a handful of lines in :root instead of hunting across dozens of component files.',
        ],
        table: {
          columns: ['Brittle raw name', 'Semantic role name', 'Why the role name scales better'],
          rows: [
            ['--blue-primary', '--accent', 'Stays accurate if the brand shifts from blue to teal or indigo'],
            ['--red-alert', '--danger', 'Communicates urgency and status across borders, badges, and buttons'],
            ['--gray-100', '--surface-muted', 'Describes card background contrast in both light and dark themes'],
            ['--pad-20', '--space-card', 'Lets density change globally without renaming every selector'],
          ],
        },
      },
    ],
    workedExample: {
      title: 'Scope a shared badge theme without duplicating rules',
      scenario:
        'A page renders <p><span class="badge">Queued</span></p> and <p class="urgent"><span class="badge">Blocked</span></p>. Currently .badge hard-codes #999 for the border and #245bea for text, while a duplicate .urgent .badge rule overrides only the text color to red.',
      steps: [
        {
          label: 'Define global and scoped --accent tokens',
          detail:
            'Replace .urgent .badge { color: red; } with two custom property declarations: --accent: #245bea on :root and --accent: #be263b on .urgent.',
          code: `:root { --accent: #245bea; }
.urgent { --accent: #be263b; }`,
          language: 'css',
        },
        {
          label: 'Read --accent with a black fallback',
          detail:
            'Change color: #245bea inside .badge to color: var(--accent, black) so missing tokens degrade safely to black.',
          code: `color: var(--accent, black);`,
          language: 'css',
        },
        {
          label: 'Drive the border from currentColor',
          detail:
            'Replace 2px solid #999 with 2px solid currentColor so changing --accent on any ancestor updates both ink and outline in lockstep.',
          code: `border: 2px solid currentColor;`,
          language: 'css',
        },
      ],
      solution: {
        label: 'Token-driven badge component CSS',
        language: 'css',
        source: `.badge {
  display: inline-block;
  padding: 6px 12px;
  border: 2px solid currentColor;
  border-radius: 18px;
  color: var(--accent, black);
}

:root {
  --accent: #245bea;
}

.urgent {
  --accent: #be263b;
}`,
      },
      result:
        '“Queued” renders in blue (#245bea) with a matching blue border; “Blocked” renders in crimson (#be263b) with a matching crimson border. Updating --accent on .urgent to #123456 switches both ink and border together, and setting --accent to initial on :root drops the badge cleanly to black.',
    },
    mistakes: [
      {
        title: 'Overriding child properties instead of the parent token',
        why: 'Writing .urgent .badge { color: #be263b; border-color: #be263b; } duplicates component internals and forces new override selectors every time another component joins the urgent box.',
        language: 'css',
        wrong: `.urgent .badge { color: #be263b; border-color: #be263b; }`,
        right: `.urgent { --accent: #be263b; }`,
        fix: 'Reassign the custom property on the container so every token-aware component inside adapts automatically.',
      },
      {
        title: 'Expecting var() fallback to catch invalid values',
        why: 'var(--accent, black) only triggers when --accent is unset (or initial). A defined token with the wrong type (like 20px) still fails silently.',
        language: 'css',
        wrong: `:root { --accent: 20px; } /* fallback black is NOT used! */
.badge { color: var(--accent, black); }`,
        right: `:root { --accent: #245bea; }
.badge { color: var(--accent, black); }`,
        fix: 'Keep token values type-compatible with the properties consuming them, and inspect computed styles in DevTools.',
      },
      {
        title: 'Hard-coding a separate border hex next to color',
        why: 'Forgetting to update the border color when theming text leaves a clashing gray ring around an urgent red badge.',
        language: 'css',
        wrong: `.badge { border: 2px solid #999; color: var(--accent, black); }`,
        right: `.badge { border: 2px solid currentColor; color: var(--accent, black); }`,
        fix: 'Use currentColor whenever a border, SVG icon stroke, or outline should match the element’s text color.',
      },
    ],
    recap: [
      'Custom properties (--name) store live cascade values that inherit down the DOM tree.',
      'Declare defaults on :root and override them on any subtree wrapper (like .urgent) with zero duplicate component selectors.',
      'var(--accent, black) provides a fallback only when --accent is unset or initial—not when its value has the wrong type.',
      'currentColor automatically keeps borders and icons synchronized with the computed text color.',
      'Name tokens by semantic role (--accent, --danger) so future redesigns require minimal edits.',
    ],
    tasks: [
      {
        title: 'Theme a reusable callout box with a warning scope',
        prompt:
          'Write CSS for a .callout box driven by --tone (default #0f766e on :root) with a 4px left border matching its heading text, and a .warning wrapper overriding --tone to #b45309.',
        steps: [
          'Define --tone: #0f766e on :root and --tone: #b45309 on .warning.',
          'Style .callout with color: var(--tone, #111827) and border-left: 4px solid currentColor plus 12px padding.',
          'Test in DevTools by setting --tone: initial on :root and confirming the fallback color applies.',
        ],
        expected:
          'Normal callouts show teal text and left border; callouts inside .warning show amber text and left border from a single .callout rule.',
        reference: {
          label: 'Scoped callout theme CSS',
          language: 'css',
          source: `:root {
  --tone: #0f766e;
}

.warning {
  --tone: #b45309;
}

.callout {
  padding: 12px;
  color: var(--tone, #111827);
  border-left: 4px solid currentColor;
  background: #f8fafc;
}`,
          note: 'This exact custom-property cascade is the engine behind Tailwind CSS v4’s @theme tokens, which you will use on Day 11.',
        },
      },
    ],
    questions: [
      {
        question: 'A .badge sits inside <p class="urgent">. Both :root and .urgent define --accent. Which value does the badge receive?',
        options: [
          'Whichever declaration appears earlier in the CSS file',
          'The nearer inherited value defined on .urgent',
          'Always the :root value because :root is global',
          'The fallback black inside var(--accent, black)',
        ],
        correct: 1,
        explanation:
          'Custom properties inherit through the DOM tree. The closest ancestor declaring --accent (.urgent) beats the more distant :root declaration for everything inside that subtree.',
      },
      {
        question: 'When does var(--accent, black) actually use black?',
        options: [
          'Whenever --accent is set to an invalid color such as 24px',
          'Whenever --accent is undefined or explicitly set to initial',
          'Whenever the user prefers dark mode',
          'Whenever border uses currentColor instead of a hex code',
        ],
        correct: 1,
        explanation:
          'A var() fallback covers a missing or initial custom property. It cannot rescue a defined token holding a value incompatible with the destination property.',
      },
      {
        question: 'Why does border: 2px solid currentColor simplify theming on .badge?',
        options: [
          'It inherits the browser’s default blue focus ring',
          'It links the border color directly to the element’s computed text color with no extra override rule',
          'It automatically creates a rounded border radius',
          'It prevents CSS variables from being overridden by .urgent',
        ],
        correct: 1,
        explanation:
          'currentColor resolves to the element’s final computed color, so changing --accent on an ancestor repaints both the badge text and its border in lockstep.',
      },
    ],
    nextPreview: 'Starting tomorrow on Day 8, we bring all your CSS instincts into Tailwind CSS v4’s fast utility-first workflow.',
    xray: 'layout',
    xrayNote: 'In the Layout X-Ray translator, inspect utility declarations like bg-bay and p-card to see how classes read named CSS variables.',
  },
]

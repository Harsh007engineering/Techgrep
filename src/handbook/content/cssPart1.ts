import type { HandbookChapter } from '../types'

export const cssPart1: HandbookChapter[] = [
  {
    slug: 'intro-to-css',
    order: 19,
    part: 'css',
    title: 'Introduction to CSS',
    pages: 'pp. 50–53',
    summary: 'Learn why CSS exists, the 3 ways to attach CSS (inline, internal, external), the cascade, and the anatomy of a CSS rule.',
    relatedDays: [6],
    blocks: [
      { type: 'p', text: '**CSS (Cascading Style Sheets)** is used to style and layout web pages — including colors, fonts, spacing, and positioning of elements. While HTML gives structure to a web page, CSS makes it look beautiful and usable.' },
      { type: 'h3', text: 'Why CSS?' },
      { type: 'p', text: 'Without CSS, all websites would look plain, like unstyled documents. CSS helps you:' },
      {
        type: 'list',
        items: [
          'Change colors and fonts',
          'Add spacing and layout',
          'Make responsive designs for mobile',
          'Animate and transition between states',
          'Separation of concerns: HTML for structure, CSS for style',
        ],
      },
      { type: 'h3', text: 'How CSS Works with HTML' },
      { type: 'p', text: 'CSS can be applied to HTML in **three main ways**:' },
      { type: 'h4', text: '1. Inline CSS' },
      { type: 'p', text: 'CSS written inside an HTML tag using the `style` attribute.' },
      {
        type: 'code',
        label: 'inline.html',
        language: 'html',
        source: `<p style="color: blue; font-size: 18px;">This is a blue paragraph.</p>`,
        run: { mode: 'web', html: `<p style="color: blue; font-size: 18px;">This is a blue paragraph.</p>` },
      },
      { type: 'h4', text: '2. Internal CSS' },
      { type: 'p', text: 'CSS written inside a `<style>` tag within the `<head>` section of the HTML.' },
      {
        type: 'code',
        label: 'internal.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <style>
      p {
        color: green;
        font-weight: bold;
      }
    </style>
  </head>
  <body>
    <p>This is a green bold paragraph.</p>
  </body>
</html>`,
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html>
  <head>
    <style>
      p { color: green; font-weight: bold; }
    </style>
  </head>
  <body>
    <p>This is a green bold paragraph.</p>
  </body>
</html>`,
        },
      },
      { type: 'h4', text: '3. External CSS (Best Practice)' },
      { type: 'p', text: 'CSS written in a separate file and linked to the HTML file. This is the **most recommended** method for real-world projects.' },
      {
        type: 'code',
        label: 'style.css',
        language: 'css',
        source: `h1 {
  color: darkred;
  text-align: center;
}`,
      },
      {
        type: 'code',
        label: 'index.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html>
  <head>
    <link rel="stylesheet" href="style.css">
  </head>
  <body>
    <h1>Welcome to CSS</h1>
  </body>
</html>`,
      },
      { type: 'h3', text: 'The “Cascading” in CSS' },
      { type: 'p', text: 'If there are multiple rules targeting the same element, CSS uses the **cascade** to decide which rule to apply. This depends on:' },
      {
        type: 'list',
        items: [
          '**Specificity** (How specific the selector is)',
          '**Order of appearance**',
          '**Importance** (`!important`)',
        ],
      },
      {
        type: 'code',
        label: 'cascade.html',
        language: 'html',
        source: `<p style="color: red;">This will be red because inline CSS wins.</p>`,
        run: {
          mode: 'web',
          html: `<p style="color: red;">This will be red because inline CSS wins.</p>`,
          css: `p { color: green; }`,
        },
      },
      { type: 'h3', text: 'Anatomy of a CSS Rule' },
      {
        type: 'code',
        label: 'syntax.css',
        language: 'css',
        source: `selector {
  property: value;
}`,
      },
      {
        type: 'code',
        label: 'example.css',
        language: 'css',
        source: `p {
  color: black;
  font-size: 16px;
}`,
      },
      {
        type: 'list',
        items: [
          '`p` → **Selector** (targets all `<p>` elements)',
          '`color`, `font-size` → **Properties**',
          '`black`, `16px` → **Values**',
        ],
      },
      { type: 'h3', text: 'What You’ll Learn in CSS' },
      {
        type: 'list',
        items: [
          'Style text, backgrounds, and borders',
          'Control layout with Flexbox and Grid',
          'Make your website responsive and mobile-friendly',
          'Animate elements and transitions',
          'Write modern, maintainable CSS',
        ],
      },
    ],
    sandbox: {
      title: 'Test External CSS & the Cascade',
      description: 'Switch between index.html and style.css tabs to see how external rules vs inline styles behave.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1>Welcome to CSS</h1>
<p>This paragraph is styled by style.css.</p>
<p style="color: red;">This will be red because inline CSS wins.</p>`,
      css: `h1 {
  color: darkred;
  text-align: center;
}
p {
  color: black;
  font-size: 16px;
}`,
    },
  },
  {
    slug: 'css-syntax-and-selectors',
    order: 20,
    part: 'css',
    title: 'CSS Syntax and Selectors',
    pages: 'pp. 54–57',
    summary: 'Target HTML elements precisely using element, class, ID, universal, grouping, descendant, and combined selectors.',
    relatedDays: [6],
    blocks: [
      { type: 'p', text: 'To apply styles to HTML elements, you need to understand the **basic syntax of CSS** and how to **select elements** on the page.' },
      { type: 'h3', text: 'CSS Syntax' },
      { type: 'p', text: 'Every CSS rule consists of a **selector** and a **declaration block**.' },
      {
        type: 'code',
        language: 'css',
        source: `selector {
  property: value;
}`,
      },
      {
        type: 'code',
        language: 'css',
        source: `h1 {
  color: navy;
  font-size: 32px;
}`,
      },
      {
        type: 'list',
        items: [
          '`h1` is the **selector**',
          '`color` and `font-size` are **properties**',
          '`navy` and `32px` are the **values**',
          'The curly braces `{}` contain the **declaration block**',
          'Each declaration ends with a semicolon `;`',
        ],
      },
      { type: 'h3', text: 'Types of Selectors' },
      { type: 'h4', text: '1. Element Selector' },
      { type: 'p', text: 'Selects all elements of a specific type.' },
      { type: 'code', language: 'css', source: `p {\n  color: gray;\n}`, explanation: 'This targets all `<p>` elements.' },
      { type: 'h4', text: '2. Class Selector' },
      { type: 'p', text: 'Selects elements with a specific class. Use a period `.` before the class name.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<p class="highlight">This is important.</p>` },
      { type: 'code', label: 'CSS', language: 'css', source: `.highlight {\n  background-color: yellow;\n}` },
      { type: 'h4', text: '3. ID Selector' },
      { type: 'p', text: 'Selects a single element with a unique ID. Use a hash `#` before the ID name.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<h1 id="main-heading">Welcome</h1>` },
      { type: 'code', label: 'CSS', language: 'css', source: `#main-heading {\n  font-family: Arial, sans-serif;\n}` },
      { type: 'h4', text: '4. Universal Selector' },
      { type: 'p', text: 'Applies styles to **all elements** on the page.' },
      { type: 'code', language: 'css', source: `* {\n  margin: 0;\n  padding: 0;\n}`, explanation: 'This is commonly used for resetting default styles.' },
      { type: 'h4', text: '5. Grouping Selectors' },
      { type: 'p', text: 'Apply the same styles to multiple selectors at once. This avoids repetition.' },
      { type: 'code', language: 'css', source: `h1, h2, h3 {\n  color: darkblue;\n}` },
      { type: 'h4', text: '6. Descendant Selector' },
      { type: 'p', text: 'Targets elements nested inside other elements.' },
      { type: 'code', label: 'HTML', language: 'html', source: `<div>\n  <p>This is a paragraph inside a div.</p>\n</div>` },
      { type: 'code', label: 'CSS', language: 'css', source: `div p {\n  font-style: italic;\n}`, explanation: 'Only `<p>` tags inside `<div>` will be affected.' },
      { type: 'h4', text: '7. Combining Class and Element Selectors' },
      { type: 'p', text: 'You can be more specific by combining them.' },
      { type: 'code', language: 'css', source: `p.note {\n  color: teal;\n}`, explanation: 'This targets only `<p>` elements with the class `note`.' },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'CSS selectors help you choose **which** HTML elements to style.',
          'Use `.` for classes, `#` for IDs, and tag names for element selectors.',
          'Combine and group selectors for powerful control.',
        ],
      },
    ],
    sandbox: {
      title: 'Test All 7 CSS Selectors',
      description: 'Edit the selectors in style.css and watch which HTML elements change!',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1 id="main-heading">Welcome</h1>
<h2>Subheading</h2>
<p>Plain paragraph outside div.</p>
<p class="highlight">This is important.</p>
<p class="note">Only p.note turns teal.</p>
<div>
  <p>This is a paragraph inside a div (italic!).</p>
</div>
<span class="note">I am a span.note (not teal!).</span>`,
      css: `h1, h2, h3 {
  color: darkblue;
}
#main-heading {
  font-family: Arial, sans-serif;
}
p {
  color: gray;
}
.highlight {
  background-color: yellow;
  padding: 4px 8px;
}
div p {
  font-style: italic;
}
p.note {
  color: teal;
  font-weight: 600;
}`,
    },
  },
  {
    slug: 'colors-in-css',
    order: 21,
    part: 'css',
    title: 'Colors in CSS',
    pages: 'pp. 58–61',
    summary: 'Define colors with named keywords, HEX, shorthand HEX, RGB, RGBA, HSL, HSLA, transparent, and currentColor.',
    relatedDays: [6, 7],
    blocks: [
      { type: 'p', text: 'Colors play a major role in the visual appearance of a website. In CSS, you can apply colors to text, backgrounds, borders, and other elements using different formats.' },
      { type: 'h3', text: 'Ways to Define Colors' },
      { type: 'h4', text: '1. Named Colors' },
      { type: 'p', text: 'CSS has a set of predefined color names like `red`, `blue`, `green`, `black`, etc.' },
      { type: 'code', language: 'css', source: `h1 {\n  color: red;\n}` },
      { type: 'h4', text: '2. HEX Codes' },
      { type: 'p', text: 'A hexadecimal value represents a color using a six-digit code.' },
      { type: 'code', language: 'css', source: `body {\n  background-color: #f0f0f0;\n}` },
      { type: 'list', items: ['`#000000` → black', '`#ffffff` → white', '`#ff0000` → red'] },
      { type: 'p', text: 'You can also use shorthand if all pairs are the same:' },
      { type: 'code', language: 'css', source: `#fff /* same as #ffffff */` },
      { type: 'h4', text: '3. RGB (Red, Green, Blue)' },
      { type: 'code', language: 'css', source: `p {\n  color: rgb(255, 0, 0);\n}` },
      { type: 'list', items: ['Values range from `0` to `255`', '`rgb(0, 0, 0)` → black', '`rgb(255, 255, 255)` → white'] },
      { type: 'h4', text: '4. RGBA (RGB + Alpha)' },
      { type: 'p', text: 'Adds **opacity** to RGB using the alpha channel (0 = fully transparent, 1 = fully opaque).' },
      { type: 'code', language: 'css', source: `div {\n  background-color: rgba(0, 0, 0, 0.5);\n}`, explanation: 'This creates a semi-transparent black background.' },
      { type: 'h4', text: '5. HSL (Hue, Saturation, Lightness)' },
      {
        type: 'list',
        items: [
          '**Hue** (color angle on the color wheel)',
          '**Saturation** (intensity of the color)',
          '**Lightness** (brightness)',
        ],
      },
      { type: 'code', language: 'css', source: `h2 {\n  color: hsl(240, 100%, 50%);\n}` },
      { type: 'h4', text: '6. HSLA (HSL + Alpha)' },
      { type: 'p', text: 'Same as HSL, but with transparency.' },
      { type: 'code', language: 'css', source: `section {\n  background-color: hsla(120, 60%, 70%, 0.3);\n}` },
      { type: 'h3', text: 'Applying Colors in CSS' },
      {
        type: 'code',
        language: 'css',
        source: `h1 {
  color: navy;                 /* Text color */
  background-color: #e0e0e0;   /* Background color */
  border: 2px solid #333;      /* Border color */
}`,
      },
      { type: 'h3', text: 'Transparent and CurrentColor' },
      {
        type: 'list',
        items: [
          '`transparent` → Makes an element’s color fully transparent.',
          '`currentColor` → Inherits the current value of the `color` property.',
        ],
      },
      {
        type: 'code',
        language: 'css',
        source: `button {
  color: blue;
  border: 2px solid currentColor;
}`,
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use color to enhance readability, structure, and aesthetics.',
          'Choose the format (HEX, RGB, HSL) that suits your workflow.',
          'Learn to use `rgba` or `hsla` for transparency effects.',
        ],
      },
    ],
    sandbox: {
      title: 'Compare All CSS Color Formats',
      description: 'Tweak the HEX, RGB, RGBA, HSL, HSLA, and currentColor values to see them update live.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1 class="banner">Named, HEX &amp; Border</h1>
<div class="swatch named">Named: red</div>
<div class="swatch hex">HEX: #f0f0f0</div>
<div class="swatch rgb">RGB: rgb(255, 0, 0)</div>
<div class="swatch rgba">RGBA: rgba(0, 0, 0, 0.5)</div>
<div class="swatch hsl">HSL: hsl(240, 100%, 50%)</div>
<div class="swatch hsla">HSLA: hsla(120, 60%, 70%, 0.3)</div>
<button>Border uses currentColor</button>`,
      css: `.banner { color: navy; background: #e0e0e0; border: 2px solid #333; padding: 8px 12px; }
.swatch { padding: 8px 12px; margin: 6px 0; border-radius: 6px; font-weight: 600; }
.named { color: red; background: #fff5f5; }
.hex { background-color: #f0f0f0; color: #000000; }
.rgb { color: rgb(255, 0, 0); border: 1px solid #ddd; }
.rgba { background-color: rgba(0, 0, 0, 0.5); color: #fff; }
.hsl { color: hsl(240, 100%, 50%); background: #f4f6ff; }
.hsla { background-color: hsla(120, 60%, 70%, 0.3); }
button { color: blue; border: 2px solid currentColor; background: transparent; padding: 8px 14px; border-radius: 6px; margin-top: 8px; }`,
    },
  },
  {
    slug: 'css-box-model',
    order: 22,
    part: 'css',
    title: 'The CSS Box Model',
    pages: 'pp. 62–65',
    summary: 'Master content, padding, border, and margin — and avoid layout bugs with box-sizing: border-box.',
    relatedDays: [7],
    blocks: [
      { type: 'p', text: 'Every HTML element on a page is a **rectangular box** in the browser, and the **Box Model** defines how that box behaves. It’s the foundation of spacing, layout, and sizing in CSS.' },
      { type: 'h3', text: 'What is the Box Model?' },
      { type: 'p', text: 'The box model consists of **four layers**, from innermost to outermost:' },
      { type: 'diagram', id: 'box-model', caption: 'Visual representation of the four CSS Box Model layers (p. 62).' },
      { type: 'h3', text: 'The Four Parts' },
      { type: 'h4', text: '1. Content' },
      { type: 'p', text: 'The actual text, image, or element inside the box.' },
      { type: 'code', language: 'css', source: `width: 200px;\nheight: 100px;` },
      { type: 'h4', text: '2. Padding' },
      { type: 'p', text: 'Space **inside** the box, between content and border. It pushes the content **inward**, increasing the total box size.' },
      { type: 'code', language: 'css', source: `padding: 20px;` },
      { type: 'h4', text: '3. Border' },
      { type: 'p', text: 'The border around the padding and content. You can control its width, style, and color.' },
      { type: 'code', language: 'css', source: `border: 2px solid black;` },
      { type: 'h4', text: '4. Margin' },
      { type: 'p', text: 'Space **outside** the border. Used to create distance between elements. Margins do not have a background color and are completely transparent.' },
      { type: 'code', language: 'css', source: `margin: 30px;` },
      { type: 'h3', text: 'Example' },
      {
        type: 'code',
        language: 'css',
        source: `.box {
  width: 300px;
  height: 150px;
  padding: 20px;
  border: 5px solid gray;
  margin: 40px;
}`,
        explanation: 'The actual space occupied: Width = `300 + 2×20 (padding) + 2×5 (border) = 350px`. Height = `150 + 2×20 + 2×5 = 200px`. Margin sits outside.',
      },
      { type: 'h3', text: 'Box Sizing: `content-box` vs `border-box`' },
      { type: 'p', text: 'By default, CSS uses `content-box`, where `width` and `height` apply **only to the content**, not padding or border. To include padding and border inside the specified dimensions, use:' },
      {
        type: 'code',
        language: 'css',
        source: `* {
  box-sizing: border-box;
}`,
      },
      { type: 'p', text: 'With `border-box`, the total width stays fixed, and padding/border are adjusted **inside** the box.' },
      { type: 'h3', text: 'Visual Example' },
      {
        type: 'code',
        language: 'css',
        source: `.card {
  width: 400px;
  padding: 20px;
  border: 10px solid black;
  box-sizing: border-box;
}`,
        explanation: 'In this case, the **total width remains 400px**, including padding and border.',
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'The box model controls **how elements take up space**.',
          'Understand how content, padding, border, and margin interact.',
          'Use `box-sizing: border-box` to make layout calculations easier.',
        ],
      },
    ],
    sandbox: {
      title: 'Compare content-box vs border-box',
      description: 'Both boxes have width: 260px, padding: 20px, and border: 8px. See how border-box keeps total width exact!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="content-box">content-box (actual width: 316px)</div>
<div class="border-box">border-box (actual width: 260px)</div>`,
      css: `div {
  width: 260px;
  padding: 20px;
  border: 8px solid #333;
  margin: 14px 0;
  font-weight: 600;
}
.content-box {
  box-sizing: content-box;
  background: #fff0f1;
}
.border-box {
  box-sizing: border-box;
  background: #e2f7ed;
}`,
    },
  },
  {
    slug: 'units-in-css',
    order: 23,
    part: 'css',
    title: 'Units in CSS',
    pages: 'pp. 66–69',
    summary: 'Choose wisely between absolute units (px, pt, cm, mm, in) and responsive relative units (%, em, rem, vw, vh, vmin, vmax) plus calc().',
    relatedDays: [7, 10],
    blocks: [
      { type: 'p', text: 'CSS units define the size, spacing, and positioning of elements on a web page. Understanding units is essential for building layouts that are consistent, responsive, and easy to manage.' },
      { type: 'h3', text: 'Two Categories of Units' },
      { type: 'h4', text: '1. Absolute Units' },
      { type: 'p', text: 'These do **not** change based on screen size or parent element. Use them for fixed-size elements (use cautiously in responsive designs).' },
      {
        type: 'table',
        columns: ['Unit', 'Description'],
        rows: [
          ['`px`', 'Pixels (most common absolute unit)'],
          ['`pt`', 'Points (1/72 of an inch)'],
          ['`cm`', 'Centimeters'],
          ['`mm`', 'Millimeters'],
          ['`in`', 'Inches'],
        ],
      },
      { type: 'code', language: 'css', source: `h1 {\n  font-size: 24px;\n}` },
      { type: 'h4', text: '2. Relative Units' },
      { type: 'p', text: 'These are **responsive** and scale based on parent elements, root font size, or viewport size.' },
      {
        type: 'table',
        columns: ['Unit', 'Description'],
        rows: [
          ['`%`', 'Relative to parent element'],
          ['`em`', 'Relative to parent’s font size'],
          ['`rem`', 'Relative to root font size (usually `<html>`)'],
          ['`vw`', '1% of viewport width'],
          ['`vh`', '1% of viewport height'],
          ['`vmin`', '1% of smaller viewport dimension'],
          ['`vmax`', '1% of larger viewport dimension'],
        ],
      },
      { type: 'h3', text: 'Commonly Used Units' },
      { type: 'h4', text: '`px` (Pixels)' },
      { type: 'code', language: 'css', source: `p {\n  margin: 10px;\n}`, explanation: 'Fixed spacing that does not scale with screen size.' },
      { type: 'h4', text: '`%` (Percentage)' },
      { type: 'code', language: 'css', source: `div {\n  width: 80%;\n}`, explanation: 'Useful for making widths or heights relative to parent elements.' },
      { type: 'h4', text: '`em` vs `rem`' },
      { type: 'code', label: 'em (relative to parent)', language: 'css', source: `div {\n  font-size: 2em; /* 2 times the parent's font size */\n}` },
      { type: 'code', label: 'rem (relative to root)', language: 'css', source: `html {\n  font-size: 16px;\n}\n\nh1 {\n  font-size: 2rem; /* 32px */\n}` },
      { type: 'p', text: 'Use `rem` for consistency in modern responsive design.' },
      { type: 'h4', text: '`vw` and `vh`' },
      { type: 'code', language: 'css', source: `.container {\n  width: 100vw;  /* Full width of the viewport */\n  height: 100vh; /* Full height of the viewport */\n}`, explanation: 'These units are powerful for creating fullscreen layouts.' },
      { type: 'h3', text: '`calc()` Function' },
      { type: 'p', text: 'Combine different units using `calc()`:' },
      { type: 'code', language: 'css', source: `section {\n  width: calc(100% - 200px);\n}` },
      { type: 'h3', text: 'Best Practices' },
      {
        type: 'list',
        items: [
          'Use `rem` for typography for consistency and scalability.',
          'Use `%`, `vw`, `vh` for responsive layouts.',
          'Avoid overusing `px` in responsive designs.',
        ],
      },
      { type: 'h3', text: 'Summary' },
      { type: 'p', text: 'CSS units help control the size and spacing of elements. Choosing the right unit is key to making layouts flexible, scalable, and consistent across devices.' },
    ],
    sandbox: {
      title: 'Compare px, %, em, rem & calc()',
      description: 'Change html font-size from 16px to 20px and watch the rem heading scale cleanly!',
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
.parent { font-size: 20px; background: #f3f5f8; padding: 8px; }
.em-text { font-size: 1.5em; margin: 4px 0 0; color: #235beb; }
.pct-box { width: 80%; background: #eef4ff; padding: 8px; margin-top: 8px; }
.calc-box { width: calc(100% - 80px); background: #e2f7ed; padding: 8px; margin-top: 8px; }`,
    },
  },
  {
    slug: 'typography-in-css',
    order: 24,
    part: 'css',
    title: 'Typography in CSS',
    pages: 'pp. 70–74',
    summary: 'Control font-family stacks, font-size, weight, style, alignment, line-height, spacing, transform, decoration, and Google Fonts.',
    relatedDays: [7, 10],
    blocks: [
      { type: 'p', text: 'Typography is how text appears on a web page — its **font, size, spacing, alignment, weight**, and overall readability. Good typography improves user experience and design quality.' },
      { type: 'h3', text: 'Basic Text Properties' },
      { type: 'h4', text: '1. `font-family`' },
      { type: 'code', language: 'css', source: `body {\n  font-family: Arial, sans-serif;\n}` },
      {
        type: 'list',
        items: [
          'You can specify a list of fallback fonts.',
          'Always end with a **generic family** like `sans-serif`, `serif`, or `monospace`.',
        ],
      },
      {
        type: 'code',
        label: 'Common font stacks',
        language: 'css',
        source: `font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
font-family: Georgia, 'Times New Roman', serif;
font-family: 'Courier New', Courier, monospace;`,
      },
      { type: 'h4', text: '2. `font-size`' },
      { type: 'code', language: 'css', source: `h1 {\n  font-size: 36px;\n}\n\np {\n  font-size: 1.2rem;\n}`, explanation: 'You can use units like `px`, `em`, `rem`, `%`.' },
      { type: 'h4', text: '3. `font-weight`' },
      { type: 'code', language: 'css', source: `strong {\n  font-weight: bold;\n}`, explanation: 'Use keywords like `normal`, `bold`, or numeric values like `100`, `400`, `700`, `900`.' },
      { type: 'h4', text: '4. `font-style`' },
      { type: 'code', language: 'css', source: `em {\n  font-style: italic;\n}`, explanation: 'Sets text to normal, italic, or oblique.' },
      { type: 'h4', text: '5. `text-align`' },
      { type: 'code', language: 'css', source: `h2 {\n  text-align: center;\n}`, explanation: 'Values: `left`, `right`, `center`, `justify`.' },
      { type: 'h4', text: '6. `line-height`' },
      { type: 'code', language: 'css', source: `p {\n  line-height: 1.6;\n}`, explanation: 'This improves readability, especially for paragraphs.' },
      { type: 'h4', text: '7. `letter-spacing`' },
      { type: 'code', language: 'css', source: `h1 {\n  letter-spacing: 2px;\n}` },
      { type: 'h4', text: '8. `word-spacing`' },
      { type: 'code', language: 'css', source: `p {\n  word-spacing: 5px;\n}` },
      { type: 'h4', text: '9. `text-transform`' },
      {
        type: 'code',
        language: 'css',
        source: `.upper { text-transform: uppercase; }
.lower { text-transform: lowercase; }
.capitalize { text-transform: capitalize; }`,
      },
      { type: 'h4', text: '10. `text-decoration`' },
      { type: 'code', language: 'css', source: `a {\n  text-decoration: none;\n}` },
      { type: 'h3', text: 'Using Google Fonts' },
      { type: 'p', text: 'To use custom fonts, you can load them from Google Fonts.' },
      {
        type: 'code',
        label: 'HTML',
        language: 'html',
        source: `<link href="https://fonts.googleapis.com/css2?family=Roboto&display=swap" rel="stylesheet">`,
      },
      { type: 'code', label: 'CSS', language: 'css', source: `body {\n  font-family: 'Roboto', sans-serif;\n}` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use `rem` for font sizing to keep things scalable.',
          'Set appropriate `line-height` and `font-family` for comfortable reading.',
          'Align and style text to match your design’s personality.',
        ],
      },
    ],
    sandbox: {
      title: 'CSS Typography Playground',
      description: 'Experiment with font-family stacks, letter-spacing, line-height, and text-transform.',
      mode: 'web',
      defaultTab: 'css',
      html: `<h1>Typography Showcase</h1>
<h2>Centered Subheading</h2>
<p class="lead">Readable paragraphs use comfortable line-height (1.6) and scalable rem font sizes.</p>
<p class="upper">uppercase text transform</p>
<p class="lower">LOWERCASE TEXT TRANSFORM</p>
<p class="capitalize">capitalize every word</p>
<a href="#">Link with no underline</a>`,
      css: `body { font-family: Georgia, 'Times New Roman', serif; }
h1 { font-size: 2rem; letter-spacing: 2px; font-weight: 700; }
h2 { text-align: center; color: #235beb; }
.lead { font-size: 1.1rem; line-height: 1.6; }
.upper { text-transform: uppercase; font-family: Arial, sans-serif; }
.lower { text-transform: lowercase; }
.capitalize { text-transform: capitalize; word-spacing: 4px; }
a { text-decoration: none; color: #04754c; font-weight: 600; }`,
    },
  },
  {
    slug: 'backgrounds-and-borders-in-css',
    order: 25,
    part: 'css',
    title: 'Backgrounds and Borders in CSS',
    pages: 'pp. 75–79',
    summary: 'Style surfaces with background colors, images, repeat/size/position/attachment, shorthand, borders, individual sides, and border-radius.',
    relatedDays: [7],
    blocks: [
      { type: 'p', text: 'CSS allows you to customize how elements **look and feel** by adding backgrounds and borders. You can apply colors, images, gradients, and control borders precisely around elements.' },
      { type: 'h3', text: 'Background Properties' },
      { type: 'h4', text: '1. `background-color`' },
      { type: 'code', language: 'css', source: `div {\n  background-color: lightblue;\n}` },
      { type: 'h4', text: '2. `background-image`' },
      { type: 'code', language: 'css', source: `body {\n  background-image: url('background.jpg');\n}`, explanation: 'You can use local images or remote URLs.' },
      { type: 'h4', text: '3. `background-repeat`' },
      {
        type: 'code',
        language: 'css',
        source: `background-repeat: repeat;    /* Default */
background-repeat: no-repeat;
background-repeat: repeat-x;  /* Only horizontally */
background-repeat: repeat-y;  /* Only vertically */`,
      },
      { type: 'h4', text: '4. `background-size`' },
      {
        type: 'code',
        language: 'css',
        source: `background-size: cover;       /* Fill container and crop */
background-size: contain;     /* Fit image without cropping */
background-size: 100px 200px; /* Custom dimensions */`,
      },
      { type: 'h4', text: '5. `background-position`' },
      {
        type: 'code',
        language: 'css',
        source: `background-position: center;
background-position: top right;
background-position: 50% 50%;`,
      },
      { type: 'h4', text: '6. `background-attachment`' },
      {
        type: 'code',
        language: 'css',
        source: `background-attachment: scroll; /* Default */
background-attachment: fixed;  /* Stays in place during scroll */`,
      },
      { type: 'h4', text: '7. Shorthand Property: `background`' },
      {
        type: 'code',
        language: 'css',
        source: `div {
  background: url('bg.jpg') no-repeat center center / cover;
}`,
      },
      { type: 'h3', text: 'Border Properties' },
      { type: 'h4', text: '1. `border-width`' },
      { type: 'code', language: 'css', source: `div {\n  border-width: 3px;\n}` },
      { type: 'h4', text: '2. `border-style`' },
      {
        type: 'code',
        language: 'css',
        source: `border-style: solid;  /* Common */
border-style: dashed;
border-style: dotted;
border-style: double;
border-style: none;`,
      },
      { type: 'h4', text: '3. `border-color`' },
      { type: 'code', language: 'css', source: `border-color: darkgray;` },
      { type: 'h4', text: '4. Shorthand: `border`' },
      { type: 'code', language: 'css', source: `div {\n  border: 2px solid #333;\n}` },
      { type: 'h4', text: '5. Individual Sides' },
      {
        type: 'code',
        language: 'css',
        source: `border-top: 1px solid black;
border-right: 2px dashed red;
border-bottom: none;
border-left: 3px dotted green;`,
      },
      { type: 'h4', text: '6. `border-radius`' },
      { type: 'code', language: 'css', source: `button {\n  border-radius: 10px;\n}` },
      { type: 'p', text: 'You can also use percentages to make circular shapes:' },
      { type: 'code', language: 'css', source: `img {\n  border-radius: 50%; /* Perfect circle for square images */\n}` },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          'Use background properties to add color, images, and gradients.',
          'Borders help separate and define content.',
          'Use `border-radius` to soften corners and create modern designs.',
        ],
      },
    ],
    sandbox: {
      title: 'Backgrounds, Borders & Circles',
      description: 'Try changing border-style, border-radius, or the gradient background.',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="hero-card">Gradient background + rounded corners</div>
<div class="sides">Different border on each side</div>
<div class="circle">50%</div>
<button class="pill">Rounded Button</button>`,
      css: `.hero-card {
  background: linear-gradient(135deg, #eef4ff, #dce7ff);
  border: 2px solid #235beb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;
  font-weight: 600;
}
.sides {
  border-top: 2px solid black;
  border-right: 3px dashed red;
  border-bottom: none;
  border-left: 4px dotted green;
  padding: 10px;
  margin-bottom: 12px;
}
.circle {
  width: 64px; height: 64px;
  border-radius: 50%;
  background: lightblue;
  display: grid; place-items: center;
  font-weight: 700;
  margin-bottom: 12px;
}
.pill {
  padding: 8px 18px;
  border: 2px solid #333;
  border-radius: 10px;
  background: #fff;
}`,
    },
  },
  {
    slug: 'margin-and-padding-in-css',
    order: 26,
    part: 'css',
    title: 'Margin and Padding in CSS',
    pages: 'pp. 80–83',
    summary: 'Master inner padding vs outer margin, 1/2/4-value shorthands, horizontal centering with margin: 0 auto, and margin collapse.',
    relatedDays: [7],
    blocks: [
      { type: 'p', text: '**Margin** and **Padding** are two of the most commonly used properties in CSS to control **spacing** around elements. They are part of the CSS Box Model and play a crucial role in layout and visual structure.' },
      { type: 'h3', text: 'Padding vs Margin' },
      {
        type: 'table',
        columns: ['Property', 'Affects', 'Where the space appears'],
        rows: [
          ['`padding`', 'Inside the element', 'Between the content and the border'],
          ['`margin`', 'Outside the element', 'Between the element and others'],
        ],
      },
      { type: 'h3', text: 'Padding' },
      { type: 'p', text: 'Apply space inside the border, around the content.' },
      { type: 'code', language: 'css', source: `.box {\n  padding: 20px;\n}`, explanation: 'This adds 20px space inside all four sides of the `.box`.' },
      { type: 'h4', text: 'Individual sides' },
      {
        type: 'code',
        language: 'css',
        source: `padding-top: 10px;
padding-right: 15px;
padding-bottom: 10px;
padding-left: 15px;`,
      },
      { type: 'h4', text: 'Shorthand' },
      {
        type: 'code',
        language: 'css',
        source: `padding: 10px 15px 10px 15px; /* top right bottom left */
padding: 10px 15px;           /* top-bottom | right-left */
padding: 10px;                /* all sides */`,
      },
      { type: 'h3', text: 'Margin' },
      { type: 'p', text: 'Adds space outside the border of an element.' },
      { type: 'code', language: 'css', source: `.card {\n  margin: 30px;\n}`, explanation: 'This separates the `.card` from nearby elements.' },
      { type: 'h4', text: 'Individual sides' },
      {
        type: 'code',
        language: 'css',
        source: `margin-top: 20px;
margin-right: 0;
margin-bottom: 20px;
margin-left: auto;`,
      },
      { type: 'h4', text: 'Shorthand' },
      {
        type: 'code',
        language: 'css',
        source: `margin: 20px 40px 20px 40px; /* top right bottom left */
margin: 20px 40px;           /* top-bottom | right-left */
margin: 0 auto;              /* top-bottom: 0, left-right: auto (used for centering) */`,
      },
      { type: 'h3', text: 'Auto Margin (Horizontal Centering)' },
      {
        type: 'code',
        language: 'css',
        source: `.container {
  width: 500px;
  margin: 0 auto;
}`,
        explanation: 'This centers the container **horizontally** if a fixed width is set.',
      },
      { type: 'h3', text: 'Margin Collapse' },
      { type: 'p', text: 'When two vertical margins meet (e.g., `margin-bottom` of one element and `margin-top` of the next), the **larger one wins**, not their sum.' },
      {
        type: 'code',
        language: 'css',
        source: `h1 {
  margin-bottom: 30px;
}

p {
  margin-top: 20px;
}`,
        explanation: 'The space between them will be **30px**, not 50px.',
      },
      { type: 'h3', text: 'Summary' },
      {
        type: 'list',
        items: [
          '**Padding** pushes content **inward**.',
          '**Margin** pushes the element **outward**.',
          'Use shorthand to simplify your CSS.',
          'Be aware of **margin collapsing** in vertical spacing.',
        ],
      },
    ],
    sandbox: {
      title: 'Auto Centering & Margin Collapse Demo',
      description: 'Inspect the gap between <h1> and <p> — it is 30px (max of 30 and 20), not 50px!',
      mode: 'web',
      defaultTab: 'css',
      html: `<div class="container">
  <h1>Heading (margin-bottom: 30px)</h1>
  <p>Paragraph (margin-top: 20px) — gap above is 30px!</p>
</div>`,
      css: `.container {
  width: 85%;
  max-width: 420px;
  margin: 12px auto;
  padding: 16px;
  border: 2px solid #235beb;
  background: #eef4ff;
}
h1 {
  font-size: 18px;
  margin: 0 0 30px;
  background: #fff;
  padding: 10px;
}
p {
  margin: 20px 0 0;
  background: #e2f7ed;
  padding: 10px;
}`,
    },
  },
]

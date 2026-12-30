import type { HandbookChapter } from '../types'

export const htmlPart2: HandbookChapter[] = [
  {
    slug: 'html-forms-inputs-labels-buttons',
    order: 10,
    part: 'html',
    title: 'HTML Forms: Inputs, Labels, and Buttons',
    pages: 'pp. 25–27',
    summary:
      'Capture user input with <form>, single-line text, email, and password fields, accessible <label for> bindings, placeholder hints, and submit controls.',
    relatedDays: [4],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Wrap interactive controls inside a <form> element and understand how fields prepare data for submission.',
      'Pair every <input> with an accessible <label> using matching for and id attributes.',
      'Choose appropriate input types such as text, email, and password, plus helpful placeholder hints.',
      'Add a working submit control using <input type="submit"> or <button type="submit"> and include name attributes.',
    ],
    blocks: [
      { type: 'h3', text: 'Why Forms Matter' },
      {
        type: 'p',
        text: 'Whenever a website asks you to sign in, search, subscribe, or send a message, it relies on an HTML **`<form>`**. The `<form>` element acts as a container that groups interactive controls together so the browser can validate entries and bundle them up when the user submits.',
      },
      {
        type: 'code',
        label: 'form-skeleton.html',
        language: 'html',
        source: `<form action="/signup" method="post">
  <!-- Interactive inputs and buttons go inside here -->
</form>`,
        output: 'Renders an invisible container that groups form controls; adding fields inside makes it interactive.',
        explanation:
          'The `action` attribute names the endpoint that receives the data, and `method` chooses how it is sent (`get` appends data to the URL; `post` sends it in the request body). Omit them while prototyping and handle submission in JavaScript.',
        run: {
          mode: 'web',
          html: `<form class="demo-box">
  <p class="hint">Empty &lt;form&gt; container — add labels, inputs, and a submit button inside.</p>
</form>`,
          css: `.demo-box {
  border: 2px dashed #94a3b8;
  border-radius: 8px;
  padding: 16px;
  background: #f8fafc;
}
.hint {
  margin: 0;
  color: #475569;
  font-size: 14px;
}`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Single-Line Text Input & Labels' },
      {
        type: 'p',
        text: 'Use **`<input type="text">`** when you want one short line of text such as a name or username. Always pair it with a **`<label>`** whose `for` value matches the input’s `id` — clicking the label then focuses the field, and screen readers announce what the field is asking for.',
      },
      {
        type: 'code',
        label: 'text-input.html',
        language: 'html',
        source: `<form>
  <label for="full-name">Full name:</label>
  <input type="text" id="full-name" name="fullName">
</form>`,
        output: 'Displays a clickable "Full name:" label next to a single-line text box.',
        explanation:
          '`id="full-name"` connects the `<input>` to `for="full-name"` on the label. `name="fullName"` is the key sent alongside the typed value when the form submits — without `name`, browsers skip the field entirely.',
        run: {
          mode: 'web',
          html: `<form class="field-row">
  <label for="full-name">Full name:</label>
  <input type="text" id="full-name" name="fullName">
</form>`,
          css: `.field-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 280px;
}
label { font-weight: 600; font-size: 14px; color: #1e293b; }
input {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}
input:focus { outline: 2px solid #2563eb; border-color: #2563eb; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Masking Secrets with Password Fields' },
      {
        type: 'p',
        text: 'Set **`type="password"`** whenever a user types sensitive text. The browser replaces visible characters with dots or bullets on screen while still submitting the real typed value.',
      },
      {
        type: 'code',
        label: 'password-input.html',
        language: 'html',
        source: `<form>
  <label for="user-password">Password:</label>
  <input type="password" id="user-password" name="password">
</form>`,
        output: 'Displays a text field that masks every typed character as dots.',
        explanation:
          'Masking prevents shoulder-surfing in public spaces, though real security also requires sending forms over HTTPS — never rely on `type="password"` alone to encrypt data.',
        run: {
          mode: 'web',
          html: `<form class="field-row">
  <label for="user-password">Password:</label>
  <input type="password" id="user-password" name="password" placeholder="Type to see masking">
</form>`,
          css: `.field-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 280px;
}
label { font-weight: 600; font-size: 14px; color: #1e293b; }
input {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Submit Buttons' },
      {
        type: 'p',
        text: 'Give users a clear way to send the form with **`<input type="submit" value="...">`** (or **`<button type="submit">...</button>`**, which can also hold icons or styled spans). Pressing Enter inside a single-line input also triggers the submit control.',
      },
      {
        type: 'code',
        label: 'submit-button.html',
        language: 'html',
        source: `<form>
  <label for="topic">Topic:</label>
  <input type="text" id="topic" name="topic" value="HTML Forms">
  <input type="submit" value="Submit">
</form>`,
        output: 'Displays an input paired with a Submit button; clicking it triggers form submission (logged in Console).',
        explanation:
          'The `value` attribute on `<input type="submit">` controls the visible button text. Inside this sandbox, submitting logs the captured `FormData` object in the Console tab instead of reloading the page.',
        run: {
          mode: 'web',
          html: `<form class="inline-form">
  <label for="topic">Topic:</label>
  <input type="text" id="topic" name="topic" value="HTML Forms">
  <input type="submit" value="Submit" class="btn">
</form>`,
          css: `.inline-form { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
label { font-weight: 600; font-size: 14px; }
input[type="text"] {
  padding: 7px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
}
.btn {
  padding: 8px 14px;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}
.btn:hover { background: #1d4ed8; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Adding Helpful Hints with placeholder' },
      {
        type: 'p',
        text: 'The **`placeholder`** attribute displays faded example text inside an empty field and disappears as soon as the user starts typing. Treat placeholders as extra hints — never as replacements for real `<label>` elements.',
      },
      {
        type: 'code',
        label: 'placeholder.html',
        language: 'html',
        source: `<form>
  <label for="display-name">Display name:</label>
  <input type="text" id="display-name" name="displayName" placeholder="Enter your name">
</form>`,
        output: 'Shows "Enter your name" in muted gray inside the empty input until the user types.',
        explanation:
          'Because placeholder text vanishes when focused or filled, users lose context if you omit the `<label>`. Keeping both ensures clarity before, during, and after typing.',
        run: {
          mode: 'web',
          html: `<form class="field-row">
  <label for="display-name">Display name:</label>
  <input type="text" id="display-name" name="displayName" placeholder="Enter your name">
</form>`,
          css: `.field-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 280px;
}
label { font-weight: 600; font-size: 14px; }
input {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Quick Attribute Reference' },
      {
        type: 'table',
        columns: ['Attribute', 'Used On', 'Purpose'],
        rows: [
          ['`type`', '`<input>`, `<button>`', 'Sets control behavior (`text`, `email`, `password`, `submit`)'],
          ['`id` / `for`', '`<input>` & `<label>`', 'Links the visible label directly to its control for clicks and screen readers'],
          ['`name`', '`<input>`', 'Defines the key name included when the browser packages form data'],
          ['`placeholder`', '`<input>`, `<textarea>`', 'Shows a brief faded hint while the field is empty'],
          ['`value`', '`<input>`', 'Sets the button caption on submit inputs or an initial value in text fields'],
          ['`required`', '`<input>`', 'Blocks submission until the user provides a valid entry'],
        ],
      },
      { type: 'h3', text: 'Complete Sign-In Form Example' },
      {
        type: 'p',
        text: 'Putting everything together gives you a clean, accessible sign-in form with built-in email validation (`type="email"`).',
      },
      {
        type: 'code',
        label: 'login-form.html',
        language: 'html',
        source: `<form>
  <div class="field">
    <label for="login-email">Email</label>
    <input
      type="email"
      id="login-email"
      name="email"
      placeholder="you@example.com"
      required
    >
  </div>

  <div class="field">
    <label for="login-pass">Password</label>
    <input type="password" id="login-pass" name="password" required>
  </div>

  <input type="submit" value="Login">
</form>`,
        output: 'Renders a styled login card; submitting checks email format and logs the submitted fields to Console.',
        explanation:
          'Using `type="email"` triggers basic browser format validation and opens an email-friendly keyboard on phones. Grouping each label/input pair in a `<div>` keeps spacing clean via CSS rather than stacking `<br>` tags.',
        run: {
          mode: 'web',
          html: `<form class="card">
  <div class="field">
    <label for="login-email">Email</label>
    <input type="email" id="login-email" name="email" placeholder="you@example.com" required>
  </div>

  <div class="field">
    <label for="login-pass">Password</label>
    <input type="password" id="login-pass" name="password" required>
  </div>

  <input type="submit" value="Login" class="btn">
</form>`,
          css: `.card {
  max-width: 300px;
  padding: 18px;
  border: 1px solid #d6dbe3;
  border-radius: 10px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.field { display: flex; flex-direction: column; gap: 4px; }
label { font-size: 13px; font-weight: 600; color: #1e293b; }
input[type="email"], input[type="password"] {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}
.btn {
  padding: 9px 14px;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}
.btn:hover { background: #1d4ed8; }`,
          defaultTab: 'html',
        },
      },
      {
        type: 'tip',
        items: [
          'Always connect every field to a visible `<label>` — it improves usability for mouse users and accessibility for screen readers.',
          'Double-check that every data-bearing input has a clear `name` attribute before wiring it to JavaScript or a backend.',
          'Next, you will expand beyond text boxes to choices, dropdowns, and multiline comments.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<form>
  <input type="text" placeholder="Email">
  <input type="password" placeholder="Password">
  <input type="submit" value="Sign in">
</form>`,
        right: `<form>
  <label for="email">Email</label>
  <input type="email" id="email" name="email" placeholder="you@example.com">

  <label for="pw">Password</label>
  <input type="password" id="pw" name="password">

  <input type="submit" value="Sign in">
</form>`,
        why: 'Omitting `<label>` hurts accessibility and hides field names once typed, omitting `name` drops the fields from submitted form data, and `type="email"` adds free format checking.',
        language: 'html',
      },
      {
        wrong: `<label for="username">Username</label>
<input type="text" id="user_name" name="username">`,
        right: `<label for="username">Username</label>
<input type="text" id="username" name="username">`,
        why: 'The label’s `for` attribute must match the input’s `id` character-for-character; a mismatch silently breaks click-to-focus and screen-reader announcements.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Use the most specific input `type` available (`email`, `password`, `text`) so browsers assist with validation and mobile keyboards.',
      'Prefer CSS layout (`display: flex` with `gap`) over repeated `<br>` tags to space form controls cleanly.',
      'Keep `placeholder` text short and illustrative, never as the only caption for a field.',
      'Include `required` on mandatory fields for fast client-side feedback alongside server validation.',
    ],
    practice: [
      {
        title: 'Build a Newsletter Signup Form',
        prompt:
          'Create a `<form>` containing a labeled `First Name` text input, a labeled `Email` input with a realistic placeholder and `required`, and a submit button labeled "Subscribe". Ensure every field has a matching `for`/`id` and a `name`.',
        hint: 'Use `type="text"` for first name, `type="email"` for email, and `<input type="submit" value="Subscribe">`.',
        solution: `<form>
  <div>
    <label for="first-name">First Name</label>
    <input type="text" id="first-name" name="firstName" placeholder="Aarav">
  </div>

  <div>
    <label for="news-email">Email</label>
    <input type="email" id="news-email" name="email" placeholder="aarav@example.com" required>
  </div>

  <input type="submit" value="Subscribe">
</form>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Which attribute on <label> binds it to a specific <input> element?',
        options: ['name (matching input name)', 'for (matching input id)', 'id (matching input value)', 'type (matching input type)'],
        correct: 1,
        explanation: 'A `<label>` connects to its control when its `for` attribute exactly matches the target control’s `id`.',
      },
      {
        question: 'What happens if an <input> is missing the name attribute when a form submits?',
        options: [
          'The browser refuses to render the input.',
          'The input is automatically renamed to its placeholder text.',
          'Its value is omitted from the submitted form data.',
          'The password masking is turned off.',
        ],
        correct: 2,
        explanation: 'Browsers serialize form fields as `name=value` pairs; fields without a `name` attribute are ignored during submission.',
      },
    ],
    revisionNotes: [
      'Wrap all user-input controls inside `<form>` to group validation and submission.',
      'Always match `<label for="...">` with the input’s exact `id` for accessibility and click-to-focus.',
      'Add `name` to every field whose data should be included on submit; `placeholder` is only a temporary hint.',
      'Use `type="email"` for built-in email checking and `type="password"` to mask characters on screen.',
      'End forms with `<input type="submit" value="...">` or `<button type="submit">`.',
    ],
    sandbox: {
      title: 'Interactive Sign-In Form',
      description: 'Try submitting valid and invalid emails, then inspect the captured FormData object in the Console tab.',
      mode: 'web',
      html: `<form class="login-card">
  <h3>Sign In</h3>
  <div class="field">
    <label for="email">Email</label>
    <input type="email" id="email" name="email" placeholder="you@example.com" required>
  </div>

  <div class="field">
    <label for="pass">Password</label>
    <input type="password" id="pass" name="password" placeholder="••••••••" required>
  </div>

  <button type="submit" class="btn">Login</button>
</form>`,
      css: `.login-card {
  max-width: 300px;
  padding: 18px;
  border: 1px solid #d6dbe3;
  border-radius: 10px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.login-card h3 { margin: 0 0 2px; font-size: 18px; color: #0f172a; }
.field { display: flex; flex-direction: column; gap: 4px; }
label { font-size: 13px; font-weight: 600; color: #334155; }
input {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
}
.btn {
  padding: 9px 14px;
  border: none;
  border-radius: 6px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
}`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'form-elements-radio-checkbox-select-textarea',
    order: 11,
    part: 'html',
    title: 'Form Elements: Radio, Checkbox, Select, Textarea',
    pages: 'pp. 28–29',
    summary:
      'Collect single choices, multi-select preferences, compact dropdown selections, and multiline messages using radio buttons, checkboxes, <select>, and <textarea>.',
    relatedDays: [4],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Group mutually exclusive choices with radio buttons that share the same name attribute.',
      'Allow zero, one, or multiple selections using checkboxes with distinct ids and values.',
      'Build compact dropdown lists with <select> and <option> elements.',
      'Capture longer multiline text such as comments or feedback using <textarea>.',
    ],
    blocks: [
      { type: 'h3', text: 'Radio Buttons (Single Choice)' },
      {
        type: 'p',
        text: 'Choose **radio buttons** when the user must pick **exactly one** option from a short list. Putting the **same `name`** on every button in the group tells the browser to deselect the previous choice whenever a new one is clicked.',
      },
      {
        type: 'code',
        label: 'radio.html',
        language: 'html',
        source: `<form>
  <fieldset>
    <legend>Choose your gender:</legend>
    <input type="radio" id="female" name="gender" value="female">
    <label for="female">Female</label>

    <input type="radio" id="male" name="gender" value="male">
    <label for="male">Male</label>

    <input type="radio" id="other" name="gender" value="prefer-not-to-say">
    <label for="other">Prefer not to say</label>
  </fieldset>
  <button type="submit">Save</button>
</form>`,
        output: 'Shows three mutually exclusive radio options inside a bordered group; clicking Save logs the single selected gender value.',
        explanation:
          'Every radio shares `name="gender"`, so only one can be active at once. Each still needs a unique `id` (for its `<label>`) and a meaningful `value` (the string submitted when selected). `<fieldset>` and `<legend>` announce the question as a group to screen readers.',
        run: {
          mode: 'web',
          html: `<form class="demo-form">
  <fieldset>
    <legend>Choose your gender:</legend>
    <div class="option"><input type="radio" id="female" name="gender" value="female"> <label for="female">Female</label></div>
    <div class="option"><input type="radio" id="male" name="gender" value="male"> <label for="male">Male</label></div>
    <div class="option"><input type="radio" id="other" name="gender" value="prefer-not-to-say"> <label for="other">Prefer not to say</label></div>
  </fieldset>
  <button type="submit" class="btn">Save</button>
</form>`,
          css: `.demo-form { display: flex; flex-direction: column; gap: 10px; max-width: 260px; }
fieldset { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; }
legend { font-weight: 600; font-size: 14px; padding: 0 4px; }
.option { margin: 5px 0; display: flex; align-items: center; gap: 6px; font-size: 14px; }
.btn { align-self: flex-start; padding: 7px 14px; border: none; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Checkboxes (Multiple Selections)' },
      {
        type: 'p',
        text: 'Use **checkboxes** when users are allowed to pick **any number of options** — zero, one, or all of them. Each checkbox carries its own `value` so your form knows which items were ticked.',
      },
      {
        type: 'code',
        label: 'checkbox.html',
        language: 'html',
        source: `<form>
  <fieldset>
    <legend>Select your hobbies:</legend>
    <input type="checkbox" id="reading" name="hobby" value="reading">
    <label for="reading">Reading</label><br>

    <input type="checkbox" id="sports" name="hobby" value="sports">
    <label for="sports">Sports</label><br>

    <input type="checkbox" id="music" name="hobby" value="music">
    <label for="music">Music</label>
  </fieldset>
  <button type="submit">Save</button>
</form>`,
        output: 'Shows three independent checkboxes; submitting logs an array of every checked hobby in Console.',
        explanation:
          'Unlike radio buttons, sharing `name="hobby"` does not limit selection to one box — every checked box submits its `value` under that key. Add the boolean `checked` attribute to pre-select an option by default.',
        run: {
          mode: 'web',
          html: `<form class="demo-form">
  <fieldset>
    <legend>Select your hobbies:</legend>
    <div class="option"><input type="checkbox" id="reading" name="hobby" value="reading"> <label for="reading">Reading</label></div>
    <div class="option"><input type="checkbox" id="sports" name="hobby" value="sports"> <label for="sports">Sports</label></div>
    <div class="option"><input type="checkbox" id="music" name="hobby" value="music"> <label for="music">Music</label></div>
  </fieldset>
  <button type="submit" class="btn">Save</button>
</form>`,
          css: `.demo-form { display: flex; flex-direction: column; gap: 10px; max-width: 260px; }
fieldset { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; }
legend { font-weight: 600; font-size: 14px; padding: 0 4px; }
.option { margin: 5px 0; display: flex; align-items: center; gap: 6px; font-size: 14px; }
.btn { align-self: flex-start; padding: 7px 14px; border: none; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Dropdown Menus with <select>' },
      {
        type: 'p',
        text: 'When a single-choice list grows beyond a handful of items, a **`<select>`** dropdown keeps the layout compact. Each entry inside is an **`<option>`** tag with a machine-friendly `value` and human-readable label text.',
      },
      {
        type: 'code',
        label: 'select.html',
        language: 'html',
        source: `<form>
  <label for="city">Choose a city:</label>
  <select id="city" name="city">
    <option value="delhi">Delhi</option>
    <option value="mumbai">Mumbai</option>
    <option value="bengaluru">Bengaluru</option>
  </select>
  <button type="submit">Save</button>
</form>`,
        output: 'Renders a dropdown menu listing Delhi, Mumbai, and Bengaluru; Save logs the selected value.',
        explanation:
          'When submitted, the browser sends the chosen `<option>`’s `value` (for example, `city=bengaluru`). Add `selected` on one `<option>` to mark it as the default choice.',
        run: {
          mode: 'web',
          html: `<form class="row">
  <label for="city">Choose a city:</label>
  <select id="city" name="city">
    <option value="delhi">Delhi</option>
    <option value="mumbai">Mumbai</option>
    <option value="bengaluru">Bengaluru</option>
  </select>
  <button type="submit" class="btn">Save</button>
</form>`,
          css: `.row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
label { font-weight: 600; font-size: 14px; }
select {
  padding: 7px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-size: 14px;
  background: #fff;
}
.btn { padding: 7px 14px; border: none; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Multiline Input with <textarea>' },
      {
        type: 'p',
        text: 'Single-line `<input type="text">` fields cannot wrap lines. For messages, bios, or feedback, use **`<textarea>`**, sizing it initially with **`rows`** and **`cols`** (or CSS `width` and `min-height`).',
      },
      {
        type: 'code',
        label: 'textarea.html',
        language: 'html',
        source: `<form>
  <label for="message">Your message:</label><br>
  <textarea
    id="message"
    name="message"
    rows="4"
    cols="30"
    placeholder="Write your feedback here..."
  ></textarea>
</form>`,
        output: 'Displays a resizable multiline text box that starts 4 rows tall and 30 characters wide.',
        explanation:
          'Unlike `<input>`, `<textarea>` requires both an opening and a closing tag — any default text goes between them rather than in a `value` attribute.',
        run: {
          mode: 'web',
          html: `<form class="stack">
  <label for="message">Your message:</label>
  <textarea id="message" name="message" rows="4" cols="30" placeholder="Write your feedback here..."></textarea>
</form>`,
          css: `.stack { display: flex; flex-direction: column; gap: 6px; max-width: 340px; }
label { font-weight: 600; font-size: 14px; }
textarea {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  font-family: inherit;
  font-size: 14px;
  resize: vertical;
}`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Choosing the Right Control' },
      {
        type: 'table',
        columns: ['Control', 'Markup', 'Selection Mode', 'Best For'],
        rows: [
          ['Radio button', '`<input type="radio">`', 'Single choice (shared `name`)', '2–5 mutually exclusive options'],
          ['Checkbox', '`<input type="checkbox">`', 'Zero, one, or many', 'Opt-ins, filters, multi-select preferences'],
          ['Dropdown', '`<select>` + `<option>`', 'Single choice (compact)', 'Long lists like cities or countries'],
          ['Textarea', '`<textarea></textarea>`', 'Free-form multiline text', 'Comments, bios, support messages'],
        ],
      },
      {
        type: 'tip',
        items: [
          'Use radio buttons when only one short option can be active; switch to `<select>` once the list feels crowded.',
          'Use checkboxes whenever users can pick multiple items or toggle a single yes/no agreement.',
          'Remember that `<textarea>` is a paired tag — always close it with `</textarea>`.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<input type="radio" id="opt-a" name="choiceA" value="a">
<label for="opt-a">Option A</label>
<input type="radio" id="opt-b" name="choiceB" value="b">
<label for="opt-b">Option B</label>`,
        right: `<input type="radio" id="opt-a" name="choice" value="a">
<label for="opt-a">Option A</label>
<input type="radio" id="opt-b" name="choice" value="b">
<label for="opt-b">Option B</label>`,
        why: 'Giving each radio button a different `name` turns them into separate groups, letting users select both at once instead of enforcing a single choice.',
        language: 'html',
      },
      {
        wrong: `<textarea id="bio" name="bio" value="Hello world" />`,
        right: `<textarea id="bio" name="bio" rows="4" cols="30">Hello world</textarea>`,
        why: '`<textarea>` is not a void element and ignores the `value` attribute. Always include a closing `</textarea>` tag and place default text between the tags.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Wrap groups of radio buttons or checkboxes in `<fieldset>` with a descriptive `<legend>` for better screen-reader navigation.',
      'Always set explicit `value` attributes on radio buttons, checkboxes, and `<option>` tags so submitted data is predictable.',
      'Avoid accidental whitespace between `<textarea>` and `</textarea>` if you want a completely empty field with a visible placeholder.',
      'Use `checked` on a radio/checkbox or `selected` on an `<option>` only when a sensible default genuinely helps the user.',
    ],
    practice: [
      {
        title: 'Create a Workshop Feedback Form',
        prompt:
          'Build a `<form>` with: (1) a radio group asking for rating (`good`, `average`, `poor`), (2) checkboxes for topics enjoyed (`html`, `css`, `forms`), (3) a `<select>` dropdown for session format (`online`, `in-person`), (4) a `<textarea>` for extra comments, and a submit button.',
        hint: 'Give all three rating radios the same `name="rating"`, wrap each option group in `<fieldset>`, and close `</textarea>` properly.',
        solution: `<form>
  <fieldset>
    <legend>Overall rating:</legend>
    <input type="radio" id="r-good" name="rating" value="good">
    <label for="r-good">Good</label>
    <input type="radio" id="r-avg" name="rating" value="average">
    <label for="r-avg">Average</label>
    <input type="radio" id="r-poor" name="rating" value="poor">
    <label for="r-poor">Poor</label>
  </fieldset>

  <fieldset>
    <legend>Topics you enjoyed:</legend>
    <input type="checkbox" id="t-html" name="topics" value="html">
    <label for="t-html">HTML</label>
    <input type="checkbox" id="t-css" name="topics" value="css">
    <label for="t-css">CSS</label>
    <input type="checkbox" id="t-forms" name="topics" value="forms">
    <label for="t-forms">Forms</label>
  </fieldset>

  <p>
    <label for="format">Session format:</label>
    <select id="format" name="format">
      <option value="online">Online</option>
      <option value="in-person">In-Person</option>
    </select>
  </p>

  <p>
    <label for="comments">Comments:</label><br>
    <textarea id="comments" name="comments" rows="4" cols="32"></textarea>
  </p>

  <button type="submit">Send Feedback</button>
</form>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Why must radio buttons belonging to the same question share the exact same name attribute?',
        options: [
          'So CSS styles apply to them at the same time.',
          'So the browser enforces that only one button in the group can be selected at once.',
          'So the user can select multiple options together.',
          'So you do not need unique id attributes on each input.',
        ],
        correct: 1,
        explanation: 'A shared `name` links radio buttons into one mutually exclusive group; selecting a new one automatically clears the previous selection.',
      },
      {
        question: 'Where should initial default text be placed inside a <textarea> element?',
        options: [
          'Inside the value attribute.',
          'Inside the placeholder attribute.',
          'Between the opening <textarea> and closing </textarea> tags.',
          'Inside a nested <option> tag.',
        ],
        correct: 2,
        explanation: '`<textarea>` uses its text content between `<textarea>` and `</textarea>` for default text, unlike single-line `<input>` elements which use `value`.',
      },
    ],
    revisionNotes: [
      'Radio buttons (`type="radio"`) handle a single choice; all radios in one group share the same `name`.',
      'Checkboxes (`type="checkbox"`) allow zero, one, or multiple selections and submit each checked `value`.',
      'Use `<select>` with `<option value="...">` for compact single-choice dropdown lists.',
      'Use paired `<textarea rows="..." cols="..."></textarea>` tags for multiline free-form text.',
      'Wrap option groups in `<fieldset>` and `<legend>` so assistive tools announce the shared question.',
    ],
    sandbox: {
      title: 'All Form Controls Combined',
      description: 'Choose options, write a note, submit the form, and check the Console tab to inspect every serialized field.',
      mode: 'web',
      html: `<form class="profile-form">
  <fieldset>
    <legend>Choose your gender</legend>
    <label><input type="radio" name="gender" value="female"> Female</label>
    <label><input type="radio" name="gender" value="male"> Male</label>
    <label><input type="radio" name="gender" value="prefer-not-to-say"> Prefer not to say</label>
  </fieldset>

  <fieldset>
    <legend>Select your hobbies</legend>
    <label><input type="checkbox" name="hobby" value="reading"> Reading</label>
    <label><input type="checkbox" name="hobby" value="sports"> Sports</label>
    <label><input type="checkbox" name="hobby" value="music"> Music</label>
  </fieldset>

  <div class="field">
    <label for="city">Choose a city</label>
    <select id="city" name="city">
      <option value="delhi">Delhi</option>
      <option value="mumbai">Mumbai</option>
      <option value="bengaluru">Bengaluru</option>
    </select>
  </div>

  <div class="field">
    <label for="message">Your message</label>
    <textarea id="message" name="message" rows="3" placeholder="Say hello..."></textarea>
  </div>

  <button type="submit" class="btn">Send Form</button>
</form>`,
      css: `.profile-form { display: flex; flex-direction: column; gap: 12px; max-width: 340px; }
fieldset { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; display: flex; flex-direction: column; gap: 4px; }
legend { font-weight: 600; font-size: 13px; padding: 0 4px; }
.field { display: flex; flex-direction: column; gap: 4px; }
.field > label { font-weight: 600; font-size: 13px; }
select, textarea { padding: 7px 10px; border: 1px solid #cbd5e1; border-radius: 6px; font-family: inherit; }
.btn { padding: 9px 14px; border: none; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'html5-semantic-tags',
    order: 12,
    part: 'html',
    title: 'HTML5 Semantic Tags',
    pages: 'pp. 30–33',
    summary:
      'Contrast block and inline layout flow, then structure accessible, search-friendly pages with <header>, <nav>, <main>, <section>, <article>, <aside>, and <footer>.',
    relatedDays: [5],
    difficulty: 'Beginner',
    readMinutes: 8,
    objectives: [
      'Distinguish block elements from inline elements by line breaks, width behavior, and nesting rules.',
      'Explain why semantic tags improve accessibility, readability, and search-engine understanding compared to generic <div> tags.',
      'Map each core HTML5 landmark tag (<header>, <nav>, <main>, <section>, <article>, <aside>, <footer>) to its proper role.',
      'Assemble a clean, full-page semantic HTML5 layout.',
    ],
    blocks: [
      { type: 'h3', text: 'Block vs. Inline Elements' },
      {
        type: 'p',
        text: 'Before picking semantic tags, it helps to know how HTML places boxes in the default document flow. Every element behaves primarily as either a **block** element or an **inline** element.',
      },
      { type: 'h4', text: 'Block Elements' },
      {
        type: 'list',
        items: [
          'Always begin on a **new line**.',
          'Stretch to occupy the **full width** available in their parent container.',
          'Can wrap both other block elements and inline elements.',
          'Common examples: `<div>`, `<p>`, `<h1>`–`<h6>`, `<section>`, `<article>`, `<ul>`, `<ol>`, `<li>`.',
        ],
      },
      {
        type: 'code',
        label: 'block.html',
        language: 'html',
        source: `<div>
  <h2>Stacked Block Heading</h2>
  <p>Each block element starts on a new line and spans the full width.</p>
</div>`,
        output: 'Displays a heading stacked vertically above a paragraph inside a full-width shaded box.',
        explanation:
          'Even when text is short, block elements reserve the whole horizontal row, forcing the next element onto the line below.',
        run: {
          mode: 'web',
          html: `<div class="block-box">
  <h2>Stacked Block Heading</h2>
  <p>Each block element starts on a new line and spans the full width.</p>
</div>`,
          css: `.block-box { border: 2px solid #2563eb; border-radius: 8px; padding: 12px; background: #eef4ff; }
h2, p { background: #ffffff; border: 1px dashed #64748b; padding: 6px 8px; margin: 6px 0; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: 'Inline Elements' },
      {
        type: 'list',
        items: [
          'Flow **side by side** inside the current line without forcing a break.',
          'Take only as much **width as their content needs**.',
          'Ideal for emphasizing or linking short runs of text inside a block element.',
          'Common examples: `<span>`, `<a>`, `<strong>`, `<em>`, `<img>`, `<code>`.',
        ],
      },
      {
        type: 'code',
        label: 'inline.html',
        language: 'html',
        source: `<p>
  This sentence mixes a <strong>bold</strong> word, a <code>tag</code>, and
  <a href="#preview">an inline link</a> on one line.
</p>`,
        output: 'Renders the sentence continuously on one line with highlighted inline elements wrapping only their own text.',
        explanation:
          'The colored highlights in the preview prove that `<strong>`, `<code>`, and `<a>` hug only their own content width and never start a new line.',
        run: {
          mode: 'web',
          html: `<p>
  This sentence mixes a <strong>bold</strong> word, a <code>tag</code>, and
  <a href="#preview">an inline link</a> on one line.
</p>`,
          css: `strong, code, a { padding: 1px 4px; border-radius: 4px; }
strong { background: #fef3c7; }
code { background: #e2e8f0; font-family: monospace; }
a { background: #dbeafe; color: #1d4ed8; }`,
          defaultTab: 'html',
        },
      },
      {
        type: 'table',
        columns: ['Feature', 'Block Elements', 'Inline Elements'],
        rows: [
          ['Starts on a new line?', 'Yes', 'No'],
          ['Default width', 'Full available width', 'Content width only'],
          ['Typical nesting', 'Can contain block and inline elements', 'Only other inline elements'],
        ],
      },
      {
        type: 'note',
        label: 'HTML5 Exception',
        text: 'General inline elements like `<span>` and `<strong>` should only contain inline content. The `<a>` tag is a notable HTML5 exception: it is allowed to wrap block elements (for example, turning an entire card into a clickable link).',
      },
      { type: 'h3', text: 'What Are Semantic Tags?' },
      {
        type: 'p',
        text: '**Semantic tags** name the *role* of their content, not just its visual box. Compare `<div id="top">` with `<header>`: a generic `<div>` carries zero meaning, whereas `<header>` immediately tells developers, browsers, screen readers, and search crawlers that the block introduces a page or section.',
      },
      { type: 'h3', text: 'Core HTML5 Semantic Landmarks' },
      {
        type: 'table',
        columns: ['Tag', 'Purpose'],
        rows: [
          ['`<header>`', 'Introductory band for the whole page or an individual section/article'],
          ['`<nav>`', 'Primary or secondary groups of navigation links'],
          ['`<main>`', 'The unique, central content of the page (use one visible `<main>` per document)'],
          ['`<section>`', 'A thematic grouping of content, usually introduced by a heading'],
          ['`<article>`', 'Self-contained content that makes sense on its own (blog post, news item, card)'],
          ['`<aside>`', 'Supplementary content such as a sidebar, callout, or related links'],
          ['`<footer>`', 'Closing details like copyright, legal links, or contact info'],
        ],
      },
      { type: 'h3', text: 'Full Semantic Page Layout' },
      {
        type: 'code',
        label: 'semantic.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Semantic Page</title>
  </head>
  <body>
    <header>
      <h1>Tech Notes</h1>
    </header>

    <nav>
      <a href="#welcome">Home</a> |
      <a href="#post">Articles</a> |
      <a href="#contact">Contact</a>
    </nav>

    <main>
      <section id="welcome">
        <h2>Welcome</h2>
        <p>Explore practical guides to clean web markup.</p>
      </section>

      <article id="post">
        <h2>Why Semantics Matter</h2>
        <p>Clear landmarks let assistive tech jump directly to key areas.</p>
      </article>
    </main>

    <aside>
      <p>Related links and quick references live here.</p>
    </aside>

    <footer id="contact">
      <p>Copyright &copy; 2026 Tech Notes</p>
    </footer>
  </body>
</html>`,
        output: 'Renders a clearly structured page where each semantic region appears as a labeled visual band.',
        explanation:
          'Screen-reader users can jump straight to `<nav>`, `<main>`, or `<footer>` without tabbing through unrelated links. Visually, semantic tags are plain block elements until you style them with CSS.',
        run: {
          mode: 'web',
          html: `<header><h1>Tech Notes</h1></header>
<nav><a href="#welcome">Home</a> | <a href="#post">Articles</a> | <a href="#contact">Contact</a></nav>
<main>
  <section id="welcome"><h2>Welcome</h2><p>Explore practical guides to clean web markup.</p></section>
  <article id="post"><h2>Why Semantics Matter</h2><p>Clear landmarks let assistive tech jump directly to key areas.</p></article>
</main>
<aside><p>Related links and quick references live here.</p></aside>
<footer id="contact"><p>Copyright &copy; 2026 Tech Notes</p></footer>`,
          css: `header, nav, section, article, aside, footer {
  padding: 10px 12px;
  margin-bottom: 8px;
  border-radius: 6px;
  border: 1px solid #cbd5e1;
}
header { background: #eef4ff; }
nav { background: #f8fafc; font-size: 14px; }
main { padding: 4px 0; }
section, article { background: #ffffff; border-left: 4px solid #2563eb; }
aside { background: #f1f5f9; font-size: 14px; }
footer { background: #f8fafc; font-size: 13px; color: #475569; }
h1, h2, p { margin: 4px 0; }`,
          defaultTab: 'html',
        },
      },
      {
        type: 'tip',
        items: [
          'Semantic markup boosts both accessibility and search visibility without adding extra JavaScript.',
          'Reach for a meaningful landmark first, and save `<div>` and `<span>` strictly for styling or layout wrappers.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<div class="top"><h1>My Site</h1></div>
<div class="links"><a href="/">Home</a></div>
<div class="body"><p>Article text...</p></div>
<div class="bottom">© 2026</div>`,
        right: `<header><h1>My Site</h1></header>
<nav><a href="/">Home</a></nav>
<main><article><p>Article text...</p></article></main>
<footer><p>&copy; 2026</p></footer>`,
        why: 'Generic `<div>` wrappers look identical once styled, but hide the page’s structure from screen readers, browser reader modes, and search engines.',
        language: 'html',
      },
      {
        wrong: `<span>
  <h2>Card Title</h2>
  <p>Description inside a span.</p>
</span>`,
        right: `<article>
  <h2>Card Title</h2>
  <p>Description inside an article.</p>
</article>`,
        why: 'Placing block elements like `<h2>` and `<p>` inside an inline `<span>` creates invalid HTML nesting; use a block or semantic container such as `<article>` or `<section>`.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Include only one visible `<main>` landmark per document to mark the page’s primary content.',
      'Use `<article>` for self-contained items you could syndicate or share on their own, and `<section>` for themed groupings with a heading.',
      'Reserve `<aside>` for tangential info like sidebars, glossaries, or related links.',
      'Avoid wrapping entire pages in unnecessary `<div>` elements when `<header>`, `<main>`, and `<footer>` already give you styling hooks.',
    ],
    practice: [
      {
        title: 'Refactor Div Soup into Semantic HTML',
        prompt:
          'Rewrite a blog page made of `<div id="header">`, `<div id="menu">`, `<div id="content">`, `<div class="post">`, `<div id="sidebar">`, and `<div id="footer">` using proper HTML5 semantic landmarks.',
        hint: 'Map them one-to-one to `<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, and `<footer>`.',
        solution: `<header>
  <h1>Developer Journal</h1>
</header>
<nav>
  <a href="#posts">Posts</a>
  <a href="#about">About</a>
</nav>
<main id="posts">
  <article>
    <h2>Understanding HTML Landmarks</h2>
    <p>Semantic tags describe meaning rather than just visual layout.</p>
  </article>
</main>
<aside id="about">
  <p>Short notes written while learning web development.</p>
</aside>
<footer>
  <p>&copy; 2026 Developer Journal</p>
</footer>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Which statement accurately describes inline elements by default?',
        options: [
          'They always begin on a new line and fill 100% width.',
          'They stay on the same line and take only as much width as their content needs.',
          'They cannot sit inside a <p> tag.',
          'They are meant to replace <header> and <footer>.',
        ],
        correct: 1,
        explanation: 'Inline elements like `<span>`, `<a>`, and `<strong>` flow inside text lines and shrink-wrap their own content.',
      },
      {
        question: 'Which semantic tag best wraps a standalone blog post that still makes sense if shared outside the page?',
        options: ['<aside>', '<nav>', '<article>', '<span>'],
        correct: 2,
        explanation: '`<article>` represents self-contained, distributable content such as a blog post, forum entry, or news card.',
      },
    ],
    revisionNotes: [
      'Block elements start on a new line and stretch full width; inline elements flow horizontally and fit their content.',
      'Semantic tags describe content meaning, improving accessibility, SEO, and code readability.',
      'Core landmarks: `<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`.',
      'Use `<article>` for self-contained items and `<section>` for titled thematic groups.',
      'Prefer meaningful landmarks over `<div>` and `<span>` whenever a semantic element fits.',
    ],
    sandbox: {
      title: 'Semantic Page Layout Playground',
      description: 'Edit the semantic tags or CSS layout rules to see how landmarks organize a complete webpage.',
      mode: 'web',
      html: `<header><h1>My Website</h1></header>
<nav><a href="#welcome">Home</a> | <a href="#blog">Blog</a> | <a href="#info">About</a></nav>
<div class="layout">
  <main>
    <section id="welcome">
      <h2>Welcome</h2>
      <p>This is the introductory section inside <code>&lt;main&gt;</code>.</p>
    </section>
    <article id="blog">
      <h2>Blog Post</h2>
      <p>A self-contained post wrapped in <code>&lt;article&gt;</code>.</p>
    </article>
  </main>
  <aside id="info">
    <h3>Sidebar</h3>
    <p>Related links or quick tips live in <code>&lt;aside&gt;</code>.</p>
  </aside>
</div>
<footer><p>Copyright &copy; 2026</p></footer>`,
      css: `header, nav, section, article, aside, footer {
  padding: 10px 12px;
  border-radius: 6px;
  border: 1px solid #d6dbe3;
  margin-bottom: 8px;
}
header { background: #eef4ff; }
.layout { display: grid; grid-template-columns: 2fr 1fr; gap: 8px; }
aside { background: #f3f5f8; }
footer { font-size: 13px; color: #475569; text-align: center; }`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'html-entities-and-special-characters',
    order: 13,
    part: 'html',
    title: 'HTML Entities and Special Characters',
    pages: 'pp. 34–35',
    summary:
      'Escape reserved syntax characters like <, >, &, and quotes, insert currency and arrow symbols, and preserve extra spaces safely with HTML entities.',
    relatedDays: [2, 3],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Explain why characters such as <, >, and & must be escaped inside HTML text.',
      'Use named entities (&lt;, &amp;, &copy;, &rarr;) and numeric entities (&#8377;) accurately.',
      'Preserve intentional extra spacing or keep words together on one line with &nbsp;.',
    ],
    blocks: [
      { type: 'h3', text: 'What Are HTML Entities?' },
      {
        type: 'p',
        text: 'Certain characters — especially **`<`**, **`>`**, and **`&`** — have special syntactic roles in HTML. If you type `<p>5 < 10</p>` or want to display `<h1>` literally in a tutorial, the browser may try to parse it as a real tag instead of plain text. **HTML entities** solve this by representing characters safely: every entity starts with **`&`** and ends with **`;`**.',
      },
      { type: 'h3', text: 'Essential HTML Entities' },
      {
        type: 'table',
        columns: ['Character', 'Entity Code', 'Description'],
        rows: [
          ['`<`', '`&lt;`', 'Less than (opening angle bracket)'],
          ['`>`', '`&gt;`', 'Greater than (closing angle bracket)'],
          ['`&`', '`&amp;`', 'Ampersand'],
          ['`"`', '`&quot;`', 'Double quotation mark'],
          ["`'`", '`&apos;`', 'Single quotation mark (apostrophe)'],
          ['`©`', '`&copy;`', 'Copyright symbol'],
          ['`®`', '`&reg;`', 'Registered trademark symbol'],
          ['`₹`', '`&#8377;`', 'Indian Rupee currency sign (numeric entity)'],
          ['`→`', '`&rarr;`', 'Right arrow'],
          ['(space)', '`&nbsp;`', 'Non-breaking space'],
        ],
      },
      { type: 'h3', text: 'Displaying Reserved Characters & Symbols' },
      {
        type: 'code',
        label: 'entities.html',
        language: 'html',
        source: `<p>5 &lt; 10 and 10 &gt; 5</p>
<p>Use &amp; to begin an entity</p>
<p>Tag syntax: &lt;h1&gt;Hello&lt;/h1&gt;</p>
<p>Price: &#8377;499 &rarr; Includes updates &copy; 2026</p>`,
        output: '5 < 10 and 10 > 5\nUse & to begin an entity\nTag syntax: <h1>Hello</h1>\nPrice: ₹499 → Includes updates © 2026',
        explanation:
          'Notice how `&lt;h1&gt;` prints literal text instead of creating a heading. Named entities like `&copy;` are easy to remember, while numeric entities like `&#8377;` target exact Unicode code points.',
        run: {
          mode: 'web',
          html: `<div class="demo">
  <p>5 &lt; 10 and 10 &gt; 5</p>
  <p>Use &amp; to begin an entity</p>
  <p>Tag syntax: <code>&lt;h1&gt;Hello&lt;/h1&gt;</code></p>
  <p>Price: &#8377;499 &rarr; Includes updates &copy; 2026</p>
</div>`,
          css: `.demo p { margin: 6px 0; font-size: 15px; }
code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Preventing Collapsed Spaces with &nbsp;' },
      {
        type: 'p',
        text: 'By default, browsers collapse multiple regular spaces into a single space. The **non-breaking space (`&nbsp;`)** forces a space that neither collapses nor allows a line break between two words (handy for keeping `10 MB` or `₹ 499` glued together).',
      },
      {
        type: 'code',
        label: 'nbsp.html',
        language: 'html',
        source: `<p>Regular: Hello     World</p>
<p>With nbsp: Hello&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;World</p>`,
        output: 'Regular: Hello World\nWith nbsp: Hello     World',
        explanation:
          'The first line collapses five normal spaces down to one, while the second line keeps all five `&nbsp;` spaces intact.',
        run: {
          mode: 'web',
          html: `<p>Regular: Hello     World</p>
<p>With nbsp: Hello&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;World</p>`,
          css: `p { font-size: 16px; background: #f8fafc; padding: 8px 10px; border-radius: 6px; border: 1px solid #e2e8f0; }`,
          defaultTab: 'html',
        },
      },
      {
        type: 'tip',
        items: [
          'Always escape `<`, `>`, and `&` whenever showing code snippets or math comparisons as literal text.',
          'With `<meta charset="UTF-8">`, modern browsers also render direct Unicode symbols like `₹` or `©`, though entities guarantee clarity across tools and editors.',
          'Do not use chains of `&nbsp;` for page layout — use CSS `margin`, `padding`, or `gap` instead.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<p>To make a paragraph, use the <p> tag.</p>`,
        right: `<p>To make a paragraph, use the &lt;p&gt; tag.</p>`,
        why: 'An unescaped `<p>` inside text opens a brand-new paragraph element instead of printing the characters `<p>`.',
        language: 'html',
      },
      {
        wrong: `<p>Terms &amp Conditions</p>`,
        right: `<p>Terms &amp; Conditions</p>`,
        why: 'Every HTML entity must end with a semicolon (`;`). Missing it can cause inconsistent rendering across parsers.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Escape `<`, `>`, and `&` consistently inside prose, and escape `"` inside double-quoted attributes (`&quot;`).',
      'Wrap literal HTML examples in `<code>` alongside entities for clear visual readability.',
      'Use CSS spacing rather than repeating `&nbsp;` to push elements apart.',
    ],
    practice: [
      {
        title: 'Write a Pricing & Syntax Card',
        prompt:
          'Create two paragraphs: one showing the exact text `Tip: Wrap items in <li> tags & close them.`, and another showing `Starter Plan: ₹299 → © 2026 Studio®`.',
        hint: 'Replace `<` with `&lt;`, `>` with `&gt;`, `&` with `&amp;`, `₹` with `&#8377;`, `→` with `&rarr;`, `©` with `&copy;`, and `®` with `&reg;`.',
        solution: `<p>Tip: Wrap items in &lt;li&gt; tags &amp; close them.</p>
<p>Starter Plan: &#8377;299 &rarr; &copy; 2026 Studio&reg;</p>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'How do you display the literal text <strong> on a webpage instead of making text bold?',
        options: ['[strong]', '&lt;strong&gt;', '&amp;strong;', '&#strong;'],
        correct: 1,
        explanation: 'Replacing `<` with `&lt;` and `>` with `&gt;` tells the browser to print the brackets as plain characters.',
      },
      {
        question: 'Which entity prints the Indian Rupee sign (₹)?',
        options: ['&copy;', '&rarr;', '&#8377;', '&nbsp;'],
        correct: 2,
        explanation: '`&#8377;` is the decimal numeric HTML entity corresponding to the Unicode Indian Rupee sign (`U+20B9`).',
      },
    ],
    revisionNotes: [
      'HTML entities start with `&` and end with `;`.',
      'Escape reserved syntax characters using `&lt;`, `&gt;`, `&amp;`, `&quot;`, and `&apos;`.',
      'Common symbols include `&copy;` (©), `&reg;` (®), `&#8377;` (₹), and `&rarr;` (→).',
      'Use `&nbsp;` sparingly for non-collapsing spaces between words that must stay together.',
    ],
    sandbox: {
      title: 'Test HTML Entities Live',
      description: 'Experiment with displaying literal HTML tags, currency symbols, arrows, quotes, and non-breaking spaces.',
      mode: 'web',
      html: `<div class="card">
  <p>Comparison: 5 &lt; 10 &amp; 10 &gt; 5</p>
  <p>Literal tag: <code>&lt;a href=&quot;index.html&quot;&gt;Home&lt;/a&gt;</code></p>
  <p>Price: &#8377;499 &rarr; Limited&nbsp;Offer</p>
  <p>Hello&nbsp;&nbsp;&nbsp;World</p>
  <p>&copy; 2026 Techgrep&reg; &apos;Clean Markup&apos;</p>
</div>`,
      css: `.card { padding: 14px; border: 1px solid #d6dbe3; border-radius: 8px; background: #f8fafc; }
code { background: #e2e8f0; padding: 2px 5px; border-radius: 4px; }
p { margin: 6px 0; }`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'audio-and-video-embedding',
    order: 14,
    part: 'html',
    title: 'Audio and Video Embedding in HTML',
    pages: 'pp. 36–38',
    summary:
      'Embed sound and video natively with <audio> and <video>, expose playback controls, declare multiple <source> MIME types, and supply accessible fallback text.',
    relatedDays: [5],
    difficulty: 'Beginner',
    readMinutes: 6,
    objectives: [
      'Embed audio and video natively in HTML5 without third-party plugins.',
      'Expose user controls (play, pause, seek, volume) with the controls attribute and size videos cleanly.',
      'List multiple <source> elements with accurate MIME types for broader browser compatibility.',
      'Write clear fallback text for unsupported browsers and explain why local media assets are needed.',
    ],
    blocks: [
      { type: 'h3', text: 'Embedding Audio' },
      {
        type: 'p',
        text: 'HTML5 lets you drop sound straight onto a webpage with the **`<audio>`** tag. Add the **`controls`** boolean attribute so visitors get native play, pause, timeline, and volume buttons, and place a **`<source>`** element inside pointing to your file and its MIME type.',
      },
      {
        type: 'note',
        label: 'Local Media Assets',
        text: 'Real playback requires your own local `.mp3`, `.ogg`, `.wav`, `.mp4`, or `.webm` files placed next to your HTML (for example, `assets/audio.mp3`). The interactive previews below render real native `<audio>`/`<video>` controls with `preload="none"` so they stay crisp offline with no broken external links.',
      },
      {
        type: 'code',
        label: 'audio.html',
        language: 'html',
        source: `<audio controls>
  <source src="audio.mp3" type="audio/mpeg">
  Your browser does not support the audio element.
</audio>`,
        output: 'Renders the browser’s native audio player bar (play, timeline, volume). Shows fallback text only if <audio> is unsupported.',
        explanation:
          'Without `controls`, the audio player is invisible by default. The plain text after `<source>` acts as a safety message for legacy browsers that cannot play HTML5 audio.',
        run: {
          mode: 'web',
          html: `<div class="media-card">
  <span class="badge">AUDIO PREVIEW</span>
  <audio controls preload="none">
    <source src="audio.mp3" type="audio/mpeg">
    Your browser does not support the audio element.
  </audio>
  <p class="caption">Save a real <code>audio.mp3</code> next to this HTML file to enable playback.</p>
</div>`,
          css: `.media-card {
  max-width: 360px;
  padding: 14px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.badge { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; color: #2563eb; }
audio { width: 100%; }
.caption { margin: 0; font-size: 12px; color: #475569; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Common Audio Formats' },
      {
        type: 'table',
        columns: ['Format', 'MIME Type'],
        rows: [
          ['MP3', '`audio/mpeg`'],
          ['OGG', '`audio/ogg`'],
          ['WAV', '`audio/wav`'],
        ],
      },
      {
        type: 'p',
        text: 'You can stack multiple **`<source>`** elements inside one `<audio>` tag. The browser scans from top to bottom and plays the **first** format it supports.',
      },
      {
        type: 'code',
        label: 'multi-audio.html',
        language: 'html',
        source: `<audio controls>
  <source src="audio.mp3" type="audio/mpeg">
  <source src="audio.ogg" type="audio/ogg">
  Your browser does not support the audio element.
</audio>`,
        output: 'Renders the native audio bar; browsers try audio.mp3 first and fall back to audio.ogg if needed.',
        explanation:
          'Declaring the exact `type` attribute lets the browser skip unsupported formats instantly without downloading them first.',
        run: {
          mode: 'web',
          html: `<div class="media-card">
  <span class="badge">MULTI-SOURCE AUDIO</span>
  <audio controls preload="none">
    <source src="audio.mp3" type="audio/mpeg">
    <source src="audio.ogg" type="audio/ogg">
    Your browser does not support the audio element.
  </audio>
  <p class="caption">Fallback order: 1) <code>audio.mp3</code> (<code>audio/mpeg</code>) &rarr; 2) <code>audio.ogg</code> (<code>audio/ogg</code>).</p>
</div>`,
          css: `.media-card {
  max-width: 360px;
  padding: 14px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.badge { font-size: 11px; font-weight: 700; letter-spacing: 0.05em; color: #2563eb; }
audio { width: 100%; }
.caption { margin: 0; font-size: 12px; color: #475569; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Embedding Video' },
      {
        type: 'p',
        text: 'The **`<video>`** element works almost identically to `<audio>`, adding **`width`** and **`height`** (to reserve layout space and prevent jumping while loading) plus an optional **`poster`** thumbnail image.',
      },
      {
        type: 'code',
        label: 'video.html',
        language: 'html',
        source: `<video width="320" height="180" controls>
  <source src="video.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>`,
        output: 'Renders a 320×180 video frame with native playback controls.',
        explanation:
          'Always specify `width` and `height` so the page does not shift layout once the video metadata arrives. In the live preview below, an inline SVG `poster` displays a crisp offline frame.',
        run: {
          mode: 'web',
          html: `<div class="media-card">
  <video
    width="320"
    height="180"
    controls
    preload="none"
    poster="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%230f172a'/%3E%3Ccircle cx='160' cy='82' r='26' fill='%232563eb'/%3E%3Cpolygon points='153,70 153,94 174,82' fill='%23ffffff'/%3E%3Ctext x='160' y='136' font-family='sans-serif' font-size='12' fill='%23cbd5e1' text-anchor='middle'%3ELocal file placeholder: video.mp4%3C/text%3E%3C/svg%3E"
  >
    <source src="video.mp4" type="video/mp4">
    Your browser does not support the video tag.
  </video>
  <p class="caption">Point <code>src</code> to your own local <code>video.mp4</code> to play real video.</p>
</div>`,
          css: `.media-card {
  display: inline-flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
}
video { border-radius: 6px; background: #0f172a; max-width: 100%; height: auto; }
.caption { margin: 0; font-size: 12px; color: #475569; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Common Video Formats' },
      {
        type: 'table',
        columns: ['Format', 'MIME Type'],
        rows: [
          ['MP4', '`video/mp4`'],
          ['WebM', '`video/webm`'],
          ['OGG', '`video/ogg`'],
        ],
      },
      {
        type: 'code',
        label: 'multi-video.html',
        language: 'html',
        source: `<video width="320" height="180" controls>
  <source src="movie.mp4" type="video/mp4">
  <source src="movie.webm" type="video/webm">
  <source src="movie.ogg" type="video/ogg">
  Your browser does not support the video tag.
</video>`,
        output: 'Renders a video player that checks MP4, then WebM, then OGG before showing fallback text.',
        explanation:
          'Listing MP4 alongside WebM or OGG maximizes compatibility across desktop and mobile browsers while keeping file sizes small.',
        run: {
          mode: 'web',
          html: `<div class="media-card">
  <video
    width="320"
    height="180"
    controls
    preload="none"
    poster="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%231e293b'/%3E%3Ctext x='160' y='78' font-family='sans-serif' font-size='14' font-weight='bold' fill='%23ffffff' text-anchor='middle'%3EMulti-Source Video%3C/text%3E%3Ctext x='160' y='104' font-family='sans-serif' font-size='11' fill='%2393c5fd' text-anchor='middle'%3EMP4 %E2%86%92 WebM %E2%86%92 OGG%3C/text%3E%3Ctext x='160' y='136' font-family='sans-serif' font-size='11' fill='%23cbd5e1' text-anchor='middle'%3EReplace movie.* with local files%3C/text%3E%3C/svg%3E"
  >
    <source src="movie.mp4" type="video/mp4">
    <source src="movie.webm" type="video/webm">
    <source src="movie.ogg" type="video/ogg">
    Your browser does not support the video tag.
  </video>
  <p class="caption">Browser selects the first format it supports.</p>
</div>`,
          css: `.media-card {
  display: inline-flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
}
video { border-radius: 6px; background: #0f172a; max-width: 100%; height: auto; }
.caption { margin: 0; font-size: 12px; color: #475569; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Helpful Media Attributes' },
      {
        type: 'list',
        items: [
          '`controls`: Shows built-in play, pause, scrub, mute, and fullscreen buttons.',
          '`muted` & `loop`: Silence playback by default or repeat automatically (modern browsers usually block `autoplay` unless `muted` is also set).',
          '`preload="metadata"` or `"none"`: Avoids downloading huge media files before a user presses play.',
          '`poster="thumb.jpg"`: Sets a preview thumbnail image for `<video>` before playback begins.',
        ],
      },
      {
        type: 'tip',
        items: [
          'Always include `controls` so visitors stay in charge of audio and video playback.',
          'Offer multiple formats (such as MP4 and WebM for video, MP3 and OGG for audio) for broad browser support.',
          'Include short fallback text inside `<audio>` and `<video>` for older or restricted environments.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<audio>
  <source src="intro.mp3" type="audio/mpeg">
</audio>`,
        right: `<audio controls>
  <source src="intro.mp3" type="audio/mpeg">
  Your browser does not support the audio element.
</audio>`,
        why: 'Omitting `controls` leaves no visible UI for the user to start or pause playback, and omitting fallback text hides context on unsupported browsers.',
        language: 'html',
      },
      {
        wrong: `<video width="320" height="180" controls>
  <source src="clip.mp4" type="audio/mpeg">
</video>`,
        right: `<video width="320" height="180" controls>
  <source src="clip.mp4" type="video/mp4">
  Your browser does not support the video tag.
</video>`,
        why: 'Using an audio MIME type for an `.mp4` video misleads the browser and can prevent it from selecting or playing the source.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Always expose `controls` and avoid unmuted autoplay, which browsers block and users dislike.',
      'Set explicit `width` and `height` (plus an optional `poster`) on `<video>` to avoid layout shift.',
      'Match each `<source>` file extension with the correct MIME `type` (`audio/mpeg`, `video/mp4`, `video/webm`, etc.).',
      'Store media files locally or on a reliable host you control — never ship broken placeholder URLs.',
    ],
    practice: [
      {
        title: 'Build a Podcast & Clip Card',
        prompt:
          'Write HTML markup for a `<section>` containing an `<audio>` episode player supporting MP3 and OGG, plus a 320×180 `<video>` teaser supporting MP4 and WebM, both with `controls`, `preload="none"`, and fallback text.',
        hint: 'Use `type="audio/mpeg"` / `type="audio/ogg"` for audio, and `type="video/mp4"` / `type="video/webm"` for video.',
        solution: `<section>
  <h2>Episode 1: Semantic Web</h2>
  <audio controls preload="none">
    <source src="episode-1.mp3" type="audio/mpeg">
    <source src="episode-1.ogg" type="audio/ogg">
    Your browser does not support the audio element.
  </audio>

  <h3>Video Teaser</h3>
  <video width="320" height="180" controls preload="none">
    <source src="teaser.mp4" type="video/mp4">
    <source src="teaser.webm" type="video/webm">
    Your browser does not support the video tag.
  </video>
</section>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Which attribute displays the browser’s built-in play, pause, and volume UI on <audio> and <video>?',
        options: ['autoplay', 'controls', 'poster', 'preload'],
        correct: 1,
        explanation: 'Without the boolean `controls` attribute, `<audio>` renders nothing visible and `<video>` shows only a static frame.',
      },
      {
        question: 'What is the correct MIME type for an MP3 audio source?',
        options: ['audio/mp3', 'audio/mpeg', 'audio/ogg', 'video/mp4'],
        correct: 1,
        explanation: 'The standard IANA MIME type for MP3 audio files is `audio/mpeg`.',
      },
    ],
    revisionNotes: [
      'Use `<audio controls>` and `<video width="..." height="..." controls>` to expose native browser media players.',
      'Stack multiple `<source src="..." type="...">` tags so browsers pick the first supported format.',
      'Audio MIME types: MP3 (`audio/mpeg`), OGG (`audio/ogg`), WAV (`audio/wav`).',
      'Video MIME types: MP4 (`video/mp4`), WebM (`video/webm`), OGG (`video/ogg`).',
      'Always include fallback text, and supply local media assets when running your project locally.',
    ],
    sandbox: {
      title: 'Audio & Video Controls Preview',
      description: 'Inspect native browser controls with offline placeholders — swap src to your own local .mp3/.mp4 files in a real project.',
      mode: 'web',
      html: `<section class="player-grid">
  <div class="card">
    <h3>Audio Player</h3>
    <audio controls preload="none">
      <source src="audio.mp3" type="audio/mpeg">
      <source src="audio.ogg" type="audio/ogg">
      Your browser does not support the audio element.
    </audio>
    <p class="note">Local asset needed: <code>audio.mp3</code> or <code>audio.ogg</code></p>
  </div>

  <div class="card">
    <h3>Video Player</h3>
    <video
      width="320"
      height="180"
      controls
      preload="none"
      poster="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180' viewBox='0 0 320 180'%3E%3Crect width='320' height='180' fill='%230f172a'/%3E%3Ccircle cx='160' cy='80' r='24' fill='%232563eb'/%3E%3Cpolygon points='153,68 153,92 173,80' fill='%23ffffff'/%3E%3Ctext x='160' y='134' font-family='sans-serif' font-size='12' fill='%23cbd5e1' text-anchor='middle'%3EReplace video.mp4 with local file%3C/text%3E%3C/svg%3E"
    >
      <source src="video.mp4" type="video/mp4">
      <source src="video.webm" type="video/webm">
      Your browser does not support the video tag.
    </video>
    <p class="note">Local asset needed: <code>video.mp4</code> or <code>video.webm</code></p>
  </div>
</section>`,
      css: `.player-grid { display: flex; flex-wrap: wrap; gap: 12px; }
.card {
  padding: 14px;
  border: 1px solid #cbd5e1;
  border-radius: 10px;
  background: #f8fafc;
}
.card h3 { margin: 0 0 8px; font-size: 15px; }
audio { width: 280px; max-width: 100%; }
video { border-radius: 6px; max-width: 100%; height: auto; display: block; }
.note { margin: 8px 0 0; font-size: 12px; color: #475569; }`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'iframes-and-embedding-content',
    order: 15,
    part: 'html',
    title: 'IFrames and Embedding Content',
    pages: 'pp. 39–40',
    summary:
      'Embed maps, videos, and external documents inside a page with <iframe>, configure lazy loading and fullscreen access, and understand X-Frame-Options security.',
    relatedDays: [5],
    difficulty: 'Intermediate',
    readMinutes: 6,
    objectives: [
      'Embed nested documents and third-party widgets using <iframe> with src, title, width, and height.',
      'Explain how loading="lazy", allowfullscreen, and modern CSS borders replace legacy attributes like frameborder.',
      'Understand why sites can block embedding via X-Frame-Options or CSP frame-ancestors.',
      'Test embedded frames safely offline using the inline srcdoc attribute.',
    ],
    blocks: [
      { type: 'h3', text: 'What Is an IFrame?' },
      {
        type: 'p',
        text: 'An **`<iframe>`** (inline frame) creates a window inside your webpage that displays a separate HTML document — commonly used for maps, video players, booking forms, or interactive sandboxes. The embedded document keeps its own styling and scripts isolated from the outer page.',
      },
      { type: 'h3', text: 'Basic Syntax' },
      {
        type: 'code',
        label: 'iframe.html',
        language: 'html',
        source: `<iframe
  src="https://example.com"
  title="Example website preview"
  width="600"
  height="400"
></iframe>`,
        output: 'Renders a framed document viewport sized to 600×400 (live preview below uses inline srcdoc for offline safety).',
        explanation:
          '`src` points to the embedded URL, `width` and `height` set the frame dimensions, and `title` gives screen readers a concise description of the frame’s contents.',
        run: {
          mode: 'web',
          html: `<iframe
  title="Example website preview"
  width="100%"
  height="140"
  style="border: 1px solid #cbd5e1; border-radius: 8px;"
  srcdoc="<!doctype html><html><body style='margin:0;padding:16px;font-family:system-ui,sans-serif;background:#eef4ff;color:#0f172a;'><h3 style='margin:0 0 6px;'>Example Domain (Inline srcdoc Preview)</h3><p style='margin:0;font-size:14px;color:#334155;'>This mini document runs inside its own &lt;iframe&gt; offline without external requests.</p></body></html>"
></iframe>`,
          css: `body { padding: 12px; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Embedding a Website' },
      {
        type: 'p',
        text: 'When embedding another site, remember that many websites forbid framing altogether (details in the security note below). Test embeds in the browser before relying on them.',
      },
      {
        type: 'code',
        label: 'wiki-iframe.html',
        language: 'html',
        source: `<iframe
  src="https://www.wikipedia.org"
  title="Wikipedia encyclopedia"
  width="800"
  height="500"
  loading="lazy"
></iframe>`,
        output: 'Embeds a scrollable external webpage frame that waits to load until scrolled near the viewport (preview uses inline srcdoc).',
        explanation:
          'Adding `loading="lazy"` defers fetching the embedded document until the user scrolls close to it, speeding up initial page load.',
        run: {
          mode: 'web',
          html: `<iframe
  title="Encyclopedia preview"
  width="100%"
  height="160"
  loading="lazy"
  style="border: 1px solid #cbd5e1; border-radius: 8px;"
  srcdoc="<!doctype html><html><body style='margin:0;padding:14px;font-family:Georgia,serif;background:#ffffff;color:#1e293b;'><h3 style='margin:0 0 6px;border-bottom:1px solid #e2e8f0;padding-bottom:4px;'>Web Encyclopedia (Offline Preview)</h3><p style='margin:6px 0;font-size:14px;line-height:1.5;'>In a live site, <code>src=&quot;https://www.wikipedia.org&quot;</code> loads an external page if the host allows framing.</p><p style='margin:6px 0;font-size:13px;color:#64748b;'>Scroll inside this frame to verify iframe isolation.</p><div style='height:90px;'></div><p style='font-size:12px;color:#2563eb;'>Bottom of embedded document</p></body></html>"
></iframe>`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Embedding a YouTube Video' },
      {
        type: 'p',
        text: 'Video platforms provide a dedicated `/embed/` URL specifically designed to live inside an `<iframe>` with fullscreen support.',
      },
      {
        type: 'code',
        label: 'youtube.html',
        language: 'html',
        source: `<iframe
  width="560"
  height="315"
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="Embedded tutorial video"
  frameborder="0"
  allowfullscreen
></iframe>`,
        output: 'Embeds a borderless 16:9 video player with fullscreen enabled (preview shows a safe offline player card inside srcdoc).',
        explanation:
          'Replace `VIDEO_ID` with a real YouTube embed ID when deploying online. `frameborder="0"` removes the old default border (in modern CSS, prefer `style="border: 0;"`), and `allowfullscreen` unlocks fullscreen mode.',
        run: {
          mode: 'web',
          html: `<iframe
  title="Embedded tutorial video"
  width="100%"
  height="190"
  allowfullscreen
  style="border: 0; border-radius: 10px;"
  srcdoc="<!doctype html><html><body style='margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif;background:linear-gradient(135deg,#0f172a,#1e3a8a);color:#fff;'><div style='width:54px;height:38px;border-radius:10px;background:#ef4444;display:flex;align-items:center;justify-content:center;margin-bottom:10px;'><div style='width:0;height:0;border-left:13px solid #fff;border-top:8px solid transparent;border-bottom:8px solid transparent;margin-left:3px;'></div></div><div style='font-weight:600;font-size:14px;'>Video Embed Preview (srcdoc)</div><div style='font-size:12px;color:#cbd5e1;margin-top:4px;'>Online apps load https://www.youtube.com/embed/VIDEO_ID</div></body></html>"
></iframe>`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Common IFrame Attributes' },
      {
        type: 'table',
        columns: ['Attribute', 'Description'],
        rows: [
          ['`src`', 'URL of the external or internal document to embed'],
          ['`srcdoc`', 'Inline HTML string rendered inside the frame without a separate file request'],
          ['`title`', 'Accessible label announced by screen readers describing the frame'],
          ['`width`, `height`', 'Frame size in CSS pixels (or style responsively with CSS `width: 100%`)'],
          ['`frameborder`', 'Legacy border toggle (`0` = none); prefer CSS `border: 0;` in modern pages'],
          ['`allowfullscreen`', 'Lets embedded video players expand to full screen'],
          ['`loading="lazy"`', 'Delays loading off-screen iframes until the user scrolls near them'],
        ],
      },
      {
        type: 'note',
        label: 'Security Note',
        text: 'Many websites block being embedded inside iframes using HTTP response headers like **`X-Frame-Options: DENY`** (or `SAMEORIGIN`) and Content Security Policy **`frame-ancestors`** to stop clickjacking attacks. If an external iframe looks blank, check the browser DevTools Console for a framing-blocked error.',
      },
      {
        type: 'tip',
        items: [
          'Always give every `<iframe>` a meaningful `title` attribute for screen-reader users.',
          'Add `loading="lazy"` to below-the-fold embeds so maps and videos do not slow down the initial page load.',
          'Always size frames thoughtfully with `width`/`height` or CSS `aspect-ratio` so layouts stay stable.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<iframe src="https://www.youtube.com/watch?v=VIDEO_ID"></iframe>`,
        right: `<iframe
  src="https://www.youtube.com/embed/VIDEO_ID"
  title="HTML tutorial video"
  width="560"
  height="315"
  loading="lazy"
  style="border: 0;"
  allowfullscreen
></iframe>`,
        why: 'Standard watch URLs block framing; you must use the `/embed/` URL, and always include a descriptive `title`, sizing, and `allowfullscreen`.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Include a concise `title` on every `<iframe>` so assistive tech identifies what the embedded frame contains.',
      'Prefer CSS `border: 0;` over the deprecated `frameborder="0"` attribute in new HTML5 code.',
      'Use `loading="lazy"` on embeds below the fold to boost initial page performance.',
      'Verify third-party URLs permit embedding (do not assume every site allows it under `X-Frame-Options` / CSP).',
    ],
    practice: [
      {
        title: 'Create an Offline Notice Frame',
        prompt:
          'Write an `<iframe>` that uses `srcdoc` to render a styled card saying "Embedded Status: Online", sets `width="100%"`, `height="120"`, `title="Service status widget"`, `loading="lazy"`, and removes the default border via CSS.',
        hint: 'Use single quotes inside the `srcdoc="..."` attribute so HTML double quotes stay intact.',
        solution: `<iframe
  title="Service status widget"
  width="100%"
  height="120"
  loading="lazy"
  style="border: 0; border-radius: 8px;"
  srcdoc="<body style='margin:0;padding:16px;font-family:sans-serif;background:#ecfdf5;color:#065f46;'><strong>Embedded Status:</strong> Online</body>"
></iframe>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Why do some external websites refuse to display inside an <iframe>?',
        options: [
          'Because iframes only support local HTML files.',
          'Because those servers send X-Frame-Options or CSP frame-ancestors headers blocking framing.',
          'Because width and height must be set to 100%.',
          'Because HTML5 removed support for external URLs.',
        ],
        correct: 1,
        explanation: 'Sites send `X-Frame-Options` or CSP `frame-ancestors` headers to defend users against clickjacking attacks.',
      },
      {
        question: 'What does adding loading="lazy" to an <iframe> accomplish?',
        options: [
          'Removes the iframe’s outer border.',
          'Allows the user to enter fullscreen mode.',
          'Delays fetching the embedded content until the frame nears the visible viewport.',
          'Encrypts the iframe source URL.',
        ],
        correct: 2,
        explanation: '`loading="lazy"` improves initial load speed by deferring off-screen iframes until the visitor scrolls near them.',
      },
    ],
    revisionNotes: [
      '`<iframe>` embeds a separate HTML document inside your page with `src` (or inline `srcdoc`).',
      'Always set `title`, `width`, and `height` (or responsive CSS) for accessibility and layout stability.',
      'Prefer `style="border: 0;"` in modern HTML5 while recognizing legacy `frameborder="0"`.',
      'Use `loading="lazy"` for performance and `allowfullscreen` for embedded video players.',
      'External sites can block framing via `X-Frame-Options` or CSP `frame-ancestors`.',
    ],
    sandbox: {
      title: 'IFrame Preview with Inline srcdoc',
      description: 'Edit the inner srcdoc HTML or iframe dimensions and see the isolated embedded frame update immediately offline.',
      mode: 'web',
      html: `<h3>Outer Webpage</h3>
<p>The card below lives inside an isolated <code>&lt;iframe&gt;</code> powered by <code>srcdoc</code>.</p>
<iframe
  title="Interactive embedded card"
  width="100%"
  height="150"
  loading="lazy"
  style="border: 1px solid #cbd5e1; border-radius: 10px;"
  srcdoc="<!doctype html><html><body style='font-family:system-ui,sans-serif;padding:16px;margin:0;background:#eef4ff;color:#0f172a;'><h2 style='margin:0 0 6px;font-size:18px;'>Hello from inside an &lt;iframe&gt;!</h2><p style='margin:0;font-size:14px;color:#334155;'>Notice how outer CSS rules do not leak into this inner document.</p></body></html>"
></iframe>`,
      css: `h3 { margin: 0 0 6px; color: #1e293b; }
p { margin: 0 0 10px; font-size: 14px; }
code { background: #f1f5f9; padding: 1px 5px; border-radius: 4px; }`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'meta-tags-and-seo-basics',
    order: 16,
    part: 'html',
    title: 'Using Meta Tags and SEO Basics',
    pages: 'pp. 41–43',
    summary:
      'Describe your webpage for browsers and search engines inside <head> using charset, viewport, description, keywords, author, and optional refresh metadata.',
    relatedDays: [5],
    difficulty: 'Intermediate',
    readMinutes: 7,
    objectives: [
      'Understand where <meta> tags live and why they stay invisible inside the page body.',
      'Configure essential tags: charset="UTF-8", responsive viewport, description, and author.',
      'Recognize legacy keywords and cautious refresh/redirect meta tags.',
      'Apply core on-page SEO fundamentals including <title>, heading hierarchy, semantic markup, and mobile speed.',
    ],
    blocks: [
      { type: 'h3', text: 'What Are Meta Tags?' },
      {
        type: 'p',
        text: '**`<meta>`** tags store structured information *about* your webpage — such as its character encoding, mobile scaling rules, and search-result summary. They live exclusively inside **`<head>`**, are self-closing void tags, and never appear directly inside the rendered page.',
      },
      { type: 'h3', text: 'Six Common Meta Tags' },
      { type: 'h4', text: '1. Character Encoding (charset)' },
      {
        type: 'code',
        label: 'charset.html',
        language: 'html',
        source: `<meta charset="UTF-8">`,
        output: 'Invisible <head> setting that tells the browser to decode text as UTF-8 (supports scripts, math symbols, and emoji).',
        explanation:
          'Place `<meta charset="UTF-8">` as the very first child inside `<head>` so the browser decodes every later tag (including `<title>`) cleanly without garbled characters.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>UTF-8 Demo</title>
</head>
<body>
  <div class="meta-card">
    <strong>charset="UTF-8" active</strong>
    <p>Multilingual &amp; symbol check: Hello • नमस्ते • こんにちは • ₹499 • &copy;</p>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.meta-card { padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; }
p { margin: 6px 0 0; font-size: 14px; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '2. Viewport (Mobile Responsiveness)' },
      {
        type: 'code',
        label: 'viewport.html',
        language: 'html',
        source: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`,
        output: 'Invisible <head> setting that maps CSS pixels to the device screen width at a 1:1 initial zoom.',
        explanation:
          'Without the viewport tag, phones zoom out and pretend the page is ~980px wide, making text tiny. Every responsive website needs this single line.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Viewport Demo</title>
</head>
<body>
  <div class="meta-card">
    <strong>Viewport configured</strong>
    <p id="vp-info">Resize the preview pane to see responsive width matching.</p>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.meta-card { padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #eef4ff; }
p { margin: 6px 0 0; font-size: 14px; color: #334155; }`,
          js: `const meta = document.querySelector('meta[name="viewport"]');
document.getElementById('vp-info').textContent =
  'Active content: "' + meta.content + '" — innerWidth: ' + window.innerWidth + 'px';`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '3. Page Description' },
      {
        type: 'code',
        label: 'description.html',
        language: 'html',
        source: `<meta name="description" content="Learn HTML from scratch with clear, interactive examples.">`,
        output: 'Provides a concise summary search engines often display beneath the page title in results.',
        explanation:
          'Aim for 120–155 natural, accurate characters explaining why someone should click your page.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="description" content="Learn HTML from scratch with clear, interactive examples.">
  <title>Learn HTML Basics</title>
</head>
<body>
  <div class="serp">
    <div class="url">https://example.com &rsaquo; html-guide</div>
    <div class="title" id="t"></div>
    <div class="desc" id="d"></div>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.serp { max-width: 460px; padding: 12px; border: 1px solid #e2e8f0; border-radius: 8px; }
.url { font-size: 12px; color: #475569; }
.title { font-size: 18px; color: #1d4ed8; margin: 2px 0; font-weight: 600; }
.desc { font-size: 13px; color: #334155; }`,
          js: `document.getElementById('t').textContent = document.title;
document.getElementById('d').textContent = document.querySelector('meta[name="description"]').content;`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '4. Keywords (Legacy — Low Impact Today)' },
      {
        type: 'code',
        label: 'keywords.html',
        language: 'html',
        source: `<meta name="keywords" content="HTML, web development, semantic tags">`,
        output: 'Stores a comma-separated topic list in <head>; ignored by Google and most modern search engines.',
        explanation:
          'Search engines stopped weighting `meta keywords` because sites abused it for spam. You can still see it in older codebases, so it is good to recognize.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="keywords" content="HTML, web development, semantic tags">
  <title>Legacy Keywords Meta</title>
</head>
<body>
  <div class="meta-card">
    <strong>Keywords in &lt;head&gt;:</strong>
    <p id="kw"></p>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.meta-card { padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #fffbeb; }
p { margin: 6px 0 0; font-size: 14px; }`,
          js: `document.getElementById('kw').textContent = document.querySelector('meta[name="keywords"]').content;`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '5. Author' },
      {
        type: 'code',
        label: 'author.html',
        language: 'html',
        source: `<meta name="author" content="Alex Rivera">`,
        output: 'Documents the creator or publishing team inside <head> metadata without displaying it on screen.',
        explanation:
          'Useful for editorial attribution, internal documentation, and tools that archive webpage metadata.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="author" content="Alex Rivera">
  <title>Author Meta</title>
</head>
<body>
  <div class="meta-card">
    <strong>Document author:</strong> <span id="author-name"></span>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.meta-card { padding: 12px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; font-size: 14px; }`,
          js: `document.getElementById('author-name').textContent = document.querySelector('meta[name="author"]').content;`,
          defaultTab: 'html',
        },
      },
      { type: 'h4', text: '6. Refresh / Redirect (Optional)' },
      {
        type: 'code',
        label: 'refresh.html',
        language: 'html',
        source: `<meta http-equiv="refresh" content="5; url=https://example.com">`,
        output: 'Instructs the browser to redirect to the target URL after 5 seconds (disabled inside this safe preview).',
        explanation:
          'Avoid meta refreshes on normal pages because unexpected redirects hurt accessibility and search rankings — prefer real HTTP 301/302 redirects on the server when moving URLs permanently.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Refresh Meta Simulation</title>
</head>
<body>
  <div class="warn-card">
    <strong>Redirect Tag (Simulated Safely)</strong>
    <p><code>&lt;meta http-equiv="refresh" content="5; url=https://example.com"&gt;</code></p>
    <p class="small">Live execution is omitted here so the preview pane does not navigate away from your code.</p>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.warn-card { padding: 12px; border: 1px solid #f59e0b; border-radius: 8px; background: #fffbeb; }
code { background: #fef3c7; padding: 2px 5px; border-radius: 4px; font-size: 12px; }
p { margin: 6px 0 0; font-size: 13px; }
.small { color: #78350f; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Foundational SEO Checklist' },
      {
        type: 'list',
        items: [
          'Write a unique, meaningful **`<title>`** for every page.',
          'Add a crisp, honest **`meta name="description"`** summarizing what readers gain.',
          'Organize content with logical heading levels (**`<h1>`**, then **`<h2>`**, **`<h3>`**).',
          'Use semantic HTML landmarks (`<header>`, `<main>`, `<article>`, `<nav>`) to clarify structure.',
          'Keep pages lightweight, fast to load, and mobile-friendly (viewport tag included!).',
        ],
      },
      { type: 'h3', text: 'Starter <head> Template' },
      {
        type: 'code',
        label: 'head.html',
        language: 'html',
        source: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Concise HTML5 guide for beginners.">
  <meta name="author" content="Alex Rivera">
  <title>Learn HTML5</title>
</head>`,
        output: 'Invisible metadata block; the preview lists every parsed meta tag from document.head and logs them to Console.',
        explanation:
          'Copy this five-line `<head>` foundation into every new project, then customize `description`, `author`, and `<title>` per page.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Concise HTML5 guide for beginners.">
  <meta name="author" content="Alex Rivera">
  <title>Learn HTML5</title>
</head>
<body>
  <div class="box">
    <h3>Parsed &lt;head&gt; Metadata</h3>
    <ul id="meta-list"></ul>
  </div>
</body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
.box { padding: 12px 16px; border: 1px solid #cbd5e1; border-radius: 8px; background: #f8fafc; }
h3 { margin: 0 0 8px; font-size: 15px; }
ul { margin: 0; padding-left: 18px; font-size: 13px; }
li { margin: 4px 0; }`,
          js: `const list = document.getElementById('meta-list');
const add = (k, v) => {
  const li = document.createElement('li');
  li.textContent = k + ': ' + v;
  list.appendChild(li);
  console.log(k + ':', v);
};
add('title', document.title);
document.querySelectorAll('head meta').forEach((m) => {
  if (m.getAttribute('charset')) add('charset', m.getAttribute('charset'));
  if (m.name) add(m.name, m.content);
});`,
          defaultTab: 'html',
        },
      },
      {
        type: 'tip',
        items: [
          'Always include both `<meta charset="UTF-8">` and the responsive `viewport` meta tag on every page.',
          'Think of `<title>` and `description` as your site’s first impression inside search results.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<body>
  <meta charset="UTF-8">
  <title>My Portfolio</title>
  <h1>Welcome</h1>
</body>`,
        right: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Portfolio</title>
</head>
<body>
  <h1>Welcome</h1>
</body>`,
        why: '`<meta>` and `<title>` belong inside `<head>`, not `<body>`. Placing metadata late or inside the body prevents browsers from applying encoding and scaling rules properly.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Put `<meta charset="UTF-8">` first inside `<head>` so text decoding is locked in immediately.',
      'Include the `viewport` meta tag on every webpage to prevent cramped mobile zoom-out.',
      'Write unique `<title>` and `description` tags per page instead of duplicating one generic string everywhere.',
      'Avoid `http-equiv="refresh"` redirects; use server-side HTTP redirects when a page moves.',
    ],
    practice: [
      {
        title: 'Write a Complete <head> for a Recipe Page',
        prompt:
          'Author a `<head>` block containing UTF-8 charset, mobile viewport, a 1-sentence `description`, an `author` tag, and a descriptive `<title>` for a Masala Chai recipe page.',
        hint: 'Remember `<meta>` tags are void tags inside `<head>` and do not need closing tags.',
        solution: `<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Step-by-step recipe for spiced Masala Chai using fresh ginger and cardamom.">
  <meta name="author" content="Priya Nair">
  <title>Classic Masala Chai Recipe | Spice Kitchen</title>
</head>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Which meta tag ensures a website scales properly to phone screen widths?',
        options: [
          '<meta charset="UTF-8">',
          '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
          '<meta name="keywords" content="mobile">',
          '<meta name="author" content="Responsive">',
        ],
        correct: 1,
        explanation: 'The `viewport` meta tag maps the layout viewport to the device’s real width at a 1.0 initial scale.',
      },
      {
        question: 'Which statement about <meta name="keywords"> is true today?',
        options: [
          'It is the #1 ranking factor on modern search engines.',
          'It is required before CSS will load.',
          'Modern search engines largely ignore it, though you may see it on legacy pages.',
          'It displays as a visible tag cloud at the bottom of the page.',
        ],
        correct: 2,
        explanation: 'Due to keyword stuffing abuse, modern search engines ignore `meta keywords` in favor of helpful page content, titles, and semantic structure.',
      },
    ],
    revisionNotes: [
      'Meta tags live inside `<head>` and provide invisible info to browsers and search engines.',
      'Always include `<meta charset="UTF-8">` and `<meta name="viewport" content="width=device-width, initial-scale=1.0">`.',
      'Use unique `<title>` and `meta name="description"` values for strong search-snippet clarity.',
      '`meta keywords` has minimal modern SEO value; avoid relying on `http-equiv="refresh"` redirects.',
      'Combine metadata with clear headings, semantic HTML, fast loading, and mobile friendliness.',
    ],
    sandbox: {
      title: 'Inspect <head> Meta Tags Live',
      description: 'Edit any meta tag or <title> and check both the preview card and Console tab to see document.head parsed live.',
      mode: 'web',
      html: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Hands-on HTML5 tutorial covering meta tags and SEO.">
  <meta name="author" content="Techgrep Team">
  <title>Learn HTML5 Meta Tags</title>
</head>
<body>
  <div class="card">
    <h1>Search Result Preview</h1>
    <p class="url">https://example.com/learn-html</p>
    <p class="title" id="preview-title"></p>
    <p class="desc" id="preview-desc"></p>
    <small>Open the <strong>Console</strong> tab to see every parsed tag.</small>
  </div>
</body>
</html>`,
      css: `body { font-family: system-ui, sans-serif; padding: 16px; margin: 0; }
.card { border: 1px solid #cbd5e1; border-radius: 10px; padding: 16px; max-width: 440px; }
h1 { margin: 0 0 10px; font-size: 16px; }
.url { margin: 0; font-size: 12px; color: #475569; }
.title { margin: 2px 0; font-size: 18px; font-weight: 600; color: #1d4ed8; }
.desc { margin: 4px 0 10px; font-size: 13px; color: #334155; }
small { color: #64748b; }`,
      js: `document.getElementById('preview-title').textContent = document.title;
const desc = document.querySelector('meta[name="description"]');
document.getElementById('preview-desc').textContent = desc ? desc.content : '(no description)';

console.log('Title:', document.title);
document.querySelectorAll('head meta').forEach((m) => {
  if (m.getAttribute('charset')) console.log('charset:', m.getAttribute('charset'));
  if (m.name) console.log(m.name + ':', m.content);
});`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'internal-vs-external-links',
    order: 17,
    part: 'html',
    title: 'Internal vs External Links',
    pages: 'pp. 44–46',
    summary:
      'Connect pages with relative internal links, jump to in-page sections with #id fragments, link out to external sites, and secure new-tab links with rel="noopener noreferrer".',
    relatedDays: [3],
    difficulty: 'Beginner',
    readMinutes: 5,
    objectives: [
      'Differentiate relative internal links, same-page #id jumps, and full external URLs.',
      'Open links in a separate browser tab using target="_blank".',
      'Protect users when opening new tabs by pairing target="_blank" with rel="noopener noreferrer".',
    ],
    blocks: [
      { type: 'h3', text: 'Internal Links (Same Website)' },
      {
        type: 'p',
        text: '**Internal links** move visitors between pages belonging to your own site. Using **relative paths** (like `about.html`, `pages/team.html`, or `../index.html`) keeps navigation working whether your project runs locally or on a real domain.',
      },
      {
        type: 'code',
        label: 'internal.html',
        language: 'html',
        source: `<a href="about.html">About Us</a>`,
        output: 'Renders a clickable link targeting about.html in the same folder (clicks are logged safely in Console inside this sandbox).',
        explanation:
          'Because there is no `https://` scheme, the browser looks for `about.html` relative to the current page’s directory.',
        run: {
          mode: 'web',
          html: `<nav class="links">
  <a href="about.html">About Us</a>
</nav>
<p class="hint">Click the link and check the Console tab to inspect the sandbox navigation preview.</p>`,
          css: `.links a { color: #2563eb; font-weight: 600; }
.hint { font-size: 12px; color: #475569; margin: 8px 0 0; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Jumping to a Section on the Same Page' },
      {
        type: 'p',
        text: 'Prefix an element’s **`id`** with **`#`** to scroll smoothly to that landmark without loading a new document — great for tables of contents and "Back to top" links.',
      },
      {
        type: 'code',
        label: 'section-jump.html',
        language: 'html',
        source: `<a href="#contact">Go to Contact Section</a>
<!-- ...more page content... -->
<h2 id="contact">Contact Us</h2>`,
        output: 'Clicking the link scrolls directly down to the heading with id="contact".',
        explanation:
          'The fragment `#contact` must match the target element’s `id="contact"` exactly (case-sensitive). Unlike external URLs, `#id` jumps work natively inside the preview pane.',
        run: {
          mode: 'web',
          html: `<p><a href="#contact">Go to Contact Section &darr;</a></p>
<div class="spacer">Scroll area — click the link above to jump straight down.</div>
<h2 id="contact">Contact Us</h2>
<p>You reached the <code>#contact</code> section!</p>`,
          css: `a { color: #2563eb; font-weight: 600; }
.spacer {
  height: 200px;
  margin: 12px 0;
  padding: 12px;
  border: 1px dashed #cbd5e1;
  border-radius: 6px;
  background: #f8fafc;
  color: #64748b;
  font-size: 13px;
}`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'External Links (Other Websites)' },
      {
        type: 'p',
        text: '**External links** point to a completely different origin, so they always require a full absolute URL including the protocol (`https://`).',
      },
      {
        type: 'code',
        label: 'external.html',
        language: 'html',
        source: `<a href="https://www.google.com">Visit Google</a>`,
        output: 'Navigates the current tab to https://www.google.com (intercepted and logged in Console inside this sandbox).',
        explanation:
          'Omitting `https://` would trick the browser into looking for a local file literally named `www.google.com` inside your folder.',
        run: {
          mode: 'web',
          html: `<p><a href="https://www.google.com">Visit Google</a></p>`,
          css: `a { color: #2563eb; font-weight: 600; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Opening External Links in a New Tab' },
      {
        type: 'p',
        text: 'Add **`target="_blank"`** when you want an external resource to open in a fresh browser tab while keeping your own page open.',
      },
      {
        type: 'code',
        label: 'external-tab.html',
        language: 'html',
        source: `<a href="https://www.example.com" target="_blank">Open Example</a>`,
        output: 'Requests a new tab for https://www.example.com (Console notes target="_blank").',
        explanation:
          'Reserve `target="_blank"` for external references or downloadable files — opening internal site pages in new tabs clutters the user’s browser.',
        run: {
          mode: 'web',
          html: `<p><a href="https://www.example.com" target="_blank">Open Example (new tab)</a></p>`,
          css: `a { color: #2563eb; font-weight: 600; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Securing New-Tab Links with rel="noopener noreferrer"' },
      {
        type: 'p',
        text: 'Whenever you use **`target="_blank"`**, pair it with **`rel="noopener noreferrer"`**. `noopener` stops the newly opened tab from accessing `window.opener` (preventing reverse tabnabbing), and `noreferrer` avoids leaking your page’s URL in the HTTP `Referer` header. Modern browsers enforce `noopener` by default, yet writing it explicitly keeps your intent clear and protects older browsers too.',
      },
      {
        type: 'code',
        label: 'safe-link.html',
        language: 'html',
        source: `<a
  href="https://external.com"
  target="_blank"
  rel="noopener noreferrer"
>
  Visit External Site
</a>`,
        output: 'Opens external.com safely in a new tab without granting window.opener access or sending referrer data.',
        explanation:
          'Make `target="_blank" rel="noopener noreferrer"` your default habit for any untrusted or third-party new-tab link.',
        run: {
          mode: 'web',
          html: `<p><a href="https://external.com" target="_blank" rel="noopener noreferrer">Visit External Site (Safe New Tab)</a></p>`,
          css: `a { color: #059669; font-weight: 600; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: 'Link Types Summary' },
      {
        type: 'table',
        columns: ['Link Type', 'Example'],
        rows: [
          ['Internal page link', '`href="about.html"`'],
          ['Same-page section jump', '`href="#section-id"`'],
          ['External link', '`href="https://example.com"`'],
          ['Safe new-tab link', '`target="_blank" rel="noopener noreferrer"`'],
        ],
      },
      {
        type: 'tip',
        items: [
          'Use descriptive link text (like "Read our pricing guide") instead of vague phrases like "Click here".',
          'Keep internal links opening in the same tab so the browser Back button behaves as visitors expect.',
        ],
      },
    ],
    mistakes: [
      {
        wrong: `<a href="example.com">Visit Example</a>`,
        right: `<a href="https://example.com" target="_blank" rel="noopener noreferrer">Visit Example</a>`,
        why: 'Without `https://`, the browser treats `example.com` as a broken relative path inside your own folder; adding `rel="noopener noreferrer"` also secures `target="_blank"`.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Use relative URLs for internal pages so local and deployed environments behave identically.',
      'Always include `rel="noopener noreferrer"` whenever you open links with `target="_blank"`.',
      'Ensure `#id` section targets match exactly one unique `id` on the page.',
    ],
    practice: [
      {
        title: 'Build a Mini Resource Navigation List',
        prompt:
          'Create a `<ul>` with three links: an internal link to `about.html`, a same-page jump link to `#faq`, and a safe external link to `https://developer.mozilla.org` that opens in a new tab.',
        hint: 'Pair `target="_blank"` with `rel="noopener noreferrer"` on the external link only.',
        solution: `<ul>
  <li><a href="about.html">About Us</a></li>
  <li><a href="#faq">Jump to FAQ</a></li>
  <li>
    <a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">
      MDN Web Docs
    </a>
  </li>
</ul>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'What happens if you write <a href="about.html">About</a> inside index.html?',
        options: [
          'It scrolls to an element with id="about.html".',
          'It opens about.html located in the same folder as index.html.',
          'It opens an external domain named about.html in a new tab.',
          'It throws an HTML syntax error.',
        ],
        correct: 1,
        explanation: 'A bare filename like `about.html` is a relative internal link pointing to a sibling file in the same directory.',
      },
      {
        question: 'Why should you add rel="noopener noreferrer" to a target="_blank" external link?',
        options: [
          'To make the link text bold automatically.',
          'To prevent the new tab from manipulating window.opener and omit the referrer URL.',
          'To force the link to scroll to the top of the page.',
          'To convert an internal link into an external one.',
        ],
        correct: 1,
        explanation: '`noopener` blocks reverse tabnabbing via `window.opener`, and `noreferrer` hides the originating URL in the `Referer` header.',
      },
    ],
    revisionNotes: [
      'Internal links use relative paths (`about.html`, `../index.html`) to navigate within your own site.',
      'Use `#section-id` to jump directly to an element matching that unique `id` on the same page.',
      'External links require the full protocol (`https://...`).',
      'Always pair `target="_blank"` with `rel="noopener noreferrer"` for security and privacy.',
    ],
    sandbox: {
      title: 'Compare All Link Types',
      description: 'Click each link — watch #contact scroll down inside the preview, and check Console for blocked external/internal preview navigations.',
      mode: 'web',
      html: `<nav>
  <ul>
    <li><a href="about.html">Internal: About Us</a></li>
    <li><a href="#contact">Section Jump: Go to Contact Section</a></li>
    <li><a href="https://www.google.com">External: Visit Google</a></li>
    <li><a href="https://external.com" target="_blank" rel="noopener noreferrer">Safe New Tab: Visit External Site</a></li>
  </ul>
</nav>
<div class="spacer"></div>
<h2 id="contact">Contact Us</h2>
<p>Scrolled straight to <code>#contact</code>! <a href="#">Back to top</a></p>`,
      css: `ul { padding-left: 18px; line-height: 1.9; }
a { color: #2563eb; font-weight: 500; }
.spacer { height: 220px; border-left: 3px solid #e2e8f0; margin: 12px 0 12px 6px; }`,
      defaultTab: 'html',
    },
  },
  {
    slug: 'best-practices-clean-html',
    order: 18,
    part: 'html',
    title: 'Best Practices for Writing Clean HTML',
    pages: 'pp. 47–49',
    summary:
      'Apply 10 practical habits for writing readable, accessible, valid, and easy-to-maintain HTML5 documents.',
    relatedDays: [5],
    difficulty: 'Beginner',
    readMinutes: 7,
    objectives: [
      'Format HTML consistently using indentation, lowercase tags, closed pairs, and meaningful comments.',
      'Improve accessibility and separation of concerns with semantic markup, image alt text, and CSS classes.',
      'Keep files clean and bug-free through simple filenames and HTML validation.',
    ],
    blocks: [
      { type: 'h3', text: '1. Indent Nested Elements Consistently' },
      {
        type: 'p',
        text: 'Consistent 2-space indentation makes parent-child relationships obvious at a glance when scanning or debugging markup.',
      },
      {
        type: 'code',
        label: 'indentation.html',
        language: 'html',
        source: `<ul>
  <li>Item 1</li>
  <li>Item 2</li>
</ul>`,
        output: 'Renders a two-item bulleted list; indentation affects code readability rather than visual layout.',
        explanation:
          'Browsers ignore leading whitespace between elements, yet clear indentation saves hours when tracking down missing closing tags.',
        run: {
          mode: 'web',
          html: `<ul>
  <li>Item 1</li>
  <li>Item 2</li>
</ul>`,
          css: `ul { padding-left: 20px; line-height: 1.7; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '2. Always Close Paired Tags' },
      {
        type: 'p',
        text: 'HTML5 technically permits omitting certain closing tags (like `</li>` or `</p>`), but closing every paired tag explicitly prevents unexpected nesting bugs. Only **void elements** (`<img>`, `<input>`, `<meta>`, `<br>`, `<hr>`) have no closing tag.',
      },
      {
        type: 'code',
        label: 'close-tags.html',
        language: 'html',
        source: `<p>Every paired tag should be closed explicitly.</p>`,
        output: 'Displays a cleanly terminated paragraph element.',
        explanation:
          'Closing tags deliberately removes ambiguity for both browsers and teammates editing the file later.',
        run: {
          mode: 'web',
          html: `<p>Every paired tag should be closed explicitly.</p>`,
          css: `p { background: #ecfdf5; border: 1px solid #a7f3d0; padding: 10px 12px; border-radius: 6px; margin: 0; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '3. Use Meaningful Semantic Structure' },
      {
        type: 'p',
        text: 'Prefer landmarks like `<header>`, `<nav>`, `<main>`, `<section>`, and `<footer>` over nesting anonymous `<div>` blocks for everything.',
      },
      {
        type: 'code',
        label: 'semantic-structure.html',
        language: 'html',
        source: `<header><h1>Docs</h1></header>
<main><p>Primary guide content goes here.</p></main>
<footer><p>&copy; 2026</p></footer>`,
        output: 'Renders distinct header, main, and footer bands.',
        explanation:
          'Semantic elements carry built-in meaning for screen readers, reader modes, and search engines.',
        run: {
          mode: 'web',
          html: `<header><h1>Docs</h1></header>
<main><p>Primary guide content goes here.</p></main>
<footer><p>&copy; 2026</p></footer>`,
          css: `header, main, footer { padding: 8px 12px; border-radius: 6px; margin-bottom: 6px; border: 1px solid #cbd5e1; }
header { background: #eef4ff; }
h1, p { margin: 2px 0; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '4. Always Include Descriptive alt Text on Images' },
      {
        type: 'p',
        text: 'The **`alt`** attribute lets screen readers describe images to non-sighted users and appears on screen if an image fails to load.',
      },
      {
        type: 'code',
        label: 'alt-text.html',
        language: 'html',
        source: `<img src="photo.jpg" alt="A smiling person wearing headphones">`,
        output: 'Displays the image with accessible alternative text attached (preview uses an inline SVG portrait offline).',
        explanation:
          'Write concise descriptions focused on what matters in the image; for purely decorative graphics, use an empty `alt=""` so screen readers skip them.',
        run: {
          mode: 'web',
          html: `<figure class="pic">
  <img
    width="120"
    height="120"
    alt="A smiling person wearing headphones"
    src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='12' fill='%23eef4ff'/%3E%3Ccircle cx='60' cy='50' r='22' fill='%23fde68a' stroke='%231e293b' stroke-width='2'/%3E%3Cpath d='M36 52 a24 24 0 0 1 48 0' fill='none' stroke='%232563eb' stroke-width='6'/%3E%3Crect x='30' y='46' width='10' height='20' rx='4' fill='%232563eb'/%3E%3Crect x='80' y='46' width='10' height='20' rx='4' fill='%232563eb'/%3E%3Ccircle cx='52' cy='48' r='2.5' fill='%231e293b'/%3E%3Ccircle cx='68' cy='48' r='2.5' fill='%231e293b'/%3E%3Cpath d='M51 58 q9 8 18 0' fill='none' stroke='%231e293b' stroke-width='2.5' stroke-linecap='round'/%3E%3Crect x='36' y='80' width='48' height='28' rx='10' fill='%232563eb'/%3E%3C/svg%3E"
  >
  <figcaption>alt="A smiling person wearing headphones"</figcaption>
</figure>`,
          css: `.pic { margin: 0; display: inline-flex; flex-direction: column; align-items: center; gap: 6px; }
figcaption { font-size: 12px; color: #475569; font-family: monospace; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '5. Stick to Lowercase Tags and Attributes' },
      {
        type: 'p',
        text: 'Even though HTML parsing is case-insensitive, the universal convention is **lowercase** tag names and attribute names for consistency and quick scanning.',
      },
      {
        type: 'code',
        label: 'lowercase.html',
        language: 'html',
        source: `<!-- Good -->
<input type="text" placeholder="Your name">

<!-- Avoid -->
<INPUT TYPE="TEXT" PLACEHOLDER="Your name">`,
        output: 'Both inputs behave identically in browsers, though lowercase matches modern style guides and formatters.',
        explanation:
          'Lowercase markup also aligns cleanly with JSX, XML tooling, and code formatters like Prettier.',
        run: {
          mode: 'web',
          html: `<div class="stack">
  <label>Consistent lowercase: <input type="text" placeholder="Your name"></label>
  <label>Uppercase (avoid): <INPUT TYPE="TEXT" PLACEHOLDER="Your name"></label>
</div>`,
          css: `.stack { display: flex; flex-direction: column; gap: 8px; font-size: 14px; }
input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '6. Group and Label Major Sections' },
      {
        type: 'p',
        text: 'Keep long documents easy to navigate by grouping related blocks with blank lines and brief section divider comments.',
      },
      {
        type: 'code',
        label: 'organized.html',
        language: 'html',
        source: `<!-- Navigation -->
<nav>
  <a href="#home">Home</a> | <a href="#about">About</a>
</nav>

<!-- Main Content -->
<main id="home">
  <h2>Welcome</h2>
  <p>Clean spacing helps you spot page regions immediately.</p>
</main>`,
        output: 'Renders the navigation bar followed by the main welcome block; comments stay invisible.',
        explanation:
          'Short HTML comments (`<!-- ... -->`) appear only in source code and never render inside the visible page.',
        run: {
          mode: 'web',
          html: `<!-- Navigation -->
<nav>
  <a href="#home">Home</a> | <a href="#about">About</a>
</nav>

<!-- Main Content -->
<main id="home">
  <h2>Welcome</h2>
  <p>Clean spacing helps you spot page regions immediately.</p>
</main>`,
          css: `nav { padding: 8px 10px; background: #f1f5f9; border-radius: 6px; margin-bottom: 8px; }
h2, p { margin: 4px 0; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '7. Keep Styles Out of HTML Tags' },
      {
        type: 'p',
        text: 'Avoid scattering inline **`style="..."`** attributes across elements. Use semantic class names and place visual rules inside external CSS files so updating your theme takes one edit instead of fifty.',
      },
      {
        type: 'code',
        label: 'classes-over-inline.html',
        language: 'html',
        source: `<!-- Avoid -->
<p style="color: red;">Alert text</p>

<!-- Prefer -->
<p class="alert-text">Alert text</p>`,
        output: 'Both paragraphs display red alert text, while the second keeps styling separated cleanly in CSS.',
        explanation:
          'External stylesheets cache cleanly across pages, keep HTML focused on structure, and make responsive media queries possible.',
        run: {
          mode: 'web',
          html: `<!-- Avoid -->
<p style="color: #b91c1c;">Inline style (harder to maintain)</p>

<!-- Prefer -->
<p class="alert-text">CSS class (reusable &amp; clean)</p>`,
          css: `.alert-text { color: #b91c1c; font-weight: 600; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '8. Validate Your Markup' },
      {
        type: 'p',
        text: 'Run finished pages through the **W3C HTML Validator** to catch silent mistakes — unclosed tags, duplicate `id` attributes, missing `alt` text, missing `lang`, or invalid nesting.',
      },
      {
        type: 'code',
        label: 'valid-doc.html',
        language: 'html',
        source: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Valid HTML5 Page</title>
  </head>
  <body>
    <h1>Hello!</h1>
  </body>
</html>`,
        output: 'Minimal valid HTML5 document that passes validation with zero errors or warnings.',
        explanation:
          'Notice all four validator favorites are present: `<!DOCTYPE html>`, `lang="en"`, `<meta charset="UTF-8">`, and `<title>`.',
        run: {
          mode: 'web',
          html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <title>Valid HTML5 Page</title>
  </head>
  <body>
    <h1>Hello!</h1>
    <p>Includes DOCTYPE, lang, charset, and title.</p>
  </body>
</html>`,
          css: `body { font-family: system-ui, sans-serif; padding: 14px; margin: 0; }
h1 { margin: 0 0 6px; color: #059669; }`,
          defaultTab: 'html',
        },
      },
      { type: 'h3', text: '9. Keep File Names Simple and Predictable' },
      {
        type: 'p',
        text: 'Use **lowercase letters**, **hyphens** instead of spaces, and avoid punctuation or special characters. Servers running Linux are case-sensitive, so `About.html` and `about.html` are treated as two completely different files.',
      },
      {
        type: 'code',
        label: 'filenames.txt',
        language: 'text',
        source: `✔ about-us.html
✔ contact-form.html
✘ About Us!.html
✘ My Page (Final) 2.html`,
        output: 'Filename convention check: lowercase kebab-case URLs avoid %20 spaces and broken links on Linux servers.',
        explanation:
          'Spaces turn into ugly `%20` sequences in URLs, and uppercase letters frequently cause 404 errors when moving from Windows/macOS to Linux web hosts.',
      },
      { type: 'h3', text: '10. Comment Purposefully (Not Every Line)' },
      {
        type: 'p',
        text: 'Use short comments to label major regions or explain *why* a workaround exists — skip stating the obvious (like `<!-- paragraph -->` above a `<p>` tag).',
      },
      {
        type: 'code',
        label: 'comments.html',
        language: 'html',
        source: `<!-- Contact Form: posts to /api/contact -->
<form>
  <label for="c-name">Name:</label>
  <input id="c-name" name="name" type="text">
</form>`,
        output: 'Displays a simple labeled name input; the explanatory comment stays hidden in page source.',
        explanation:
          'Good comments clarify intent and context for your future self and teammates.',
        run: {
          mode: 'web',
          html: `<!-- Contact Form: posts to /api/contact -->
<form class="box">
  <label for="c-name">Name:</label>
  <input id="c-name" name="name" type="text" placeholder="Enter name">
</form>`,
          css: `.box { display: flex; align-items: center; gap: 8px; }
input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }`,
          defaultTab: 'html',
        },
      },
      {
        type: 'note',
        label: 'Why It Pays Off',
        text: 'Clean HTML is dramatically easier to read, style, debug, validate, and scale as your site grows from one page to dozens.',
      },
    ],
    mistakes: [
      {
        wrong: `<DIV>
  <IMG SRC="Team Photo!.JPG">
  <P STYLE="color:red">Welcome
</DIV>`,
        right: `<section>
  <img src="team-photo.jpg" alt="Our engineering team smiling together">
  <p class="welcome-text">Welcome</p>
</section>`,
        why: 'Fixes five issues at once: lowercase tags, semantic landmark instead of `<div>`, kebab-case filename, descriptive `alt` text, external CSS class, and explicit closing `</p>`.',
        language: 'html',
      },
    ],
    bestPractices: [
      'Format HTML consistently with 2-space indentation and lowercase tags/attributes.',
      'Close every paired tag explicitly, attach meaningful `alt` text to images, and separate styling into CSS classes.',
      'Stick to lowercase, hyphenated filenames (`about-us.html`) so links never break across operating systems.',
      'Validate every major page with the W3C HTML Validator before publishing.',
    ],
    practice: [
      {
        title: 'Clean Up Messy HTML Markup',
        prompt:
          'Fix all bad habits in this snippet: `<DIV><P STYLE="color: blue;">Learn HTML<IMG SRC="My Banner!.png"><A HREF="About Us!.html">About</A></DIV>`.',
        hint: 'Use lowercase tags, semantic `<main>`, CSS class instead of `style`, closed `<p>`, descriptive `alt`, and kebab-case filenames.',
        solution: `<main>
  <p class="intro-text">Learn HTML</p>
  <img src="my-banner.png" alt="Banner for the HTML learning guide">
  <a href="about-us.html">About</a>
</main>`,
        language: 'html',
      },
    ],
    quiz: [
      {
        question: 'Which filename follows HTML and web hosting best practices?',
        options: ['About Us!.html', 'My%20Page.HTML', 'about-us.html', 'Contact Form (Final).html'],
        correct: 2,
        explanation: 'Lowercase letters with hyphens (`about-us.html`) avoid `%20` URL encoding and case-sensitivity bugs on Linux servers.',
      },
      {
        question: 'Why should you generally avoid inline style="..." attributes in HTML?',
        options: [
          'Browsers ignore inline styles in HTML5.',
          'External CSS classes keep styling reusable, cacheable, and easier to maintain across pages.',
          'Inline styles make text invisible to screen readers.',
          'They prevent forms from submitting.',
        ],
        correct: 1,
        explanation: 'Keeping styles in CSS files separates structure from presentation so design updates apply everywhere cleanly.',
      },
    ],
    revisionNotes: [
      'Use 2-space indentation, lowercase tags/attributes, and explicit closing tags for paired elements.',
      'Favor semantic tags (`<header>`, `<main>`, `<footer>`) and always add helpful `alt` text to images.',
      'Put visual styles in CSS classes instead of repeating inline `style="..."` attributes.',
      'Name files in lowercase kebab-case (`about-us.html`), comment sections concisely, and run the W3C HTML Validator.',
    ],
    sandbox: {
      title: 'Clean Semantic HTML Example',
      description: 'Review indentation, comments, semantic landmarks, accessible form labels, and class-based CSS working together.',
      mode: 'web',
      html: `<!-- Header -->
<header>
  <h1>Clean HTML Guide</h1>
</header>

<!-- Navigation -->
<nav>
  <a href="#intro">Intro</a> |
  <a href="#signup">Contact</a>
</nav>

<!-- Main Content -->
<main id="intro">
  <p class="highlight">Styled with a CSS class instead of inline styles!</p>
  <ul>
    <li>Consistent indentation</li>
    <li>Lowercase tags &amp; closed pairs</li>
    <li>Meaningful semantic landmarks</li>
  </ul>
</main>

<!-- Contact Form -->
<form id="signup" class="contact-form">
  <label for="visitor">Your name:</label>
  <input id="visitor" name="visitor" type="text" placeholder="Enter your name" required>
  <button type="submit">Send</button>
</form>`,
      css: `header { padding: 10px 12px; background: #eef4ff; border: 1px solid #cbd5e1; border-radius: 6px; }
header h1 { margin: 0; font-size: 20px; }
nav { margin: 8px 0; font-size: 14px; }
nav a { color: #2563eb; }
.highlight { color: #b91c1c; font-weight: 600; }
.contact-form { margin-top: 12px; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 6px; }
button { padding: 7px 12px; border: none; border-radius: 6px; background: #2563eb; color: #fff; font-weight: 600; cursor: pointer; }`,
      defaultTab: 'html',
    },
  },
]

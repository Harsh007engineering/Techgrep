import type { Lesson } from '../../src/types'

export const days26to34: Lesson[] = [
  {
    day: 26,
    title: 'Forms, Validation & Accessible Feedback',
    kind: 'Concept',
    topics: [
      'submit event on <form>',
      'preventDefault() vs stopPropagation()',
      'FormData & form.elements',
      'Strict numeric parsing',
      'aria-invalid & live <output>',
    ],
    minutes: 30,
    overview:
      "Forms are the primary way people hand real data to your application—signing up, filtering results, booking seats, or saving settings. Naive forms listen to button clicks, silently turn broken numbers like `'12px'` or `''` into misleading integers, and hide error messages from keyboard and screen-reader users. In this lesson you will wire the `<form>` `submit` event properly, distinguish `preventDefault()` from `stopPropagation()`, read values cleanly with `FormData` and `form.elements`, parse numbers strictly without the `parseInt()` trap, and announce accessible feedback with `aria-invalid` and `<output aria-live=\"polite\">`.",
    objectives: [
      'Handle form submissions on the `<form>` `submit` event so clicks, Enter presses, and assistive tech all trigger one code path.',
      'Explain the exact difference between `event.preventDefault()` and `event.stopPropagation()` and know when each is appropriate.',
      'Read single, grouped, and trimmed values safely using `FormData` and `form.elements`, and validate integers with `Number()` plus `Number.isInteger()`.',
      'Wire accessible validation feedback by clearing stale errors, toggling `aria-invalid`, focusing the first invalid control, and announcing updates inside `<output aria-live=\"polite\">`.',
    ],
    prerequisites: 'Day 24–25 DOM selection, event listeners, and event delegation',
    sections: [
      {
        heading: 'Listen to `submit` on `<form>`, Not Button `click`',
        body: [
          "Think of a `<form>` like a receptionist desk holding a paper clipboard. A visitor can hand over that clipboard by clicking the Submit button, pressing Enter while typing in a text box, or triggering a submit command from a screen reader or mobile keyboard. If you attach your listener to the button's `click` event, pressing Enter inside a field can bypass your JavaScript completely or trigger unexpected behavior in older patterns.",
          "Attaching a single `submit` listener to the `<form>` element catches every submission path in one place. By default, when a form submits, the browser builds a query string (or POST body) and navigates away—reloading the page like a traditional HTML form from the 1990s. Calling `event.preventDefault()` tells the browser, 'Do not perform that built-in navigation; my JavaScript will validate and handle this submission right here.'",
          "Beginners often confuse `event.preventDefault()` with `event.stopPropagation()`. They control completely different mechanisms. `preventDefault()` cancels the browser's built-in default action (like reloading the page on form submit or following a link on `<a>`). `stopPropagation()` stops the event from bubbling upward to parent listeners (like muting an intercom so the building manager upstairs never hears it). On a form submit, you almost always want `preventDefault()`—and you rarely want `stopPropagation()`, because parent analytics or modal handlers may legitimately listen for bubbling events.",
        ],
        code: {
          label: 'Handling submit on <form> with novalidate',
          language: 'js',
          source: `const form = document.querySelector('#booking-form')

// Optional novalidate attribute on <form> lets us show
// consistent inline errors while keeping semantic HTML types.
form.addEventListener('submit', (event) => {
  event.preventDefault() // stops page reload / navigation

  const submitter = event.submitter
  console.log('Submitted via:', submitter ? submitter.textContent.trim() : 'Enter key')
})`,
          explanation:
            "Notice how `event.submitter` even tells you which button initiated the submit when a form has multiple submit buttons (such as 'Save Draft' and 'Publish'). We call `event.preventDefault()` right at the top so an accidental runtime error later in the handler cannot fall through to a jarring page reload.",
          output: 'Submitted via: Reserve seats',
        },
        table: {
          columns: ['Method', 'What it stops', 'Common use case', 'Does it block the other?'],
          rows: [
            ['`event.preventDefault()`', 'Browser default behavior (reload, link follow, checkbox toggle)', 'Handling `<form>` submit with JS', 'No — event still bubbles upward'],
            ['`event.stopPropagation()`', 'Event bubbling to ancestor DOM elements', 'Preventing a card click when clicking an inner delete button', 'No — browser default still runs'],
          ],
        },
      },
      {
        heading: 'Reading Values Cleanly with `FormData` and `form.elements`',
        body: [
          "Once the `submit` event fires, you need the user's input without manually scattering half a dozen `document.querySelector('#...')` calls across your handler. The browser gives you two built-in tools: `new FormData(form)` and `form.elements`.",
          "`new FormData(form)` reads every successful control that has a `name` attribute—inputs, selects, textareas, and checked checkboxes or radio buttons—and packs them into a clean key/value collection. It shines when you want all submitted data as a batch. Two rules catch beginners off guard: first, disabled inputs and inputs without a `name` attribute are excluded automatically; second, an **unchecked** checkbox is omitted completely, while a checkbox group sharing the same `name` produces multiple values that require `data.getAll('topics')` instead of `data.get('topics')`.",
          "`form.elements` gives you live references to the DOM controls themselves by `name` or index—for example `form.elements.namedItem('email')`. That makes `form.elements` ideal when you need to toggle `aria-invalid`, read a checkbox's `.checked` boolean directly, or call `.focus()` on the first invalid field.",
        ],
        code: {
          label: 'Combining FormData and form.elements',
          language: 'js',
          source: `function readBookingForm(form) {
  const data = new FormData(form)

  // Text values from FormData are strings (or null if missing).
  const fullName = String(data.get('fullName') ?? '').trim()
  const email = String(data.get('email') ?? '').trim()
  const seatsRaw = String(data.get('seats') ?? '').trim()

  // Checkbox groups need getAll() so duplicate names are kept.
  const topics = data.getAll('topic').map(String)

  // Single boolean checkbox: FormData omits it when unchecked.
  const updates = data.has('updates')

  return { fullName, email, seatsRaw, topics, updates }
}`,
          explanation:
            "Converting `data.get(...)` with `String(... ?? '').trim()` ensures leading and trailing spaces never fool a required-field check like `'   '`. Using `data.getAll('topic')` preserves every selected topic checkbox instead of silently keeping only the first one.",
        },
        points: [
          'Always give every form control a `name` attribute if you expect `FormData` to collect it.',
          'Avoid blindly doing `Object.fromEntries(new FormData(form))` when a checkbox group shares a `name`, because duplicate keys overwrite earlier selections.',
          'Keep `form.elements.namedItem(fieldName)` handy for focusing invalid inputs and updating ARIA attributes.',
        ],
      },
      {
        heading: 'Strict Numeric Parsing: `Number()` + `Number.isInteger()` vs `parseInt()`',
        body: [
          "Every text input and even `<input type=\"number\">` returns a **string** in JavaScript—for example `'4'`, `'3.5'`, `'4px'`, or `''`. Converting that string to a number with `parseInt()` looks friendly, yet it hides dangerous partial-parsing bugs. `parseInt('12px', 10)` happily strips `'px'` and returns `12`. `parseInt('3.9', 10)` silently chops off the decimal and returns `3`. In a ticket-checkout or inventory form, silently guessing what the user meant causes real financial or data mistakes.",
          "Calling `Number(raw)` is much stricter—it returns `NaN` for `'12px'` and preserves `3.5` as `3.5`—but it still has one classic trap: `Number('')` and `Number('   ')` both evaluate to `0`! If `0` happens to be an allowed minimum, a blank field would sneak right past validation.",
          "The rock-solid recipe takes three short checks: verify the trimmed string is non-empty (`raw.trim() !== ''`), convert with `Number(raw)`, and test with `Number.isInteger(value)` (or `Number.isFinite(value)` for decimals) before checking your minimum and maximum bounds. Think of it like a strict passport scanner: if there is coffee spilled on the ID or a blank page, it rejects the page immediately instead of guessing your age.",
        ],
        code: {
          label: 'Strict whole-number parser helper',
          language: 'js',
          source: `function parseStrictInt(raw, min, max) {
  const cleaned = String(raw ?? '').trim()
  if (cleaned === '') {
    return { ok: false, error: 'Please enter a whole number.' }
  }

  const value = Number(cleaned)
  if (!Number.isInteger(value)) {
    return { ok: false, error: 'Use digits only—no decimals or letters.' }
  }
  if (value < min || value > max) {
    return { ok: false, error: 'Enter a number from ' + min + ' to ' + max + '.' }
  }

  return { ok: true, value }
}

console.log(parseStrictInt('  ', 1, 10))    // rejected (empty)
console.log(parseStrictInt('4px', 1, 10))   // rejected (NaN)
console.log(parseStrictInt('2.5', 1, 10))   // rejected (not integer)
console.log(parseStrictInt('4', 1, 10))     // { ok: true, value: 4 }`,
          explanation:
            "Notice we also guard against `Infinity`, `NaN`, and floats in a single call because `Number.isInteger()` returns `false` for all three (`NaN`, `Infinity`, and `2.5`). Checking `cleaned === ''` first blocks the `Number('') === 0` loophole.",
          output: `{ ok: false, error: 'Please enter a whole number.' }
{ ok: false, error: 'Use digits only—no decimals or letters.' }
{ ok: false, error: 'Use digits only—no decimals or letters.' }
{ ok: true, value: 4 }`,
        },
        table: {
          columns: ['Input string `raw`', '`parseInt(raw, 10)`', '`Number(raw)`', '`parseStrictInt(raw, 1, 10)`'],
          rows: [
            ["`''` (empty)", '`NaN`', '`0` (trap!)', '`{ ok: false }`'],
            ["`'   '` (spaces)", '`NaN`', '`0` (trap!)', '`{ ok: false }`'],
            ["`'4abc'`", '`4` (trap!)', '`NaN`', '`{ ok: false }`'],
            ["`'3.9'`", '`3` (truncated!)', '`3.9`', '`{ ok: false }`'],
            ["`'7'`", '`7`', '`7`', '`{ ok: true, value: 7 }`'],
          ],
        },
      },
      {
        heading: 'Accessible Feedback with `aria-invalid` and `<output aria-live=\"polite\">`',
        body: [
          "Turning an input border red helps sighted mouse users, yet leaves screen-reader and keyboard users completely in the dark. Accessible forms communicate state programmatically so every person understands which field failed, why it failed, and when submission succeeds.",
          "First, reset previous errors at the start of every validation pass so fixed fields never leave ghost error text behind. For each invalid field, set `input.setAttribute('aria-invalid', 'true')` and populate its linked error element (connected via `aria-describedby=\"seats-error\"`). For valid fields, remove `aria-invalid` (or set it to `'false'`) and clear the error text. When at least one field fails, move focus directly to the **first** invalid control with `.focus()` so keyboard users land right where they need to type.",
          "Second, place a semantic `<output aria-live=\"polite\"></output>` element inside the form for summary messages—such as `'Please fix 2 errors before submitting.'` or `'Reserved 3 seats for Maya Lin.'` Because `aria-live=\"polite\"` tells assistive technology to wait until the user finishes their current action before speaking, it announces updates clearly without jarring interruptions. Pairing `role=\"status\"` is redundant on `<output>` in modern browsers because `<output>` already implies a polite live region, though adding `aria-live=\"polite\"` explicitly guarantees broad support.",
        ],
        code: {
          label: 'Syncing aria-invalid, focus, and live <output>',
          language: 'js',
          source: `function setFieldError(form, fieldName, message) {
  const input = form.elements.namedItem(fieldName)
  const errorEl = form.querySelector('#' + fieldName + '-error')

  if (message) {
    input.setAttribute('aria-invalid', 'true')
    errorEl.textContent = message
  } else {
    input.removeAttribute('aria-invalid')
    errorEl.textContent = ''
  }
}

function announce(outputEl, message, isError = false) {
  outputEl.dataset.state = isError ? 'error' : 'success'
  // Setting textContent notifies screen readers via aria-live="polite".
  outputEl.textContent = message
}`,
          explanation:
            "Every call uses `textContent` instead of `innerHTML` so user names or dynamic text can never inject HTML. Clearing `errorEl.textContent = ''` and removing `aria-invalid` guarantees visual styles (`[aria-invalid=\"true\"]`) and screen-reader state stay perfectly synchronized.",
        },
        points: [
          'Link each error paragraph to its input via `aria-describedby=\"field-error\"` so screen readers read the hint on focus.',
          'Always move focus to the first invalid field after a failed submit, never leave the user hunting down the page.',
          'Use `aria-live=\"polite\"` on `<output>` for normal validation summaries and success messages; reserve `assertive` only for urgent system interruptions.',
        ],
      },
    ],
    workedExample: {
      title: 'Accessible Workshop Registration Form',
      scenario:
        "You are building a signup form for a free frontend workshop. Users enter their full name, email address, and number of seats (whole number from 1 to 10). The form must accept Enter-key submissions, reject `'2.5'`, `'3abc'`, or blank seats, highlight invalid fields for screen readers, focus the first error, and announce a summary in `<output aria-live=\"polite\">`.",
      steps: [
        {
          label: 'Write semantic HTML with linked error slots and `<output>`',
          detail:
            "Give each control a matching `id`, `name`, `<label for>`, and `aria-describedby` pointing to a small inline error element. Add `novalidate` so your JS controls validation consistently, plus `<output id=\"form-status\" aria-live=\"polite\"></output>`.",
          language: 'html',
          code: `<form id="workshop-form" novalidate>
  <label for="fullName">Full name</label>
  <input id="fullName" name="fullName" type="text" aria-describedby="fullName-error" />
  <p id="fullName-error" class="field-error"></p>

  <label for="email">Email</label>
  <input id="email" name="email" type="email" aria-describedby="email-error" />
  <p id="email-error" class="field-error"></p>

  <label for="seats">Seats (1–10)</label>
  <input id="seats" name="seats" type="text" inputmode="numeric" aria-describedby="seats-error" />
  <p id="seats-error" class="field-error"></p>

  <button type="submit">Reserve seats</button>
  <output id="form-status" aria-live="polite"></output>
</form>`,
        },
        {
          label: 'Collect and validate every field into an `errors` object',
          detail:
            "Read all fields once with `new FormData(form)` so every error displays together on a single submit rather than forcing users to play whack-a-mole one field at a time.",
        },
        {
          label: 'Clear stale state, apply new `aria-invalid` flags, and focus the first invalid field',
          detail:
            "Loop over the known field names (`['fullName', 'email', 'seats']`). Pass `errors[name] ?? ''` to `setFieldError` so previously fixed fields immediately lose `aria-invalid` and old text.",
        },
        {
          label: 'Announce result inside `<output>`',
          detail:
            "If errors exist, announce the count and focus the first invalid input. Otherwise announce the confirmation summary and reset the form cleanly.",
        },
      ],
      solution: {
        label: 'Complete workshop-form.js',
        language: 'js',
        source: `const form = document.querySelector('#workshop-form')
const statusOut = document.querySelector('#form-status')
const FIELDS = ['fullName', 'email', 'seats']

function parseStrictInt(raw, min, max) {
  const cleaned = String(raw ?? '').trim()
  if (cleaned === '') return { ok: false, error: 'Enter how many seats you need.' }
  const value = Number(cleaned)
  if (!Number.isInteger(value)) return { ok: false, error: 'Enter a whole number only.' }
  if (value < min || value > max) return { ok: false, error: 'Choose between ' + min + ' and ' + max + ' seats.' }
  return { ok: true, value }
}

function validate(formEl) {
  const data = new FormData(formEl)
  const fullName = String(data.get('fullName') ?? '').trim()
  const email = String(data.get('email') ?? '').trim()
  const seatResult = parseStrictInt(data.get('seats'), 1, 10)
  const errors = {}

  if (fullName.length < 2) errors.fullName = 'Please enter your full name.'
  if (!email.includes('@') || !email.includes('.')) errors.email = 'Enter a valid email address.'
  if (!seatResult.ok) errors.seats = seatResult.error

  return { errors, values: { fullName, email, seats: seatResult.ok ? seatResult.value : null } }
}

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const { errors, values } = validate(form)

  let firstInvalid = null
  for (const name of FIELDS) {
    const input = form.elements.namedItem(name)
    const errorEl = form.querySelector('#' + name + '-error')
    const message = errors[name] ?? ''

    if (message) {
      input.setAttribute('aria-invalid', 'true')
      errorEl.textContent = message
      if (!firstInvalid) firstInvalid = input
    } else {
      input.removeAttribute('aria-invalid')
      errorEl.textContent = ''
    }
  }

  if (firstInvalid) {
    const count = Object.keys(errors).length
    statusOut.textContent = 'Please fix ' + count + (count === 1 ? ' error' : ' errors') + ' before submitting.'
    firstInvalid.focus()
    return
  }

  statusOut.textContent = 'Reserved ' + values.seats + ' seat(s) for ' + values.fullName + '.'
  form.reset()
})`,
      },
      result:
        "Submitting `fullName: 'A'`, `email: 'maya'`, and `seats: '2.5'` prevents navigation, marks all three inputs with `aria-invalid=\"true\"`, fills all three error messages, announces `'Please fix 3 errors before submitting.'`, and focuses `#fullName`. Fixing the values and pressing Enter clears every error and announces `'Reserved 3 seat(s) for Maya Lin.'`",
    },
    mistakes: [
      {
        title: 'Attaching validation to the submit button `click` event',
        why: 'Pressing Enter inside a text input submits the `<form>` directly without firing a mouse click on some buttons or forms with multiple controls.',
        language: 'js',
        wrong: `document.querySelector('#submit-btn').addEventListener('click', (e) => {
  e.preventDefault()
  validateForm()
})`,
        right: `document.querySelector('#workshop-form').addEventListener('submit', (e) => {
  e.preventDefault()
  validateForm()
})`,
        fix: 'Always attach submission handling to the `submit` event on the `<form>` element itself.',
      },
      {
        title: 'Using `parseInt()` or bare `Number()` on user-entered numbers',
        why: "`parseInt('4px', 10)` accepts garbage characters and `parseInt('2.9', 10)` truncates decimals, while `Number('')` quietly turns a blank input into `0`.",
        language: 'js',
        wrong: `const seats = parseInt(data.get('seats'), 10)
if (seats < 0 || seats > 10) showError('Invalid seats')`,
        right: `const raw = String(data.get('seats') ?? '').trim()
const seats = raw === '' ? NaN : Number(raw)
if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
  showError('Enter a whole number from 1 to 10.')
}`,
        fix: 'Trim first, reject empty strings explicitly, convert with `Number()`, and check `Number.isInteger()` plus range bounds.',
      },
      {
        title: 'Calling `stopPropagation()` instead of `preventDefault()`',
        why: '`stopPropagation()` only stops bubbling to parent elements; the browser still reloads the page when the form submits.',
        language: 'js',
        wrong: `form.addEventListener('submit', (event) => {
  event.stopPropagation() // Page STILL reloads!
  saveBooking()
})`,
        right: `form.addEventListener('submit', (event) => {
  event.preventDefault() // Stops native page reload
  saveBooking()
})`,
        fix: 'Call `event.preventDefault()` to cancel native form navigation, and reserve `stopPropagation()` strictly for blocking ancestor listeners.',
      },
    ],
    recap: [
      'Always handle submission on the `<form>` `submit` event so mouse clicks, Enter presses, and assistive tech share one code path.',
      '`event.preventDefault()` cancels the browser default action (page reload); `event.stopPropagation()` only stops bubbling to parent listeners.',
      'Use `new FormData(form)` (and `.getAll()` for multi-checkbox groups) to collect values cleanly, and `form.elements` when you need DOM controls.',
      'Avoid `parseInt()` and unchecked `Number(\'\')`: trim first, reject empty strings, convert with `Number()`, and verify `Number.isInteger()`.',
      'Reset stale errors on every check, toggle `aria-invalid`, focus the first invalid field, and announce feedback via `<output aria-live=\"polite\">`.',
    ],
    tasks: [
      {
        title: 'Build a Validated Expense Entry Form',
        prompt:
          'Create a small expense form with Description (min 3 characters), Quantity (whole number 1–50), Category (`<select>`), and an optional Reimbursable checkbox. Show accessible inline errors and a live summary.',
        steps: [
          'Write semantic HTML with `<form id="expense-form" novalidate>`, explicit `<label for>`, `aria-describedby` error elements, and `<output aria-live="polite">`.',
          'Handle `submit` on `#expense-form`, call `event.preventDefault()`, and read values with `new FormData(form)`.',
          'Validate Quantity using the strict trim -> `Number()` -> `Number.isInteger()` -> range check helper.',
          'Clear old errors before setting `aria-invalid`, focus the first invalid input on failure, and announce a summary including whether Reimbursable is checked.',
        ],
        expected:
          "Entering `'3abc'`, `'2.5'`, or blank Quantity shows an inline error linked via `aria-invalid=\"true\"` and moves focus to Quantity. Valid input clears all errors and announces e.g. `'Logged 3x USB Cable (Hardware, reimbursable).'`",
        reference: {
          label: 'Reference expense-form.js',
          language: 'js',
          source: `const form = document.querySelector('#expense-form')
const statusOut = document.querySelector('#expense-status')

form.addEventListener('submit', (event) => {
  event.preventDefault()
  const data = new FormData(form)
  const desc = String(data.get('description') ?? '').trim()
  const qtyRaw = String(data.get('quantity') ?? '').trim()
  const category = String(data.get('category') ?? 'General')
  const reimbursable = data.has('reimbursable')

  const qty = qtyRaw === '' ? NaN : Number(qtyRaw)
  const errors = {}
  if (desc.length < 3) errors.description = 'Enter at least 3 characters.'
  if (!Number.isInteger(qty) || qty < 1 || qty > 50) errors.quantity = 'Enter a whole number from 1 to 50.'

  let firstInvalid = null
  for (const name of ['description', 'quantity']) {
    const input = form.elements.namedItem(name)
    const errEl = form.querySelector('#' + name + '-error')
    if (errors[name]) {
      input.setAttribute('aria-invalid', 'true')
      errEl.textContent = errors[name]
      if (!firstInvalid) firstInvalid = input
    } else {
      input.removeAttribute('aria-invalid')
      errEl.textContent = ''
    }
  }

  if (firstInvalid) {
    statusOut.textContent = 'Please fix the highlighted fields.'
    firstInvalid.focus()
    return
  }

  statusOut.textContent = 'Logged ' + qty + 'x ' + desc + ' (' + category + (reimbursable ? ', reimbursable' : '') + ').'
  form.reset()
})`,
          note: 'Notice `data.has(\'reimbursable\')` cleanly gives `true` or `false` without relying on the default `\'on\'` checkbox string.',
        },
      },
      {
        title: 'Clear Field Errors as the User Fixes Them',
        prompt:
          'Add an `input` event listener on the form (using delegation) so editing a field immediately clears its red `aria-invalid` marker while full validation still runs on `submit`.',
        steps: [
          'Listen for the bubbling `input` event on `#expense-form`.',
          'Check `event.target` has a `name` matching one of the error-tracked fields (`description` or `quantity`).',
          'Only if `event.target.getAttribute(\'aria-invalid\') === \'true\'`, remove `aria-invalid` and clear its `#<name>-error` element.',
          'Verify that pressing Submit again still catches invalid values.',
        ],
        expected:
          'Submitting an empty form highlights both fields; typing one character into Description immediately clears Description’s error while leaving Quantity’s error visible.',
      },
    ],
    questions: [
      {
        question: 'Why should form validation attach to the `submit` event on `<form>` rather than the `click` event on `<button type="submit">`?',
        options: [
          'Buttons cannot fire `click` events when inside a `<form>` element.',
          'Pressing Enter inside an input triggers `submit` on the `<form>`, ensuring every submission method runs through one handler.',
          'The `click` event does not allow calling `event.preventDefault()`.',
          '`FormData` only works when called inside a `click` handler.',
        ],
        correct: 1,
        explanation:
          'Users submit forms by clicking a button, pressing Enter in a field, or invoking assistive-tech commands. Listening to `submit` on the `<form>` handles all of them consistently in one place.',
      },
      {
        question: "What do `parseInt('4px', 10)` and `parseStrictInt('4px', 1, 10)` (checking non-empty, `Number()`, and `Number.isInteger()`) return?",
        options: [
          'Both return `NaN` because of the letters.',
          'Both return `4` after trimming the unit.',
          '`parseInt` returns `4`, whereas strict parsing returns `{ ok: false }` because `Number(\'4px\')` is `NaN`.',
          '`parseInt` throws a `SyntaxError`, whereas strict parsing returns `0`.',
        ],
        correct: 2,
        explanation:
          '`parseInt` stops reading at the first non-digit character and returns `4`, silently hiding invalid input. `Number(\'4px\')` yields `NaN`, so `Number.isInteger(NaN)` returns `false` and rejects it cleanly.',
      },
      {
        question: 'What happens if a `submit` handler calls `event.stopPropagation()` without calling `event.preventDefault()`?',
        options: [
          'The page reload is stopped, and parent listeners still run.',
          'Parent listeners are blocked from seeing the event, yet the browser still performs its default form navigation/reload.',
          'Both bubbling and the page reload are cancelled automatically.',
          'The browser throws a `TypeError` because `stopPropagation()` is only for `click` events.',
        ],
        correct: 1,
        explanation:
          '`stopPropagation()` only prevents the event from bubbling up to ancestor elements. Without `event.preventDefault()`, the browser still executes the default form submission and reloads or navigates away.',
      },
    ],
    xray: 'dom',
    xrayNote:
      'Watch the DOM X-ray trace how the `submit` event originates on `<form>`, updates `aria-invalid` attributes on individual controls, and writes fresh text into the live `<output>` node.',
    nextPreview:
      'Next in Day 27, we keep user choices alive across page reloads with `localStorage`, `sessionStorage`, versioned keys, runtime validation, and safe error handling.',
  },
  {
    day: 27,
    title: 'Browser Storage & Safe Client Persistence',
    kind: 'Concept',
    topics: [
      'localStorage vs sessionStorage vs cookies',
      'String-only API & JSON',
      'Versioned keys & runtime validation',
      'Quota & private-mode try/catch',
      'Why secrets never belong here',
    ],
    minutes: 28,
    overview:
      "Refreshing the browser wipes out every JavaScript variable in memory. When you want a user's chosen theme, draft filter, or collapsed sidebar state to stick around, you reach for browser storage. Yet raw storage is surprisingly fragile: it only stores strings, old data survives code deploys with outdated shapes, private browsing or full quotas throw exceptions, and any script on your page can read it. This lesson shows how to compare `localStorage`, `sessionStorage`, and cookies, store versioned JSON safely, validate parsed data before trusting it, and keep sensitive secrets strictly out of client-readable storage.",
    objectives: [
      'Choose correctly between `localStorage`, `sessionStorage`, and cookies based on lifetime, tab scope, size, and server visibility.',
      'Serialize and deserialize structured data with `JSON.stringify()` and `JSON.parse()` while avoiding string-coercion surprises like truthy `\'false\'`.',
      'Version storage keys (for example `prefs:v2`) and validate parsed JSON against explicit shape rules with safe fallback defaults.',
      'Guard storage access with `try/catch` for quota/privacy errors and explain why auth tokens or API secrets must never be stored blindly in `localStorage`.',
    ],
    prerequisites: 'Day 26 forms, validation habits, and JS objects/JSON fundamentals',
    sections: [
      {
        heading: 'Comparing `localStorage`, `sessionStorage`, and Cookies',
        body: [
          "Imagine three places you might leave a note in an office. `localStorage` is a locked desk drawer labeled by website origin (`protocol + host + port`): anything you put inside stays there across refreshes and browser restarts until your code or the user explicitly clears it. `sessionStorage` is a sticky note taped to a single browser tab: refreshing keeps the note, opening a second tab starts fresh, and closing the tab throws the note away.",
          "Cookies are different—think of a passport stamp carried on every trip across the border. The browser automatically attaches matching cookies to HTTP requests sent to the server, making them ideal for server-managed authentication sessions. Crucially, a server can mark a cookie `HttpOnly` so JavaScript cannot read it at all, shrinking the damage if malicious script ever executes on your page.",
          "All three storage APIs are scoped to an origin (`https://example.com` cannot read `https://other.com`, and even `http://` differs from `https://`). Neither `localStorage` nor `sessionStorage` is a database—they are small, synchronous key-value stores best suited for lightweight UI preferences, non-sensitive drafts, and cache hints.",
        ],
        table: {
          columns: ['Mechanism', 'Lifetime', 'Scope', 'Typical limit', 'Sent to server automatically?', 'Best used for'],
          rows: [
            ['`localStorage`', 'Persists until cleared', 'Same origin, shared across tabs', '~5 MB per origin', 'No', 'Theme, density, non-sensitive UI prefs'],
            ['`sessionStorage`', 'Current tab session only', 'Same origin, single tab only', '~5 MB per origin', 'No', 'Multi-step wizard draft inside one tab'],
            ['Cookies (`HttpOnly`)', 'Session or `Max-Age`/`Expires`', 'Domain/path rules', '~4 KB per cookie', 'Yes (on matching HTTP requests)', 'Auth session IDs set by the backend'],
          ],
        },
        code: {
          label: 'Basic CRUD methods shared by localStorage and sessionStorage',
          language: 'js',
          source: `// Both localStorage and sessionStorage share the exact same Storage API:
localStorage.setItem('sidebar:v1', 'collapsed')
const state = localStorage.getItem('sidebar:v1') // 'collapsed' (or null if missing)
console.log('Sidebar:', state)

localStorage.removeItem('sidebar:v1')
console.log('After remove:', localStorage.getItem('sidebar:v1')) // null`,
          explanation:
            "`getItem()` returns `null` when a key does not exist—never `undefined`. Avoid calling `localStorage.clear()` in feature code because it wipes unrelated keys owned by other features on the same origin; use `removeItem(key)` for targeted cleanup.",
          output: `Sidebar: collapsed
After remove: null`,
        },
      },
      {
        heading: 'The String-Only API & `JSON.stringify` / `JSON.parse`',
        body: [
          "Web Storage (`localStorage` and `sessionStorage`) only stores **strings** for both keys and values. If you pass a boolean, number, or object directly to `setItem()`, JavaScript quietly calls `String(value)` behind your back. Saving `{ theme: 'dark' }` turns into the useless string `'[object Object]'`. Worse, saving `false` turns into the string `'false'`—and in JavaScript, any non-empty string is **truthy**!",
          "To preserve booleans, numbers, arrays, and plain objects, convert values into JSON text with `JSON.stringify()` on write and turn them back into JavaScript values with `JSON.parse()` on read.",
          "Remember two JSON edge cases: `JSON.stringify()` silently drops object properties whose value is `undefined` or a function, and turns `Date` instances into ISO strings (which stay strings when parsed back). Always keep stored payloads as plain JSON-friendly data: strings, finite numbers, booleans, `null`, arrays, and plain objects.",
        ],
        code: {
          label: 'String coercion trap vs JSON round-trip',
          language: 'js',
          source: `// Raw storage always converts values to strings:
localStorage.setItem('compact', false)
const rawBool = localStorage.getItem('compact')
console.log(typeof rawBool, Boolean(rawBool)) // 'string', true!

// Round-tripping through JSON preserves types:
const prefs = { theme: 'dark', fontSize: 16, compact: false }
localStorage.setItem('prefs:v1', JSON.stringify(prefs))

const parsed = JSON.parse(localStorage.getItem('prefs:v1'))
console.log(typeof parsed.compact, parsed.compact, parsed.fontSize) // 'boolean', false, 16`,
          explanation:
            "With `JSON.stringify()`, `false` is written as the JSON text `'false'`, which `JSON.parse()` converts cleanly back into the boolean `false` instead of a truthy string.",
          output: `string true
boolean false 16`,
        },
        points: [
          'Every key and value inside `localStorage` is stored as a UTF-16 string.',
          'Remember `JSON.parse(null)` returns `null` rather than throwing—check `raw === null` explicitly before parsing.',
          '`JSON.stringify()` strips `undefined` and functions and converts `Date` values to ISO strings.',
        ],
      },
      {
        heading: 'Versioned Keys & Runtime Shape Validation',
        body: [
          "Code changes, yet users' browsers keep old `localStorage` entries for months. Suppose last month you stored `{ dark: true }` under the key `'prefs'`. Today your app expects `{ theme: 'dark', fontSize: 16 }`. Even worse, a user, browser extension, or manual DevTools edit might leave `'prefs'` holding `\"hello\"`, `[]`, `null`, or `{ theme: 'neon', fontSize: 'huge' }`.",
          "`JSON.parse()` only guarantees that the text is valid **JSON syntax**. It does **not** guarantee that the result has the shape, keys, or types your code expects. Wrapping `JSON.parse()` in `try/catch` stops a syntax crash, yet leaves `parsed.theme.toUpperCase()` crashing two lines later when `theme` is missing or not a string.",
          "Two habits prevent this completely. First, include a version suffix in every key—like `'prefs:v2'`—so breaking schema changes never collide with legacy entries (and optionally migrate from `'prefs:v1'` once, then delete `'prefs:v1'`). Second, run every parsed value through an explicit validator function that checks every field and falls back to clean default values if anything looks wrong.",
        ],
        code: {
          label: 'Explicit shape validator and safe defaults',
          language: 'js',
          source: `const DEFAULT_PREFS = { theme: 'system', fontSize: 16, sidebarOpen: true }
const ALLOWED_THEMES = ['light', 'dark', 'system']

function validatePrefs(value) {
  // Reject null, arrays, and primitives before inspecting properties.
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ...DEFAULT_PREFS }
  }

  const theme = ALLOWED_THEMES.includes(value.theme)
    ? value.theme
    : DEFAULT_PREFS.theme

  const fontSize =
    typeof value.fontSize === 'number' &&
    Number.isInteger(value.fontSize) &&
    value.fontSize >= 12 &&
    value.fontSize <= 24
      ? value.fontSize
      : DEFAULT_PREFS.fontSize

  const sidebarOpen =
    typeof value.sidebarOpen === 'boolean'
      ? value.sidebarOpen
      : DEFAULT_PREFS.sidebarOpen

  return { theme, fontSize, sidebarOpen }
}

console.log(validatePrefs({ theme: 'neon', fontSize: 'big', sidebarOpen: true }))`,
          explanation:
            "Notice how each field degrades gracefully instead of throwing away valid settings when one field is bad. Also remember `typeof null === 'object'` and `typeof [] === 'object'` in JavaScript, which is why we check `value !== null && !Array.isArray(value)` first.",
          output: `{ theme: 'system', fontSize: 16, sidebarOpen: true }`,
        },
      },
      {
        heading: 'Handling Quota Errors & Keeping Secrets Out of Storage',
        body: [
          "Accessing `localStorage` is not guaranteed to succeed. If a user blocks site storage in privacy settings, runs inside a restricted sandboxed iframe, or fills up the ~5 MB quota (often by caching large images or logs), calling `localStorage.getItem()` or `localStorage.setItem()` throws a synchronous exception such as `SecurityError` or `QuotaExceededError`. Always wrap reads and writes inside `try/catch` so your app keeps working in memory instead of showing a blank screen.",
          "Equally critical is knowing what **never** belongs in `localStorage` or `sessionStorage`. Anything stored there is readable by **every** line of JavaScript running on your origin—including third-party analytics widgets or an attacker's script injected via an XSS (cross-site scripting) bug. Because of that, never store passwords, raw API secret keys, credit card numbers, or sensitive long-lived auth tokens blindly in JS-readable Web Storage.",
          "For authentication in full-stack apps (which you will build in Phase 5), the backend sets an `HttpOnly`, `Secure`, `SameSite` cookie. The browser sends it automatically on requests without ever exposing the token string to JavaScript. Think of `localStorage` as a public bulletin board inside your app's room: great for display preferences, terrible for your house keys.",
        ],
        code: {
          label: 'Safe storage helper with try/catch error handling',
          language: 'js',
          source: `function safeSetJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch (err) {
    // Handles QuotaExceededError, SecurityError, or disabled storage.
    console.warn('Could not persist ' + key + ':', err.name)
    return false
  }
}

function safeGetJSON(key) {
  try {
    const raw = localStorage.getItem(key)
    if (raw === null) return null
    return JSON.parse(raw)
  } catch (err) {
    console.warn('Could not read ' + key + ':', err.name)
    return null
  }
}`,
          explanation:
            "Returning a boolean from `safeSetJSON` lets the caller decide whether to warn the user ('Settings applied for this session only') while keeping the in-memory app completely functional.",
        },
        points: [
          'Wrap **both** `getItem` and `setItem` in `try/catch`, because blocked storage throws even when reading.',
          'Never cache huge blobs or base64 images inside `localStorage`—use IndexedDB or server storage when you outgrow a few kilobytes.',
          'Never store passwords, API secrets, or sensitive bearer tokens in `localStorage` or `sessionStorage` where XSS can steal them.',
        ],
      },
    ],
    workedExample: {
      title: 'Versioned Reader Preferences Store with Migration',
      scenario:
        "Your documentation site previously saved `{ darkMode: true }` under `readerPrefs:v1`. Today you are shipping `readerPrefs:v2` with `{ theme: 'light' | 'dark' | 'system', fontSize: 12..24 }`. Build a safe loader that migrates v1 to v2 once, validates shape strictly, survives corrupt JSON or blocked storage, and exposes `loadPrefs()` and `savePrefs(next)`.",
      steps: [
        {
          label: 'Define versioned keys and defaults',
          detail:
            "Put `V1_KEY = 'readerPrefs:v1'`, `V2_KEY = 'readerPrefs:v2'`, and a frozen `DEFAULTS` object at the top of the module so every function uses one source of truth.",
        },
        {
          label: 'Write `safeRead` and `safeWrite` wrappers',
          detail:
            'Guard `localStorage` access and `JSON.parse()` with `try/catch` so privacy mode, full quota, or malformed JSON simply return `null` or `false`.',
        },
        {
          label: 'Migrate v1 once if v2 is absent',
          detail:
            "If `readerPrefs:v2` exists, validate and return it. Otherwise check `readerPrefs:v1`; if `darkMode` is a boolean, convert it to `theme: v1.darkMode ? 'dark' : 'light'`, validate, save under `readerPrefs:v2`, and remove `readerPrefs:v1`.",
        },
        {
          label: 'Always validate before returning or saving',
          detail:
            "Run `validatePrefs()` inside both `loadPrefs()` and `savePrefs()` so invalid data can never slip into storage either.",
        },
      ],
      solution: {
        label: 'Complete reader-prefs.js',
        language: 'js',
        source: `const V1_KEY = 'readerPrefs:v1'
const V2_KEY = 'readerPrefs:v2'
const THEMES = ['light', 'dark', 'system']
const DEFAULTS = Object.freeze({ theme: 'system', fontSize: 16 })

function validatePrefs(raw) {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { ...DEFAULTS }
  }
  const theme = THEMES.includes(raw.theme) ? raw.theme : DEFAULTS.theme
  const fontSize =
    typeof raw.fontSize === 'number' &&
    Number.isInteger(raw.fontSize) &&
    raw.fontSize >= 12 &&
    raw.fontSize <= 24
      ? raw.fontSize
      : DEFAULTS.fontSize
  return { theme, fontSize }
}

function safeReadJSON(key) {
  try {
    const text = localStorage.getItem(key)
    return text === null ? null : JSON.parse(text)
  } catch {
    return null
  }
}

function safeWriteJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function savePrefs(next) {
  const valid = validatePrefs(next)
  const ok = safeWriteJSON(V2_KEY, valid)
  return { ok, prefs: valid }
}

export function loadPrefs() {
  const v2 = safeReadJSON(V2_KEY)
  if (v2 !== null) return validatePrefs(v2)

  const v1 = safeReadJSON(V1_KEY)
  if (typeof v1 === 'object' && v1 !== null && typeof v1.darkMode === 'boolean') {
    const migrated = validatePrefs({
      theme: v1.darkMode ? 'dark' : 'light',
      fontSize: DEFAULTS.fontSize,
    })
    if (safeWriteJSON(V2_KEY, migrated)) {
      try {
        localStorage.removeItem(V1_KEY)
      } catch {
        // Ignore cleanup failure when storage is restricted.
      }
    }
    return migrated
  }

  return { ...DEFAULTS }
}`,
      },
      result:
        "Users with legacy `{ darkMode: true }` in `readerPrefs:v1` seamlessly receive `{ theme: 'dark', fontSize: 16 }` saved under `readerPrefs:v2` with `v1` deleted. Users with corrupted JSON (`'{bad'`) or blocked storage safely receive `{ theme: 'system', fontSize: 16 }` without any uncaught exception.",
    },
    mistakes: [
      {
        title: 'Saving objects without `JSON.stringify()` or treating `\'false\'` as falsy',
        why: 'Storage coerces every value to a string: objects become `\'[object Object]\'` and `false` becomes the non-empty truthy string `\'false\'`.',
        language: 'js',
        wrong: `localStorage.setItem('settings', { theme: 'dark' })
localStorage.setItem('showTips', false)
if (localStorage.getItem('showTips')) showTips()`,
        right: `localStorage.setItem('settings:v1', JSON.stringify({ theme: 'dark', showTips: false }))
const raw = localStorage.getItem('settings:v1')
const settings = raw ? JSON.parse(raw) : { theme: 'system', showTips: true }
if (settings.showTips) showTips()`,
        fix: 'Serialize structured values and booleans with `JSON.stringify()` and deserialize with `JSON.parse()` before branching.',
      },
      {
        title: 'Trusting `JSON.parse()` output without shape validation',
        why: '`JSON.parse()` accepts `null`, numbers, arrays, or outdated objects from older app versions—calling `.toLowerCase()` or reading nested keys throws later.',
        language: 'js',
        wrong: `const prefs = JSON.parse(localStorage.getItem('prefs') || '{}')
document.body.dataset.theme = prefs.theme.toLowerCase()`,
        right: `const raw = safeReadJSON('prefs:v2')
const prefs = validatePrefs(raw) // guarantees valid theme string
document.body.dataset.theme = prefs.theme`,
        fix: 'Run every parsed payload through an explicit validator returning safe defaults for missing or mistyped fields.',
      },
      {
        title: 'Storing auth tokens or API secrets in `localStorage` without `try/catch`',
        why: 'Any XSS script on the page can steal everything in `localStorage`, and blocked or full storage throws synchronous exceptions.',
        language: 'js',
        wrong: `localStorage.setItem('apiSecret', 'sk_live_example_123')
localStorage.setItem('jwt', serverToken)`,
        right: `// Keep auth sessions in server-set HttpOnly, Secure, SameSite cookies.
// Only persist harmless UI preferences in try/catch-wrapped storage:
safeWriteJSON('uiPrefs:v1', { theme: 'dark' })`,
        fix: 'Keep credentials in backend-managed `HttpOnly` cookies and reserve Web Storage strictly for non-sensitive UI state wrapped in `try/catch`.',
      },
    ],
    recap: [
      '`localStorage` persists across restarts per origin, `sessionStorage` lives only in one tab, and `HttpOnly` cookies travel automatically with HTTP requests.',
      'Web Storage is string-only: always serialize with `JSON.stringify()` and parse with `JSON.parse()` so objects and booleans survive intact.',
      'Version storage keys (for example `prefs:v2`) so schema updates never collide silently with older saved data.',
      '`JSON.parse()` only checks syntax, not data shape—validate every field explicitly and fall back to safe defaults.',
      'Wrap storage reads and writes in `try/catch` for quota/privacy errors, and never store passwords, API secrets, or sensitive tokens in JS-readable storage.',
    ],
    tasks: [
      {
        title: 'Create a Safe `filterPrefs:v2` Module',
        prompt:
          'Build a helper that saves and restores search filter preferences (`sort`: `newest` | `oldest` | `popular`, `perPage`: integer 10–50, `compact`: boolean) using `filterPrefs:v2`.',
        steps: [
          'Define `KEY = \'filterPrefs:v2\'` and a `DEFAULTS` object with valid initial values.',
          'Write `validateFilterPrefs(value)` rejecting `null`, arrays, bad `sort` strings, non-integer `perPage`, and non-boolean `compact`.',
          'Implement `loadFilterPrefs()` and `saveFilterPrefs(next)` using `try/catch` around `localStorage` and `JSON.parse`.',
          'Manually inject corrupt data in DevTools (`localStorage.setItem(\'filterPrefs:v2\', \'{oops\')` and `\'{\"sort\":\"random\",\"perPage\":\"20\",\"compact\":\"yes\"}\'`) and verify both return clean defaults.',
        ],
        expected:
          'Valid objects round-trip cleanly across reloads; corrupt JSON, wrong types, and out-of-range numbers fall back to defaults without console errors.',
        reference: {
          label: 'Reference filter-prefs.js',
          language: 'js',
          source: `const KEY = 'filterPrefs:v2'
const SORTS = ['newest', 'oldest', 'popular']
const DEFAULTS = Object.freeze({ sort: 'newest', perPage: 20, compact: false })

function validateFilterPrefs(val) {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) return { ...DEFAULTS }
  return {
    sort: SORTS.includes(val.sort) ? val.sort : DEFAULTS.sort,
    perPage:
      typeof val.perPage === 'number' && Number.isInteger(val.perPage) && val.perPage >= 10 && val.perPage <= 50
        ? val.perPage
        : DEFAULTS.perPage,
    compact: typeof val.compact === 'boolean' ? val.compact : DEFAULTS.compact,
  }
}

export function loadFilterPrefs() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw === null ? { ...DEFAULTS } : validateFilterPrefs(JSON.parse(raw))
  } catch {
    return { ...DEFAULTS }
  }
}

export function saveFilterPrefs(next) {
  const valid = validateFilterPrefs(next)
  try {
    localStorage.setItem(KEY, JSON.stringify(valid))
    return true
  } catch {
    return false
  }
}`,
          note: 'Notice that `perPage: "20"` (a string) fails `typeof val.perPage === "number"`, enforcing strict type safety at runtime.',
        },
      },
      {
        title: 'Observe Tab Isolation in `sessionStorage`',
        prompt:
          'Compare `localStorage` and `sessionStorage` directly in DevTools across two browser tabs on the same origin.',
        steps: [
          'In Tab 1 Console, save `localStorage.setItem(\'demo:local\', \'shared\')` and `sessionStorage.setItem(\'demo:tab\', \'only-tab-1\')`.',
          'Refresh Tab 1 and verify both keys are still present.',
          'Open Tab 2 to the same page and read both keys in the Console.',
          'Close Tab 1, reopen a new tab, and remove `demo:local` with `localStorage.removeItem(\'demo:local\')`.',
        ],
        expected:
          'Tab 2 sees `\'shared\'` from `localStorage` and `null` from `sessionStorage`, proving the difference in tab scope.',
      },
    ],
    questions: [
      {
        question: 'Which statement accurately compares `localStorage`, `sessionStorage`, and `HttpOnly` cookies?',
        options: [
          '`localStorage` is automatically sent with every HTTP request, while cookies stay strictly in the browser.',
          '`sessionStorage` persists across tabs and browser restarts, while `localStorage` clears on refresh.',
          '`localStorage` persists per origin across tabs, `sessionStorage` lasts for one tab session, and `HttpOnly` cookies are sent automatically on matching HTTP requests while hidden from JS.',
          'All three share a 5 MB per-key limit and cannot be cleared by the user.',
        ],
        correct: 2,
        explanation:
          'Both Web Storage APIs stay client-side and are readable by JS, differing in lifetime and tab scope. Cookies are small (~4 KB) and sent automatically on matching requests, and `HttpOnly` blocks JS access to protect session IDs.',
      },
      {
        question: 'Why is wrapping `JSON.parse(raw)` in `try/catch` still NOT enough before reading `prefs.theme`?',
        options: [
          '`JSON.parse()` refuses to parse objects that contain booleans.',
          '`JSON.parse()` only verifies valid JSON syntax; values like `null`, `[]`, or `{ theme: 42 }` still parse without throwing and break downstream assumptions.',
          '`JSON.parse()` always converts numbers into strings.',
          '`try/catch` cannot catch `SyntaxError` in browsers.',
        ],
        correct: 1,
        explanation:
          'Valid JSON can still represent the wrong data shape—such as an old schema version, `null`, an array, or a number where a string is expected. An explicit validator guarantees safe types and defaults.',
      },
      {
        question: "After running `localStorage.setItem('darkMode', false)`, what does `Boolean(localStorage.getItem('darkMode'))` evaluate to?",
        options: [
          '`false`, because Web Storage preserves booleans natively.',
          '`null`, because `false` deletes the key.',
          '`true`, because `false` is stored as the non-empty string `\'false\'`.',
          'It throws a `TypeError`.',
        ],
        correct: 2,
        explanation:
          'Web Storage stores strings only, so `false` is coerced to `\'false\'`. Any non-empty string is truthy in JavaScript, which is why JSON serialization or explicit string comparison (`=== \'true\'`) is required.',
      },
    ],
    xray: 'dom',
    xrayNote:
      'Use the DOM X-ray panel to see how validated preferences retrieved from `localStorage` update root `data-*` attributes and CSS custom properties immediately on load.',
    nextPreview:
      'Next in Day 28, we step beyond synchronous code into asynchronous JavaScript—understanding Promises, their three states, and flat chaining without swallowed errors.',
  },
  {
    day: 28,
    title: 'Asynchronous JS: Promises & Chaining',
    kind: 'Concept',
    topics: [
      'Single-threaded non-blocking model',
      'Callbacks & nesting pain',
      'Three Promise states',
      '.then(), .catch(), .finally()',
      'Returning values vs promises',
    ],
    minutes: 30,
    overview:
      "Most interesting browser work takes time: waiting on a timer, reading a response over Wi-Fi, or animating between steps. If JavaScript sat still waiting for every slow task to finish, clicking buttons and scrolling would freeze solid. Instead, JavaScript delegates slow work to the environment and tracks the future outcome using **Promises**. In this lesson you will build a crisp mental model of non-blocking code, see why nested callbacks quickly tangle, learn the three irreversible states of a Promise, chain `.then()`, `.catch()`, and `.finally()` cleanly, and eliminate detached promises and swallowed errors.",
    objectives: [
      'Explain how single-threaded JavaScript stays responsive using non-blocking operations (and compare it to the restaurant order-ticket analogy).',
      'Identify the three Promise states (`pending`, `fulfilled`, `rejected`) and recognize that the `new Promise` executor runs synchronously.',
      'Chain `.then()`, `.catch()`, and `.finally()` flatly by returning plain values or nested Promises instead of nesting callbacks.',
      'Spot and fix detached promises (missing `return`), forked chains, and swallowed errors inside empty `.catch()` blocks.',
    ],
    prerequisites: 'Day 18–23 functions, arrow functions, objects, and error handling with `try/catch`',
    sections: [
      {
        heading: 'Why JavaScript Is Single-Threaded & Non-Blocking',
        body: [
          "JavaScript in a browser tab executes your code on **one main thread**—meaning it can only run one line of JavaScript at a time. Imagine a cozy coffee shop with a single barista at the register. If the barista poured a slow pour-over while ignoring everyone in line, the entire shop would freeze for four minutes. Instead, the barista takes your order, hands you a plastic buzzer, and immediately serves the next customer while the machine brews in the background.",
          "That buzzer is asynchronous JavaScript. The browser handles waiting (timers, network sockets, file reads) outside the JavaScript thread, and notifies your code later when the result is ready—keeping clicks, scrolling, and typing silky smooth.",
          "Years ago, developers passed callback functions directly into every async step. One callback looks fine, yet three dependent steps quickly collapse into a rightward-drifting pyramid known as **callback hell**, where error checks have to be duplicated at every level and reading order fights top-to-bottom intuition.",
        ],
        code: {
          label: 'Why deeply nested callbacks become hard to maintain',
          language: 'js',
          source: `// Illustrative callback pyramid (error checks repeated at every layer):
loadUser(id, (err, user) => {
  if (err) return showError(err)
  loadOrders(user.id, (err, orders) => {
    if (err) return showError(err)
    loadReceipt(orders[0].id, (err, receipt) => {
      if (err) return showError(err)
      renderReceipt(receipt)
    })
  })
})`,
          explanation:
            "Every dependent async step adds another level of indentation and forces manual `if (err)` boilerplate. Promises turn that sideways pyramid back into a straight, top-to-bottom pipeline with one error handler.",
        },
        points: [
          'Single-threaded means one JS instruction runs at a time; non-blocking means waiting happens in the host environment instead of freezing the thread.',
          'Early callback APIs work, yet chaining multiple steps causes deep nesting and duplicated error handling.',
          'A Promise represents a future value—like a numbered buzzer that eventually rings with a meal or an apology.',
        ],
      },
      {
        heading: 'The Three Promise States (and Synchronous Executors)',
        body: [
          "A Promise is an object that is always in exactly one of three states: **`pending`** (still waiting), **`fulfilled`** (finished successfully with a value), or **`rejected`** (failed with a reason, usually an `Error`). Once a Promise moves from `pending` to either `fulfilled` or `rejected`, it is **settled** forever. Calling `resolve()` or `reject()` a second time is silently ignored—the coffee order cannot become un-made after the buzzer rings.",
          "Here is a subtle detail that surprises almost every beginner: the executor function passed to `new Promise((resolve, reject) => { ... })` runs **synchronously**, right away, not later! Only the callbacks passed to `.then()`, `.catch()`, and `.finally()` run asynchronously after the current code finishes.",
          "When you already have a value (useful in tests or caches), `Promise.resolve(value)` and `Promise.reject(error)` give you pre-settled Promises without writing `new Promise(...)` boilerplate.",
        ],
        code: {
          label: 'Creating a Promise and observing one-way settlement',
          language: 'js',
          source: `function wait(ms, value) {
  return new Promise((resolve) => {
    console.log('1: executor runs right now')
    setTimeout(() => resolve(value), ms)
  })
}

const p = wait(50, 'ready')
console.log('2: after calling wait()')
p.then((result) => console.log('3: fulfilled with ->', result))

// One-way lock demo: first settlement wins forever.
const settled = new Promise((resolve, reject) => {
  resolve('first win')
  reject(new Error('ignored later'))
})
settled.then((v) => console.log('4: settled ->', v))`,
          explanation:
            "Notice the log order: `'1: executor runs right now'` executes before `'2: after calling wait()'`, proving the executor is synchronous. And in `settled`, the second call `reject(...)` does nothing because `resolve('first win')` already locked the state.",
          output: `1: executor runs right now
2: after calling wait()
4: settled -> first win
3: fulfilled with -> ready`,
        },
        table: {
          columns: ['State', 'Meaning', 'Can transition again?', 'Triggers'],
          rows: [
            ['`pending`', 'Work is still in flight', 'Yes — to `fulfilled` or `rejected`', 'Nothing yet'],
            ['`fulfilled`', 'Completed with a value', 'No (immutable forever)', 'Next `.then()` and `.finally()`'],
            ['`rejected`', 'Failed with an error reason', 'No (immutable forever)', 'Next `.catch()` (or 2nd `.then` arg) and `.finally()`'],
          ],
        },
      },
      {
        heading: 'Chaining `.then()`, `.catch()`, and `.finally()`',
        body: [
          "The superpower of Promises is that **every call to `.then()`, `.catch()`, or `.finally()` returns a brand-new Promise**. That lets you snap steps together like train cars traveling left-to-right or top-to-bottom.",
          "Inside a `.then(value => ...)` handler, what you `return` decides what the next car receives: returning a plain value (like `x * 2`) immediately fulfills the next Promise with that value; returning another Promise **adopts** it, so the chain automatically pauses until that inner Promise settles before moving onward; throwing an error rejects the next Promise and jumps straight down to the nearest `.catch()`.",
          "`.finally(() => ...)` is your guaranteed cleanup hook—like turning off the stove light whether dinner turned out amazing or burned. It receives **no arguments**, runs on both fulfillment and rejection, and passes the original value (or original error) straight through unchanged unless `.finally()` itself throws an error.",
        ],
        code: {
          label: 'Returning plain values vs returning nested Promises',
          language: 'js',
          source: `function doubleLater(n) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(n * 2), 20)
  })
}

Promise.resolve(3)
  .then((n) => n + 1)            // plain value: passes 4 forward
  .then((n) => doubleLater(n))   // returns a Promise: chain waits for 8
  .then((n) => {
    console.log('result:', n)
    return n
  })
  .catch((err) => {
    console.error('failed:', err.message)
  })
  .finally(() => {
    console.log('cleanup: spinner hidden')
  })`,
          explanation:
            "Step 1 returns plain `4`. Step 2 returns the Promise from `doubleLater(4)`, so Step 3 pauses until it resolves to `8`. `.finally()` runs after Step 3 finishes (or after `.catch()` if an earlier step threw).",
          output: `result: 8
cleanup: spinner hidden`,
        },
      },
      {
        heading: 'Avoiding Detached Promises and Swallowed Errors',
        body: [
          "Two quiet bugs cause most Promise headaches for beginners. The first is a **detached promise**: calling an async function inside `.then()` without putting `return` in front of it. The outer chain assumes your `.then()` finished immediately with `undefined`, runs the next step too early (before the inner work completes!), and misses any rejection thrown by that unreturned Promise.",
          "The second is **swallowing errors**—writing `.catch(() => {})` or catching an error midway down a chain without returning a real fallback or rethrowing it. A Promise chain with `.catch(() => console.log('oops'))` resolves the next `.then()` with `undefined`, fooling downstream code into thinking the operation succeeded! Unless you truly intend to recover with a safe fallback value, either keep a single `.catch()` at the end of the pipeline or `throw err` after logging.",
          "Also watch out for **forking** instead of chaining: calling `p.then(stepA)` and `p.then(stepB)` on the same original variable runs both off `p`'s value in parallel instead of passing `stepA`'s return value into `stepB`.",
        ],
        code: {
          label: 'Returned vs detached promise inside .then()',
          language: 'js',
          source: `function step(label, ms) {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('done:', label)
      resolve(label)
    }, ms)
  })
}

// Correct: returning step('B', 40) connects it to the chain.
step('A', 10)
  .then(() => step('B', 40))
  .then(() => console.log('C runs AFTER B'))

// Compare if you omit 'return': step('B', 40) becomes detached,
// so 'C' prints immediately while 'B' is still waiting!`,
          explanation:
            "With `return` (implicit in the single-expression arrow `() => step('B', 40)`), the outer `.then()` waits for `'B'` before invoking `'C'`. Wrapping it in braces `{ step('B', 40) }` without `return` silently detaches `'B'`.",
          output: `done: A
done: B
C runs AFTER B`,
        },
        points: [
          'Every block-body `.then((x) => { ... })` that kicks off async work must `return` that Promise.',
          'Never leave an empty `.catch(() => {})`—log, report, show a user message, or return an explicit fallback.',
          'Place `.finally()` for UI cleanup (hiding spinners, re-enabling buttons) so it runs on both success and failure.',
        ],
      },
    ],
    workedExample: {
      title: 'Flat Three-Step Order Pipeline',
      scenario:
        'An online checkout validates a cart, reserves inventory, and charges a card sequentially using Promise-returning functions. If any step fails, later steps must be skipped, a single user-facing error must be logged, and a loading flag `isBusy` must always reset to `false`.',
      steps: [
        {
          label: 'Create focused Promise-returning step functions',
          detail:
            'Each function resolves with the updated `order` object or rejects with an `Error` explaining why it stopped—so downstream steps always receive structured data.',
        },
        {
          label: 'Chain the three steps flatly with `return`',
          detail:
            'Pass `validateCart`, `reserveStock`, and `chargeCard` directly inside `.then(...)` with no nested braces.',
        },
        {
          label: 'Attach one `.catch()` and one `.finally()` at the end',
          detail:
            'Any rejection in step 1, 2, or 3 skips the remaining `.then()` callbacks and lands in `.catch()`. `.finally()` resets `isBusy = false` regardless of outcome.',
        },
      ],
      solution: {
        label: 'Complete checkout-chain.js',
        language: 'js',
        source: `let isBusy = false

function validateCart(order) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (order.items.length === 0) return reject(new Error('Cart is empty.'))
      resolve({ ...order, validated: true })
    }, 15)
  })
}

function reserveStock(order) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (order.items.includes('sold-out')) return reject(new Error('Item out of stock.'))
      resolve({ ...order, reserved: true })
    }, 15)
  })
}

function chargeCard(order) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ...order, charged: true, receiptId: 'RC-402' }), 15)
  })
}

function placeOrder(order) {
  isBusy = true
  return validateCart(order)
    .then((checked) => reserveStock(checked))
    .then((reserved) => chargeCard(reserved))
    .then((done) => {
      console.log('Order confirmed:', done.receiptId)
      return done
    })
    .catch((err) => {
      console.error('Order failed:', err.message)
      throw err // rethrow so callers know it failed instead of swallowing it!
    })
    .finally(() => {
      isBusy = false
      console.log('isBusy:', isBusy)
    })
}

placeOrder({ items: ['keyboard'] }).catch(() => { /* handled at UI boundary */ })
placeOrder({ items: ['sold-out'] }).catch(() => { /* handled at UI boundary */ })`,
      },
      result:
        "For `{ items: ['keyboard'] }`, logs `'Order confirmed: RC-402'` then `'isBusy: false'`. For `{ items: ['sold-out'] }`, `chargeCard` never runs; logs `'Order failed: Item out of stock.'` then `'isBusy: false'`.",
    },
    mistakes: [
      {
        title: 'Forgetting `return` inside a block-body `.then()`',
        why: 'Omitting `return` resolves the next `.then()` immediately with `undefined` and detaches the inner Promise so its errors vanish or trigger unhandled rejections.',
        language: 'js',
        wrong: `loadUser()
  .then((user) => {
    loadProfile(user.id) // missing return!
  })
  .then((profile) => console.log(profile)) // undefined!`,
        right: `loadUser()
  .then((user) => {
    return loadProfile(user.id)
  })
  .then((profile) => console.log(profile))`,
        fix: 'Always `return` the nested Promise (or use an implicit-return arrow `user => loadProfile(user.id)`).',
      },
      {
        title: 'Nesting `.then()` inside `.then()`',
        why: 'Nesting recreates callback hell, forces repeated `.catch()` handlers, and breaks clean sequential error propagation.',
        language: 'js',
        wrong: `loadUser().then((user) => {
  loadProfile(user.id).then((profile) => {
    render(profile)
  })
})`,
        right: `loadUser()
  .then((user) => loadProfile(user.id))
  .then((profile) => render(profile))
  .catch((err) => showError(err))`,
        fix: 'Return each inner Promise so the next `.then()` sits flat at the top level of the chain.',
      },
      {
        title: 'Swallowing rejections with an empty `.catch()`',
        why: 'An empty `.catch(() => {})` hides real bugs and resolves the chain to `undefined`, making later steps think everything succeeded.',
        language: 'js',
        wrong: `saveSettings(prefs)
  .catch(() => {})
  .then(() => showToast('Saved!')) // lies when save fails!`,
        right: `saveSettings(prefs)
  .then(() => showToast('Saved!'))
  .catch((err) => showToast('Save failed: ' + err.message))`,
        fix: 'Only catch errors where you can display them, recover with a valid fallback, or rethrow them explicitly.',
      },
    ],
    recap: [
      'JavaScript runs on one main thread and stays responsive by handing slow work to the host environment and tracking outcomes with Promises.',
      'Every Promise is in one of three states (`pending`, `fulfilled`, `rejected`) and settles only once; the `new Promise` executor runs synchronously.',
      'Every `.then()`, `.catch()`, and `.finally()` returns a new Promise—returning a plain value passes it onward, while returning a Promise waits for it.',
      '`.finally()` runs on both success and failure, receives no arguments, and forwards the original outcome unchanged unless it throws.',
      'Avoid detached promises (missing `return`), nested `.then()` pyramids, and swallowed errors inside empty `.catch()` blocks.',
    ],
    tasks: [
      {
        title: 'Build a Timed Three-Step Pipeline with `wait()`',
        prompt:
          'Write a `wait(ms, value)` helper that resolves after `ms` milliseconds, then chain three steps (`fetch` -> `parse` -> `render`) flatly with `.finally()` resetting a `loading` variable.',
        steps: [
          'Implement `wait(ms, value)` using `new Promise` and `setTimeout`.',
          'Chain three `.then()` steps where step 2 returns `wait(30, ...)` and step 3 returns a transformed plain string.',
          'Add a conditional rejection when input is empty, handle it in `.catch()`, and reset `loading = false` in `.finally()`.',
          'Run both a valid input and an empty input to confirm `.finally()` fires in both cases.',
        ],
        expected:
          'Valid input logs each step in order and sets `loading = false`. Empty input skips step 3, logs the error in `.catch()`, and still sets `loading = false`.',
        reference: {
          label: 'Reference promise-pipeline.js',
          language: 'js',
          source: `const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms))

function runPipeline(raw) {
  let loading = true
  return wait(20, raw)
    .then((text) => {
      if (!text.trim()) throw new Error('Input cannot be blank')
      return wait(20, text.trim().toUpperCase())
    })
    .then((parsed) => 'Rendered: ' + parsed)
    .then((out) => console.log(out))
    .catch((err) => console.error('Stopped:', err.message))
    .finally(() => {
      loading = false
      console.log('loading:', loading)
    })
}

runPipeline('  hello promises  ')
runPipeline('   ')`,
          note: 'Returning `wait(...)` inside the first `.then()` makes the second `.then()` pause for the timer automatically.',
        },
      },
      {
        title: 'Flatten a Nested Promise Chain',
        prompt:
          'Take a 3-level nested `.then()` snippet and refactor it into a single flat chain with one `.catch()` at the bottom.',
        steps: [
          'Write a deliberately nested chain using `Promise.resolve(2)` -> double -> add 10 -> format message.',
          'Refactor it so every `.then()` sits at the exact same indentation level.',
          'Confirm a thrown error in step 2 skips step 3 and reaches the single `.catch()`.',
          'Verify the final value matches `14` on the happy path.',
        ],
        expected:
          'Zero nested `.then()` calls, final happy-path log is `14`, and any injected failure hits the single `.catch()`.',
      },
    ],
    questions: [
      {
        question: 'Once a Promise calls `resolve("ok")`, what happens if the executor later calls `reject(new Error("boom"))`?',
        options: [
          'The Promise switches from `fulfilled` to `rejected`.',
          'The browser throws an uncaught `InvalidStateError`.',
          'Nothing—the Promise stays `fulfilled` with `"ok"` forever because settlement is one-way.',
          'Both `.then()` and `.catch()` execute.',
        ],
        correct: 2,
        explanation:
          'Promises can settle exactly once. After transitioning from `pending` to `fulfilled` or `rejected`, all subsequent `resolve` or `reject` calls are silently ignored.',
      },
      {
        question: 'What does `Promise.resolve(2).then(x => x * 3).then(x => { x + 1 }).then(v => console.log(v))` log?',
        options: [
          '`7`',
          '`6`',
          '`undefined`',
          '`NaN`',
        ],
        correct: 2,
        explanation:
          'The second `.then()` uses a block body `{ x + 1 }` without a `return` statement, so it implicitly returns `undefined`—which is passed straight to the final `.then()`.',
      },
      {
        question: 'Which statement best describes `.finally(cleanup)`?',
        options: [
          'It runs only when the Promise fulfills and receives the resolved value.',
          'It runs only when the Promise rejects and replaces the error with `undefined`.',
          'It runs on both fulfillment and rejection with no arguments and forwards the original outcome unchanged unless it throws.',
          'It runs synchronously before `new Promise` finishes.',
        ],
        correct: 2,
        explanation:
          '`.finally()` is designed for cleanup that must happen either way without disturbing the value or error flowing through the chain.',
      },
    ],
    xray: 'loop',
    xrayNote:
      'Step through the Promise X-ray to watch the executor run synchronously, the Promise stay `pending`, and the `.then()` reaction fire only after settlement.',
    nextPreview:
      'Next in Day 29, you will write the same Promise logic in crisp top-to-bottom `async`/`await` syntax and master concurrent requests with `Promise.all`, `allSettled`, `race`, and `any`.',
  },
  {
    day: 29,
    title: 'async/await & Concurrent Requests',
    kind: 'Concept',
    topics: [
      'async return values & await',
      'try / catch / finally',
      'Avoiding await-in-a-loop waterfalls',
      'Promise combinators comparison',
      'Preserving order with partial failures',
    ],
    minutes: 32,
    overview:
      "`async` and `await` let you write Promise-based code that reads from top to bottom like ordinary synchronous JavaScript—without hiding how Promises actually work underneath. Yet readable syntax creates one huge performance trap: accidentally placing `await` inside a loop forces independent tasks to wait in single file! In this lesson you will master how `async` functions always return a Promise, handle rejections cleanly with `try`/`catch`/`finally`, kick off independent work in parallel, choose accurately between `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`, and preserve display order when some requests fail.",
    objectives: [
      'Explain why every `async` function returns a Promise and why `await` pauses only that function rather than freezing the whole browser.',
      'Handle async errors safely with `try`/`catch`/`finally` (including the subtle `return await` rule).',
      'Eliminate `await`-in-a-loop waterfalls by starting independent Promises together before awaiting them.',
      'Choose correctly among `Promise.all`, `Promise.allSettled`, `Promise.race`, and `Promise.any`, and preserve input order during partial failures.',
    ],
    prerequisites: 'Day 28 Promises, `.then()` / `.catch()` / `.finally()`, and arrays with `.map()`',
    sections: [
      {
        heading: 'How `async` and `await` Work Under the Hood',
        body: [
          "Adding `async` in front of a function gives it one unbreakable contract: **it always returns a Promise**. If you `return 42`, JavaScript wraps it in a fulfilled Promise resolving to `42`. If you `throw new Error('bad')`, JavaScript catches it and returns a rejected Promise instead of crashing synchronously.",
          "`await` can be used inside an `async` function (or at the top level of an ES module). When JavaScript hits `await somePromise`, it pauses **only that `async` function**, yields the main thread back to the browser so clicks and other code keep running, and resumes on the next line once `somePromise` settles. Think of a chef putting pasta in boiling water: the chef sets a timer on *that* dish and immediately chops salad for another order instead of staring at the pot.",
          "Because `await` unwraps rejections by throwing them, you handle failures with familiar `try` / `catch` / `finally` blocks. Watch one subtle detail: inside a `try` block, `return riskyAsync()` returns the raw Promise directly, escaping the `catch` block if it rejects! Write `return await riskyAsync()` whenever you want the surrounding `catch` (or `finally`) to intercept the rejection.",
        ],
        code: {
          label: 'async return contract and try/catch/finally',
          language: 'js',
          source: `async function getGreeting(name) {
  if (!name) throw new Error('Name is required')
  return 'Hello, ' + name // automatically wrapped in a Promise
}

async function showGreeting(name) {
  let loading = true
  try {
    const message = await getGreeting(name)
    console.log(message)
    return message
  } catch (err) {
    console.error('Fallback used:', err.message)
    return 'Hello, guest'
  } finally {
    loading = false
    console.log('loading:', loading)
  }
}

console.log('Is Promise?', getGreeting('Sam') instanceof Promise)
showGreeting('Sam')
showGreeting('')`,
          explanation:
            "`getGreeting('Sam') instanceof Promise` logs `true` immediately, proving `async` never returns a bare string. Inside `showGreeting('')`, the rejected Promise is caught by `catch`, returning `'Hello, guest'`, while `finally` resets `loading` in both calls.",
          output: `Is Promise? true
Hello, Sam
Fallback used: Name is required
loading: false
loading: false`,
        },
        points: [
          'Every `async` function returns a Promise—even when it has no `await` inside.',
          '`await` yields control back to the event loop; it never freezes the browser tab.',
          'Use `return await expr` inside `try/catch` so rejections are caught locally instead of slipping out to the caller.',
        ],
      },
      {
        heading: 'The `await`-in-a-Loop Waterfall Trap',
        body: [
          "Imagine ordering three separate pizzas for a party. You would never order Pizza 1, wait 20 minutes for it to arrive, *then* pick up the phone to order Pizza 2, wait another 20 minutes, and *then* order Pizza 3 (60 minutes total!). You place all three orders right away so they bake at the same time (20 minutes total).",
          "In JavaScript, placing `await` inside a `for...of` loop does the 60-minute mistake automatically. Each iteration freezes waiting for the previous request to finish before starting the next—creating a **waterfall**. When tasks do **not** depend on each other's output, start all of their Promises first with `.map()` and then wait for them together using a combinator like `Promise.all()`.",
          "When *should* you `await` sequentially inside a loop? Only when step 2 genuinely needs the result of step 1 (for example, fetching a page cursor token before requesting the next page) or when an external server enforces strict one-at-a-time rate limits.",
        ],
        code: {
          label: 'Sequential waterfall vs concurrent start',
          language: 'js',
          source: `const fakeFetch = (id, ms) =>
  new Promise((resolve) => setTimeout(() => resolve('item-' + id), ms))

// SLOW (waterfall): 100ms + 100ms + 100ms ≈ 300ms total
async function loadSequential(ids) {
  const results = []
  for (const id of ids) {
    results.push(await fakeFetch(id, 100))
  }
  return results
}

// FAST (concurrent): all 3 timers start together ≈ 100ms total
async function loadConcurrent(ids) {
  const promises = ids.map((id) => fakeFetch(id, 100))
  return Promise.all(promises)
}

// Calling loadConcurrent([1, 2, 3]) returns ['item-1', 'item-2', 'item-3']
// in ~1/3 of the wall-clock time.`,
          explanation:
            "`ids.map((id) => fakeFetch(id, 100))` invokes all three functions synchronously in the same turn, starting all three timers immediately. `Promise.all(promises)` simply waits until all three finish and returns their values in original order `[1, 2, 3]`.",
        },
      },
      {
        heading: 'Comparing the Four Promise Combinators',
        body: [
          "JavaScript gives you four built-in combinators for coordinating multiple Promises concurrently. Choosing the right one depends on two questions: **Do you need every result, or just the fastest?** and **Should one failure cancel everything, or should surviving tasks still succeed?**",
          "`Promise.all` is all-or-nothing: great when saving three required records or loading data where every piece is mandatory. `Promise.allSettled` never rejects: it waits for everything and reports each item's exact outcome, making it the gold standard for dashboards with independent widgets. `Promise.race` adopts the very first settlement—win *or* lose—which pairs cleanly with timeouts. `Promise.any` ignores individual rejections and resolves with the very first *success*, useful when querying redundant mirror servers.",
          "Memorize the empty-array edge case too, because it occasionally surprises engineers in dynamic apps: `Promise.all([])` and `Promise.allSettled([])` resolve immediately to `[]`, `Promise.race([])` stays `pending` forever, and `Promise.any([])` rejects immediately with an `AggregateError`.",
        ],
        table: {
          columns: ['Combinator', 'Resolves when', 'Rejects when', 'Output shape', 'Typical use case'],
          rows: [
            ['`Promise.all`', 'All fulfill', 'First rejection (fail-fast)', '`[val1, val2, ...]` in input order', 'Mandatory data needed together'],
            ['`Promise.allSettled`', 'All settle (never rejects)', 'Never', '`{ status, value }` or `{ status, reason }`', 'Dashboard widgets with partial failures'],
            ['`Promise.race`', 'First fulfills (if earliest)', 'First rejects (if earliest)', 'Single winning value', 'Request timeout racing a timer'],
            ['`Promise.any`', 'First fulfills', 'All reject (`AggregateError`)', 'First fulfilled value', 'Fastest healthy mirror / fallback CDN'],
          ],
        },
        code: {
          label: 'Using Promise.race for a timeout vs Promise.any for mirrors',
          language: 'js',
          source: `function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('Timed out after ' + ms + 'ms')), ms)
  )
  return Promise.race([promise, timeout])
}

async function fetchFastestMirror(mirrors) {
  // Ignores mirrors that fail early as long as one succeeds:
  return Promise.any(mirrors.map((fn) => fn()))
}`,
          explanation:
            "In `withTimeout`, whichever settles first—your work or the timer rejection—decides the race. (In production code, remember to `clearTimeout` in `finally` so the idle timer doesn't stay scheduled after fast success!) In `fetchFastestMirror`, a failed primary mirror does not prevent the healthy backup from winning.",
        },
      },
      {
        heading: 'Preserving Order with Partial Failures',
        body: [
          "Suppose a dashboard requests four panels concurrently: `profile` (takes 90 ms), `courses` (takes 20 ms), `notifications` (fails after 35 ms), and `badges` (takes 10 ms). Even though `badges` finishes first and `notifications` crashes, **`Promise.allSettled()` guarantees the output array matches your exact input order**: index `0` is `profile`, index `1` is `courses`, index `2` is `notifications`, and index `3` is `badges`.",
          "To keep your rendering code crystal clear, pair the settled array back with the original descriptor list (`requests[index].label`). That way you can render every fulfilled widget in its proper slot while displaying a targeted retry notice strictly inside the failed widget—never crashing the entire screen because one non-critical panel timed out.",
        ],
        code: {
          label: 'Mapping Promise.allSettled back to named panels in order',
          language: 'js',
          source: `async function loadPanels(tasks) {
  const settled = await Promise.allSettled(tasks.map((t) => t.run()))

  return settled.map((result, index) => {
    const label = tasks[index].label
    if (result.status === 'fulfilled') {
      return { label, ok: true, data: result.value }
    }
    return { label, ok: false, error: result.reason?.message ?? 'Unknown error' }
  })
}`,
          explanation:
            "Because `settled[index]` always corresponds to `tasks[index]`, display order stays deterministic regardless of network jitter. Checking `result.status === 'fulfilled'` cleanly separates `.value` from `.reason`.",
        },
      },
    ],
    workedExample: {
      title: 'Concurrent Student Dashboard Loader',
      scenario:
        "A student home screen loads four independent sections concurrently: `profile` (40 ms), `courses` (25 ms), `notifications` (30 ms, fails today), and `badges` (10 ms). Load all four together, preserve exact section order, separate succeeded data from failed errors, and never let the single failure wipe out the other three sections.",
      steps: [
        {
          label: 'Describe each independent request with a stable `label`',
          detail:
            'Keep an array of `{ label, run }` objects so order and error labels come from one authoritative list.',
        },
        {
          label: 'Start all four Promises together inside `Promise.allSettled()`',
          detail:
            '`tasks.map((task) => task.run())` kicks off every timer in the same turn so total elapsed time matches the slowest call (~40 ms) instead of the sum (105 ms).',
        },
        {
          label: 'Split outcomes cleanly while keeping order',
          detail:
            'Map each settled entry using its `index` to retain display order, and build `{ ordered, loaded, failed }` for the UI layer.',
        },
      ],
      solution: {
        label: 'Complete dashboard-loader.js',
        language: 'js',
        source: `const delay = (ms, value, shouldFail = false) =>
  new Promise((resolve, reject) =>
    setTimeout(() => {
      if (shouldFail) reject(new Error(value))
      else resolve(value)
    }, ms)
  )

const dashboardTasks = [
  { label: 'profile', run: () => delay(40, { name: 'Ari' }) },
  { label: 'courses', run: () => delay(25, ['JS Basics', 'Async JS']) },
  { label: 'notifications', run: () => delay(30, 'Service unavailable', true) },
  { label: 'badges', run: () => delay(10, ['Streak 7']) },
]

async function loadDashboard(tasks) {
  const settled = await Promise.allSettled(tasks.map((t) => t.run()))

  const ordered = settled.map((entry, i) => {
    const label = tasks[i].label
    return entry.status === 'fulfilled'
      ? { label, ok: true, data: entry.value }
      : { label, ok: false, error: entry.reason.message }
  })

  const loaded = ordered.filter((item) => item.ok)
  const failed = ordered.filter((item) => !item.ok)
  return { ordered, loaded, failed }
}

loadDashboard(dashboardTasks).then((report) => {
  console.log('Order:', report.ordered.map((r) => r.label).join(', '))
  console.log('Loaded count:', report.loaded.length)
  console.log('Failed:', report.failed.map((f) => f.label + ': ' + f.error).join('; '))
})`,
      },
      result:
        "Even though `badges` finishes first (10 ms) and `notifications` rejects (30 ms), `ordered` preserves `profile, courses, notifications, badges`, reports `Loaded count: 3`, and isolates `notifications: Service unavailable` in roughly 40 ms.",
    },
    mistakes: [
      {
        title: 'Placing `await` inside a loop for independent requests',
        why: 'Each request sits idle until the previous one finishes, multiplying total latency by the number of items.',
        language: 'js',
        wrong: `const profiles = []
for (const id of userIds) {
  profiles.push(await fetchUser(id)) // sequential waterfall
}`,
        right: `const profiles = await Promise.all(
  userIds.map((id) => fetchUser(id))
)`,
        fix: 'Start independent Promises together via `.map()` and await them collectively with `Promise.all` or `Promise.allSettled`.',
      },
      {
        title: 'Returning a Promise inside `try/catch` without `await`',
        why: 'Without `await`, the function returns the pending Promise immediately and exits the `try` block before rejection happens, so `catch` never runs.',
        language: 'js',
        wrong: `async function safeLoad() {
  try {
    return loadRiskyData() // rejection bypasses catch!
  } catch {
    return []
  }
}`,
        right: `async function safeLoad() {
  try {
    return await loadRiskyData()
  } catch {
    return []
  }
}`,
        fix: 'Write `return await` whenever a `try/catch` block must intercept rejections from the returned Promise.',
      },
      {
        title: 'Using `Promise.all` for optional widgets that should degrade gracefully',
        why: '`Promise.all` rejects immediately on the first failed Promise, throwing away all successful sibling responses.',
        language: 'js',
        wrong: `// One flaky tips widget crashes the whole page:
const [user, tips] = await Promise.all([loadUser(), loadTips()])`,
        right: `const [userRes, tipsRes] = await Promise.allSettled([loadUser(), loadTips()])
const user = userRes.status === 'fulfilled' ? userRes.value : null
const tips = tipsRes.status === 'fulfilled' ? tipsRes.value : []`,
        fix: 'Use `Promise.allSettled` when independent parts of the UI should still render even if one request fails.',
      },
    ],
    recap: [
      'Every `async` function returns a Promise; `await` pauses only that function without blocking the rest of the app.',
      'Use `try`/`catch`/`finally` for error handling, and remember `return await` inside `try` so rejections do not escape `catch`.',
      'Avoid `await`-in-a-loop waterfalls for independent work: start all Promises first with `.map()`, then await together.',
      'Pick `Promise.all` (all required), `Promise.allSettled` (partial failures OK), `Promise.race` (first settle), or `Promise.any` (first success).',
      '`Promise.allSettled` always preserves input array order, letting you pair outcomes directly back to labeled UI sections.',
    ],
    tasks: [
      {
        title: 'Eliminate a Waterfall with `Promise.all` and Measure It',
        prompt:
          'Write a mock `fetchItem(name, delayMs)` helper and compare running three 150 ms requests sequentially vs concurrently using `performance.now()`.',
        steps: [
          'Implement `fetchItem(name, ms)` returning a Promise that resolves after `ms`.',
          'Run `loadSequential` with `for...of` + `await` and log elapsed milliseconds.',
          'Run `loadConcurrent` using `Promise.all(names.map(...))` and log elapsed milliseconds.',
          'Verify both return the exact same ordered array `[\'a\', \'b\', \'c\']` while concurrent takes ~1/3 the time.',
        ],
        expected:
          'Sequential logs ~450 ms; concurrent logs ~150 ms with identical result order.',
        reference: {
          label: 'Reference concurrency-bench.js',
          language: 'js',
          source: `const fetchItem = (name, ms) =>
  new Promise((resolve) => setTimeout(() => resolve(name), ms))

async function run() {
  const items = ['a', 'b', 'c']

  const t1 = performance.now()
  const seq = []
  for (const name of items) seq.push(await fetchItem(name, 150))
  console.log('Sequential:', seq, Math.round(performance.now() - t1) + 'ms')

  const t2 = performance.now()
  const par = await Promise.all(items.map((name) => fetchItem(name, 150)))
  console.log('Concurrent:', par, Math.round(performance.now() - t2) + 'ms')
}

run()`,
          note: 'Timer resolution adds a few milliseconds, so expect roughly 450–470 ms vs 150–165 ms.',
        },
      },
      {
        title: 'Handle Partial Failures with `Promise.allSettled`',
        prompt:
          'Modify your concurrent loader so item `\'b\'` rejects with `new Error(\'503 busy\')`, yet items `\'a\'` and `\'c\'` still return in order.',
        steps: [
          'Reject `fetchItem(\'b\', 150)` inside a mock branch.',
          'Replace `Promise.all` with `Promise.allSettled`.',
          'Transform each settled object into `{ name, ok, value }` or `{ name, ok, error }`.',
          'Confirm the output array order is still `a`, `b`, `c`.',
        ],
        expected:
          'Output shows `a` fulfilled, `b` rejected with `\'503 busy\'`, and `c` fulfilled—zero uncaught errors.',
      },
    ],
    questions: [
      {
        question: "What does `async function greet() { return 'hi' }` return when called as `greet()`?",
        options: [
          "The plain string `'hi'`.",
          'A `Promise` fulfilled with the value `\'hi\'`.',
          '`undefined` until `await` is used inside `greet`.',
          'A callback function.',
        ],
        correct: 1,
        explanation:
          'Every `async` function wraps its return value in a fulfilled `Promise` automatically (and wraps thrown errors in a rejected `Promise`).',
      },
      {
        question: 'Which combinator waits for every Promise to finish, never rejects, and reports both fulfilled values and rejection reasons in input order?',
        options: [
          '`Promise.all`',
          '`Promise.race`',
          '`Promise.any`',
          '`Promise.allSettled`',
        ],
        correct: 3,
        explanation:
          '`Promise.allSettled` resolves once all input Promises settle, returning `{ status: "fulfilled", value }` or `{ status: "rejected", reason }` in the exact input order.',
      },
      {
        question: "Why does `try { return riskyAsync() } catch (e) { return 'fallback' }` fail to catch a rejection from `riskyAsync()`?",
        options: [
          '`try/catch` only works with `setTimeout`, not Promises.',
          'Because `await` is missing, the Promise is returned before it rejects, so control has already left the `try` block.',
          '`catch` cannot contain a `return` statement inside an `async` function.',
          '`riskyAsync()` always converts rejections into `null`.',
        ],
        correct: 1,
        explanation:
          'Using `return await riskyAsync()` pauses inside the `try` block until the Promise settles, letting `catch` intercept any rejection.',
      },
    ],
    xray: 'loop',
    xrayNote:
      'Compare sequential vs concurrent timelines in the Event Loop X-ray—watch how starting all Promises before awaiting overlaps their waiting windows.',
    nextPreview:
      'Next in Day 30, we open the hood of the JavaScript event loop itself—tracing call stack, microtasks, macrotasks, and reentrancy-safe batching step by step.',
  },
  {
    day: 30,
    title: 'The Event Loop, Microtasks & Batching',
    kind: 'Concept',
    topics: [
      'Call stack & Web APIs',
      'Task vs microtask queues',
      'Exact execution order tracing',
      'Microtask batching',
      'Reentrancy-safe queue snapshots',
    ],
    minutes: 32,
    overview:
      "Have you ever wondered why `Promise.resolve().then(...)` runs before `setTimeout(fn, 0)`—even though the timer delay is zero milliseconds? The answer lives in the **event loop**. Once you understand the four moving parts of the runtime (call stack, Web APIs, microtask queue, and task queue), async timing stops feeling like magic guesswork and becomes completely predictable. In this lesson you will trace tricky execution orders line by line, see why microtasks always cut in front of timers, and build a reentrancy-safe microtask batcher—the exact pattern reactive UI libraries use to coalesce bursts of state updates.",
    objectives: [
      'Diagram the call stack, Web APIs, microtask queue, and task (macrotask) queue and explain the event loop’s turn order.',
      'Explain why `Promise.resolve().then()` and `queueMicrotask()` always execute before `setTimeout(fn, 0)`—and why infinite microtasks freeze rendering.',
      'Trace mixed synchronous, `Promise`, `async/await`, `queueMicrotask`, and `setTimeout` snippets with 100% accuracy.',
      'Build a microtask batcher that detaches its pending array snapshot before invoking user callbacks so reentrant updates stay safe.',
    ],
    prerequisites: 'Day 28–29 Promises and `async`/`await`',
    sections: [
      {
        heading: 'The Four Parts of the Browser Event Loop',
        body: [
          "Picture a single chef running a busy diner kitchen. The **call stack** is the chef's cutting board: whatever function is currently executing sits on top, and JavaScript runs it to completion without interruption. **Web APIs** are the kitchen ovens and delivery pagers run by the browser outside JS (timers, network sockets, DOM events). When an oven dings, the callback is not shoved onto the cutting board mid-chop—it waits politely in a queue.",
          "Here is the crucial secret: there are **two** queues with different priority! The **microtask queue** is the urgent garnish tray right next to the board—it holds Promise reactions (`.then`, `.catch`, `.finally`, code after `await`) and `queueMicrotask()` callbacks. The **task (macrotask) queue** is the regular ticket rail—it holds `setTimeout` / `setInterval` callbacks, user interaction events, and I/O callbacks.",
          "The event loop follows one simple rule on every cycle: **run the current stack to empty -> drain the ENTIRE microtask queue until it is completely empty -> optionally paint the screen -> pick ONE task from the task queue and repeat.**",
        ],
        table: {
          columns: ['Queue / Area', 'Typical work queued here', 'When it runs', 'Drain rule'],
          rows: [
            ['Call stack', 'Current synchronous function calls', 'Right now (blocking)', 'Runs to completion before anything else'],
            ['Microtask queue', '`Promise.then/catch/finally`, post-`await`, `queueMicrotask()`', 'Immediately after stack empties', '**ALL** microtasks drain (even newly added ones!)'],
            ['Task (macrotask) queue', '`setTimeout`, `setInterval`, DOM events, message channels', 'Only after microtask queue is empty', 'One task per loop turn, then microtasks drain again'],
          ],
        },
        points: [
          'JavaScript uses run-to-completion: an active synchronous function cannot be interrupted halfway by a timer or Promise.',
          'Microtasks always drain completely before the browser renders the next frame or starts the next timer task.',
          'If a microtask endlessly queues another microtask, the event loop starves—freezing clicks, timers, and painting!',
        ],
      },
      {
        heading: 'Why Microtasks Always Beat `setTimeout(fn, 0)`',
        body: [
          "Beginners reasonably assume `setTimeout(fn, 0)` means 'run immediately.' In reality, `0` only means 'place `fn` in the **task queue** after at least 0 ms (and browsers may even clamp nested timers to ~4 ms).' Because the event loop drains the entire microtask queue *before* grabbing even a single task from the task queue, every `Promise.resolve().then(...)` and `queueMicrotask(...)` queued during the current turn jumps straight ahead of `setTimeout(fn, 0)`.",
          "`queueMicrotask(fn)` is a clean, built-in browser and Node API specifically for scheduling a microtask without creating a throwaway `Promise.resolve()` object. It communicates intent clearly: 'finish this tiny follow-up right after the current synchronous call stack unwinds, before the browser repaints or runs timers.'",
          "Remember also the `async/await` rule: everything in an `async` function **before** the first `await` runs synchronously right when the function is called. Everything **after** `await` is scheduled as a microtask once the awaited Promise settles.",
        ],
        code: {
          label: 'Microtasks vs setTimeout(fn, 0)',
          language: 'js',
          source: `console.log('1: sync start')
setTimeout(() => console.log('2: timeout'), 0)
queueMicrotask(() => console.log('3: microtask'))
Promise.resolve().then(() => console.log('4: promise'))
console.log('5: sync end')`,
          explanation:
            "First the synchronous lines run (`1`, `5`). Next the stack is empty, so the microtask queue drains in FIFO order (`3`, `4`). Only when zero microtasks remain does the event loop run the next task (`2`).",
          output: `1: sync start
5: sync end
3: microtask
4: promise
2: timeout`,
        },
      },
      {
        heading: 'Tracing a Tricky Execution Order Step by Step',
        body: [
          "To become unbeatable at debugging async ordering bugs, never guess—track three tiny columns on scratch paper: **Console Output**, **Microtask Queue (FIFO)**, and **Task Queue (FIFO)**. Watch what happens when a microtask schedules *another* microtask while another Promise is already waiting behind it.",
          "Trace the code below line by line. First, `console.log('1: sync start')` prints. `setTimeout` hands `cbTimeout` to the task queue. `Promise.resolve().then(cbA)` places `cbA` in the microtask queue (its chained `.then(cbB)` is **not** queued yet because `cbA` has not finished!). Next, `new Promise(...)` runs its executor **synchronously**, printing `'6: executor runs sync'`, calling `resolve('done')`, and queueing `cbC`. Finally `'8: sync end'` prints.",
          "Now the microtask queue is `[cbA, cbC]`. `cbA` runs first, prints `'3: promise 1'`, calls `queueMicrotask(cbNested)` (appending `cbNested` behind `cbC`!), and returns `undefined`—which fulfills `cbA`'s promise and appends `cbB` behind `cbNested`! Now the queue is `[cbC, cbNested, cbB]`. Draining them one by one prints `'7: promise 3'`, `'4: nested microtask'`, and `'5: promise 2'`. Only after the microtask queue hits empty does the task queue run `'2: timeout'`.",
        ],
        code: {
          label: 'Complete multi-queue trace snippet',
          language: 'js',
          source: `console.log('1: sync start')
setTimeout(() => console.log('2: timeout'), 0)

Promise.resolve()
  .then(() => {
    console.log('3: promise 1')
    queueMicrotask(() => console.log('4: nested microtask'))
  })
  .then(() => console.log('5: promise 2'))

new Promise((resolve) => {
  console.log('6: executor runs sync')
  resolve('done')
}).then(() => console.log('7: promise 3'))

console.log('8: sync end')`,
          explanation:
            "Every line obeys exact FIFO queue order: `cbNested` is queued inside `cbA` *before* `cbA` returns, so `cbNested` enters ahead of `cbB`. Meanwhile `cbC` was already queued during synchronous execution, so `cbC` runs before both `cbNested` and `cbB`.",
          output: `1: sync start
6: executor runs sync
8: sync end
3: promise 1
7: promise 3
4: nested microtask
5: promise 2
2: timeout`,
        },
        table: {
          columns: ['Step', 'Action executed', 'Microtask queue after step', 'Task queue after step'],
          rows: [
            ['Sync', 'Logs `1`, schedules timeout, queues `cbA`, logs `6`, queues `cbC`, logs `8`', '`[cbA, cbC]`', '`[timeout]`'],
            ['Micro 1', 'Runs `cbA`: logs `3`, queues `cbNested`, returns -> queues `cbB`', '`[cbC, cbNested, cbB]`', '`[timeout]`'],
            ['Micro 2', 'Runs `cbC`: logs `7`', '`[cbNested, cbB]`', '`[timeout]`'],
            ['Micro 3', 'Runs `cbNested`: logs `4`', '`[cbB]`', '`[timeout]`'],
            ['Micro 4', 'Runs `cbB`: logs `5`', '`[]` (empty!)', '`[timeout]`'],
            ['Task 1', 'Runs `timeout`: logs `2`', '`[]`', '`[]`'],
          ],
        },
      },
      {
        heading: 'Microtask Batching & Reentrancy-Safe Snapshots',
        body: [
          "Now let's apply microtasks to a real engineering problem: **batching**. Suppose a user clicks a filter button that synchronously updates three state variables in a row: `setSort('price')`, `setInStock(true)`, and `setMaxPrice(50)`. Without batching, the UI would wastefully re-render three times in the same millisecond—twice with half-finished state!",
          "With `queueMicrotask()`, you push each update into a `pending` array and schedule **one** flush only if `scheduled` is currently `false`. All three synchronous calls land in the same array, and as soon as the call stack finishes, the single microtask runs and flushes `['sort', 'inStock', 'maxPrice']` together—before the browser even paints a frame!",
          "Here is the classic production bug to avoid (**reentrancy**): what if the user's `flush(batch)` callback triggers *another* `push('follow-up')`—or throws an exception? If you waited until *after* calling `flush(pending)` to clear `pending = []` and set `scheduled = false`, the follow-up update would be wiped out or lost forever, and a throw would leave `scheduled = true` permanently wedging the batcher! Always **detach the pending array snapshot and reset flags BEFORE calling user code**.",
        ],
        code: {
          label: 'Reentrancy-safe microtask batcher',
          language: 'js',
          source: `function createBatcher(onFlush) {
  let pending = []
  let scheduled = false

  function flush() {
    // Detach snapshot and reset BEFORE invoking user code!
    const snapshot = pending
    pending = []
    scheduled = false
    onFlush(snapshot)
  }

  return {
    push(item) {
      pending.push(item)
      if (!scheduled) {
        scheduled = true
        queueMicrotask(flush)
      }
    },
  }
}`,
          explanation:
            "Swapping `const snapshot = pending; pending = []; scheduled = false` before `onFlush(snapshot)` guarantees two invariants: (1) if `onFlush` pushes a new item, it creates a brand-new `pending` array and schedules a clean second microtask instead of mutating `snapshot` mid-loop; (2) if `onFlush` throws, the batcher stays completely healthy for future pushes.",
        },
      },
    ],
    workedExample: {
      title: 'Tracing a Reentrant Microtask Batcher',
      scenario:
        "You are building a lightweight notification coalescer with `createBatcher`. A synchronous handler pushes `'a'`, `'b'`, and `'c'` in a burst. During flush, seeing `'b'` triggers a reentrant `batch.push('follow-up')`. Prove that the first burst coalesces into one flush, `'follow-up'` flushes cleanly in a second microtask (never lost!), and both finish before `setTimeout(..., 0)`.",
      steps: [
        {
          label: 'Create the batcher with a reentrant callback',
          detail:
            "Inside `onFlush(items)`, log `items.join(', ')`. When `items.includes('b')`, call `batch.push('follow-up')` to simulate a state listener scheduling derived work.",
        },
        {
          label: 'Schedule a `setTimeout(..., 0)` sentinel first',
          detail:
            'Scheduling a zero-delay timer before the synchronous pushes lets us verify that even the *second* reentrant microtask runs before the task queue.',
        },
        {
          label: "Push `'a'`, `'b'`, and `'c'` synchronously",
          detail:
            "Only the first push sees `scheduled === false` and queues `flush`. Pushes `'b'` and `'c'` simply append to `pending`.",
        },
        {
          label: 'Observe snapshot detachment in action',
          detail:
            "When `flush` #1 starts, `snapshot` gets `['a', 'b', 'c']` and `pending` resets to `[]` with `scheduled = false`. When `onFlush` calls `batch.push('follow-up')`, a fresh `pending = ['follow-up']` queues `flush` #2.",
        },
      ],
      solution: {
        label: 'Complete batcher-demo.js',
        language: 'js',
        source: `function createBatcher(onFlush) {
  let pending = []
  let scheduled = false

  function flush() {
    const snapshot = pending
    pending = []
    scheduled = false
    onFlush(snapshot)
  }

  return {
    push(item) {
      pending.push(item)
      if (!scheduled) {
        scheduled = true
        queueMicrotask(flush)
      }
    },
  }
}

setTimeout(() => console.log('timeout: after all microtasks'), 0)

const batch = createBatcher((items) => {
  console.log('flushed:', items.join(', '))
  if (items.includes('b')) {
    batch.push('follow-up')
  }
})

console.log('sync: start')
batch.push('a')
batch.push('b')
batch.push('c')
console.log('sync: end')`,
      },
      result:
        "Exact output:\n`sync: start`\n`sync: end`\n`flushed: a, b, c`\n`flushed: follow-up`\n`timeout: after all microtasks` — proving coalescing, reentrancy safety, and microtask priority.",
    },
    mistakes: [
      {
        title: 'Expecting `setTimeout(fn, 0)` to run before resolved Promises',
        why: '`setTimeout` enters the task (macrotask) queue, which waits until the entire microtask queue drains completely.',
        language: 'js',
        wrong: `setTimeout(() => console.log('1st?'), 0)
Promise.resolve().then(() => console.log('2nd?'))
// Actually prints: '2nd?' then '1st?'`,
        right: `Promise.resolve().then(() => console.log('microtask: 1st'))
setTimeout(() => console.log('task: 2nd'), 0)`,
        fix: 'Remember microtasks (Promise reactions, `queueMicrotask`) always drain completely before the next task runs.',
      },
      {
        title: 'Thinking `new Promise(executor)` delays the executor',
        why: 'The executor function runs synchronously at construction time; only `.then()`/`.catch()`/`.finally()` callbacks are queued as microtasks.',
        language: 'js',
        wrong: `console.log('A')
new Promise((resolve) => {
  console.log('B (thought this was async!)')
  resolve()
})
console.log('C')`,
        right: `// Exact synchronous order is A -> B -> C.
// Only code inside .then(...) runs later as a microtask.`,
        fix: 'Put async-only expectations inside `.then()` or after `await`, never assuming the executor itself is deferred.',
      },
      {
        title: 'Clearing `pending` and `scheduled` AFTER calling user code',
        why: 'If `onFlush` pushes a new item, clearing afterward erases it; if `onFlush` throws, `scheduled` stays `true` forever and deadlocks the batcher.',
        language: 'js',
        wrong: `function flush() {
  onFlush(pending) // if this pushes or throws -> broken!
  pending = []
  scheduled = false
}`,
        right: `function flush() {
  const snapshot = pending
  pending = []
  scheduled = false
  onFlush(snapshot)
}`,
        fix: 'Always snapshot the pending array and reset queue flags *before* invoking any external callback.',
      },
    ],
    recap: [
      'The event loop runs the call stack to empty, drains the **entire** microtask queue, optionally paints, then runs **one** task from the task queue.',
      '`Promise.then/catch/finally`, code after `await`, and `queueMicrotask()` always run before `setTimeout(fn, 0)`.',
      'Inside `new Promise(executor)`, the executor runs synchronously; inside an `async` function, everything before the first `await` runs synchronously.',
      'To trace async snippets without guessing, track three lists: Console Output, Microtask Queue (FIFO), and Task Queue (FIFO).',
      'When batching updates with `queueMicrotask`, detach `pending` and reset `scheduled = false` **before** calling user code for reentrancy and error safety.',
    ],
    tasks: [
      {
        title: 'Predict and Verify an `async/await` Execution Trace',
        prompt:
          'Write down your predicted console output before running a snippet mixing synchronous logs, an `async` function, `queueMicrotask`, and `setTimeout(..., 0)`—then confirm it in DevTools.',
        steps: [
          'Copy the snippet with logs `S1`, `A1` (before `await`), `A2` (after `await`), `M1` (`queueMicrotask`), `S2`, and `T1` (`setTimeout 0`).',
          'Draw the Microtask and Task queues on paper step by step to predict the exact 6-line order.',
          'Run the snippet in the browser Console or Node.js.',
          'Compare every line and explain why `A1` appeared before `S2` and `T1` appeared last.',
        ],
        expected:
          'Exact verified output: `S1`, `A1`, `S2`, `A2`, `M1`, `T1` (when `run()` is called before `queueMicrotask`).',
        reference: {
          label: 'Reference trace-check.js',
          language: 'js',
          source: `async function run() {
  console.log('A1')
  await Promise.resolve()
  console.log('A2')
}

console.log('S1')
setTimeout(() => console.log('T1'), 0)
run()
queueMicrotask(() => console.log('M1'))
console.log('S2')`,
          note: '`run()` prints `A1` synchronously, hits `await Promise.resolve()` and queues `A2` as a microtask, then `M1` is queued after `A2`, `S2` finishes sync work, microtasks drain (`A2`, `M1`), and `T1` runs last.',
        },
      },
      {
        title: 'Prove Your Batcher Survives a Thrown Error',
        prompt:
          'Extend `createBatcher` with a test where the first flush throws `new Error("boom")`, then push a second burst in a later `setTimeout` and prove it still flushes cleanly.',
        steps: [
          'Add a counter `call = 0` inside `onFlush`.',
          'On `call === 1`, log the batch items and throw `new Error("boom")`.',
          'In `setTimeout(..., 10)`, push `\'x\'` and `\'y\'`.',
          'Verify `call === 2` still runs and logs `\'x, y\'`.',
        ],
        expected:
          'Because `pending` and `scheduled` reset *before* calling `onFlush`, the batcher never locks up after the first failure.',
      },
    ],
    questions: [
      {
        question: "What exact order does `async function run() { console.log('A'); await Promise.resolve(); console.log('B') }; console.log('C'); run(); console.log('D')` log?",
        options: [
          '`C, D, A, B`',
          '`C, A, B, D`',
          '`C, A, D, B`',
          '`A, B, C, D`',
        ],
        correct: 2,
        explanation:
          '`C` logs first. Calling `run()` executes `A` synchronously up to `await`, schedules `B` as a microtask, and returns control to the caller so `D` logs next. Finally the microtask queue drains and logs `B`.',
      },
      {
        question: 'Why does `queueMicrotask(fn)` run before `setTimeout(fn, 0)` even when both are called in the same synchronous block?',
        options: [
          '`queueMicrotask` runs on a second CPU core.',
          'The event loop drains the entire microtask queue before picking the next task (macrotask) such as `setTimeout`.',
          '`setTimeout(fn, 0)` always waits at least 1 full second.',
          '`queueMicrotask` runs synchronously inside the current function.',
        ],
        correct: 1,
        explanation:
          'After the call stack clears, the event loop empties every queued microtask (including newly queued ones) before taking a single task from the task queue.',
      },
      {
        question: 'In a microtask batcher, why must you run `const batch = pending; pending = []; scheduled = false` BEFORE calling `onFlush(batch)`?',
        options: [
          'JavaScript forbids reading arrays inside callbacks.',
          'It makes `queueMicrotask` skip the task queue.',
          'So reentrant `push()` calls inside `onFlush` queue a fresh next microtask safely, and thrown errors cannot leave `scheduled` stuck at `true`.',
          'Because `pending.push()` converts arrays into objects.',
        ],
        correct: 2,
        explanation:
          'Detaching the snapshot and resetting flags first prevents losing reentrant updates, avoids mutating the array being iterated, and prevents permanent lockup if `onFlush` throws.',
      },
    ],
    xray: 'loop',
    xrayNote:
      'Watch the Event Loop X-ray animate each item moving from the Call Stack into the Microtask Queue vs Task Queue—notice the microtask tray emptying completely before the timer fires.',
    nextPreview:
      'Next in Day 31, we connect JavaScript to real servers over HTTP using `fetch`—handling status codes, `response.ok`, safe URL encoding, JSON POSTs, and network errors.',
  },
  {
    day: 31,
    title: 'HTTP Requests with fetch & Error Handling',
    kind: 'Concept',
    topics: [
      'HTTP request & response anatomy',
      'Two-step fetch & body parsing',
      'response.ok vs network rejection',
      'encodeURIComponent & URLSearchParams',
      'POSTing JSON cleanly',
    ],
    minutes: 30,
    overview:
      "`fetch()` is the modern browser API for talking to backend servers over HTTP. It looks deceptively simple—just one function call—until a `404 Not Found` silently pretends to succeed, a search query containing `'C++ & JS'` breaks your URL, or calling `response.json()` twice throws an error! In this lesson you will review HTTP request/response anatomy, understand the two-step `fetch` lifecycle, separate HTTP status errors from network failures using `response.ok`, build safe URLs with `encodeURIComponent` and `URLSearchParams`, and POST JSON cleanly.",
    objectives: [
      'Identify the core parts of an HTTP request and response (method, URL, headers, body, and status code class).',
      'Explain the two-step `fetch` lifecycle—headers arrive first, then the body stream is consumed once with `.json()` or `.text()`.',
      'Check `response.ok` and `response.status` so HTTP `4xx`/`5xx` errors are properly separated from network/offline rejections.',
      'Construct safe URLs with `encodeURIComponent` (path segments) and `URLSearchParams` (queries), and send JSON payloads with proper headers.',
    ],
    prerequisites: 'Day 1–2 HTTP basics and Day 29 `async`/`await` error handling',
    sections: [
      {
        heading: 'Anatomy of an HTTP Request and Response',
        body: [
          "Think of HTTP like mailing a structured form letter to a government office and receiving a stamped reply envelope. Your **request** carries four key pieces: the **method** (`GET` to read, `POST` to create, `PATCH` to partially update, `DELETE` to remove), the **URL** (origin + path + optional query string), **headers** (metadata such as `Accept` or `Content-Type`), and an optional **body** (used for `POST`/`PATCH`, never normally for `GET`).",
          "The server sends back a **response** containing a **status code** (like `200`, `201`, `204`, `400`, `404`, or `500`), **response headers** (telling you `content-type: application/json`), and an optional **body stream** holding the data.",
          "Memorize the five status code families by their first digit: `2xx` means success, `3xx` redirects, `4xx` means the client sent a bad/unauthorized/missing request, and `5xx` means something broke on the server side.",
        ],
        table: {
          columns: ['Status range / code', 'Meaning', '`response.ok`', 'Typical app action'],
          rows: [
            ['`200 OK` / `201 Created`', 'Request succeeded (JSON/text body)', '`true`', 'Parse body and update UI'],
            ['`204 No Content`', 'Succeeded with **empty** body (common on DELETE)', '`true`', 'Return `null` — do NOT call `.json()`!'],
            ['`400` / `401` / `403` / `404`', 'Client error (invalid input, auth, missing item)', '`false`', 'Show helpful message; fix request or prompt login'],
            ['`500` / `503`', 'Server crash or temporary overload', '`false`', 'Log details and offer a retry button'],
          ],
        },
        points: [
          'Read `response.status` (number) and `response.headers.get("content-type")` before assuming a body is JSON.',
          '`GET` requests carry parameters in the URL query string, not in a request body.',
          'Never skip checking `204 No Content` before calling `response.json()`—parsing an empty body throws a `SyntaxError`.',
        ],
      },
      {
        heading: 'The Two-Step `fetch` Lifecycle',
        body: [
          "Why does fetching JSON take **two** `await` calls instead of one? Because `fetch(url)` resolves as soon as the server sends back the **status line and headers**—potentially before a large response body has finished downloading! Step 1 (`await fetch(...)`) gives you a `Response` object with metadata (`status`, `ok`, `headers`). Step 2 (`await response.json()` or `await response.text()`) streams and parses the body bytes.",
          "Here is a critical rule: a `Response` body is a **one-time stream**. Once you call `await response.json()` or `await response.text()`, that stream is consumed (`response.bodyUsed === true`). Calling `.json()` or `.text()` a second time throws `TypeError: Body has already been consumed`. If you ever need to inspect raw text *and* parse JSON on failure, read `await response.text()` once, then pass it to `JSON.parse()` inside `try/catch`.",
        ],
        code: {
          label: 'Reading the body once with content-type and 204 safety',
          language: 'js',
          source: `async function parseResponseBody(response) {
  if (response.status === 204) return null

  const type = response.headers.get('content-type') ?? ''
  if (type.includes('application/json')) {
    return response.json()
  }
  return response.text()
}`,
          explanation:
            "Checking `response.status === 204` prevents empty-body JSON crashes. Checking `content-type` ensures an HTML error page from a proxy falls through to `.text()` cleanly instead of blowing up inside `response.json()`.",
        },
      },
      {
        heading: 'Why HTTP 404 & 500 Do NOT Reject `fetch`',
        body: [
          "This is the number-one `fetch` surprise for JavaScript beginners: **an HTTP `404 Not Found` or `500 Internal Server Error` does NOT cause `fetch()` to reject!** From `fetch()`'s point of view, the browser successfully talked to the server and received a valid HTTP envelope back—the stamp just happened to say `404` instead of `200`.",
          "`fetch()` rejects **only** when the HTTP exchange itself could not complete: no internet connection, DNS failure, server unreachable, blocked CORS policy, or an aborted request (`AbortError`).",
          "Because of that, you should always check `if (!response.ok)` (which is `true` whenever `status` is **not** in `200–299`) and throw your own `HttpError` carrying `response.status`. That cleanly separates **HTTP errors** (server replied with `404`/`500`) from **network errors** (`TypeError` when offline), giving users accurate recovery guidance.",
        ],
        code: {
          label: 'Separating HttpError from network errors',
          language: 'js',
          source: `class HttpError extends Error {
  constructor(status, message, body = null) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.body = body
  }
}

async function fetchJson(url, options) {
  let response
  try {
    response = await fetch(url, options)
  } catch (err) {
    // Re-throw network/CORS/abort failures distinctly.
    throw err
  }

  const data = response.status === 204 ? null : await response.json().catch(() => null)

  if (!response.ok) {
    const serverMsg = data && typeof data.error === 'string' ? data.error : 'Request failed'
    throw new HttpError(response.status, serverMsg + ' (HTTP ' + response.status + ')', data)
  }
  return data
}`,
          explanation:
            "Notice how `catch (err)` in the caller can now inspect `err instanceof HttpError`: show `'Item not found'` for `err.status === 404`, `'Server busy — retry shortly'` for `503`, or `'Check your internet connection'` when it is a network `TypeError`.",
        },
      },
      {
        heading: 'Safe URLs (`encodeURIComponent`, `URLSearchParams`) & POSTing JSON',
        body: [
          "Never glue raw user input straight into a URL with `+` or template strings. Suppose a user searches for `'C++ & JS?'` or opens a tag named `'a/b#top'`. Characters like `/`, `?`, `#`, `&`, `+`, and spaces have special meaning inside URLs—gluing them in unescaped breaks query parameters or alters the URL path!",
          "Use the right encoder for each part of the URL: **`encodeURIComponent(segment)`** for dynamic **path segments** (such as `/api/tags/` + `encodeURIComponent('JS/TS?')`), and **`URLSearchParams`** for **query strings** (`?q=...&page=2`).",
          "When sending JSON in a `POST` or `PATCH` request, include three things together: `method: 'POST'`, `headers: { 'Content-Type': 'application/json', Accept: 'application/json' }`, and `body: JSON.stringify(payload)`. Forgetting `Content-Type` causes many backends to ignore the body; forgetting `JSON.stringify()` sends the literal text `'[object Object]'`!",
        ],
        code: {
          label: 'Safe URL encoding and POSTing JSON',
          language: 'js',
          source: `const tag = 'JS/TS?'
const safePath = '/api/tags/' + encodeURIComponent(tag)
console.log('Path:', safePath)

const params = new URLSearchParams({ q: 'react hooks', page: '2' })
console.log('Query:', '/api/search?' + params.toString())

async function createBookmark(payload) {
  return fetchJson('/api/bookmarks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })
}`,
          explanation:
            "`encodeURIComponent('JS/TS?')` escapes `/` and `?` so they stay safely inside one path segment. `URLSearchParams` formats key/value query pairs cleanly using form-urlencoded rules (turning spaces into `+`).",
          output: `Path: /api/tags/JS%2FTS%3F
Query: /api/search?q=react+hooks&page=2`,
        },
        points: [
          'Use `encodeURIComponent()` for path segments, never raw string interpolation.',
          'Use `URLSearchParams` for query parameters—it handles `&`, `=`, spaces, and repeated keys automatically.',
          'POSTing JSON always needs `method: "POST"`, `Content-Type: application/json`, and `body: JSON.stringify(payload)`.',
        ],
      },
    ],
    workedExample: {
      title: 'Reusable API Client Module (`searchDocs` & `createBookmark`)',
      scenario:
        'Your frontend needs two API functions talking to `/api`: `searchDocs(query, page)` (`GET` with safe query params) and `createBookmark(item)` (`POST` with JSON). Both must treat HTTP `4xx`/`5xx` as structured `HttpError` instances while keeping offline/network failures distinct, and handle `204` responses without crashing.',
      steps: [
        {
          label: 'Define `HttpError` carrying `status` and parsed error payload',
          detail:
            'Subclass `Error` so callers can branch cleanly with `err instanceof HttpError` and inspect `err.status`.',
        },
        {
          label: 'Write one shared `requestJson(url, options)` helper',
          detail:
            'Call `fetch`, inspect `content-type` and `204`, throw `HttpError` whenever `!response.ok`, and otherwise return the parsed body.',
        },
        {
          label: 'Build `searchDocs` and `createBookmark` on top of `requestJson`',
          detail:
            'Encode query params with `URLSearchParams`, encode dynamic IDs with `encodeURIComponent`, and serialize POST bodies with `JSON.stringify` + `Content-Type: application/json`.',
        },
        {
          label: 'Add a helper translating errors into clear user messages',
          detail:
            'Ignore `AbortError`, map `HttpError` `404`/`5xx` to clear messages, and map network `TypeError` to an offline/connection message.',
        },
      ],
      solution: {
        label: 'Complete api-client.js',
        language: 'js',
        source: `export class HttpError extends Error {
  constructor(status, message, body = null) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.body = body
  }
}

async function requestJson(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Accept: 'application/json', ...(options.headers ?? {}) },
  })

  const contentType = response.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')
  const body =
    response.status === 204
      ? null
      : isJson
        ? await response.json().catch(() => null)
        : await response.text()

  if (!response.ok) {
    const detail = body && typeof body === 'object' && typeof body.error === 'string'
      ? body.error
      : 'HTTP ' + response.status
    throw new HttpError(response.status, detail, body)
  }

  return body
}

export function searchDocs(query, page = 1) {
  const params = new URLSearchParams({ q: query.trim(), page: String(page) })
  return requestJson('/api/docs?' + params.toString())
}

export function getDocBySlug(slug) {
  return requestJson('/api/docs/' + encodeURIComponent(slug))
}

export function createBookmark(payload) {
  return requestJson('/api/bookmarks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function formatApiError(err) {
  if (err?.name === 'AbortError') return ''
  if (err instanceof HttpError) {
    if (err.status === 404) return 'That item could not be found.'
    if (err.status >= 500) return 'Server error—please try again shortly.'
    return err.message
  }
  return 'Network error—check your connection and retry.'
}`,
      },
      result:
        "Calling `searchDocs('C++ & JS?', 2)` safely encodes `/api/docs?q=C%2B%2B+%26+JS%3F&page=2`. HTTP `404` throws `HttpError(404, ...)` which `formatApiError` turns into `'That item could not be found.'`, while pulling the network cable rejects with `TypeError` and turns into `'Network error—check your connection and retry.'`",
    },
    mistakes: [
      {
        title: 'Skipping `if (!response.ok)` after `await fetch(url)`',
        why: '`fetch` resolves normally on HTTP `404` and `500` responses, so your app silently renders error payloads as if they were valid data.',
        language: 'js',
        wrong: `const res = await fetch('/api/users/999')
const user = await res.json() // 404 error JSON treated as a user!
renderUser(user.name)`,
        right: `const res = await fetch('/api/users/999')
if (!res.ok) throw new HttpError(res.status, 'Failed to load user')
const user = await res.json()
renderUser(user.name)`,
        fix: 'Always guard with `if (!res.ok)` and throw an error containing `res.status` before consuming the payload as success data.',
      },
      {
        title: 'Concatenating raw user input straight into URLs',
        why: 'Characters like `?`, `&`, `#`, `+`, and `/` break query parsing or navigate to the wrong endpoint path.',
        language: 'js',
        wrong: `fetch('/api/search?q=' + query + '&tag=' + tag)`,
        right: `const params = new URLSearchParams({ q: query, tag })
fetch('/api/search?' + params.toString())`,
        fix: 'Use `URLSearchParams` for query strings and `encodeURIComponent()` for dynamic path segments.',
      },
      {
        title: 'Forgetting `Content-Type` or `JSON.stringify()`, or reading the body twice',
        why: 'Raw objects stringify to `\'[object Object]\'`, missing headers confuse parsers, and a `Response` stream can only be read once.',
        language: 'js',
        wrong: `await fetch('/api/notes', { method: 'POST', body: { title: 'Hi' } })
const raw = await res.text()
const json = await res.json() // TypeError: body already used!`,
        right: `await fetch('/api/notes', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Hi' }),
})
const raw = await res.text()
const json = raw ? JSON.parse(raw) : null`,
        fix: 'Serialize POST bodies with `JSON.stringify()`, set `Content-Type: application/json`, and consume each `Response` body stream exactly once.',
      },
    ],
    recap: [
      'HTTP requests pair a method, URL, headers, and optional body; responses return a status code, headers, and a one-time body stream.',
      '`fetch()` runs in two async steps: headers first (`await fetch`), then body parsing (`await response.json()` or `.text()`).',
      'HTTP `404` and `500` do **not** reject `fetch()`—always check `response.ok` and throw a custom `HttpError` carrying `response.status`.',
      'Network failures, DNS errors, CORS blocks, and aborts reject `fetch()` directly; keep them distinct from HTTP status errors.',
      'Use `encodeURIComponent()` for path segments, `URLSearchParams` for query strings, and `Content-Type: application/json` + `JSON.stringify()` for JSON POSTs.',
    ],
    tasks: [
      {
        title: 'Build and Test a Safe URL Builder',
        prompt:
          'Write `buildResourceUrl(category, id, filters)` combining `encodeURIComponent` for path segments and `URLSearchParams` for optional query filters.',
        steps: [
          'Accept `(category, id, filters = {})`.',
          'Build the path as `\'/api/\' + encodeURIComponent(category) + \'/\' + encodeURIComponent(id)`.',
          'Skip `undefined`/`null`/empty-string filter values when populating `URLSearchParams`.',
          'Test with `buildResourceUrl(\'guides\', \'a/b#1\', { q: \'C++ & JS?\', page: 2, empty: \'\' })`.',
        ],
        expected:
          'Output is `\'/api/guides/a%2Fb%231?q=C%2B%2B+%26+JS%3F&page=2\'` with the empty filter omitted.',
        reference: {
          label: 'Reference url-builder.js',
          language: 'js',
          source: `function buildResourceUrl(category, id, filters = {}) {
  const path = '/api/' + encodeURIComponent(category) + '/' + encodeURIComponent(id)
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && String(value) !== '') {
      params.set(key, String(value))
    }
  }
  const query = params.toString()
  return query ? path + '?' + query : path
}

console.log(buildResourceUrl('guides', 'a/b#1', { q: 'C++ & JS?', page: 2, empty: '' }))`,
          note: 'Both `category` and `id` are escaped as path segments so `/` or `#` inside an ID can never alter routing.',
        },
      },
      {
        title: 'Test `fetchJson` Against Mock 200, 204, 404, and Offline Responses',
        prompt:
          'Run `requestJson` against a fake `fetch` stub returning `new Response(...)` objects for `200`, `204`, `404`, and a rejected `TypeError` to verify every error path without needing a live server.',
        steps: [
          'Pass a `Response` with status `200` and JSON header; confirm parsed data returns.',
          'Pass `new Response(null, { status: 204 })`; confirm `null` returns with no `SyntaxError`.',
          'Pass a `404` JSON error body; confirm `HttpError` is thrown with `status === 404`.',
          'Return `Promise.reject(new TypeError(\'Failed to fetch\'))`; confirm `formatApiError` returns the network message.',
        ],
        expected:
          'All four cases behave cleanly with zero unhandled exceptions and clear, distinct messages for HTTP vs network failures.',
      },
    ],
    questions: [
      {
        question: 'When a server replies with HTTP `404 Not Found`, what does `await fetch(url)` do?',
        options: [
          'It rejects automatically with an `HttpNotFoundError`.',
          'It resolves with a `Response` object where `response.ok` is `false` and `response.status` is `404`.',
          'It retries the request three times before rejecting.',
          'It resolves with `null`.',
        ],
        correct: 1,
        explanation:
          '`fetch()` only rejects on network-level failures, CORS blocks, or aborts. Any HTTP response from the server—even `404` or `500`—resolves with `response.ok === false`.',
      },
      {
        question: 'Why should you use `encodeURIComponent()` for path segments and `URLSearchParams` for query parameters?',
        options: [
          'They compress the response payload to reduce bandwidth.',
          'They encrypt the URL for HTTPS security.',
          'They safely escape reserved characters like `/`, `?`, `#`, `&`, `+`, and spaces so user input cannot corrupt the URL structure.',
          '`fetch()` throws a syntax error if URLs do not use them.',
        ],
        correct: 2,
        explanation:
          'Unescaped special characters change how servers parse paths and query strings. Proper encoding preserves the exact literal value you intended.',
      },
      {
        question: 'What happens if you call `await response.text()` and then `await response.json()` on the same `Response` instance?',
        options: [
          'Both return the same content cleanly.',
          'The second call throws a `TypeError` because a `Response` body stream can only be consumed once.',
          'The second call re-fetches the URL automatically.',
          'The second call returns `null`.',
        ],
        correct: 1,
        explanation:
          'Response bodies are single-use streams. If you need both raw text and parsed JSON, call `await response.text()` once and then parse the string with `JSON.parse()`.',
      },
    ],
    xray: 'http',
    xrayNote:
      'Open the HTTP X-ray to inspect the full round-trip: method, encoded URL, headers arriving first (step 1), status code check (`response.ok`), and one-time body parsing (step 2).',
    nextPreview:
      'Next in Day 32, we tame rapid user interactions with `AbortController`, trailing debounce, leading throttle, and `requestAnimationFrame`.',
  },
  {
    day: 32,
    title: 'Controlling Async Flows: AbortController, Debounce & Throttle',
    kind: 'Walkthrough',
    topics: [
      'Why rapid events break naive apps',
      'AbortController & one-way AbortSignal',
      'Trailing debounce & cancel()',
      'Leading throttle & performance.now()',
      'requestAnimationFrame for visual updates',
    ],
    minutes: 35,
    overview:
      "Real users do not politely wait for your API before pressing the next key, nor do they scroll one pixel per second. Naive apps fire ten search requests while someone types `'javascript'`, let a slow old response overwrite a fast new one, and thrash layout by running heavy code 120 times per second during scroll. In this walkthrough you will build four essential flow controllers from scratch: **`AbortController`** to cancel obsolete work cleanly, **trailing debounce** to wait for pauses, **leading throttle** to pace continuous drags and clicks, and **`requestAnimationFrame`** to align visual updates with the browser's paint cycle.",
    objectives: [
      'Use `AbortController` and one-way `AbortSignal` to cancel superseded requests, ignore `AbortError`, and protect active references with `active === own`.',
      'Build a trailing `debounce(fn, delay)` helper handling the timer ID `0` gotcha, preserving `this` and arguments, and exposing `.cancel()`.',
      'Build a leading `throttle(fn, wait)` helper using `performance.now()` and `last = -Infinity` so the first call runs immediately.',
      'Explain when to wrap scroll/resize visual DOM writes inside `requestAnimationFrame` instead of raw timers.',
    ],
    prerequisites: 'Day 29–31 `async`/`await`, timers, and `fetch()`',
    sections: [
      {
        heading: 'Why Rapid Typing & Scrolling Break Naive Apps',
        body: [
          "Type `'javascript'` quickly into a naive search box and ten separate network calls launch back to back (`'j'`, `'ja'`, `'jav'`, ...). That wastes bandwidth, trips rate limits, and triggers a notorious bug called a **race condition**: if the slow response for `'ja'` (taking 900 ms) arrives *after* the fast response for `'javascript'` (taking 150 ms), your screen suddenly shows `'ja'` results beneath the `'javascript'` query!",
          "Scrolling, resizing, and dragging fire even faster—often 60 to 120 events per second. Running heavy calculations or layout reads on every event drops frames and makes the UI feel sticky. Each tool in this lesson solves a distinct timing problem—think of them as four specialized traffic controllers working together.",
        ],
        table: {
          columns: ['Control', 'Plain-English job', 'Everyday analogy', 'Best use case'],
          rows: [
            ['`AbortController`', 'Cancel superseded in-flight async work', 'Calling the courier back to stop an old delivery', 'Cancelling previous `fetch()` on a new query'],
            ['Trailing debounce', 'Wait until events pause for `delay` ms, then run once', 'Elevator door waiting for people to stop walking in', 'Live search box, autosave draft after typing stops'],
            ['Leading throttle', 'Run immediately, then allow at most once per `wait` ms', 'Camera shutter taking one shot per stride', 'Continuous drag, scroll progress sampling, double-click pacing'],
            ['`requestAnimationFrame`', 'Run once right before the next browser screen paint', 'Updating a flipbook right before turning the page', 'Sticky headers, parallax, smooth visual measurements'],
          ],
        },
        points: [
          'Combine debounce + `AbortController` in live search: debounce reduces request count, and `AbortController` stops slow requests that already left.',
          'Use `throttle` when users need continuous feedback *during* a drag or scroll, not only after they stop.',
          'Use `requestAnimationFrame` whenever the callback updates visual styles or positions.',
        ],
      },
      {
        heading: 'Cancelling Work with `AbortController` and One-Way `AbortSignal`',
        body: [
          "Create a fresh controller per request with `const controller = new AbortController()` and pass `{ signal: controller.signal }` into `fetch(url, { signal })` (or your own async helper listening to `signal.addEventListener('abort', ...)`). Calling `controller.abort()` immediately signals the in-flight operation to stop and rejects `fetch` with an error whose `.name` is `'AbortError'`.",
          "Remember two critical rules. First, an `AbortSignal` is **one-way**—like popping a balloon. Once `controller.abort()` is called, `signal.aborted` stays `true` forever; passing that same controller to the next request aborts the next request instantly! Always instantiate a **new** `AbortController` for each new operation.",
          "Second, treat `AbortError` as expected cancellation—never flash a scary red error banner when the user simply typed another letter! And inside `finally`, **never** write `activeController = null` unconditionally: if Request #2 already started and replaced `activeController`, Request #1's late `finally` block would wipe out Request #2's reference! Always guard cleanup with `if (activeController === ownController) activeController = null`.",
        ],
        code: {
          label: 'Safe latest-only async runner with active === own guard',
          language: 'js',
          source: `function createLatestRunner(asyncTask) {
  let active = null

  async function run(input) {
    // Cancel the previous request before starting a fresh one.
    if (active) active.abort()

    const own = new AbortController()
    active = own

    try {
      return await asyncTask(input, own.signal)
    } catch (err) {
      if (err?.name === 'AbortError') return null // expected cancellation
      throw err
    } finally {
      // Only clear if WE are still the latest controller!
      if (active === own) active = null
    }
  }

  function cancel() {
    if (active) {
      active.abort()
      active = null
    }
  }

  return { run, cancel }
}`,
          explanation:
            "Every call to `run()` creates a unique `own` controller. If a newer call arrives before `asyncTask` resolves, it aborts the older `own`, overwrites `active`, and when the older call finishes its `finally` block, `active === own` evaluates to `false` so the newer controller stays safely tracked.",
        },
      },
      {
        heading: 'Trailing Debounce: Timer ID `0`, `this`/Args & `.cancel()`',
        body: [
          "Trailing debounce postpones execution until `delay` milliseconds pass **without** another call. Each new call cancels the previous timer with `clearTimeout(timerId)` and starts a fresh countdown. Once the user pauses typing for `delay` ms, the function fires once with the latest arguments.",
          "Three subtle details separate a toy snippet from a production-ready debounce. First, **never check `if (timerId)`** to test whether a timer is scheduled! Some JavaScript runtimes can return timer ID `0`, which is falsy—always initialize `let timerId = null` and check `if (timerId !== null)`. Second, forward both the call-site `this` binding and all arguments using `fn.apply(this, args)` so debounced methods behave identically to the originals. Third, attach a `.cancel()` method so tearing down a page or clearing a search box cancels any pending timer instead of firing unexpectedly after navigation.",
        ],
        code: {
          label: 'Production-grade trailing debounce with cancel()',
          language: 'js',
          source: `export function debounce(fn, delay) {
  let timerId = null

  function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId)
    const context = this

    timerId = setTimeout(() => {
      timerId = null
      fn.apply(context, args)
    }, delay)
  }

  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
  }

  return debounced
}`,
          explanation:
            "Setting `timerId = null` both when the timer fires and inside `.cancel()` keeps state crisp. Saving `const context = this` before the arrow callback guarantees `fn.apply(context, args)` preserves the caller's `this` value cleanly.",
        },
      },
      {
        heading: 'Leading Throttle (`last = -Infinity`) & `requestAnimationFrame`',
        body: [
          "Unlike debounce (which waits for silence), a **leading throttle** fires **immediately** on the first call, then ignores follow-up calls until `wait` milliseconds have elapsed—perfect for continuous drags, slider updates, or live scroll progress bars.",
          "Use `performance.now()` instead of `Date.now()` because `performance.now()` is **monotonic** (it ticks smoothly upward and never jumps backward if the user's system clock adjusts). And watch this classic bug: if you initialize `let last = 0`, then during the first `wait` ms after page load (when `performance.now()` is e.g. `120 ms` and `wait` is `500 ms`), `now - last` is `120 < 500`, so the very first click gets wrongly dropped! Initializing **`let last = -Infinity`** guarantees `now - (-Infinity)` is `Infinity`, so the first call **always** fires immediately.",
          "For purely visual DOM updates during scrolling or resizing (like shifting a sticky header or updating a progress bar width), wrap the DOM write in **`requestAnimationFrame()`** with a `rafId` guard. `requestAnimationFrame` fires once per display frame (~16.6 ms at 60 Hz, ~8.3 ms at 120 Hz), keeping animations buttery smooth and skipping wasted updates between paints.",
        ],
        code: {
          label: 'Leading throttle and requestAnimationFrame visual scheduler',
          language: 'js',
          source: `export function throttle(fn, wait) {
  let last = -Infinity

  return function throttled(...args) {
    const now = performance.now()
    if (now - last >= wait) {
      last = now
      return fn.apply(this, args)
    }
    return undefined
  }
}

export function createFrameScheduler(renderFn) {
  let rafId = null
  let latestArgs = null

  function schedule(...args) {
    latestArgs = args
    if (rafId !== null) return

    rafId = requestAnimationFrame(() => {
      const argsToRun = latestArgs
      rafId = null
      latestArgs = null
      renderFn(...argsToRun)
    })
  }

  schedule.cancel = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId)
      rafId = null
      latestArgs = null
    }
  }

  return schedule
}`,
          explanation:
            "Notice how `createFrameScheduler` uses the exact same `rafId !== null` pattern (avoiding the ID `0` bug) and detaches `argsToRun` before calling `renderFn`, mirroring Day 30's reentrancy-safe snapshot habit!",
        },
      },
    ],
    workedExample: {
      title: 'Complete `asyncControls.js` Walkthrough',
      scenario:
        'Wire a mock slow search input together with a live scroll-progress indicator. Typing fast must debounce for 250 ms, abort any still-running earlier search, ignore `AbortError`, and only clear the active controller when `active === own`. Scrolling must update the progress bar width via `requestAnimationFrame`, and calling `teardown()` must cancel every pending timer, animation frame, and request.',
      steps: [
        {
          label: 'Write an abort-aware mock async search function',
          detail:
            'Listen to `signal.addEventListener("abort", ...)` to clear the internal `setTimeout` and reject with `DOMException("Aborted", "AbortError")`—matching how real `fetch()` behaves.',
        },
        {
          label: 'Wrap the search runner with `createLatestRunner` and `debounce`',
          detail:
            'Each debounced fire cancels the previous in-flight request before creating a fresh `AbortController`. If `result === null` (aborted), skip rendering quietly.',
        },
        {
          label: 'Throttle scroll analytics and schedule paint updates with `rAF`',
          detail:
            'Keep heavy/visual DOM writes inside `createFrameScheduler` and analytics sampling inside `throttle(logScroll, 250)`.',
        },
        {
          label: 'Provide one `teardown()` cleanup function',
          detail:
            'Call `debouncedSearch.cancel()`, `latestSearch.cancel()`, and `renderProgress.cancel()` so nothing fires after leaving the page.',
        },
      ],
      solution: {
        label: 'Complete async-controls-demo.js',
        language: 'js',
        source: `function mockSearch(query, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      return reject(new DOMException('Search aborted', 'AbortError'))
    }
    const timer = setTimeout(() => {
      resolve(['Result for "' + query + '" #1', 'Result for "' + query + '" #2'])
    }, 300)

    signal.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Search aborted', 'AbortError'))
      },
      { once: true }
    )
  })
}

let activeController = null
async function runLatestSearch(query, onResults) {
  if (activeController) activeController.abort()
  const own = new AbortController()
  activeController = own

  try {
    const items = await mockSearch(query, own.signal)
    if (activeController === own) onResults(query, items)
  } catch (err) {
    if (err?.name !== 'AbortError') console.error('Search error:', err)
  } finally {
    if (activeController === own) activeController = null
  }
}

let debounceTimer = null
function debouncedSearch(query, onResults) {
  if (debounceTimer !== null) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    debounceTimer = null
    runLatestSearch(query, onResults)
  }, 250)
}

function teardown() {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  if (activeController) {
    activeController.abort()
    activeController = null
  }
}

// Simulated rapid typing: only 'javascript' completes and renders.
debouncedSearch('j', console.log)
debouncedSearch('js', console.log)
debouncedSearch('javascript', (q, items) => console.log('Rendered:', q, items))`,
      },
      result:
        "Typing `'j'`, `'js'`, and `'javascript'` quickly cancels the timers for `'j'` and `'js'`, runs only `'javascript'`, and logs `Rendered: javascript [ 'Result for \"javascript\" #1', 'Result for \"javascript\" #2' ]`—and if `'javascript'` were still in flight when a user typed `'json'`, the `AbortController` would immediately clear its timer and suppress `AbortError`.",
    },
    mistakes: [
      {
        title: 'Clearing `activeController = null` unconditionally inside `finally`',
        why: 'When Request #2 supersedes Request #1, Request #1’s late `finally` wipes out Request #2’s active controller—preventing future cancellations!',
        language: 'js',
        wrong: `finally {
  activeController = null // BUG: might erase a newer request!
}`,
        right: `finally {
  if (activeController === own) {
    activeController = null
  }
}`,
        fix: 'Keep a local `const own = controller` and only clear `activeController` when `activeController === own`.',
      },
      {
        title: 'Checking `if (timerId)` or reusing an aborted `AbortController`',
        why: 'Timer ID `0` is falsy in some environments, and an `AbortSignal` stays permanently aborted once triggered.',
        language: 'js',
        wrong: `if (timerId) clearTimeout(timerId) // fails when timerId === 0
const shared = new AbortController()
shared.abort()
fetch('/api/next', { signal: shared.signal }) // aborts instantly!`,
        right: `if (timerId !== null) clearTimeout(timerId)
const next = new AbortController() // fresh controller every call
fetch('/api/next', { signal: next.signal })`,
        fix: 'Use `timerId !== null` for timers/rAF IDs, and create a brand-new `AbortController` for every request.',
      },
      {
        title: 'Initializing a leading throttle with `let last = 0`',
        why: 'Right after page load, `performance.now()` can be smaller than `wait`, causing the very first call to be dropped silently.',
        language: 'js',
        wrong: `let last = 0
if (performance.now() - last >= 500) { /* skipped at t=100ms! */ }`,
        right: `let last = -Infinity
if (performance.now() - last >= 500) { /* ALWAYS fires first! */ }`,
        fix: 'Initialize `last = -Infinity` whenever building a leading throttle with `performance.now()`.',
      },
    ],
    recap: [
      '`AbortController` issues a one-way `AbortSignal`: create a fresh controller per request, ignore `AbortError`, and guard cleanup with `if (active === own)`.',
      'Trailing `debounce` waits for a pause of `delay` ms—check `timerId !== null`, forward `this` and args via `.apply()`, and expose `.cancel()`.',
      'Leading `throttle` runs immediately and paces repeats with `performance.now()` and `last = -Infinity`.',
      '`requestAnimationFrame` aligns visual DOM writes cleanly with the browser’s paint cycle instead of firing redundantly between frames.',
      'Always expose teardown/cancel hooks so pending timers, animation frames, and network requests cannot fire after leaving a view.',
    ],
    tasks: [
      {
        title: 'Build and Test `debounce` with `.cancel()`',
        prompt:
          'Implement `debounce(fn, delay)` with `timerId !== null`, `this`/args forwarding, and `.cancel()`, then verify rapid bursts fire only once.',
        steps: [
          'Write `debounce(fn, delay)` in a scratch JS file.',
          'Call `debounced("a")`, `debounced("b")`, `debounced("c")` synchronously with `delay = 100`.',
          'Confirm only `"c"` logs after ~100 ms.',
          'Call `debounced("d")` and immediately call `debounced.cancel()`, verifying nothing logs afterward.',
        ],
        expected:
          'First burst logs only `"c"` once; cancelled call produces zero logs.',
        reference: {
          label: 'Reference debounce-test.js',
          language: 'js',
          source: `function debounce(fn, delay) {
  let timerId = null
  function debounced(...args) {
    if (timerId !== null) clearTimeout(timerId)
    const self = this
    timerId = setTimeout(() => {
      timerId = null
      fn.apply(self, args)
    }, delay)
  }
  debounced.cancel = () => {
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
  }
  return debounced
}

const log = debounce((msg) => console.log('fired:', msg), 100)
log('a'); log('b'); log('c')
setTimeout(() => { log('d'); log.cancel() }, 150)`,
          note: 'Try invoking `obj.method = debounce(...)` to verify `this` still points to `obj`.',
        },
      },
      {
        title: 'Prove Leading Throttle Fires Immediately at `t = 0`',
        prompt:
          'Write `throttle(fn, 200)` with `last = -Infinity` and call it in a tight loop at `0 ms`, `50 ms`, `100 ms`, and `250 ms`.',
        steps: [
          'Implement `throttle(fn, wait)` using `performance.now()` and `last = -Infinity`.',
          'Invoke immediately at `0 ms` and schedule calls at `50 ms`, `100 ms`, and `250 ms` via `setTimeout`.',
          'Log which calls execute.',
          'Compare briefly with `last = 0` right after script startup.',
        ],
        expected:
          'With `last = -Infinity`, `0 ms` and `250 ms` execute while `50 ms` and `100 ms` are ignored.',
      },
    ],
    questions: [
      {
        question: 'In `finally`, why must you write `if (activeController === own) activeController = null` instead of unconditionally setting `activeController = null`?',
        options: [
          'JavaScript throws a `ReferenceError` without the `if` statement.',
          'Because a newer request may have already replaced `activeController`; clearing unconditionally would erase the newer request’s controller reference.',
          'It prevents `AbortError` from being thrown.',
          'Because `AbortController` cannot be garbage-collected otherwise.',
        ],
        correct: 1,
        explanation:
          'Each request creates its own `own` controller. Checking `activeController === own` ensures an older aborted request never clobbers the reference to a newer active request.',
      },
      {
        question: 'Why does initializing `let last = -Infinity` beat `let last = 0` in a leading throttle using `performance.now()`?',
        options: [
          '`performance.now()` returns negative numbers.',
          '`-Infinity` makes the throttle wait forever before the first call.',
          'Right after page load, `performance.now()` may be smaller than `wait`, so `last = 0` would block the very first call; `-Infinity` guarantees the first call always fires immediately.',
          '`Date.now()` requires `-Infinity`.',
        ],
        correct: 2,
        explanation:
          'Because `performance.now() - (-Infinity)` is always `Infinity` (`>= wait`), the leading edge always executes even at `t = 12 ms` after page load.',
      },
      {
        question: 'What happens if you call `controller.abort()` and then pass `controller.signal` into a second `fetch()` call?',
        options: [
          'The signal automatically resets to `aborted: false`.',
          'The second `fetch()` ignores the old abort and runs normally.',
          'Because `AbortSignal` is one-way, the second `fetch()` rejects immediately with `AbortError`.',
          'The browser creates a new `AbortController` internally.',
        ],
        correct: 2,
        explanation:
          'An `AbortSignal` cannot be un-aborted. Always instantiate a fresh `new AbortController()` for each new request.',
      },
    ],
    xray: 'loop',
    xrayNote:
      'Trace how debounce resets its timer in the task queue, how `AbortController` terminates an older async window immediately, and how `requestAnimationFrame` aligns with paint ticks.',
    nextPreview:
      'Next in Day 33, we introduce TypeScript for JavaScript developers—catching typos and shape bugs right in your editor while understanding type erasure.',
  },
  {
    day: 33,
    title: 'Intro to TypeScript for JavaScript Developers',
    kind: 'Foundation',
    topics: [
      'Static types vs runtime JS (erasure)',
      'Annotations & type inference',
      'interface vs type',
      'Unions, narrowing & optional ?',
      'Generics & Vite/React fit',
    ],
    minutes: 32,
    overview:
      "As JavaScript apps grow beyond one file, small typos silently become production crashes: reading `user.emial` instead of `user.email`, passing a string where a number is expected, or forgetting that `find()` can return `undefined`. **TypeScript** solves this by adding an optional type-checking layer directly on top of JavaScript—catching mistakes in your editor before a user ever runs your code. In this foundation lesson you will learn the golden rule of TypeScript (**types are erased at build time!**), write core annotations, compare `interface` vs `type`, narrow union types safely, write a simple generic helper, and see how TypeScript fits cleanly into Vite and React.",
    objectives: [
      'Explain type erasure: why TypeScript catches bugs during editing/building yet does NOT replace runtime validation for `fetch` or `localStorage`.',
      'Annotate primitives, arrays, and function parameters/returns, and know when to rely on type inference vs explicit annotations (and `unknown` vs `any`).',
      'Model data cleanly with `interface`, `type`, optional properties (`?`), string literal unions, and narrowing (`typeof`, `in`, null checks).',
      'Write and read basic generic functions like `first<T>(items: T[]): T | undefined` and understand Vite’s role alongside `tsc --noEmit`.',
    ],
    prerequisites: 'Day 18–31 JavaScript functions, objects, arrays, and runtime validation',
    sections: [
      {
        heading: 'Why TypeScript Exists — and the Type Erasure Rule',
        body: [
          "Think of TypeScript like an airport baggage gauge plus spellcheck for your code. Before passengers ever board the plane, the gauge checks that every bag fits the compartment and catches typos like `bookmark.titel` or missing `null` checks right inside your editor—with red squiggles and instant autocomplete.",
          "Now remember the **golden rule** of TypeScript: **browsers do NOT execute TypeScript.** When you build your project, TypeScript **erases** every type annotation, `interface`, and `type` alias, emitting plain JavaScript! Just as the airport gauge stays at the gate when the plane takes off, TypeScript disappears completely at runtime.",
          "That single insight prevents the biggest beginner misconception: TypeScript **cannot** validate untrusted JSON arriving from `fetch()` or `localStorage`! At runtime, there are no interfaces left to check bytes coming over the wire—so you still write runtime validators like the ones you practiced in Day 27!",
        ],
        code: {
          label: 'TypeScript input vs emitted JavaScript (types erased!)',
          language: 'js',
          source: `// --- What you write in greet.ts ---
function greet(name: string, times: number): string {
  return ('Hi, ' + name + '! ').repeat(times).trim()
}
const msg = greet('Maya', 2)

// --- What the browser actually runs (greet.js) ---
// function greet(name, times) {
//   return ('Hi, ' + name + '! ').repeat(times).trim()
// }
// const msg = greet('Maya', 2)`,
          explanation:
            "Every `: string` and `: number` annotation vanishes during compilation, leaving clean, zero-overhead JavaScript. TypeScript pays off 100% *before* runtime—during editing, code review, and CI builds.",
        },
        points: [
          'TypeScript is a superset of JavaScript: valid JS values and control flow still work the same way at runtime.',
          'Type annotations disappear completely after compilation (type erasure).',
          'Always keep runtime validation for external boundaries (`fetch` JSON, `localStorage`, URL params, user forms).',
        ],
      },
      {
        heading: 'Basic Annotations, Type Inference & `unknown` vs `any`',
        body: [
          "TypeScript starts with the familiar JavaScript primitives—`string`, `number`, `boolean`, `null`, and `undefined`—plus array syntax (`string[]` or `Array<number>`) and function annotations specifying parameter types and return types (use `void` when a function returns nothing meaningful).",
          "You do **not** have to annotate every single variable! **Type inference** automatically figures out `const count = 0` is `number` and `const label = 'Save'` is `string`. Annotate **function parameters** (TypeScript cannot guess what callers will pass), **empty arrays** (`const tags: string[] = []`), and tricky return contracts where explicit intent helps future readers.",
          "When you genuinely do not know a value's type yet—such as raw `JSON.parse()` output—**avoid `any`**. `any` disables all type checking for everything that touches it, quietly reintroducing the exact bugs TypeScript exists to prevent. Use **`unknown`** instead: it safely accepts any value, yet forces you to check its type before reading properties or calling methods.",
        ],
        code: {
          label: 'Annotations, inference, and safe unknown vs risky any',
          language: 'js',
          source: `// Inferred automatically:
let score = 0              // inferred as number
const title = 'Bookmarks'  // inferred as string

// Annotate empty arrays and function boundaries:
const tags: string[] = []

function formatTotal(price: number, qty: number): string {
  return '$' + (price * qty).toFixed(2)
}

// unknown forces a check before use (safe):
function describe(value: unknown): string {
  if (typeof value === 'string') return value.toUpperCase()
  if (typeof value === 'number') return String(value)
  return 'other'
}

// formatTotal('10', 2) // Compile error: string is not assignable to number!`,
          explanation:
            "Inside `describe(value: unknown)`, TypeScript forbids calling `value.toUpperCase()` until `typeof value === 'string'` proves it is safe. That turns guessing into compiler-verified logic.",
        },
      },
      {
        heading: 'Modeling Data: `interface`, `type`, Unions, Optional `?` & Narrowing',
        body: [
          "To describe the shape of objects, TypeScript gives you **`interface`** and **`type`**. For plain object shapes, they work almost identically; teams commonly use `interface` for object contracts and React props (since interfaces can be extended cleanly with `extends`), and `type` for **unions** (such as `type Status = 'idle' | 'loading' | 'error'`), tuples, and composed types.",
          "Add `?` after a property name—like `note?: string`—to mark it optional (meaning it may be `string` or `undefined`). Whenever a variable holds a **union** (like `string | null` or `{ kind: 'ok'; data: string } | { kind: 'error'; message: string }`), TypeScript uses **narrowing**: inside an `if` check using `typeof`, `'key' in obj`, `!== null`, or a shared tag like `result.kind === 'ok'`, the compiler automatically narrows the type to the exact branch you proved!",
        ],
        table: {
          columns: ['Feature', '`interface`', '`type`'],
          rows: [
            ['Object shapes (`{ id: string }`)', 'Yes (great default for objects & props)', 'Yes'],
            ['String / number unions (`"a" | "b"`)', 'No', 'Yes — primary strength'],
            ['Extending another shape', '`interface Admin extends User {}`', '`type Admin = User & { role: string }`'],
            ['Declaration merging (same name twice)', 'Yes (merges automatically)', 'No (duplicate identifier error)'],
          ],
        },
        code: {
          label: 'Interfaces, optional properties, discriminated unions & narrowing',
          language: 'js',
          source: `interface Bookmark {
  id: string
  title: string
  note?: string // optional: string | undefined
}

type LoadResult =
  | { kind: 'ok'; items: Bookmark[] }
  | { kind: 'error'; message: string }

function summarize(result: LoadResult): string {
  if (result.kind === 'error') {
    return 'Error: ' + result.message // narrowed to error branch!
  }
  const firstNote = result.items[0]?.note
  return result.items.length + ' saved' + (firstNote ? ' (' + firstNote.trim() + ')' : '')
}`,
          explanation:
            "Checking `result.kind === 'error'` proves `result` only has `message` in the `if` branch and only has `items` after it. Because `note?` is optional, we safely check `if (firstNote)` before calling `.trim()`.",
        },
      },
      {
        heading: 'Generics Basics & How TypeScript Fits Vite and React',
        body: [
          "Suppose you want a helper `first(items)` that returns the first element of an array—or `undefined` if empty. If you type it as `items: any[]`, you lose all safety on the return value. If you write `firstString` and `firstNumber`, you duplicate identical code. **Generics** solve this with a type placeholder `<T>`—like a labeled shipping box that carries *whatever* type you put inside!",
          "Writing `function first<T>(items: T[]): T | undefined { return items[0] }` lets TypeScript fill in `T` automatically at every call site: `first([10, 20])` returns `number | undefined`, while `first(['a', 'b'])` returns `string | undefined`. You already benefit from built-in generics whenever you write `Promise<User[]>` or `Record<string, number>`.",
          "In Phase 3, you will use **Vite** with React and `.ts`/`.tsx` files. Vite strips TypeScript types blazingly fast so your dev server reloads instantly—however, Vite **does not run full type checking** on every save! That is why projects run `tsc --noEmit` in package scripts and CI to verify zero type errors across the entire codebase before shipping.",
        ],
        code: {
          label: 'Generic first<T> helper — inferred safely at every call site',
          language: 'js',
          source: `function first<T>(items: T[]): T | undefined {
  return items[0]
}

const firstNum = first([10, 20, 30])   // inferred: number | undefined
const firstWord = first(['hi', 'bye']) // inferred: string | undefined

// Built-in generic examples you will see daily in React & APIs:
// Promise<Bookmark[]>       -> resolves to an array of Bookmarks
// Record<string, number>    -> object mapping string keys to numbers

if (firstWord !== undefined) {
  console.log(firstWord.toUpperCase()) // safe after narrowing!
}`,
          explanation:
            "Notice you never had to write `first<number>([10, 20, 30])`—TypeScript infers `T = number` from the array argument and preserves `number | undefined` on the return value!",
          output: 'HI',
        },
        points: [
          'Think of `<T>` as a type variable filled in by the caller’s argument.',
          'Always narrow `T | undefined` before calling methods on the result of `first(items)`.',
          'In Vite projects, Vite strips types fast for dev/build while `tsc --noEmit` performs full type checking.',
        ],
      },
    ],
    workedExample: {
      title: 'Migrating Bookmark Utilities from JS to TypeScript',
      scenario:
        "You have a plain JavaScript bookmark module that stores items, groups them by a key, and parses JSON from `localStorage`. Convert its contracts to TypeScript using an `interface`, a discriminated union, a generic `groupBy` helper, and a runtime type-guard function `isBookmark(value: unknown): value is Bookmark`—so compile-time AND runtime safety work together!",
      steps: [
        {
          label: 'Define `Bookmark` and `ParseResult`',
          detail:
            'Mark `tag?: string` optional on `Bookmark`, and use a discriminated union for `ok` vs `error` results.',
        },
        {
          label: 'Write a runtime type guard for `unknown` JSON',
          detail:
            'Returning `value is Bookmark` tells TypeScript: when this function returns `true` at runtime, `value` truly satisfies `Bookmark`.',
        },
        {
          label: 'Type `groupBy<T>` generically',
          detail:
            'Accept `items: T[]` and `getKey: (item: T) => string`, returning `Record<string, T[]>` so it works for bookmarks or any other record type.',
        },
      ],
      solution: {
        label: 'TypeScript example — bookmarkUtils.ts',
        language: 'js',
        source: `export interface Bookmark {
  id: string
  title: string
  url: string
  tag?: string
}

export type ParseResult =
  | { kind: 'ok'; data: Bookmark[] }
  | { kind: 'error'; message: string }

export function isBookmark(value: unknown): value is Bookmark {
  if (typeof value !== 'object' || value === null) return false
  const rec = value as Record<string, unknown>
  return (
    typeof rec.id === 'string' &&
    typeof rec.title === 'string' &&
    typeof rec.url === 'string' &&
    (rec.tag === undefined || typeof rec.tag === 'string')
  )
}

export function parseBookmarks(raw: unknown): ParseResult {
  if (!Array.isArray(raw)) {
    return { kind: 'error', message: 'Expected an array of bookmarks.' }
  }
  const valid = raw.filter(isBookmark)
  return { kind: 'ok', data: valid }
}

export function groupBy<T>(items: T[], getKey: (item: T) => string): Record<string, T[]> {
  const groups: Record<string, T[]> = {}
  for (const item of items) {
    const key = getKey(item)
    if (!groups[key]) groups[key] = []
    groups[key].push(item)
  }
  return groups
}

// Usage:
const result = parseBookmarks([{ id: '1', title: 'MDN', url: 'https://mdn.io', tag: 'docs' }])
if (result.kind === 'ok') {
  const byTag = groupBy(result.data, (b) => b.tag ?? 'untagged')
  console.log(Object.keys(byTag)) // ['docs']
}`,
      },
      result:
        "If someone typos `b.titel` or forgets `?? 'untagged'` for optional `b.tag`, TypeScript catches it instantly before runtime. And if corrupt JSON arrives in `localStorage`, `isBookmark()` catches it cleanly at runtime!",
    },
    mistakes: [
      {
        title: 'Using `as User` on `fetch` or `JSON.parse` output without runtime checks',
        why: 'Type assertions (`as`) do NOT inspect or validate data—they simply silence the compiler and vanish at runtime.',
        language: 'js',
        wrong: `const data = await res.json() as Bookmark // NO runtime check!
console.log(data.title.toUpperCase()) // crashes if server sends null/error!`,
        right: `const raw: unknown = await res.json()
if (!isBookmark(raw)) throw new Error('Invalid bookmark shape')
console.log(raw.title.toUpperCase()) // checked at runtime AND narrowed!`,
        fix: 'Treat external JSON as `unknown` and verify it with a real runtime validator / type guard.',
      },
      {
        title: 'Reaching for `any` to silence compiler errors',
        why: '`any` turns off type checking for every downstream variable and property access—hiding real typos.',
        language: 'js',
        wrong: `function printTitle(item: any) {
  console.log(item.titel.trim()) // typo passes silently!
}`,
        right: `function printTitle(item: unknown) {
  if (typeof item === 'object' && item !== null && 'title' in item && typeof item.title === 'string') {
    console.log(item.title.trim())
  }
}`,
        fix: 'Use `unknown`, a proper `interface`, or a union type and narrow explicitly instead of using `any`.',
      },
      {
        title: 'Reading optional properties without checking for `undefined`',
        why: 'Properties marked with `?` may be absent at runtime, throwing `TypeError: Cannot read properties of undefined`.',
        language: 'js',
        wrong: `function tagLabel(b: Bookmark): string {
  return b.tag.toUpperCase() // Error: b.tag is possibly undefined!
}`,
        right: `function tagLabel(b: Bookmark): string {
  return (b.tag ?? 'untagged').toUpperCase()
}`,
        fix: 'Narrow optional properties with `if (b.tag)`, optional chaining `?.`, or nullish coalescing `??`.',
      },
    ],
    recap: [
      'TypeScript catches typos, wrong argument types, and missing null checks before users run your app—then erases all types into plain JavaScript.',
      'Because types are erased at build time, runtime validation is still mandatory for `fetch()`, `localStorage`, and user input.',
      'Let TypeScript infer obvious literals, annotate function boundaries and empty arrays, and prefer `unknown` over `any`.',
      'Use `interface` for object shapes/props, `type` for unions (like `"idle" | "loading" | "error"`), `?` for optional fields, and narrowing (`typeof`, `in`, null checks) to safely access values.',
      'Generics like `first<T>(items: T[]): T | undefined` preserve types across reusable helpers; in Vite apps, pair fast builds with `tsc --noEmit`.',
    ],
    tasks: [
      {
        title: 'Type Three Small Utility Functions with Unions & Narrowing',
        prompt:
          'Write TypeScript definitions (in a `.ts` scratch file or the TypeScript Playground) for `formatPrice(amount)`, `clamp(value, min, max)`, and `canEdit(role)` using a string literal union.',
        steps: [
          'Define `type Role = "viewer" | "editor" | "admin"`.',
          'Annotate `formatPrice(amount: number): string` returning `"$" + amount.toFixed(2)`.',
          'Annotate `clamp(value: number, min: number, max: number): number`.',
          'Write `canEdit(role: Role): boolean` returning `true` for `"editor"` and `"admin"`, then test passing `"guest"` to watch TypeScript catch the invalid role.',
        ],
        expected:
          'All valid calls compile cleanly; calling `canEdit("guest")` or `formatPrice("12")` triggers an immediate compiler error.',
        reference: {
          label: 'TypeScript example — utils.ts',
          language: 'js',
          source: `type Role = 'viewer' | 'editor' | 'admin'

function formatPrice(amount: number): string {
  return '$' + amount.toFixed(2)
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function canEdit(role: Role): boolean {
  return role === 'editor' || role === 'admin'
}

console.log(formatPrice(19.5), clamp(120, 0, 100), canEdit('editor'))`,
          note: 'Try deleting the `export`/type mismatch in the official TypeScript Playground to see the instant red underline and zero-type JS output side by side.',
        },
      },
      {
        title: 'Write a Generic `last<T>` and `findFirst<T>` Helper',
        prompt:
          'Create two generic helpers without using `any` and inspect the inferred return type at two different call sites.',
        steps: [
          'Write `function last<T>(items: T[]): T | undefined`.',
          'Write `function findFirst<T>(items: T[], predicate: (item: T) => boolean): T | undefined`.',
          'Call `last([1, 2, 3])` and `findFirst(["cat", "dog"], (w) => w.startsWith("d"))`.',
          'Safely narrow the result with `!== undefined` before calling `.toUpperCase()`.',
        ],
        expected:
          '`last([1, 2, 3])` infers `number | undefined`; `findFirst(...)` infers `string | undefined`, and `.toUpperCase()` compiles only inside the guard.',
      },
    ],
    questions: [
      {
        question: 'What happens to TypeScript `interface` definitions and `: string` annotations when your app runs in a browser?',
        options: [
          'The browser enforces them at runtime and throws a `TypeError` on mismatches.',
          'They are completely erased at build time, so the browser runs plain JavaScript.',
          'They are stored in `localStorage` for validation.',
          'Only `interface` is kept while `type` is erased.',
        ],
        correct: 1,
        explanation:
          'TypeScript performs static type checking during development and builds, then erases all type syntax when emitting JavaScript. Browsers only execute JS.',
      },
      {
        question: 'Why is `const user = (await res.json()) as User` unsafe by itself?',
        options: [
          '`as` automatically converts JSON strings into numbers.',
          '`as` slows down `fetch()` considerably.',
          '`as User` only silences the compiler; it performs zero runtime checks, so malformed or error JSON still crashes the app.',
          '`await res.json()` cannot be used in TypeScript.',
        ],
        correct: 2,
        explanation:
          'A type assertion trusts the developer blindly and vanishes at compile time. Always validate untrusted runtime data from APIs or storage with an explicit check or type guard.',
      },
      {
        question: 'Given `function first<T>(items: T[]): T | undefined { return items[0] }`, what is the inferred return type of `first([10, 20, 30])`?',
        options: [
          '`number`',
          '`number[]`',
          '`number | undefined`',
          '`any`',
        ],
        correct: 2,
        explanation:
          'TypeScript infers `T` as `number` from `[10, 20, 30]`, so `T | undefined` becomes `number | undefined`—reminding callers to handle an empty array safely.',
      },
    ],
    xray: 'loop',
    xrayNote:
      'Keep the mental boundary clear: TypeScript verifies shapes statically *before* anything ever enters the browser runtime and event loop shown in the X-ray.',
    nextPreview:
      'Next in Day 34, we bring EVERY Phase 2 skill together to build a complete, accessible, race-safe Interactive Search & Saved Bookmarks App in vanilla HTML, CSS, and JS!',
  },
  {
    day: 34,
    title: 'Phase 2 Project: Interactive Search & Saved Bookmarks App',
    kind: 'Integration',
    topics: [
      'Safe DOM & event delegation',
      'Generation counter + AbortController',
      'Duplicate-submit lock with try/finally',
      'Validated localStorage bookmarks',
      'Live status announcements & teardown',
    ],
    minutes: 35,
    overview:
      "Every lesson in Phase 2 now snaps together into one real, cohesive application: an **Interactive Search & Saved Bookmarks App**. Users can search a catalog live with randomized network latency, toggle bookmarks saved safely in `localStorage`, add custom bookmarks via a validated form, hear accessible status announcements through `<output aria-live=\"polite\">`, and cleanly tear down every listener and timer on unmount. You will combine safe DOM rendering (`textContent` / `replaceChildren`), event delegation (`closest()`), a generation counter **plus** `AbortController` to defeat race conditions, and a duplicate-submit lock guarded by `try/finally`.",
    objectives: [
      'Render dynamic lists strictly with `document.createElement`, `textContent`, and `replaceChildren()` so user/API text can never trigger XSS.',
      'Wire delegated click handlers with `event.target.closest("button[data-action]")` and persist validated bookmarks in `localStorage` under a versioned key.',
      'Guarantee stale responses never overwrite newer results by pairing `AbortController` with a monotonic generation counter (`gen === latestGen`), and protect form submits with a `try/finally` lock.',
      'Announce search and bookmark changes politely via `<output aria-live="polite">` and tear down timers, in-flight requests, and listeners cleanly in `destroy()`.',
    ],
    prerequisites: 'Days 24–32 DOM, events, forms, storage, `async`/`await`, `fetch`, and `AbortController`',
    sections: [
      {
        heading: 'Architecture & Safe DOM Rendering (Zero `innerHTML`)',
        body: [
          "Before writing code, map every requirement back to the exact Phase 2 skill that owns it. Keeping one clean `createSearchBookmarksApp(root, api)` factory—instead of scattering global variables across the file—makes the app easy to read, test, and cleanly destroy.",
          "Our #1 rendering rule is simple: **never build HTML strings with user input or search data using `innerHTML`.** If a custom bookmark title literally reads `<img src=x onerror=alert(1)>`, `innerHTML` executes attacker script inside your page! Building nodes with `document.createElement()`, assigning text via `.textContent`, and swapping children in one atomic call with `container.replaceChildren(...nodes)` guarantees special characters render strictly as harmless text.",
        ],
        table: {
          columns: ['App feature', 'Phase 2 skill used', 'Bug it prevents'],
          rows: [
            ['Live search cards & bookmark list', '`createElement` + `textContent` + `replaceChildren`', 'XSS script injection & half-cleared lists'],
            ['Save / Remove buttons inside cards', 'Event delegation via `.closest()`', 'Memory leaks & broken clicks after re-render'],
            ['Typing quickly with variable latency', 'Debounce + `AbortController` + generation counter', 'Out-of-order stale results overwriting new ones'],
            ['Add custom bookmark form', 'Strict `FormData` + `isSubmitting` lock in `try/finally`', 'Double-created bookmarks & permanently locked buttons'],
            ['Saved bookmarks across reload', '`bookmarks:v1` + validator + `try/catch`', 'Corrupt JSON crashes & quota errors'],
            ['Screen-reader feedback & cleanup', '`<output aria-live="polite">` + `destroy()` + listener `{ signal }`', 'Silent UI updates & leaked timers/listeners'],
          ],
        },
        code: {
          label: 'Safe card builder using createElement and textContent',
          language: 'js',
          source: `function createResultItem(item, isSaved) {
  const li = document.createElement('li')
  li.className = 'result-card'

  const title = document.createElement('strong')
  title.textContent = item.title // XSS-safe: renders <script> as literal text

  const meta = document.createElement('span')
  meta.className = 'result-meta'
  meta.textContent = item.category

  const btn = document.createElement('button')
  btn.type = 'button'
  btn.dataset.action = 'toggle-save'
  btn.dataset.id = item.id
  btn.setAttribute('aria-pressed', String(isSaved))
  btn.textContent = isSaved ? 'Saved' : 'Save'

  li.append(title, meta, btn)
  return li
}`,
          explanation:
            "Every dynamic field (`item.title`, `item.category`, `item.id`) goes through `.textContent` or `.dataset`—never HTML string interpolation. `aria-pressed` communicates the toggle state directly to screen readers!",
        },
      },
      {
        heading: 'Delegated Clicks & Validated `localStorage` Persistence',
        body: [
          "Because `resultsList.replaceChildren(...)` replaces card nodes on every search, attaching a separate `click` listener to each individual Save button wastes memory and risks leaks. Instead, attach **one** `click` listener to `resultsList` and **one** to `bookmarksList`. Inside the handler, call `event.target.closest('button[data-action]')` and verify the matched button actually lives inside the container (`container.contains(btn)`).",
          "Bookmarks persist under `'bookmarks:v1'` wrapped in `try/catch`. On startup, `loadBookmarks()` parses JSON, checks `Array.isArray()`, filters every entry through `isValidBookmark()` (non-empty string `id`, `title`, and `url` starting with `https://` or `http://`), and falls back cleanly to `[]` if anything is corrupted or storage is blocked. That way even a tampered `localStorage` entry with `javascript:alert(1)` is rejected cleanly!",
        ],
        code: {
          label: 'Validated bookmark persistence under bookmarks:v1',
          language: 'js',
          source: `const STORAGE_KEY = 'bookmarks:v1'

function isValidUrl(value) {
  return typeof value === 'string' && (value.startsWith('https://') || value.startsWith('http://'))
}

function isValidBookmark(item) {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.id === 'string' && item.id.trim() !== '' &&
    typeof item.title === 'string' && item.title.trim() !== '' &&
    isValidUrl(item.url)
  )
}

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isValidBookmark) : []
  } catch {
    return []
  }
}

function saveBookmarks(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}`,
          explanation:
            "Notice how `isValidUrl()` allows only `http://` or `https://`—blocking sneaky `javascript:` URLs if you ever render bookmark links with `<a href>`. Returning a boolean from `saveBookmarks()` lets the live status region warn the user when browser storage is full or disabled.",
        },
      },
      {
        heading: 'Generation Counter + `AbortController` + Duplicate-Submit Lock',
        body: [
          "Day 32 showed how `AbortController` cancels in-flight `fetch()` calls. In real applications, we pair it with a **monotonic generation counter**: `let searchGen = 0`, incrementing `const ownGen = ++searchGen` right before launching each search. When the promise finally resolves, we check **`if (ownGen !== searchGen) return`** before touching the DOM! Why both? Because cached responses, third-party wrappers, or microtask-resolved mocks may finish *even after* `abort()` was called—and the generation counter guarantees an older response can **never** overwrite newer results.",
          "For the manual **Add custom bookmark** form, rapid double-clicking or hitting Enter twice while saving could create duplicates. Guard the handler with a boolean lock `let isSubmitting = false`: if `isSubmitting` is `true`, ignore the duplicate submit immediately; otherwise set `isSubmitting = true`, disable the button, run the async save inside **`try { ... } finally { isSubmitting = false; submitBtn.disabled = false }`**. Putting unlock logic in `finally` guarantees an unexpected error never locks the form permanently!",
        ],
        code: {
          label: 'Double race protection and try/finally submit lock',
          language: 'js',
          source: `let searchGen = 0
let activeSearch = null
let isSubmitting = false

async function executeSearch(query) {
  if (activeSearch) activeSearch.abort()
  const ownController = new AbortController()
  const ownGen = ++searchGen
  activeSearch = ownController

  try {
    const items = await api.search(query, ownController.signal)
    // Even if api.search ignored abort, stale generation cannot render:
    if (ownGen !== searchGen) return
    renderResults(items)
    announce('Showing ' + items.length + ' result(s) for "' + query + '".')
  } catch (err) {
    if (err?.name === 'AbortError' || ownGen !== searchGen) return
    announce('Search failed. Please retry.')
  } finally {
    if (activeSearch === ownController) activeSearch = null
  }
}

async function handleAddSubmit(event) {
  event.preventDefault()
  if (isSubmitting) return // block double-submit

  isSubmitting = true
  addBtn.disabled = true
  try {
    // validate FormData, save bookmark, re-render, announce...
    await saveCustomBookmark(form)
  } finally {
    isSubmitting = false
    addBtn.disabled = false
  }
}`,
          explanation:
            "Notice how `ownGen !== searchGen` guards *both* the success path and the error path—so even a late rejection from a superseded query can never flash an error message over valid new results!",
        },
      },
      {
        heading: 'Live Announcements & Clean Teardown with Listener `{ signal }`',
        body: [
          "Accessible interactive apps speak up politely whenever async state changes. Put one `<output id=\"app-status\" aria-live=\"polite\"></output>` element in your markup and update its `.textContent` for search progress (`'Searching…'`), result counts (`'Showing 3 result(s) for \"async\".'`), bookmark toggles (`'Saved \"Event Loop Notes\".'`), and errors.",
          "Finally, build a rock-solid **`destroy()`** method. Modern DOM `addEventListener` accepts a **`{ signal }`** option from a single `lifecycle = new AbortController()`! Passing `{ signal: lifecycle.signal }` to every listener lets `destroy()` remove **all** event listeners in one line (`lifecycle.abort()`), cancel any pending debounce timer, and abort any in-flight search request—zero memory leaks, zero stray DOM writes after unmount!",
        ],
        code: {
          label: 'One-shot teardown using AbortController signal',
          language: 'js',
          source: `const lifecycle = new AbortController()
const { signal } = lifecycle

searchInput.addEventListener('input', handleSearchInput, { signal })
resultsList.addEventListener('click', handleResultsClick, { signal })
bookmarksList.addEventListener('click', handleBookmarksClick, { signal })
addForm.addEventListener('submit', handleAddSubmit, { signal })

function destroy() {
  if (debounceTimer !== null) {
    clearTimeout(debounceTimer)
    debounceTimer = null
  }
  searchGen += 1 // invalidate any late non-abortable promise
  if (activeSearch) {
    activeSearch.abort()
    activeSearch = null
  }
  lifecycle.abort() // removes ALL 4 DOM event listeners at once!
}`,
          explanation:
            "Incrementing `searchGen += 1` inside `destroy()` is a subtle pro move: even if an un-cancellable promise resolves 200 ms after `destroy()`, `ownGen !== searchGen` stops it from touching the detached DOM!",
        },
        points: [
          'Update `<output aria-live="polite">` with `.textContent` after searches, saves, removals, and validation errors.',
          'Pass `{ signal: lifecycle.signal }` to every `addEventListener` so `lifecycle.abort()` removes all listeners cleanly.',
          'Cancel debounce timers, abort in-flight searches, and bump `searchGen` inside `destroy()`.',
        ],
      },
    ],
    workedExample: {
      title: 'Assembling the Complete Search & Saved Bookmarks App',
      scenario:
        'Put all four modules together inside `index.html` + `app.js` using a local offline mock catalog with randomized latency (100–600 ms) so you can run it straight from a file without CORS issues or API keys—and swap in Day 31’s `fetchJson` later with a one-line change.',
      steps: [
        {
          label: 'Create semantic HTML landmarks',
          detail:
            'Include a search `<input type="search">`, a custom bookmark `<form novalidate>` with title + URL fields, `<output aria-live="polite">`, a results `<ul>`, and a saved bookmarks `<ul>`.',
          language: 'html',
          code: `<section id="search-app">
  <label for="q">Search guides</label>
  <input id="q" type="search" placeholder="Try async, dom, fetch..." />
  <output id="status" aria-live="polite"></output>

  <h2>Results</h2>
  <ul id="results"></ul>

  <h2>Add custom bookmark</h2>
  <form id="add-form" novalidate>
    <input name="title" type="text" placeholder="Title" aria-label="Bookmark title" />
    <input name="url" type="url" placeholder="https://example.com" aria-label="Bookmark URL" />
    <button type="submit">Add bookmark</button>
  </form>

  <h2>Saved bookmarks</h2>
  <ul id="bookmarks"></ul>
</section>`,
        },
        {
          label: 'Wire the validated `bookmarks:v1` state and `Map` lookup',
          detail:
            'Store saved items in an array synced to `localStorage`, and build `new Set(bookmarks.map(b => b.id))` whenever rendering results so checking `isSaved` is instant.',
        },
        {
          label: 'Connect debounced search, generation counter, and `AbortController`',
          detail:
            'Use a 200 ms debounce on `input` so rapid typing skips intermediate searches, and protect every search call with `AbortController` + `ownGen === searchGen`.',
        },
        {
          label: 'Delegate Save/Remove clicks and return `{ destroy }`',
          detail:
            'One click listener per list handles dynamic cards via `.closest("button[data-action]")`, while `destroy()` cancels timers, aborts searches, bumps `searchGen`, and removes all listeners.',
        },
      ],
      solution: {
        label: 'Complete app.js (offline-ready, swap api.search to fetch anytime)',
        language: 'js',
        source: `const STORAGE_KEY = 'bookmarks:v1'
const CATALOG = [
  { id: 'd26', title: 'Forms & Validation', category: 'DOM', url: 'https://developer.mozilla.org/en-US/docs/Learn/Forms' },
  { id: 'd28', title: 'Promises & Chaining', category: 'Async', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises' },
  { id: 'd30', title: 'Event Loop & Microtasks', category: 'Runtime', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Event_loop' },
  { id: 'd31', title: 'Using the Fetch API', category: 'HTTP', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API' },
]

function mockSearch(query, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'))
    const ms = 100 + Math.floor(Math.random() * 450)
    const timer = setTimeout(() => {
      const q = query.trim().toLowerCase()
      const matches = q
        ? CATALOG.filter((item) => item.title.toLowerCase().includes(q) || item.category.toLowerCase().includes(q))
        : CATALOG
      resolve(matches)
    }, ms)
    signal.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    }, { once: true })
  })
}

function isValidBookmark(item) {
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.id === 'string' && item.id.trim() !== '' &&
    typeof item.title === 'string' && item.title.trim() !== '' &&
    typeof item.url === 'string' && (item.url.startsWith('https://') || item.url.startsWith('http://'))
  )
}

function readBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed.filter(isValidBookmark) : []
  } catch {
    return []
  }
}

function writeBookmarks(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
    return true
  } catch {
    return false
  }
}

export function createSearchBookmarksApp(root, api = { search: mockSearch }) {
  const qInput = root.querySelector('#q')
  const statusOut = root.querySelector('#status')
  const resultsEl = root.querySelector('#results')
  const bookmarksEl = root.querySelector('#bookmarks')
  const addForm = root.querySelector('#add-form')
  const addBtn = addForm.querySelector('button[type="submit"]')

  let bookmarks = readBookmarks()
  let lastResults = CATALOG
  let searchGen = 0
  let activeSearch = null
  let debounceTimer = null
  let isSubmitting = false
  const lifecycle = new AbortController()
  const { signal } = lifecycle

  const announce = (msg) => { statusOut.textContent = msg }

  function renderResults(items) {
    lastResults = items
    const savedIds = new Set(bookmarks.map((b) => b.id))
    const nodes = items.map((item) => {
      const li = document.createElement('li')
      const title = document.createElement('strong')
      title.textContent = item.title
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.action = 'toggle'
      btn.dataset.id = item.id
      const saved = savedIds.has(item.id)
      btn.setAttribute('aria-pressed', String(saved))
      btn.textContent = saved ? 'Saved' : 'Save'
      li.append(title, ' ', btn)
      return li
    })
    resultsEl.replaceChildren(...nodes)
  }

  function renderBookmarks() {
    const nodes = bookmarks.map((b) => {
      const li = document.createElement('li')
      const link = document.createElement('a')
      link.href = b.url
      link.textContent = b.title
      link.rel = 'noopener noreferrer'
      const btn = document.createElement('button')
      btn.type = 'button'
      btn.dataset.action = 'remove'
      btn.dataset.id = b.id
      btn.textContent = 'Remove'
      li.append(link, ' ', btn)
      return li
    })
    bookmarksEl.replaceChildren(...nodes)
  }

  function persistAndRefresh(message) {
    const stored = writeBookmarks(bookmarks)
    renderResults(lastResults)
    renderBookmarks()
    announce(stored ? message : message + ' (storage unavailable — session only)')
  }

  async function runSearch(query) {
    if (activeSearch) activeSearch.abort()
    const ownController = new AbortController()
    const ownGen = ++searchGen
    activeSearch = ownController
    announce('Searching...')

    try {
      const items = await api.search(query, ownController.signal)
      if (ownGen !== searchGen) return
      renderResults(items)
      announce('Showing ' + items.length + ' result(s).')
    } catch (err) {
      if (err?.name === 'AbortError' || ownGen !== searchGen) return
      announce('Search failed. Please try again.')
    } finally {
      if (activeSearch === ownController) activeSearch = null
    }
  }

  qInput.addEventListener('input', () => {
    if (debounceTimer !== null) clearTimeout(debounceTimer)
    debounceTimer = setTimeout(() => {
      debounceTimer = null
      runSearch(qInput.value)
    }, 200)
  }, { signal })

  resultsEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action="toggle"]')
    if (!btn || !resultsEl.contains(btn)) return
    const id = btn.dataset.id
    const exists = bookmarks.some((b) => b.id === id)
    if (exists) {
      bookmarks = bookmarks.filter((b) => b.id !== id)
      persistAndRefresh('Removed bookmark.')
    } else {
      const item = lastResults.find((r) => r.id === id)
      if (!item) return
      bookmarks = [...bookmarks, { id: item.id, title: item.title, url: item.url }]
      persistAndRefresh('Saved "' + item.title + '".')
    }
  }, { signal })

  bookmarksEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-action="remove"]')
    if (!btn || !bookmarksEl.contains(btn)) return
    bookmarks = bookmarks.filter((b) => b.id !== btn.dataset.id)
    persistAndRefresh('Removed bookmark.')
  }, { signal })

  addForm.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const data = new FormData(addForm)
    const title = String(data.get('title') ?? '').trim()
    const url = String(data.get('url') ?? '').trim()
    const candidate = { id: 'custom-' + Date.now(), title, url }
    if (!isValidBookmark(candidate)) {
      announce('Enter a title and an http(s) URL.')
      return
    }

    isSubmitting = true
    addBtn.disabled = true
    try {
      await Promise.resolve() // placeholder for async POST request
      bookmarks = [...bookmarks, candidate]
      addForm.reset()
      persistAndRefresh('Added "' + candidate.title + '".')
    } finally {
      isSubmitting = false
      addBtn.disabled = false
    }
  }, { signal })

  renderResults(CATALOG)
  renderBookmarks()

  return {
    destroy() {
      if (debounceTimer !== null) {
        clearTimeout(debounceTimer)
        debounceTimer = null
      }
      searchGen += 1
      if (activeSearch) {
        activeSearch.abort()
        activeSearch = null
      }
      lifecycle.abort()
    },
  }
}`,
      },
      result:
        "You now have a complete, XSS-safe, keyboard-accessible, offline-runnable Search & Bookmarks app: rapid typing cancels stale work and never renders out of order, bookmarks persist safely across reloads with validation, double-submit is impossible even on errors, and calling `app.destroy()` cleanly disconnects everything.",
    },
    mistakes: [
      {
        title: 'Rendering search results or bookmark titles with `innerHTML`',
        why: 'Untrusted titles or queries containing `<img onerror=...>` execute arbitrary JavaScript (XSS) in the user’s browser.',
        language: 'js',
        wrong: `resultsEl.innerHTML = items
  .map((i) => '<li>' + i.title + '</li>')
  .join('')`,
        right: `const nodes = items.map((i) => {
  const li = document.createElement('li')
  li.textContent = i.title
  return li
})
resultsEl.replaceChildren(...nodes)`,
        fix: 'Build DOM elements via `createElement()`, assign text via `textContent`, and swap lists cleanly with `replaceChildren()`.',
      },
      {
        title: 'Resetting `isSubmitting = false` only at the end of `try` (no `finally`)',
        why: 'If validation or the network save throws an exception, `isSubmitting` stays `true` and the button stays permanently disabled.',
        language: 'js',
        wrong: `isSubmitting = true
addBtn.disabled = true
await saveBookmark(item) // if this throws -> locked forever!
isSubmitting = false
addBtn.disabled = false`,
        right: `isSubmitting = true
addBtn.disabled = true
try {
  await saveBookmark(item)
} finally {
  isSubmitting = false
  addBtn.disabled = false
}`,
        fix: 'Always release duplicate-submit locks and re-enable buttons inside a `finally` block.',
      },
      {
        title: 'Forgetting `ownGen !== searchGen` or listener teardown in `destroy()`',
        why: 'Un-abortable promises can overwrite newer results after unmount, and unremoved listeners or active timers leak memory.',
        language: 'js',
        wrong: `function destroy() {
  if (activeSearch) activeSearch.abort()
  // debounceTimer and event listeners keep firing!
}`,
        right: `function destroy() {
  if (debounceTimer !== null) clearTimeout(debounceTimer)
  searchGen += 1
  if (activeSearch) activeSearch.abort()
  lifecycle.abort() // removes all listeners passed { signal }
}`,
        fix: 'Clear debounce timers, bump `searchGen`, abort in-flight requests, and abort the lifecycle controller on teardown.',
      },
    ],
    recap: [
      'Always render dynamic text with `createElement`, `textContent`, and `replaceChildren()`—never `innerHTML`—and restrict bookmark links to `http://` or `https://`.',
      'Use one delegated `click` listener per list with `.closest("button[data-action]")` so re-renders never multiply listeners.',
      'Combine `AbortController` with a monotonic generation counter (`ownGen === searchGen`) so stale or late responses never overwrite newer results.',
      'Protect async form submits with an `isSubmitting` lock released strictly inside `finally`.',
      'Announce updates via `<output aria-live="polite">` and tear down timers, requests, and listeners cleanly with `lifecycle.abort()`.',
    ],
    tasks: [
      {
        title: 'Run & Stress-Test the Complete Search & Bookmarks App',
        prompt:
          'Save the `index.html` and `app.js` files together, add light CSS styling (highlighting `[aria-pressed="true"]`), and stress-test race safety, XSS safety, and persistence.',
        steps: [
          'Open the page and type `"a"`, `"as"`, `"async"` quickly—confirm final results always match `"async"` even across reloads.',
          'Add a custom bookmark titled `<img src=x onerror=alert(1)>` with URL `https://example.com` and verify it renders literally as harmless text with no alert.',
          'Save two items, reload the page, and confirm both remain saved and marked `"Saved"` (`aria-pressed="true"`).',
          'Open DevTools, inject `localStorage.setItem("bookmarks:v1", "{bad json")` and reload—verify the app recovers cleanly with zero errors.',
        ],
        expected:
          'Zero XSS execution, zero out-of-order renders, clean reload persistence, and smooth recovery from corrupted `localStorage`.',
      },
      {
        title: 'Verify Clean `destroy()` Teardown & Keyboard Navigation',
        prompt:
          'Expose `window.app = createSearchBookmarksApp(...)` temporarily to test keyboard-only usability and clean teardown.',
        steps: [
          'Using only `Tab`, `Shift+Tab`, and `Enter`, search, save a result, add a custom bookmark, and remove a bookmark.',
          'Verify `<output aria-live="polite">` updates on every action.',
          'Run `window.app.destroy()` in the Console, then type into the search box and click Save.',
          'Verify zero searches trigger and zero errors appear in the Console.',
        ],
        expected:
          'Full keyboard flow succeeds cleanly, and after `destroy()` every listener, timer, and pending request is completely inactive.',
      },
    ],
    questions: [
      {
        question: 'Why combine a monotonic generation counter (`ownGen === searchGen`) with `AbortController` in a live search app?',
        options: [
          'Because `AbortController` only works on `POST` requests.',
          'To compress JSON responses from the server.',
          'Because cached, mock, or already-resolving promises may still settle after `abort()` is called; checking `ownGen === searchGen` guarantees stale results can never overwrite newer UI state.',
          'To replace `debounce()` completely.',
        ],
        correct: 2,
        explanation:
          '`AbortController` cancels work where supported, while `ownGen === searchGen` provides an airtight second barrier against any late or non-abortable resolution—both on success and error.',
      },
      {
        question: 'Why must a duplicate-submit lock (`isSubmitting = false; addBtn.disabled = false`) be reset inside `finally`?',
        options: [
          'Because `try` blocks cannot modify boolean variables.',
          'So an unexpected error during save still releases the lock and re-enables the submit button instead of freezing the form permanently.',
          'Because `finally` runs before `event.preventDefault()`.',
          'To prevent `localStorage` from throwing `QuotaExceededError`.',
        ],
        correct: 1,
        explanation:
          'Without `finally`, any thrown error skips the unlock lines below `await`, leaving the user stuck with a disabled submit button until they refresh.',
      },
      {
        question: 'Which approach cleanly prevents XSS when rendering dynamic bookmark titles into the DOM?',
        options: [
          'Assigning the title to `element.textContent` inside a node created with `document.createElement()`.',
          'Concatenating strings into `list.innerHTML`.',
          'Saving the title in `sessionStorage` first.',
          'Calling `encodeURIComponent()` on the title before passing it to `innerHTML`.',
        ],
        correct: 0,
        explanation:
          '`textContent` inserts literal text nodes without parsing HTML, so tags like `<script>` or `<img onerror=...>` can never execute.',
      },
    ],
    xray: 'loop',
    xrayNote:
      'Congratulations on completing Phase 2! Watch the Event Loop X-ray trace debounce timers, `AbortController` cancellations, microtask promises, and DOM updates cooperating inside one real app.',
    nextPreview:
      'Phase 3 begins in Day 35: Modern frontend with React 19 — npm, Vite & project scaffolding! Every manual pattern you just mastered (safe DOM rendering, delegated events, state-driven updates, and teardown) is about to become automatic and declarative in React components.',
  },
]

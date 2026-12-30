import type { Lesson } from '../../src/types'

export const days17to25: Lesson[] = [
  {
    day: 17,
    title: 'JavaScript Basics: Variables, Types & Operators',
    kind: 'Foundation',
    topics: ['Browser vs Node.js', 'Console & Modules', 'const, let & var', 'Primitive Types', 'Operators & ==='],
    minutes: 30,
    overview:
      'HTML gives a web page its structure, and CSS gives it style. JavaScript brings the page to life by remembering information, making decisions, and responding when someone clicks or types. This lesson starts from zero prior programming experience: you will learn where JavaScript runs, how to store values in labeled boxes called variables, what kinds of values exist, and how to compare and combine them without falling for beginner traps.',
    objectives: [
      'Run JavaScript inside the Browser Console, an HTML `<script type="module">` tag, and Node.js, knowing what each environment provides.',
      'Store values using `const` by default and `let` when a value genuinely needs to change, explaining why `var` is avoided in modern code.',
      'Identify JavaScript primitive types (`string`, `number`, `boolean`, `null`, `undefined`, `bigint`, `symbol`) and explain the `typeof null === "object"` quirk.',
      'Build strings with template literals and combine or compare values safely using arithmetic, logical, and strict equality (`===`) operators.',
    ],
    prerequisites: 'Basic comfort with HTML tags and opening your browser developer tools (Days 1–16). No prior programming experience is required.',
    sections: [
      {
        heading: 'Where JavaScript Runs: Browser vs Node.js',
        body: [
          'A program is simply a list of instructions written for a computer to follow from top to bottom. To follow JavaScript instructions, a computer needs a JavaScript engine — a translator that reads your text and runs it step by step. Chrome and Edge use the V8 engine, Firefox uses SpiderMonkey, and Safari uses JavaScriptCore.',
          'You will meet JavaScript in two everyday places. In the browser, JavaScript sits alongside HTML and CSS so it can react to button clicks, check form inputs, and update text on the screen. In Node.js, that same V8 engine runs directly on your computer or a server with no web page at all, letting JavaScript read files, run tools, and talk to databases.',
          'To practice right away, open DevTools in your browser (`F12` or `Cmd+Option+I` on macOS), switch to the Console tab, type a line, and press Enter. When adding JavaScript to an HTML file, load it with `<script type="module" src="./app.js"></script>`. The `type="module"` attribute turns on modern JavaScript rules automatically, keeps each file cleanly separated, and waits for the HTML document to finish loading before running.',
        ],
        code: {
          label: 'app.js — First program loaded by <script type="module">',
          language: 'js',
          source: 'const appName = "TaskMate";\nlet openTasks = 3;\nopenTasks = openTasks + 1;\nconsole.log(appName, openTasks);',
          explanation:
            '`console.log` prints values to the Console panel (or your terminal in Node.js) so you can see what your program holds at that moment. Here it prints the app name followed by the updated task count.',
          output: 'TaskMate 4',
        },
        table: {
          columns: ['Environment', 'How you run it', 'Extra tools available', 'Typical job'],
          rows: [
            ['Browser Console', 'Type in DevTools Console tab', 'Page (`document`), clicks, `window`', 'Quick experiments and inspecting live pages'],
            ['HTML module script', '`<script type="module" src="./app.js">`', 'Page (`document`), timers, `fetch`', 'Interactive websites and web apps'],
            ['Node.js', '`node app.js` in a terminal', 'Files (`fs`), OS info, servers', 'Build scripts, backends, and command-line tools'],
          ],
        },
      },
      {
        heading: 'Variables: Labeled Boxes (`const`, `let`, and Why to Avoid `var`)',
        body: [
          'Imagine moving apartments and writing labels on cardboard boxes so you know what is inside without opening each one. In JavaScript, a variable is a labeled box that holds a value. You create the box once using a keyword (`const` or `let`), give it a clear camelCase name like `userScore` or `itemCount`, and place a value inside with the assignment operator `=`. Note that `=` in code means "store this value inside the box," not "is mathematically equal to."',
          'Use `const` (short for constant) whenever the label should always point to the same box — roughly 90% of the time in real codebases. Trying to reassign a `const` variable immediately throws an error, which protects you from accidentally overwriting an important value later. Use `let` only when you expect the box to receive a new value over time, such as a score counter or a loop step.',
          'Older tutorials often show `var`, JavaScript\'s original keyword from 1995. Avoid `var` in new code: it ignores normal `{ ... }` block walls (covered on Day 19), silently lets you create the same variable name twice, and behaves strangely if referenced before its line runs. Sticking strictly to `const` and `let` eliminates an entire family of confusing bugs.',
        ],
        code: {
          label: 'variables.js — Declaring, reading, and updating variables',
          language: 'js',
          source: 'const storeName = "Corner Bakery";\nlet itemsInBag = 2;\nitemsInBag = itemsInBag + 1;\n\nconsole.log(storeName);\nconsole.log(itemsInBag);',
          explanation:
            '`storeName` stays locked to `"Corner Bakery"` with `const`. `itemsInBag` uses `let` because line 3 reads its old value (`2`), adds `1`, and stores `3` back into the same labeled box.',
          output: 'Corner Bakery\n3',
        },
        points: [
          'Choose descriptive names: `totalCents` beats `x`, and `isSignedIn` reads like a plain yes-or-no question.',
          'Variable names are case-sensitive: `score` and `Score` are two completely different boxes.',
          'Start with `const` every time. Only change `const` to `let` when the value genuinely needs reassignment.',
          'Avoid `var` in modern JavaScript; it lacks block safety and permits accidental redeclaration.',
        ],
      },
      {
        heading: 'Primitive Data Types and the `typeof` Inspector',
        body: [
          'Every value in JavaScript has a type — its basic category — so the engine knows whether you are holding text, a quantity, or a true/false flag. JavaScript has seven primitive types: single, indivisible values (unlike collections you will build later with arrays and objects). The five you will use constantly from day one are `string` (text inside quotes), `number` (whole numbers and decimals share one type), `boolean` (`true` or `false`), `null` (an intentional "empty on purpose" value), and `undefined` (a box declared with no value placed in it yet).',
          'Two specialized primitives exist for rarer jobs. `bigint` holds arbitrarily huge whole numbers — useful when an integer exceeds JavaScript\'s safe `number` limit of roughly 9 quadrillion — written with a trailing `n`, like `9007199254740993n`. `symbol` creates a guaranteed-unique identifier tag so two library features never accidentally collide on the same label. You only need to recognize both for now.',
          'JavaScript gives you the `typeof` operator to inspect a value\'s type label. Almost every result matches the exact type name, with one famous historical bug from 1995: `typeof null` reports `"object"` even though `null` is a primitive, not an object. The language kept that quirk forever so older websites would not break. Whenever you want to check for `null`, compare directly with `value === null` instead of relying on `typeof`.',
        ],
        code: {
          label: 'types.js — Inspecting all seven primitive types with typeof',
          language: 'js',
          source: 'const title = "Buy milk";\nconst count = 2;\nconst done = false;\nconst assignedTo = null;\nlet dueDate;\nconst bigId = 9007199254740993n;\nconst tag = Symbol("note");\n\nconsole.log(typeof title);\nconsole.log(typeof count);\nconsole.log(typeof done);\nconsole.log(typeof assignedTo);\nconsole.log(typeof dueDate);\nconsole.log(typeof bigId);\nconsole.log(typeof tag);',
          explanation:
            'Each `console.log` prints the text label returned by `typeof`. Notice `dueDate` had no value assigned so it holds `undefined`, while `assignedTo` holds `null` yet prints `object` due to JavaScript\'s legacy quirk.',
          output: 'string\nnumber\nboolean\nobject\nundefined\nbigint\nsymbol',
        },
        table: {
          columns: ['Type', 'Example value', 'Meaning in plain English', '`typeof` result'],
          rows: [
            ['`string`', '`"Hello"`', 'Text wrapped in single, double, or backtick quotes', '`"string"`'],
            ['`number`', '`42`, `3.14`', 'Integers, decimals, negative numbers, `NaN`', '`"number"`'],
            ['`boolean`', '`true`, `false`', 'A yes-or-no switch', '`"boolean"`'],
            ['`null`', '`null`', 'Intentionally empty ("nothing here right now")', '`"object"` (quirk)'],
            ['`undefined`', '`undefined`', 'Not assigned a value yet', '`"undefined"`'],
            ['`bigint`', '`9007199254740993n`', 'Arbitrarily large whole number', '`"bigint"`'],
            ['`symbol`', '`Symbol("id")`', 'Guaranteed-unique token label', '`"symbol"`'],
          ],
        },
      },
      {
        heading: 'Template Literals, Operators & Strict Equality (`===` vs `==`)',
        body: [
          'An operator is a symbol that performs an action on values. Arithmetic operators (`+`, `-`, `*`, `/`, `%` for remainder, and `**` for exponentiation) calculate numbers. Watch out for `+`: if either side is a string, JavaScript glues both sides together as text (`"3" + 2` becomes `"32"`), whereas `-`, `*`, and `/` try to convert text to numbers (`"3" - 2` becomes `1`). To build readable sentences cleanly without messy glue chains, use template literals: wrap text in backtick characters (the key usually above Tab) and drop any variable or expression inside `${...}`.',
          'Comparison operators (`<`, `<=`, `>`, `>=`, `===`, `!==`) compare two values and always produce a `boolean` (`true` or `false`). Always use strict equality (`===`) and strict inequality (`!==`), which require both the value AND the type to match. Loose equality (`==`) silently converts types behind your back using confusing rules — deciding that `5 == "5"` is `true`, `"" == 0` is `true`, and `null == undefined` is `true` — which hides real bugs until users see wrong totals or broken logins.',
          'Logical operators combine boolean conditions: `&&` (AND) gives `true` only when both sides are `true`, `||` (OR) gives `true` when at least one side is `true`, and `!` (NOT) flips `true` to `false` and back. Together, variables, types, template literals, and these operators give you everything needed to compute values and check conditions accurately.',
        ],
        code: {
          label: 'operators.js — Template literals, math, strict vs loose equality, and logic',
          language: 'js',
          source: 'const item = "Notebook";\nconst unitPrice = 4;\nconst qty = 3;\nconst subtotal = unitPrice * qty;\nconsole.log(`${qty}x ${item} = $${subtotal}`);\nconsole.log("remainder:", 10 % 3, "power:", 2 ** 3);\nconsole.log("3" + 2, "3" - 2);\n\nconsole.log(5 === 5, 5 === "5");\nconsole.log(5 == "5", "" == 0, null == undefined);\nconsole.log(5 !== "5", "" === 0, null === undefined);\n\nconst isSignedIn = true;\nconst hasAccess = false;\nconsole.log(isSignedIn && hasAccess, isSignedIn || hasAccess, !hasAccess);',
          explanation:
            'Backticks let `${qty}`, `${item}`, and `${subtotal}` slot straight into the sentence. Comparing `===` and `==` side by side shows why strict equality rejects mismatched types like `5` vs `"5"` and `""` vs `0`.',
          output: '3x Notebook = $12\nremainder: 1 power: 8\n32 1\ntrue false\ntrue true true\ntrue false false\nfalse true true',
        },
      },
    ],
    workedExample: {
      title: 'Coffee Shop Order Summary',
      scenario:
        'A local cafe wants a small script that calculates the order total for two lattes, checks whether the order qualifies for free pastry pickup, and prints one clean receipt line without mutating fixed menu prices.',
      steps: [
        {
          label: 'Pick const for fixed inputs and let only if something changes',
          detail: 'The drink name, price in whole cents (`450` instead of `4.50`), quantity, and member status do not change during this calculation, so every box uses `const`.',
          code: 'const drink = "Latte";\nconst priceCents = 450;\nconst quantity = 2;\nconst hasMemberCard = true;',
          language: 'js',
        },
        {
          label: 'Compute subtotal, tax, and total with arithmetic operators',
          detail: 'Calculate using whole cents so rounding stays tidy, then convert to a formatted dollar string right at display time with `.toFixed(2)`.',
          code: 'const subtotalCents = priceCents * quantity;\nconst taxCents = 72;\nconst totalCents = subtotalCents + taxCents;\nconst totalDollars = (totalCents / 100).toFixed(2);',
          language: 'js',
        },
        {
          label: 'Check eligibility with strict comparisons and logical AND',
          detail: 'Free pickup requires both a subtotal of at least 800 cents and an active member card.',
          code: 'const freePickup = subtotalCents >= 800 && hasMemberCard;',
          language: 'js',
        },
        {
          label: 'Format the final message using a template literal',
          detail: 'Combine text and computed values inside backticks so the output reads cleanly.',
          code: 'console.log(`${quantity}x ${drink} | Total: $${totalDollars} | Free pickup: ${freePickup}`);',
          language: 'js',
        },
      ],
      solution: {
        label: 'receipt.js — Complete order summary script',
        language: 'js',
        source: 'const drink = "Latte";\nconst priceCents = 450;\nconst quantity = 2;\nconst hasMemberCard = true;\n\nconst subtotalCents = priceCents * quantity;\nconst taxCents = 72;\nconst totalCents = subtotalCents + taxCents;\nconst totalDollars = (totalCents / 100).toFixed(2);\nconst freePickup = subtotalCents >= 800 && hasMemberCard;\n\nconsole.log(`${quantity}x ${drink} | Total: $${totalDollars} | Free pickup: ${freePickup}`);',
      },
      result: 'Running `node receipt.js` (or loading it with `<script type="module">`) prints: `2x Latte | Total: $9.72 | Free pickup: true`.',
    },
    mistakes: [
      {
        title: 'Using loose equality (`==`) instead of strict equality (`===`)',
        why: 'Loose equality converts types silently, so an empty string `""` matches `0` and `"5"` matches `5`, creating subtle logic errors.',
        wrong: 'const input = "";\nconsole.log(input == 0); // true — accidental match!',
        right: 'const input = "";\nconsole.log(input === 0); // false — types differ',
        language: 'js',
        fix: 'Use `===` and `!==` by default so values only match when both type and value are equal.',
      },
      {
        title: 'Trusting `typeof value === "object"` to rule out `null`',
        why: 'Due to a permanent legacy bug in JavaScript, `typeof null` evaluates to `"object"`, even though `null` is a primitive meaning "intentionally empty."',
        wrong: 'const user = null;\nconsole.log(typeof user === "object"); // true!',
        right: 'const user = null;\nconsole.log(user !== null && typeof user === "object"); // false',
        language: 'js',
        fix: 'Always check `value === null` explicitly before treating a value as an object.',
      },
      {
        title: 'Mixing strings and numbers with `+` or using normal quotes for `${...}`',
        why: 'With single or double quotes, `${name}` prints literally as text. With `+`, a number beside a string becomes text gluing (`"10" + 5` gives `"105"`).',
        wrong: 'const name = "Ada";\nconsole.log("Hi ${name}");\nconsole.log("10" + 5);',
        right: 'const name = "Ada";\nconsole.log(`Hi ${name}`);\nconsole.log(Number("10") + 5);',
        language: 'js',
        fix: 'Use backtick characters (not single or double quotes) for interpolation and convert numeric text explicitly with `Number(...)` before adding.',
      },
    ],
    recap: [
      'JavaScript runs in browsers (controlling web pages) and in Node.js (running scripts and servers); load browser scripts with `<script type="module">`.',
      'Think of variables as labeled boxes: default to `const`, use `let` only when reassigning, and avoid `var`.',
      'The seven primitive types are `string`, `number`, `boolean`, `null`, `undefined`, `bigint`, and `symbol`.',
      '`typeof null` returns `"object"` because of a historical quirk — test for `null` directly with `=== null`.',
      'Prefer template literals (`` `Hi ${name}` ``) for text assembly and strict equality (`===`, `!==`) for every comparison.',
    ],
    tasks: [
      {
        title: 'Build a Personal Profile Console Script',
        prompt: 'Create a small `profile.js` file that stores facts about yourself using the right `const`/`let` keywords and primitive types, then prints a clean summary and checks each value\'s type.',
        steps: [
          'Create `profile.js` and declare `const firstName`, `let yearsLearning`, `const lovesCoffee` (boolean), `const middleName` (`null`), and `let nextGoal` (unassigned so it starts `undefined`).',
          'Reassign `nextGoal` to a string like `"Build a quiz app"` and increase `yearsLearning` by `1`.',
          'Log one template-literal sentence summarizing your name, years, and goal.',
          'Log `typeof` for all five variables and confirm `typeof middleName` prints `object` while `middleName === null` prints `true`.',
        ],
        expected: 'The console prints your formatted sentence, all five `typeof` labels (`string`, `number`, `boolean`, `object`, `string` after assigning `nextGoal`), and `true` for the explicit `null` check.',
        reference: {
          label: 'profile.js — Sample solution',
          language: 'js',
          source: 'const firstName = "Maya";\nlet yearsLearning = 0;\nconst lovesCoffee = true;\nconst middleName = null;\nlet nextGoal;\n\nconsole.log("before:", typeof nextGoal);\nyearsLearning = yearsLearning + 1;\nnextGoal = "Build a quiz app";\n\nconsole.log(`${firstName} has ${yearsLearning} year(s) of JS. Next: ${nextGoal}.`);\nconsole.log(typeof firstName, typeof yearsLearning, typeof lovesCoffee, typeof middleName, typeof nextGoal);\nconsole.log("is middleName null?", middleName === null);',
          note: 'Notice how `nextGoal` starts as `undefined` before assignment and becomes `string` once you place text inside the box.',
        },
      },
      {
        title: 'Test Comparisons in the Browser Console',
        prompt: 'Open your browser DevTools Console and test strict versus loose equality alongside `+` and `-` coercion so you can recognize surprises immediately.',
        steps: [
          'Run `0 == ""`, `0 === ""`, `"7" == 7`, and `"7" === 7` one by one and note which return `true`.',
          'Run `null == undefined` and `null === undefined` to see how they differ.',
          'Run `"20" + 5` and `"20" - 5` and explain in a comment why the results differ.',
          'Fix `"20" + 5` using `Number("20") + 5` so the output is `25`.',
        ],
        expected: 'Loose comparisons return `true` for mismatched types, strict comparisons return `false`, `"20" + 5` yields `"205"`, `"20" - 5` yields `15`, and `Number("20") + 5` yields `25`.',
      },
    ],
    questions: [
      {
        question: 'What does `console.log(typeof null, null === undefined)` print in JavaScript?',
        options: [
          '`null false`',
          '`undefined true`',
          '`object false`',
          '`object true`',
        ],
        correct: 2,
        explanation: 'Because of a permanent historical quirk, `typeof null` returns `"object"`. With strict equality (`===`), `null` and `undefined` are different primitive types, so `null === undefined` is `false`.',
      },
      {
        question: 'Which declaration keyword should you reach for by default, and when should you switch?',
        options: [
          'Use `const` by default, and switch to `let` only when the variable must be reassigned later.',
          'Use `let` by default, and switch to `var` inside functions.',
          'Use `var` by default so values can be updated anywhere in the file.',
          'Use `const` only for numbers and `let` for strings and booleans.',
        ],
        correct: 0,
        explanation: '`const` works for every type and prevents accidental reassignment. Only use `let` when a box truly needs a new value over time, and avoid `var` in modern JavaScript.',
      },
      {
        question: 'What is the result of `"5" + 3` followed by `"5" - 3`?',
        options: [
          '`8` and `2`',
          '`"53"` and `2`',
          '`"53"` and `NaN`',
          '`8` and `"2"`',
        ],
        correct: 1,
        explanation: 'The `+` operator performs string concatenation whenever either side is a string, turning `"5" + 3` into `"53"`. Subtraction only works on numbers, so `-` converts `"5"` to `5` and produces `2`.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Watch how a program stores values and steps through instructions one line at a time, updating labeled variables before producing output.',
    nextPreview: 'Tomorrow (Day 18), you will teach your programs to make decisions with `if / else`, `switch`, truthy/falsy rules, `??`, and repeat work cleanly using loops.',
  },
  {
    day: 18,
    title: 'Control Flow: Conditionals, Truthiness & Loops',
    kind: 'Foundation',
    topics: ['if / else if / else', 'switch & Ternary', 'Truthy & Falsy', 'Short-Circuit & ??', 'for, while & for...of'],
    minutes: 30,
    overview:
      'On Day 17, every program ran straight from the first line to the last. Real software makes decisions and repeats work: showing a warning only when a password is too short, choosing a shipping rate by country, or checking every item in a shopping cart. Today you will learn conditionals, JavaScript\'s exact truthy and falsy rules, short-circuit defaults with `&&`, `||`, and `??`, and loops that repeat safely without getting stuck forever.',
    objectives: [
      'Branch logic cleanly using `if / else if / else`, `switch` statements with `break`, and concise ternary expressions (`? :`).',
      'Predict whether any JavaScript value behaves as truthy or falsy, memorizing the exact 6 common falsy values.',
      'Choose safely between `||` and nullish coalescing (`??`) when valid values like `0` or `""` must be preserved.',
      'Repeat work with `for`, `while`, and `for...of` loops, control flow with `break` and `continue`, and prevent infinite loops.',
    ],
    prerequisites: 'Variables (`const`/`let`), primitive types, comparisons (`===`), and logical operators from Day 17.',
    sections: [
      {
        heading: 'Branching Decisions: `if`, `else if`, and `else`',
        body: [
          'Think of a conditional like a fork in a hiking trail. JavaScript evaluates the boolean expression inside parentheses `( ... )`: if it is `true`, it takes that branch and runs the code inside `{ ... }`; if it is `false`, it skips that block and checks the next branch.',
          'Order matters in an `if / else if / else` chain because JavaScript stops at the FIRST branch that matches. Suppose you check `score >= 70` before `score >= 90`: a score of `95` would match `>= 70` and earn the wrong grade! Always order overlapping checks from most specific (highest or narrowest) to broadest, and finish with an `else` catch-all when a default outcome is needed.',
          'Indentation does not control execution in JavaScript — the curly braces `{ ... }` do — yet indenting code inside braces by two spaces makes branches instantly readable for humans.',
        ],
        code: {
          label: 'grades.js — Ordered if / else if / else branches',
          language: 'js',
          source: 'const score = 84;\nlet grade = "";\n\nif (score >= 90) {\n  grade = "A";\n} else if (score >= 80) {\n  grade = "B";\n} else if (score >= 70) {\n  grade = "C";\n} else {\n  grade = "Keep practicing";\n}\n\nconsole.log(`Score ${score}: ${grade}`);',
          explanation:
            '`84 >= 90` is `false`, so JavaScript checks `84 >= 80`, which is `true`. It assigns `"B"` and skips both remaining branches completely.',
          output: 'Score 84: B',
        },
        points: [
          'Place the narrowest or highest condition first so earlier branches do not shadow later ones.',
          'Only one block in an `if / else if / else` chain ever executes per run.',
          'Avoid deeply nested `if` statements inside `if` statements; combine related conditions with `&&` or `||` when clearer.',
        ],
      },
      {
        heading: 'Exact Matching with `switch` and Inline Choices with `? :`',
        body: [
          'When you are comparing one variable against several exact values — like a user role, a day of the week, or a button action — a `switch` statement reads cleaner than a long stack of `else if (role === ...)` lines. `switch` compares each `case` using strict equality (`===`), so types must match exactly.',
          'Every `case` normally ends with `break;`. Without `break`, JavaScript "falls through" and keeps executing the next `case` block underneath even though its label did not match! Forgetting `break` is one of the easiest ways to cause weird behavior. Include a `default:` branch at the bottom to handle unexpected values gracefully.',
          'For a simple two-way choice that produces a value — "if true pick A, otherwise pick B" — the ternary operator `condition ? valueIfTrue : valueIfFalse` saves boilerplate and works directly with `const`. Never chain three ternaries together; once choices branch more than once, switch back to `if / else` so other readers can follow your logic without squinting.',
        ],
        code: {
          label: 'roles.js — switch statement with break and a ternary expression',
          language: 'js',
          source: 'const role = "editor";\nlet permission = "";\n\nswitch (role) {\n  case "admin":\n    permission = "full access";\n    break;\n  case "editor":\n    permission = "create and edit";\n    break;\n  case "viewer":\n    permission = "read only";\n    break;\n  default:\n    permission = "no access";\n}\n\nconst canEdit = role === "admin" || role === "editor" ? "yes" : "no";\nconsole.log(permission, "| canEdit:", canEdit);',
          explanation:
            '`switch` matches `case "editor"` with strict equality, sets `permission`, and exits at `break`. The ternary evaluates the `||` condition to `true` and selects `"yes"`.',
          output: 'create and edit | canEdit: yes',
        },
      },
      {
        heading: 'Truthy vs Falsy, Short-Circuiting, and Nullish Coalescing (`??`)',
        body: [
          'JavaScript lets you put ANY value inside an `if (...)` condition, not just a boolean. When you do, JavaScript silently treats the value as either truthy (acts like `true`) or falsy (acts like `false`). You do not have to guess — memorize the exact 6 common falsy values: `false`, `0` (along with `-0` and `0n`), `""` (empty string), `null`, `undefined`, and `NaN` (Not a Number, produced by broken math like `0 / 0`). Everything else — including `"0"`, `"false"`, `[]` (empty list), and `{}` (empty object) — is truthy!',
          'Logical operators `&&` and `||` actually return one of the original values, not always `true`/`false`, and stop early ("short-circuit") once the answer is known. `a && b` returns `a` if `a` is falsy, otherwise `b`. `a || b` returns `a` if `a` is truthy, otherwise `b`. That makes `||` popular for fallback defaults, EXCEPT it breaks whenever `0`, `false`, or `""` is a legitimate value! For example, `0 || 3` throws away `0` and returns `3`.',
          'Nullish coalescing (`??`) solves that bug cleanly. `a ?? b` ONLY falls back to `b` when `a` is `null` or `undefined` — never for `0`, `""`, or `false`. Whenever you want a default value for a number count, a toggle, or an optional text input, reach for `??` instead of `||`.',
        ],
        code: {
          label: 'truthiness.js — Testing falsy values, ||, ??, and &&',
          language: 'js',
          source: 'console.log(Boolean(false), Boolean(0), Boolean(""));\nconsole.log(Boolean(null), Boolean(undefined), Boolean(NaN));\nconsole.log(Boolean("0"), Boolean([]), Boolean({}));\n\nconst retries = 0;\nconst nickname = "";\nconsole.log("retries ||:", retries || 3);\nconsole.log("retries ??:", retries ?? 3);\nconsole.log("nickname ||:", nickname || "Guest");\nconsole.log(`nickname ??: "${nickname ?? "Guest"}"`);\nconsole.log("ready &&:", true && "Launch");',
          explanation:
            '`||` treats `0` and `""` as missing and replaces them with `3` and `"Guest"`. `??` recognizes that `0` and `""` are valid values (neither `null` nor `undefined`) and preserves them intact.',
          output: 'false false false\nfalse false false\ntrue true true\nretries ||: 3\nretries ??: 0\nnickname ||: Guest\nnickname ??: ""\nready &&: Launch',
        },
        table: {
          columns: ['Operator', 'When it falls back / stops', 'Result with `0` and `3`', 'Best use'],
          rows: [
            ['`a || b`', 'If `a` is any of the falsy values', '`3` (replaces `0`!)', 'When empty text `""` should also trigger fallback'],
            ['`a ?? b`', 'Only if `a` is `null` or `undefined`', '`0` (keeps `0`)', 'Safe defaults for counts, flags, and optional values'],
            ['`a && b`', 'Stops at `a` if `a` is falsy; else returns `b`', '`0` (stops early)', 'Guard checks before reading or running `b`'],
          ],
        },
      },
      {
        heading: 'Loops (`for`, `while`, `for...of`), `break`, `continue`, and Infinite Loops',
        body: [
          'Loops repeat a block of code without forcing you to copy and paste it fifty times. A `for` loop bundles three parts on one header line: start a counter (`let i = 1`), keep going while a condition holds (`i <= 3`), and update the counter after each pass (`i += 1`). Use `for` when you know how many steps you need or want the numeric counter.',
          'A `while` loop only specifies a condition and keeps repeating while it stays `true` — ideal when you do not know the step count ahead of time, like draining fuel or waiting until a total reaches a limit. A `for...of` loop is the cleanest way to visit every item in an ordered collection like `["Mon", "Tue", "Wed", "Thu"]` (a list/array, explored fully on Day 20) without managing an index number yourself.',
          'Inside any loop, `continue` skips the rest of the current pass and jumps straight to the next pass, while `break` exits the entire loop immediately like an emergency brake. The number-one loop bug is an infinite loop: a `while` or `for` condition that never becomes `false` (for example, forgetting `fuel -= 1` inside `while (fuel > 0)`), which freezes the browser tab. Before running a loop, always verify one question: "Does every pass move the loop closer to stopping?"',
        ],
        code: {
          label: 'loops.js — for, while, for...of, continue, and break',
          language: 'js',
          source: 'for (let i = 1; i <= 3; i += 1) {\n  console.log(`Step ${i}`);\n}\n\nlet fuel = 3;\nwhile (fuel > 0) {\n  fuel -= 1;\n  console.log(`Fuel left: ${fuel}`);\n}\n\nconst days = ["Mon", "Tue", "Wed", "Thu"];\nfor (const day of days) {\n  if (day === "Tue") continue;\n  if (day === "Thu") break;\n  console.log(`Study on ${day}`);\n}',
          explanation:
            'The `for` loop counts `1`, `2`, `3`. The `while` loop shrinks `fuel` every pass until it hits `0`. The `for...of` loop skips `"Tue"` with `continue`, prints `"Wed"`, and stops before printing `"Thu"` via `break`.',
          output: 'Step 1\nStep 2\nStep 3\nFuel left: 2\nFuel left: 1\nFuel left: 0\nStudy on Mon\nStudy on Wed',
        },
      },
    ],
    workedExample: {
      title: 'Shipping Fee & Retry Counter Evaluator',
      scenario:
        'An online shop needs to pick a shipping price from a delivery tier, preserve a user setting of `0` max retries using `??`, and print a countdown check for remaining free-shipping slots.',
      steps: [
        {
          label: 'Resolve shipping cost with switch and break',
          detail: 'Match the exact delivery tier string; include `default` so an unknown tier falls back safely instead of leaving cost blank.',
          code: 'const tier = "express";\nlet shippingCents = 0;\nswitch (tier) {\n  case "pickup":\n    shippingCents = 0;\n    break;\n  case "standard":\n    shippingCents = 500;\n    break;\n  case "express":\n    shippingCents = 1200;\n    break;\n  default:\n    shippingCents = 500;\n}',
          language: 'js',
        },
        {
          label: 'Apply a safe default using nullish coalescing',
          detail: 'The user explicitly chose `0` retries. `??` keeps `0`, whereas `||` would have overridden it.',
          code: 'const configuredRetries = 0;\nconst retries = configuredRetries ?? 3;',
          language: 'js',
        },
        {
          label: 'Format the summary with a ternary and loop over status checks',
          detail: 'Turn `shippingCents === 0` into a readable label and stop a slot scan early when a limit is hit.',
          code: 'const label = shippingCents === 0 ? "FREE" : `$${(shippingCents / 100).toFixed(2)}`;\nconsole.log(`Tier: ${tier} | Shipping: ${label} | Retries: ${retries}`);\nfor (let slot = 1; slot <= 5; slot += 1) {\n  if (slot === 2) continue;\n  if (slot === 4) break;\n  console.log(`Checked slot ${slot}`);\n}',
          language: 'js',
        },
      ],
      solution: {
        label: 'shipping.js — Complete control-flow script',
        language: 'js',
        source: 'const tier = "express";\nlet shippingCents = 0;\n\nswitch (tier) {\n  case "pickup":\n    shippingCents = 0;\n    break;\n  case "standard":\n    shippingCents = 500;\n    break;\n  case "express":\n    shippingCents = 1200;\n    break;\n  default:\n    shippingCents = 500;\n}\n\nconst configuredRetries = 0;\nconst retries = configuredRetries ?? 3;\nconst label = shippingCents === 0 ? "FREE" : `$${(shippingCents / 100).toFixed(2)}`;\n\nconsole.log(`Tier: ${tier} | Shipping: ${label} | Retries: ${retries}`);\n\nfor (let slot = 1; slot <= 5; slot += 1) {\n  if (slot === 2) continue;\n  if (slot === 4) break;\n  console.log(`Checked slot ${slot}`);\n}',
      },
      result: 'Prints `Tier: express | Shipping: $12.00 | Retries: 0`, followed by `Checked slot 1` and `Checked slot 3` — proving `switch`, `??`, ternary, `continue`, and `break` all worked cleanly.',
    },
    mistakes: [
      {
        title: 'Using `||` instead of `??` for numeric or empty-string defaults',
        why: '`0`, `""`, and `false` are falsy, so `||` silently discards them and substitutes the fallback value.',
        wrong: 'const discount = 0;\nconst applied = discount || 10; // 10 — wrong!',
        right: 'const discount = 0;\nconst applied = discount ?? 10; // 0 — kept!',
        language: 'js',
        fix: 'Use `??` whenever `0`, `false`, or `""` is a legitimate value that should only fall back on `null` or `undefined`.',
      },
      {
        title: 'Forgetting `break` inside a `switch` statement',
        why: 'Without `break`, execution falls right into the next `case` block and overwrites your result even though that case did not match.',
        wrong: 'const tier = "gold";\nlet perk = "";\nswitch (tier) {\n  case "gold": perk = "VIP";\n  default: perk = "Basic";\n}',
        right: 'const tier = "gold";\nlet perk = "";\nswitch (tier) {\n  case "gold":\n    perk = "VIP";\n    break;\n  default:\n    perk = "Basic";\n}',
        language: 'js',
        fix: 'Add `break;` at the end of every `case` (unless you intentionally stack two empty cases for the same action).',
      },
      {
        title: 'Creating an infinite `while` loop by forgetting to update the condition',
        why: 'If the variable tested by `while` never moves toward making the condition `false`, the browser or Node.js process hangs forever.',
        wrong: 'let tries = 3;\nwhile (tries > 0) {\n  console.log("Trying...");\n}',
        right: 'let tries = 3;\nwhile (tries > 0) {\n  console.log(`Tries left: ${tries}`);\n  tries -= 1;\n}',
        language: 'js',
        fix: 'Check every loop header and body to confirm the counter or condition changes toward termination on every path (including before `continue`).',
      },
    ],
    recap: [
      'Order `if / else if / else` checks from most specific to broadest because only the first matching block runs.',
      'Use `switch` with `break` and `default` for exact value matching, and `? :` for simple two-way inline choices.',
      'The 6 common falsy values are `false`, `0`, `""`, `null`, `undefined`, and `NaN`; everything else (including `[]`, `{}`, `"0"`) is truthy.',
      'Use `??` instead of `||` when `0`, `false`, or `""` are valid values and only `null`/`undefined` should trigger defaults.',
      'Pick `for` for counted loops, `while` for condition-based loops, and `for...of` for reading items; always guarantee progress toward stopping.',
    ],
    tasks: [
      {
        title: 'FizzBuzz with Early Guards',
        prompt: 'Write a classic `fizzbuzz.js` script that loops from `1` to `15` and prints `"FizzBuzz"` for multiples of both 3 and 5, `"Fizz"` for 3, `"Buzz"` for 5, or the number itself.',
        steps: [
          'Create a `for` loop starting at `let n = 1` up to `n <= 15`, increasing by `1` each pass.',
          'Check `n % 3 === 0 && n % 5 === 0` FIRST so `15` prints `"FizzBuzz"` instead of `"Fizz"`.',
          'Add `else if (n % 3 === 0)`, `else if (n % 5 === 0)`, and a final `else` printing `n`.',
          'Run the file and verify that `3` prints `Fizz`, `5` prints `Buzz`, `15` prints `FizzBuzz`, and `7` prints `7`.',
        ],
        expected: '15 lines printed: `1`, `2`, `Fizz`, `4`, `Buzz`, `Fizz`, `7`, `8`, `Fizz`, `Buzz`, `11`, `Fizz`, `13`, `14`, `FizzBuzz`.',
        reference: {
          label: 'fizzbuzz.js — Clean solution',
          language: 'js',
          source: 'for (let n = 1; n <= 15; n += 1) {\n  if (n % 3 === 0 && n % 5 === 0) {\n    console.log("FizzBuzz");\n  } else if (n % 3 === 0) {\n    console.log("Fizz");\n  } else if (n % 5 === 0) {\n    console.log("Buzz");\n  } else {\n    console.log(n);\n  }\n}',
          note: 'Notice why checking both divisibility rules first matters: if `n % 3 === 0` ran first, `15` would stop early and never reach `"FizzBuzz"`.',
        },
      },
      {
        title: 'Safe Default Settings Checker',
        prompt: 'Write a short snippet testing a user\'s theme and volume settings where `volume` is `0` (muted) and `fontSize` is `undefined`, proving `??` handles both properly.',
        steps: [
          'Declare `const userVolume = 0;`, `const userFontSize = undefined;`, and `const userTheme = "";`.',
          'Compute `effectiveVolume` with `?? 50`, `effectiveFontSize` with `?? 16`, and compare `userTheme || "light"` vs `userTheme ?? "light"`.',
          'Log all results with clear labels so you can compare `||` and `??` side by side.',
        ],
        expected: '`effectiveVolume` is `0` (muted is respected), `effectiveFontSize` is `16`, `userTheme || "light"` is `"light"`, and `userTheme ?? "light"` stays `""`.',
      },
    ],
    questions: [
      {
        question: 'Which list contains ONLY falsy values in JavaScript?',
        options: [
          '`false`, `0`, `"0"`, `null`, `undefined`, `NaN`',
          '`false`, `0`, `""`, `null`, `undefined`, `[]`',
          '`false`, `0`, `""`, `null`, `undefined`, `NaN`',
          '`false`, `0`, `""`, `null`, `{}`, `NaN`',
        ],
        correct: 2,
        explanation: 'The 6 common falsy values are `false`, `0`, `""`, `null`, `undefined`, and `NaN`. Non-empty strings like `"0"`, empty arrays `[]`, and empty objects `{}` are all truthy.',
      },
      {
        question: 'What does `const count = 0; console.log(count || 10, count ?? 10);` print?',
        options: [
          '`0 0`',
          '`10 0`',
          '`10 10`',
          '`0 10`',
        ],
        correct: 1,
        explanation: '`||` treats `0` as falsy and falls back to `10`. `??` only falls back when the left side is `null` or `undefined`, so it preserves `0`.',
      },
      {
        question: 'Why did a `switch` statement assign `"Basic"` even though `tier` matched `case "gold"`?',
        options: [
          '`switch` uses loose equality `==` so strings always match `default`.',
          '`case "gold"` was missing a `break;` statement, so execution fell through into `default`.',
          '`switch` always executes the `default` branch after any matched `case`.',
          'String variables cannot be used inside `switch` statements.',
        ],
        correct: 1,
        explanation: 'In JavaScript, `switch` falls through to subsequent cases until it hits a `break;` statement or the closing brace of the `switch`.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Trace how each iteration of a loop re-evaluates its stop condition and updates state step by step until execution breaks out.',
    nextPreview: 'On Day 19, you will package reusable logic into functions, explore scope and the Temporal Dead Zone, keep money math exact with integer cents, and see why `return` is completely different from `console.log`.',
  },
  {
    day: 19,
    title: 'Functions, Parameters, Scope & Pure Logic',
    kind: 'Foundation',
    topics: ['Function Syntax Forms', 'Parameters & return', 'Scope & TDZ', 'Call Frames & Purity', 'Integer Cents Math'],
    minutes: 35,
    overview:
      'Copy-pasting the same tax calculation into five places creates five places to fix when the tax rate changes. A function lets you write a piece of logic once, give it a name, and reuse it anywhere. Today you will learn the three ways to write functions, the crucial difference between returning a value and printing it, how variable scope and the Temporal Dead Zone protect your data, how pure functions avoid mystery bugs, and why money math belongs in integer cents.',
    objectives: [
      'Write and distinguish function declarations (hoisted), function expressions, and arrow functions.',
      'Pass data through parameters with sensible default values and send results back with `return` (instead of only calling `console.log`).',
      'Explain function scope, block scope, the Temporal Dead Zone (TDZ), and how each call creates its own call frame.',
      'Design predictable pure functions that avoid hidden shared state and calculate currency safely using integer cents.',
    ],
    prerequisites: 'Variables (`const`/`let`), operators, conditionals, and loops from Days 17–18.',
    sections: [
      {
        heading: 'Functions as Reusable Recipes: Three Ways to Write Them',
        body: [
          'Think of a function like a kitchen recipe card. The recipe lists ingredients it needs, describes the steps once, and produces a finished dish every time you follow it — whether you cook it for lunch today or dinner next month. Calling a function writes its name followed by parentheses, like `greet("Nora")`.',
          'JavaScript gives you three common syntaxes. A function declaration (`function greet(name) { ... }`) is hoisted, meaning the engine reads the definition before running the file, so you can even call it above the line where it appears. A function expression stores an unnamed function inside a `const` variable (`const shout = function (word) { ... }`) — it is NOT hoisted and only becomes usable after its line executes.',
          'An arrow function (`const double = (n) => n * 2`) is a shorter modern form of a function expression. When the body is a single expression with no curly braces `{ ... }`, it automatically returns that expression (called an implicit return). If you add curly braces `{ ... }`, you MUST write `return` explicitly.',
        ],
        code: {
          label: 'recipes.js — Declaration, expression, and arrow function',
          language: 'js',
          source: 'console.log(greet("Nora"));\n\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconst shout = function (word) {\n  return `${word.toUpperCase()}!`;\n};\n\nconst double = (n) => n * 2;\n\nconsole.log(shout("ready"));\nconsole.log(double(7));',
          explanation:
            '`greet("Nora")` succeeds on line 1 because function declarations are hoisted. `shout` and `double` live in `const` variables and are called only after their definitions run.',
          output: 'Hello, Nora!\nREADY!\n14',
        },
        table: {
          columns: ['Syntax', 'Example', 'Hoisted?', 'Best fit'],
          rows: [
            ['Declaration', '`function add(a, b) { return a + b; }`', 'Yes', 'Named top-level helper functions'],
            ['Expression', '`const add = function (a, b) { return a + b; };`', 'No', 'Storing a function inside a variable or condition'],
            ['Arrow', '`const add = (a, b) => a + b;`', 'No', 'Short callbacks and concise transforms'],
          ],
        },
      },
      {
        heading: 'Parameters, Arguments, Defaults, and `return` vs `console.log`',
        body: [
          'Two words trip up almost every beginner: parameters and arguments. Parameters are the placeholder box names written inside the recipe header, like `name` and `role` in `function makeWelcome(name, role)`. Arguments are the actual values you hand in when calling the function, like `"Sam"` and `"mentor"`. You can attach default parameters (`name = "friend"`) so missing or `undefined` arguments fall back automatically.',
          'The single most important habit to build today is separating `return` from `console.log`. `console.log` is like reading the finished meal\'s name out loud to the developer console — humans see it, and then it vanishes. Your rest of the program CANNOT use what `console.log` printed. By contrast, `return` hands the actual dish back to whoever called the function so it can be stored in a variable, checked in an `if`, or passed to another function.',
          'When a function finishes without hitting a `return` statement (or hits a bare `return;`), JavaScript automatically returns `undefined`. Also note that `return` exits the function immediately — any line placed underneath it inside the same block never executes.',
        ],
        code: {
          label: 'return-vs-log.js — Default parameters and capturing return values',
          language: 'js',
          source: 'function makeWelcome(name = "friend", role = "learner") {\n  return `Welcome, ${name} (${role})`;\n}\n\nfunction printOnly(name) {\n  console.log(`Hi, ${name}`);\n}\n\nconsole.log(makeWelcome());\nconsole.log(makeWelcome("Sam", "mentor"));\nconst saved = printOnly("Sam");\nconsole.log("saved:", saved);',
          explanation:
            '`makeWelcome()` uses both default parameters when no arguments are passed. `printOnly("Sam")` writes to the console, yet returns nothing — so `saved` stores `undefined`.',
          output: 'Welcome, friend (learner)\nWelcome, Sam (mentor)\nHi, Sam\nsaved: undefined',
        },
      },
      {
        heading: 'Scope, Block Scope, the Temporal Dead Zone, and Call Frames',
        body: [
          'Scope answers the question: "Where in my file is this variable visible?" Picture nested rooms with one-way tinted glass. Code inside a room (a block `{ ... }` or function) can look outward to read variables from the hallway or file scope, like `site`. Code outside CANNOT peer inward to grab variables created inside a block or function.',
          '`let` and `const` follow block scope — they live only inside their nearest enclosing `{ ... }` (whether an `if`, a `for` loop, or a function). That prevents temporary helper variables from leaking out and colliding elsewhere. Meanwhile, `var` ignores `if`/`for` block walls and only respects function boundaries, which is another reason modern code bans `var`.',
          'Before a `let` or `const` line inside a block has executed, that variable sits in the Temporal Dead Zone (TDZ): JavaScript already knows the name belongs to this block, so trying to read it early throws a `ReferenceError` instead of silently returning `undefined` (or accidentally peeking at an outer variable of the same name). Every time you call a function, JavaScript also creates a fresh call frame — its own temporary sticky note holding that call\'s parameters and local variables — and throws the frame away as soon as `return` finishes. Two simultaneous calls never mix up their local boxes.',
        ],
        code: {
          label: 'scope.js — Outer lookup, block boundaries, and TDZ awareness',
          language: 'js',
          source: 'const site = "Techgrep";\n\nfunction showBanner(isLoggedIn) {\n  if (isLoggedIn) {\n    const message = `Signed in to ${site}`;\n    console.log(message);\n  }\n  // Reading message here throws ReferenceError: message is not defined\n}\n\nshowBanner(true);\n\n{\n  // Reading score before the next line throws ReferenceError (TDZ)\n  let score = 10;\n  console.log("inside block:", score);\n}',
          explanation:
            '`message` can read `site` from the outer scope, yet cannot escape the `if` block. Inside the bottom block, `score` enters the TDZ at the opening `{` until `let score = 10;` runs.',
          output: 'Signed in to Techgrep\ninside block: 10',
        },
        points: [
          'Outer variables are readable inside nested blocks; inner variables stay sealed inside their block.',
          'Each function call gets its own independent call frame, so parameters from one call cannot overwrite another.',
          'The TDZ runs from the start of a `{ ... }` block until the `let`/`const` declaration line executes, turning early reads into loud `ReferenceError`s.',
        ],
      },
      {
        heading: 'Pure Functions, Shared State, and Integer Cents for Money',
        body: [
          'A pure function obeys two simple rules: given the same arguments, it ALWAYS returns the same result, and it does not secretly read or modify anything outside itself (no hidden shared state, no mutating external counters). Think of a sealed pocket calculator: pressing `2 + 2` always outputs `4` without rewriting a whiteboard across the room. Pure functions are dramatically easier to understand, reuse, and test.',
          'By contrast, an impure function that depends on or modifies a shared outer variable like `let runningTotal = 0` produces different answers depending on what ran earlier — classic "works on the first click, breaks on the third click" bugs. Pass every piece of data a calculation needs straight in as parameters, and return the new result instead of changing global state.',
          'One classic domain where clean helper functions shine is money math. Computers store decimal `number` values in binary, which cannot represent `0.1` or `0.2` exactly — so `0.1 + 0.2` literally prints `0.30000000000000004`! Avoid decimal drift by storing and calculating every price as whole integer cents (`1999` instead of `19.99`), rounding tax once with `Math.round(...)`, and converting back to dollars ONLY when displaying the text (`(cents / 100).toFixed(2)`).',
        ],
        code: {
          label: 'money.js — Pure pricing helpers using integer cents',
          language: 'js',
          source: 'console.log("float:", 0.1 + 0.2);\n\nfunction calculateTotalCents(priceCents, qty, taxPercent) {\n  const subtotal = priceCents * qty;\n  const tax = Math.round((subtotal * taxPercent) / 100);\n  return subtotal + tax;\n}\n\nfunction formatDollars(cents) {\n  return `$${(cents / 100).toFixed(2)}`;\n}\n\nconst total = calculateTotalCents(1999, 2, 8);\nconsole.log("cents:", total);\nconsole.log("formatted:", formatDollars(total));',
          explanation:
            'Both helpers are pure: `calculateTotalCents` depends only on its three parameters and returns `4318` cents (`3998` subtotal + `320` rounded tax), and `formatDollars` turns `4318` into `"$43.18"`.',
          output: 'float: 0.30000000000000004\ncents: 4318\nformatted: $43.18',
        },
      },
    ],
    workedExample: {
      title: 'Pure Invoice Line Calculator',
      scenario:
        'A freelance designer needs reusable functions to compute line-item totals with optional discount percentages, apply tax safely in integer cents, and format the final invoice amount — with zero hidden outer variables.',
      steps: [
        {
          label: 'Write a pure discount helper with a default parameter',
          detail: 'If no discount percent is passed, `discountPercent` defaults to `0`. Whole cents keep every subtraction exact.',
          code: 'function applyDiscountCents(amountCents, discountPercent = 0) {\n  const discount = Math.round((amountCents * discountPercent) / 100);\n  return amountCents - discount;\n}',
          language: 'js',
        },
        {
          label: 'Compose a second pure helper for tax and formatting',
          detail: 'Instead of duplicating the discount math, `buildInvoiceTotal` calls `applyDiscountCents` and returns a clean cent total.',
          code: 'const addTaxCents = (cents, taxPercent = 0) =>\n  cents + Math.round((cents * taxPercent) / 100);\n\nconst formatUsd = (cents) => `$${(cents / 100).toFixed(2)}`;',
          language: 'js',
        },
        {
          label: 'Run the pipeline and inspect every step',
          detail: 'Each call creates a fresh call frame and leaves zero shared state behind, so calling the helpers twice gives identical outputs.',
          code: 'const base = 12500;\nconst discounted = applyDiscountCents(base, 10);\nconst finalCents = addTaxCents(discounted, 8);\nconsole.log(`Base: ${formatUsd(base)} | Discounted: ${formatUsd(discounted)} | Final: ${formatUsd(finalCents)}`);',
          language: 'js',
        },
      ],
      solution: {
        label: 'invoice.js — Composed pure functions with integer cents',
        language: 'js',
        source: 'function applyDiscountCents(amountCents, discountPercent = 0) {\n  const discount = Math.round((amountCents * discountPercent) / 100);\n  return amountCents - discount;\n}\n\nconst addTaxCents = (cents, taxPercent = 0) =>\n  cents + Math.round((cents * taxPercent) / 100);\n\nconst formatUsd = (cents) => `$${(cents / 100).toFixed(2)}`;\n\nconst base = 12500;\nconst discounted = applyDiscountCents(base, 10);\nconst finalCents = addTaxCents(discounted, 8);\nconsole.log(`Base: ${formatUsd(base)} | Discounted: ${formatUsd(discounted)} | Final: ${formatUsd(finalCents)}`);',
      },
      result: 'Prints `Base: $125.00 | Discounted: $112.50 | Final: $121.50`. Calling `applyDiscountCents(12500, 10)` again anywhere always returns `11250` cents.',
    },
    mistakes: [
      {
        title: 'Using `console.log` inside a helper when the caller needs a `return` value',
        why: 'Logging only displays text on screen and leaves the function returning `undefined`, breaking any math or variable assignment that depends on the result.',
        wrong: 'function add(a, b) {\n  console.log(a + b);\n}\nconst sum = add(2, 3); // undefined!',
        right: 'function add(a, b) {\n  return a + b;\n}\nconst sum = add(2, 3); // 5',
        language: 'js',
        fix: 'Return computed values from helpers, and let the caller decide whether to log, store, or display them.',
      },
      {
        title: 'Forgetting `return` inside a braced arrow function',
        why: 'Arrow functions only have an implicit return when there are NO curly braces `{ ... }`. Adding braces turns it into a normal block returning `undefined` unless you write `return`.',
        wrong: 'const square = (n) => { n * n; };\nconsole.log(square(4)); // undefined',
        right: 'const square = (n) => n * n;\nconsole.log(square(4)); // 16',
        language: 'js',
        fix: 'Remove `{ ... }` for single-expression implicit returns, or write an explicit `return` inside braces.',
      },
      {
        title: 'Doing currency math with floating-point dollars (`0.1 + 0.2`)',
        why: 'Binary floating-point arithmetic introduces tiny rounding leftovers (`0.30000000000000004`), making equality checks like `0.1 + 0.2 === 0.3` evaluate to `false`.',
        wrong: 'const total = 0.1 + 0.2;\nconsole.log(total === 0.3); // false!',
        right: 'const totalCents = 10 + 20;\nconsole.log(totalCents === 30); // true',
        language: 'js',
        fix: 'Compute prices in integer cents (`price * 100` rounded to an integer) and format to dollars only at display time.',
      },
    ],
    recap: [
      'Function declarations are hoisted; function expressions and arrow functions stored in `const` become usable only after their line runs.',
      'Parameters are the placeholder names in the definition; arguments are the actual values passed when calling; defaults handle missing or `undefined` inputs.',
      '`return` hands a value back to the caller; `console.log` only prints text and leaves the return value as `undefined`.',
      '`let` and `const` stay inside their `{ ... }` block scope and throw a `ReferenceError` if read inside the Temporal Dead Zone before declaration.',
      'Pure functions depend only on their arguments with no hidden shared state, and integer cents eliminate floating-point drift in money calculations.',
    ],
    tasks: [
      {
        title: 'Build a Tip Splitter with Pure Helpers',
        prompt: 'Write `tip-splitter.js` using pure functions and integer cents to split a restaurant bill (plus tip) evenly among diners.',
        steps: [
          'Write `function calculateTipCents(billCents, tipPercent = 15)` that returns the rounded integer tip in cents.',
          'Write an arrow function `perPersonCents = (totalCents, people) => Math.ceil(totalCents / people)` so nobody comes up a penny short.',
          'Write `formatMoney(cents)` returning `` `$${(cents / 100).toFixed(2)}` ``.',
          'Test with `billCents = 8450`, `tipPercent = 18`, and `people = 4`, logging tip, grand total, and per-person share.',
        ],
        expected: 'Tip is `1521` cents (`$15.21`), grand total is `9971` cents (`$99.71`), and `Math.ceil(9971 / 4)` gives `2493` cents (`$24.93`) per person.',
        reference: {
          label: 'tip-splitter.js — Pure solution',
          language: 'js',
          source: 'function calculateTipCents(billCents, tipPercent = 15) {\n  return Math.round((billCents * tipPercent) / 100);\n}\n\nconst perPersonCents = (totalCents, people) => Math.ceil(totalCents / people);\nconst formatMoney = (cents) => `$${(cents / 100).toFixed(2)}`;\n\nconst billCents = 8450;\nconst tipCents = calculateTipCents(billCents, 18);\nconst grandTotal = billCents + tipCents;\nconst each = perPersonCents(grandTotal, 4);\n\nconsole.log(`Tip: ${formatMoney(tipCents)} | Total: ${formatMoney(grandTotal)} | Each: ${formatMoney(each)}`);',
          note: 'Notice how none of the three helper functions touch any outer variable — you can move them straight into another file later.',
        },
      },
      {
        title: 'Refactor an Impure Counter Check',
        prompt: 'Turn a function that reads a hidden global `taxRate` variable into a pure function that accepts `taxPercent` explicitly as a parameter.',
        steps: [
          'Start with `function oldTotal(cents) { return cents + Math.round((cents * taxRate) / 100); }` where `taxRate` lives outside.',
          'Rewrite it as `function pureTotal(cents, taxPercent = 0)` so every dependency is visible in the parameter list.',
          'Call `pureTotal(1000, 5)` and `pureTotal(1000, 10)` and verify both calls stay predictable regardless of call order.',
        ],
        expected: '`pureTotal(1000, 5)` always returns `1050`, and `pureTotal(1000, 10)` always returns `1100`.',
      },
    ],
    questions: [
      {
        question: 'What does this code print?\n`const double = (n) => { n * 2; }; console.log(double(5));`',
        options: [
          '`10`',
          '`undefined`',
          '`ReferenceError`',
          '`null`',
        ],
        correct: 1,
        explanation: 'Adding curly braces `{ ... }` disables the arrow function\'s implicit return. Because there is no explicit `return` keyword, `double(5)` returns `undefined`.',
      },
      {
        question: 'Why does reading a `let` variable inside its block BEFORE the line that declares it throw a `ReferenceError`?',
        options: [
          'JavaScript hoists `let` as `null` until runtime.',
          'The variable is in the Temporal Dead Zone (TDZ) from the start of the block until its declaration line runs.',
          '`let` variables are only visible inside `if` statements.',
          'Variables declared with `let` must always be passed as function arguments.',
        ],
        correct: 1,
        explanation: 'Between entering the enclosing `{ ... }` block and evaluating the `let`/`const` declaration, the binding exists in the Temporal Dead Zone and cannot be accessed.',
      },
      {
        question: 'Which habit keeps a pricing helper both pure and safe from decimal rounding bugs?',
        options: [
          'Read `taxRate` from a global `let` variable and add decimal dollars directly.',
          'Print the final dollar string using `console.log` inside the helper instead of returning it.',
          'Pass price and tax in as parameters, compute in whole integer cents, and return the result.',
          'Use `==` to compare floating-point totals like `0.1 + 0.2 == 0.3`.',
        ],
        correct: 2,
        explanation: 'Passing inputs as parameters eliminates hidden shared state (purity), returning lets callers reuse the result, and integer cents avoid binary floating-point drift.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Follow how each function call pushes a temporary call frame with its own local parameters and returns a value back to the caller.',
    nextPreview: 'On Day 20, you will organize whole collections of values inside arrays and transform them cleanly using `map`, `filter`, `reduce`, spread, and non-mutating methods.',
  },
  {
    day: 20,
    title: 'Arrays & Transforming Data',
    kind: 'Concept',
    topics: ['Indexing & .length', 'Mutating vs Safe Methods', 'Spread & Rest Syntax', 'map, filter & reduce', 'Chaining Pipelines'],
    minutes: 35,
    overview:
      'Holding ten tasks or fifty prices in separate variables (`price1`, `price2`, `price3`) quickly falls apart. An array solves that by storing an ordered list under one name. Think of a numbered storage shelf whose slots begin at `0`. Today you will master indexing, tell mutating methods apart from safe non-mutating copies, unpack and gather values with spread and rest (`...`), and chain `map`, `filter`, and `reduce` into readable data pipelines.',
    objectives: [
      'Create arrays, read elements with zero-based indexes and `.at(-1)`, and check item counts with `.length`.',
      'Distinguish mutating methods (`push`, `pop`, `splice`, `sort`) from non-mutating alternatives (`slice`, `concat`, `toSorted`).',
      'Copy or combine lists with spread syntax (`[...arr]`) and collect variable function arguments with rest parameters (`...args`).',
      'Transform, filter, search, and summarize data cleanly using `map`, `filter`, `reduce`, `find`, `some`, and `every` without mutating originals.',
    ],
    prerequisites: 'Variables, loops (`for...of`), and arrow functions with `return` from Days 17–19.',
    sections: [
      {
        heading: 'Arrays as Numbered Shelves: Zero-Based Indexing and `.length`',
        body: [
          'An array is an ordered list wrapped in square brackets `[ ... ]`, with items separated by commas. Imagine a shelf of numbered cubbies. In almost every programming language, JavaScript starts numbering at `0` instead of `1` — think of the index as "how many steps away from the front." So the first item sits at index `0`, the second at index `1`, and the last item at index `arr.length - 1`.',
          'Reading an index that does not exist (like `fruits[5]` on a three-item list) does not crash; it returns `undefined`. The `.length` property always tells you the total count of slots. Modern JavaScript also adds `.at(-1)` to grab the final item without repeating the array name inside `fruits[fruits.length - 1]`.',
          'Notice one subtle rule about `const`: declaring `const fruits = ["apple"]` locks the variable label so it always points to that same shelf, NOT its contents. You can still put a new item onto the shelf — which is why knowing which methods change the shelf directly matters so much.',
        ],
        code: {
          label: 'shelf.js — Zero-based access, .length, and .at(-1)',
          language: 'js',
          source: 'const fruits = ["apple", "banana", "cherry"];\nconsole.log(fruits[0], fruits[2]);\nconsole.log("length:", fruits.length);\nconsole.log("last:", fruits[fruits.length - 1], fruits.at(-1));\nconsole.log("out of range:", fruits[5]);',
          explanation:
            'Index `0` reads `"apple"`, index `2` reads `"cherry"`, `.length` is `3`, and both `fruits[fruits.length - 1]` and `fruits.at(-1)` grab the last item. Out-of-bounds index `5` yields `undefined`.',
          output: 'apple cherry\nlength: 3\nlast: cherry cherry\nout of range: undefined',
        },
        points: [
          'Indexes start at `0`, so the last valid slot in a non-empty array is always `length - 1`.',
          'Use `arr.at(-1)` for the last item and `arr.at(-2)` for the second-to-last.',
          'Check `arr.length === 0` to test whether an array is empty — remember `Boolean([])` is `true`!',
        ],
      },
      {
        heading: 'Mutating Methods vs Safe Non-Mutating Methods',
        body: [
          'Some array methods rearrange the original shelf in place (mutating it). Others photocopy the shelf first and return a brand-new array, leaving the original untouched (non-mutating). Mutating an array that another part of your app is still reading creates hard-to-trace surprises where items mysteriously vanish or jump out of order.',
          'Classic mutating methods are `push` (append to the end), `pop` (remove and return the last item), `splice(start, deleteCount, ...items)` (cut or replace items in the middle), and `sort`. One infamous JavaScript trap: `sort()` with no comparator converts items to TEXT and sorts alphabetically, so `[30, 2, 10].sort()` gives `[10, 2, 30]` because `"10"` comes before `"2"`! Always pass a numeric comparator `(a, b) => a - b` for ascending numbers.',
          'Whenever you want to keep the original array intact, reach for non-mutating methods: `slice(start, end)` copies a range (stopping before `end`), `concat` merges lists into a new array, and modern ES2023 `toSorted((a, b) => a - b)` returns a sorted copy without touching the source array.',
        ],
        code: {
          label: 'mutate-vs-copy.js — Comparing safe copies against in-place mutation',
          language: 'js',
          source: 'const nums = [30, 2, 10];\nconst badSort = [...nums].sort();\nconst safeSorted = nums.toSorted((a, b) => a - b);\nconst middle = nums.slice(1, 3);\nconst combined = nums.concat([4, 5]);\n\nconsole.log("original:", nums);\nconsole.log("default sort:", badSort);\nconsole.log("toSorted:", safeSorted);\nconsole.log("slice:", middle);\nconsole.log("concat:", combined);\n\nconst queue = ["a", "b", "c"];\nqueue.push("d");\nconst removed = queue.pop();\nqueue.splice(1, 1, "B");\nconsole.log("mutated:", queue, "removed:", removed);',
          explanation:
            '`nums` remains `[ 30, 2, 10 ]` throughout because `toSorted`, `slice`, and `concat` all return new arrays (and `badSort` copied first with `[...nums]`). Notice `default sort` puts `10` before `2`. Only `queue` changes in place.',
          output: 'original: [ 30, 2, 10 ]\ndefault sort: [ 10, 2, 30 ]\ntoSorted: [ 2, 10, 30 ]\nslice: [ 2, 10 ]\nconcat: [ 30, 2, 10, 4, 5 ]\nmutated: [ \'a\', \'B\', \'c\' ] removed: d',
        },
        table: {
          columns: ['Method', 'Mutates original?', 'What it does', 'Return value'],
          rows: [
            ['`push(x)` / `pop()`', 'Yes', 'Add or remove at the end', 'New length / removed item'],
            ['`splice(i, n, ...items)`', 'Yes', 'Delete or insert inside the array', 'Array of removed items'],
            ['`sort(cmp)`', 'Yes', 'Reorder items in place (text by default!)', 'The same mutated array'],
            ['`slice(start, end)`', 'No', 'Copy items from `start` up to `end - 1`', 'New array'],
            ['`concat(other)`', 'No', 'Join arrays together', 'New array'],
            ['`toSorted(cmp)`', 'No', 'Sort into a fresh copy', 'New sorted array'],
          ],
        },
      },
      {
        heading: 'Spread Syntax (`[...arr]`) and Rest Parameters (`...args`)',
        body: [
          'Three dots `...` appear in two mirror-image places in JavaScript. When you place `...` on the right side (inside an array literal `[...first, ...second]` or a function call `Math.max(...merged)`), it is spread syntax: picture tipping a box upside down to unpack every item onto the table individually. That makes copying and combining arrays effortless without mutating the originals.',
          'When you place `...` on the last parameter of a function header — `function sumAll(...numbers)` — it acts as a rest parameter: picture sweeping all remaining loose arguments into ONE fresh array named `numbers`. Then you can loop over `numbers` or call array methods on it regardless of whether the caller passed two arguments or twenty.',
          'Note that `[...arr]` makes a shallow copy: the outer shelf is brand new, so pushing onto the copy does not change the original shelf. If the shelf holds nested objects or arrays, both shelves still share references to those inner items — something you will handle carefully on Day 21.',
        ],
        code: {
          label: 'spread-rest.js — Unpacking with spread and collecting with rest',
          language: 'js',
          source: 'const first = [1, 2];\nconst second = [3, 4];\nconst merged = [...first, ...second, 5];\n\nfunction sumAll(...numbers) {\n  let total = 0;\n  for (const n of numbers) {\n    total += n;\n  }\n  return total;\n}\n\nconsole.log(merged);\nconsole.log("sum:", sumAll(10, 20, 30));\nconsole.log("max:", Math.max(...merged));',
          explanation:
            '`[...first, ...second, 5]` builds a new 5-item array without modifying `first` or `second`. `sumAll(10, 20, 30)` gathers all three arguments into `numbers = [10, 20, 30]`, while `Math.max(...merged)` unpacks `merged` into separate arguments.',
          output: '[ 1, 2, 3, 4, 5 ]\nsum: 60\nmax: 5',
        },
      },
      {
        heading: 'Transforming Data: `map`, `filter`, `reduce`, `find`, `some`, `every`',
        body: [
          'Instead of writing manual `for` loops with temporary empty arrays every time you process data, JavaScript arrays include conveyor-belt methods that take a small arrow function (called a callback — a function passed into another function to run once per item). None of these six methods mutate the original array.',
          'Each method has one crisp job. `map` transforms every item into a new shape (same length out as in). `filter` keeps only items whose callback returns `true` (same or shorter length). `reduce` folds the whole list down into one single value — such as a sum or total — starting from an initial accumulator value (always pass the starting value, like `0`, so empty lists never crash).',
          'Three search/check helpers finish the toolkit: `find` returns the FIRST matching item (or `undefined`), `some` returns `true` if AT LEAST ONE item matches, and `every` returns `true` if ALL items match. Because `filter` and `map` return brand-new arrays, you can chain them top to bottom into a clean pipeline that reads like plain English.',
        ],
        code: {
          label: 'pipeline.js — Chaining filter, map, reduce, find, some, and every',
          language: 'js',
          source: 'const scores = [45, 72, 91, 68, 84];\nconst passingCurved = scores\n  .filter((s) => s >= 70)\n  .map((s) => s + 5);\nconst total = passingCurved.reduce((acc, s) => acc + s, 0);\nconst firstHigh = scores.find((s) => s >= 80);\nconst anyPerfect = scores.some((s) => s === 100);\nconst allPositive = scores.every((s) => s > 0);\n\nconsole.log("passingCurved:", passingCurved);\nconsole.log("total:", total);\nconsole.log("firstHigh:", firstHigh);\nconsole.log("anyPerfect:", anyPerfect, "allPositive:", allPositive);\nconsole.log("original scores:", scores);',
          explanation:
            '`filter` keeps `[72, 91, 84]`, `map` curves each to `[77, 96, 89]`, and `reduce` sums them to `262`. `find` stops at `91`, `some` returns `false`, `every` returns `true`, and `scores` stays completely untouched.',
          output: 'passingCurved: [ 77, 96, 89 ]\ntotal: 262\nfirstHigh: 91\nanyPerfect: false allPositive: true\noriginal scores: [ 45, 72, 91, 68, 84 ]',
        },
      },
    ],
    workedExample: {
      title: 'Shopping Cart Summary Pipeline',
      scenario:
        'A checkout page holds a list of cart entries (each entry is a small `{ name, priceCents, qty, inStock }` record, explored fully on Day 21). We need the labels and exact cent total for in-stock items only — without changing the original cart array.',
      steps: [
        {
          label: 'Keep only available items with filter',
          detail: 'Start by removing out-of-stock rows so downstream steps only see purchasable entries.',
          code: 'const available = cart.filter((item) => item.inStock);',
          language: 'js',
        },
        {
          label: 'Create display labels with map',
          detail: 'Turn each remaining entry into a clean text label like `"3x Pen"`.',
          code: 'const labels = available.map((item) => `${item.qty}x ${item.name}`);',
          language: 'js',
        },
        {
          label: 'Sum integer cents safely with reduce',
          detail: 'Start the accumulator `sum` at `0` so an empty cart safely produces `0` instead of throwing.',
          code: 'const totalCents = available.reduce(\n  (sum, item) => sum + item.priceCents * item.qty,\n  0,\n);',
          language: 'js',
        },
      ],
      solution: {
        label: 'cart.js — Non-mutating checkout pipeline',
        language: 'js',
        source: 'const cart = [\n  { name: "Pen", priceCents: 200, qty: 3, inStock: true },\n  { name: "Lamp", priceCents: 3500, qty: 1, inStock: false },\n  { name: "Mug", priceCents: 1200, qty: 2, inStock: true },\n];\n\nconst available = cart.filter((item) => item.inStock);\nconst labels = available.map((item) => `${item.qty}x ${item.name}`);\nconst totalCents = available.reduce(\n  (sum, item) => sum + item.priceCents * item.qty,\n  0,\n);\nconst hasOutOfStock = cart.some((item) => !item.inStock);\n\nconsole.log("Items:", labels.join(", "));\nconsole.log("Total:", `$${(totalCents / 100).toFixed(2)}`);\nconsole.log("Backordered notice:", hasOutOfStock);\nconsole.log("Original cart length:", cart.length);',
      },
      result: 'Prints `Items: 3x Pen, 2x Mug`, `Total: $30.00`, `Backordered notice: true`, and `Original cart length: 3` — the original cart was never modified.',
    },
    mistakes: [
      {
        title: 'Sorting numbers with bare `.sort()` (no comparator)',
        why: 'By default, `sort()` converts items to strings and compares character by character (`"100"` before `"20"`), AND mutates the original array.',
        wrong: 'const prices = [100, 20, 3];\nprices.sort(); // [3, 100, 20] — mutates & wrong order!',
        right: 'const prices = [100, 20, 3];\nconst sorted = prices.toSorted((a, b) => a - b); // [3, 20, 100]',
        language: 'js',
        fix: 'Use `toSorted((a, b) => a - b)` for ascending numbers (or `(a, b) => b - a` for descending) without mutating the source.',
      },
      {
        title: 'Using `map` when you only want to keep a subset (or forgetting `return`)',
        why: '`map` always keeps the same number of slots; a conditional inside `map` leaves `undefined` holes instead of removing items.',
        wrong: 'const nums = [1, 2, 3, 4];\nconst evens = nums.map((n) => { if (n % 2 === 0) return n; });\n// [undefined, 2, undefined, 4]',
        right: 'const nums = [1, 2, 3, 4];\nconst evens = nums.filter((n) => n % 2 === 0);\n// [2, 4]',
        language: 'js',
        fix: 'Use `filter` to remove items and `map` to transform items; chain them together when you need both.',
      },
      {
        title: 'Calling `reduce` without an initial value on a possibly empty array',
        why: 'When an array is empty and no starting value is provided, `reduce` throws a `TypeError: Reduce of empty array with no initial value`.',
        wrong: 'const empty = [];\nconst sum = empty.reduce((a, b) => a + b); // throws TypeError!',
        right: 'const empty = [];\nconst sum = empty.reduce((a, b) => a + b, 0); // 0',
        language: 'js',
        fix: 'Always pass the second argument (like `0`, `""`, or `[]`) to `reduce`.',
      },
    ],
    recap: [
      'Arrays are zero-indexed lists; use `.length` for the count and `.at(-1)` to read the final element safely.',
      '`push`, `pop`, `splice`, and `sort` mutate the original array; `slice`, `concat`, and `toSorted` return fresh copies.',
      'Always give numeric sorts a comparator `(a, b) => a - b` because default sorting compares text alphabetically.',
      'Spread (`[...arr]`) unpacks items into a new array or call; rest (`...args`) collects remaining function arguments into an array.',
      'Chain `filter` (keep), `map` (transform), and `reduce` (fold with an initial value) — plus `find`, `some`, and `every` — without mutating originals.',
    ],
    tasks: [
      {
        title: 'Clean & Rank Quiz Scores',
        prompt: 'Write `scores.js` that cleans a raw list of quiz scores by keeping valid scores (`0` to `100`), sorting them highest-to-lowest without mutating the original array, and computing the average.',
        steps: [
          'Start with `const raw = [88, 105, 72, -5, 94, 81];`.',
          'Use `filter` to keep only scores where `s >= 0 && s <= 100`.',
          'Use `toSorted((a, b) => b - a)` to rank valid scores from highest to lowest.',
          'Compute the sum with `reduce(..., 0)` and divide by `valid.length`, rounding to 1 decimal with `.toFixed(1)`. Log `raw` to prove it stayed unchanged.',
        ],
        expected: 'Valid ranked scores are `[ 94, 88, 81, 72 ]`, average is `83.8`, and `raw` still holds all 6 original numbers.',
        reference: {
          label: 'scores.js — Non-mutating pipeline',
          language: 'js',
          source: 'const raw = [88, 105, 72, -5, 94, 81];\nconst valid = raw.filter((s) => s >= 0 && s <= 100);\nconst ranked = valid.toSorted((a, b) => b - a);\nconst avg = valid.reduce((sum, s) => sum + s, 0) / valid.length;\n\nconsole.log("ranked:", ranked);\nconsole.log("average:", avg.toFixed(1));\nconsole.log("raw unchanged:", raw);',
          note: 'Notice how `filter`, `toSorted`, and `reduce` never touch `raw`, so you could still audit the invalid entries later.',
        },
      },
      {
        title: 'Write a Variadic `average(...nums)` Helper',
        prompt: 'Use rest parameters so your function accepts any number of score arguments directly instead of requiring square brackets.',
        steps: [
          'Declare `function average(...nums)` and guard against `nums.length === 0` by returning `0`.',
          'Sum `nums` using `reduce((acc, n) => acc + n, 0)` and return `total / nums.length`.',
          'Test calling `average(10, 20, 30)`, `average()`, and `average(...[5, 15, 25])` using spread.',
        ],
        expected: 'Outputs `20`, `0`, and `15`.',
      },
    ],
    questions: [
      {
        question: 'What does `const nums = [10, 2, 30]; console.log(nums.toSorted((a, b) => a - b), nums);` print?',
        options: [
          '`[ 10, 2, 30 ] [ 10, 2, 30 ]`',
          '`[ 2, 10, 30 ] [ 2, 10, 30 ]`',
          '`[ 2, 10, 30 ] [ 10, 2, 30 ]`',
          '`[ 30, 10, 2 ] [ 10, 2, 30 ]`',
        ],
        correct: 2,
        explanation: '`toSorted` sorts into a brand-new array using the numeric comparator `(a, b) => a - b`, returning `[ 2, 10, 30 ]` while leaving `nums` untouched as `[ 10, 2, 30 ]`.',
      },
      {
        question: 'Which array method returns `true` if AT LEAST ONE item passes the test callback?',
        options: [
          '`every`',
          '`some`',
          '`find`',
          '`filter`',
        ],
        correct: 1,
        explanation: '`some` returns `true` as soon as one element satisfies the callback. `every` requires all elements to pass, `find` returns the matching element itself, and `filter` returns an array.',
      },
      {
        question: 'What happens if you run `[].reduce((sum, n) => sum + n)` with no initial value?',
        options: [
          'It returns `0`.',
          'It returns `undefined`.',
          'It returns `[]`.',
          'It throws a `TypeError`.',
        ],
        correct: 3,
        explanation: 'Without an initial accumulator argument, `reduce` tries to use the first element as the starting value — which fails with a `TypeError` when the array is empty.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Watch how `filter`, `map`, and `reduce` each walk through the array like an assembly line, building new results step by step.',
    nextPreview: 'On Day 21, you will model real-world records (users, tasks, settings) using objects, destructuring, safe optional chaining `?.`, and JSON serialization.',
  },
  {
    day: 21,
    title: 'Objects, Destructuring & JSON',
    kind: 'Concept',
    topics: ['Object Literals & Keys', 'Destructuring & Spread', 'Object Helpers', 'Optional Chaining & ??', 'JSON.stringify & parse'],
    minutes: 35,
    overview:
      'Arrays work brilliantly for ordered lists of similar items, like scores. When you want to describe ONE thing with named details — a user\'s name, email, role, and settings — you want an object. Picture a labeled filing folder where every tab has a key pointing to a value. Today you will read and copy objects cleanly, unpack fields with destructuring, guard against missing nested properties with `?.` and `??`, and convert objects to and from plain text using JSON.',
    objectives: [
      'Create object literals and choose accurately between dot notation (`user.name`) and bracket notation (`user[key]`) for dynamic keys.',
      'Unpack properties with object destructuring (including defaults and renaming) and copy objects safely using spread (`{ ...user }`).',
      'Inspect objects using `Object.keys`, `Object.values`, `Object.entries`, and `Object.hasOwn`.',
      'Safely read nested optional properties with `?.` + `??` and serialize/deserialize data using `JSON.stringify` and `JSON.parse`.',
    ],
    prerequisites: 'Variables, primitive types, `??` (Day 18), functions, and array spread/methods (Day 20).',
    sections: [
      {
        heading: 'Key-Value Object Literals: Dot vs Bracket Notation',
        body: [
          'An object literal sits inside curly braces `{ ... }` and holds `key: value` pairs separated by commas. Keys (property names) describe WHAT each piece of data means — like `name`, `role`, or `priceCents` — and values can be any type: strings, numbers, arrays, even other objects or functions (called methods when attached to an object).',
          'You have two ways to read or update a property. Dot notation (`user.name`) is short and preferred whenever you already know the exact valid identifier name while writing the code. Bracket notation (`user["favorite-color"]` or `user[key]`) is required in two situations: when the key contains spaces, hyphens, or starts with a digit, AND when the key name sits inside a variable (a dynamic key).',
          'Remember how `const` works with arrays? Same rule here: `const user = { role: "student" }` prevents replacing the `user` folder itself, yet lets you change `user.role = "mentor"` inside it. To avoid surprise mutations across functions, you will often create updated copies instead using spread.',
        ],
        code: {
          label: 'objects.js — Object literals, dot access, and dynamic bracket keys',
          language: 'js',
          source: 'const user = {\n  name: "Tariq",\n  role: "student",\n  "favorite-color": "teal",\n};\nconst key = "role";\n\nconsole.log(user.name);\nconsole.log(user[key]);\nconsole.log(user["favorite-color"]);\nuser.role = "mentor";\nconsole.log(user.role);',
          explanation:
            '`user.name` reads a fixed property. `user[key]` looks up the variable `key` (which holds `"role"`), whereas `user.key` would look for a literal tab named `"key"` and return `undefined`.',
          output: 'Tariq\nstudent\nteal\nmentor',
        },
        points: [
          'Use dot notation (`obj.title`) for normal static keys; use bracket notation (`obj[fieldName]`) for variables or hyphenated keys.',
          'Reading a missing property returns `undefined` instead of throwing (unless you try to read a property OFF `undefined` or `null`!).',
          'Shorthand syntax lets you write `{ name, role }` when the variable name matches the key name (`{ name: name, role: role }`).',
        ],
      },
      {
        heading: 'Destructuring, Defaults & Spread Copies (`{ ...user }`)',
        body: [
          'Object destructuring pulls named tabs straight out of a filing folder into local variables in one clean line: `const { name, role } = user;`. You can rename a pulled variable with a colon (`name: fullName`) and supply a default value with `=` (`team = "General"`) — defaults only trigger when that property is `undefined` (not for `null`, `0`, or `""`).',
          'To create a modified copy of an object without overwriting the original, use object spread: `const promoted = { ...user, role: "editor" }`. Properties listed AFTER `...user` overwrite earlier keys with the same name, while putting a key before `...user` acts as a fallback. That pattern is used constantly in React and modern state management.',
          'Keep one caveat in mind: `{ ...user }` is a shallow copy. If `user` contains a nested object like `prefs: { theme: "dark" }`, both `user.prefs` and `promoted.prefs` still point to the same inner `prefs` object! To update nested data safely, spread the inner object too: `{ ...user, prefs: { ...user.prefs, theme: "light" } }`.',
        ],
        code: {
          label: 'destructure-spread.js — Pulling fields cleanly and copying without mutation',
          language: 'js',
          source: 'const user = { name: "Elena", role: "viewer", active: true };\nconst { name: fullName, team = "General" } = user;\nconst promoted = { ...user, role: "editor" };\n\nconsole.log(fullName, "|", team);\nconsole.log("original role:", user.role);\nconsole.log("promoted role:", promoted.role);',
          explanation:
            'Destructuring extracts `user.name` into `fullName` and defaults missing `team` to `"General"`. Spread creates a new object `promoted` whose `role` is `"editor"` while `user.role` stays `"viewer"`.',
          output: 'Elena | General\noriginal role: viewer\npromoted role: editor',
        },
      },
      {
        heading: 'Inspecting Objects: `keys`, `values`, `entries`, and `Object.hasOwn`',
        body: [
          'Unlike arrays, plain objects cannot use `map`, `filter`, or `for...of` directly. Instead, JavaScript provides built-in helpers on `Object` that turn an object into arrays you already know how to work with from Day 20!',
          '`Object.keys(obj)` returns an array of the object\'s own property names. `Object.values(obj)` returns an array of its values. `Object.entries(obj)` returns an array of `[key, value]` pairs — ideal for looping with `for (const [key, value] of Object.entries(obj))` or transforming keys and values cleanly.',
          'To test whether a property actually lives directly on an object (rather than being inherited from JavaScript\'s built-in shared base object, such as `toString`), use modern `Object.hasOwn(obj, key)`. It is safer than `obj.hasOwnProperty(key)` because it still works even if an object defines its own property named `hasOwnProperty` or has no prototype.',
        ],
        code: {
          label: 'inspect.js — Converting objects to arrays and checking own keys',
          language: 'js',
          source: 'const prefs = { theme: "dark", fontSize: 16 };\nconsole.log("keys:", Object.keys(prefs));\nconsole.log("values:", Object.values(prefs));\nconsole.log("entries:", Object.entries(prefs));\nconsole.log("has theme:", Object.hasOwn(prefs, "theme"));\nconsole.log("has toString:", Object.hasOwn(prefs, "toString"));',
          explanation:
            '`Object.entries` yields `[key, value]` pairs. `Object.hasOwn` confirms `"theme"` belongs directly to `prefs`, whereas `"toString"` is inherited from `Object.prototype` and returns `false`.',
          output: 'keys: [ \'theme\', \'fontSize\' ]\nvalues: [ \'dark\', 16 ]\nentries: [ [ \'theme\', \'dark\' ], [ \'fontSize\', 16 ] ]\nhas theme: true\nhas toString: false',
        },
        table: {
          columns: ['Helper', 'Returns', 'Example on `{ a: 1, b: 2 }`'],
          rows: [
            ['`Object.keys(obj)`', 'Array of own key names', '`["a", "b"]`'],
            ['`Object.values(obj)`', 'Array of own property values', '`[1, 2]`'],
            ['`Object.entries(obj)`', 'Array of `[key, value]` pairs', '`[["a", 1], ["b", 2]]`'],
            ['`Object.hasOwn(obj, k)`', 'Boolean (`true` if key is own property)', '`Object.hasOwn(obj, "a")` -> `true`'],
          ],
        },
      },
      {
        heading: 'Optional Chaining (`?.`), `??`, and Converting with JSON',
        body: [
          'Real data from users or servers often leaves optional branches missing — for example, a profile with no `address` saved yet. Writing `profile.address.city` crashes with `TypeError: Cannot read properties of undefined`. Optional chaining (`?.`) acts like knocking politely: `profile.address?.city` checks if `address` is `null` or `undefined`; if so, it stops immediately and returns `undefined` instead of crashing. Pair it with `??` (`profile.address?.city ?? "Unknown"`) to supply a clean fallback while still preserving valid `0`, `false`, or `""` values.',
          'When you need to send a JavaScript object over the internet, save it to `localStorage`, or write it to disk, you cannot ship live memory objects — you have to turn them into plain text first. JSON (JavaScript Object Notation) is the universal text format for structured data. Keys and strings in JSON always use double quotes (`"name": "Jules"`), with no trailing commas and no comments.',
          '`JSON.stringify(obj)` converts an object into a JSON string; `JSON.parse(text)` rebuilds a plain JS object from valid JSON text. Remember JSON only carries data: it silently drops `undefined` values and functions, turns `Date` objects into ISO text strings, and crashes with a `SyntaxError` if `JSON.parse` receives malformed text (you will protect `JSON.parse` with `try / catch` on Day 23!).',
        ],
        code: {
          label: 'safe-json.js — Optional chaining, ??, stringify, and parse',
          language: 'js',
          source: 'const profile = {\n  name: "Jules",\n  settings: { notifications: 0 },\n  temp: undefined,\n  greet() { return "hi"; },\n};\n\nconst city = profile.address?.city ?? "Unknown";\nconst count = profile.settings?.notifications ?? 5;\nconst text = JSON.stringify(profile);\nconst parsed = JSON.parse(text);\n\nconsole.log("city:", city, "| notifications:", count);\nconsole.log("json:", text);\nconsole.log("parsed name:", parsed.name, "| parsed greet:", parsed.greet);',
          explanation:
            '`profile.address?.city` safely stops at `undefined`, triggering `?? "Unknown"`, while `notifications: 0` is kept intact. Notice `JSON.stringify` stripped both `temp: undefined` and the `greet` method.',
          output: 'city: Unknown | notifications: 0\njson: {"name":"Jules","settings":{"notifications":0}}\nparsed name: Jules | parsed greet: undefined',
        },
      },
    ],
    workedExample: {
      title: 'Safe Settings Merge & Save Formatter',
      scenario:
        'A note-taking app stores default preferences and receives partial user overrides (possibly loaded as JSON text). We need to parse the JSON, merge overrides safely without mutating the defaults, print a readable label list, and re-serialize for saving.',
      steps: [
        {
          label: 'Parse incoming JSON text into an object',
          detail: 'Start from raw JSON text representing what a user saved earlier.',
          code: 'const defaults = { theme: "light", fontSize: 16, autoSave: true };\nconst rawOverrides = \'{"theme":"dark","fontSize":0}\';\nconst overrides = JSON.parse(rawOverrides);',
          language: 'js',
        },
        {
          label: 'Merge defaults and overrides using spread and inspect missing nested info',
          detail: 'Spreading `defaults` first lets `overrides` win on matching keys while preserving untouched defaults like `autoSave`. Because a `0px` font is unreadable, guard against `0` explicitly while using `??` for `null`/`undefined`.',
          code: 'const merged = { ...defaults, ...overrides };\nconst safeFontSize = merged.fontSize === 0 ? defaults.fontSize : (merged.fontSize ?? defaults.fontSize);\nconst finalSettings = { ...merged, fontSize: safeFontSize };\nconst folder = overrides.workspace?.name ?? "Default";',
          language: 'js',
        },
        {
          label: 'Format entries cleanly and convert back to JSON text',
          detail: '`Object.entries` converts the merged object to `[key, value]` pairs for printing, and `JSON.stringify` prepares it for storage.',
          code: 'for (const [key, value] of Object.entries(finalSettings)) {\n  console.log(`${key}: ${value}`);\n}\nconsole.log(`workspace: ${folder}`);\nconsole.log(JSON.stringify(finalSettings));',
          language: 'js',
        },
      ],
      solution: {
        label: 'settings.js — Complete parse, merge, inspect, and serialize script',
        language: 'js',
        source: 'const defaults = { theme: "light", fontSize: 16, autoSave: true };\nconst rawOverrides = \'{"theme":"dark","fontSize":0}\';\nconst overrides = JSON.parse(rawOverrides);\n\nconst merged = { ...defaults, ...overrides };\nconst safeFontSize = merged.fontSize === 0 ? defaults.fontSize : (merged.fontSize ?? defaults.fontSize);\nconst finalSettings = { ...merged, fontSize: safeFontSize };\nconst folder = overrides.workspace?.name ?? "Default";\n\nfor (const [key, value] of Object.entries(finalSettings)) {\n  console.log(`${key}: ${value}`);\n}\nconsole.log(`workspace: ${folder}`);\nconsole.log(JSON.stringify(finalSettings));',
      },
      result: 'Prints `theme: dark`, `fontSize: 16`, `autoSave: true`, `workspace: Default`, and `{"theme":"dark","fontSize":16,"autoSave":true}` — leaving `defaults.theme` untouched as `"light"`.',
    },
    mistakes: [
      {
        title: 'Using dot notation when the property name is in a variable',
        why: '`obj.key` literally searches for a tab named `"key"`, NOT the string stored inside the variable `key`.',
        wrong: 'const field = "email";\nconst user = { email: "a@b.com" };\nconsole.log(user.field); // undefined!',
        right: 'const field = "email";\nconst user = { email: "a@b.com" };\nconsole.log(user[field]); // "a@b.com"',
        language: 'js',
        fix: 'Use bracket notation `obj[variableName]` whenever the key is dynamic or contains spaces/hyphens.',
      },
      {
        title: 'Expecting `{ ...user }` to deep-copy nested objects',
        why: 'Object spread only copies the top level; nested objects remain shared references between the original and the copy.',
        wrong: 'const user = { name: "Li", prefs: { dark: false } };\nconst copy = { ...user };\ncopy.prefs.dark = true; // ALSO changed user.prefs.dark!',
        right: 'const user = { name: "Li", prefs: { dark: false } };\nconst copy = { ...user, prefs: { ...user.prefs, dark: true } };',
        language: 'js',
        fix: 'Spread every nested level you plan to update (or use `structuredClone(obj)` for plain data deep copies).',
      },
      {
        title: 'Expecting functions or `undefined` keys to survive `JSON.stringify`',
        why: 'JSON is a language-neutral text format for data only — it omits methods and `undefined` properties during serialization.',
        wrong: 'const obj = { count: 1, note: undefined, run() {} };\nconst copy = JSON.parse(JSON.stringify(obj));\n// copy is just { count: 1 }',
        right: 'const data = { count: 1, note: null };\nconst json = JSON.stringify(data);\n// {"count":1,"note":null}',
        language: 'js',
        fix: 'Use `null` when an empty field must remain present in JSON, and keep behavior (functions/methods) in code rather than serialized data.',
      },
    ],
    recap: [
      'Objects store named `key: value` pairs; use dot notation for static valid keys and bracket notation (`obj[key]`) for dynamic keys.',
      'Destructure with `{ name: fullName, team = "General" } = user`, and copy non-destructively with `{ ...user, role: "editor" }` (remembering spread is shallow!).',
      'Use `Object.keys`, `Object.values`, `Object.entries` to loop/transform objects, and `Object.hasOwn(obj, key)` to ignore inherited keys.',
      'Chain `?.` to avoid crashing on missing nested objects and pair with `??` so valid `0`/`false`/`""` values survive.',
      '`JSON.stringify` turns plain data into double-quoted text (dropping functions and `undefined`); `JSON.parse` converts valid JSON text back into JS values.',
    ],
    tasks: [
      {
        title: 'Build a Dynamic Property Lookup & Safe Profile Reader',
        prompt: 'Write `profile-card.js` that reads user profiles safely (even when `social` is missing), extracts fields with destructuring, and creates a promoted copy without modifying the original.',
        steps: [
          'Create `const member = { id: 7, name: "Kofi", role: "member" };` (intentionally omit `social` and `bio`).',
          'Destructure `name` (renamed to `displayName`) and `bio = "No bio yet"`.',
          'Read `const handle = member.social?.github ?? "not linked";` using optional chaining and `??`.',
          'Create `const admin = { ...member, role: "admin" };` and log `Object.entries(admin)`, `member.role`, and `JSON.stringify(admin)`.',
        ],
        expected: '`displayName` is `"Kofi"`, `bio` is `"No bio yet"`, `handle` is `"not linked"`, `member.role` remains `"member"`, and JSON output has `"role":"admin"`.',
        reference: {
          label: 'profile-card.js — Safe solution',
          language: 'js',
          source: 'const member = { id: 7, name: "Kofi", role: "member" };\nconst { name: displayName, bio = "No bio yet" } = member;\nconst handle = member.social?.github ?? "not linked";\nconst admin = { ...member, role: "admin" };\n\nconsole.log(`${displayName} — ${bio} (GitHub: ${handle})`);\nconsole.log("entries:", Object.entries(admin));\nconsole.log("original role:", member.role);\nconsole.log("json:", JSON.stringify(admin));',
          note: 'Notice how `member` never crashes even though `social` does not exist on it, and `admin` leaves `member` intact.',
        },
      },
      {
        title: 'Round-Trip Data Through JSON',
        prompt: 'Test what survives `JSON.stringify` and `JSON.parse` so you never get surprised when saving browser state later.',
        steps: [
          'Create an object containing a string, a number (`0`), a boolean (`false`), `null`, `undefined`, and a method `sayHi() { return "hi"; }`.',
          'Log the string produced by `JSON.stringify(obj)`.',
          'Parse that string back with `JSON.parse` and check `Object.hasOwn` on every original key.',
        ],
        expected: 'The string, `0`, `false`, and `null` survive round-tripping; the `undefined` key and `sayHi` method are omitted.',
      },
    ],
    questions: [
      {
        question: 'Given `const key = "status"; const order = { status: "shipped" };`, what do `order.key` and `order[key]` return?',
        options: [
          '`"shipped"` and `"shipped"`',
          '`undefined` and `"shipped"`',
          '`"shipped"` and `undefined`',
          '`ReferenceError` and `"shipped"`',
        ],
        correct: 1,
        explanation: 'Dot notation looks up the literal property name `"key"` (missing -> `undefined`). Bracket notation evaluates the variable `key` to `"status"` and returns `"shipped"`.',
      },
      {
        question: 'What does `const data = { a: 0, b: undefined, c() { return 1; } }; console.log(JSON.stringify(data));` print?',
        options: [
          '`{"a":0,"b":null}`',
          '`{"a":0,"b":undefined}`',
          '`{"a":0}`',
          '`{"a":0,"c":"function"}`',
        ],
        correct: 2,
        explanation: '`JSON.stringify` preserves valid data like `0`, while silently omitting object properties whose value is `undefined` or a function.',
      },
      {
        question: 'Why does `Object.hasOwn(prefs, "toString")` return `false` on `{ theme: "dark" }`?',
        options: [
          '`toString` is inherited from `Object.prototype`, not defined directly on `prefs`.',
          '`Object.hasOwn` only works on string values, not methods.',
          '`prefs` must be converted with `JSON.parse` first.',
          '`Object.hasOwn` is case-sensitive and requires `"tostring"`.',
        ],
        correct: 0,
        explanation: '`Object.hasOwn` checks only own properties sitting directly on the object itself and ignores inherited properties like `toString` from the prototype chain.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Trace how destructuring, spread copying, and JSON conversion transform structured records without overwriting the original object in memory.',
    nextPreview: 'On Day 22, you will unlock four of JavaScript\'s signature ideas: closures ("backpack" state), `this` call-site rules, prototype chains, and ES `class` syntax.',
  },
  {
    day: 22,
    title: 'Closures, `this`, Prototypes & Classes',
    kind: 'Concept',
    topics: ['Closures & Private State', 'this Call-Site Rules', 'Fixing Lost this', 'Prototypes & Shared Methods', 'ES class Syntax'],
    minutes: 35,
    overview:
      'Every JavaScript developer eventually hits a moment where a counter magically remembers its previous count, a method loses track of `this` inside a callback, or two objects unexpectedly share the same array. Those are not magic tricks — they follow four clean rules. Today you will build a mental model for closures (functions carrying a hidden backpack of variables), `this` call-site rules, prototype sharing, and modern ES `class` syntax.',
    objectives: [
      'Explain lexical environments and closures using the backpack analogy to create isolated private state like `createCounter`.',
      'Predict what `this` points to based on how a function is called (method call, standalone strict/module call, `.bind()`, arrow function).',
      'Fix lost `this` inside callbacks using `.bind()` or lexical arrow functions.',
      'Explain prototype chains, avoid putting mutable arrays on shared prototypes, and write clean ES `class` definitions.',
    ],
    prerequisites: 'Functions, scope, call frames (Day 19), arrays (Day 20), and objects (Day 21).',
    sections: [
      {
        heading: 'Closures: Functions Carrying a Private Backpack',
        body: [
          'Back on Day 19, you saw that a function\'s local variables disappear when its call frame finishes. There is one remarkable exception: when a function is created INSIDE another function and returned (or saved somewhere else), JavaScript packs every outer variable that inner function still needs into an invisible backpack — officially called a lexical environment — and straps it onto that inner function!',
          'That combination — a function plus its backpack of remembered outer variables — is a closure. Because nothing outside the factory function can reach directly into the backpack, closures give you true private state. Only the returned functions (`increment`, `value`) can read or update `count`.',
          'Each time you call `createCounter(...)`, JavaScript creates a brand-new call frame and therefore a brand-new independent backpack. Incrementing `hits` never affects `saves`!',
        ],
        code: {
          label: 'closure.js — Independent private counters powered by closures',
          language: 'js',
          source: 'function createCounter(start = 0) {\n  let count = start;\n  return {\n    increment() {\n      count += 1;\n      return count;\n    },\n    value() {\n      return count;\n    },\n  };\n}\n\nconst hits = createCounter(10);\nconst saves = createCounter(0);\nconsole.log(hits.increment(), hits.increment());\nconsole.log(saves.increment());\nconsole.log("hits:", hits.value(), "saves:", saves.value());',
          explanation:
            '`createCounter` already finished running on lines 13–14, yet `hits` still carries its own private `count` (starting at `10`) and `saves` carries its own separate `count` (starting at `0`).',
          output: '11 12\n1\nhits: 12 saves: 1',
        },
        points: [
          'A closure captures live variable bindings from the scope where the function was created — not a frozen snapshot.',
          'Outside code cannot do `hits.count = 999` to corrupt the backpack; callers must go through your returned methods.',
          'React hooks, event handlers, and timers rely on closures every single day.',
        ],
      },
      {
        heading: '`this` Call-Site Rules & Fixing Lost `this` in Callbacks',
        body: [
          'Normal variables follow where a function was WRITTEN (lexical scope). The special keyword `this` works differently for regular functions: it usually depends on HOW the function was CALLED (the call site). Picture a microphone — `this` is whoever is holding the microphone at the exact moment the function runs.',
          'Look just to the left of the dot when calling a regular method: in `timer.announce()`, `timer` is left of the dot, so `this` is `timer`. If you copy that method into a plain variable (`const detached = timer.announce; detached();`) or pass it straight as a callback (`setTimeout(timer.announce, 100)`), there is NO object left of the dot anymore! In strict mode and ES modules (`type="module"`), `this` becomes `undefined`, causing `TypeError: Cannot read properties of undefined` as soon as you read `this.label`.',
          'You have two clean fixes. First, `timer.announce.bind(timer)` creates a new function permanently welded to `timer`. Second, wrap the call in an arrow function (`() => timer.announce()`): arrow functions have NO `this` of their own — they inherit `this` from their surrounding scope just like any normal variable in a backpack.',
        ],
        code: {
          label: 'this-rules.js — Dot call, lost this, .bind(), and arrow wrapper',
          language: 'js',
          source: 'const timer = {\n  label: "Focus",\n  announce() {\n    return `Timer: ${this?.label ?? "MISSING"}`;\n  },\n  runCallback(fn) {\n    return fn();\n  },\n};\n\nconsole.log("method call:", timer.announce());\nconst detached = timer.announce;\nconsole.log("detached:", detached());\nconst bound = timer.announce.bind(timer);\nconsole.log("bound:", bound());\nconsole.log("arrow wrapper:", timer.runCallback(() => timer.announce()));',
          explanation:
            'Calling `timer.announce()` binds `this` to `timer`. Calling `detached()` drops the dot, so `this` is `undefined` (in strict/module mode) and `this?.label ?? "MISSING"` prints `MISSING`. Both `.bind(timer)` and the arrow wrapper restore `timer`.',
          output: 'method call: Timer: Focus\ndetached: Timer: MISSING\nbound: Timer: Focus\narrow wrapper: Timer: Focus',
        },
        table: {
          columns: ['How the function is called', 'Value of `this` (strict / ES modules)', 'Example'],
          rows: [
            ['Method call (`obj.fn()`)', 'The object left of the dot (`obj`)', '`timer.announce()` -> `timer`'],
            ['Plain function call (`fn()`)', '`undefined`', '`detached()` -> `undefined`'],
            ['Bound call (`fn.bind(obj)()`)', 'The explicitly bound `obj`', '`bound()` -> `timer`'],
            ['Constructor (`new Fn()`)', 'The newly created instance object', '`new Notebook("Work")` -> new instance'],
            ['Arrow function (`() => ...`)', 'Inherited from surrounding scope', 'Does NOT get its own `this`'],
          ],
        },
      },
      {
        heading: 'Prototype Chains: Shared Methods vs Per-Instance Arrays',
        body: [
          'Suppose your app creates 1,000 `Notebook` objects. Giving every single notebook its own private copy of the exact same `add` function would waste memory. Instead, JavaScript links objects together in a prototype chain — think of a shared reference library shelf.',
          'When you read `work.add`, JavaScript checks `work` first. Not found? It walks up to `Notebook.prototype`, finds the single shared `add` function, and runs it with `this` pointing to `work`! That is why `work.add === home.add` is `true` — and why `Object.hasOwn(prefs, "toString")` returned `false` on Day 21 (`toString` lives on `Object.prototype`).',
          'Here is the golden prototype rule: share METHODS (behavior) on the prototype, NEVER share mutable data like arrays or objects! If you accidentally placed `Notebook.prototype.notes = []`, calling `work.add("Email client")` would silently push that note into `home.notes` too! Always create fresh arrays (`this.notes = []`) per instance inside the constructor.',
        ],
        code: {
          label: 'prototypes.js — Shared prototype method, isolated instance arrays',
          language: 'js',
          source: 'function Notebook(title) {\n  this.title = title;\n  this.notes = [];\n}\nNotebook.prototype.add = function (text) {\n  this.notes.push(text);\n};\n\nconst work = new Notebook("Work");\nconst home = new Notebook("Home");\nwork.add("Email client");\nhome.add("Buy tea");\n\nconsole.log("work:", work.notes);\nconsole.log("home:", home.notes);\nconsole.log("shared method:", work.add === home.add);\nconsole.log("same array:", work.notes === home.notes);',
          explanation:
            'Both notebooks share one `add` function on `Notebook.prototype` (`true`), while each keeps its own completely separate `notes` array (`false`), preventing cross-contamination.',
          output: 'work: [ \'Email client\' ]\nhome: [ \'Buy tea\' ]\nshared method: true\nsame array: false',
        },
      },
      {
        heading: 'Modern ES `class` Syntax: Clean Clothing Over Prototypes',
        body: [
          'Writing `Notebook.prototype.add = ...` everywhere feels clunky, so modern JavaScript introduced `class` syntax. Important truth: ES `class` does NOT replace prototypes — it is cleaner, safer syntax layered straight on top of them! Methods written inside a `class` body are automatically placed on `ClassName.prototype` behind the scenes.',
          'The `constructor(...)` method runs automatically when you call `new BankAccount(...)`, setting up fresh per-instance properties like `this.owner`. Modern classes also support truly private fields prefixed with `#` (such as `#balanceCents`), preventing external code from reading or tampering with the field directly — enforced by the engine itself.',
          'Reach for a plain object literal when you just have one data record, a factory function with a closure when you want lightweight private state with zero `this` worries, and a `class` when you want clear blueprints creating many instances with shared methods.',
        ],
        code: {
          label: 'bank-class.js — ES class with private #field backed by prototype methods',
          language: 'js',
          source: 'class BankAccount {\n  #balanceCents;\n\n  constructor(owner, startingCents = 0) {\n    this.owner = owner;\n    this.#balanceCents = startingCents;\n  }\n\n  deposit(cents) {\n    this.#balanceCents += cents;\n  }\n\n  summary() {\n    return `${this.owner}: $${(this.#balanceCents / 100).toFixed(2)}`;\n  }\n}\n\nconst acct = new BankAccount("Sora", 2500);\nacct.deposit(550);\nconsole.log(acct.summary());\nconsole.log("method on prototype:", typeof BankAccount.prototype.deposit);\nconsole.log("is instance:", acct instanceof BankAccount);',
          explanation:
            '`BankAccount` keeps `#balanceCents` private (accessing `acct.#balanceCents` outside throws a `SyntaxError`) while `deposit` and `summary` still live cleanly on `BankAccount.prototype`.',
          output: 'Sora: $30.50\nmethod on prototype: function\nis instance: true',
        },
      },
    ],
    workedExample: {
      title: 'Step Tracker: Closure Factory vs Class',
      scenario:
        'A fitness widget needs a reusable step tracker whose goal stays private or controlled, plus a callback-safe method you can pass straight into a helper function without losing `this`.',
      steps: [
        {
          label: 'Create a class with per-instance state and safe deposit logic',
          detail: 'Store `#steps` privately and keep `goal` on each instance so multiple trackers never collide.',
          code: 'class StepTracker {\n  #steps = 0;\n  constructor(name, goal = 8000) {\n    this.name = name;\n    this.goal = goal;\n  }\n  add(count) {\n    this.#steps += count;\n    return this.#steps;\n  }\n  status() {\n    return `${this.name}: ${this.#steps}/${this.goal} steps`;\n  }\n}',
          language: 'js',
        },
        {
          label: 'Pass a bound callback safely to a runner function',
          detail: 'Detaching `morning.status` loses `this`, so bind it explicitly before passing it in.',
          code: 'function printReport(getLine) {\n  console.log(getLine());\n}\nconst morning = new StepTracker("Morning", 5000);\nmorning.add(1200);\nmorning.add(800);\nprintReport(morning.status.bind(morning));',
          language: 'js',
        },
        {
          label: 'Pair it with a tiny closure-based ID generator',
          detail: 'Each tracker log entry can get a sequential ID from a private closure counter.',
          code: 'const makeIdGenerator = (prefix) => {\n  let next = 1;\n  return () => `${prefix}-${next++}`;\n};\nconst nextEntryId = makeIdGenerator("walk");\nconsole.log(nextEntryId(), nextEntryId());',
          language: 'js',
        },
      ],
      solution: {
        label: 'steps.js — Combining closure factory, ES class, and bound callback',
        language: 'js',
        source: 'const makeIdGenerator = (prefix) => {\n  let next = 1;\n  return () => `${prefix}-${next++}`;\n};\n\nclass StepTracker {\n  #steps = 0;\n\n  constructor(name, goal = 8000) {\n    this.name = name;\n    this.goal = goal;\n  }\n\n  add(count) {\n    this.#steps += count;\n    return this.#steps;\n  }\n\n  status() {\n    return `${this.name}: ${this.#steps}/${this.goal} steps`;\n  }\n}\n\nfunction printReport(getLine) {\n  console.log(getLine());\n}\n\nconst nextEntryId = makeIdGenerator("walk");\nconst morning = new StepTracker("Morning", 5000);\nmorning.add(1200);\nmorning.add(800);\nprintReport(morning.status.bind(morning));\nconsole.log("entries:", nextEntryId(), nextEntryId());',
      },
      result: 'Prints `Morning: 2000/5000 steps` and `entries: walk-1 walk-2`. Passing `morning.status` without `.bind(morning)` would have thrown a `TypeError` on `this.name`.',
    },
    mistakes: [
      {
        title: 'Passing an object method directly as a callback (losing `this`)',
        why: 'When a caller invokes the passed callback as plain `fn()`, the object left of the dot is gone, so `this` becomes `undefined` in strict mode / ES modules.',
        wrong: 'const user = { name: "Kai", greet() { return `Hi ${this.name}`; } };\nfunction run(cb) { return cb(); }\nrun(user.greet); // TypeError: Cannot read properties of undefined',
        right: 'const user = { name: "Kai", greet() { return `Hi ${this.name}`; } };\nfunction run(cb) { return cb(); }\nrun(user.greet.bind(user)); // "Hi Kai"',
        language: 'js',
        fix: 'Bind the method with `.bind(user)` or wrap it in an arrow callback `() => user.greet()`.',
      },
      {
        title: 'Putting a mutable array on a shared prototype',
        why: 'Every instance inherits the exact same array reference, so pushing to one instance silently modifies every other instance.',
        wrong: 'function Bag() {}\nBag.prototype.items = []; // SHARED across all bags!\nconst a = new Bag();\nconst b = new Bag();\na.items.push("hat"); // b.items is now ["hat"] too!',
        right: 'class Bag {\n  constructor() {\n    this.items = []; // Fresh array per instance\n  }\n}',
        language: 'js',
        fix: 'Initialize mutable arrays and objects inside the `constructor` so each instance owns its own copy.',
      },
      {
        title: 'Expecting a method inside an object literal written as an arrow function to have `this` = that object',
        why: 'Arrow functions do NOT bind their own `this` — they capture `this` from the outer surrounding scope (which is `undefined` at the top level of an ES module).',
        wrong: 'const box = { count: 1, read: () => this?.count };\nconsole.log(box.read()); // undefined!',
        right: 'const box = { count: 1, read() { return this.count; } };\nconsole.log(box.read()); // 1',
        language: 'js',
        fix: 'Use regular method shorthand `read() { ... }` for object methods; reserve arrow functions for callbacks inside methods.',
      },
    ],
    recap: [
      'A closure is a function bundled with a backpack of outer variables it still references, powering isolated private state like `createCounter`.',
      'For regular functions, `this` depends on the call site: `obj.fn()` sets `this` to `obj`, while standalone strict/module `fn()` sets `this` to `undefined`.',
      'Prevent lost `this` in callbacks by using `.bind(obj)` or wrapping with an arrow function `() => obj.fn()`.',
      'Prototypes share methods efficiently across instances, while mutable data (`this.notes = []`) must be created fresh inside each constructor.',
      'ES `class` syntax is cleaner sugar over prototypes, and `#private` fields lock internal state at the language level.',
    ],
    tasks: [
      {
        title: 'Build a Private Rate-Limited Counter Closure',
        prompt: 'Write `counter.js` using a closure (no `class`, no global variable) that supports `increment()`, `reset()`, and `value()`, capping the count at a `max` parameter.',
        steps: [
          'Declare `function createCappedCounter(max)` with local `let count = 0;`.',
          'Return an object with `increment()` (adds `1` only if `count < max`, returns `count`), `reset()` (sets `count = 0`), and `value()` (returns `count`).',
          'Create two independent instances: `small = createCappedCounter(2)` and `large = createCappedCounter(5)`.',
          'Call `small.increment()` three times and `large.increment()` once, logging both values to verify capping and independence.',
        ],
        expected: '`small.increment()` returns `1`, `2`, `2` (capped); `large.value()` stays `1`; calling `small.reset()` resets only `small` to `0`.',
        reference: {
          label: 'counter.js — Closure factory',
          language: 'js',
          source: 'function createCappedCounter(max) {\n  let count = 0;\n  return {\n    increment() {\n      if (count < max) count += 1;\n      return count;\n    },\n    reset() {\n      count = 0;\n    },\n    value() {\n      return count;\n    },\n  };\n}\n\nconst small = createCappedCounter(2);\nconst large = createCappedCounter(5);\nconsole.log(small.increment(), small.increment(), small.increment());\nconsole.log("large:", large.increment());\nsmall.reset();\nconsole.log("after reset — small:", small.value(), "large:", large.value());',
          note: 'Try reading `small.count` — it is `undefined` because `count` only exists inside `small`\'s closure backpack!',
        },
      },
      {
        title: 'Convert a Constructor Function to an ES Class',
        prompt: 'Rewrite a prototype-based `Checklist` constructor as a clean ES `class` with a fresh `items` array per instance.',
        steps: [
          'Write `class Checklist` accepting `title` in `constructor(title)` and setting `this.items = []`.',
          'Add `add(label)` (pushes `label`) and `count()` (returns `this.items.length`).',
          'Verify `Checklist.prototype.add` is a function and two checklists keep separate `items` arrays.',
        ],
        expected: 'Adding items to list A leaves list B at length `0`, and `typeof Checklist.prototype.add === "function"` prints `true`.',
      },
    ],
    questions: [
      {
        question: 'In `createCounter`, why does `count` survive after `createCounter()` finishes returning?',
        options: [
          '`let` variables are automatically promoted to global scope.',
          'The returned methods form a closure that keeps a live backpack reference to `count`.',
          'JavaScript copies `count` into `Object.prototype`.',
          'Functions never release local memory until the browser closes.',
        ],
        correct: 1,
        explanation: 'A closure keeps the outer lexical environment alive as long as an inner function still holds a reference to variables inside it.',
      },
      {
        question: 'Inside an ES module (`type="module"`), what happens when you pass `obj.greet` directly to a callback runner `run(cb)` that calls `cb()`?',
        options: [
          '`this` automatically stays locked to `obj`.',
          'Inside `greet`, `this` is `undefined`, so reading `this.name` throws a `TypeError`.',
          'JavaScript converts `greet` into an arrow function.',
          '`this` becomes the previous line\'s return value.',
        ],
        correct: 1,
        explanation: 'Calling `cb()` has no object to the left of the dot. In strict mode / ES modules, `this` is `undefined` unless you fix it with `.bind(obj)` or an arrow wrapper.',
      },
      {
        question: 'Which statement about ES `class` syntax is TRUE?',
        options: [
          'Classes abandon prototypes and copy every method onto every new instance.',
          'Methods declared inside a `class` are placed on `ClassName.prototype` and shared across instances.',
          'Mutable arrays declared on a prototype are automatically cloned per instance.',
          '`class` methods cannot access `this`.',
        ],
        correct: 1,
        explanation: 'ES classes are cleaner syntax over JavaScript\'s prototype system: methods live on `ClassName.prototype`, while instance-specific mutable data belongs inside `constructor`.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Step through how each `createCounter()` call allocates its own isolated closure environment and how prototype lookup resolves shared methods.',
    nextPreview: 'On Day 23, you will read real error stack traces calmly, handle failures with `try / catch / finally`, and split multi-file apps cleanly using ES modules.',
  },
  {
    day: 23,
    title: 'Error Handling & ES Modules',
    kind: 'Concept',
    topics: ['Error Types & Stacks', 'try / catch / finally', 'Throwing Errors', 'ES Modules & Exports', 'Live Bindings & Layout'],
    minutes: 35,
    overview:
      'Red error messages used to feel scary, yet they are actually your program trying to help you find the exact line that broke. As apps grow beyond one file, you also need a tidy way to split code across modules without polluting global variables. Today you will decode common error types and stack traces, catch expected failures safely with `try / catch / finally`, throw clear errors early, and organize multi-file projects using ES modules.',
    objectives: [
      'Read stack traces and recognize the four everyday JavaScript error types: `TypeError`, `ReferenceError`, `SyntaxError`, and `RangeError`.',
      'Handle recoverable failures cleanly with `try / catch / finally` and throw descriptive errors (`throw new RangeError(...)`) when inputs are invalid.',
      'Split code across files using `<script type="module">`, named and default exports/imports, and import aliasing (`as`).',
      'Explain why ES module imports are read-only live bindings (not frozen snapshots) and organize small multi-file apps cleanly.',
    ],
    prerequisites: 'Functions, scope (Day 19), objects and `JSON.parse` (Day 21), and strict-mode awareness (Day 22).',
    sections: [
      {
        heading: 'Reading Error Types & Stack Traces Calmly',
        body: [
          'When JavaScript hits a problem it cannot recover from, it creates an `Error` object and stops the current path. Every error has a `name` (its category), a `message` (what went wrong), and a `stack` trace — a breadcrumb trail listing the file, line number, column number, and chain of function calls leading straight to the crash. Read the top lines of a stack trace first; ignore deep browser internals underneath until you spot your own filename.',
          'Recognizing the four most common error types solves half the mystery before you even glance at the line. `SyntaxError` means invalid grammar (a missing quote, brace, or broken `JSON.parse` text). `ReferenceError` means using a variable name that does not exist in scope (or reading a `let`/`const` inside the TDZ). `TypeError` means performing an operation on the wrong type — like calling `null.name` or `42()`. `RangeError` means a number fell outside allowed bounds, such as an invalid port or array length.',
        ],
        code: {
          label: 'errors.js — Throwing and inspecting a RangeError',
          language: 'js',
          source: 'function parsePort(raw) {\n  const port = Number(raw);\n  if (!Number.isInteger(port) || port < 1 || port > 65535) {\n    throw new RangeError(`Port must be 1..65535, got ${raw}`);\n  }\n  return port;\n}\n\ntry {\n  parsePort(99999);\n} catch (err) {\n  console.log("name:", err.name);\n  console.log("message:", err.message);\n  console.log("has stack:", typeof err.stack === "string");\n}',
          explanation:
            '`throw` immediately halts `parsePort` and hands the `RangeError` object up to the nearest `catch (err)` block, exposing `err.name`, `err.message`, and `err.stack`.',
          output: 'name: RangeError\nmessage: Port must be 1..65535, got 99999\nhas stack: true',
        },
        table: {
          columns: ['Error type', 'Plain-English meaning', 'Classic trigger'],
          rows: [
            ['`SyntaxError`', 'Grammar mistake / invalid text format', 'Missing `}`, or `JSON.parse("{bad")`'],
            ['`ReferenceError`', 'Name is missing or not yet initialized', 'Typo `usrName`, or reading `let` in TDZ'],
            ['`TypeError`', 'Wrong kind of value for the action', '`user.name` when `user` is `undefined`'],
            ['`RangeError`', 'Numeric value outside legal bounds', '`new Array(-1)`, invalid port `99999`'],
          ],
        },
      },
      {
        heading: '`try / catch / finally` and Throwing Meaningful Errors',
        body: [
          'Picture `try / catch / finally` as a safety net with a guaranteed cleanup crew. Code inside `try { ... }` runs normally. If nothing throws, JavaScript skips `catch`. If an error IS thrown inside `try`, execution jumps directly into `catch (err)` so your app can recover — for example, showing a helpful message instead of crashing. Whether `try` succeeded OR `catch` handled a failure (even if either block runs `return`!), `finally { ... }` always executes before leaving, making it ideal for hiding a loading spinner or closing a resource.',
          'Crucial engineering habit: DO NOT wrap your entire file in an empty `catch {}` that swallows every error silently. Hiding bugs makes troubleshooting ten times harder. Catch ONLY the specific failure you know how to recover from (such as `err instanceof SyntaxError` from malformed user JSON), and re-throw unexpected errors (`throw err;`) so they stay loud and visible.',
          'Similarly, validate inputs at the boundary of helper functions and throw specific built-in errors (`RangeError`, `TypeError`) with messages stating what failed and what value arrived. "Fail loudly with context" saves hours of debugging.',
        ],
        code: {
          label: 'safe-json.js — Narrow catch, re-throw, and guaranteed finally',
          language: 'js',
          source: 'function safeParseJson(text) {\n  let status = "pending";\n  try {\n    const data = JSON.parse(text);\n    status = "ok";\n    return data;\n  } catch (err) {\n    if (err instanceof SyntaxError) {\n      status = "invalid-json";\n      return null;\n    }\n    throw err;\n  } finally {\n    console.log("parse status:", status);\n  }\n}\n\nconsole.log("valid:", safeParseJson(\'{"ok":true}\'));\nconsole.log("broken:", safeParseJson("{bad"));',
          explanation:
            'Notice `finally` prints `parse status: ...` right before each call returns its value to the caller. Invalid JSON returns `null` safely, while any non-`SyntaxError` bug gets re-thrown.',
          output: 'parse status: ok\nvalid: { ok: true }\nparse status: invalid-json\nbroken: null',
        },
      },
      {
        heading: 'ES Modules: File Scope, Named vs Default Exports & Aliasing',
        body: [
          'Without modules, every `<script>` file in a browser shares ONE giant global room — two files defining `const total = ...` crash into each other! ES modules (turned on by `<script type="module">` in HTML, or `"type": "module"` in Node\'s `package.json`) put each file in its own private toolbox AND enable strict mode automatically. Nothing inside a module is visible outside unless you explicitly `export` it.',
          'Named exports (`export const TAX_RATE = 8;`, `export function addCents(...) {}`) let a file share multiple items; importers list them inside curly braces (`import { TAX_RATE, addCents } from "./math.js"`), and names must match unless renamed with `as` (`TAX_RATE as taxPercent`). A default export (`export default function formatUsd(...)`) marks a file\'s single primary offering; importers pick any local name with NO curly braces (`import formatUsd from "./math.js"`).',
          'In browsers and standard Node.js ES modules, relative imports MUST start with `./` or `../` and include the `.js` file extension (for example, `"./math.js"`).',
        ],
        code: {
          label: 'math.js & main.js — Named exports, default export, and aliasing',
          language: 'js',
          source: '// math.js\nexport const TAX_RATE = 8;\nexport function addCents(a, b) {\n  return a + b;\n}\nexport default function formatUsd(cents) {\n  return `$${(cents / 100).toFixed(2)}`;\n}\n\n// main.js\nimport formatUsd, { TAX_RATE as taxPercent, addCents } from "./math.js";\nconsole.log(formatUsd(addCents(1200, 350)), `tax=${taxPercent}%`);',
          explanation:
            '`main.js` imports the default export without braces alongside two named exports inside braces, renaming `TAX_RATE` to `taxPercent` locally to avoid name clashes.',
          output: '$15.50 tax=8%',
        },
      },
      {
        heading: 'Live Bindings vs Snapshots & Organizing Multi-File Code',
        body: [
          'One subtle superpower of ES modules surprises newcomers coming from copied variables: named imports are LIVE, read-only bindings — picture a clear window looking directly at the exporting file\'s scoreboard, NOT a printed photocopy taken at startup. If `counter.js` exports `let count = 0` and later runs `bump()` to change `count` to `1`, every file that imported `count` immediately sees `1`! However, importing files CANNOT reassign `count = 5` directly (that throws a `TypeError`). Only the owning module changes its own state.',
          'Organize multi-file JavaScript by responsibility instead of dumping 800 lines into one `app.js`. A tiny web project stays crystal clear with three or four focused files: `money.js` (pure formatting/math helpers), `storage.js` (safe JSON load/save with `try / catch`), `state.js` (data structures and updates), and `main.js` (connecting modules to the browser page). Smaller modules are easier to read, test, and reuse.',
        ],
        code: {
          label: 'counter.js & app.js — Live module binding vs copied snapshot',
          language: 'js',
          source: '// counter.js\nexport let count = 0;\nexport function bump() {\n  count += 1;\n}\n\n// app.js\nimport { count, bump } from "./counter.js";\nconst snapshot = count;\nbump();\nconsole.log("live binding:", count, "| snapshot:", snapshot);',
          explanation:
            '`snapshot` copied the primitive `0` before `bump()` ran, so it stays `0`. `count` stays connected to `counter.js`, so reading `count` after `bump()` prints `1`.',
          output: 'live binding: 1 | snapshot: 0',
        },
        points: [
          'Keep pure math and formatting helpers separate from browser DOM code so they can also run in Node.js.',
          'Avoid circular imports (file A importing file B which imports file A) by pushing shared helpers into a third module.',
          'Prefer named exports for utility modules so every file uses consistent, searchable names.',
        ],
      },
    ],
    workedExample: {
      title: 'Two-Module Config Loader with Validation',
      scenario:
        'A small browser app saves user preferences as JSON text. Let\'s split validation and parsing into `config.js`, throw clear errors for bad values, recover gracefully when JSON is corrupted, and consume it from `main.js`.',
      steps: [
        {
          label: 'Validate numeric ranges loudly in config.js',
          detail: 'Throw a `RangeError` with the offending value whenever `fontSize` falls outside `12..32`.',
          code: 'export const DEFAULT_CONFIG = { theme: "light", fontSize: 16 };\n\nexport function validateFontSize(size) {\n  if (typeof size !== "number" || !Number.isInteger(size) || size < 12 || size > 32) {\n    throw new RangeError(`fontSize must be an integer 12..32, got ${size}`);\n  }\n  return size;\n}',
          language: 'js',
        },
        {
          label: 'Parse JSON safely with narrow error handling',
          detail: 'Catch `SyntaxError` and `RangeError` specifically, falling back to `DEFAULT_CONFIG` while returning a warning message.',
          code: 'export function loadConfig(rawJson) {\n  try {\n    const parsed = JSON.parse(rawJson);\n    return {\n      config: {\n        ...DEFAULT_CONFIG,\n        ...parsed,\n        fontSize: validateFontSize(parsed.fontSize ?? DEFAULT_CONFIG.fontSize),\n      },\n      warning: null,\n    };\n  } catch (err) {\n    if (err instanceof SyntaxError || err instanceof RangeError) {\n      return { config: { ...DEFAULT_CONFIG }, warning: err.message };\n    }\n    throw err;\n  }\n}',
          language: 'js',
        },
        {
          label: 'Consume the module from main.js',
          detail: 'Import `loadConfig` with a relative `./config.js` path and test both valid and out-of-range inputs.',
          code: 'import { loadConfig } from "./config.js";\nconsole.log(loadConfig(\'{"theme":"dark","fontSize":20}\'));\nconsole.log(loadConfig(\'{"fontSize":99}\'));',
          language: 'js',
        },
      ],
      solution: {
        label: 'config.js + main.js — Clean modular loader',
        language: 'js',
        source: '// config.js\nexport const DEFAULT_CONFIG = { theme: "light", fontSize: 16 };\n\nexport function validateFontSize(size) {\n  if (typeof size !== "number" || !Number.isInteger(size) || size < 12 || size > 32) {\n    throw new RangeError(`fontSize must be an integer 12..32, got ${size}`);\n  }\n  return size;\n}\n\nexport function loadConfig(rawJson) {\n  try {\n    const parsed = JSON.parse(rawJson);\n    return {\n      config: {\n        ...DEFAULT_CONFIG,\n        ...parsed,\n        fontSize: validateFontSize(parsed.fontSize ?? DEFAULT_CONFIG.fontSize),\n      },\n      warning: null,\n    };\n  } catch (err) {\n    if (err instanceof SyntaxError || err instanceof RangeError) {\n      return { config: { ...DEFAULT_CONFIG }, warning: err.message };\n    }\n    throw err;\n  }\n}\n\n// main.js\nimport { loadConfig } from "./config.js";\nconsole.log(loadConfig(\'{"theme":"dark","fontSize":20}\'));\nconsole.log(loadConfig(\'{"fontSize":99}\'));',
      },
      result: 'First call returns `{ config: { theme: "dark", fontSize: 20 }, warning: null }`. Second call catches the `RangeError` and safely returns defaults with `warning: "fontSize must be an integer 12..32, got 99"`.',
    },
    mistakes: [
      {
        title: 'Writing an empty `catch {}` block that hides real bugs',
        why: 'Swallowing every exception makes typos (`ReferenceError`) and null crashes (`TypeError`) vanish silently, leaving you staring at blank screens with zero clues.',
        wrong: 'try {\n  processOrder(data);\n} catch {\n  // ignore everything\n}',
        right: 'try {\n  return JSON.parse(raw);\n} catch (err) {\n  if (err instanceof SyntaxError) return null;\n  throw err;\n}',
        language: 'js',
        fix: 'Catch only expected error classes you can recover from, log or return clear feedback, and re-throw unexpected bugs.',
      },
      {
        title: 'Mixing up named and default import braces',
        why: 'Wrapping a default export in `{ ... }` looks for a named export called `"default"` or the identifier name, throwing a module `SyntaxError`.',
        wrong: '// math.js has: export default function formatUsd(c) {}\nimport { formatUsd } from "./math.js"; // SyntaxError!',
        right: 'import formatUsd from "./math.js";',
        language: 'js',
        fix: 'No braces for `export default`; curly braces `{ ... }` for named `export`s.',
      },
      {
        title: 'Forgetting `./` or `.js` in browser ES module imports',
        why: 'Bare specifiers like `"math"` tell the browser to look up an external package name (which fails without a bundler or import map).',
        wrong: 'import { addCents } from "math"; // fails in browser!',
        right: 'import { addCents } from "./math.js";',
        language: 'js',
        fix: 'Prefix relative local files with `./` or `../` and include the `.js` extension.',
      },
    ],
    recap: [
      'Stack traces pinpoint where an error happened; recognize `SyntaxError`, `ReferenceError`, `TypeError`, and `RangeError`.',
      'Use `try / catch / finally` to recover from expected errors while running guaranteed cleanup in `finally`; never swallow unknown bugs silently.',
      'Throw meaningful built-in errors (`throw new RangeError(...)`) when invalid values arrive.',
      'ES modules isolate file scope, run in strict mode automatically, and distinguish default exports (no braces) from named exports (`{ ... }`, alias with `as`).',
      'Named imports are read-only live bindings to the exporting module, not copied startup snapshots.',
    ],
    tasks: [
      {
        title: 'Split a Calculator into Two ES Modules',
        prompt: 'Create a folder with `money.js` (exports) and `index.html` + `main.js` (consumer) to practice real browser module loading and validation.',
        steps: [
          'In `money.js`, add a named export `addCents(a, b)` that throws a `TypeError` if either argument is not a number, and a default export `formatUsd(cents)`.',
          'In `main.js`, import `formatUsd` and `{ addCents as sumCents }` from `"./money.js"`.',
          'Wrap a bad call `sumCents(100, "oops")` in `try / catch / finally` logging `err.name`, `err.message`, and `"done"` in `finally`.',
          'Run locally via a dev server (or `node --input-type=module` / `package.json` with `"type": "module"`) — note browsers block ES module imports from `file://` URLs for security.',
        ],
        expected: 'Valid call prints formatted dollars; invalid call logs `TypeError`, the clear message, and `done` from `finally`.',
        reference: {
          label: 'money.js & main.js — Sample module split',
          language: 'js',
          source: '// money.js\nexport function addCents(a, b) {\n  if (typeof a !== "number" || typeof b !== "number") {\n    throw new TypeError("Both amounts must be numbers");\n  }\n  return a + b;\n}\nexport default function formatUsd(cents) {\n  return `$${(cents / 100).toFixed(2)}`;\n}\n\n// main.js\nimport formatUsd, { addCents as sumCents } from "./money.js";\nconsole.log(formatUsd(sumCents(500, 275)));\ntry {\n  sumCents(100, "oops");\n} catch (err) {\n  console.log(err.name, "-", err.message);\n} finally {\n  console.log("done");\n}',
          note: 'Remember: browsers enforce CORS on `type="module"` scripts, so always preview multi-file browser modules over `http://localhost` rather than double-clicking the HTML file.',
        },
      },
      {
        title: 'Observe a Live Module Binding',
        prompt: 'Create `state.js` exporting `let theme = "light"` and `toggleTheme()`, then log `theme` before and after calling `toggleTheme()` from `app.js`.',
        steps: [
          'Export `let theme = "light"` and `export function toggleTheme()` flipping `"light"` <-> `"dark"`.',
          'In `app.js`, copy `const initial = theme;`, call `toggleTheme()`, then log both `theme` and `initial`.',
          'Try writing `theme = "solar"` inside `app.js` briefly to observe the read-only `TypeError`, then remove that line.',
        ],
        expected: '`theme` updates to `"dark"` while `initial` remains `"light"`; direct reassignment inside `app.js` throws a `TypeError`.',
      },
    ],
    questions: [
      {
        question: 'In `try { return "A"; } finally { console.log("B"); }`, what happens?',
        options: [
          '`finally` is skipped because `try` already returned.',
          '`"B"` is logged right before the function returns `"A"`.',
          'It throws a `SyntaxError`.',
          'The function returns `"B"` instead of `"A"`.',
        ],
        correct: 1,
        explanation: '`finally` always executes before control leaves the `try / catch` construct — even when `try` or `catch` executes a `return` statement.',
      },
      {
        question: 'Module `counter.js` exports `let count = 0` and `function inc() { count += 1; }`. After `app.js` imports `{ count, inc }`, saves `const first = count;`, and calls `inc()`, what are `count` and `first`?',
        options: [
          '`count` is `0`, `first` is `0`',
          '`count` is `1`, `first` is `1`',
          '`count` is `1`, `first` is `0`',
          'Calling `inc()` throws a `TypeError`',
        ],
        correct: 2,
        explanation: 'ES module imports are live read-only bindings: `count` reflects the updated value (`1`) inside `counter.js`, while `first` copied the old primitive value (`0`).',
      },
      {
        question: 'Which error type is thrown when `JSON.parse("{broken")` fails?',
        options: [
          '`RangeError`',
          '`ReferenceError`',
          '`TypeError`',
          '`SyntaxError`',
        ],
        correct: 3,
        explanation: 'Invalid JSON grammar fails parsing with a `SyntaxError`.',
      },
    ],
    xray: 'loop',
    xrayNote: 'Trace how an uncaught error unwinds call frames until the nearest `catch` block intercepts it, while `finally` guarantees cleanup.',
    nextPreview: 'On Day 24, JavaScript finally connects to the web page itself: you will inspect the live DOM tree, build elements safely, and stop XSS attacks cold.',
  },
  {
    day: 24,
    title: 'Reading & Safely Updating the DOM',
    kind: 'Foundation',
    topics: ['The DOM Tree', 'Selecting Elements', 'Creating & Styling Nodes', 'textContent & XSS Safety', 'replaceChildren & dataset'],
    minutes: 30,
    overview:
      'Until now, every script talked only to the console. Today JavaScript steps onto the actual web page! When a browser reads your HTML file, it constructs a live, interactive object tree called the DOM (Document Object Model). Think of HTML as the paper architectural drawing and the DOM as the living building JavaScript can walk through and renovate. You will select elements, build fresh nodes, store metadata with `dataset`, update lists cleanly with `replaceChildren`, and defend users against XSS attacks.',
    objectives: [
      'Explain what the DOM is and select single or multiple elements using `querySelector` and `querySelectorAll`.',
      'Create elements with `document.createElement` and update text (`textContent`), classes (`classList`), attributes, and `dataset` properties.',
      'Explain why inserting untrusted text via `innerHTML` causes Cross-Site Scripting (XSS) attacks and use `textContent` instead.',
      'Swap out container contents cleanly in one call using `replaceChildren(...nodes)`.',
    ],
    prerequisites: 'HTML tags/attributes (Phase 1), arrays/spread (Day 20), objects (Day 21), and `<script type="module">` (Day 17/23).',
    sections: [
      {
        heading: 'What the DOM Is & Selecting Elements (`querySelector`)',
        body: [
          'When your browser downloads `index.html`, it parses tags like `<h1>`, `<ul>`, and `<li>` into JavaScript objects connected in a parent-child family tree called the DOM (accessible through the global `document` object). Whenever JavaScript changes a DOM object — changing text or toggling a CSS class — the browser automatically repaints the screen to match!',
          'The two selectors you will use 99% of the time take the exact CSS selectors you already know from Phase 1. `document.querySelector(selector)` returns the FIRST matching element (or `null` if nothing matches — so always guard before using it!). `document.querySelectorAll(selector)` returns a static `NodeList` of ALL matching elements.',
          'A `NodeList` looks like an array and supports `for...of`, `.length`, and `.forEach()`, yet it does NOT have `.map()` or `.filter()`. Convert it with spread (`[...items]`) whenever you want full array methods from Day 20.',
        ],
        code: {
          label: 'select.js — Querying the DOM and converting a NodeList to an array',
          language: 'js',
          source: '// Given: <h1 id="page-title">Today</h1>\n// and two <li class="task-item"> elements\nconst heading = document.querySelector("#page-title");\nconst items = document.querySelectorAll(".task-item");\nconst labels = [...items].map((el) => el.textContent);\n\nconsole.log(heading.tagName);\nconsole.log("count:", items.length);\nconsole.log("labels:", labels);',
          explanation:
            '`heading.tagName` returns uppercase `"H1"` in HTML documents. Spreading `items` into `[...items]` turns the `NodeList` into a real array so `.map()` can extract each item\'s text.',
          output: 'H1\ncount: 2\nlabels: [ \'Walk dog\', \'Read Day 24\' ]',
        },
        points: [
          'You can call `container.querySelector(...)` on any element to search only inside that subtree, not the entire `document`.',
          'If `querySelector` finds nothing, it returns `null` — reading `.textContent` on `null` throws a `TypeError`.',
          'Remember `NodeList` is NOT a real `Array`: convert with `[...nodeList]` or `Array.from(nodeList)` before calling `map`/`filter`.',
        ],
      },
      {
        heading: 'Creating Elements, Classes (`classList`), Attributes & `dataset`',
        body: [
          'To add new UI elements cleanly, build them with `document.createElement("li")`. That creates a detached element in memory — it does not appear on screen until you insert it into the DOM (keeping updates fast because you finish configuring it before painting).',
          'Update CSS classes through `el.classList` instead of overwriting `el.className` strings: `.add("is-active")`, `.remove("is-active")`, `.toggle("is-active")` (adds if absent, removes if present), and `.contains("is-active")`. Use `setAttribute` / `getAttribute` for standard attributes like `aria-label`, `href`, or `disabled`.',
          'For custom app data — like linking a rendered row to database ID `"42"` — use HTML `data-*` attributes. JavaScript exposes every `data-*` attribute automatically on `el.dataset`, converting kebab-case to camelCase: `data-task-id="42"` maps straight to `el.dataset.taskId` (always stored as a string).',
        ],
        code: {
          label: 'build-node.js — Configuring a new list item with classList and dataset',
          language: 'js',
          source: 'const li = document.createElement("li");\nli.classList.add("task-item", "is-active");\nli.dataset.taskId = "42";\nli.setAttribute("aria-label", "Review pull request");\nli.textContent = "Review PR #12";\n\nli.classList.toggle("is-active");\nconsole.log(li.outerHTML);\nconsole.log("id:", li.dataset.taskId, "| active:", li.classList.contains("is-active"));',
          explanation:
            '`classList.toggle("is-active")` removes the class that was just added, leaving `class="task-item"`. Setting `li.dataset.taskId = "42"` automatically writes `data-task-id="42"` on the element.',
          output: '<li class="task-item" data-task-id="42" aria-label="Review pull request">Review PR #12</li>\nid: 42 | active: false',
        },
        table: {
          columns: ['DOM API', 'Job', 'Example'],
          rows: [
            ['`el.textContent`', 'Read/write plain text safely', '`li.textContent = title`'],
            ['`el.classList`', 'Add, remove, toggle, check classes', '`el.classList.toggle("open")`'],
            ['`el.dataset`', 'Read/write `data-*` attributes', '`el.dataset.taskId` <-> `data-task-id`'],
            ['`el.setAttribute()`', 'Set HTML/ARIA attributes', '`btn.setAttribute("aria-pressed", "true")`'],
          ],
        },
      },
      {
        heading: 'Security First: `textContent` vs `innerHTML` and XSS Attacks',
        body: [
          'It is tempting to build HTML with template strings and drop them into `el.innerHTML = userNote`. Never do that with untrusted or user-supplied text! When you assign to `innerHTML`, the browser runs its full HTML parser over the string — treating any `<tag>` or event attribute inside the user\'s input as REAL executable code!',
          'That vulnerability is called Cross-Site Scripting (XSS). If an attacker submits `<img src="x" onerror="alert(1)">` as a comment or username and your app writes it into `innerHTML`, the browser creates a broken image tag whose `onerror` JavaScript runs immediately in every visitor\'s browser — able to steal session tokens, alter the page, or impersonate the user!',
          'Using `textContent` eliminates XSS completely for text content. Think of `textContent` as writing plain chalk on a chalkboard: characters like `<`, `>`, and quotes are displayed literally as harmless text and NEVER parsed as HTML elements or scripts.',
        ],
        code: {
          label: 'xss-safe.js — Plain text rendering neutralizes injected markup',
          language: 'js',
          source: 'const untrustedInput = \'<img src="x" onerror="alert(1)">\';\nconst safeEl = document.createElement("p");\nsafeEl.textContent = untrustedInput;\n\nconsole.log("outerHTML:", safeEl.outerHTML);\nconsole.log("textContent:", safeEl.textContent);',
          explanation:
            'Because `textContent` inserts a plain text node, the browser escapes `<` and `>` into `&lt;` and `&gt;` inside the HTML markup. Nothing runs and zero `<img>` tag is ever created.',
          output: 'outerHTML: <p>&lt;img src="x" onerror="alert(1)"&gt;</p>\ntextContent: <img src="x" onerror="alert(1)">',
        },
      },
      {
        heading: 'Clean Rerenders with `replaceChildren()`',
        body: [
          'When rendering an updated array of tasks into a `<ul>`, beginners often clear old items with `list.innerHTML = ""` and then call `list.appendChild(li)` in a loop. Modern browsers offer a cleaner, faster single-step method: `list.replaceChildren(...nodes)`.',
          '`replaceChildren` removes all existing children inside `list` AND inserts every new node passed as arguments in one tidy atomic swap — with zero HTML string parsing! Calling `list.replaceChildren()` with no arguments safely empties the element. (For appending multiple nodes without wiping existing ones, use `list.append(...nodes)` or a `DocumentFragment`.)',
          'Pairing `createElement`, `textContent`, `dataset`, and `replaceChildren` gives you a rock-solid rendering pattern that keeps your UI synced with JavaScript arrays and completely immune to HTML injection.',
        ],
        code: {
          label: 'render-list.js — Building nodes from data and swapping cleanly',
          language: 'js',
          source: '// Given: <ul id="tasks"><li>Old item</li></ul>\nconst list = document.querySelector("#tasks");\nconst tasks = ["Write tests", "Deploy preview"];\n\nconst nodes = tasks.map((label, index) => {\n  const li = document.createElement("li");\n  li.dataset.index = String(index);\n  li.textContent = label;\n  return li;\n});\n\nlist.replaceChildren(...nodes);\nconsole.log(list.outerHTML);',
          explanation:
            'Old `<li>Old item</li>` disappears and both new `<li>` elements take its place in a single DOM operation, keeping `textContent` safe for arbitrary task titles.',
          output: '<ul id="tasks"><li data-index="0">Write tests</li><li data-index="1">Deploy preview</li></ul>',
        },
      },
    ],
    workedExample: {
      title: 'Safe Task List Renderer',
      scenario:
        'A task tracker receives an array of task objects (including one malicious title string submitted by a user). We must render every task into `#task-list` with proper completion classes, `data-task-id` metadata, and zero XSS risk.',
      steps: [
        {
          label: 'Guard the container element lookup',
          detail: 'Stop cleanly with a clear error if `#task-list` is missing instead of hitting a vague `null` crash later.',
          code: 'const list = document.querySelector("#task-list");\nif (!list) throw new Error("Missing #task-list element");',
          language: 'js',
        },
        {
          label: 'Write a focused helper that builds one safe <li> node',
          detail: 'Set `dataset.taskId`, apply `.is-done` only when `task.done` is `true`, and always write user text through `textContent`.',
          code: 'function createTaskRow(task) {\n  const li = document.createElement("li");\n  li.classList.add("task-row");\n  if (task.done) li.classList.add("is-done");\n  li.dataset.taskId = String(task.id);\n  li.textContent = task.title;\n  return li;\n}',
          language: 'js',
        },
        {
          label: 'Swap all rows atomically with replaceChildren',
          detail: 'Map data objects to DOM nodes and pass them via spread into `replaceChildren`.',
          code: 'function renderTasks(container, tasks) {\n  const rows = tasks.map(createTaskRow);\n  container.replaceChildren(...rows);\n}',
          language: 'js',
        },
      ],
      solution: {
        label: 'task-renderer.js — XSS-safe data-to-DOM rendering',
        language: 'js',
        source: 'const tasks = [\n  { id: 1, title: "Read Day 24", done: true },\n  { id: 2, title: \'<img src="x" onerror="alert(1)">\', done: false },\n];\n\nfunction createTaskRow(task) {\n  const li = document.createElement("li");\n  li.classList.add("task-row");\n  if (task.done) li.classList.add("is-done");\n  li.dataset.taskId = String(task.id);\n  li.textContent = task.title;\n  return li;\n}\n\nfunction renderTasks(container, items) {\n  const rows = items.map(createTaskRow);\n  container.replaceChildren(...rows);\n}\n\nconst list = document.querySelector("#task-list");\nif (!list) throw new Error("Missing #task-list element");\nrenderTasks(list, tasks);\nconsole.log(list.children.length, list.children[1].textContent);',
      },
      result: 'Renders two safe `<li>` nodes with `data-task-id="1"` (class `task-row is-done`) and `data-task-id="2"` displaying the `<img ...>` string harmlessly as literal plain text.',
    },
    mistakes: [
      {
        title: 'Assigning user input to `innerHTML`',
        why: 'The browser parses HTML tags and inline event handlers inside `innerHTML`, opening your app to XSS attacks where attackers run arbitrary JavaScript in victims\' browsers.',
        wrong: 'const li = document.createElement("li");\nli.innerHTML = userInput; // XSS vulnerability!',
        right: 'const li = document.createElement("li");\nli.textContent = userInput; // Safe plain text',
        language: 'js',
        fix: 'Use `createElement` + `textContent` for all dynamic text; never concatenate user strings into `innerHTML`.',
      },
      {
        title: 'Calling `.map()` directly on `document.querySelectorAll(...)`',
        why: '`querySelectorAll` returns a `NodeList`, not a true `Array`, so `.map()` throws `TypeError: items.map is not a function`.',
        wrong: 'const titles = document.querySelectorAll("li").map((el) => el.textContent);',
        right: 'const titles = [...document.querySelectorAll("li")].map((el) => el.textContent);',
        language: 'js',
        fix: 'Spread the `NodeList` into an array (`[...nodes]`) or use `for...of` / `.forEach()`.',
      },
      {
        title: 'Forgetting that `dataset` keys are camelCase and values are strings',
        why: 'Reading `el.dataset["task-id"]` returns `undefined` because HTML `data-task-id` becomes `el.dataset.taskId`.',
        wrong: 'const id = row.dataset["task-id"]; // undefined',
        right: 'const id = row.dataset.taskId; // "42"',
        language: 'js',
        fix: 'Convert dashed `data-*` attribute names to camelCase on `element.dataset`, and convert numbers with `Number(...)` if doing math.',
      },
    ],
    recap: [
      'The DOM is the live JavaScript object tree built from HTML; changes to DOM objects immediately update the rendered page.',
      'Select elements using CSS selectors with `querySelector` (first match or `null`) and `querySelectorAll` (`NodeList`; spread to array for `map`/`filter`).',
      'Create nodes with `document.createElement`, style with `classList`, set metadata with `dataset` (`data-task-id` <-> `dataset.taskId`) and `setAttribute`.',
      'Always render user-supplied text via `textContent` — never `innerHTML` — to prevent Cross-Site Scripting (XSS).',
      'Replace an element\'s children cleanly and atomically with `container.replaceChildren(...nodes)`.',
    ],
    tasks: [
      {
        title: 'Render a Safe Badge List into a Page',
        prompt: 'Create `index.html` with `<ul id="skills"></ul>` and `<script type="module" src="./app.js"></script>`, then render an array of skill objects safely.',
        steps: [
          'Define `const skills = [{ id: 1, name: "HTML", done: true }, { id: 2, name: "<script>alert(1)</script>", done: false }];`.',
          'Write `createSkillItem(skill)` creating an `<li>`, setting `textContent`, `dataset.skillId`, and adding class `"done"` when `skill.done` is `true`.',
          'Call `list.replaceChildren(...skills.map(createSkillItem))` so re-running the render never duplicates rows.',
          'Open the page in your browser and confirm the `<script>` text displays literally as visible characters with NO alert popup.',
        ],
        expected: 'Two `<li>` elements appear; the first has class `"done"` and `data-skill-id="1"`, and the second literally shows `<script>alert(1)</script>` harmlessly.',
        reference: {
          label: 'app.js — Safe DOM renderer',
          language: 'js',
          source: 'const skills = [\n  { id: 1, name: "HTML", done: true },\n  { id: 2, name: "<script>alert(1)</script>", done: false },\n];\n\nconst list = document.querySelector("#skills");\nif (!list) throw new Error("Missing #skills list");\n\nconst items = skills.map((skill) => {\n  const li = document.createElement("li");\n  li.dataset.skillId = String(skill.id);\n  li.textContent = skill.name;\n  li.classList.toggle("done", skill.done);\n  return li;\n});\n\nlist.replaceChildren(...items);',
          note: 'Notice the handy two-argument form `li.classList.toggle("done", skill.done)` — it adds `"done"` when `true` and removes it when `false`.',
        },
      },
      {
        title: 'Inspect `querySelectorAll` and `dataset` in DevTools',
        prompt: 'On the page you just built, open DevTools Console and practice reading DOM nodes.',
        steps: [
          'Run `document.querySelectorAll("#skills li").length` and confirm it returns `2`.',
          'Run `[...document.querySelectorAll("#skills li")].map((el) => el.dataset.skillId)`.',
          'Run `document.querySelector("#skills").replaceChildren()` and watch the list clear cleanly.',
        ],
        expected: 'Console returns `2`, then `["1", "2"]`, and the final call empties `#skills` immediately.',
      },
    ],
    questions: [
      {
        question: 'Why is assigning user-submitted text to `el.innerHTML` dangerous?',
        options: [
          '`innerHTML` is slower than `console.log`.',
          'The browser parses HTML tags and inline event handlers like `onerror` inside the text, enabling XSS script execution.',
          '`innerHTML` converts strings into numbers.',
          '`innerHTML` strips spaces and breaks CSS layout.',
        ],
        correct: 1,
        explanation: 'Passing untrusted strings to `innerHTML` lets injected markup execute scripts in visitors\' browsers (XSS). Use `textContent` for plain text so tags are escaped literally.',
      },
      {
        question: 'If an element has `data-order-id="19"`, how do you read it using `dataset`?',
        options: [
          '`el.dataset["order-id"]`',
          '`el.dataset.orderId`',
          '`el.dataset.order_id`',
          '`el.getData("order-id")`',
        ],
        correct: 1,
        explanation: 'HTML `data-*` attributes automatically map from kebab-case (`data-order-id`) to camelCase (`el.dataset.orderId`).',
      },
      {
        question: 'Which code cleanly removes all old children from `list` and inserts `newNodes` in one call?',
        options: [
          '`list.innerHTML = newNodes;`',
          '`list.querySelectorAll("*").map((n) => n.remove());`',
          '`list.replaceChildren(...newNodes);`',
          '`list.appendChild(...newNodes);`',
        ],
        correct: 2,
        explanation: '`replaceChildren(...newNodes)` atomically removes existing children and inserts all passed nodes with zero HTML string parsing.',
      },
    ],
    xray: 'dom',
    xrayNote: 'Inspect the live DOM tree as elements are created, tagged with `classList` and `dataset`, and swapped in cleanly with `replaceChildren`.',
    nextPreview: 'On Day 25, you will make those DOM nodes interactive with `addEventListener`, bubbling phases, scalable event delegation using `closest()` + `contains()`, and proper listener cleanup.',
  },
  {
    day: 25,
    title: 'Browser Events, Bubbling & Event Delegation',
    kind: 'Concept',
    topics: ['addEventListener & Event', 'Capture, Target & Bubble', 'target vs currentTarget', 'Event Delegation Pattern', 'Cleanup & AbortController'],
    minutes: 35,
    overview:
      'Now that you can build safe DOM elements (Day 24), it is time to make them respond when users click buttons, type text, or submit forms. Picture dropping a pebble into nested bowls of water: every browser event travels through clear phases like ripples across the DOM tree. Today you will master `addEventListener`, distinguish `event.target` from `event.currentTarget`, wire ONE scalable listener on a parent with event delegation so dynamically added rows work automatically, and clean up listeners cleanly with `removeEventListener` and `AbortController`.',
    objectives: [
      'Attach listeners with `addEventListener` and inspect the event object (`event.type`, `event.preventDefault()`).',
      'Trace the three DOM event phases — capture, target, and bubble — and distinguish `event.target` from `event.currentTarget`.',
      'Implement event delegation on a stable parent element using `closest()` and `contains()` to handle dynamically added rows.',
      'Clean up listeners reliably by storing function references for `removeEventListener` or passing an `AbortController` `{ signal }`.',
    ],
    prerequisites: 'Functions, callbacks, `this` basics (Day 22), and DOM selection/creation/`dataset` (Day 24).',
    sections: [
      {
        heading: '`addEventListener` & the Event Object',
        body: [
          'Every user interaction — a click, keypress, scroll, or form submit — fires an event. You subscribe to an event by calling `element.addEventListener("eventName", handler)` where `handler` is a callback function the browser invokes whenever that event occurs (never write `handler()` with parentheses here, or it runs immediately at setup instead of waiting!).',
          'Whenever the browser calls your handler, it automatically passes an `event` object packed with details: `event.type` (`"click"`, `"submit"`), `event.key` (for keyboard events), `event.target` (what element was clicked), and control methods. The most useful method is `event.preventDefault()`, which cancels the browser\'s built-in default action — for example, stopping a `<form>` submit from reloading the entire web page so JavaScript can validate and update the DOM smoothly.',
        ],
        code: {
          label: 'form-event.js — Handling form submit without a full page reload',
          language: 'js',
          source: 'const form = document.querySelector("#note-form");\nconst input = document.querySelector("#note-input");\n\nform.addEventListener("submit", (event) => {\n  event.preventDefault();\n  console.log("type:", event.type, "| value:", input.value.trim());\n});',
          explanation:
            'Calling `event.preventDefault()` stops the browser from refreshing the page on submit, letting JavaScript read `input.value.trim()` and handle adding the note cleanly.',
          output: 'type: submit | value: Buy oats',
        },
        points: [
          'Use the `"submit"` event on the `<form>` (not `"click"` on the button) so pressing Enter inside an input also works.',
          'Always pass a function reference (`handleClick`), not a function call (`handleClick()`).',
          'Avoid inline HTML attributes like `onclick="..."`; keep behavior cleanly inside your ES modules.',
        ],
      },
      {
        heading: 'Event Phases (Capture, Target, Bubble) & `target` vs `currentTarget`',
        body: [
          'Suppose a `<button id="save-btn">` sits inside a `<div id="card">`. When the user clicks the button, they also clicked inside the card and inside `<body>` and `document`! Rather than guessing which listener runs first, the browser dispatches every event in three ordered phases.',
          'First comes the capture phase: the event travels DOWN from `window` -> `document` -> `#card` toward `#save-btn` (only listeners registered with `{ capture: true }` fire here). Second is the target phase: it arrives directly at `#save-btn`. Third is the bubble phase: like ripples rising to the surface, the event climbs BACK UP from `#save-btn` -> `#card` -> `document` -> `window` (the default phase for `addEventListener`).',
          'Knowing the difference between `event.target` and `event.currentTarget` prevents huge confusion. `event.target` is the exact innermost element the user actually clicked (for example, `#save-btn` or an icon `<span>` inside it). `event.currentTarget` is the element whose listener is currently running right now (for example, `#card` during capture or bubble). Avoid calling `event.stopPropagation()` casually — cutting off bubbling can break analytics, dropdown close handlers, or delegation higher up.',
        ],
        code: {
          label: 'phases.js — Tracing capture, target, and bubble order',
          language: 'js',
          source: 'const card = document.querySelector("#card");\nconst btn = document.querySelector("#save-btn");\n\ncard.addEventListener("click", (e) => {\n  console.log("capture | target:", e.target.id, "| current:", e.currentTarget.id);\n}, { capture: true });\n\nbtn.addEventListener("click", (e) => {\n  console.log("target  | target:", e.target.id, "| current:", e.currentTarget.id);\n});\n\ncard.addEventListener("click", (e) => {\n  console.log("bubble  | target:", e.target.id, "| current:", e.currentTarget.id);\n});',
          explanation:
            'Clicking `#save-btn` triggers `#card` on the way down (capture), `#save-btn` at the target, and `#card` again on the way back up (bubble). `target` stays `"save-btn"` all three times while `currentTarget` changes.',
          output: 'capture | target: save-btn | current: card\ntarget  | target: save-btn | current: save-btn\nbubble  | target: save-btn | current: card',
        },
        table: {
          columns: ['Property', 'Points to', 'Changes as event bubbles?'],
          rows: [
            ['`event.target`', 'Innermost element that triggered the event', 'No — stays fixed'],
            ['`event.currentTarget`', 'Element whose listener is running right now', 'Yes — matches each ancestor'],
          ],
        },
      },
      {
        heading: 'Event Delegation: One Listener with `closest()` + `contains()`',
        body: [
          'Imagine a task list with 500 rows, where users constantly add new rows using `replaceChildren` or `append`. Attaching a separate `click` listener to every delete button wastes memory AND breaks for newly added rows unless you remember to re-attach listeners every render.',
          'Event delegation solves both problems by using bubbling! Picture one receptionist sitting at the building lobby desk handling mail for every office inside — even offices built next month. You attach ONE `click` listener to the stable parent `<ul id="task-list">`. Whenever ANY button inside is clicked, the event bubbles up to `#task-list`.',
          'Inside the delegated handler, check `if (!(event.target instanceof Element)) return;`, then call `event.target.closest(\'button[data-action="delete"]\')`. Why `closest()` instead of `event.target.matches(...)`? Because if the user clicks an icon `<span>` or `<svg>` INSIDE the button, `event.target` is the icon, not the button — `closest()` walks UP to find the enclosing button! Finally, double-check `list.contains(deleteBtn)` to confirm the matched button actually lives inside THIS list (important if the page has nested widgets).',
        ],
        code: {
          label: 'delegation.js — One listener handles existing and future rows',
          language: 'js',
          source: 'const list = document.querySelector("#task-list");\n\nlist.addEventListener("click", (event) => {\n  if (!(event.target instanceof Element)) return;\n  const deleteBtn = event.target.closest(\'button[data-action="delete"]\');\n  if (!deleteBtn || !list.contains(deleteBtn)) return;\n\n  const row = deleteBtn.closest("li[data-task-id]");\n  if (!row || !list.contains(row)) return;\n\n  console.log("removed task:", row.dataset.taskId);\n  row.remove();\n});',
          explanation:
            'Even if `<li data-task-id="9">` is created ten minutes later, clicking an icon inside its delete button bubbles straight to `#task-list`, finds the button and row with `closest()`, verifies ownership with `contains()`, and removes the row.',
          output: 'removed task: 9',
        },
      },
      {
        heading: 'Cleaning Up Listeners: Stored References & `AbortController`',
        body: [
          'When a temporary panel, modal, or page view closes, leaving old listeners attached to `window` or `document` leaks memory and causes duplicate work ("why did clicking Save fire three times?").',
          'To remove a listener with `removeEventListener`, you MUST pass the EXACT same function object reference you passed to `addEventListener` — along with the same `capture` flag. Writing two identical anonymous arrow functions `() => {}` fails silently because each arrow creates a brand-new function object in memory!',
          'Modern browsers make bulk cleanup effortless with `AbortController`: create `const controller = new AbortController();`, pass `{ signal: controller.signal }` as the third argument to as many `addEventListener` calls as you want (even anonymous arrows!), and call `controller.abort()` once when tearing down the component. Every listener sharing that signal is detached instantly.',
        ],
        code: {
          label: 'cleanup.js — removeEventListener reference vs AbortController signal',
          language: 'js',
          source: 'const saveBtn = document.querySelector("#save");\nconst controller = new AbortController();\n\nfunction handleResize() {\n  console.log("width:", window.innerWidth);\n}\n\nwindow.addEventListener("resize", handleResize);\nwindow.removeEventListener("resize", handleResize);\n\nsaveBtn.addEventListener("click", () => console.log("saved"), {\n  signal: controller.signal,\n});\ncontroller.abort();\nsaveBtn.click();\nconsole.log("after abort: listener did not run");',
          explanation:
            '`handleResize` is removed cleanly because the exact named function reference is passed to both calls. `controller.abort()` automatically detaches the anonymous click listener on `saveBtn`, so `saveBtn.click()` logs nothing.',
          output: 'after abort: listener did not run',
        },
      },
    ],
    workedExample: {
      title: 'Interactive Task Board with Delegation & Cleanup',
      scenario:
        'Combine Days 24 and 25 into one mini task manager: submitting a form adds a new XSS-safe task row, clicking `"toggle"` marks it done, clicking `"delete"` removes it — all handled by ONE delegated listener on `#task-list` with an `AbortController` teardown.',
      steps: [
        {
          label: 'Set up an AbortController and build safe row nodes',
          detail: 'Create a helper returning an `<li>` with safe `textContent` and `data-action` buttons.',
          code: 'function createRow(id, text) {\n  const li = document.createElement("li");\n  li.dataset.taskId = String(id);\n  const label = document.createElement("span");\n  label.textContent = text;\n  const toggleBtn = document.createElement("button");\n  toggleBtn.dataset.action = "toggle";\n  toggleBtn.textContent = "Done";\n  const delBtn = document.createElement("button");\n  delBtn.dataset.action = "delete";\n  delBtn.textContent = "Delete";\n  li.replaceChildren(label, toggleBtn, delBtn);\n  return li;\n}',
          language: 'js',
        },
        {
          label: 'Wire form submission and one delegated click listener with { signal }',
          detail: 'Use `closest("button[data-action]")` and `list.contains(btn)` to branch cleanly on `btn.dataset.action`.',
          code: 'const controller = new AbortController();\nlet nextId = 1;\n\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  const title = input.value.trim();\n  if (!title) return;\n  list.append(createRow(nextId++, title));\n  input.value = "";\n}, { signal: controller.signal });\n\nlist.addEventListener("click", (e) => {\n  if (!(e.target instanceof Element)) return;\n  const btn = e.target.closest("button[data-action]");\n  if (!btn || !list.contains(btn)) return;\n  const row = btn.closest("li[data-task-id]");\n  if (!row || !list.contains(row)) return;\n\n  if (btn.dataset.action === "toggle") {\n    row.classList.toggle("is-done");\n  } else if (btn.dataset.action === "delete") {\n    row.remove();\n  }\n}, { signal: controller.signal });',
          language: 'js',
        },
        {
          label: 'Expose a single cleanup function',
          detail: 'Calling `controller.abort()` removes both the submit and delegated click listeners at once.',
          code: 'const destroy = () => controller.abort();',
          language: 'js',
        },
      ],
      solution: {
        label: 'task-app.js — Full delegated task manager with teardown',
        language: 'js',
        source: 'const form = document.querySelector("#task-form");\nconst input = document.querySelector("#task-input");\nconst list = document.querySelector("#task-list");\nconst controller = new AbortController();\nlet nextId = 1;\n\nfunction createRow(id, text) {\n  const li = document.createElement("li");\n  li.dataset.taskId = String(id);\n  const label = document.createElement("span");\n  label.textContent = text;\n  const toggleBtn = document.createElement("button");\n  toggleBtn.dataset.action = "toggle";\n  toggleBtn.textContent = "Done";\n  const delBtn = document.createElement("button");\n  delBtn.dataset.action = "delete";\n  delBtn.textContent = "Delete";\n  li.replaceChildren(label, toggleBtn, delBtn);\n  return li;\n}\n\nform.addEventListener("submit", (e) => {\n  e.preventDefault();\n  const title = input.value.trim();\n  if (!title) return;\n  list.append(createRow(nextId++, title));\n  input.value = "";\n}, { signal: controller.signal });\n\nlist.addEventListener("click", (e) => {\n  if (!(e.target instanceof Element)) return;\n  const btn = e.target.closest("button[data-action]");\n  if (!btn || !list.contains(btn)) return;\n  const row = btn.closest("li[data-task-id]");\n  if (!row || !list.contains(row)) return;\n\n  if (btn.dataset.action === "toggle") {\n    row.classList.toggle("is-done");\n  } else if (btn.dataset.action === "delete") {\n    row.remove();\n  }\n}, { signal: controller.signal });\n\nexport const destroy = () => controller.abort();',
      },
      result: 'Users can add unlimited tasks (XSS-safe via `textContent`), toggle completion, and delete rows with only two event listeners total — and `destroy()` removes both cleanly.',
    },
    mistakes: [
      {
        title: 'Calling `removeEventListener` with a new inline arrow function',
        why: 'Two identical-looking arrow functions are two separate objects in memory, so `removeEventListener` finds no match and leaves the original listener running forever.',
        wrong: 'window.addEventListener("resize", () => logSize());\nwindow.removeEventListener("resize", () => logSize()); // does NOTHING!',
        right: 'function handleResize() { logSize(); }\nwindow.addEventListener("resize", handleResize);\nwindow.removeEventListener("resize", handleResize);',
        language: 'js',
        fix: 'Store the handler reference in a variable/named function, OR pass `{ signal: controller.signal }` and call `controller.abort()`.',
      },
      {
        title: 'Checking only `event.target.matches("button")` in a delegated handler',
        why: 'If a button holds an icon `<span>` or `<svg>`, clicking the icon makes `event.target` the icon rather than the button — so `matches("button")` returns `false`.',
        wrong: 'list.addEventListener("click", (e) => {\n  if (e.target.matches("button.delete")) removeRow(e.target);\n});',
        right: 'list.addEventListener("click", (e) => {\n  if (!(e.target instanceof Element)) return;\n  const btn = e.target.closest("button.delete");\n  if (!btn || !list.contains(btn)) return;\n  removeRow(btn);\n});',
        language: 'js',
        fix: 'Use `closest(selector)` to climb from nested icons up to the action button, then verify `parent.contains(btn)`.',
      },
      {
        title: 'Calling the handler immediately when registering `addEventListener`',
        why: 'Adding parentheses `handleClick()` executes the function right away during setup and registers its return value (`undefined`) as the listener.',
        wrong: 'btn.addEventListener("click", handleClick()); // runs on load!',
        right: 'btn.addEventListener("click", handleClick); // waits for click',
        language: 'js',
        fix: 'Pass the function reference without `()` (or wrap arguments in an arrow callback: `() => deleteItem(id)`).',
      },
    ],
    recap: [
      'Register interactions with `addEventListener(type, fn)` (no `()`!) and cancel built-in behaviors like form reloads with `event.preventDefault()`.',
      'Events travel in three phases: capture (down), target (at the clicked node), and bubble (up, the default).',
      '`event.target` is the innermost clicked element; `event.currentTarget` is the element whose listener is currently running.',
      'Event delegation puts one listener on a stable parent, using `closest()` (handles nested icons) + `contains()` (verifies ownership) so dynamic rows work automatically.',
      'Clean up listeners with a stored function reference in `removeEventListener` or detach groups at once with `AbortController` `{ signal }`.',
    ],
    tasks: [
      {
        title: 'Add Delegated Filter Tabs & Delete Buttons',
        prompt: 'Extend your Day 24 task list page with a single delegated click listener supporting both toggling `"is-done"` and deleting rows — even rows added dynamically afterward.',
        steps: [
          'Give each task `<li>` a `data-task-id` plus two buttons: `data-action="toggle"` and `data-action="delete"`, putting an emoji or `<span>` icon inside the delete button.',
          'Attach ONE `click` listener to `#task-list` using `event.target instanceof Element`, `closest("button[data-action]")`, and `list.contains(btn)`.',
          'Add a `"New Task"` form with `event.preventDefault()` that appends fresh rows via `createElement` + `textContent`.',
          'Verify clicking right on the inner `<span>` icon inside a newly created row\'s delete button still deletes that row cleanly.',
        ],
        expected: 'Newly added tasks respond immediately to both toggle and delete (including clicks on inner icon spans), with zero extra listeners attached per row.',
        reference: {
          label: 'delegated-list.js — Sample handler',
          language: 'js',
          source: 'list.addEventListener("click", (event) => {\n  if (!(event.target instanceof Element)) return;\n  const btn = event.target.closest("button[data-action]");\n  if (!btn || !list.contains(btn)) return;\n  const row = btn.closest("li[data-task-id]");\n  if (!row || !list.contains(row)) return;\n\n  if (btn.dataset.action === "toggle") row.classList.toggle("is-done");\n  if (btn.dataset.action === "delete") row.remove();\n});',
          note: 'Notice that `list.children` can grow to hundreds of rows while the total number of `click` listeners stays `1`.',
        },
      },
      {
        title: 'Practice `AbortController` Cleanup',
        prompt: 'Wire two listeners (a button click and a `window` `keydown` checking `e.key === "Escape"`) sharing one `AbortController`, plus a `"Disable"` button that aborts both.',
        steps: [
          'Create `const controller = new AbortController();`.',
          'Pass `{ signal: controller.signal }` to both the test button click listener and the `keydown` listener.',
          'Wire a `"Disable"` button calling `controller.abort()`, then verify neither listener logs anymore.',
        ],
        expected: 'Both listeners log before clicking `"Disable"`, and both stop firing immediately after `controller.abort()`.',
      },
    ],
    questions: [
      {
        question: 'A `<span>` icon sits inside `<button id="buy">`, which sits inside `<div id="card">`. A click listener on `#card` runs in the bubble phase when the user clicks the `<span>`. What are `event.target` and `event.currentTarget`?',
        options: [
          '`target` is `#card`, `currentTarget` is `#buy`',
          '`target` is `<span>`, `currentTarget` is `#card`',
          '`target` is `#buy`, `currentTarget` is `<span>`',
          'Both are `#card`',
        ],
        correct: 1,
        explanation: '`event.target` stays the innermost element actually clicked (`<span>`), while `event.currentTarget` is the element whose listener is currently executing (`#card`).',
      },
      {
        question: 'Why does `btn.removeEventListener("click", () => save())` fail to remove an earlier `btn.addEventListener("click", () => save())`?',
        options: [
          '`click` listeners cannot be removed once added.',
          'Each arrow expression creates a distinct function reference, so `removeEventListener` does not match the original listener.',
          '`removeEventListener` only works in the capture phase.',
          '`save()` must return `true`.',
        ],
        correct: 1,
        explanation: '`removeEventListener` matches by exact function reference identity. Store the handler in a variable/named function, or use `AbortController` with `{ signal }`.',
      },
      {
        question: 'In event delegation on `<ul id="list">`, why pair `event.target.closest("button[data-action]")` with `list.contains(btn)`?',
        options: [
          '`closest()` handles clicks on child icons inside the button, and `contains()` confirms the button actually belongs inside `#list`.',
          '`closest()` disables bubbling, and `contains()` deletes the button.',
          '`contains()` prevents XSS inside button text.',
          'Browsers throw a `TypeError` unless `contains()` is called before `dataset`.',
        ],
        correct: 0,
        explanation: '`closest()` climbs past inner icons/spans to find the enclosing action button, and `list.contains(btn)` ensures you do not accidentally react to an ancestor button outside `#list`.',
      },
    ],
    xray: 'dom',
    xrayNote: 'Watch a click ripple downward through capture, hit `event.target`, and bubble back up to a single delegated listener on the parent element.',
    nextPreview: 'You have completed Phase 2A! On Day 26, you will step into asynchronous JavaScript — timers, the event loop, Promises, `async / await`, and fetching live data over HTTP.',
  },
]

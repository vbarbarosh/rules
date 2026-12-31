The main goal of this file is to define the general coding style for this
project, so all JavaScript code follows the same conventions.

## **Project JavaScript Coding Style**

* Use **`function name(...)` declarations** for all top-level and nested named functions outside class bodies

    * A top-level function declaration puts its opening brace on the next line:
      ```js
      function main()
      {
          // ...
      }
      ```
    * A function declared inside another function keeps its opening brace on the declaration line:
      ```js
      function main()
      {
          function limit_print(limit) {
              // ...
          }
      }
      ```
    * Function expressions and callbacks also keep the opening brace on the declaration line
    * An empty function expression or arrow is a no-op, as `ignore` is: its body is `{}` on one line, never split over two. A function declaration and a method keep their braces on lines of their own; a body holding only a comment is not empty:
      ```js
      // BAD
      params.update = params.update || function () {
      };

      // GOOD
      params.update = params.update || function () {};
      ```
    * An empty function is never given to `.catch()`, not even with a comment in it: a failure thrown away on purpose is written `promise.catch(ignore)`, with `ignore` of `@vbarbarosh/node-helpers/src/ignore`, whose name says that it is meant:
      ```js
      // BAD
      promise.catch(() => {});

      // GOOD
      promise.catch(ignore);
      ```
    * Do **not** use arrow functions for non-trivial logic
    * Arrow functions allowed **only** for tiny callbacks (`v => v.uid`)
    * Options-style methods always use function expressions, including return-only methods; tiny callback and value-factory arrows keep their own scope
    * A callback whose body is only `return <expression>`, and whose arrow fits on one line, is written as that arrow; `function` stays for a callback that does more, or that needs `this` or `arguments`:
      ```js
      // BAD
      const text_items = items.filter(function (item) {
          return item_text(item) === text;
      });

      // GOOD
      const text_items = items.filter(v => item_text(v) === text);
      ```
    * A lone value or event parameter in an arrow is `v`; an error parameter is `e`
    * Value arrows use `v`; `vv` only when `v` is already taken where the arrow stands, `vvv` only when `vv` is. An arrow with no parameter, an error arrow or a parameter with another name takes nothing (`expect.poll(() => page.evaluate(() => items.filter(v => v.ok)))`, `promise.catch(e => report(e, items.map(v => v.uid)))`). A parameter the arrow does not use is not declared: `promise.catch(() => items.map(v => v.uid))`, not `e => …` (arrows only; a regular function may)
    * Error arrows include promise rejection handlers and EventEmitter `error` listeners: `promise.catch(e => report(e))`, `server.on('error', e => report(e))`
    * A DOM event is a value even when its type is `error`: `el.addEventListener('error', v => report(v))`
    * Error callback names stay `e` / `error` at every depth; regular DOM event handlers use `function (event)`. Only nested catch bindings use `error2`, `error3`
    * With several parameters, choose names for their roles; the first parameter of an error handler still follows the error naming rule
    * A lone value parameter and an error handler’s first parameter are taken whole, not destructured; see [error names](drafts/var_names_error.md) and [nested handlers](drafts/var_names_event.md)

* **One public value per library module**

    * Library modules export one public value — a function, class, configuration or data — with `module.exports = <name>;` at file end; declare the value above and name the file after it
    * An executable script uses `main` as its entry function and does not export
    * Hand `main` to `cli` with `cli(main);` immediately after `require` statements and all global initialization
    * Never call `main()` directly in a node executable; `cli` owns the process contract (see [drafts/cli_main.md](drafts/cli_main.md)). A browser page script calls `main();` (MP-10)
    * `main` is the executable-entry exception to domain-first function naming
    * Do not combine a library export and executable invocation in the same file
    * Executable skeleton:
      ```js
      const cli = require('@vbarbarosh/node-helpers/src/cli');

      const REPORT_LIMIT = 31;
      cli(main);

      function main()
      {
          report_print();
      }

      function report_print()
      {
          // ...
      }
      ```

* Prefer **imperative control flow**

    * Prefer `for (const item of items)` when possible
    * Use indexed loops when the index is needed
    * Do **not** use `do { ... } while (...)`; use `while (...) { ... }` or `for (...) { ... }`
    * `reduce`, deep chaining, and functional pipelines are **allowed only if the entire expression fits on a single line**

* **Early returns for guards**

    * Validate inputs immediately
    * Return `null` / empty values explicitly

* Use **plain data structures**

    * `Set`, `Map`, or plain `{}` for lookups
    * No prototypes, no mutation via shared state; a module may own its own state, a singleton over its data written only by its functions — shared means across modules

* **Local helpers are allowed**

    * Define helpers after the public entry function and before a library's final export
    * Helpers must be named functions (not inline lambdas)

* **Domain-first naming**

    * Functions and files follow `items_*`, `item_*`, or domain nouns
    * Avoid generic names (`process`, `handle`, `util`)
    * `main` is reserved for the entry function of an executable script
    * The verb-first families are the exceptions to domain-first naming: `main`, `format_*`, `render_*`, `export_*`, `is_*`, `refresh_*`, `click_*`, `emit_*`, `check_*` (MP-40), `make_*` (MP-53), `assert_*` (MP-99), `compute_*` (MP-105), and the steps of a script (`build_glossaries_html()`)
    * A step is a function `main()` calls once per part of the work, in order; a verb-first name that is not a step is renamed when next touched

* **Comments explain intent or policy only**

    * No comments for obvious mechanics
    * One exception: the route comment above a route function (`// GET /file/<name>`)
    * Multi-line comments used for rules, invariants, or guarantees

* Prefer **explicit temporaries**

    * Use intermediate variables instead of nested expressions
    * Favor clarity over terseness

* **Blank lines mark phase changes**

    * Keep setup adjacent to the loop, condition, or call that immediately uses it
    * Do not separate tightly coupled setup and use merely because the statement type changes
    * A blank line starts a new paragraph, as in a text: statements that belong to one thought stand together
    * Add one only when the following statement begins an independent conceptual step
    * One more place takes one, by its own entry below: between a `let` and a `const` run

* **Top-level functions stand one blank line apart**

    * Each function declared at module level is followed by one blank line before the next one
    * Example:

      ```
      // BAD
      function sync_settings()
      {
          sync_view_button();
      }
      function toggle_sound()
      {
          muted = !muted;
      }

      // GOOD
      function sync_settings()
      {
          sync_view_button();
      }

      function toggle_sound()
      {
          muted = !muted;
      }
      ```

* **Line breaks must expose structure**

    * Keep an expression on one line when it fits on one line
    * Do not split an assignment after `=` when its right-hand side is a single function call
    * Break a statement only when its size or nested structure makes the break necessary

* **No dangling arguments**

    * Only the last argument of a call may span several lines; every argument before it fits on one line
    * Nothing follows a multi-line argument: no further argument after `}`, no chained call after `})`
    * A function that would leave arguments dangling gets a name: declare it inside the caller and pass the name, so the call fits on one line
    * A chained call after a multi-line callback becomes a variable, and the next step works on that variable
    * Example:

      ```
      // BAD
      const families = await page.evaluate(function (text) {
          return window.app.app.canvas.items.filter(function (item) {
              return item_text(item) === text;
          }).map(v => v.font_family);
      }, text);

      // GOOD
      const families = await page.evaluate(find_families, text);
      expect(families.length).toBe(1);
      return families[0];
      function find_families(text) {
          const text_items = window.app.app.canvas.items.filter(v => item_text(v) === text);
          return text_items.map(v => v.font_family);
      }
      ```

* **Parentheses expose precedence**

    * In a logical expression (`&&`, `||`, `??`) and in the condition of a ternary, an operand that carries an operator of its own is wrapped in parentheses
    * A simple operand stays bare: an identifier, member access, call, template literal or unary negation — the line VUE-06 draws for directive values
    * A chain of one logical operator is one expression: `a && b && c` stays bare
    * A ternary given whole — a value, an argument, a return — stays bare: it is wrapped only as an operand of another operator, where precedence needs it
    * A Vue directive keeps its parentheses: VUE-06 wraps a compound directive value, a ternary included
    * Only a directive: a condition moved out of a `v-if` into a computed or a method loses its parentheses
    * Example:

      ```
      // BAD
      return this.dev.is_ai_chat_dev || i === this.messages.length - 1;
      return (!this.is_iframe_ready && !this.is_iframe_gone);
      const pressed = button.dataset.set === theme ? 'true' : 'false';
      api_showcases_create: (location.search.includes('showcase=api') ? '/api/v1/showcases/insupdel' : null),

      // GOOD
      return this.dev.is_ai_chat_dev || (i === this.messages.length - 1);
      return !this.is_iframe_ready && !this.is_iframe_gone;
      const pressed = (button.dataset.set === theme) ? 'true' : 'false';
      api_showcases_create: location.search.includes('showcase=api') ? '/api/v1/showcases/insupdel' : null,
      ```

* **A long `&&` chain in a `return` breaks before each `&&`**

    * A `return` of `&&` too long for one line puts each operand on a line of its own; one that fits stays on one line
    * The first operand stays after `return`; each next one opens its line with `&&`, one level deeper: the conditions it returns read as a list, one a line
    * Never two operands on one line, never an `&&` left at the end of a line
    * An operand in parentheses stays whole on its line, whatever it holds
    * `||` and `??` alike; the same in PHP and in JavaScript
    * A `return` only: an `if (` condition or an assignment is not covered by it
    * Example:

      ```
      // BAD
      return $this->is_cancel_requested && $this->period_end_at && $this->period_end_at->gt(now());

      // GOOD
      return $this->is_cancel_requested
          && $this->period_end_at
          && $this->period_end_at->gt(now());
      ```

* **One variable per declaration**

    * Each variable gets its own `const` or `let` statement; a declaration never lists several variables separated by commas
    * The header of an indexed loop is the exception: `for (let i = 0, end = items.length; i < end; ++i)`
    * Example:

      ```
      // BAD
      const osc = c.createOscillator(),
          gain = c.createGain(),
          nodes = [osc, gain];

      // GOOD
      const osc = c.createOscillator();
      const gain = c.createGain();
      const nodes = [osc, gain];
      ```

* **`let` and `const` apart**

    * A run of declarations, lines with no blank line between them, holds only `let` or only `const`
    * When a block needs both, they are two runs with one blank line between, the `let` run first
    * The `const` run comes first only when a `let` needs a value a `const` above it declares
    * That blank line is allowed besides a phase change
    * Example:

      ```
      // BAD
      const LIMIT = 10;
      let canvas = null;
      const cache = new Map();

      // GOOD
      let canvas = null;

      const LIMIT = 10;
      const cache = new Map();
      ```

* **A blank line above a comment goes by the meaning**

    * It starts a new paragraph there as anywhere; a comment alone is no reason for one
    * One stands above a comment that begins something new: the next step, the work after its checks
    * None above a comment that goes on with the statement above: the next field of the same object, the next change of the same value, a loop right under its setup
    * No check reads the meaning: read the lines as a text, and ask whether a new paragraph begins
    * Example:

      ```
      // BAD
      if (is_asked) {
          session.code_id = id;

          // It opens one action alone,
          // the one its mail names.
          session.code_action = action;

          // Last: a code not kept opens nothing.
          await mail_send(email, id);
      }

      // GOOD
      if (is_asked) {
          session.code_id = id;
          // It opens one action alone,
          // the one its mail names.
          session.code_action = action;

          // Last: a code not kept opens nothing.
          await mail_send(email, id);
      }
      ```

* **Do not glue strings**

    * A string is not built from parts: a phrase, a path or a message is written whole
    * Only when a value has to go inside it and nothing else will do, the string is built, and then as a template literal; `+` never joins a string to a value
    * Plain quotes stay for a one-line string with nothing to interpolate; a string that spans lines is a template literal
    * Example:

      ```
      // BAD
      sprite_draw_box('weapons/turret-' + weapon.id, weapon.color, box);

      // GOOD
      sprite_draw_box(`weapons/turret-${weapon.id}`, weapon.color, box);
      ```

* **`plural()` takes the whole sentence**

    * Each form is a whole phrase, usually a sentence, `#` where the number goes
    * The call's result is returned or assigned as it is, never a part of a longer string: no `${plural(…)}`
    * The same in PHP; in JavaScript the helper is `plural` of `@vbarbarosh/node-helpers`
    * Example:

      ```
      // BAD
      throw new Error(`The editor holds ${n} step${n === 1 ? '' : 's'} back; ${steps} is past them`);
      throw new Error(`The editor holds ${plural(n, '# step', '# steps')} back; ${steps} is past them`);

      // GOOD
      const label = plural(files.length, '# file selected', '# files selected');
      throw new Error(plural(ctx.steps_back(),
          `The editor holds # step back; ${steps} is past it`,
          `The editor holds # steps back; ${steps} is past them`,
          `The editor holds no step back; ${steps} is past it`));
      ```

* **No implicit magic**

    * No hidden side effects
    * No reliance on execution order side effects; the one visible exception is side-effect imports, which sit at the very top of the file in the order they run (see `drafts/imports_sorted.md`)

* **CommonJS in this repository and in node scripts**

    * This repository's own code and node scripts use `const <name> = require('<module>');`, never `import` or `export`
    * Elsewhere the rules cover both module systems (see [drafts/one_export_per_file.md](drafts/one_export_per_file.md))

* **Return variable naming**

    * A variable the function builds and returns unchanged — `return out;`, exactly — **MUST be named `out`**
    * A parameter, a loop variable or an outer value returned unchanged keeps its own name: `return user;`
    * A value joined, stringified or otherwise transformed on its way out is named by what it is: `return lines.join('\n');` (see [drafts/return_out.md](drafts/return_out.md))
    * Returning **literals or expressions** directly is allowed
    * Early guard returns may return literals (`null`, `false`, `[]`, `{}`)
    * `const out = {...}; return out;` should be rewritten as `return {...};`

* **File structure order**

    * An executable script may start with a shebang; nothing may precede it
    * `require` statements must follow, sorted as plain text lines in byte order — vim's `:sort`, or `LC_ALL=C sort` (see [drafts/imports_sorted.md](drafts/imports_sorted.md))
    * File-level constants and variables must follow `require` statements
    * An executable script must call `cli(main);` immediately after all global initialization
    * When the public value is a function, it must be the first function in the file
    * Private helper functions must be defined after the public entry declaration
    * In an executable script, the first function declaration must be `function main()`
    * No executable code other than `cli(main);` may appear before the public entry function — no module-level `if`, `for` or `while`; an executable's setup happens in `main`
    * A library module ends with `module.exports = public_value;`; executable scripts export nothing, and tool-shaped files follow the tool

> Library order = `requires → constants → public entry → helpers → module.exports`
>
> Executable order = `shebang → requires → globals → cli(main); → function main() → helpers`

* **Braces, layout, and indentation**

    * The construction-by-construction catalog: [drafts/formatting_blocks.md](drafts/formatting_blocks.md)
    * A top-level function declaration puts `{` on the next line
    * Nested function declarations, function expressions, callbacks, and control-flow statements keep `{` on the declaration line
    * Always use braces for `if`, `else`, `for`, `while`, etc. (no single-line bodies)
    * `else` **must start on a new line**:
      ```
      if (cond) {
          ...
      }
      else {
          ...
      }
      ```
    * `switch` and `case` must be aligned at the same indentation level
    * Indentation is **exactly 4 spaces** (no tabs)

* **Object construction**

    * Keep a short object literal on one line when it fits; multiple fields alone do not require a line break
    * When size or nested structure requires a multi-line object, put one field per line and include a trailing comma
    * Prefer explicitly listing **only the required fields** when constructing objects
    * Avoid spreading full objects when only a subset is needed
    * The fields of a record keep one order, ids, uids, the rest, dates, and its ids stay on the backend: see [a record's fields](drafts/record_fields.md)
    * Example:

      ```
      // BAD
      {...item, index}
  
      // GOOD
      {uid: item.uid, parent_uid: item.parent_uid, index}
      ```
    * A single-line object or array literal has no space inside its braces or brackets — a standalone literal, a nested one, or one row of a list:

      ```
      // BAD
      const RANGE_UNITS = { s: 1, m: 60, h: 3600, d: 86400, w: 604800 };
      text: { type: String, default: '' },
      { value: 'today', label: 'Today' },
      const LABELS_OPEN_BY_DEFAULT = [ 'remote', 'host', 'service' ];

      // GOOD
      const RANGE_UNITS = {s: 1, m: 60, h: 3600, d: 86400, w: 604800};
      text: {type: String, default: ''},
      {value: 'today', label: 'Today'},
      const LABELS_OPEN_BY_DEFAULT = ['remote', 'host', 'service'];
      ```

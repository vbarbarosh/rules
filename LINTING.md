# Linting the rulebook

This repository is also a reusable ESLint plugin. It checks JavaScript, Vue
2/3 single-file components, CSS/SCSS/indented Sass, and the inline scripts
and styles of HTML pages; the transition and `@include` checks run on SCSS
and Sass only, where the mixins live. It
follows the whole-line import sorting rule in `drafts/imports_sorted.md`,
part of the brace catalog in `drafts/formatting_blocks.md` (the rest is
under Scope), and the class conventions in `drafts/css_classes.md`.

## Run it

Requires Node 22.13+ and ESLint 9.39 or 10. The checked-in development setup
uses ESLint 10.

```sh
bin/configure
npm run check
```

`bin/configure` is the setup command for a fresh checkout and after `git
pull`.  It installs the locked dependencies, including development tools, and
works from any working directory.

`npm run check` lints the implementation and runs the rule and integration
tests. The old naming demos and documentation examples are not included:
some intentionally demonstrate invalid or superseded conventions. It also runs
`bin/build`, which renders `docs/rules.html`, `docs/animations.html`,
`docs/system.html` and `docs/errors.html` from their Markdown, `docs/glossaries.html` from `glossaries/*.md` and
`docs/agents.html`, `docs/diagrams.html`, `docs/apis.html`,
`docs/ontologies.html` and `docs/audits.html` from `agents/*.md`,
`diagrams/*.md`, `apis/*.md`, `ontologies/*.md` and `audits/*.md`, each through its `docs/*.template.html`, and fails when a page differs from the committed one:
edit the markdown or the template, never the page, then run `bin/build`.

To check an application using this checkout, run ESLint from the application's
directory. This uses the new configuration without changing its existing setup:

```sh
cd /path/to/project
/app/node_modules/.bin/eslint --config /app/eslint.projects.config.js "src/**/*.{js,vue,css,scss,sass,html}"
```

Replace `/app` with the path to this checkout when using it elsewhere. Pass
individual files for an incremental rollout. Existing violations are errors;
these commands do not rewrite application files.

## The rules of a change, and the review

`bin/build` also writes `docs/rules.jsonld`: every rule of the three
indexes as a graph, a node for each group and each rule, linked to its
group, its source and its pictures, its example as plain text. A group
names the files its rules apply to, the `For` column of `docs/rules.md`;
each check names the codes it checks, the plugin's in `meta.docs.codes`,
ESLint's own in `src/codes_by_check.js`.

```sh
bin/rules-for src/table.vue        # the rules of a file, as Markdown
bin/rules-for COMMIT_EDITMSG       # the rules of a commit message
bin/rules-for --unchecked          # the rules no check checks
```

`bin/review` is the step before a commit. Run in a project's folder, it
takes the diff against `HEAD`, new files included, or the one its
arguments give `git diff` (`--cached`, `HEAD~1`), and prints one Markdown
brief: what the preset finds on the lines the diff adds, read in the text
of the diff's right side (for `--cached` the staged one), each finding
with the codes of its check, a file that does not parse wherever it
stops, and the changed files the preset did not read; the rules of the
changed files and of the commit message; then the diff. The checks for
added lines alone (`comment-blank-line`) are on here, and off in `lint`,
which reads whole files. Whoever commits, an agent above all, reads the
diff against each rule no check checks and names every finding by its
code:

```sh
cd /path/to/project
/app/bin/review
```

## Run it with npx

The package ships one executable, `lint`. It takes files or directories,
builds the configuration from the environment, and exits non-zero when any
error is reported, or when a path it was given is not checked — ignored by
the preset or by git, or matched by no configuration:

```sh
PREFIXES=vb- npx --allow-git=all vbarbarosh/rules resources/
```

`PREFIXES` is a comma- or space-separated list that replaces the default
`app_prefixes`. The first prefix also names the transition mixin, so
`PREFIXES=vb-` expects `@include vb-transition(...)`. Paths may lie outside
the working directory. `lint` takes no options; there is no `--fix`.

`CHECKS`, a list written the same way, names the checks to run, as the
report prints them; the others stay off. A project whose older code does
not pass every check yet starts with those it does pass, and adds one more
each time its older places are corrected:

```sh
CHECKS=rules/operator-spacing,curly npx --allow-git=all vbarbarosh/rules src/
```

A name that is no check stops the lint, and so does a list with no name in
it. Styles that do not parse are reported by `rules/style-rule-format`:
without it the other checks of styles pass a stylesheet they could not read.

npx installs the package from GitHub, which takes `--allow-git=all`: without
it npm 12 fetches nothing from git and stops with `EALLOWGIT`. The same
command runs on npm 10 and 11, some of which warn that they do not know the
flag. The narrower `--allow-git=root` stops npm 11.9 to 11.12 with the same
error. The flag stands before the package's name; what follows the name goes
to `lint`.

The command above takes the linter as it stands on GitHub that day. A project
that keeps to one commit of it names the commit's archive instead:

```sh
npx --allow-remote=all https://github.com/vbarbarosh/rules/archive/<commit>.tar.gz resources/
```

`--allow-remote=all` does for an address what `--allow-git=all` does for git:
without it npm 12 stops with `EALLOWREMOTE`. `vbarbarosh/rules#<commit>` is
shorter, but npm 10, which comes with Node 22, stops on a full commit there:
"GitFetcher requires an Arborist constructor to pack a tarball".

What git ignores is not linted. In each target's repository, whatever its
`.gitignore` files at any depth, `.git/info/exclude` and the global
excludes file keep out of git (a downloaded SDK, build output) is skipped,
as `git ls-files --others --ignored --exclude-standard` lists it. A file
git tracks is linted even where a pattern names it, and a path outside any
repository is linted whole.

A node script with no extension, as many of `bin/` are, is found by its
first line: with `#!/usr/bin/env node`, `#!/usr/bin/node` or the like it
gets the rules of a `.js` file, from `lint` and from the preset alike. A
script of another language is left alone.

To try a local checkout instead of GitHub's, point npx at a tarball made with
`npm pack`, which needs no flag:

```sh
PREFIXES=vb- npx --package=/path/to/vbarbarosh-rules-0.1.0.tgz lint resources/
```

## Install in another project

```sh
npm install --save-dev eslint@^10 /path/to/rules
```

Create `eslint.config.cjs`:

```js
const make_rules_config = require('@vbarbarosh/rules/config');

module.exports = make_rules_config();
```

The factory returns a flat configuration array. JavaScript defaults to ES
modules; `.cjs` uses CommonJS. Both import forms are supported by the sorting
rule. For CommonJS files, `.js` or with no extension, append a language
override:

```js
const make_rules_config = require('@vbarbarosh/rules/config');

module.exports = [
    ...make_rules_config(),
    {files: ['bin/**'], languageOptions: {sourceType: 'commonjs'}},
];
```

The plugin can also be loaded directly with
`require('@vbarbarosh/rules')` to select individual rules.
Use a separate flat configuration when an older application still relies on
legacy ESLint configuration; that configuration is not automatically merged.

## Checks

| Rule (`rules/` prefix) | What it enforces |
| --- | --- |
| `imports-sorted` | First statements, one statement per line, no internal comments/blank lines, full source lines compared as UTF-8 bytes. Up to three blocks, one blank line between them: side-effect imports (`import './x'`, bare `require('x')`) first, kept in the order they run; then the sorted default imports; then, optionally set apart, the sorted named imports (`import {a, b}`, `const {a, b} = require(...)`). Handles `import`, bare `require`, assigned and destructured `require`, and `require(...).member`. |
| `name-grammar` | The naming grammar as a model: a snake_case name is taken apart into the words before its marker, the marker and the words after it, and the marker gives its kind. A bare `_by_` name is a map and `_sorted_by_` the same list reordered: data, never called (NAME-03, NAME-05), never a function's name (NAME-02); `_indexed_by_` does not exist (NAME-12); `_grouped_by_` is for an invariant plural alone (NAME-13); `_to_` is no part of a data name (NAME-11). A verb before `by` (`users_filter_by_role`) makes an operation. |
| `block-layout` | Module-level function opening brace on the next line; nested functions/callbacks/control flow on the declaration line; bodies and closing braces on their own lines; `else`, `catch`, `finally` on new lines. An empty function expression is a no-op written `{}` on one line (FMT-32); declarations, methods and a body holding a comment keep the layout above. An arrow's `{}` body is left to `tiny-arrows`. |
| `tiny-arrows` | Direct arrows in literal `methods: {...}` tables (including quoted/static computed `methods` keys) are reported: options-style methods use function expressions, even when return-only. Other arrows with a `{}` body become `function (...) {}`; an empty `() => {}` is a no-op and is laid out as any tiny arrow (FMT-32). Otherwise only single-line expression callbacks and value factories, passed as call arguments or as object property values; any number of parameters (`(a, b, c, d) => a + b + c + d` is fine). A lone value/event parameter is `v`, `vv` only when `v` is already taken in an enclosing scope, `vvv` only when `vv` is (an empty arrow or an error arrow takes nothing), a last parameter it does not use is not declared (`() => run()`, not `e => run()`; arrows only, a regular function may), and is taken whole, not destructured (`v => v.uid`, not `({uid}) => uid`). Error callback parameters are checked only by `error-name`; arrow shape is still checked here. Named helpers use function declarations. Generic object-property roles, separately constructed method tables and shorthand-method syntax are not inferred by this check. |
| `error-name` | Error callback parameters use `e` in arrows and `error` in regular functions at every depth. Catch bindings use `error`, then `error2` / `error3` inside enclosing catches; see [nested names](drafts/var_names_event.md). Checks the first parameter of inline `.catch` callbacks, second-argument `.then` callbacks, and EventEmitter `error` listeners (`on`, `once`, `addListener`, `prependListener`, `prependOnceListener`). The parameter is taken whole; omitted parameters and optional catch bindings are valid. DOM `addEventListener` callbacks receive events, so their one-parameter arrows use `v`. |
| `catch-ignore` | An empty function given to `.catch()` is reported, an arrow or a `function`, whatever its parameters, with a comment in it or not: a failure thrown away on purpose is written `promise.catch(ignore)`, with `ignore` of `@vbarbarosh/node-helpers/src/ignore` (FMT-32). `block-layout` and `tiny-arrows` leave such a function to this check. Valid are an empty function given to anything else, a listener, a default or the second argument of `.then`, and a `catch {}` block (FLOW-08). |
| `async-awaited` | An async call is awaited (FLOW-17): a call on a line of its own is reported when the same file writes that function as `async`, `save();`, or that method of the component, `this.save();`, `_this.save();`. Left alone are a promise returned, kept or given `.catch(ignore)`, a call at the module's level, where no function can be made `async`, and a function whose promise the file does not show: an imported one, one that returns a promise without being `async`. |
| `return-out` | Return expressions directly instead of `const out = ...; return out;` (also checks other const names). Arrays, objects and `new` results accumulated across statements use `out`. A returned parameter, loop variable or outer-scope value keeps its name (VAR-02). A local `out` is returned only as `return out;`: one returned transformed or on a condition (`return out.join()`, `return x ? y : out`), or never returned, is reported (VAR-13). What a nested function returns, a getter's or a callback's, is its own and does not count. |
| `operator-spacing` | Tight `*`, `/`, `**`; spaces around other binary/logical/assignment operators, in a script and in the expressions of a Vue template. Preserves comments and necessary separation before a regex literal. |
| `vocabulary` | The words of `glossaries/vocabulary.md`, read from that file: a function's name never starts with a word not used (`process`, `handle`, `util`, NAME-17), a variable or a parameter is never a name not used (`err`, `ex`, `t0`, VAR-06, VAR-07, VAR-15), and two names of one scope, alike but for one word, never make a pair not used (`begin`/`finish`, `start`/`end`, CORE-04). A word is a part of a snake_case or camelCase name. Catch bindings and error callbacks are left to `error-name`; an import keeps its library's name. |
| `comment-blank-line` | Inside a block (a function's body, a branch, a loop, a `case`), a comment on the line right under a statement gets a blank line above it (FMT-38). None above a comment that opens its block or goes on from another one, one lined up under a comment at the end of the line above included. Left alone are a comment at the module's level, which is no block, and one between the items of a literal or inside one statement, such as above its `else`. For added lines alone: `bin/review` turns it on, `lint` leaves it off. |
| `vue-handler-return` | A method that `v-on` names in the template, `v-on:click="click_save"`, `click_row(row)`, `v => pick(v)` or `is_open ? close() : open()`, has no `return` with a value (VUE-27). A bare `return;`, and what a function inside the method returns, are fine. A listener added by `addEventListener` or a render function is not read. |
| `vue-public-method` | A component never calls its own public method (VUE-26): a method of `methods` with two underscores inside its name, `card_body__refresh`, is reported wherever the same component names it, `this.card_body__refresh()`, `_this.card_body__refresh`, `v-on:click="card_body__refresh"` or a watcher's `'card_body__refresh'`. A call on another component, `this.$refs.body.card_body__refresh()`, is fine, also when it is one of the same kind, as in a tree. Whether the prefix is the component's own name is not checked. |
| `vue-class-order` | Layout → spacing → sizing → decoration → typography → app prefixes → local classes. `ph*` before `pv*`; `fs*` and `fw*` before `lh*`. CSS-10 then puts alignment and `nowrap`; that part is not checked. Multiple local classes form the final group. Item classes (`fluid`, `grow`, `shrink`, `flex-fluid`, `flex-noshrink`, ...) lead, with position and display. Families come from the smcss 0.10.0 registry; `x*` resets and any class outside the registry are left unconstrained. |
| `vue-layout-classes` | `gap*` closes the layout group: the flex/grid/split container, then its `flex-*` modifiers, then gap; `grid*` and `flex*` layout classes never share an element; no `mg*`/`mi*` on flex/grid containers; correct fluid/grow/shrink family under a known parent. |
| `vue-hashtag-syntax` | Exact source forms supported by the existing hashtag loader; catches unsupported quoting, spaces around `=`, unsupported attributes and JS strings. |
| `vue-local-class-style` | Each statically known `#-*` template class or supported JS selector has a nonempty style selector in the same component. Style coverage failures (external, unsupported or interpolated styles) are errors once a `#-*` class asks to be verified; a block that does not parse is reported by `style-rule-format`. |
| `style-rule-format` | CSS-12 and CSS-13 in every style file: standalone CSS, SCSS and Sass, Vue `<style>` blocks and a page's `<style>`. A selector list puts each selector on its own line, the comma closing it; commas inside `:is(...)`, attributes and strings do not count. Rules, at-rule blocks and comments after a closing brace stand one blank line from it, never none or two; a comment that leads a rule takes the blank line. Keyframe steps (`0%, 100%`) and an `@else` after its `@if` are left as written. A block that does not parse is an error where its parser stopped: no style rule has checked it. |
| `vue-style-conventions` | `@import` first in a component style block; inside a rule, `@include` first, ahead of the property declarations (`$variables` do not count; root-level includes are free); transition properties through the shared mixins; no `all`. CSS-09 requires the include on the base rule, not on a state; that placement is not checked. |

The preset also enables four-space JS indentation, aligned switch cases,
mandatory braces, function declaration style, a space before the parenthesis
of an anonymous function and none between a name and its parenthesis, no tabs, no `do...while`,
and no `forEach`. Vue scripts use four spaces with one base indent;
`v-bind` and `v-on` use their full spelling, and `v-if`/`v-for` cannot share
an element. A component's options keep VUE-15's order
(`vue/order-in-components`), in a `.vue` file and in JavaScript's
`Vue.component(...)`, `new Vue(...)` and the like; an option VUE-15 does
not list may stand anywhere.

Only whitespace rules and the component option order offer autofixes. The
order's fix leaves an option in place when moving it could change what
runs first; that move is offered as a suggestion. Import order, names and
classes are reported without automatic rewriting. In particular,
reordering `require` calls may change side effects. Run `eslint --fix`
explicitly when desired.

## Vue and the hashtag loader

The two application loaders were compared and directly exercised before this
plugin was written. They replace `#-` with a per-component path hash in:

- double-quoted `class`, `card_class`, and names ending in `-class` / `:class`,
  including `v-bind:class`;
- style occurrences of `.#-`;
- JavaScript occurrences beginning with the exact single-quoted `'.#-` form.

The linter reads the original component. For stylesheet parsing only, it
replaces the hashtag marker with a same-length valid identifier, resolves
selector nesting, and maps names back. It does not execute webpack or depend
on a particular generated hash. Source locations stay in the original file.

CSS uses PostCSS, SCSS uses `postcss-scss`, and indented Sass uses the official
`sass-parser`, pinned because its API is still developing. A same-length
adapter handles its current limitation with percentage keyframe selectors;
keyframes are excluded from class-definition analysis. Comments and declaration strings do not
count as selectors. Empty rules and variable-only rules do not count as
styles. Declarations, includes and extends count. Selector lists, media rules,
multiple style blocks, keyframes, `&:hover`, and `&-suffix` nesting are covered. A class
mentioned only inside `:not(...)` does not count as styled.

## HTML pages

Each inline `<script>` and `<style>` of an `.html` file is linted as a file
of its own kind: a script with the JavaScript rules, a style with the CSS
rules. A script counts when it has no `src` and no `type`, `module` or a
JavaScript type; data scripts (`application/json`, `importmap`), templates
and commented-out elements are skipped. The block's base indent, the
smallest indent of its lines, comes off first: a script indented under its
tag is checked from there, where a Vue script keeps one base indent
(LINT-12). Messages carry the page's own lines and columns, a line named in
a message's text too; no fixes are offered.

## Configuration and limits

```js
const make_rules_config = require('@vbarbarosh/rules/config');

module.exports = make_rules_config({
    app_prefixes: ['app-', 'vb-', 'np-'],
    layout_patterns: ['^(flex-(row|col)|[hv]split|grid)($|[-0-9])'],
    check_dynamic: true,
});
```

- **App prefixes** name the classes that sort after the utilities and the
  transition mixin family: `<prefix>transition`, `-fast`, `-debug`. The first
  prefix is the one the message suggests.
- **Checks:** `checks: ['rules/operator-spacing', 'curly']` keeps those
  alone, as `CHECKS` does for `lint`.
- **Added lines:** `added_lines: true` turns on the checks that older code
  need not pass, `comment-blank-line` for now. It is for a caller that
  reports only the lines a change adds, as `bin/review` does; off by default.
  The comment's own line counts: a statement added right above an older
  comment is left to the reader.
- **Dynamic classes:** literal strings, arrays, object keys, `&&` expressions
  and ternary branches are checked. Unresolved values, spreads, computed keys
  and more than 64 combinations are reported as unverifiable. `check_dynamic:
  false` suppresses that diagnostic but cannot guarantee those values.
- **Class order is checked within each class attribute/binding**, including
  class-like component props. Separate `class` and `v-bind:class` attributes
  are not merged into simulated runtime output. Put a layout and its gap in
  the same value. Parent checks only use layout classes visible in this file;
  component fallthrough and layouts from external CSS are not inferred.
- **Utility categories:** every smcss 0.10.0 class is recognized by its
  family. Item classes (`fluid`, `flex-noshrink`, ...) lead with position and
  display. `x*` resets and classes outside the registry are left
  unconstrained, so a component or vendor class never triggers an ordering
  error. App prefixes and compatible
  layout patterns are configurable.
- **Local definitions:** checks declaration coverage, not actual DOM selector
  matching, CSS specificity, computed styling, or whether a mixin emits CSS.
  Global classes such as `app-shadow` require the application's utility
  registry for existence checking and are not checked for existence here.
- **Sass/build features:** selector interpolation, unsupported syntax, and
  external `<style src>` blocks produce an explicit coverage error. Imported
  partials, Sass mixin expansion, `@extend` evaluation, generated selectors and
  webpack execution are not performed. Selectors inside unexpanded mixin or
  function definitions do not count as component styles. CSS/Sass parse errors cannot pass as
  verified styles. Standalone styles use the same style checks through an
  ESLint processor with original line numbers.
- **Callback naming:** known literal method names are recognized in direct,
  computed-string and optional calls. Only the actual inline callback argument
  is classified. Named handler references, dynamically selected methods,
  arbitrary error-first APIs and parameter types are not inferred. Regular DOM
  event parameter naming (`event`) is documented but not enforced by these rules.
- **Naming grammar:** a name's kind comes from its marker alone, in
  snake_case: a camelCase name is a library's and has none. Whether a
  `_from_` is a lookup (NAME-09), or a `_per_` a rate or a phrase of a
  function's name, is not told; a function a file does not declare is
  known by its name only.
- **Return naming:** construction through arbitrary function calls,
  reassignment or complex data flow is not inferred. The rule is deliberately
  limited to locally initialized arrays, objects and constructor calls.
- **Vocabulary:** names are held to the words of the vocabulary, not to
  what they mean: a function's generic first word, a whole name, a pair
  made of two names of one scope. A method's name and an object's key are
  the shape of an API (FILE-24) and are not checked.
- **Transition policy:** checks declarations and explicit transition includes;
  it does not infer every property that needs animating or prove that every
  interactive state has a transition.
- **Scope:** this is a tested set of mechanical rules, not enforcement of all
  prose in the rulebook. Domain semantics, conceptual phase breaks, API
  contracts, derived-state ownership, full module structure, Vue attribute
  ordering and compound-expression parentheses still need review or further
  rules, and so do FMT-05, FMT-11, FMT-14, FMT-26 and FMT-28 to FMT-31.
  Module-format restrictions remain a consuming project's choice.

The implementation uses CommonJS to match this repository's `FORMATTING.md`.
ESLint's required plugin/config objects and visitor functions follow its API;
other helpers use named functions, snake_case, and one exported helper per file.

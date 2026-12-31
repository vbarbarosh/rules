# The rulebook

The rules of [vbarbarosh/rules](../README.md), document by document. Every rule
is also in [the rule index](rules.html), one row each; the animation rules
are in [their own](animations.html), the rules of a system, still
settling, in [theirs](system.html), and how a program handles its errors
in [Errors](errors.html).

## Everything should look uniform

Explicit rules take priority when writing new code. Follow the surrounding
code only where no explicit rule applies.

Rules develop as the work makes the intended behavior, formatting and style
clearer, so existing code may predate them. A new rule does not require
rewriting that code; it can be refactored separately when there is an
opportunity.

If something isn't explicitly specified, it doesn't mean it's not important.
The naming of files, functions, CSS classes, formatting, and even the order of
attributes are all important and should follow the same systematic approach.
It's just not written down.

## A rule is read by its sense

A rule's words say what is usual; they cannot name every case. Taken to the
letter, they make good code worse: a short line becomes three, a helper's clear
name a longer one, and a comment that explained something is gone (CORE-05).

- **A line like the wrong one in a rule's sample is always wrong,** however
  small: an `if` with no braces, a `+` between strings. Uniform code needs no
  other reason.
- **Any other line that the words seem to catch** is changed only when it
  becomes clearer or safer. When it only gets longer, or just different, it
  stays: a name, a comment or a short call that says what it does.
- **"Never" and "does not exist"** are said of lines like the sample.
- **What the code does on purpose is not changed for a rule.** A mail that may
  fail, with its `catch`, may still fail.

## Rules

- **[Linter setup and coverage](../LINTING.md)** — reusable ESLint rules for JavaScript, Vue classes, and CSS/Sass; run `bin/configure` to prepare the checkout, then `npm run check` to verify the implementation.
- **[docs/rules.html](rules.html) — every rule below but the animations, all 313 of them, in one filterable table; the 16 animation rules are on [animations.html](animations.html)**

### Naming and variables (NAME, VAR, FN)

- [drafts/var_names.md](../drafts/var_names.md) — a variable name states the shape of its data
- [drafts/generic_names.md](../drafts/generic_names.md) — `i`, `v`, `e`, `out` and the other generic names, each with the meaning it is listed with
- [drafts/names_written_whole.md](../drafts/names_written_whole.md) — a name is never glued from strings at run time; a known set is a `match` or a `switch`
- [drafts/naming_markers.md](../drafts/naming_markers.md) — memo: all name markers, collected
- [drafts/for_of.md](../drafts/for_of.md) — prefer `for...of`; `forEach` is used like `map`, with a tiny callback; loop variable is the singular
- [drafts/for_i_end_ii_jj_kk.md](../drafts/for_i_end_ii_jj_kk.md) — cached loop bounds: `end`, `ii`, `jj`, `kk`
- [drafts/return_out.md](../drafts/return_out.md) — the constructed return value is named `out`
- [drafts/refresh.md](../drafts/refresh.md) — `refresh` and `refresh_*` sync local vars with remote data
- [drafts/format_xxx.md](../drafts/format_xxx.md) — `format_*` returns a string for human display
- [drafts/render_xxx.md](../drafts/render_xxx.md) — `render_*` constructs asset content; compare with the neighboring `format_*` rule
- [drafts/var_names_error.md](../drafts/var_names_error.md) — errors use `e` in arrows and `error` in regular handlers
- [drafts/var_names_time0.md](../drafts/var_names_time0.md) — the start time of a measurement is always named `time0`
- [drafts/var_names_event.md](../drafts/var_names_event.md) — events use `v` in arrows and `event` in regular functions; nested handler names
- [drafts/php_references.md](../drafts/php_references.md) — in PHP a variable that holds a reference ends in `_ref` and is unset right after its last use
- [drafts/value_label.md](../drafts/value_label.md) — selectable options are `{value, label}`

### Formatting and files (FMT, FLOW, FILE)

- JavaScript formatting — [specification](../FORMATTING.md) · [visual representation](../formatting.html)
- [drafts/formatting_blocks.md](../drafts/formatting_blocks.md) — brace and layout catalog, construction by construction
- [drafts/imports_sorted.md](../drafts/imports_sorted.md) — the import block is a plain byte-order line sort
- [drafts/clamp_two_bounds.md](../drafts/clamp_two_bounds.md) — in JavaScript a value between two bounds is one `clamp(min, max, value)` call, never `Math.max` and `Math.min` nested by hand
- [drafts/one_null_operator.md](../drafts/one_null_operator.md) — one null operator to an expression, `??`, `?->` or `?.`; with more, an `if` asks once whether the value is there
- [drafts/cleanup_in_finally.md](../drafts/cleanup_in_finally.md) — cleanup goes in `finally`, never in a `catch` that throws the same error again; what belongs to a failure alone stays in `catch`
- [drafts/set_into_array.md](../drafts/set_into_array.md) — in JavaScript a `Set` or a `Map` becomes an array with `Array.from()`, never `[...some_set_var]`; a spread in brackets is for arrays
- [drafts/async_call_awaited.md](../drafts/async_call_awaited.md) — an async call is awaited; on a line of its own it throws its promise away
- [drafts/record_fields.md](../drafts/record_fields.md) — a record's fields in one order: ids, uids, the rest, dates; ids stay on the backend, the frontend gets uids
- [drafts/new_code_placement.md](../drafts/new_code_placement.md) — new code takes its place from its surroundings; a run of `render_*` stays unbroken
- [drafts/php_assert_methods.md](../drafts/php_assert_methods.md) — in a PHP class the `assert_*` methods stand right after the constructor
- [drafts/assert_functions.md](../drafts/assert_functions.md) — an `assert_*` states what is expected, or throws
- [drafts/cli_main.md](../drafts/cli_main.md) — an executable hands `main` to `cli(main)`
- [drafts/endpoint_comment.md](../drafts/endpoint_comment.md) — every route function carries a `METHOD /path (params)` comment
- [drafts/interactions-should-return-only-boolean-flag.md](../drafts/interactions-should-return-only-boolean-flag.md) — modals and popovers act, then return a commit flag; the best practices for [vue-modal](https://github.com/vbarbarosh/vue-modal)
- [drafts/one_export_per_file.md](../drafts/one_export_per_file.md) — a reusable module exports one public value last; executable scripts export nothing

### Projects, scripts and releases (PROJ, REL, GIT)

- Bash scripts — every script starts as a copy of [bin/templ](../bin/templ). Its header, strict mode included, and the `script` / `scriptdir` / `scriptname` lines stay; the colors, the exit message, the temporary directory, `part_print` and the four `echo` lines stay only where the script uses them.
- [drafts/layout.md](../drafts/layout.md) — the fixed directory layout of a project; `bin/` holds its verbs, `data/env` its environment
- [drafts/bin.md](../drafts/bin.md) — the bin/ scripts and their aliases: build `bb`, run `rr`, configure, clean, test `tt`, watch `ww`, release, self-check
- [drafts/README.md](../drafts/README.md) — a README in one order: badges, cover, name, description, website, quick start, docs, license
- [drafts/favicon.md](../drafts/favicon.md) — a favicon in the standard sizes: one drawing, `icon.svg`, and the `.ico`, touch and manifest icons made from it
- [drafts/configure.md](../drafts/configure.md) — `bin/configure` sets up everything, and asks every question up front, `sudo` included
- [drafts/clean.md](../drafts/clean.md) — `bin/clean` leaves a fresh clone, and `data/` as it was; the project's containers and images go, and with `bin/clean --remove-data` also `data/`
- [drafts/script_output.md](../drafts/script_output.md) — every line a script prints shows the time since its start and its part of the work: `[00:04 npm]`
- [drafts/data.md](../drafts/data.md) — `data/` is the project's permanent data; one mount keeps it in docker
- [drafts/stories.md](../drafts/stories.md) — a project has stories in `tests/stories/`: small descriptions of what it must do, a specification by example, each with its test beside it
- [drafts/commits.md](../drafts/commits.md) — a commit title is `scope: description`, lowercase, 72 characters at most
- [packaging/packaging.md](../packaging/packaging.md) — releasing a prebuilt `dist/` with `bin/release`
- [drafts/changelog.md](../drafts/changelog.md) — `CHANGELOG.md` in a project with releases: a line per change its users notice, written in the same commit; `bin/release` puts the version over them

### Logs, CSS and SQL (LOG, CSS, SQL)

- [drafts/css_classes.md](../drafts/css_classes.md) — class attribute order, smcss utilities, what leads a rule block
- [drafts/sql.md](../drafts/sql.md) — a MySQL query is laid out like code: upper-case keywords, top-level clauses on their own lines
- [drafts/logs.md](../drafts/logs.md) — `[time][group_uid][sender] details`, one event per line · [cheatsheet](../drafts/logs-cheatsheet.html)

### UI appearance (UI)

- [drafts/page_header.md](../drafts/page_header.md) — every project page opens with one header: name and version on the left, the links and then the theme switch, always last, on the right
- [drafts/theme_switch.md](../drafts/theme_switch.md) — every new UI carries a light/dark switch; two states, never System

### Writing the rules (DOC)

- [drafts/text_for_a_person.md](../drafts/text_for_a_person.md) — the first rule of writing: a text is for a person, short, compact, to the point, with no filler
- [drafts/audit_note.md](../drafts/audit_note.md) — a full audit goes to `notes/audit-<date>.md`; its register is the issue list
- [drafts/WRITING.md](../drafts/WRITING.md) — author notes and manually approved rules govern the regenerated explanation
- [drafts/gifs.md](../drafts/gifs.md) — a GIF in the docs shows its time and a progress bar, at 30 frames a second
- [drafts/url_ends_bare.md](../drafts/url_ends_bare.md) — a sentence in a Markdown file that ends with a bare URL takes no full stop
- [MANUALLY_APPROVED_RULES.md](../MANUALLY_APPROVED_RULES.md) — durable author-approved decisions, preserved when explanations are rewritten
- [demos/](../demos/) — naming demos; `item_to.js` shows a superseded convention

## UI mechanics

How a screen works: keyboard interaction, choosing an action, updating state,
and keeping the reader's place. See the [UI mechanics group](rules.html#UIM).

- [drafts/scroll_anchoring.md](../drafts/scroll_anchoring.md) — what the reader is looking at never moves when the app changes the page, nor does the control they press; with a test
- [drafts/file_drop.md](../drafts/file_drop.md) — an element that takes files or folders through an input also takes them dropped onto it
- [drafts/no_confirmations.md](../drafts/no_confirmations.md) — trust the user: no "Are you sure?"; the action happens at once and can be undone
- [drafts/optimistic_updates.md](../drafts/optimistic_updates.md) — show local changes immediately over an immutable backend snapshot; confirm, refresh and reconcile, with safe retries
- [drafts/main_search.md](../drafts/main_search.md) — typing outside editable fields focuses the primary search and keeps the first character
- [drafts/default_list_item.md](../drafts/default_list_item.md) — select the first actionable list item by default; Enter acts on it unless the user selects another
- [drafts/dead_controls.md](../drafts/dead_controls.md) — show only what works: a control known to fail is hidden, or disabled with the reason on it
- [drafts/menus.md](../drafts/menus.md) — a menu, a context menu too, only shows the current state and calls functions that already exist; no implementation in it

## Animations

How a screen moves: sections, rows and lists. Each rule has a picture and
a live demo, on a page of its own: [animations.html](animations.html).

- [drafts/animations.md](../drafts/animations.md) — sections slide the way the list goes, depth is left and right, a list change never moves the working row, a header opens and folds
- [drafts/animations.html](../drafts/animations.html) — the live demos, each one alone with `#slide-workspaces`, `#slide-into-row`, `#list-changes` or `#expand-collapse`

## System

How a system is built, research still: the history of actions, a command
above and its records under it; and a system as commands, each run like a
function, a system above calling them; on a page of its own:
[system.html](system.html).

- [drafts/history.md](../drafts/history.md) — three kinds of record per model, each pointing up to its command, two levels always
- [drafts/commands.md](../drafts/commands.md) — a system is its commands first, called from above, never by one another; each drawn, run by hand at any time, seen by its pages, guarding itself

## Errors

How a program handles its errors, on a page of its own:
[errors.html](errors.html).

- [drafts/errors.md](../drafts/errors.md) — one global handler, every error thrown; only a `UserFriendlyError`'s message is returned, any other error at most "error" or "failed"; its message and a `user_friendly_status` hold nothing secret; every error response carries its request's uid

## Vue 2

- [vue2/vue-formatting.md](../vue2/vue-formatting.md) — `v-on`/`v-bind` spelled out; attribute order
- [vue2/vue-globals.md](../vue2/vue-globals.md) — `px`, `render_dom_id`, `emit_input` mixin
- [vue2/vue-input.md](../vue2/vue-input.md) — what every input component must do; `v-model`, or `v-bind:value` with `v-on:input`, never both
- [vue2/vue-form.md](../vue2/vue-form.md) — composing forms
- [vue2/vue-button.md](../vue2/vue-button.md) — one button, one class
- [vue2/vue-slider.md](../vue2/vue-slider.md) — thumb position is `0 .. 100%`
- [vue2/vue-svg-icon.md](../vue2/vue-svg-icon.md) — one `svg-icon-*.vue` per icon, `currentColor`
- [vue2/vue-components.md](../vue2/vue-components.md) — option order; the order of methods; a public method is `<component_name>__<method_name>`, called only by others; `click_*` handlers named after the UI part, returning nothing; a piece shown in two places is a `<kind>-*` component

## Natural Pairs

- construct/destruct
- create/destroy
- open/close
- begin/end
- since/until — begin/end said of time: the bounds of a span, a query, a filter
- start/finish
- first/last
- next/previous
- get/put
- src/dest
- source/destination
- res/rej — allowed abbreviations for Promise executor resolve/reject callbacks
- resolve/reject
- req/res — Express request/response only; elsewhere use request/response
- request/response
- setup/teardown
- push/pull
- enabled/disabled
- import/export

`req/res` abbreviates request/response only in Express handlers. `res/rej`
abbreviates resolve/reject in Promise executors; the full names
`resolve/reject` are also valid.

```js
new Promise((res, rej) => entry.file(res, rej));
```

## Points of View

One task, told as each person's story; see
[agents/every_point_of_view.md](../agents/every_point_of_view.md).

- user — what I do, what I see, what I expect next
- implementation — where data goes, in what order, what fails
- attacker — what I can reach that I should not
- operator — suggested: can I tell from the logs what happened, and restart it
- next developer — suggested: can I find it, read why, change it safely
- newcomer — suggested: does the screen say what it is and what just happened

## Glossaries

- **[docs/glossaries.html](glossaries.html) — every term below, in one filterable page**
- [glossaries/agents.md](../glossaries/agents.md) — vocabulary for developing agents: parts, roles, time, messages, tools
- [glossaries/testing.md](../glossaries/testing.md) — happy path, smoke tests, flaky tests, intermittent failures, showstoppers, self-check
- [glossaries/README.md](../glossaries/README.md) — vocabulary, glossary and dictionary: the words about words, the folder's own page
- [glossaries/vocabulary.md](../glossaries/vocabulary.md) — the words names are made of: those not used, `process`, `err`, `begin/finish`, each with what replaces it, read by the linter's `vocabulary` check; the generic names and the established pairs
- [glossaries/maps.md](../glossaries/maps.md) — maps and ways: tree, graph, map, taxonomy, anatomy, ontology, knowledge graph; roadmap, milestone, breadcrumbs, timeline, chronology, backlog; labelled diagram, exploded view, cutaway, legend
- [glossaries/names.md](../glossaries/names.md) — standard names: plain public words in place of private ones; laptop, vps1, router, box; example.com, user@example.com, 192.0.2.x
- [glossaries/architecture.md](../glossaries/architecture.md) — what software is made of and the work it does, with their synonyms: system, service, provider, module; process, job, task, function, pipeline, chain

## Naming Grammar

Functions are verb phrases. Data are noun phrases. Each assignment
reads as a sentence — the verb performs, the noun holds:

```js
const users_by_role = users_group_by_role(users);
const items_sorted_by_time = items_sort_by_time(items);
```

### Data shapes

A variable name states the shape of its data:

| Name                   | Shape                  |                       |
|------------------------|------------------------|-----------------------|
| `users`                | `User[]`               | collection            |
| `user_by_id`           | `Record<id, User>`     | one per key           |
| `users_by_role`        | `Record<role, User[]>` | many per key          |
| `items_sorted_by_time` | `Item[]`               | same shape, reordered |

Plurality of the first word states lookup cardinality — what one key
returns, not how big the container is:

```js
user_by_id[id]                    // → User
users_by_role[role]               // → User[]
children_by_parent_id[parent_id]  // → Node[]
```

A bare `<noun>_by_<key>` is always data, never a function: it is read with
brackets, or with `.get()` when it is a `Map` — never called.

For invariant plurals (`fish`, `data`, `series`) cardinality cannot be
stated by plurality — fall back to `_grouped_by_` for many-per-key, or
prefer a countable noun. See [drafts/var_names.md](../drafts/var_names.md).

### Functions

A function name contains a verb or a function marker (`_from_`, `_to_`,
`_of_`, `check_`). `is_` is not one: it names a boolean, a predicate or
data alike (NAME-15). The criterion follows the verb:

```js
users_index_by_id(users)     // → user_by_id
users_group_by_role(users)   // → users_by_role
items_sort_by_time(items)    // → items_sorted_by_time
```

Use `_from_` only when something is computed, parsed, or constructed —
result first, source last:

```js
user_from_token(token)
date_from_timestamp(ts)
tree_from_array(rows)
```

Never use `_from_` for lookup:

```js
user_from_id(id)   // wrong — lookup disguised as construction
user_by_id[id]     // right
```

### Summary

| Shape                 | Naming                       |
|-----------------------|------------------------------|
| Array                 | `users`                      |
| One per key           | `user_by_id`                 |
| Many per key          | `users_by_role`              |
| Reordered array       | `users_sorted_by_signup`     |
| Derived value         | `user_from_token(token)`     |

# Changelog

## Unreleased

- npm 12 needs `npx --allow-git=all vbarbarosh/rules src`; a named commit runs from its archive ([LINTING.md](LINTING.md))
- New check, `vocabulary`: a word not used in names, `process()`, `err`
- New check, `name-grammar`: a data name called as a function, `users_by_uid()`
- New check, `catch-ignore`: an empty function given to `.catch()`; write `.catch(ignore)`
- New check, `async-awaited`: an async function of the same file called with no `await`
- New check, `vue-handler-return`: a value returned by a method that `v-on` names
- New check, `vue-model-input`: `v-model` and `v-on:input` on one element
- New check, `vue-public-method`: a component that calls its own public method, `this.card_body__refresh()`
- `operator-spacing` reads the expressions of a Vue template too
- A stylesheet that does not parse is an error; it used to pass
- Node scripts with no extension are read, those in `bin/` among them
- `return-out` no longer counts what a nested function returns
- A long report is no longer cut in a pipe
- A path that does not exist prints the usage
- `CHECKS=rules/operator-spacing,curly` runs those checks alone, for a project whose older code does not pass them all yet
- `bin/review`, in a checkout, prints what the linter finds in a diff and the rules of its files; `bin/rules-for`, the rules of a file
- `docs/rules.jsonld`: the rules as a graph, for programs
- VUE-02: a component's ids come from `render_dom_id()`, no longer from `uid()`
- VUE-10: a form's cancel button takes `type="button"`; with no type it submits
- FMT-31: a string is written whole; a template literal only where a value has to go in
- PROJ-22: the cover image always comes light and dark
- PROJ-06: a new project keeps its environment in `data/env`; `.env` is obsolete, an old project leaves a link in its place
- PROJ-16: `bin/configure` closes its input before its first part, whether it asked or not, so no program waits for an answer where nobody sees it ask
- UIM-01: a control the reader presses stays in its place too
- LOG-12: a request, a job or a cron run is always a group, however short; only a group below the caller's has to pay
- LINT-04: `forEach` is used like `map`, with a tiny callback, `array.forEach(v => v.counter++)` or `array.forEach(some_fn)`, and the linter lets it through; one with a body or an async one is a `for...of`
- New rule, CORE-05: a rule is read by its sense, not to the letter; a line like the wrong one in its sample is always wrong, any other is changed only when it becomes clearer or safer
- New rule, FN-17: an `assert_*` function states what is expected, or throws
- New rules, VAR-20 and VAR-21: a PHP reference ends in `_ref` and is unset right after its last use
- New rule, FLOW-14: one null operator to an expression; more is an `if`
- New rule, FLOW-15: cleanup goes in `finally`
- New rule, FLOW-16: a Set or a Map becomes an array with `Array.from()`
- New rule, FMT-38: a blank line above a comment goes by the meaning: one where something new begins, none for the comment alone
- New rule, NAME-19: a verb-first name takes no `_from_`, `compute_overbloat(items)`
- New rule, PROJ-31: a favicon in the standard sizes
- New rule, PROJ-32: `bin/clean` leaves a fresh clone, and `data/` as it was; the project's Docker containers and images go, and with `bin/clean --remove-data` also `data/`
- New rule, PROJ-33: every line a script prints shows its time and its part; `bin/templ` has the function
- New rule, PROJ-34: a project has stories in `tests/stories/`, small descriptions of what it must do, each with its test beside it
- New rule, UIM-16: a menu only shows the state and calls functions; no implementation in it
- New rule, VUE-26: a component's public method starts with the component's name, `card_header__foo()`, and stands first in `methods` (VUE-25); only others call it, never the component itself
- New rule, VUE-27: an event handler returns nothing, `await this.refresh()` and no `return this.refresh()`
- New rule, VUE-28: `v-model` and `v-on:input` never stand together on one element; where changes are followed, `v-bind:value` and `v-on:input` take the place of `v-model`
- New rule, FLOW-17: an async call is awaited, `await file_save(file)`; on a line of its own it throws its promise away
- New rules, ERR-01 to ERR-04, on a page of their own: [how a program handles its errors](docs/errors.md)
- New rules, REL-07 and GIT-06: a project with releases keeps a changelog, its line written with the change
- New guides for agents: review before the commit, keep the changelog
- New pages: [audits](audits/README.md), [ontologies](ontologies/README.md), [resources](docs/RESOURCES.md)
- New diagrams: wireflow, status cards, status grid
- New glossary terms: audit, and the faults it finds in rules

## 0.1.42 · 2026/11/15

- This file starts here; what came before is in `git log`

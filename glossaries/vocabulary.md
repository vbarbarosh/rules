# Vocabulary (VOC)

The words names are made of: those the code does not use, each with what
replaces it and the rule that says so, and those it does, each with its one
meaning. The linter's `vocabulary` check reads the first three groups from
this file and reports a name made of such a word.

**A function's first word, not used** (NOFN)

- process – a generic word: a function's name starts with its domain, `items_sort_by_time()` (NAME-17)
- handle – a generic word: a function's name starts with its domain; a click's handler is `click_*` (NAME-17, NAME-18)
- util – a generic word: a function's name starts with its domain (NAME-17)

**A name, not used** (NONAME)

- err – `error` for an error, `e` in an arrow (VAR-06); `stderr` for what a process writes (VAR-07)
- ex – `error` for an error, `e` in an arrow (VAR-06)
- t0 – `time0`, the start of a measurement (VAR-15)

**A pair, not used** (NOPAIR)

- begin/finish – `begin/end` or `start/finish` (CORE-04)
- start/end – `start/finish` or `begin/end` (CORE-04)
- create/remove – `create/destroy` (CORE-04)
- open/shut – `open/close` (CORE-04)

**Generic names** (GEN)

- i, j, k – the index of a loop, then of the loops nested in it (VAR-11, VAR-12)
- end – a loop's cached length (VAR-11)
- ii, jj, kk – the cached bounds of nested loops, the index doubled (VAR-12)
- v, vv, vvv – the lone value or event parameter of an arrow; `vv` when `v` is taken, `vvv` when `vv` is (VAR-09)
- e, error – an error: `e` in an arrow, `error` in a catch binding or a regular function, `error2` and `error3` in nested catches (VAR-05, VAR-17)
- event – a DOM event in a regular handler (VAR-16)
- out – the value a function builds and returns as `return out;` (VAR-02)
- time0 – the start of a measurement (VAR-14)
- req/res – an Express request and its response (CORE-04)
- res/rej – a Promise executor's resolve and reject (CORE-04)

**Pairs** (PAIR)

- construct/destruct, create/destroy, open/close, begin/end, start/finish, first/last – opposites (CORE-04)
- next/previous, get/put, src/dest, source/destination, setup/teardown, push/pull, enabled/disabled, import/export – opposites (CORE-04)
- since/until – `begin/end` said of time (CORE-04)

Memo: name markers, collected. Not polished — raw law for later.

Core observation: English verb morphology is the function/data marker.
Imperative verb = function. Past participle = data. Where there is no verb,
a function marker (`_from_`, `_to_`, `_of_`, `check_`) makes a function.

```js
const items_sorted_by_time = items_sort_by_time(items);
const users_by_role = users_group_by_role(users);
```

| Marker         | Side     | Meaning                                      | Example                       |
|----------------|----------|----------------------------------------------|-------------------------------|
| bare `_by_`    | data     | keyed lookup; cardinality via plurality      | `user_by_id`, `users_by_role` |
| `_grouped_by_` | data     | many-per-key, invariant plurals only         | `fish_grouped_by_tank`        |
| `_sorted_by_`  | data     | same shape, reordered                        | `items_sorted_by_time`        |
| `_per_`        | data     | ratio / rate                                 | `clicks_per_visit`            |
| `_group_by_`   | function | grouping operation                           | `users_group_by_role(users)`  |
| `_sort_by_`    | function | sorting operation                            | `items_sort_by_time(items)`   |
| `_index_by_`   | function | index construction                           | `users_index_by_id(users)`    |
| `_from_`       | function | construct/derive; result first               | `user_from_token(token)`      |
| `_to_`         | function | convert; source first (method position)      | `tree.to_json()`              |
| `_of_`         | function | possession query                             | `descendants_of(node)`        |
| `is_`          | either   | a boolean: a predicate, or data that holds one | `is_ancestor(a, b)`, `is_open` |
| `check_`       | function | a check that must read as a call; a verb     | `check_status()`              |
| `format_`      | function | strictly returns text for human display             | `format_bytes(n)`             |
| `render_`      | function | constructs asset content from state           | `$theme->render_css()`  |
| `export_`      | function | produces downloadable artifact; may be async | `export_zip()`                |
| `compute_`     | function | works a value out of its arguments           | `compute_overbloat(items)`    |
| `__`           | function | a Vue component's public method, after its component's name (VUE-26) | `card_header__foo()` |

Rulings:

- `_to_` is banned in data names: `id_to_name` is a second spelling
  of `name_by_id`.
- `_indexed_by_` does not exist: bare `_by_` already names that shape;
  participles survive only when they carry what shape cannot
  (`sorted_by` — array stays an array).
- `_grouped_by_` retired from data names except invariant plurals
  (`fish`, `data`, `series`); prefer a countable noun when one exists.
- `_from_` never means lookup: `user_from_id(id)` → `user_by_id[id]`.
- Standalone conversions prefer `_from_` (variable and function share
  their first word: `const json = json_from_tree(tree)`); `_to_` for
  method position, where the source is the receiver.
- A name that starts with its verb takes no `_from_` (MP-105):
  `compute_overbloat(items)`, never `compute_overbloat_from_items(items)`.
  The verb already marks the function, and the argument names the source;
  `_from_` stays where there is no verb, `json_from_user(user)`.
- `is_` is not a function's privilege (author, 2026-10-08): `is_ancestor(a, b)`
  is a predicate, `is_open` a stored boolean, and both read well; a plain
  `open` or `ready` is as good where it is clearer. When a check must read
  as a call, `check_` is the verb: `check_status()`, `check_rating()`.
- A linter rule's function is named after its rule id, as ESLint does
  (author, 2026-10-12, MP-57): `block_layout(context)` in
  `src/rules/block_layout.js` for the rule `block-layout`; it needs no
  verb.

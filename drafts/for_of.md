Prefer `for...of` when the index is not needed. Name the loop variable
as the singular of the collection:

```js
for (const user of users) {
    // ...
}

for (const child of node.children) {
    // ...
}
```

When the index is needed, use an indexed loop (see [for_i_end_ii_jj_kk.md](for_i_end_ii_jj_kk.md)).

`forEach` is used like `map`, with a short arrow or a function's name:

```js
const names = array.map(v => v.name);
const pairs = array.map(flip);

array.forEach(v => v.counter++);
array.forEach(some_fn);
```

This is no exception to the rule: one line says it all, so it is not
rewritten as a loop of three. A `forEach` whose callback has a body becomes a
`for...of`, which can `break`, `continue`, `return` and `await`; `forEach`
can do none of these. So does one whose callback is async, however short:
`forEach` awaits nothing.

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

`forEach` is fine with a tiny callback, a short arrow or a function's name:

```js
array.forEach(v => v.counter++);
array.forEach(some_fn);
```

One line says it all, so it is not rewritten as a loop of three. A callback
with a body is a `for...of`: it can `break`, `continue`, `return` and
`await`, and `forEach` can do none of these. Async work is a `for...of` too,
however short: `forEach` awaits nothing.

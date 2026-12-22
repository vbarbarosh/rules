```
[...some_set_var]
```

- one more rule, about JavaScript: an expression like this one, square
  brackets, three dots, a set or maybe a map, can mislead
- then it has to be written another way
- the way: `Array.from()`
- a map gives pairs, that is normal

# A Set or a Map becomes an array with `Array.from()`

In JavaScript, a `Set` or a `Map` becomes an array with `Array.from()`,
never with a spread in brackets. `[...items]` is how an array is copied, so
`[...some_set_var]` reads as a copy of one more array: nothing in the line
says that a `Set` went in. What comes out is the same either way; only the
brackets mislead.

```js
// ✗ reads as a copy of an array
const items = [...some_set_var];
const pairs = [...some_map_var];

// ✓ an array made from something that is not one
const items = Array.from(some_set_var);
const pairs = Array.from(some_map_var);
```

- **A `Map` gives its pairs,** `[key, value]`: they are what it holds.
  `.keys()` or `.values()` gives one side alone:
  `Array.from(some_map_var.values())`.
- **Any other collection that is not an array, the same way:** a
  `NodeList`, a `FileList`, an iterator such as `text.matchAll(regex)`.
- **Brackets stay for arrays:** a copy, `[...items]`, or a join,
  `[...items, item]`. A `Set` in a join is turned first:
  `[...items, ...Array.from(some_set_var)]`.
- **Never for a plain `{}`:** `Array.from()` makes an empty array of it,
  with no error. Its values are `Object.values(some_object)`, an array
  already.

This governs new code; existing code is not rewritten for it (CORE-01).

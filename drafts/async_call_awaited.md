- one more interesting situation: a click handler; it is an event handler,
  and there must be no `return` in it
- and if some async function is called there, it has to be awaited: it needs
  an `await`

# An async call is awaited

A call of an async function on a line of its own throws its promise away. It
is awaited, and the function around it is `async`.

![Called alone, file_save is still at work when Saved is printed; awaited, Saved is printed once file_save is done](../img/rules/flow_async_call_awaited.svg)

```js
// ✗ says Saved when the saving has only begun, and when it fails too
file_save(file);
console.log('Saved');

// ✓ says it once it is true
await file_save(file);
console.log('Saved');
```

- **The next line runs too early.** The call comes back at once, with a
  promise, and the work goes on behind it: nothing below may count on it.
- **Its error reaches no caller.** A `try` around the call does not catch
  it: it ends as an unhandled rejection, far from the code that called.

Not thrown away is a promise that somebody takes:

- **Returned to a caller that awaits it:** `return file_save(file);`. An
  event handler has no such caller (VUE-27).
- **Kept and awaited later:** several at once,
  `await Promise.all([file_save(file), file_save(copy)]);`, or a field that
  holds the work under way, `this.saving = file_save(file);`.
- **Given `.catch(ignore)`** (FMT-32), when nothing waits for the work and
  it may fail unseen: `stats_send(event).catch(ignore);`. The line says so.

**A timer or a listener takes no promise.** It is given an `async` function,
by its name or written in place, and that function awaits:

```js
window.addEventListener('focus', this.refresh);
setInterval(async function () {
    await note_save(note);
}, SAVE_MS);
```

An error in it goes to the project's one handler (ERR-01), which hears
unhandled rejections too. `.catch(ignore)` here would hide a note that was
not saved.

This governs new code; existing code is not rewritten for it (CORE-01).

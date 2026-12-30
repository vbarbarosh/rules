- one more rule, about UI, about how to make it right: elements such as a
  menu, a context menu
- in essence they are just UI, just a list: UI for calling functions that are
  ready already, and that is all
- so in a menu, and in these context menus, there must be no implementation;
  when you click something there, some function simply gets called
- this is how such UI has to be made; otherwise it is very likely that one
  menu has one code, another menu has another code, and somewhere in a third
  place there is a third code; that is altogether wrong
- a menu simply calls actions, that is all: it shows the current state and
  calls actions

# A menu only shows the state and calls functions

A menu, a context menu too, is UI alone: a list that shows the current state
and calls functions that already exist. No implementation is written in it: a
click on an item is one call.

![Delete in a menu and in a context menu: on the left each menu has its own code; on the right both call the same function, file_delete(file)](../img/rules/uim_menu_only_calls.svg)

## Why

The same action stands in several places: a row's menu, the context menu, a
button, a key. Written in the menu, it is written again in each of them, and
the copies drift apart: one shows Undo, another forgets it, a third never
tells the server. The user reads the same word, Delete, and gets something
else in each place. A fix reaches the menu where the bug was seen, and misses
the others.

## The rule

```js
// ✗ this menu deletes the file in its own way
click_delete: async function () {
    const pos = this.files.indexOf(this.file);
    this.files.splice(pos, 1);
    await axios.delete(this.file.url);
},

// ✓ this menu calls what every other place calls
click_delete: async function () {
    await file_delete(this.file);
},
```

1. **A click on an item is one call.** The function does the whole action:
   the change, the request, the Undo after it. The menu hands it what was
   clicked, and no more. Two calls in a row, or an `if` around one, are an
   action of their own, with its function: `file_save_and_close(file)`.
2. **The function comes first, then the item.** An action that has none gets
   one. An item made a component for two menus (VUE-20) calls it too: a
   button or a key cannot reach code written inside that component.
3. **The state is shown, not worked out.** The check mark at the current
   choice, Pin or Unpin, a disabled item: each is read from where the state
   is kept. Whether an item would work now is asked of its action,
   `can_delete_file(file)` (UIM-14).
4. **An item that opens a modal is one call too.** `file_rename(file)` opens
   the modal, which does the work and returns its commit flag (FN-14), and
   brings the page up to date after it. Left to the menus, one of them
   forgets that last step.

What stays in the menu is the list itself: its items and their order, their
words and icons, opening and closing.

This governs new code; existing code is not rewritten for it (CORE-01).

## Module level

```js
// function declaration
function items_index_by_uid(items)
{
    // ...
}

// async function declaration
async function notes_refresh()
{
    // ...
}

// class: declaration and methods
class Logger
{
    constructor(parent_group_uid) {
        // ...
    }

    write(format, ...values) {
        // ...
    }
}
```

Nothing else runs at module level: no `if`, `for` or `while` outside a
function. An executable's setup happens in `main`, its entry point.

## Nested (inside a function)

```js
function demo()
{
    // nested function declaration
    function limit_print(limit) {
        // ...
    }

    // function expression callback
    server.on('error', function (error) {
        // ...
    });

    // async function expression callback
    request.on('end', async function () {
        // ...
    });

    // new Promise executor
    return new Promise(function (resolve, reject) {
        // ...
    });

    // tiny arrow callback: values v / vv; errors e
    const uids = items.map(v => v.uid);
    const found = items.some(v => v.sizes.some(vv => vv.width > 100));
    fresh.catch(e => report(e));

    // arrow with a block body does not exist — it becomes function (...) {}
    // with optional _this inside; an empty one is a no-op, as ignore is
    server.on('close', () => {});
    server.on('close', function () {});

    // a failure thrown away on purpose: ignore, never an empty function
    promise.catch(ignore);

    // if / else if / else
    if (a) {
        // ...
    }
    else if (b) {
        // ...
    }
    else {
        // ...
    }

    // for-of
    for (const item of items) {
        // ...
    }

    // indexed for, cached length
    for (let i = 0, end = items.length; i < end; ++i) {
        // ...
    }

    // nested indexed loops: ii, jj
    for (let i = 0, ii = rows.length; i < ii; ++i) {
        for (let j = 0, jj = cols.length; j < jj; ++j) {
            // ...
        }
    }

    // while
    while (queue.length > 0) {
        // ...
    }

    // do-while does not exist — use while or for

    // try / catch / finally
    try {
        // ...
    }
    catch (error) {
        // ...
    }
    finally {
        // ...
    }

    // catch that ignores the error binds nothing
    try {
        // ...
    }
    catch {
        // ...
    }

    // switch: case aligned with switch
    switch (type) {
    case 'voice':
        // ...
        break;
    case 'text':
        // ...
        break;
    default:
        // ...
    }

    // object literal: data
    const next = {uid: item.uid, parent_uid: item.parent_uid, index};
}
```

Keep a short object on one line when it fits; having several fields does
not by itself require multiple lines. When size or nested structure requires
a multiline object, use one field per line and a trailing comma. The object
with method bodies below illustrates a multiline layout.

## Object with methods (vue options style)

Options-style methods use function expressions, even when the body only
returns an expression and does not use `this` or `arguments`. The tiny-arrow
rule applies to callbacks and value factories, such as a prop default,
and does not convert methods into arrows.

```js
const options = {
    refresh: async function () {
        // ...
    },
    format_name: function () {
        // ...
    },
    px: function (value) {
        return value ? `${value}px` : '0';
    },
};
```

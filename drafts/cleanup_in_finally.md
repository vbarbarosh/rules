```
try {...} finally { await clean().catch(ignore); } <- correct
try {...} catch (error) { await clean().catch(ignore); throw error; } <- wrong
```

- one more rule: a try, and in finally a clean, some await; on the clean
  a catch ignore is fine; this one is correct
- catch error, await clean, and there a throw error: this is wrong
- it is better to use finally

# Cleanup goes in `finally`

What has to be cleaned up however the work ends, a browser, a lock, a
temporary file, is cleaned up in `finally`, never in a `catch` that throws
the same error again. A `catch` runs after a failure alone, so a success
leaves the browser open, and it catches the error only to throw it again.

```js
// ✗ closed only after a failure, the error thrown by hand
const browser = await chromium.launch();
try {
    await page_save(browser, url);
}
catch (error) {
    await browser.close().catch(ignore);
    throw error;
}

// ✓ closed either way, the error goes on by itself
const browser = await chromium.launch();
try {
    await page_save(browser, url);
}
finally {
    await browser.close().catch(ignore);
}
```

- **`.catch(ignore)` on the cleanup** (FMT-32): an error thrown in
  `finally` takes the place of the one on its way, and why the work failed
  is lost. It is left out only where a cleanup that fails must be heard.
- **Nothing left to clean after a success** is no reason for a `catch`: a
  temporary file renamed into place is gone, and `fs_rmf` finds nothing to
  remove.
- **In PHP the same:** `finally`, never a `catch` that cleans up and throws
  the same exception again.

## What belongs to a failure alone

Rolling a transaction back, removing a row because its mail was not sent,
closing a connection that a success hands to the caller: these belong to a
failure alone, so they stay in `catch`, with its `throw error;`. In
`finally` they would happen after a success too.

```js
// ✓ a success hands the connection over open; only a failure closes it
const connection = make_connection(host);
try {
    await connection.login(user);
}
catch (error) {
    connection.destroy();
    throw error;
}
return connection;
```

One question tells them apart: would it be right after a success too? Then
it is cleanup, and goes in `finally`.

This governs new code; existing code is not rewritten for it (CORE-01).

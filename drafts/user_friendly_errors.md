# User-friendly errors

**Everything the person can see of an error is a `UserFriendlyError`,** or a
subclass of it, and nothing else. The class is in
[@vbarbarosh/node-helpers](https://github.com/vbarbarosh/node-helpers/blob/main/src/errors/UserFriendlyError.js),
its `AbortError` one of its subclasses; in PHP it is `UserFriendlyException`.

```js
const UserFriendlyError = require('@vbarbarosh/node-helpers/src/errors/UserFriendlyError');

throw new UserFriendlyError('A folder named Drafts is already here; pick another name');
```

**Why:** a user-friendly error's sentence is written in the code, for the
person, most often a string literal. It is known to go to them, so what it
holds is known: no key, password, login, secret URL or data is let into it.
Any other error came from outside, from a library, a driver or a service,
and nobody knows what its text holds: a connection string with its password,
a signed URL, a path on the server. It is never shown. The most the person
reads is that an error occurred, with the request's uid:

```
An error occurred · cd8e5vqp
```

The uid is for the rare person who writes to support. "An error occurred"
alone sends support guessing; with the uid, every log line of that request
is found and what happened is told again from the start (LOG-05).

So an error is one of two things. A **user-friendly error** is an answer the
person, or an AI client, can act on: its sentence is written for them, it
goes back to them as the answer, and it is logged as a line. Every other
error is **unexpected**, a bug: the person gets generic words and the uid,
and it goes to Sentry with the request's uid, to be fixed. The two never
mix.

```
UserFriendlyError  →  its sentence, as the answer  →  a log line
anything else      →  An error occurred · the uid  →  Sentry, with the request's uid
```

## One exception, its sentence and its status

A refusal is one exception, `UserFriendlyError` in JavaScript and
`UserFriendlyException` in PHP. It carries the sentence and the HTTP status
of the answer, 422 unless a subclass sets its own:

```php
class UserFriendlyException extends Exception
{
    public int $http_code = 422;
}

// No permission, or a plan's limit reached
class NotAuthorized extends UserFriendlyException
{
    public int $http_code = 403;
}

// The thing is in the trash bin
class AssetInTrashBin extends UserFriendlyException
{
    public int $http_code = 423;
}
```

It is thrown where the condition is checked, before anything changes, so a
refusal leaves nothing half done:

```php
foreach ($items as $i => $item) {
    $parent = $folders_by_uid[$item['parent_uid']];
    if ($parent->trash_bin) {
        throw new UserFriendlyException(sprintf('Argument [items[%d].parent_uid] names a folder in the Trash Bin: [%s]; restore it, or pick another', $i, $parent->uid));
    }
}
// every item checked: now the move
```

## The sentence

- It says what is wrong and what to do, in one or two short sentences.
- It is in the reader's words. A person reads the thing as the screen names
  it; an API or an AI client reads the argument and its place,
  `items[0].title`, so it can fix that call.
- No stack, no class name, no code.

```
✗  SQLSTATE[23000]: Integrity constraint violation: 1062 Duplicate entry
✗  Invalid input
✓  A folder named Drafts is already here; pick another name
✓  Argument [items[0].title] is empty; give each item a title
```

## One place makes the answer

A middleware turns every exception of a request into its answer:

```
422  {"class": "UserFriendlyException", "message": "A folder named Drafts is already here; pick another name", "log_uid": "cd8e5vqp"}
500  {"message": "Server Error", "log_uid": "cd8e5vqp"}
```

- A `UserFriendlyException` is answered with its `http_code`, its class and
  its sentence.
- Any other exception is answered with 500 and `Server Error`; its own text
  never leaves the server.
- `log_uid` is the request's uid, the group uid every log line of the
  request carries (LOG-05): the answer leads to its lines.

## Never to Sentry: a log line

- The exception handler's don't-report list holds `UserFriendlyException`:
  Sentry never sees one.
- Code that catches one itself logs it as one line in the request's group:

  ```
  [cd8e5vqp][user_answer] UserFriendlyException A folder named Drafts is already here; pick another name
  ```

- Sentry keeps only what nobody answered.

A bug is never made user-friendly to quiet Sentry. Wrapping an unexpected
error in a user-friendly one, or adding its class to the don't-report list,
because it comes often hides the bug. How often it comes is how often the
code is unprepared for it: the count says what to fix first. Nor does its
text go into one: the person would read a text nobody wrote for them.

```php
catch (Throwable $error) {
    throw new UserFriendlyException('Something failed');   // ✗ the bug, hidden
}
```

```js
catch (error) {
    throw new UserFriendlyError(error.message);   // ✗ a text nobody read, shown
}
```

## A refused job

A job that runs in the background answers the same way. Refused for a reason
the person can act on, its record keeps the sentence as
`user_friendly_error`, and the page shows it in the job's row, as it shows
`user_friendly_status` while the job runs
([user-friendly status](user_friendly_status.md)). A refused job is an
answer too: it is told apart from a failure as a request is, and only the
failure goes to Sentry.

## AI clients

A tool's refusal is a user-friendly error too. The MCP server answers it
as the tool's result, with `isError` and the sentence; the model reads it and
corrects its call. The sentence names the argument and its place, so the
model knows which one to fix.

```json
{"isError": true, "content": [{"type": "text", "text": "Argument [items[0].title] is empty; give each item a title"}]}
```

## The page: two sources, one handler

The page's own checks, before any request, throw a `UserFriendlyError`
too: shown as it is, never sent to Sentry.

```js
if (!title.trim()) {
    throw new UserFriendlyError('Enter the title');
}
```

The backend's refusals are told by their status with the backend's own
JSON: 403, 422 or 423 with a `log_uid`, which a proxy's page of the same
status does not have. Every error of the page goes to one handler:

```js
// Worded for the person: shown as it is, never sent to Sentry
function is_user_friendly_error(error)
{
    if (error instanceof UserFriendlyError) {
        return true;
    }
    const response = error.response;
    if (!response) {
        return false;
    }
    return [403, 422, 423].includes(response.status) && Boolean(response.data?.log_uid);
}

// Every error of the page: shown; sent to Sentry only when nobody answered it
function error_handle(error)
{
    error_show(error);
    if (is_network_error(error)) {
        return;
    }
    if (is_user_friendly_error(error)) {
        return;
    }
    Sentry.captureException(error);
}
```

## What the person sees

- **The reason comes only from a user-friendly error:** its sentence, as it
  is, under the action's name. Anything else gets generic words and the
  request's uid, "An error occurred · cd8e5vqp", to quote to support; "No
  connection. Check it and try again." when the network is gone. A bare `Server Error`, a status or a library's
  text such as `Network Error` is never shown as a reason.
- **A line, not a window:** a short line, in a corner or beside the field it
  is about, its title the action and its text the sentence; the person
  keeps working. A window only when there is something to do in it: a
  plan's limit, with its upgrade; no access.
- **A retry stops on a user-friendly error:** a refusal is final. A retry
  repeats only failures, a lost connection or a 5xx.

```
Upload · File is too large.
```

## Related rules

- UIM-13 to UIM-15: a control the app knows will fail is not shown; its
  reason comes before the click, not after it.
- UIM-10: a change that failed to save stays marked unsynchronized, with a
  retry where it happened.
- LOG-01 and LOG-05: the log line, and the group uid that `log_uid` names.
- [Fixing](../agents/fixing.md), What the user sees: no raw error for a
  condition the app can recover from.

This governs new code; existing code is not rewritten for it (CORE-01).

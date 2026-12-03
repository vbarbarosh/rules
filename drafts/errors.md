- a new page, errors
- first: a project uses one global error handler
- every error is made an exception
- the global handler checks whether the exception is a subclass of
  UserFriendlyError, or UserFriendlyException in PHP; then it may safely use
  its message and pass it on
- in every other case it has no right to pass the message on, because
  nobody knows what is in it
- only user-friendly error messages are allowed to be returned; for any
  other error, at most "error" or "failed"
- everything that comes from UserFriendlyError, its message, and
  user_friendly_status: the text is meant to be passed to the user, so
  nothing secret may be in it

```
UserFriendlyError
.message ->
```

# Errors

A program handles its errors in one place, and of all the errors that reach
that place, only one kind carries a text written for the person: the
user-friendly error. Its message may be returned; for any other error, at
most "error" or "failed".

## One global handler

A project has one global error handler. Every error is an exception: it is
thrown, never returned as a value for each caller to check. So every error,
wherever it happens, ends in that one handler, and none is lost on the way
by a caller that forgot to look.

```js
throw new Error('Not found');  ✓ yes
return {error: 'Not found'};   ✗ no
```

## Only user-friendly error messages are returned

The handler checks the class of the exception:

- a `UserFriendlyError` of
  [@vbarbarosh/node-helpers](https://github.com/vbarbarosh/node-helpers/blob/main/src/errors/UserFriendlyError.js),
  or a subclass of it (`UserFriendlyException` in PHP): its `message` may be
  returned as it is;
- any other exception: at most "error" or "failed" is returned, never its
  `message`. It comes from somewhere the code did not write it for the
  person, a library, a driver, a service, and nobody knows what it holds.

```
UserFriendlyError → its message
other errors      → "error" or "failed", at most
```

## Nothing secret in a text for the person

The `message` of a `UserFriendlyError` and a `user_friendly_status`, the
line that tells the person how a running task stands, are written to reach
the person as they are. So nothing secret goes into them.

```js
throw new UserFriendlyError('A folder named Drafts exists');  ✓ yes
throw new UserFriendlyError(`Cannot reach ${db_url}`);       ✗ no

user_friendly_status('Downloading: 12 MB of 40 MB');         ✓ yes
user_friendly_status(`Fetching ${signed_url}`);              ✗ no
```

This governs new code; existing code is not rewritten for it (CORE-01).

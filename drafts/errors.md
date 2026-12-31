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
- the errors that are only "error" or "failed" also carry the request; a
  user-friendly one should carry it too, in the response but not in its
  message: a property of its own
- the format of such an error when it is returned: .message, and other
  details beside it
- for a plain failed, the request in its message is fine: Failed •
  req_asdfasdfa
- req_ is part of the uid, never apart from it: req_asfasfd, the same
  string in every place

```
UserFriendlyError
.message ->
```

# Errors

A program handles its errors in one place, and of all the errors that reach
that place, only one kind carries a text written for the person: the
user-friendly error. Its message may be returned; for any other error, at
most "error" or "failed". Either way, the response carries the request's uid.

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
  returned as it is. It is imported, never written anew: the library's own
  functions throw it, and a handler with a class of its own would not know
  them;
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

## An error response is its message and the request's uid

The handler answers every error with an object of one shape:

- `message`: a `UserFriendlyError`'s message as it is; for any other error,
  "error" or "failed" with the request's uid after it,
  `Failed • req_cd8e5vqp`;
- `request_uid`: the request's uid, one string with its `req_` prefix,
  `req_cd8e5vqp`: the same in the response, in the message and in every log
  line of that request, as its group's uid (LOG-05).

Other properties may carry details. A bare "Failed" tells the person
nothing, and the developer nothing either; with the uid on the screen, the
person who reports it quotes `req_cd8e5vqp`, and a grep of the logs for
it finds every line of that request, the error behind "Failed" too.
Nothing of the exception goes in (ERR-02): the word and the uid only.

A `UserFriendlyError`'s message is written for the person and stays as
written: its uid goes in `request_uid`, never into the message.

```
{"message": "Failed • req_cd8e5vqp", "request_uid": "req_cd8e5vqp"}         ✓ yes
{"message": "A folder named Drafts exists", "request_uid": "req_c7r1n4ws"}  ✓ yes
{"message": "A folder named Drafts exists • req_c7r1n4ws"}                  ✗ no
```

This governs new code; existing code is not rewritten for it (CORE-01).

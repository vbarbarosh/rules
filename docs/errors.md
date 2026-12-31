# Errors

How a program handles its errors:
- one global handler
- every error is an exception
- only user-friendly error messages are allowed to be returned
- for any other error, at most "error" or "failed"

4 rules · 1 group · 1 source · filterable version: [errors.html](errors.html)

The class is `UserFriendlyError` of
[@vbarbarosh/node-helpers](https://github.com/vbarbarosh/node-helpers/blob/main/src/errors/UserFriendlyError.js),
or a subclass of it; in PHP it is `UserFriendlyException`. The rules of the
code are in [rules.md](rules.md).

| Tag | Group | Rules | | For |
|-----|-------|------:|---|-----|
| ERR | Errors | 4 | One handler; only user-friendly error messages are returned. | `*.js` `*.cjs` `*.mjs` `*.ts` `*.vue` `*.php` |

| Code | Rule | Canonical form | Source |
|------|------|----------------|--------|
| **ERR** | **Errors** — One handler; only user-friendly error messages are returned. | | |
| ERR-01 | **One global handler; every error is an exception.** A project has one global handler for its errors, and every error is thrown as an exception, never returned as a value, so each one ends in that handler. | <pre>throw new Error('Not found');  ✓ yes<br>return {error: 'Not found'};   ✗ no</pre> ![An error returned as a value is lost by a caller that does not check it; every error thrown, from anywhere, ends in the one global handler](../img/rules/err_one_global_handler.svg) | [errors.md](../drafts/errors.md) |
| ERR-02 | **Only user-friendly error messages are returned.** The handler checks the class: an exception that is a `UserFriendlyError`, or a subclass of it (`UserFriendlyException` in PHP), may have its `message` returned as it is. The class is imported from `@vbarbarosh/node-helpers/src/errors/UserFriendlyError`, never written anew: the library's own functions throw it, and a handler with a class of its own would not know them. For any other exception, at most "error" or "failed" is returned, never its `message`: nobody knows what it holds. | <pre>UserFriendlyError → its message<br>other errors      → "error" or "failed", at most</pre> ![A UserFriendlyError thrown in the code goes through the handler and its message is returned; a library's error, a password in its text, reaches the handler and only "Error" is returned](../img/rules/err_only_user_friendly_message.svg) | [errors.md](../drafts/errors.md) |
| ERR-03 | **A text written for the person holds nothing secret.** The `message` of a `UserFriendlyError` and a `user_friendly_status` are meant to reach the person as they are, so nothing secret goes into them. | <pre>throw new UserFriendlyError(  ✓ yes<br>    'A folder named Drafts exists');<br><br>throw new UserFriendlyError(  ✗ no<br>    `Cannot reach ${db_url}`);</pre> ![A database URL with its password in a UserFriendlyError and a signed URL with its token in a status line reach the person; beside them a message and a status written for the person, nothing in them to hide](../img/rules/err_nothing_secret.svg) | [errors.md](../drafts/errors.md) |
| ERR-04 | **An error response is its message and the request's uid.** The handler answers every error with an object: `message`, and `request_uid`, the request's uid, one string with its `req_` prefix, `req_cd8e5vqp`: the same in the response, in the message and in every log line of that request, as its group's uid (LOG-05). For any other error the message is "error" or "failed" with the uid after it, `Failed • req_cd8e5vqp`: the person sees the code and can quote it, and nothing of the exception goes in (ERR-02). A `UserFriendlyError`'s message is written for the person and stays as written: its uid is only in `request_uid`. Other properties may carry details. A grep of the logs for the uid finds every line of that request. | <pre>{"message": "Failed • req_cd8e5vqp",<br> "request_uid": "req_cd8e5vqp"}<br><br>{"message": "A folder named Drafts exists",<br> "request_uid": "req_c7r1n4ws"}</pre> ![A UserFriendlyError answered with its message as written and its request_uid beside it; any other error answered with Failed and its uid, in the message and in request_uid, which a grep of the logs turns into every line of that request; below them the uid written into a UserFriendlyError message](../img/rules/err_response_with_request_uid.svg) | [errors.md](../drafts/errors.md) |

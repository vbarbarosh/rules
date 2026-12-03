# Errors

How a program handles its errors:
- one global handler
- every error is an exception
- only user-friendly error messages are allowed to be returned
- for any other error, at most "error" or "failed"

3 rules · 1 group · 1 source · filterable version: [errors.html](errors.html)

The class is `UserFriendlyError` of
[@vbarbarosh/node-helpers](https://github.com/vbarbarosh/node-helpers/blob/main/src/errors/UserFriendlyError.js),
or a subclass of it; in PHP it is `UserFriendlyException`. The rules of the
code are in [rules.md](rules.md).

| Tag | Group | Rules | | For |
|-----|-------|------:|---|-----|
| ERR | Errors | 3 | One handler; only user-friendly error messages are returned. | `*.js` `*.cjs` `*.mjs` `*.ts` `*.vue` `*.php` |

| Code | Rule | Canonical form | Source |
|------|------|----------------|--------|
| **ERR** | **Errors** — One handler; only user-friendly error messages are returned. | | |
| ERR-01 | **One global handler; every error is an exception.** A project has one global handler for its errors, and every error is thrown as an exception, never returned as a value, so each one ends in that handler. | <pre>throw new Error('Not found');  ✓ yes<br>return {error: 'Not found'};   ✗ no</pre> ![An error returned as a value is lost by a caller that does not check it; every error thrown, from anywhere, ends in the one global handler](../img/rules/err_one_global_handler.svg) | [errors.md](../drafts/errors.md) |
| ERR-02 | **Only user-friendly error messages are returned.** The handler checks the class: an exception that is a `UserFriendlyError`, or a subclass of it (`UserFriendlyException` in PHP), may have its `message` returned as it is. For any other exception, at most "error" or "failed" is returned, never its `message`: nobody knows what it holds. | <pre>UserFriendlyError → its message<br>other errors      → "error" or "failed", at most</pre> ![A UserFriendlyError thrown in the code goes through the handler and its message is returned; a library's error, a password in its text, reaches the handler and only "Error" is returned](../img/rules/err_only_user_friendly_message.svg) | [errors.md](../drafts/errors.md) |
| ERR-03 | **A text written for the person holds nothing secret.** The `message` of a `UserFriendlyError` and a `user_friendly_status` are meant to reach the person as they are, so nothing secret goes into them. | <pre>throw new UserFriendlyError(  ✓ yes<br>    'A folder named Drafts exists');<br><br>throw new UserFriendlyError(  ✗ no<br>    `Cannot reach ${db_url}`);</pre> ![A database URL with its password in a UserFriendlyError and a signed URL with its token in a status line reach the person; beside them a message and a status written for the person, nothing in them to hide](../img/rules/err_nothing_secret.svg) | [errors.md](../drafts/errors.md) |

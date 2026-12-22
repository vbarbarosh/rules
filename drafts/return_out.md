A variable the function builds and returns unchanged is named `out`: `return out;`, exactly.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="return-out-dark.png">
  <img alt="out returned on a condition and out joined on its way out, each beside the same code with a name of its own; below, the one right shape: built, then return out;" src="return-out.png">
</picture>

The picture is drawn by [return-out.html](return-out.html) and rendered to
`return-out.png` and `return-out-dark.png` (`?dark`).

```js
function emails_from_users(users)
{
    const out = [];
    for (const user of users) {
        if (user.email) {
            out.push(user.email);
        }
    }
    return out;
}

function users_group_by_role(users)
{
    const out = {};
    for (const user of users) {
        out[user.role] ??= [];
        out[user.role].push(user);
    }
    return out;
}
```

Only that variable. A value that is joined, stringified or otherwise transformed
on its way out is not `out`; it is named by what it is:

```js
function csv_from_rows(rows)
{
    const lines = [];
    for (const row of rows) {
        lines.push(row.join(','));
    }
    return lines.join('\n');
}
```

Nor is a value returned only on a condition, through `?:` or an `if`: the
function returns one value or another, and each is named by what it is:

```js
function tags_dedupe(tags)
{
    const unique_tags = Array.from(new Set(tags));
    return (unique_tags.length === tags.length) ? tags : unique_tags;
}
```

A parameter, a loop variable or an outer value returned unchanged keeps its own
name; it is not copied into `out`:

```js
function users_find_by_email(users, email)
{
    for (const user of users) {
        if (user.email === email) {
            return user;
        }
    }
    return null;
}
```

`out` never leaves the function — the caller names the result by what it means:

```js
const emails = emails_from_users(users);
const users_by_role = users_group_by_role(users);
```

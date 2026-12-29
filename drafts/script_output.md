```
bin/configure ---
[00:01] ....
```

- bin/configure of receipt-camera has one very good pattern
- first, the time is shown there: configure has started, and the time goes,
  the total one, for every event, for everything that gets to the terminal
- next, the process is split into logical parts
- this approach is to be taken over, first, by the configure scripts of all
  the other projects
- second, where commands or programs do anything at all, it makes sense to add
  the time too, and to group their output somehow

# The output of a script

A script that does work, `bin/configure` first, then a build, a test run, a
release, shows on every line when it was printed and which part of the work
it belongs to.

![The output of bin/configure: each line starts with the time since the start and the name of its part, npm or chromium; a line with the time alone closes each part](../img/rules/proj_line_time_and_part.svg)

- **The time** is one clock for the whole run, minutes and seconds since the
  script started. A slow step is seen while it runs, and so is one that
  hangs. Past an hour the minutes go on: `75:03`.
- **The part** is one step of the work, named by what it makes or checks:
  `npm`, `chromium`, `docker`.
- **The time alone** closes a part. The last one says how long the whole run
  took.

## part_print

The function is in [bin/templ](../bin/templ), and a script that does work
keeps it (PROJ-15). A step goes through it with its errors; several commands
make one part in braces:

```bash
npm ci 2>&1 | part_print npm

{
    docker build --tag app .
    docker image prune --force
} 2>&1 | part_print docker
```

- **A failure still stops the script,** as `pipefail` is always on.
- **Questions come before the first part** (PROJ-16). Inside one, a question
  shows only once its line ends: the script waits, and nobody sees for what.
  [configure.md](configure.md) says how to keep a program from asking.
- **A variable set inside a part is lost after it:** a part runs in a shell of
  its own.
- **A step that can end without a word says what it left ready,** the path or
  the version, so its part is never empty.
- **A filter on the way must not hold lines back:** `sed` takes `-u`.
  Without it, every line of a step shows the time the step ended.
- **A progress bar shows once, as it ended:** `curl`'s, or the count of dpkg.
  It goes back and draws over its line, and would draw over the time too.
- **A script called by another prints its lines plain:** the caller's part
  gives them the time.

## Where it does not go

- **Where the output is the result,** read by another program or kept in a
  file: a linter, a report, a list. It is printed alone.
- **`bin/run` and `bin/watch`:** what they start writes its own log (LOG-01).
- **`bin/self-check`:** a line per lamp, with the lamp's name (PROJ-30).
  Inside `bin/build` it is a part like any other.

This governs new scripts, and an old one when it is next changed (CORE-01).
Only the `bin/configure` of a project is brought to it as work of its own.

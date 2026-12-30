- stories belong to the structure of a project: there is a project, and it
  must have stories
- what they are: small descriptions of what the project must do, how it must
  behave, how it must handle some situations
- it is a form of specification, a specification by example; or some small
  tests in plain language

# Stories

A project has stories: small descriptions of what it must do, how it behaves
and how it handles a situation. Together they are its specification, a
[specification by example](https://en.wikipedia.org/wiki/Specification_by_example).
Each is a small test in plain language, with the same test in code beside it.

![A story and its test side by side, the same test twice: Bea opens her app and goes to lunch, app_open(); 15 minutes later it is stopped, minutes_pass(15) and assert_app_stopped(); her next visit starts it again, app_open() and assert_app_running()](../img/rules/proj_stories.svg)

## One story, one file (PROJ-34)

    tests/stories/README.md                       the list, a line a story
    tests/stories/app_sleeps_when_idle.md         the story
    tests/stories/app_sleeps_when_idle.test.js    its test

```md
# App sleeps when idle

Bea opens her app and goes to lunch.

## Expected

15 minutes later it is stopped. Her next visit starts it again.

## Why

An app nobody visits costs nothing.
```

- **The title is a sentence:** what is so when the project does what it must.
  The file is named by it, in snake_case.
- **The example comes first:** who does what, in the order it happens. A
  person has a name and a value is a real one, "15 minutes", `notes.zip`;
  nothing is told from inside the code.
- **`## Expected`** is what that person sees then. Every sentence of it is
  one a test can check.
- **`## Why`** is what it is for, or what went wrong without it. Whoever
  changes the behavior later reads there what they would break.

A story takes the lines its example needs, seldom more than twenty. A second
situation is a second story.

## Its test

The test does what the story tells, in the same order, to the whole program,
started as a person starts it (PROJ-11), and checks what stands under
Expected. A story with no test is a promise nobody holds the project to.

What users do not notice is no story. What they do is one, even when a
single function makes it; that function's edge cases stay in the unit test
beside it (PROJ-10).

## When one is written

- New behavior its users notice brings its story and its test in the same
  commit. Behavior that changes, changes both.
- A bug in how the project handles a situation brings one too: its story
  was missing.
- A story may come before the code, which is then written to fit it. Its
  test comes with the code; until then its line in the list says so.
- What [Every point of view](../agents/every_point_of_view.md) tells before
  the work is kept here when it is new behavior: what the user sees, what an
  attacker is refused.

## The list

`tests/stories/README.md` has a line for each story: its title, linked to its
file. What the story tells stays in its file: told in the list too, the two
soon differ.

## A project that has none yet

It starts with the next new behavior. The stories of what it does already are
work of their own, and stories kept in another place stay there (CORE-01).

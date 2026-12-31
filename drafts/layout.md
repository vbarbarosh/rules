The basic layout of a project is as follows:

    bin/
    bin/build       alias bb='bin/build'
    bin/configure   the only command to run after git pull for preparing project for development
    bin/release     bin/release major|minor|patch
    bin/run         alias rr='bin/run'
    bin/test        alias tt='bin/test'
    bin/watch       alias ww='bin/watch'
    build/          results of bin/build (never commited)
    config/         project configuration is here; populated once, used as `const config = require('../config');`
    data/           place where app keeps its state (never commited)
    data/logs
    data/logs/2026-08-24.txt
    docs/           official docs
    img/            static images mostly for README.md
    notes/          working notes (hints and findings during development)
    src/
    src/agent/
    src/android/
    src/desktop-deno/
    src/desktop-electron/
    src/helpers/
    src/helpers/array_group.js
    src/helpers/array_group.test.js unit tests is always next to the file tested
    src/http/
    src/parser/
    tests/          a directory for test like playwright
    .env
    .env.example
    .gitignore
    Dockerfile
    LICENSE
    README.md
    package.json

- bin/run usually a thin alias to `npm start`
- bin/test usually a thin alias to `npm test`
- bin/build usually a thin alias to `npm run build`
- bin/watch usually a thin alias to `npm run watch`
- reasons for ^^^:
    - rr, tt, bb, ww much easier to type than `npm ...` alternatives
    - second, bin/run and friends is a universal approach for any project not
      just node.js; You could think of directory as of "program" with bin/ as
      its methods.


--- ✂️✨🤖✨ ⬇️ AI-Generated Content Below ⬇️ ✨🤖✨✂️ ---


# Project layout

Every project keeps one shape. A directory is a program, and `bin/` holds its
methods. The names are fixed, so every checkout answers the same questions the
same way: how to set it up, run it, test it, build it.

## bin/

Executable scripts, one per verb. They are the project's interface and work the
same in every language.

    bin/build      bb   produce build/
    bin/clean           delete all that is not committed, but data/; what is left is a fresh clone
    bin/configure       make a fresh checkout ready for development; the only command to run after git pull
    bin/release         release a new version: bin/release major|minor|patch; builds, copies build/ to dist/, commits dist/
    bin/run        rr   start the program
    bin/self-check      the application checks itself: one probe per thing it needs; the last step of bin/build
    bin/test       tt   run the tests
    bin/watch      ww   rebuild on change

In a node.js project, `run`, `test`, `build`, and `watch` are thin wrappers
over `npm start`, `npm test`, `npm run build`, and `npm run watch`. The
wrappers are still worth having:

- `rr`, `tt`, `bb`, `ww` are shorter than any `npm ...` form.
- The names hold for projects that are not node.js. The aliases never change;
  each project decides what its verbs do.

## Committed and not committed

- `bin/build` puts what it builds into `build/`. `build/` is temporary:
  it and everything in it are never committed. Taking something out of it
  into the repository is a decision of its own, as `bin/release` does with
  `dist/` (MP-54).
- `dist/` holds the released build — what `bin/release` ships. It is
  committed, at release time only (see
  [../packaging/packaging.md](../packaging/packaging.md)).
- There is one build. `bin/release` runs the same `bin/build`, with flags or
  environment variables if it needs them and after clearing the output if it
  needs to, then copies `build/` into `dist/` (MP-32).
- The build ends with the self-check. The last step of `bin/build` runs
  `bin/self-check`: the application's own check that it is fit to work, one
  probe per thing it needs, the programs it calls and what the build was to
  produce, each in its own strict shell and prefixed with its name, so the
  log says which one lit (the glossary's Self-check). A build that fails it
  ships nothing: an image is never made, `build/` is never released.
- `data/` holds runtime state, for example `data/logs/2026-08-24.txt`. Never
  committed.
- `bin/clean` deletes all that is not committed, but `data/`;
  `bin/clean --remove-data` deletes it too (PROJ-32, [clean.md](clean.md)).

## data/env

The environment lives in `data/env`, one `NAME=value` a line; `.env` is
obsolete (PROJ-06, MP-112). The file belongs to whoever runs the application,
not to the application: docker usually loads it, or the Dockerfile sets the
variables (MP-33). Docker is told the file's name, compose too, which looks
for `.env` by itself:

    docker run --env-file data/env app
    docker compose --env-file data/env up

`.env.example`, at the root, shows what goes in it.

An old project is not reworked (CORE-01). The advice for it is to move the
file and leave a link in its place, and whatever reads `.env` works as
before:

    mv .env data/env
    ln -s data/env .env

The link is not committed: `bin/configure` makes it (PROJ-02). Changes go to
`data/env` itself, for `sed -i` on `.env` puts a second file in the place of
the link.

## config/

Configuration lives in one place, `config/`, and it is the project's code.
`config/index.js` reads the environment variables, may load files, and gives
the application its configuration ready to use, so code reads it through one
path. A setting changed while the application runs is kept in `data/`, and
`config/` loads it from there (MP-97):

    const config = require('../config');

## src/

One subdirectory per part of the program: `src/http/`, `src/parser/`,
`src/agent/`, `src/android/`, `src/desktop-electron/`. Small shared functions
go to `src/helpers/`, one function per file.

A unit test sits next to the file it tests:

    src/helpers/array_group.js
    src/helpers/array_group.test.js

`tests/` holds suites that drive the whole program, such as playwright.
`tests/stories/` among them holds the project's stories: small descriptions
of what it must do, each with its test beside it (PROJ-34,
[stories.md](stories.md)).

## Documentation

- `README.md` stays short: what the project is and how to start it.
- `CHANGELOG.md`, in a project with releases, tells its users what changed,
  a line per change (REL-07, [changelog.md](changelog.md)).
- `docs/` holds the official documentation.
- `notes/` holds working notes: hints and findings made during development.
- `img/` holds static images, mostly for `README.md`.

## demos/

Small demos live in `demos/`: a short runnable file that shows how something
is used. The name is `demos/`, never `examples/`.

    demos/items_by.js

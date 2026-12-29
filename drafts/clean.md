- it makes sense to add one more script, bin/clean, which deletes everything
  there, whole: all temporary files, builds, caches
- node_modules, build, all that does not get committed; even the .env file;
  everything just flies away, without exception
- so bin/clean is a full one: the same as taking the whole directory, deleting
  it, and then cloning the repository again

# bin/clean

`bin/clean` deletes everything that is not committed. What is left is what a
fresh clone of the same commit holds: the same as deleting the directory and
cloning the repository again.

![A checkout with node_modules/, build/, .idea/, data/, data/env and edits not committed; bin/clean leaves the committed files alone, as a fresh clone has them, and bin/configure makes it work again](../img/rules/proj_clean_leaves_fresh_clone.svg)

## What goes

Everything, with no exception and no question:

- what is made again: `node_modules/`, `build/`, caches, downloads, temporary
  files;
- what is not: `data/`, `data/env` in it (PROJ-06), the editor's folder
  (`.idea/`), new files, edits of committed ones.

The second kind does not come back, so commit first.

Commits, branches and stashes stay: they live in `.git`.

## A key nobody can make again

What git must not have and nobody can make again, a signing key for one, has
a copy outside the checkout. `bin/configure` makes the copy, and puts the key
back after `bin/clean`.

- **The copy lies in the home directory,** in a folder of the project's own
  that only you can open (mode 700): `~/receipt-camera-signing/`.
- **There is none until `bin/configure` has run where the key is.** It runs
  there first, before `bin/clean` and before a second clone is set up: a clone
  that finds no copy makes a new key, and copies that one.
- **A key that is there is copied before any other step.** Made later, the copy
  would be missing when a download fails, and `bin/clean`, the next thing one
  tries, would delete the only key.
- **A new key is made by `bin/configure`, never by the build.** The build runs
  after it, so a key made there would have no copy either.
- **When the key and the copy differ, both are kept.** The key stays in use in
  its checkout and gets a copy of its own, once, under another name:
  `bin/clean` would delete the only one. A person settles which of the two
  comes back after `bin/clean`, and gives that one the copy's name.
- **Each run of `bin/configure` names the keys in the folder that are not in
  use.** After `bin/clean` the key in use is the copy, the two are the same,
  and nothing else would tell of the other key.

## The script

A copy of [bin/templ](../bin/templ) (PROJ-15) with these lines:

```bash
cd $scriptdir/..

# It takes no argument: --help, -n or a folder's name must not pass for a yes.
if [ $# -gt 0 ]; then
    echo "usage: clean    deletes all that is not committed, data/ and edits too" >&2
    echo "see first what would go: git status --short --ignored" >&2
    exit 1
fi

# With no .git here, git would take the repository around this folder.
if [ ! -e .git ]; then
    echo "$PWD: not the root of a git checkout" >&2
    exit 1
fi

{
    git reset --hard HEAD
    git clean -ffdx
} 2>&1 | part_print git
```

- It takes no argument. A script that never looks takes `--help`, `-n` or a
  folder's name for a yes, and deletes everything. This one prints its usage
  and stops, as `bin/release` does (REL-06).
- `git reset --hard HEAD` takes back edits and deletions, and the new files
  already added; `git clean` leaves all three. Before the first commit there
  is no `HEAD`: it fails, and nothing is deleted.
- `git clean` deletes new files, with `-d` new folders, with `-x` what
  `.gitignore` names, and with the second `-f` a folder that is a repository
  of its own.
- `git clean` works in the folder it is started in, so the script goes to the
  project's root first.

## A folder git cannot delete

`git clean` deletes as you, so a folder of another user stays, and so does one
that lets nobody write. Containers leave both under `data/`: a database's
files, podman's image store. git says "Permission denied", deletes the rest
and fails, and fails again on every later run.

In a project whose containers write there, the `git clean` line of `bin/clean`
runs as somebody who can delete it all:

| The containers run in | The line                         |
|-----------------------|----------------------------------|
| podman, without root  | `podman unshare git clean -ffdx` |
| docker                | `sudo git clean -ffdx`           |

- The containers are ended first: one that still runs goes on without its
  files, and holds its name.
- `git reset` stays as it is: under `sudo`, the files it puts back would
  belong to root.
- With `sudo`, a `sudo -v` before the part asks for the password (PROJ-17).
- A folder of your own that lets nobody write needs only `chmod -R u+w`.

## What proves a fresh clone

Two commands, and both print nothing:

```bash
git status --short     # an edit, a file deleted, a new one
git clean -ndffx       # an ignored file, an empty folder
```

One is not enough. `git status` names no empty folder, not even with
`--ignored`, and `git clean` names no edit.

## Its pair, bin/configure

After `bin/clean`, `bin/configure` alone makes the project work again, as
after a fresh clone (PROJ-02). Run one after the other, they show whether it
does: a step someone once did by hand, and never wrote down, is missing at
once.

Try it in a second clone, not in the one that holds your work, and commit
there first whatever you are trying: an uncommitted `bin/clean` deletes
itself, and puts the old `bin/configure` back.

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

![A checkout with node_modules/, build/, .idea/, .env, data/ and edits not committed; bin/clean leaves the committed files alone, as a fresh clone has them, and bin/configure makes it work again](../img/rules/proj_clean_leaves_fresh_clone.svg)

## What goes

Everything, with no exception and no question:

- what is made again: `node_modules/`, `build/`, caches, downloads, temporary
  files;
- what is not: `.env`, `data/`, the editor's folder (`.idea/`), new files,
  edits of committed ones.

The second kind does not come back, so commit first. What git must not have
and nobody can make again, a signing key for one, is kept outside the
checkout too, where `bin/configure` finds it.

Commits, branches and stashes stay: they live in `.git`.

## The script

A copy of [bin/templ](../bin/templ) (PROJ-15) with these lines:

```bash
cd $scriptdir/..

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

- `git reset --hard HEAD` takes back edits and deletions, and the new files
  already added; `git clean` leaves all three. Before the first commit there
  is no `HEAD`: it fails, and nothing is deleted.
- `git clean` deletes new files, with `-d` new folders, with `-x` what
  `.gitignore` names, and with the second `-f` a folder that is a repository
  of its own.
- `git clean` works in the folder it is started in, so the script goes to the
  project's root first.

## Its pair, bin/configure

After `bin/clean`, `bin/configure` alone makes the project work again, as
after a fresh clone (PROJ-02). Run one after the other, they show whether it
does: a step someone once did by hand, and never wrote down, is missing at
once. Try it in a second clone, not in the one that holds your work.

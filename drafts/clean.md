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
- **A key that is there is copied before any other step,** the questions too.
  Made later, the copy would be missing when a password is refused or a
  download fails, and `bin/clean`, the next thing one tries, would delete the
  only key.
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
that lets nobody write. Containers leave both: a database's files, podman's
image store. git says "Permission denied", deletes the rest and fails, and
fails again on every later run.

In a project whose containers write as root, or as a user of their own, the
`git clean` line of `bin/clean` runs as somebody who can delete it all. Two
more lines come before the script's own, always; the next section has them:

| The containers run in | The line                         |
|-----------------------|----------------------------------|
| podman, without root  | `podman unshare git clean -ffdx` |
| docker                | `sudo -n git clean -ffdx`        |

- **Containers that run as you need neither:** what they write is yours. In
  podman that is `--userns=keep-id`, in docker `-u` with your ids.
- **The command `docker` may be podman,** under docker's name. A script that
  calls it asks which it is on every run, as below: a line chosen on one
  machine fails on another.
- `git reset` stays as it is: under `sudo`, the files it puts back would
  belong to root.
- With `sudo`, a `sudo -v` before the part asks for the password, and only
  where something in the checkout is not yours (PROJ-17).
- A folder of your own that lets nobody write needs only `chmod -R u+w`, a
  committed one too.

## A committed folder given to a container

A folder is often in git, by a `data/app/.gitkeep`, only for a container to
write in. It belongs to the container's user then: somebody ran
`chown 1000:1000 data/app`, or the image takes its folder at every start, as
redis's does.

git keeps no owner and says nothing of one. `git clean` empties such a folder
and leaves it to that user. Where its files are that user's too, or it is
closed to others, `git reset --hard` cannot write in it: it fails, `git clean`
never runs, and so on every later run.

So wherever containers write as somebody else, two lines come before the two
of the script above, and give such a folder back first. They stand there even
where there is none: a folder is given away by hand, and nothing in the
project tells. With docker it is `sudo -n` in place of `podman unshare`:

```bash
git read-tree HEAD
find . -type d ! -user $(id -u) -prune -exec podman unshare chown -R --reference=. {} +
git reset --hard HEAD
podman unshare git clean -ffdx
```

- `git read-tree HEAD` writes no file, only git's index, and that from
  nothing: git then takes every file for changed, and `git reset --hard`
  writes each one again, as yours. What was added is new again, and goes with
  the rest. Before the first commit it fails, and nothing is deleted.
- `find` looks as you, and stops at a folder that is not yours. The one above
  it is yours, so no container can put a link in its place, and `chown -R`
  follows none below it.
- A file of the real root in a folder of yours needs no `chown`: git writes it
  again, or deletes it. Without root podman could not give it back: Electron's
  sandbox is one (PROJ-17), and `sudo git pull` leaves others.
- A folder of the real root podman can neither give back nor empty. `chown`
  names it, the edits are taken back all the same, and git fails at it on
  every run, until `sudo chown -R $(id -u):$(id -g) .` gives it back. One in
  `.git` is only named.
- `--reference=.` gives a folder to whoever has the checkout's own, to you,
  under `podman unshare` and under `sudo` alike.
- git keeps no mode of a folder either: one opened with `chmod 777` stays
  open. What a container needs of a folder, `bin/configure` gives it, or the
  container's own start: done by hand, it is missing in the next clone too
  (PROJ-02).

## Its containers end first

One that still runs goes on without its files, and holds its name: compose,
told to start it again, finds it running, and what it writes from then on is
in no folder. It can also lead `bin/clean` out of the checkout: a link that it
puts in a folder's place while `git clean` is there is followed, by somebody
who can delete it all.

`bin/clean` ends the containers of its own checkout and no others. It knows
them by their folders, never by a name: `docker compose down` goes by the name
of the folder, and ends the containers of another checkout that has the same.

```bash
# Reads the folders of a container, and tells whether it is of this checkout:
# Compose was started in it or below it, or a part of it is mounted. An agent's
# box is not: it has the whole of it mounted.
function is_of_checkout
{
    local kind dir is_part=
    while read -r kind dir; do
        if [ "$dir" -ef . ]; then
            [ $kind = compose ]
            return $?
        fi
        if [[ `realpath -m "${dir:-/}"` == "$PWD"/* ]]; then
            is_part=1
        fi
    done
    [ "$is_part" ]
}

# With no docker here there are no containers to end, and all is done as you.
as_owner=
if command -v docker >/dev/null; then

    # `docker` may be podman under docker's name.
    if docker --version | grep -q podman; then
        as_owner="podman unshare"
        rm_options=--depend
    else
        rm_options=

        # A password only where something here is not yours.
        if [ "`find . ! -user $(id -u) -print -quit`" ]; then
            as_owner="sudo -n"
            sudo -v
        fi
    fi

    {
        echo "ending those of $PWD"

        # Compose writes the folder it was started in on each of its
        # containers. One started by hand has only its mounts.
        format='compose {{index .Config.Labels "com.docker.compose.project.working_dir"}}{{range .Mounts}}
mount {{.Source}}{{end}}'
        names=`docker ps -a --format '{{.Names}}'`
        for name in $names; do
            # One that is gone by now is no error: podman ends with a
            # container those that need it. Any other failure shows.
            dirs=`docker container inspect --format "$format" $name \
                2> >(grep -iv 'no such container' >&2)` || continue
            if is_of_checkout <<< "$dirs"; then
                docker rm -f $rm_options $name
            fi
        done
    } 2>&1 | part_print containers
fi

{
    # With no commit yet it fails here, and nothing is deleted. git then takes
    # every file for changed, and writes each one again, as yours.
    git read-tree HEAD

    # A folder given to a container's user is yours again, and git can write
    # in it. One of the real root podman can only name, and git fails at it.
    find . -type d ! -user $(id -u) -prune \
        -exec $as_owner chown -R --reference=. {} + \
        || echo "not to be given back from here; once: sudo chown -R $(id -u):$(id -g) ."
    git reset --hard HEAD
    $as_owner git clean -ffdx
} 2>&1 | part_print git
```

- `-ef` and `realpath` compare the folders and not their paths: Docker Compose
  writes the path as it was typed, through a link too.
- One that has the whole checkout mounted goes on, unless Compose started it:
  an agent's box has, and the agent would lose its session.
- Without `--depend` podman keeps a container that another one `depends_on`.
  Docker has no such option and needs none.
- `2>/dev/null` in place of `grep` would hide a real failure too. `2>&1` would
  put into `dirs` the line that podman's `docker` prints on every call,
  "Emulate Docker CLI using podman", and Compose's would not be found.
- Where ending a container loses work, `bin/clean` names it and stops, before
  it deletes anything.

## What proves a fresh clone

Three commands, and all print nothing:

```bash
git status --short          # an edit, a file deleted, a new one
git clean -ndffx            # an ignored file, an empty folder
find . ! -user $(id -u)     # a file or a folder of somebody else's
```

One is not enough. `git status` names no empty folder, not even with
`--ignored`, `git clean` names no edit, and neither names an owner.

## Its pair, bin/configure

After `bin/clean`, `bin/configure` alone makes the project work again, as
after a fresh clone (PROJ-02). Run one after the other, they show whether it
does: a step someone once did by hand, and never wrote down, is missing at
once.

Try it in a second clone, not in the one that holds your work, and commit
there first whatever you are trying: an uncommitted `bin/clean` deletes
itself, and puts the old `bin/configure` back. The clone's containers are at
work then, started with the same `HOME`: podman without root shows no others,
and `bin/clean` would end none and still succeed.

Where agents work, the project's `AGENTS.md` says what `bin/clean` deletes,
and that no agent runs it in the folder it works in: agents leave their work
uncommitted, and the name reads like `make clean`.

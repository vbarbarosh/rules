- it makes sense to add one more script, bin/clean, which deletes everything
  there, whole: all temporary files, builds, caches
- node_modules, build, all that does not get committed; even the .env file;
  everything just flies away, without exception
- so bin/clean is a full one: the same as taking the whole directory, deleting
  it, and then cloning the repository again
- what it does: 1) data -> tmp/; 2) rm -rf $PWD; 3) git clone; 4) restore the
  data dir
- in essence: rm -rf node_modules, rm -rf build
- bin/clean also removes docker images/containers
- bin/clean --remove-data: rm -rf data too

# bin/clean

`bin/clean` resets a checkout. It does the same as putting `data/` aside,
deleting the directory, cloning the repository again and putting `data/` back.
What is left is a fresh clone of the same commit, and `data/` as it was. The
project's Docker containers and images go too.

`bin/clean --remove-data` deletes `data/` as well.

![A checkout with node_modules/, build/, containers and images, .idea/, new files and edits, and data/ with data/env in it; bin/clean leaves what a fresh clone has and data/ as it was, and bin/configure makes it work again](../img/rules/proj_clean_leaves_fresh_clone.svg)

## What goes

Everything but `data/`, with no question:

- what is made again: `node_modules/`, `build/`, caches, downloads, temporary
  files, the project's containers and images;
- what is not: the editor's folder (`.idea/`), the `.env` of an old project,
  new files, edits of committed ones.

The second kind does not come back, so commit first. With `.env` goes the
password of a database that stays in `data/`: move the file to `data/env`
first, and leave `.env` a link to it (PROJ-06, [layout.md](layout.md)). The
link goes each time, and `bin/configure` makes it again.

## What stays

- **`data/`, just as it is:** what the program and its containers keep
  (PROJ-18), and the settings in `data/env` (PROJ-06).
- **Commits, branches and stashes:** they live in `.git`.

A project that keeps something elsewhere too, in `data-notes/` for one, says so
in the script: `stays='data*'`.

`bin/clean --remove-data` is for a start from nothing. What a container wrote
as another user is not yours to delete, and is named. Delete it with
`podman unshare rm -rf data`, or with `sudo rm -rf data` where docker is real,
and run `bin/clean --remove-data` again.

## A key nobody can make again

What git must not have and nobody can make again, a signing key for one, has
a copy outside the checkout. `bin/configure` makes the copy, and puts the key
back after `bin/clean`.

- **The key is not kept in `data/` instead.** `.dockerignore` leaves that folder
  out, so an image's build would find no key, and `bin/clean --remove-data`
  deletes it.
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

# data/ stays, unless it is asked to go too. Anything else, --help or a
# folder's name, must not pass for a yes.
stays=data
if [ "$*" = --remove-data ]; then
    stays=.git
elif [ $# -gt 0 ]; then
    echo "usage: clean                  deletes all that is not committed, but data/" >&2
    echo "       clean --remove-data    deletes data/ too" >&2
    echo "see first what would go, data/ aside: git status --short --ignored" >&2
    exit 1
fi

# With no .git here, git would take the repository around this folder.
if [ ! -e .git ]; then
    echo "$PWD: not the root of a git checkout" >&2
    exit 1
fi

# As if data/ were put aside, the repository cloned again and data/ put back.
{
    # With no commit yet it fails here, and nothing is deleted. The index is
    # read anew, so that a file hidden from git is written back too.
    git reset -q HEAD
    git read-tree HEAD

    # What is not yours to delete is named, and this fails at the end.
    find . -mindepth 1 -maxdepth 1 ! -name .git ! -name "$stays" \
        -exec rm -rf --one-file-system {} + || code=$?
    git checkout -- . ":!$stays"
    exit ${code:-0}
} 2>&1 | part_print git
```

- It takes one option. A script that never looks takes `--help`, `-n` or a
  folder's name for a yes, and deletes everything. This one prints its usage
  and stops, as `bin/release` does (REL-06).
- `git reset` and `git read-tree` write no file, only git's index. What was
  added is new again, and goes with the rest; a merge left halfway ends.
  Before the first commit `git reset` fails, and nothing is deleted.
- `git checkout` writes back every committed file, and touches none in `data/`.
- What is not yours to delete, `node_modules/` after `sudo npm install` for
  one, is named. The rest is done all the same, and the script fails.
- Stopped midway it may leave the folder empty: `git checkout -- .` writes back
  what is committed, `bin/clean` too.
- A terminal or an editor in a folder below the checkout's own has to open it
  again.

## Its containers and images

An image carries the code and never the data (PROJ-19), so `bin/build` and
`bin/run` make both again. A project that has them puts one of these two parts
into the script, right before "As if data/ were put aside", and names them in
its usage. With both, the one for Compose stands first: podman does not remove
a container that another one needs.

Started with Compose: the containers of this folder, and the images that the
file names.

```bash
# Its containers and images are made again, as node_modules/ is. Stopped, not
# killed: a database closes its files in data/, which stays.
if command -v docker >/dev/null; then
    {
        ours="label=com.docker.compose.project.working_dir=$PWD"
        docker ps -q --filter "$ours" | xargs -r docker stop

        # tac is for podman: it lists the oldest first, and does not remove one
        # that a newer one needs.
        docker ps -aq --filter "$ours" | tac | xargs -r -n1 docker rm -f

        # An image that is not there, or that a container elsewhere uses, is
        # named and passed over.
        sed -n 's/^ *image: //p' docker-compose.yaml | xargs -r docker rmi || true
    } 2>&1 | part_print docker
fi
```

Started with `docker run`: every tag of the project's own image,
`receipt-camera` here, and what runs on it, from another clone too.

```bash
# Its containers and images are made again, as node_modules/ is.
if command -v docker >/dev/null; then
    {
        # The name is compared whole: asked for receipt-camera, podman gives
        # other/receipt-camera too. It lists an image built here under
        # localhost/, one from Docker Hub under docker.io/.
        images=`docker images --format '{{.Repository}} {{.ID}}'`
        ids=`echo "$images" | sed -n -E 's#^((localhost|docker\.io)/)?receipt-camera ##p' | sort -u`

        # Each tag may be an image of its own, with containers of its own. No
        # docker stop first: one started with --rm then goes by itself, and
        # removing it fails.
        for id in $ids; do
            docker ps -aq --filter ancestor=$id | xargs -r docker rm -f
            docker rmi -f $id
        done
    } 2>&1 | part_print docker
fi
```

- **Why not `docker compose down --rmi all`:** it goes by the folder's name,
  and ends the containers of another checkout whose folder has the same name.
  It also reads the whole file, and stops at a variable that was in `.env`.
- **Containers that somebody works in are not ended,** the boxes of agents in
  ai-box for one. There the script names them and stops before anything goes.
- **A container started through a link to the checkout runs on.** Docker's
  Compose notes the folder as it was typed, and the script asks for the real
  one: `docker compose down` ends it.
- **A named volume stays,** with `--remove-data` too: it may hold data.
  `docker volume rm` deletes it.
- **An image that lost its name to a newer build stays.** Nothing tells it from
  another project's: `docker image prune` deletes those of all.
- **Where `docker` points to another machine** (`docker context`), the
  containers and images there go.
- **With docker switched off,** or a container that cannot be removed, the
  script stops before anything is deleted. On a machine without docker it
  passes this part over.

## What proves a fresh clone

Two commands, and both print nothing:

```bash
git status --short -- . ':!data'    # an edit, a file deleted, a new one
git clean -ndffx -e /data           # an ignored file, an empty folder
```

One is not enough: `git status` names no empty folder, not even with
`--ignored`, and `git clean` names no edit. With `stays='data*'` in the script
it is `data*` in both. Either may warn that it could not open a folder in
`data/`, one that a container closed to you: that is no finding.

## Its pair, bin/configure

After `bin/clean`, `bin/configure` alone makes the project work again, as
after a fresh clone (PROJ-02). After `bin/clean --remove-data` it does so on a
machine that never had the project: a step someone once did by hand, and never
wrote down, is missing at once.

Try it in a second clone, not in the one that holds your work, and commit
there first whatever you are trying: an uncommitted `bin/clean` deletes
itself, and puts the old `bin/configure` back.

Where agents work, the project's `AGENTS.md` says what `bin/clean` deletes,
and that no agent runs it in the folder it works in: agents leave their work
uncommitted, and the name reads like `make clean`.

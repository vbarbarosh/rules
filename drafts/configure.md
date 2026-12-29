- bin/configure sets up the whole environment; I run it and it does everything
- sometimes it needs sudo
- every question it may have (sudo password included) is asked at the very start, before any work
- once the work has started, no more questions; everything is considered settled
- never: started, working, then stuck halfway waiting for a sudo password
- e.g. electron: the downloaded chrome-sandbox needs its attributes set through sudo
    - configure checks for it at the very start; not there yet -> sudo will be needed -> ask for it at the start


# bin/configure

`bin/configure` makes a checkout ready in one run. It sets up everything,
what the project needs to run and what it takes to work on it, the steps
that need `sudo` included. After a `git pull`, in a fresh clone and after
[`bin/clean`](clean.md) it is the one command to run (PROJ-02).

Each step is a part of its output, and every line shows the time
(PROJ-33, [script_output.md](script_output.md)).

## Questions come first

Every question the script may ask — the `sudo` password, a choice, a key — is
asked at the very start, before any work. Once the work has started there are
no more questions: everything is settled. The script never stops halfway,
waiting for a password, and no question is asked inside a part, where it
would not show.

So the script first works out what the run will need. When a step will need
`sudo`, it takes it up front with `sudo -v`, and the later `sudo` calls reuse
it.

Between its questions and its first part it closes its input:

```bash
if [ "$packages" ]; then
    sudo -v
fi
exec </dev/null
```

The line stands in no `if`. A question often does, as most runs need no
password, and with the line in there too a run that asks nothing keeps its
input open.

A program that asks all the same then gets no answer. It takes its default, or
it fails at once, its question in the output. With the input open it would
wait, and nobody would see for what: `npx` does, before it downloads a
package.

## Example: apt

`apt-get install -y` answers apt's own question alone. A package may still ask
about its settings, and dpkg about a settings file changed on this machine.
This asks nothing:

```bash
{
    sudo -n apt-get update
    sudo -n env DEBIAN_FRONTEND=noninteractive apt-get install -y \
        -o Dpkg::Options::=--force-confold ffmpeg
} 2>&1 | part_print apt
```

- `apt-get update` comes first: a new machine has no lists of packages yet.
- `DEBIAN_FRONTEND=noninteractive` makes a package take its defaults. The
  closed input does not: this question goes to the terminal itself.
- `env` stands after `sudo`, which drops what is set before it.
- `--force-confold` keeps the changed file as it is. The package's new one is
  put beside it, `<name>.dpkg-dist`.

## Example: Electron

Electron's downloaded `chrome-sandbox` has to be owned by root with mode 4755,
set through `sudo`. The script checks it at the start, and the check predicts
the state after the install: when the file is not there yet, or not set that
way, or the install will put a new Electron in place (the lock file wants a
version other than the installed one), `sudo` will be needed, so it is asked
for right away:

```bash
sandbox=node_modules/electron/dist/chrome-sandbox
wanted=`node -p "require('./package-lock.json').packages['node_modules/electron'].version"`
installed=`node -p "require('electron/package.json').version" 2>/dev/null` || true
if [ "$wanted" != "$installed" ] || [ "`stat -c %U:%a $sandbox 2>/dev/null`" != "root:4755" ]; then
    sudo -v
fi
exec </dev/null

npm install 2>&1 | part_print npm

if [ "`stat -c %U:%a $sandbox`" != "root:4755" ]; then
    sudo -n chown root:root $sandbox
    sudo -n chmod 4755 $sandbox
fi
```

On a fresh checkout Electron is not there yet and the probe fails. `|| true`
lets the script go on to ask for `sudo`: in strict mode a failed assignment
ends it at once, without a word.

`npm ci` removes `node_modules`, so a script that runs it always needs `sudo`
for the sandbox. The later calls are `sudo -n`: should the ticket be gone,
they fail at once with a clear message instead of stopping at a prompt.

`sudo -v` holds for a while, 15 minutes on a default setup. When the run can
take longer, the script keeps it fresh in the background, so no prompt shows
up later:

```bash
sudo -v
while sleep 60; do sudo -n true; done 2>/dev/null &
keepalive=$!
trap 'kill $keepalive; rm -rf $tempdir; echo -e "$EXIT_MESSAGE"' EXIT
```

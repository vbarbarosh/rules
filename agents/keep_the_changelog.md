- a project must have a changelog, and the agent must maintain it

# Keep the changelog

`CHANGELOG.md` tells the users of a project what changed, and the agent
keeps it. A change they will notice brings its line in the same commit;
nobody has to ask for it.

It is one case of [Consequences first](consequences_first.md): who will
notice the change is asked before it goes in, not on the day of the
release.

![The question asked of every change, will its users notice it: yes, one commit holds the change and its line, bin/release puts the version over the lines, and the user reads them before the update; no, a commit with no line, a refactoring or a test; below, crossed out: commits with no lines, and at the release the lines are guessed from the titles](../img/guides/keep_the_changelog.svg)

## Why

Whoever makes a change knows, that day, what it does for a user. At the
release only the commit titles are left: they name places in the code, and
do not say which of them a user would notice. Lines left for later are
guessed or never written, and users learn what changed from what stopped
working.

## The rule

1. **Ask of every change: will its users notice it?** Users are whoever
   installs, calls, runs or reads the project. A new option, a fixed bug,
   another default, another text on the screen: yes. A refactoring, a
   test, a build change: no, and the commit goes without a line.
2. **Write the line in the same commit,** under `## Unreleased` of
   `CHANGELOG.md`: what is so now, in the users' words, "Export keeps the
   order of the columns", not "columns sorted by their index". What no
   longer works goes first, with what to do instead.
3. **Keep the lines true until the release.** A change undone before it
   was released takes its line away; one done over changes its line. The
   list is what the release brings, not how it came to be.
4. **Start the file where there is none.** A project with releases and no
   `CHANGELOG.md` gets one, in a commit of its own: `# Changelog`,
   `## Unreleased` with what changed since the last release, and the
   heading of that release, which closes the file.
5. **Leave the versions to `bin/release`.** It puts the version and the
   date over the lines; nobody writes that heading by hand.

The form of the file is
[REL-07](https://vbarbarosh.github.io/rules/docs/rules.html#REL-07).

- a project must have a changelog
- and the agent must maintain it

# Changelog

A project with releases has a `CHANGELOG.md` at its root: what changed for
whoever uses the project, a line per change. It is read before an update:
what is new, what broke, what to do about it.

![CHANGELOG.md: two new lines gather under Unreleased, each written with its change, in the same commit; bin/release puts the version and the date over them; below, the lines of 1.4.0, where what no longer works goes first, with what to do instead](../img/rules/rel_changelog.svg)

## The file (REL-07)

```md
# Changelog

## Unreleased

- Dark theme, switched in the header
- Export keeps the order of the columns

## 1.4.0 · 2026/12/25

- Node 20 no longer works: use Node 22
- Upload takes several files at once
```

- The newest version is on top. A heading is the version and the date of
  its release.
- `## Unreleased` always stands, empty after a release. Every new line
  goes under it.
- A line says what is so now, in the users' words: "Export keeps the order
  of the columns", not "columns sorted by their index". One change, one
  line, with no headings by kind.
- What no longer works goes first, with what to do instead.
- An npm package ships the file. Where `package.json` has a `files` list,
  `CHANGELOG.md` is in it: npm adds only the README and the licence by
  itself. With no list npm ships everything, and none is made for this:
  one that names the changelog alone would leave the code out.

## A line comes with its change (GIT-06)

![Left for the release, the lines are looked for among commit titles: which did users notice? With the change, one commit holds the file it changes and its line in CHANGELOG.md](../img/rules/git_changelog_line.svg)

The commit that makes a change its users notice adds its line too. Whoever
makes the change writes it, an agent too: that day they know what it does
for a user, and at the release nobody remembers. Users are whoever
installs, calls, runs or reads the project.

| A line                                      | No line                             |
|---------------------------------------------|-------------------------------------|
| something new to use                        | a refactoring                       |
| a released bug, fixed                       | a test, a CI workflow               |
| another default, another text on the screen | a comment                           |
| something removed or renamed                | a bug fixed before a release had it |

Commit titles do not replace the file. A title names a place in the code
(GIT-01), for whoever works on it, and most commits change nothing for a
user.

## At the release (REL-02)

`bin/release` stops when no line stands under `## Unreleased`: they were
forgotten. After the bump it puts the version and the date over them. Both
steps are in the script of [packaging.md](../packaging/packaging.md).

## A project that has none yet

The file starts with what changed since the last release, under
`## Unreleased`. The heading of that release closes it, so a reader knows
since when; older ones are not told again. Before the first release one
line is enough, `- First release`, with no heading to close it. This
governs new work; an existing project is given its file as work of its own
(CORE-01).

## References

- [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), by Olivier
  Lacan: a changelog is for people, not a dump of the git log. The
  `Unreleased` section on top is from there.

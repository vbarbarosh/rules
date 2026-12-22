- Other audits too, not only of rules.

# Dependency audit: what the project installs

Every package the project installs, its own and theirs, read against what
is known about them: the advisories published against a version, the
versions released since, and the lock file against what is installed. The
lock file is the list: it names every package at its exact version, so the
audit reads what really runs, not the ranges in `package.json`.

![package.json, its ranges, and package-lock.json, the exact versions, read three ways: npm audit against the published advisories, two found through eslint, cross-spawn 7.0.6 critical and minimatch 11.0.8 low; npm outdated against the versions since, 8 behind, one of them a major version; npm ls against node_modules, nothing missing. npm audit fix: cross-spawn 7.1.2, minimatch 11.0.12, npm audit 0](../img/audits/dependency_audit.svg)

## Three questions, three commands

1. **Is a version installed that is known to be broken?** `npm audit`
   reads the lock file against the registry's advisories: each one names a
   package, the versions it hits, its severity and the version that fixes
   it.
2. **How far behind is it?** `npm outdated`: the version installed, the
   newest the range in `package.json` allows, and the newest of all; a
   major version is a change of its own, read before it is taken.
3. **Is what runs what the lock says?** `npm ls`: a package missing,
   extra or at another version than the lock means the tests ran on
   something else.

## In this rulebook

On 2026/12/10, 194 packages: `npm audit` found two advisories, both
reached through eslint 10.15.0. cross-spawn 7.0.6 was critical, a command
injection when a program is started on Windows; minimatch 11.0.8 was low.
`npm audit fix` moved both to fixed versions, cross-spawn 7.1.2 and
minimatch 11.0.12, two packages of the lock file and nothing added or
removed; the lint and the 429 unit tests passed on it, and `npm audit`
found 0. `npm outdated` listed 8 packages behind, one a major version,
@stylistic/eslint-plugin 5 to 6; `npm ls` found nothing missing.

## Fits when

- **Before a release, and every few weeks between:** advisories are
  published against versions already installed, with no change of the
  project's own.
- **Before a dependency's major version is taken.**

## Not when

- **The project's own code:** a [security audit](security_audit.md) reads
  what the project itself does with its input.

## Prompt for an agent

Copy it into an agent working in the project:

```
Audit what this project installs, and change nothing: no install, no fix.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/dependency_audit.md
- npm audit: each advisory, its package, how it is reached, its severity and the
  version that fixes it.
- npm audit fix --dry-run: what a fix would change in the lock file.
- npm outdated: what is behind, and which of it is a major version.
- npm ls: anything missing, extra or at another version than the lock says.
- With another package manager, its own commands for the same four questions.
- Hand over the upgrades in the order to take them.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

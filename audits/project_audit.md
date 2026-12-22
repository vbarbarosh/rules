- A page of audits: the rules of auditing, with examples of different
  audits.

# Project audit: the whole repository, one note

The whole repository read as it stands on one day: its code, its docs, its
tests, its build and its published pages, each against its rules and
against what it says of itself. It hands over one note,
`notes/audit-<YYYY-MM-DD>.md`. The projects keep no issue tracker: the
finding register of the newest note is the issue list, and the next audit
starts from it (DOC-06).

![The audit note in its order, title and repository line, scope with what did not run, verdict, finding register, findings, what is good, order of work, prior findings, inventory; its register of 268 open findings, 4 high, 73 medium, 191 low, carried into the next audit, each prior finding fixed, still open or withdrawn](../img/audits/project_audit.svg)

## The note, in its order (DOC-07)

1. **Title and repository line:** the branch, the commit, the size.
2. **Scope:** every check that ran, and each that did not (DOC-08).
3. **Verdict:** the main risk in a paragraph, then health at a glance, a
   row for each area.
4. **Finding register:** every finding in one table: its id, severity,
   area and status.
5. **Findings:** a section each, `### RULES-387 … (low)`, with its file
   and line and its evidence (DOC-09).
6. **What is good, the order of work, the status of prior findings, the
   file inventory.**

## In this rulebook

The notes are in `notes/`. The audit of 2026/12/05 ran the lint and the
unit tests, the browser tests under load, every link, picture and URL, the
published site, the packed package and the commit titles, and said what it
did not run: Firefox, WebKit and real phones. It found 73 findings, 0 high,
21 medium and 52 low, and carried 195 from the audit before: 268 open, the
list of work.

## Fits when

- **Nothing has looked at the whole for a while:** what no single change
  brought in, a link that broke, a test nothing runs, shows only here.
- **Before a release, or before the project is handed over.**

## Not when

- **One change to check:** that is verification, by whoever made it.
- **One question to answer:** a
  [consistency audit](consistency_audit.md), a
  [dependency audit](dependency_audit.md) or another of these guides each
  answers one, faster.

## Prompt for an agent

Copy it into an agent working in the project:

```
Audit this repository as a whole, as it stands today, and change nothing in it.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/project_audit.md
- Run every check the project has, its lint, tests and build, and read what each
  printed to its end.
- Check every link, picture and command in the docs, and the docs against the code.
- If notes/ holds an earlier audit, start from its register: each prior finding
  fixed, still open or withdrawn.
- The note in this order: title, repository line, scope, verdict with health at a
  glance, finding register, findings, what is good, order of work, status of prior
  findings, file inventory.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

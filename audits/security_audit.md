- Other audits too, not only of rules.

# Security audit: an attacker's reading

The project read as someone outside would read it, looking for what they
can make it do. Every place where input from outside crosses in, a file, a
folder, a request, a field, an argument, is a boundary; the audit follows
the input across it and asks what runs with it, what it can read, change or
flood. A finding names the boundary, what crosses and what it reaches,
with its proof; never a ready attack.

![The linter given a folder: the folder and its .git configuration come from outside, across the trust boundary; bin/lint runs git in that folder; git runs the program the folder's own configuration names in core.fsmonitor: input from outside runs. The fix at the boundary: git run with core.fsmonitor turned off, or the folder named trusted in LINTING.md](../img/audits/security_audit.svg)

## How

1. **Draw the boundaries:** what comes from outside, a file, a folder, a
   request, an environment variable, and what the project trusts.
2. **Follow each input across:** what is it passed to, which program runs
   with it, what can it name?
3. **Look for what was left behind:** keys, tokens, addresses and host
   names, in the tree and in its history; a secret removed from the tree
   is still in the commit that added it.
4. **Prove each finding** in a scratch copy, its effect and nothing more,
   and say how it is closed.

## In this rulebook

The audit of 2026/12/05 read the one place where the linter runs another
program in a folder it is given (RULES-387). `bin/lint` asks git which
files the folder ignores, and git, run in that folder, honours that
folder's own configuration, which may name a program to run in
`core.fsmonitor`. A scratch folder showed it: linting it ran the program
its configuration named. The fix is at the boundary: git run with
`-c core.fsmonitor=false`, or `LINTING.md` saying that the folder linted
is trusted. The same audit found no secret in the tree or in the 44
commits it read.

## Fits when

- **A tool that reads what others hand it:** a linter, a build, an
  upload, a parser.
- **Before a project is published,** and after a change to where its
  input comes from.

## Not when

- **What it installs:** a [dependency audit](dependency_audit.md) reads
  the advisories published against its packages.

## Prompt for an agent

Copy it into an agent working in the project:

```
Read this project as an attacker would, to find what someone outside can make it
do; change nothing in it.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/security_audit.md
- List every place input from outside crosses in: files, folders, requests,
  fields, arguments, environment variables.
- Follow each input across: what is it passed to, which program runs with it, what
  can it name, read or change?
- Search the tree and its whole history for keys, tokens, passwords, addresses and
  host names.
- Prove each finding in a scratch copy, its effect and nothing more, and say how it
  is closed at the boundary. Never write out a ready attack.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

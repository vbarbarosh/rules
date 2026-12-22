- A page of audits: the rules of auditing, with examples of different
  audits.
- Other audits too, not only of rules.

# Side by side: eight audits of one project

An audit reads a whole as it stands on one day and hands over what it
found; it changes nothing. The kinds differ in what they read and what they
ask: one reads everything, one the rules against each other, one proves
what it can, one reads each rule alone, one looks for what is said twice,
and the others read what the project installs, what someone outside can
reach and what every reader meets.

![Eight audits, one row each, against the four parts of the project they read, rules, code, dependencies and pages, and what each hands over: the project audit reads all four and hands over one note; the consistency, the formal and the clarity audits read the rules; the overbloat audit the rules and the code; the dependency audit the dependencies; the security audit the code and the dependencies; the accessibility audit the pages](../img/audits/side_by_side_audits.svg)

## The question each asks

- **Project audit: how does the whole stand?** Every part, one note, its
  findings the issue list.
- **Consistency audit: can every rule be followed at once?** Two rules
  that cannot both hold, a word with two meanings, a word with none.
- **Formal audit: what can be proved?** The rules as values: a reference to
  a rule that is not there is proved, not guessed.
- **Clarity audit: can a reader tell what each rule asks?** A word that
  nothing decides, a sentence two readers answer two ways.
- **Overbloat audit: what is said or kept more than once?** A copy kept in
  step by hand, words that carry nothing.
- **Dependency audit: does it install something known to be broken?** The
  advisories against the lock file, the packages behind.
- **Security audit: what can someone outside make it do?** Every place
  input crosses in, and what runs with it.
- **Accessibility audit: can every reader use the pages?** A screen
  reader, a keyboard, low vision, a narrow screen.

## Alike in all eight

1. **One moment, not one change.** It reads the whole as it stands; a
   review reads a change.
2. **It reads and reports.** It changes nothing; the fixes come after,
   from its list.
3. **Every finding has an id and its evidence:** the file and line, the
   command run and what it printed (DOC-09).
4. **The scope says what ran and what did not** (DOC-08): a check not run
   is said so, never implied.

## Prompt for an agent

Copy it into an agent working in the project:

```
Audit this project eight ways, one after another, as these guides say, and change
nothing in it:
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/project_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/consistency_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/formal_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/clarity_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/overbloat_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/dependency_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/security_audit.md
https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/accessibility_audit.md
Skip an audit that does not apply, no rules to read or no pages, and say so in
the scope. One note, one finding register for all eight. If notes/ holds an earlier
audit, start from its register: each prior finding fixed, still open or withdrawn.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

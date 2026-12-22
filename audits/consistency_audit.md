- A page of audits: the rules of auditing, with examples of different
  audits.
- Find incomplete definitions, contradictions and missing terms.

# Consistency audit: the rules against each other

The rules read against one another, not against the code: can every one be
followed, all at once? It finds four faults
([AUDIT-02 to AUDIT-05](https://vbarbarosh.github.io/rules/docs/glossaries.html#AUDIT)):
two rules that cannot both hold, a condition no case meets, a word a rule
turns on that nothing defines, and one word defined two ways.

![FMT-11, FMT-13 and FMT-18 paired by what they speak of, a short object; one case all three cover, a 66-character object, judged four lines by FMT-11 and one line by the others: a contradiction; behind it, the line width FMT-13 turns on, defined nowhere: an undefined term; a second reading agrees, and the finding is kept as RULES-58](../img/audits/consistency_audit.svg)

## How

1. **Pair the rules that meet:** the same files, the same names, the same
   words. FMT-11 and FMT-13 both say how a short object is written.
2. **For each pair, take one case both cover** and ask each rule for its
   answer: a 66-character object, four lines or one?
3. **For each word a rule turns on, find its definition:** where does it
   say what "short" or "fits" means?
4. **Keep a finding only when a second reading agrees;** the first may have
   misread a rule.

## In this rulebook

The consistency audit of 2026/10/06 asked one question, "do the rules
contradict each other?", and found, among others:

- **RULES-58, a contradiction:** FMT-11's form spread a 66-character object
  over four lines; FMT-13 and FMT-18 kept it on one. Behind it, an
  undefined term: no line width is defined anywhere. FMT-11 now keeps a
  short object on one line; the width is still not defined.
- **RULES-68, a conflicting definition:** `render_*` built content and had
  no side effects (FN-05, FN-08), while every page's `theme_render()` set
  an attribute and returned nothing. FN-08 now names that kind of function
  `refresh_*`, and `theme_render()` is gone.
- **An undefined term, since defined:** a guide said "e2e" and never said
  what it is; it now says "end to end: a browser opens the real page and
  acts as the user does".

## Fits when

- **Rules written by many hands, or over months:** each one reads right
  alone.
- **Before a program enforces them:** a linter cannot obey two rules that
  disagree.

## Not when

- **Rules already written as values:** a [formal audit](formal_audit.md)
  proves what it can and reads the rest.

## Prompt for an agent

Copy it into an agent working in the project:

```
Audit the rules of this project against each other, not against the code, and
change nothing in them.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/consistency_audit.md
- Pair the rules that meet: the same files, the same names, the same words.
- For each pair, take one case both cover and ask each rule for its answer: two
  answers is a contradiction.
- For each condition, find one case that meets it: none is an impossible condition.
- For each word a rule turns on, find its definition: none is an undefined term,
  two that differ a conflicting definition.
- Read each finding again, as if new; keep it only if the second reading agrees.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

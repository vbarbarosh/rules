- Add clarity to the audits too: check for clarity and for overbloat.

# Clarity audit: what a reader can tell from the text

Each rule read alone, by a reader who has only its words: an agent handed
it by `bin/rules-for`, a newcomer, whoever wrote it a year on. Can the
reader tell what to do, and would two readers do the same? It finds two
faults: a word the rule turns on that nothing decides where its reader
looks, the
[undefined term](https://vbarbarosh.github.io/rules/docs/glossaries.html#AUDIT-04)
seen from one rule; and a sentence that two readers, given one case,
answer two ways.

![FLOW-06, arrows only for tiny callbacks, and a case at the edge of tiny: an arrow holding a condition, 68 characters on one line; reader A, by FLOW-06's picture, makes it a function; reader B, by LINT-03's words, keeps the arrow; two readings: what tiny means stands 200 lines down, in LINT-03, a row FLOW-06 does not name; a second reader agrees, and the finding is kept](../img/audits/clarity_audit.svg)

## How

1. **Read each rule alone,** as the reader who has only it: what does it
   ask, and in which case?
2. **For each word a rule turns on, find what decides it:** short, small,
   tiny, fits, needed. A number, a definition or an example on each side
   decides it; none, or one in a row the rule does not name, leaves it to
   the reader.
3. **Take a case at its edge and give it to two readers,** each with the
   rule alone. Two answers are two readings.
4. **Keep a finding only when a second reading agrees.** A rule that
   leaves a call to its reader on purpose and says what to do when unsure
   is clear.

## In this rulebook

On 2026/12/11, the rule index, `docs/rules.md`, each row read alone:

- **A word defined 200 lines away:** FLOW-06 (`docs/rules.md:154`) turns
  on "tiny" and "non-trivial". What a tiny arrow is stands in LINT-03
  (`:354`), "a single-line expression callback", which FLOW-06 does not
  name. Its own picture marks wrong an arrow holding a condition, 68
  characters on one line: tiny by LINT-03, an arrow by FLOW-11 (`:159`).
  That the two rules disagree is RULES-215, open since 2026/11/09.
- **Two readings:** PROJ-14 (`:204`), "The project root carries the same
  standard files", six of them in its form. Must every project hold all
  six, or does each one it holds take its name from them? RULES-53, open
  since 2026/09/23, and RULES-350 both stop on it: this rulebook holds
  neither a `Dockerfile` nor an `.env.example`.
- **Two pages for one question:** the project audit of 2026/12/05 found
  the container sketch and the cloud map each opening with "The question
  is where" (RULES-420); a reader who asks where a part runs cannot tell
  which to draw.
- **Clear, though it leaves a call to the reader:** DOC-05 (`:340`) says
  where a document's top half ends, "There is no strict marker", and
  DOC-12 (`:347`) what to do then: "When its end is unclear, ask first."

## Fits when

- **Rules an agent reads one at a time:** `bin/rules-for` hands it the
  rules of a file, and it fills a word left open in its own way.
- **Rules read by those who did not write them:** whoever wrote a rule
  reads into it what they meant; a newcomer has only the words.

## Not when

- **Two rules that disagree:** a [consistency audit](consistency_audit.md)
  reads them against each other; this one reads each alone.
- **Whether a rule is right:** a clear rule can be a poor one; this audit
  asks only whether its reader can tell what it asks.

## Prompt for an agent

Copy it into an agent working in the project:

```
Read the rules and docs of this project as one who has only their words, for what
a reader cannot tell from them; change nothing in them.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/clarity_audit.md
- Read each rule alone: what does it ask, and in which case?
- For each word a rule turns on, short, small, tiny, fits, needed, find what
  decides it: a number, a definition, an example on each side. None, or one only
  in a place the rule does not name, is a finding.
- Take a case at its edge and ask two readers, each with the rule alone: two
  answers are two readings.
- A rule that leaves a call to its reader on purpose and says what to do when
  unsure is no finding.
- Read each finding again, as if new; keep it only if the second reading agrees.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

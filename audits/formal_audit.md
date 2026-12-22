- A good example of an audit:
  https://lexifina.com/blog/logical-errors-in-us-law uses Lean to find
  incomplete definitions, contradictions and missing terms

# Formal audit: the rules as Lean values

The rules written as values in Lean, a language whose proofs a program
checks. What can be stated exactly is proved: every reference points at a
rule that is there, no number names two things. What cannot is looked for
by a lint, kind by kind, and every hit is read; a finding stays when a
second reading agrees.

![The rules' text turned into Lean values; from them, a proof that every reference resolves, and a lint that lists faults by kind; the lint's hits read twice; out of it, the findings. On US federal law: 302,443 sections, 2,175,207 typed rules, 1,214,903 lists of references proved, 2,365 logic errors; a bill linted, nine findings, then an empty list](../img/audits/formal_audit.svg)

## US federal law, written in Lean

Lexifina wrote all US federal law in force in Lean, from its official XML:
302,443 sections and 2,175,207 typed rules, the duties, permissions,
definitions and penalties. Each list of references carries a theorem that
every one names a provision that exists and is in force, and 1,214,903
pass. Scripts look for suspicious patterns, and every hit is read. 2,365
logic errors held on a second reading, among them 722 conflicting rules,
63 conflicting definitions, 346 circular definitions, 167 vacuous
conditions and 11 references with no antecedent.

The same checks run on a bill before it becomes law. On H.R. 930 as
introduced the lint gave nine findings from seven errors, the first a
reference to nothing; seven small fixes later, the revised bill gave `[]`.

https://lexifina.com/blog/logical-errors-in-us-law

## The same, on a few rules of this rulebook

Four rules and a word, as the consistency audit of 2026/10/06 read them
and as they stand today; Lean 4, no library:

```lean
inductive Verdict where
  | must | mustNot
  deriving DecidableEq

structure Rule where
  code    : String
  subject : String
  claim   : String
  verdict : Verdict
  yields  : List String := []   -- the rules it gives way to
  turnsOn : List String := []   -- the words it depends on

structure Meaning where
  term   : String
  means  : String
  source : String

inductive FaultKind where
  | contradiction | undefinedTerm | conflictingDefinition | danglingRef
  deriving Repr

structure Fault where
  kind : FaultKind
  site : String
  deriving Repr

def glossary : List String := ["function name", "short object", "render"]

def contradictions (rs : List Rule) : List Fault :=
  rs.flatMap fun a => rs.filterMap fun b =>
    if decide (a.code < b.code) && a.subject == b.subject && a.claim == b.claim
        && a.verdict != b.verdict && !a.yields.contains b.code && !b.yields.contains a.code
    then some ⟨.contradiction, s!"{a.code} and {b.code}"⟩ else none

def undefinedTerms (rs : List Rule) : List Fault :=
  rs.flatMap fun r => (r.turnsOn.filter (!glossary.contains ·)).map
    fun t => ⟨.undefinedTerm, s!"{r.code}: {t}"⟩

def conflictingDefinitions (ms : List Meaning) : List Fault :=
  (ms.map (·.term)).eraseDups.filterMap fun t =>
    let same := ms.filter (·.term == t)
    if (same.map (·.means)).eraseDups.length > 1
    then some ⟨.conflictingDefinition, s!"{t}: " ++ ", ".intercalate (same.map (·.source))⟩
    else none

def danglingRefs (rs : List Rule) : List Fault :=
  rs.flatMap fun r => r.yields.filterMap fun c =>
    if rs.any (·.code == c) then none else some ⟨.danglingRef, s!"{r.code} → {c}"⟩

def lint (rs : List Rule) (ms : List Meaning) : List Fault :=
  contradictions rs ++ undefinedTerms rs ++ conflictingDefinitions ms ++ danglingRefs rs

def naming : List Rule := [
  { code := "NAME-17", subject := "function name", claim := "starts with its domain",
    verdict := .must, yields := ["NAME-18"] },
  { code := "NAME-18", subject := "function name", claim := "starts with its domain",
    verdict := .mustNot }]

-- as the consistency audit of 2026/10/06 read them
def october : List Rule := naming ++ [
  { code := "FMT-11", subject := "short object", claim := "on one line",
    verdict := .mustNot },
  { code := "FMT-13", subject := "short object", claim := "on one line",
    verdict := .must, turnsOn := ["line width"] }]

def octoberMeanings : List Meaning := [
  ⟨"render", "builds content, no side effects", "FN-05"⟩,
  ⟨"render", "updates the page, returns nothing", "theme_render()"⟩]

-- as they stand today
def today : List Rule := naming ++ [
  { code := "FMT-11", subject := "short object", claim := "on one line",
    verdict := .must },
  { code := "FMT-13", subject := "short object", claim := "on one line",
    verdict := .must, turnsOn := ["line width"] }]

def todayMeanings : List Meaning := [
  ⟨"render", "builds content, no side effects", "FN-05"⟩]

#eval lint october octoberMeanings
#eval lint today todayMeanings

-- every rule a rule gives way to is there: proved, not looked for
theorem yields_resolve : danglingRefs october = [] ∧ danglingRefs today = [] := by decide
```

`lean Rules.lean` prints the lint of each, and checks the theorem:

```
[{ kind := FaultKind.contradiction, site := "FMT-11 and FMT-13" },
 { kind := FaultKind.undefinedTerm, site := "FMT-13: line width" },
 { kind := FaultKind.conflictingDefinition, site := "render: FN-05, theme_render()" }]
[{ kind := FaultKind.undefinedTerm, site := "FMT-13: line width" }]
```

NAME-17 and NAME-18 say opposite things of one name and are no
contradiction: NAME-17 gives way to NAME-18, the exception it names. Point
that `yields` at a rule that is not there, and the theorem fails to check:
the proof, not a reader, finds the broken reference.

## What is proved, what is looked for, what is read

- **Proved:** a reference that points at nothing; one number naming two
  things. In this rulebook's notes, RULES-58 names two findings of
  2026/10/06, one in each note of that day, though DOC-09 says an id is
  never reused: a check of that kind proves it at once.
- **Looked for, then read:** two rules of one subject, one always and one
  never; a lint lists the pair, a reader decides whether an exception
  joins them.
- **Read only:** what a word means. A proof checks that a term is defined,
  not that its definition is the one meant.

## Fits when

- **Many rules, read again and again:** the values are written once, and
  every check runs on each change.
- **A change checked before it is made,** as the bill was linted before it
  became law.

## Not when

- **A few rules, read once:** a [consistency audit](consistency_audit.md)
  by two readers costs less than writing the rules as values.

## Prompt for an agent

Copy it into an agent working in the project:

```
Write a few of this project's rules as Lean 4 values and audit them by proof and
by lint; change nothing in the project.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/formal_audit.md
- Take the rules that cite or give way to other rules, and the words they turn on.
- Write each as a value: its code, subject, claim, verdict (must or must not), the
  codes it gives way to and the words it turns on; and the glossary's terms.
- Prove that every code a rule cites or gives way to is there: a theorem, by decide.
- Write a lint that lists faults by kind: contradictions, undefined terms,
  conflicting definitions, references to nothing. Run it with lean.
- Read every hit of the lint before calling it a finding.
- Hand over the Lean file and what lean printed.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

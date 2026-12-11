# Audits

An audit reads a whole as it stands on one day and writes down what it
finds, changing nothing: the project, its rules against each other, its
rules proved in Lean, what a reader can tell from its text, what it says
or keeps more than once, what it installs, what an attacker can reach,
and whether every reader can use its pages. Each guide is one kind,
shown on this rulebook. The words, audit and the faults it finds, stay in
the [glossary](https://vbarbarosh.github.io/rules/docs/glossaries.html#AUDIT).

- [side_by_side_audits.md](side_by_side_audits.md) — eight audits of one project: what each reads, what it asks and what it hands over
- [project_audit.md](project_audit.md) — the whole repository at one moment: one note, its scope, its verdict and its finding register, the issue list the next audit starts from
- [consistency_audit.md](consistency_audit.md) — the rules read against each other: contradictions, impossible conditions, undefined terms and conflicting definitions, a finding kept when a second reading agrees
- [formal_audit.md](formal_audit.md) — the rules written as Lean values: what can be stated exactly is proved, the rest looked for by a lint and read; US federal law as the example
- [clarity_audit.md](clarity_audit.md) — each rule read alone, by one who has only its words: a word it turns on that nothing decides, a sentence two readers answer two ways
- [overbloat_audit.md](overbloat_audit.md) — what is said or kept more than once: every copy measured and asked whether the copies change together, and the words that carry nothing
- [dependency_audit.md](dependency_audit.md) — what the project installs: known advisories against the lock file, the packages behind, the lock against what is installed
- [security_audit.md](security_audit.md) — an attacker's reading: every place input from outside crosses in, what runs with it, and secrets in the tree and its history
- [accessibility_audit.md](accessibility_audit.md) — the pages for every reader: names, alt text, contrast, keyboard and a narrow screen, each by its WCAG criterion

- A page of audits: the rules of auditing, with examples of different
  audits.
- A good example: https://lexifina.com/blog/logical-errors-in-us-law
  uses Lean to find incomplete definitions, contradictions and missing
  terms
- Other audits too, not only of rules.
- Add clarity to the audits too: check for clarity and for overbloat.

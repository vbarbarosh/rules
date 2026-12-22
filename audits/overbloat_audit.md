- Add clarity to the audits too: check for clarity and for overbloat.

# Overbloat audit: what is said or kept more than once

The project read for what it holds beyond what it needs: one text kept in
several files, a thing said again where it was already said, words a
sentence reads the same without. Every copy is measured, then asked one
question: must the copies change together? If they must, a fix is made at
each place, and one of them is forgotten. The words are held to DOC-16:
every word is needed.

![Three page templates as bars of their distinct lines over 12 characters, 1,247, 1,059 and 1,005, the 858 in all three marked: a copy kept by hand, 26 functions alike, one fix at three places, the Space key's handler, RULES-416; FILE-18's row, "Libraries follow a fixed order. Library order is fixed.": said twice, against DOC-16, every word is needed; the last three lines of every prompt on the page: kept on purpose, each is copied alone](../img/audits/overbloat_audit.svg)

## How

1. **Measure the copies:** lines and functions found in more than one
   file, a sentence on two pages, a list kept in several files; the
   command that counted them goes into the evidence.
2. **For each copy, ask whether the copies change together.** If a fix
   must be made at each, it is a finding: every place named, and the one
   that could hold it for all.
3. **Read for words that carry nothing:** a sentence that says its title
   again, one thing said twice in a paragraph.
4. **Keep a copy that has a reason, and say the reason:** a text copied
   alone carries all it needs.

## In this rulebook

- **The same code in three files:** the project audit of 2026/12/05
  found most of each page template kept in three files (RULES-416). Of
  the distinct lines over 12 characters of `docs/rules.template.html`,
  `docs/glossaries.template.html` and `docs/agents.template.html`, 858 are
  in all three, and 26 functions are the same byte for byte. The Space
  key's handler, wrong by RULES-403, is one fix at three places:
  `docs/rules.template.html:2638`, `docs/glossaries.template.html:2299`
  and `docs/agents.template.html:2152`.
- **One list in seventeen files:** commit 02b8d83, which added the
  Ontologies page, changed 17 files by a line or two each, only to add the
  page's name to a list: the header, in two templates and three
  hand-written pages; `bin/self-check:42`; the pages `bin/build-search`
  indexes; the check in `package.json:28`; seven browser tests and
  `tests/search-json.test.js`; the README. A list forgotten fails nothing:
  the new page is only left out of it, unseen. One list, in `bin/build`,
  which writes the pages, could hold it for all.
- **A rule said twice in its own row:** FILE-18 (`docs/rules.md:181`),
  "Libraries follow a fixed order. Library order is fixed.", and FILE-19
  below it; FLOW-06 (`:154`) says its one thing three times.
- **Kept, with its reason:** every prompt on this page ends in the same
  three lines on the note: each one is copied alone into an agent.

## Fits when

- **A fix had to be made at several places:** the copies show themselves
  when one of them is forgotten.
- **A text grown by many changes over months:** each change added what it
  needed, and none took out what the others had already said.

## Not when

- **A summary that names its source:** the rule index restates each
  draft and cites it, on purpose.
- **What the words mean:** a [clarity audit](clarity_audit.md) asks
  whether a reader can tell what they ask.

## Prompt for an agent

Copy it into an agent working in the project:

```
Audit this project for what it says or keeps more than once, and for words that
carry nothing; change nothing in it.
Read the guide first: https://raw.githubusercontent.com/vbarbarosh/rules/main/audits/overbloat_audit.md
- Measure the copies: lines and functions found in more than one file, a sentence
  on two pages, a list kept in several files; put the command in the evidence.
- For each copy, ask whether the copies must change together; if a fix has to be
  made at each, it is a finding: name every place, and the one that could hold it.
- Read each text for words that add nothing: a sentence that says its title
  again, one thing said twice in a paragraph.
- A copy kept on purpose, a text copied alone or a summary that names its source,
  is no finding; say why it stays.
- Read each finding again, as if new; keep it only if the second reading agrees.
- If notes/ holds an earlier audit, start from its register and carry every finding
  over: fixed, still open or withdrawn, or as it stood if outside this audit.
Write the findings into notes/audit-<YYYY-MM-DD>.md, its scope saying what ran and
what did not, each finding with an id never reused, its file and line and its
evidence; add to today's note if it is there, never write over it; leave the note
untracked and commit nothing.
```

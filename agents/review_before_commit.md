# Review before the commit

A change is not ready because ESLint passes. The linter checks a few dozen
of the rulebook's rules; the rest only a reader holds a change to. Before
every commit the agent reads its diff against the rules of the files it
touches, and names each finding by its rule.

It is one case of [Consequences first](consequences_first.md): what the
change must keep is looked at before it goes in, not after the author
finds what it broke.

![The diff, its rules from rules.jsonld, 255 for a.js, a.vue and the commit's title, ESLint on a few dozen and a review of the rest; the findings named NAME-17, CSS-11 and GIT-02, fixed, then the commit; below, ESLint passes and the commit follows at once, crossed out: the rules no check checks go unread](../img/guides/review_before_commit.svg)

## Why

An agent reads the rules once, as a page of three hundred, and by the
commit it holds the few it used. ESLint passes, and the diff still names a
function `process()`, aligns a header left over a column aligned right,
writes a commit title in capitals: each a rule no program checks, each a
message from the author to point it out. A change's rules are fewer, the
ones its files take, and read against its own diff they are found by the
one who wrote it.

## The rule

1. **Get the diff's rules.** In the project's folder, `bin/review` of the
   rulebook's checkout prints them: what the linter finds on the lines the
   diff adds, the rules of the changed files and of the commit message,
   then the diff. Without a checkout, the rules are the groups of
   `docs/rules.jsonld` whose `files` take the changed paths.
2. **Fix what the linter found** on the added lines.
3. **Read the diff against each rule no check checks,** the ones marked
   "No check". Only the lines the diff adds or changes: code it leaves as
   it was is not rewritten for a rule (CORE-01). Each rule is read by its
   sense, not to the letter (CORE-05): a line like the wrong one in its
   sample is a finding, however small; any other only when the fix makes it
   clearer or safer.
4. **Name each finding by its rule:** its code, the file and line, what is
   wrong and the fix, `CSS-11 src/table.vue:12 the header aligns left, its
   column right`. A rule that does not apply is passed over, not listed.
5. **Fix every finding, then commit.** A finding left as it is goes in the
   reply, with its code and the reason.

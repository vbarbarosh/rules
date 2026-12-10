- The terms stay in the one glossary for all terms; a page of their own
  shows ontology, knowledge graph and taxonomy well, on examples.

# Knowledge graph: the real things and their links

An ontology filled with real things: not "a rule is in a group" but "VAR-06
is in VAR", one link for each pair that has it. A program walks it to answer
a question no single page answers. Search engines and AI retrieval use one.

![The rulebook's knowledge graph: the check error_name checks VAR-06; VAR-06 comes from drafts/var_names_error.md, is shown by var_no_err_or_ex.svg and is in VAR; VAR-17 is in VAR too; VAR is for *.js; a.js, a file of a change, matches *.js. bin/rules-for a.js walks it back: a.js matches *.js, VAR is for *.js, VAR-06 is in VAR](../img/ontologies/knowledge_graph.svg)

## In this rulebook

`docs/rules.jsonld` is the rulebook's knowledge graph: `bin/build` writes a
node for every group and every rule, each rule linked to its group, its
source page and its pictures, each group to the kinds of file it is for.
Written as JSON-LD, any JSON-LD tool reads it.

- **`bin/rules-for a.js`** walks it back from a file: `a.js` matches `*.js`,
  the groups for `*.js`, every rule in them.
- **`bin/review`** does the same for every file of a change, so the review
  reads the rules of that change and no others.
- **The checks** are not in it yet: which check checks which rule lives in
  each check's `meta.docs.codes`, ESLint's own in `src/codes_by_check.js`.

## Fits when

- **A question across pages:** "which rules does this file have?", "which
  rules does no check check?".
- **Context for an agent:** the few nodes a task touches, not the whole
  rulebook.

## Not when

- **Kinds only, no real things yet:** an [ontology](ontology.md) or a
  [taxonomy](taxonomy.md).
- **Things with no links worth walking:** a list or a table does.

- What is the difference between a knowledge graph and an ontology, and a
  taxonomy?

# Ontology: the kinds, their links and their rules

A written map of what a field talks about: the kinds of things, the links
between them and the rules they keep. It keeps the taxonomy's tree and adds
every other link. Written once, it lets people and programs use the words
the same way, and a program check a thing against it.

![The rulebook as an ontology: a Check checks a Rule; a Rule comes from a Source page, is shown by a Picture, is in a Group; a Group is for a File kind; Code rule is a Rule, the taxonomy kept. Its rules: a rule is in one group, a code is its group's tag and a number, a check checks a rule or more](../img/ontologies/ontology.svg)

## Its four parts

1. **Kinds:** Rule, Group, Source page, Picture, Check, File kind.
2. **Links between kinds:** a rule is in a group, comes from a source page,
   is shown by a picture; a group is for a kind of file; a check checks a
   rule.
3. **Rules on the links:** a rule is in exactly one group; its code is its
   group's tag and a number, `VAR-06`; a check checks one rule or more.
4. **The taxonomy, kept:** a code rule is a rule, so it has every link a
   rule has.

## In this rulebook

The ontology is written nowhere on its own: `bin/build` holds it, as the
shape of the nodes it writes into `docs/rules.jsonld`, and the For column
of the Rule Index names each group's kinds of file. The standards for
writing one down are RDF, RDFS and OWL; Schema.org is the best known on the
web.

## Fits when

- **Words shared between people and programs:** one meaning for "group",
  so the linter, `bin/rules-for` and a reader agree.
- **A rule to check:** "a rule is in exactly one group" turns into a test.
- **A rename in one place:** a kind renamed in the ontology is renamed
  everywhere that reads it.

## Not when

- **Only kinds and "is a":** a [taxonomy](taxonomy.md) is enough.
- **The real things and their links:** that is the
  [knowledge graph](knowledge_graph.md), filled in by the ontology's shape.

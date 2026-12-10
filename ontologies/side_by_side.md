- What is the difference between a knowledge graph and an ontology, and a
  taxonomy?

# Side by side: three layers of one map

A taxonomy, an ontology and a knowledge graph are three layers, each keeping
the one before and adding to it. A taxonomy holds only kinds and one link,
"is a". An ontology keeps that tree, adds the other links between kinds and
the rules they keep. A knowledge graph fills an ontology with real things.

![The same example as each layer: the taxonomy, Code rule and Style rule each is a Rule; the ontology, a Rule is in a Group, a Group is for a File kind; the knowledge graph, VAR-06 and VAR-07 are in VAR, VAR is for *.js. Under each its question: what kinds are there, what may link to what, what links to what](../img/ontologies/side_by_side.svg)

## The question each answers

- **Taxonomy: what kinds are there?** "A naming rule is a code rule, a code
  rule is a rule." Kinds only, no real rule in it.
- **Ontology: what may link to what?** "A rule is in exactly one group; a
  group is for some kinds of file." Still kinds only: it says how any rule
  links, not which.
- **Knowledge graph: what links to what?** "VAR-06 is in VAR; VAR is for
  `*.js`." Real things, one link for each pair that has it.

## How to tell them apart

1. **Any real thing in it?** None: a taxonomy or an ontology. Real things,
   each with its links: a knowledge graph.
2. **Any link but "is a"?** None: a taxonomy. Others too ("in", "for",
   "from"), with rules on them: an ontology.
3. **A glossary is none of them.** It defines words one by one; an ontology
   also says how they connect.

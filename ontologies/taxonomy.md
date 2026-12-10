- The terms stay in the one glossary for all terms; a page of their own
  shows ontology, knowledge graph and taxonomy well, on examples.

# Taxonomy: the kinds and the kinds of kinds

A tree of kinds with one link, "is a": each kind is a kind of the one above
it. Linnaeus for living things (an owl is a bird, a bird is an animal), the
shelves of a library, the folders of a project.

![The rules of this rulebook as a taxonomy: Code rule, Style rule and Writing rule each is a Rule; Naming, Variables and Logs each is a Code rule; CSS and Animations each is a Style rule; Docs and Commits each is a Writing rule](../img/ontologies/taxonomy.svg)

## In this rulebook

The rules sort into kinds by what they are written for: code, styles,
words. Each group is a kind of its own: a naming rule is a code rule. The
middle level is read from the For column of the
[Rule Index](https://vbarbarosh.github.io/rules/docs/rules.html): the groups
for `*.js`, for `*.css`, for `*.md` and commit messages.

## Fits when

- **Sorting:** many things go each to one place, and a reader finds a
  thing by going down from the general to the exact.
- **Inheriting:** what holds for a kind holds for every kind under it:
  every code rule applies to a `.js` file, so every naming rule does.

## Not enough when

- **Links other than "is a":** a rule comes from a page, a check checks a
  rule. A tree has no place for them: that is an
  [ontology](ontology.md).
- **One thing in two places:** a rule for both `.vue` and `.css` files has
  two parents, and a tree allows one. The tree is then a choice, said
  aloud, or the kinds become tags.

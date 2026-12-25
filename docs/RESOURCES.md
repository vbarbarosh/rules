# Resources

The talks, guides, tools and code the rules came from, in one place: each
with what came here from it and where it is used. A page that uses one
keeps its own credit under References as well.

## Talks

- [Ontologies as Guardrails for Agents](https://www.youtube.com/watch?v=438fSpJ-FjE),
  by Frank Coyle, UC Berkeley, on the AI Engineer channel: taxonomy,
  ontology, knowledge graph and guardrails as four rungs, each built on
  the one below. The rules as a graph, `bin/review`, the vocabulary and
  the naming grammar came here from it ([LINTING.md](../LINTING.md)).
- [Naming is Hard: Let's Do Better](https://youtu.be/aiy5TrU-Hwc?t=1179),
  by Kate Gregory, NDC TechTown 2024: a talk on names in code, from
  19:39; beside the naming rules, NAME and VAR.

## Guides and standards

- [White House Web API Standards](https://github.com/WhiteHouse/api-standards):
  guidelines for consistent web APIs, REST weighed against the developer
  who calls them.
- [Building a RESTful Web Service](https://spring.io/guides/gs/rest-service),
  a Spring guide: a service that answers `GET /greeting` with JSON.
- [Code Guide](https://codeguide.co/), by Mark Otto: standards for HTML and
  CSS, attribute and property order, class names and selectors.
- [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), by Olivier Lacan:
  a changelog is for people, not a dump of the git log. The `Unreleased`
  section on top came here from it
  ([drafts/changelog.md](../drafts/changelog.md)).
- [Code Review Emoji Guide](https://github.com/erikthedeveloper/code-review-emoji-guide),
  by erikthedeveloper: an emoji that says what a review comment means.

## Diagrams

- [archify](https://github.com/tt-a1i/archify), by tt-a1i, Apache-2.0
  licence: an agent skill that draws 10 kinds from typed JSON into
  interactive pages. Class, breakdown, before and after, bar chart and pie
  chart came here from it, their pictures drawn here
  ([diagrams/](../diagrams/README.md)).
- [sketchy](https://github.com/ddkbs/sketchy), by ddkbs, MIT licence: an
  MCP server and a Claude skill; the agent writes a few lines, elkjs
  places them and rough.js draws them by hand. No kind came here from it.
- [diagram-design](https://github.com/cathrynlavery/diagram-design), by
  Cathryn Lavery, MIT licence, with its site
  [diagramdesign.dev](https://diagramdesign.dev): an agent skill that
  draws 50 kinds as hand-written SVG pages. Its examples of the 25 kinds
  the diagrams page lacks are in
  [diagrams/diagramdesign.md](../diagrams/diagramdesign.md), recoloured, its
  licence beside them.
- Wireflows, also called screen flows:
  [Balsamiq](https://balsamiq.com/blog/wireflows/),
  [Signal v Noise](https://signalvnoise.com/posts/1926-a-shorthand-for-designing-ui-flows),
  [Adapty](https://adapty.io/docs/flow-screen-map),
  [RapidNative](https://www.rapidnative.com/blogs/screen-flow-diagrams)
  and [Creately](https://creately.com/guides/what-is-a-screen-flow-diagram/).
  [The wireflow guide](../diagrams/wireflow.md) links their examples; its
  two pictures are drawn here.
- [The C4 model](https://c4model.com), by Simon Brown, its site and
  examples under CC BY 4.0: the container sketch draws its container
  level ([diagrams/containers.md](../diagrams/containers.md)).
- [Flame graphs](https://www.brendangregg.com/flamegraphs.html), invented
  by Brendan Gregg: the flame graph draws his kind
  ([diagrams/flame.md](../diagrams/flame.md)).
- [Treemaps](https://www.cs.umd.edu/hcil/treemap-history/), invented by
  Ben Shneiderman: the treemap draws his kind
  ([diagrams/treemap.md](../diagrams/treemap.md)).

## Libraries the rules name

- [@vbarbarosh/node-helpers](https://github.com/vbarbarosh/node-helpers):
  helpers for JavaScript and Node.js. Its
  [UserFriendlyError](https://github.com/vbarbarosh/node-helpers/blob/main/src/errors/UserFriendlyError.js)
  is the one error whose message is returned ([Errors](errors.md),
  ERR-02); `cli` runs an executable (FILE-04), `clamp` holds a value
  between two bounds (FLOW-13), `ignore` throws a failure away on purpose
  (FMT-32).

## Pictures and code taken from elsewhere

- [The Rebalancer theme switch](https://facebook.github.io/rebalancer/docs/intro/),
  Docusaurus, MIT licence: the sun and crescent SVG paths of the theme
  switch ([drafts/theme_switch.md](../drafts/theme_switch.md)), the licence in
  [img/theme-icons.LICENSE](../img/theme-icons.LICENSE).
- [Use Bash Strict Mode (Unless You Love Debugging)](http://redsymbol.net/articles/unofficial-bash-strict-mode/),
  by Aaron Maxwell: the strict-mode line and its cleanup in
  [bin/templ](../bin/templ), which every script starts from (PROJ-15).
- [How "Exit Traps" Can Make Your Bash Scripts Way More Robust And Reliable](http://redsymbol.net/articles/bash-exit-traps/),
  by Aaron Maxwell: the exit trap of `bin/templ`, and of the `bin/release`
  in [packaging/packaging.md](../packaging/packaging.md).
- [The Set Builtin](http://www.gnu.org/software/bash/manual/bash.html#The-Set-Builtin),
  the Bash manual: what `nounset`, `errexit` and `pipefail` do.
- [A Stack Overflow answer](https://stackoverflow.com/a/49437769/1478566):
  the Sass mixin `app-transition`, which builds a `transition:` list from
  the properties given ([drafts/css_classes.md](../drafts/css_classes.md)).

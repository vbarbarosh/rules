<p align="center">
<a href="https://opensource.org/licenses/MIT" rel="nofollow"><img src="https://img.shields.io/github/license/vbarbarosh/rules" alt="License"></a>
<a href="https://github.com/vbarbarosh/rules" rel="nofollow"><img src="https://img.shields.io/github/stars/vbarbarosh/rules" alt="stars"></a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/cover-dark.png">
  <img alt="Project cover" src="img/cover.png">
</picture>

# rules

Rules for naming, formatting, project layout and UI, so all code reads the same way.

## Quick start

Lint a folder with the rulebook's ESLint preset:

```
npx --allow-git=all vbarbarosh/rules src
```

## Documentation

Full documentation: **[vbarbarosh.github.io/rules/docs/rules.html](https://vbarbarosh.github.io/rules/docs/rules.html)**

* [The rulebook](docs/README.md) — every rule document, the Vue 2 rules, the naming grammar and the glossaries
* [Formatting](FORMATTING.md) — the JavaScript formatting spec · [visual guide](https://vbarbarosh.github.io/rules/formatting.html)
* [Linting](LINTING.md) — the ESLint preset, its rules, and how to run it
* [Animations](https://vbarbarosh.github.io/rules/docs/animations.html) — how a screen moves, each rule with its live demo · [as Markdown](docs/animations.md)
* [System](https://vbarbarosh.github.io/rules/docs/system.html) — how a system is built: the history of actions, a command above and its records under it; a system as commands, a system above calling them; research still · [as Markdown](docs/system.md)
* [Errors](https://vbarbarosh.github.io/rules/docs/errors.html) — how a program handles its errors: one global handler; only user-friendly error messages are returned, any other error at most "error" or "failed" · [as Markdown](docs/errors.md)
* [Glossaries](https://vbarbarosh.github.io/rules/docs/glossaries.html) — every term, in one filterable page
* [Instructions for agents](https://vbarbarosh.github.io/rules/docs/agents.html) — what is expected of an agent, ready to paste into CLAUDE.md · [as Markdown](agents/)
* [Diagrams](https://vbarbarosh.github.io/rules/docs/diagrams.html) — the pictures an agent draws in its replies: when each fits, how it is drawn · [as Markdown](diagrams/)
* [APIs](https://vbarbarosh.github.io/rules/docs/apis.html) — how an API is drawn, compact (a resource, every request a row) and expanded (one request taken apart) · [as Markdown](apis/)
* [Ontologies](https://vbarbarosh.github.io/rules/docs/ontologies.html) — taxonomy, ontology and knowledge graph, each shown on the rulebook itself, and what sets them apart · [as Markdown](ontologies/)
* [Audits](https://vbarbarosh.github.io/rules/docs/audits.html) — how a project is audited: the whole repository, the rules against each other and proved in Lean, its text for clarity and for overbloat, its dependencies, its security and its accessibility · [as Markdown](audits/)
* [Resources](docs/RESOURCES.md) — the talks, guides, tools and code the rules came from
* [Changelog](CHANGELOG.md) — what changed for whoever reads the rules or runs the linter

## License

[MIT](LICENSE)

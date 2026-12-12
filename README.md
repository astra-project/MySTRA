<div align="center">

# MySTRA

A [MyST Markdown](https://mystmd.org/) plugin for [ASTRA](https://astra-spec.org/) 0.1 analyses.

[![Docs](https://img.shields.io/badge/docs-online-3178C6.svg)](https://astra-project.github.io/MySTRA/)
[![License](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](./LICENSE)
[![MyST](https://img.shields.io/badge/MyST-plugin-DE5C42.svg)](https://mystmd.org/)

</div>

MySTRA reads decisions, figures, tables, measurements and evidence from an analysis
when MyST builds a report. You can compare the same result across universes
without copying file paths or numbers into your Markdown.

```markdown
We chose {astra:value universe=universes.robust}`decisions.fit_method`.

:::{astra} outputs.pl_plot
:universe: universes.robust
:::
```

## Using MySTRA

Follow [Project setup](docs/getting-started.md) to register the bundled plugin in
[`myst.yml`](docs/reference/configuration.md) and build with the stock MyST CLI.
The [syntax reference](docs/authoring/index.md) covers roles, directives and citations.

For custom themes, import the publication decoder from
`@astra-spec/mystra/publication`. See [Theme integration](docs/reference/theming.md)
for the data contract and asset URLs.

## Developing

```bash
npm ci
npm run build    # type-check + compile
npm run bundle   # bundle the single-file plugin → dist/mystra.mjs
npm test         # SDK boundary + plugin-emission + parser tests
npm run test:html  # build and check a stock MyST site (Node.js 22+)
```

## License

[BSD 3-Clause](./LICENSE)

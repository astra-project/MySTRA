# Multi-page reports

List the pages under `project.toc` in [`myst.yml`](../reference/configuration.md#mystyml).
This example gives each level of a nested analysis its own page.

```yaml
project:
  toc:
    - file: index.md
    - file: preparation.md
    - file: preparation.calibration.md
```

## Page scope

A page's **scope** tells a [theme](../reference/theming.md) which analysis to display as the active one.
MySTRA reads the filename as a sequence of declaration IDs, with a dot between levels.

| File | Active analysis |
| --- | --- |
| `index.md` | Root |
| `preparation.md` | The root's `preparation` analysis |
| `preparation.calibration.md` | The `calibration` analysis declared by `preparation` |

Every page has access to the full analysis. [Paths](paths.md) always start at the root.
For example, use `preparation.outputs.catalog` on both `index.md` and `preparation.md`.
The [page universe](../reference/configuration.md#project-root-and-universe) independently determines which result to display.

## Overriding the scope

Set `astra_scope` in page frontmatter to use a different filename, such as `methods.md`.

```markdown
---
astra_scope: preparation.calibration
---

# Calibration methods
```

The list form `astra_scope: [preparation, calibration]` is equivalent.
Use `astra_scope: ""` to select the root explicitly.

An unmatched filename defaults to the root. An unknown explicit scope also falls back to the root and reports an error.

## Links between pages

To link to a placed figure or table on another page, use a [numbered reference](inline-references.md#numbered-references).

For an inline analysis reference such as `` {astra}`preparation` ``, MySTRA gives the theme a page link when exactly one listed page maps to that analysis.
Unlisted analyses or those with several matching pages have no link.
If the table of contents uses file patterns, MySTRA leaves these links unset for the whole project.

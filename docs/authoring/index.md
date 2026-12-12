# Roles and directives

Use a **role** for text inside a sentence and a **directive** for a block.
Both take a [path](paths.md) starting at the root of the analysis.

## Which part of a decision do you mean?

Suppose `fit_method` has the label “Line fitting method” and the current universe
selects the option `robust_linear`, labelled “Robust linear fit”.

| Markdown | Displayed text |
| --- | --- |
| `` {astra}`decisions.fit_method` `` | Line fitting method |
| `` {astra}`decisions.fit_method.robust_linear` `` | Robust linear fit |
| `` {astra:value}`decisions.fit_method` `` | Robust linear fit |

Only the last row follows the selected option when you change universes.
Use the second form to discuss a specific alternative even when it was not chosen.

## Syntax by task

| Task | Syntax |
| --- | --- |
| [Name an element](inline-references.md) | `` {astra}`outputs.pl_plot` `` |
| [Place a figure](block-embeds.md) | Open with `:::{astra} outputs.pl_plot` and close with `:::` on its own line |
| [Refer to a numbered figure](inline-references.md#numbered-references) | `` {ref}`fig-robust` `` |
| [Read a table cell](live-values.md#table-outputs) | `` {astra:value col=slope}`outputs.fit_params` `` |
| [Cite a paper](inline-references.md#citations-astracite-and-astracitet) | `` {astra:cite}`prior_insights.calibration_reference` `` |

Use ordinary [MyST Markdown](https://mystmd.org/guide/typography) for the rest of the report.

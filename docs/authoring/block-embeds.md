# Block embeds

Use the `{astra}` directive with a [path](paths.md) to place an element or a whole collection on the page.

```markdown
:::{astra} decisions.fit_method
:::
```

## What each path renders

| Path | Content |
| --- | --- |
| `decisions.<id>` | Rationale and options, with the selected option first |
| `decisions.<id>.<option>` | One option with its description and supporting insights |
| `outputs.<id>` | The result selected for the current universe |
| `inputs.<id>` | A one-row input table |
| `findings.<id>` | Claim, description, scope and evidence |
| `prior_insights.<id>` | A “See also” box with the claim and evidence |
| `findings.<id>.0` or `prior_insights.<id>.0` | The first item of evidence |
| `analyses.<id>` | A sub-analysis summary card |

A collection alone lists its members. For example, `outputs` lists the outputs with a planned result in the current universe, and `analyses` shows a card for each declared analysis.

## Output files

Figures and tables appear with captions. A metric displays its value, uncertainty and unit when available.
For a report output, MySTRA can display tabular CSV or JSON and otherwise shows a reference to the output.
A `data` output shows the label and file path. See [Result content](../reference/configuration.md#result-content) for how MySTRA obtains the files.

A planned result whose file is unavailable displays **Pending Output**. An unknown path or an output with no result in the selected universe produces an error on the page.

## Options

Place each option on its own line between the opening and closing fences.

| Option | Effect |
| --- | --- |
| `:label:` | Set a MyST cross-reference label in place of the default identifier. |
| `:caption:` | Replace a figure or table caption with inline Markdown. |
| `:universe:` | Override the [page universe](../reference/configuration.md#project-root-and-universe) for this block. |
| `:class:` | Add one or more space-separated CSS classes. |
| `:show:` | Select parts of an individual finding. |
| `:hide:` | Remove parts from that selection. |
| `:compact:` | Omit the finding's evidence. |

For a finding, separate `claim`, `description`, `scope` and `evidence` with spaces or commas. The claim always appears.

```markdown
:::{astra} findings.cleaned_fit
:hide: scope, evidence
:::
```

## Cross-referencing an embedded block

Assign a unique label to each placement, especially when comparing two universes on the same page.

```markdown
:::{astra} outputs.pl_plot
:universe: universes.robust
:caption: The fitted relation with all points retained.
:label: fig-robust
:::
```

Use `fig-robust` for the [numbered reference](inline-references.md#numbered-references). The ASTRA path stays the same when you change the label.

## Markdown inside ASTRA fields

Descriptions and rationales can contain MyST prose, math, admonitions and HTML.
Put `{mdast}`, `{include}`, `{raw}`, `{code-cell}` and `{eval}` directly in the MyST page.
These features require an earlier stage of the MyST build and cause an error inside ASTRA fields.

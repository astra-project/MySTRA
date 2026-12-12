# Paths

A MySTRA path names an element of `astra.yaml`. Start at the root analysis, even on a [sub-analysis page](multi-page.md). Separate the collection and element ID with a dot, as in `outputs.pl_plot`.

## Collections

| Path | Target |
| --- | --- |
| `inputs.catalog_data` | Input file |
| `decisions.fit_method` | Choice of fitting method |
| `outputs.pl_plot` | Figure produced by the analysis |
| `findings.cleaned_fit` | Claim supported by results |
| `prior_insights.calibration_reference` | Claim from earlier work |
| `analyses.preparation` | Declared analysis |

Use the exact IDs from the analysis. Leading slashes, empty segments and extra text are invalid.
To display a whole collection, omit the ID in a [block embed](block-embeds.md), as in `outputs` or `preparation.inputs`.

Switches have no MySTRA collection. Reference the output that reads a switch.
To choose a result, set the [universe](../reference/configuration.md#project-root-and-universe) separately from the path.

## Options and evidence

Append the option ID to a decision or the zero-based evidence index to a finding or prior insight.
The short form omits the child collection.

| Short form | Explicit form |
| --- | --- |
| `decisions.fit_method.robust_linear` | `decisions.fit_method.options.robust_linear` |
| `findings.cleaned_fit.0` | `findings.cleaned_fit.evidence.0` |
| `prior_insights.calibration_reference.0` | `prior_insights.calibration_reference.evidence.0` |

An option ID always names that option. To show whichever option the universe selects, use a [live value](live-values.md#decisions).

## Sub-analyses

Prefix the path with one or more declaration IDs. For example, `preparation.outputs.catalog` and `analyses.preparation.outputs.catalog` both address the output `catalog` in `preparation`.
A second declaration can take you deeper, as in `preparation.calibration.outputs.catalog`.

Use `preparation` alone to name the sub-analysis itself.
If a declaration ID is also a collection name, include `analyses` explicitly. For example, `analyses.outputs.outputs.fit` reaches the output `fit` in a sub-analysis named `outputs`.

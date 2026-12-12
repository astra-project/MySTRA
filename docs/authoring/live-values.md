# Live values

The `{astra:value}` role reads a selected decision option, metric or table cell when MyST builds a page.
Put the [path](paths.md) between backticks and any options inside the braces.
After changing a result, rebuild the page to refresh the text.

## Decisions

```markdown
We used {astra:value}`decisions.fit_method`.
```

In a universe that selects `robust_linear`, this inserts the option's label, “Robust linear fit”.
To discuss the choice itself, use [an inline reference](inline-references.md) to name the decision, “Line fitting method”.

## Metric outputs

A JSON metric may contain a single value, a pair such as `[1.25, 0.03]`, or an object such as `{"value": 1.25, "uncertainty": 0.03, "unit": "Mpc"}`.
MySTRA appends the uncertainty automatically. Write the unit in the surrounding prose if needed.

```markdown
The distance is {astra:value}`outputs.distance` Mpc.
```

The object above gives “The distance is 1.25 ± 0.03 Mpc.”
If your project pins MySTRA `v0.1.0rc2`, that version requires `pm=true` to include a metric uncertainty. Remove that option when upgrading.

## Table outputs

Use `col` to select a column in a CSV or JSON table. For example, suppose `outputs.fit_params` contains these rows.

```csv
sample,band,slope,slope_std
all,V,-2.61,0.12
clean,V,-2.74,0.08
```

```markdown
The slope for the cleaned sample is
{astra:value col=slope where="sample=clean" err=slope_std}`outputs.fit_params`.
```

This inserts `-2.74 ± 0.08`. MySTRA uses the first matching row, or the first row in the table if you omit `where`.
To narrow the selection, combine filters as in `where="sample=clean band=V"`.

## Options

| Option | Meaning |
| --- | --- |
| `col=<column>` | Required for tables. Column names must match the header exactly. |
| `where="<key>=<value> …"` | Separate filters with spaces or commas. All must match. Values are case-insensitive, and keys match the header exactly. |
| `err=<column>` | Append a table uncertainty with `±`. An empty cell or `-` omits it. |
| `sig=<N>` | Round the value to this many significant figures (default 4). Uncertainties use 2. |
| `universe=<ref>` | Override the [page universe](../reference/configuration.md#project-root-and-universe), for example `universe=universes.robust`. |

## Errors

A missing result file triggers a warning. A missing column, an unmatched filter or an unsupported value produces an error. MySTRA shows a short diagnostic in place of the value.
For a dataset declared as `data`, use a [block embed](block-embeds.md#output-files) to show its file path.

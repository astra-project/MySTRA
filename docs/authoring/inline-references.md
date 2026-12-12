# Inline references

Use the `{astra}` role to name an element, option, evidence item or sub-analysis in a sentence. Put its [path](paths.md) between backticks.

```markdown
We compared the options for {astra}`decisions.fit_method`.
```

MySTRA uses the element's label when available. Otherwise it displays the ID with underscores replaced by spaces. For evidence, the default text is its index.
Use [live values](live-values.md) for a selected option or a measured number.

## Custom display text

Write the text before the path and enclose the path in angle brackets.

```markdown
We checked {astra}`the supporting fit <findings.cleaned_fit.0>`.
```

If MySTRA cannot resolve the path, it issues a warning and renders the custom text or a label derived from the last path segment.

## Numbered references

Give the [embedded figure or table](block-embeds.md#cross-referencing-an-embedded-block) a unique `:label:`.
Use MyST's `{ref}` role with that label, even from another page. MyST supplies the number and link.

```markdown
We retained all measured periods (see {ref}`fig-robust`).
```

## Citations — `{astra:cite}` and `{astra:cite:t}`

Use `{astra:cite}` for a parenthetical citation or `{astra:cite:t}` to name the authors in the sentence.

```markdown
The calibration can shift the fitted relation
{astra:cite}`prior_insights.calibration_reference`.

{astra:cite:t}`prior_insights.calibration_reference` describe the calibration.
```

Both roles accept findings and prior insights. MySTRA groups the distinct DOIs from the element's evidence into one citation. MyST formats the citation and manages the project bibliography.

If the element has no DOI evidence, MySTRA displays its label. An invalid citation target produces a diagnostic and an inline error message.

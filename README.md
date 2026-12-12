# <picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/astra-project/astra-spec/main/docs/assets/brand/astra-compact-dark.svg"><img src="https://raw.githubusercontent.com/astra-project/astra-spec/main/docs/assets/brand/astra-compact.svg" width="28" height="28" alt=""></picture> MySTRA

[![CI](https://github.com/astra-project/MySTRA/actions/workflows/ci.yml/badge.svg)](https://github.com/astra-project/MySTRA/actions/workflows/ci.yml)
[![Docs](https://img.shields.io/badge/docs-online-3178C6.svg)](https://astra-project.github.io/MySTRA/)
[![License](https://img.shields.io/badge/license-BSD--3--Clause-blue.svg)](https://github.com/astra-project/MySTRA/blob/main/LICENSE)
[![MyST](https://img.shields.io/badge/MyST-plugin-DE5C42.svg)](https://mystmd.org/)

**What if your paper could read the results directly from your analysis?** MySTRA brings [ASTRA](https://github.com/astra-project/astra-spec) decisions, numbers, tables and figures into [MyST Markdown](https://mystmd.org/). When you rebuild the report, MySTRA reads the current values.

[ASTRA 0.1 guide](https://github.com/astra-project/astra-spec/blob/main/docs/getting-started.md) · [Authoring guide](https://github.com/astra-project/MySTRA/blob/main/docs/authoring/index.md) · [Configuration](https://github.com/astra-project/MySTRA/blob/main/docs/reference/configuration.md)

## Quick start

Use Node.js 22+, npm 10+, Git and curl. In a new, empty directory, download the [Iris analysis](https://github.com/astra-project/astra-spec/blob/main/examples/iris/astra.yaml). You can compare the two models by name before training either one.

```bash
git init
curl -fsSLo astra.yaml https://raw.githubusercontent.com/astra-project/astra-spec/v0.1.0rc3/examples/iris/astra.yaml
```

Save this as `myst.yml` beside `astra.yaml`. MyST downloads the plugin and theme on the first build.

```yaml
version: 1
project:
  plugins:
    - https://github.com/astra-project/MySTRA/releases/download/v0.1.0rc2/mystra.mjs
  toc:
    - file: index.md
site:
  template: https://github.com/jupyter-book/myst-theme/releases/download/myst-to-react%402.1.1/book-theme.zip
```

## Compare two models in a sentence

Each set of analysis choices is called a **universe**. Create `index.md` in the same directory. The first reference reads the model from the default universe, `baseline`. The second selects `svm_focused`.

```markdown
# Iris classification

We compared {astra:value}`decisions.model` with
{astra:value universe=universes.svm_focused}`decisions.model`.
```

Start the preview and open the local address MyST prints.

```bash
npx mystmd@1.15.0 start
```

> We compared Random Forest with Support Vector Machine.

Change `model: svm` to `model: logistic` in `astra.yaml` and restart the preview. The second model becomes **Logistic Regression** without any edits to the Markdown.

## Next steps

- [Write a report](https://github.com/astra-project/astra-spec/blob/main/docs/write-a-report.md) that compares two calculated values.
- [Insert a table cell](https://github.com/astra-project/MySTRA/blob/main/docs/authoring/live-values.md#table-outputs) or [embed a figure](https://github.com/astra-project/MySTRA/blob/main/docs/authoring/block-embeds.md) from your results.
- [Publish a multi-page report](https://github.com/astra-project/MySTRA/blob/main/docs/authoring/multi-page.md) or [connect a custom theme](https://github.com/astra-project/MySTRA/blob/main/docs/reference/theming.md).

If you find MySTRA useful, [star astra-spec](https://github.com/astra-project/astra-spec) to help other researchers find ASTRA.

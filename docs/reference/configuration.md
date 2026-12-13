# Configuration

## `myst.yml`

Add the plugin URL to `project.plugins` in the [project root](../getting-started.md).
MyST fetches the bundled file on the first build. The `latest` URL loads the newest
release; to make a build reproducible, load a release's own file instead, replacing
`latest/download` with `download/vX.Y.Z`, its tag. A theme URL works the same way,
with the tag of a myst-theme release.

```yaml title="myst.yml"
project:
  plugins:
    - https://github.com/astra-project/MySTRA/releases/latest/download/mystra.mjs
```

Set `site.template` to a [book theme release](https://github.com/jupyter-book/myst-theme/releases).
Theme 2 requires MyST CLI 1.11.0 or later.
For CLI 1.10.1 use [book theme 1.4.1](https://github.com/jupyter-book/myst-theme/releases/download/myst-to-react%401.4.1/book-theme.zip).
MyST manages the [project settings](https://mystmd.org/guide/frontmatter), including the
bibliography and [table of contents](../authoring/multi-page.md).

## Project root and universe

MySTRA resolves the full analysis before selecting the result to show for each
reference. The first matching setting below determines the universe.

| Priority | Setting | Example |
| --- | --- | --- |
| 1 | Option on an individual role or directive | `universe=universes.robust` or `:universe: universes.robust` |
| 2 | Page frontmatter | `astra_universe: universes.robust` |
| 3 | Analysis default | The first universe listed in the root `astra.yaml`, if any |

Use a complete universe reference. An unknown reference produces a diagnostic.
A result built once is available across universes.

The root universe also selects options in every sub-analysis. The page's
[`astra_scope`](../authoring/multi-page.md#page-scope) tells the theme which analysis
to highlight. It leaves the universe selection and paths unchanged.

An analysis declared at a commit retains its own universes. Select one explicitly,
for example with `astra_universe: previous.universes.baseline`.
The SDK can fetch missing history from a shallow clone's remote into its cache
(`ASTRA_CACHE_DIR`) without changing the clone.

## Result content

The TypeScript SDK locates each result in the working tree or at its declared
commit. MySTRA includes available figures, tables, metrics and reports from **all**
resolved universes in the [resources sent to the theme](theming.md#browser-asset-urls).
Check which files the site will include before publishing it.

For a `data` output, MySTRA publishes the label and result path only.
Use a metric or a table to [insert a value](../authoring/live-values.md) in a sentence.

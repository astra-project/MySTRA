# Configuration

MySTRA needs an ASTRA 0.1 analysis in a Git repository. The plugin supports
Node.js 20+ and bundles its TypeScript SDK. The documented `mystmd` 1.15.0 build
requires Node.js 22+. See [getting started](../getting-started.md#prerequisites).

## `myst.yml`

MyST loads the single plugin file referenced in its configuration:

```yaml title="myst.yml"
version: 1
project:
  plugins:
    - https://github.com/astra-project/MySTRA/releases/download/v0.1.0rc2/mystra.mjs
  toc:
    - file: index.md
site:
  template: https://github.com/jupyter-book/myst-theme/releases/download/myst-to-react%402.1.1/book-theme.zip
```

The plugin URL pins a release tag, here `v0.1.0rc2`, which reads ASTRA 0.1 as of
astra-spec 0.1.0rc3. MyST fetches and caches the file on the first build. Keep a
pinned tag for a reproducible publication. `…/releases/latest/download/mystra.mjs` tracks the
newest stable release instead; GitHub's `latest` skips release candidates, so it
reads ASTRA 0.1 analyses only from v0.1.0 on. All other `myst.yml` settings are
[standard MyST project configuration](https://mystmd.org/guide/frontmatter).

## Project root and universe

Run MyST from the folder containing the root `astra.yaml`. Authored universes
are entries of `universes` in that file. MySTRA resolves every universe together,
then selects the first root universe in authored order for page presentation.
Only the root has universes, and they set the decisions of every sub-analysis,
so a page scoped to a sub-analysis uses them too. If the root has none, a page
has no universe. An analysis declared at a commit keeps the universes of that
commit. A page never defaults to one; name it explicitly, as in
`astra_universe: previous.universes.baseline`, to show the decisions selected
there.

Set a page default explicitly with frontmatter:

```yaml
astra_scope: stage
astra_universe: universes.alternate
```

Override it on a block with `:universe: universes.alternate`, or on a role with
`{astra:value universe=universes.alternate}`. The option is a complete SDK universe
ref. Unknown refs produce an authoring diagnostic. Values and output blocks use
the selected result; a once-built result is shared across universes.

The SDK validates the complete analysis before rendering. Errors include the
source file, JSON Pointer and validation code. The plugin emits visible fallback
text rather than a partial publication payload when resolution fails.

An analysis can declare earlier commits of its own repository, which a clone made
one commit deep (`git clone --depth 1`, as CI checkouts and hosted builds make)
lacks. The SDK reads such a commit from the clone's remote into its cache
(`ASTRA_CACHE_DIR`), and leaves the clone unchanged. A private repository needs
credentials the cache's fetch can use; otherwise clone it in full.

## Result content

The SDK owns result planning and repository-relative places. MySTRA streams the
actual bytes of every result a page can display (figures, tables, metrics and
reports) through `resultResources`, including historical commit trees and
large-file stand-ins. Each result has one place, beside the recipe that makes
it. MySTRA streams chunks to a temporary file while hashing, then atomically
materializes a content-hashed file under `_build/astra-resources/` for MyST's
asset pipeline.
Unchanged bytes keep their existing file, so MyST does not copy them again. It
never scans result directories or derives result paths itself.

`data` outputs are datasets that no page displays, so MySTRA neither reads nor
publishes their bytes. Their results stay in the published reports with their
places, and a placed data output, or evidence citing one, renders as its label
and the file path of its result. `{astra:value}` reads metric and table outputs,
not data outputs.

Resources for all resolved universes are included in publication v2. Rich themes
can switch universes with SDK selectors and the resource map, without a server
round trip. Provenance state comes from `StatusReport`; actual content can remain
available when its provenance record is missing or stale.

## Live reload

Concurrent document transforms share in-flight project work. Completed reports
are refreshed on the next document pass: Git HEAD, dirty inputs, nested analyses,
records and actual result bytes can all change independently of file metadata.
There is no completed-project cache.

MyST still needs a document rebuild to invoke the plugin. After changing ASTRA
or result files during `myst start`, re-save a Markdown page or restart the server
if that edit does not itself trigger a rebuild.

## Rendering and bibliography

Stock MyST themes render the neutral figures, tables, decisions and findings.
The ASTRA theme adds shared interactive UI using the versioned
[publication transport](theming.md). Literature citations use MyST's citation
pipeline and the project's normal bibliography configuration.

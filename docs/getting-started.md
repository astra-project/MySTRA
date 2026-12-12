# Project setup

Run MyST at the root of your ASTRA Git repository. The analysis and the report
share a directory, so the plugin can resolve references from any page.

## Prerequisites

- Git and a valid ASTRA 0.1 analysis. Fetch any large files that the report needs.
- The MyST CLI. For `mystmd` 1.15.0 use Node.js 22 or later and npm 10 or later.
  The plugin itself supports Node.js 20 or later and bundles the TypeScript SDK.

Check the CLI version with `myst --version`. See the [MyST installation guide](https://mystmd.org/guide/installing) for setup options.

## Project files

| Path | Purpose |
| --- | --- |
| `astra.yaml` | Declares the analysis, its decisions and its outputs |
| `results/` | Holds the files produced by the analysis |
| `.astra/records/` | Holds provenance records written by the runner |
| [`myst.yml`](reference/configuration.md#mystyml) | Registers the plugin and lists the report pages |
| `index.md` | Contains the report text and [ASTRA references](authoring/index.md) |

## Build commands

| Command | Result |
| --- | --- |
| `myst start` | Starts a local preview at the address printed by MyST |
| `myst build --html` | Writes the static site to `_build/html/` |
| `myst build --html --strict` | Checks the build with MyST's strict diagnostics |

After editing `astra.yaml` or replacing result files, save the Markdown page again
or restart the preview. MySTRA reads the current analysis and files each time
MyST rebuilds the page.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| MyST reports an unknown `astra` role | Check the plugin URL in `project.plugins` and confirm that MyST loaded the plugin. |
| The analysis fails validation | Follow the file, JSON Pointer and diagnostic code in the build output. Fix the analysis before checking individual references. |
| A figure shows **Pending Output** | Check the selected [universe](reference/configuration.md#project-root-and-universe) and the [result file](reference/configuration.md#result-content) in this checkout. |
| A value comes from the wrong row | Check the [table filters](authoring/live-values.md#table-outputs). The first matching row wins. |
| A historical commit is unavailable in CI | Give Git access to the repository's remote or build from a full clone. |

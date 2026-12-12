# MySTRA

MySTRA is a [MyST Markdown](https://mystmd.org/) plugin for ASTRA 0.1.
When MyST builds a page, MySTRA looks up the elements you name in `astra.yaml`
and reads the corresponding result files. MyST handles layout, numbering,
cross-references and citations.

| Task | Reference |
| --- | --- |
| Add the plugin to an existing report | [Project setup](getting-started.md) and [configuration](reference/configuration.md) |
| Choose how to display an analysis element | [Roles and directives](authoring/index.md) |
| Address a decision, option, output or piece of evidence | [Paths](authoring/paths.md) |
| Compare results from different universes | [Universe selection](reference/configuration.md#project-root-and-universe) |
| Connect a page to a sub-analysis | [Multi-page reports](authoring/multi-page.md) |
| Build a theme that lets readers explore results | [Theme integration](reference/theming.md) |

## What changes when you rebuild?

If you edit a label in `astra.yaml`, MySTRA uses the new label on the next page build.
If you change a recipe or its inputs, first rebuild the affected results with your
runner. MySTRA displays the available files and never runs the recipes.

Check provenance before publishing. A figure can still appear in the report
when its record is missing or its inputs have changed.

# Reference

| Page | Covers |
| --- | --- |
| [`@farhnkrnapratma/docs-ui`](01-docs-ui.md) | Layout components, components, stores, styles and utilities |
| [`@mdrs/dom`](02-mdrs-dom.md) | Enhancing rendered MDRS in the browser |
| [`@mdrs/editor`](03-mdrs-editor.md) | `MarkdownEditor`, `CodeEditor` and the text helpers |
| [`docs.config.ts`](04-docs-config.md) | Every option of a docs site |
| [Command line](05-cli.md) | `docs-kit lock`, `dev`, `build` and `preview` |

All three packages export Svelte 5 and TypeScript source. Import a component either from the package root or from its file, for example `@farhnkrnapratma/docs-ui/layout/SiteHeader.svelte`; importing the file keeps the rest of the package out of the module graph.

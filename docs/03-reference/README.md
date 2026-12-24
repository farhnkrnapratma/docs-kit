# Reference

Exact names, types and defaults. Use these pages to look something up; the [guides](../02-guides/README.md) show how the parts fit together.

| Page | Covers |
| --- | --- |
| [`@farhnkrnapratma/docs-ui`](01-docs-ui.md) | Layout components, components, stores, styles and utilities |
| [`@mdrs/dom`](02-mdrs-dom.md) | Enhancing rendered MDRS in the browser |
| [`@mdrs/editor`](03-mdrs-editor.md) | `MarkdownEditor`, `CodeEditor` and the text helpers |
| [`docs.config.ts`](04-docs-config.md) | Every option of a docs site |
| [Command line](05-cli.md) | `docs-kit lock`, `dev`, `build` and `preview` |
| [Errors](06-errors.md) | Every message, its cause and the fix |

All three packages export Svelte 5 and TypeScript source. Import a component either from the package root or from its file, for example `@farhnkrnapratma/docs-ui/layout/SiteHeader.svelte`; importing the file keeps the rest of the package out of the module graph.

---

[Index](../README.md) · Previous: [Deploy with any CI](../02-guides/06-deploy.md) · Next: [`@farhnkrnapratma/docs-ui`](01-docs-ui.md)

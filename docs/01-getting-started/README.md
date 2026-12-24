# Getting started

docs-kit can be used in two ways. This page helps you pick one; each choice has a tutorial that takes you from an empty folder to a working result.

| | Packages | Docs site |
| --- | --- | --- |
| You write | Your own SvelteKit or Vite app | A `docs.config.ts`; the pages stay in your repositories |
| docs-kit gives you | Components, stores, styles, MDRS rendering, the editor | The whole site: layout, navigation, checks, build |
| You get | Whatever app you build | A static site in `dist/` |
| Tutorial | [Install the packages](01-install.md) | [Build a docs site](02-docs-site.md) |

Pick **packages** when the documentation or MDRS is one part of a larger app, or when you want full control of the layout. Pick **docs site** when you want a documentation website and nothing else.

## What both need

- [Bun](https://bun.sh) 1.5 or later.
- Some familiarity with the command line. The packages tutorial also assumes you have used Svelte before.

The packages ship Svelte 5 and TypeScript source, not compiled JavaScript. Your app's build compiles them together with your own code, so you need SvelteKit or Vite with the Svelte plugin. [How docs-kit works](../04-explanation/01-how-it-works.md#packages-ship-source) explains why.

---

[Index](../README.md) · Next: [Install the packages](01-install.md)

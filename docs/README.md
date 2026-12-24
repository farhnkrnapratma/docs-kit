# docs-kit

docs-kit is the toolkit behind the [pelers](https://pelers.fkp.my.id), [markers](https://markers.fkp.my.id) and [MDRS](https://mdrs.fkp.my.id) documentation sites. It has two layers:

- **Packages** you add to your own SvelteKit or Vite project: design tokens, themes and layout components (`@farhnkrnapratma/docs-ui`), browser enhancements for rendered MDRS (`@mdrs/dom`), and an MDRS editor (`@mdrs/editor`).
- **A docs site generator** (`@farhnkrnapratma/docs-kit`) that takes the `docs/` folder of one or more Git repositories and builds a static site from it, using the same packages.

## Where to start

| You want to | Read |
| --- | --- |
| Render MDRS or add the editor to an app you already have | [Install the packages](01-getting-started/01-install.md) |
| Publish the `docs/` folder of a repository as a site | [Build a docs site](01-getting-started/02-docs-site.md) |
| Look up a component, store, option or command | [Reference](03-reference/README.md) |

## Sections

- [Getting started](01-getting-started/README.md): install the packages, or build a site from a repository.
- [Guides](02-guides/README.md): rendering MDRS, the editor, playgrounds, theming, accessibility, and deploying with any CI.
- [Reference](03-reference/README.md): every package's exports, the site config and the command line.
- [Topics](04-topics/README.md): licensing and troubleshooting.

# How docs-kit works

This page explains the design behind docs-kit: how the packages are layered, why they ship source, why a docs site reads locked commits, and why the build is strict. None of it is needed to use docs-kit, but it explains the rules you meet in the tutorials.

## Three layers

```mermaid
flowchart TB
    kit["@farhnkrnapratma/docs-kit<br/>docs site generator"] --> dom["@mdrs/dom<br/>enhances rendered MDRS"]
    kit --> ui
    editor["@mdrs/editor<br/>MDRS and code editors"] --> ui
    dom --> ui["@farhnkrnapratma/docs-ui<br/>tokens, themes, components"]
    dom --> core["@mdrs/core<br/>renders MDRS"]
    editor --> core
    kit --> core
```

- **docs-ui** knows nothing about MDRS or SvelteKit. It is a design system: fonts, colour schemes, stores and components that work in any Svelte 5 app. A lint rule stops it from importing either, so it stays usable on its own.
- **`@mdrs/dom`** and **`@mdrs/editor`** add MDRS: enhancing rendered HTML in the browser, and editing MDRS with diagnostics and a preview. Rendering itself belongs to `@mdrs/core`, which lives in the [MDRS repository](https://github.com/farhnkrnapratma/mdrs).
- **docs-kit** is a SvelteKit app inside a package, built on docs-ui and `@mdrs/dom`. The `docs-kit` command gives it your config and pages, and Vite builds it into your `dist/`. It does not use the editor.

Each layer only uses the ones below it, so an app that wants the look without MDRS takes docs-ui alone.

## Packages ship source

The packages publish their Svelte and TypeScript files as they are, not compiled JavaScript. Your build compiles them together with your app:

- Svelte compiles components for the exact Svelte version your app uses, so a package never carries a second copy of the runtime or code compiled for another version.
- Tailwind sees the packages' class names in their source and generates only the classes that are used. This is why the setup adds `@source` lines.
- Your bundler removes the parts you do not import. Importing a file such as `@farhnkrnapratma/docs-ui/layout/SiteHeader.svelte` keeps the rest of the package out of the module graph.

The cost is that your build must be able to compile them: it needs the Svelte plugin, the packages must be in your `dependencies`, and Vite must not pre-bundle them (`optimizeDeps.exclude`). The [errors page](../03-reference/06-errors.md#packages-at-run-time) lists what happens when one of those is missing.

## Locked commits

A docs site does not read the latest version of a repository's docs. It reads the commit recorded in `docs.lock.json`, and only `docs-kit lock --update` changes that commit.

- **Reproducible builds.** Building the same site commit twice gives the same site, whatever happened in the documented repositories in between.
- **Reviewable updates.** A docs change reaches the site as a change to `docs.lock.json` in the site repository, which can be reviewed, tested in CI and reverted like any other commit.
- **Tags are checked.** If a site is locked to a tag and the tag later points at another commit, `lock --update` stops instead of silently following it.
- **Cheap fetches.** docs-kit fetches only the docs folder at that one commit, with a partial clone and a sparse checkout, and caches it in `.docs-kit/cache/` by commit.

The pages stay in the repository they document, next to the code they describe, so a pull request can change both together.

## A strict build

The build stops on problems that a reader would otherwise find: a link to a missing page, file or heading, a page without a title, two pages at one address, or a link to an address the site does not have. All page problems are collected and printed together, so one run shows every fix to make.

Both `lock` commands load and check every page without building the site, so the same checks run in a few seconds, before a full build.

## Rendering: once at build time, enhanced in the browser

A docs site renders each page's MDRS to HTML during the build, with `@mdrs/core`. The reader's browser receives finished, sanitized HTML, so pages work without JavaScript and search engines see the full text.

`@mdrs/dom` then enhances that HTML in the browser: code highlighting and buttons, tabs, charts and Mermaid diagrams. These need the page to be interactive or to know the reader's colour scheme, so they cannot be done at build time.

Heading ids get an `mdrs-` prefix (`mdrs-install`), so a heading can never take the id of something else on the page, such as `main`. Links keep the short form (`#install`), and `resolveMdrsHash` maps one to the other.

## See also

- [Build a docs site](../01-getting-started/02-docs-site.md): the design in practice.
- [Install the packages](../01-getting-started/01-install.md): the setup that compiling source packages needs.
- [Licensing](02-license.md).

---

[Index](../README.md) · Previous: [Explanation](README.md) · Next: [Licensing](02-license.md)

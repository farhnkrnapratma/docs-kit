# Changelog

All notable changes are listed here, newest first. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/spec/v2.0.0.html) with zero-based pre-releases.

## [Unreleased]

## [0.1.0-alpha.1] - 2027-01-02

The first release of docs-kit: the packages behind the pelers, markers and MDRS documentation sites, and a generator that builds a static docs site from the `docs/` folder of Git repositories. The packages ship Svelte 5 and TypeScript source for SvelteKit or Vite projects.

### Added

- `@farhnkrnapratma/docs-ui`: design tokens, the Atkinson Hyperlegible Next, Lexend, Archivo, Paper Mono and Martian Mono fonts, base16 color schemes with light and dark defaults, theme, accessibility, reading mode and keyboard shortcut stores, and Svelte components: buttons, form fields, dropdowns, tooltips, toasts, a site header and footer, a docs layout with a table of contents, and a playground frame with a resizable split that turns into tabs on small screens.
- `@mdrs/dom`: browser enhancements for HTML rendered by `@mdrs/core`: highlighted code blocks with line numbers, copy, download and wrap controls, tabs, charts, Mermaid diagrams drawn by pelers, and heading anchors. Links to a heading work with or without the `mdrs-` id prefix.
- `@mdrs/editor`: an MDRS editor with syntax highlighting, a formatting toolbar (including `:::literal` blocks), a live preview, and diagnostics, completion, hover and an outline from `@mdrs/core/language`. `CodeEditor` gives other languages the same editing area, line numbers and status bar.
- `docs-kit`, the docs site generator: `docs-kit dev`, `build` and `preview` build a three-column site (navigation, article, table of contents) from `docs.config.ts`, with pages pinned to commits in `docs.lock.json` (`docs-kit lock --update`). A build stops on a broken link, a link to a missing heading, a missing asset or a page without a title. It is not published to npm yet.
- Documentation for installing the packages, rendering MDRS, the editor, playgrounds, theming, accessibility, the site config and command line, and deploying a site from any CI.

[Unreleased]: https://github.com/farhnkrnapratma/docs-kit/compare/v0.1.0-alpha.1...develop
[0.1.0-alpha.1]: https://github.com/farhnkrnapratma/docs-kit/releases/tag/v0.1.0-alpha.1

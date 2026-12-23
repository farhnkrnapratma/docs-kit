# docs-kit

[![CircleCI](https://dl.circleci.com/status-badge/img/circleci/stZqvYiNAK17m5zy7ERCb/RpvTbkGeG1g7q1HGV9yCaS/tree/main.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/circleci/stZqvYiNAK17m5zy7ERCb/RpvTbkGeG1g7q1HGV9yCaS/tree/main) [![codecov](https://codecov.io/gh/farhnkrnapratma/docs-kit/graph/badge.svg)](https://codecov.io/gh/farhnkrnapratma/docs-kit) [![@farhnkrnapratma/docs-ui](https://img.shields.io/npm/v/%40farhnkrnapratma%2Fdocs-ui?label=%40farhnkrnapratma%2Fdocs-ui)](https://www.npmjs.com/package/@farhnkrnapratma/docs-ui) [![@mdrs/dom](https://img.shields.io/npm/v/%40mdrs%2Fdom?label=%40mdrs%2Fdom)](https://www.npmjs.com/package/@mdrs/dom) [![@mdrs/editor](https://img.shields.io/npm/v/%40mdrs%2Feditor?label=%40mdrs%2Feditor)](https://www.npmjs.com/package/@mdrs/editor) [![Conventional Commits](https://img.shields.io/badge/Conventional_Commits-1.0.0-fe5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org) [![Built with Nix](https://img.shields.io/badge/built_with-Nix-5277C3?logo=nixos&logoColor=white)](https://nixos.org) [![Checked with Biome](https://img.shields.io/badge/Checked_with-Biome-60a5fa?style=flat&logo=biome)](https://biomejs.dev) ![License](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0%2C%20AGPL--3.0-blue)

Shared packages for the [pelers](https://github.com/farhnkrnapratma/pelers-website), [markers](https://github.com/farhnkrnapratma/markers-website) and [MDRS](https://github.com/farhnkrnapratma/mdrs-website) documentation sites, and for any site that renders MDRS.

| Package | What it is |
| --- | --- |
| [`@farhnkrnapratma/docs-ui`](packages/ui) | Design tokens, fonts, theme and accessibility stores, and Svelte components |
| [`@mdrs/dom`](packages/dom) | Browser enhancements for HTML rendered by [`@mdrs/core`](https://github.com/farhnkrnapratma/mdrs): highlighted code blocks, tabs, charts, Mermaid diagrams drawn by [pelers](https://github.com/farhnkrnapratma/pelers), and heading anchors |
| [`@mdrs/editor`](packages/editor) | An MDRS editor with syntax highlighting, a formatting toolbar, a live preview, and diagnostics, completion, hover and an outline from [`@mdrs/language-server`](https://github.com/farhnkrnapratma/mdrs-language-server) |

The packages ship Svelte 5 and TypeScript source for SvelteKit or Vite projects:

```sh
bun add @mdrs/dom @farhnkrnapratma/docs-ui
```

The [documentation](docs/README.md) covers installing the packages, rendering MDRS, the editor, theming, building a docs site from repositories, and deploying it with any CI.

## Contributing

[`CONTRIBUTING.md`](CONTRIBUTING.md) explains how to build, test and submit changes.

## License

Licensed under either of the [Apache License, Version 2.0](LICENSE-APACHE) or the [MIT License](LICENSE-MIT), at your option, except the files whose `SPDX-License-Identifier` is `AGPL-3.0-only`, which are under the [GNU Affero General Public License v3.0](LICENSES/AGPL-3.0-only.txt): `NavMenu`, `Badge` and `AccessibilitySelect` in `@farhnkrnapratma/docs-ui`. The Paper Mono and Martian Mono fonts are under the [SIL Open Font License 1.1](LICENSES/OFL-1.1.txt).

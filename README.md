# docs-kit

Svelte packages and a static site generator for documentation sites and apps that render [MDRS](https://github.com/farhnkrnapratma/mdrs), the Markdown dialect with live data, charts and diagrams. It powers [pelers.fkp.my.id](https://pelers.fkp.my.id), [markers.fkp.my.id](https://markers.fkp.my.id) and [mdrs.fkp.my.id](https://mdrs.fkp.my.id).

[![CircleCI](https://dl.circleci.com/status-badge/img/circleci/stZqvYiNAK17m5zy7ERCb/RpvTbkGeG1g7q1HGV9yCaS/tree/main.svg?style=svg)](https://dl.circleci.com/status-badge/redirect/circleci/stZqvYiNAK17m5zy7ERCb/RpvTbkGeG1g7q1HGV9yCaS/tree/main) [![codecov](https://codecov.io/gh/farhnkrnapratma/docs-kit/graph/badge.svg)](https://codecov.io/gh/farhnkrnapratma/docs-kit) [![@mdrs/dom](https://img.shields.io/npm/v/%40mdrs%2Fdom?label=%40mdrs%2Fdom)](https://www.npmjs.com/package/@mdrs/dom) ![License](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0%2C%20AGPL--3.0-blue)

## What it looks like

MDRS goes in, sanitized HTML with heading ids comes out, and `@mdrs/dom` turns it into a finished page in the browser:

```markdown
# Install

Run this once:

:::note
Read the guide.
:::
```

Output (from `prepareMarkdownPage`, shortened):

```html
<h1 id="mdrs-install">Install</h1>
<p>Run this once:</p>
<div class="mdrs-alert mdrs-alert--note">
  <div class="mdrs-alert-title">…<span>Note</span></div>
  <div class="mdrs-alert-content"><p>Read the guide.</p></div>
</div>
```

## Quick start

Add the packages to a SvelteKit 3 app and render a page:

```sh
bun add @farhnkrnapratma/docs-ui @mdrs/dom @mdrs/core
```

```svelte
<script lang="ts">
    import { prepareMarkdownPage } from '@mdrs/core';
    import MdrsHtml from '@mdrs/dom/MdrsHtml.svelte';
    const { html } = prepareMarkdownPage('# Hello\n\nWritten in **MDRS**.');
</script>

<article class="mdrs"><MdrsHtml {html} /></article>
```

[Install the packages](docs/01-getting-started/01-install.md) walks through the full setup: styles, themes, the header and footer, and a content security policy.

## Features

- **Readable by default:** the Atkinson Hyperlegible Next font, 27 light and dark colour schemes, and reader settings for motion, contrast, focus and font size.
- **Rich code blocks:** syntax highlighting, copy and download buttons, line numbers and wrapping, with MDRS and Mermaid grammars included.
- **Charts and diagrams:** MDRS chart blocks and Mermaid diagrams are drawn in the browser, without a server.
- **An editor that knows MDRS:** diagnostics, completion, hover and a live preview in `@mdrs/editor`, plus a code editor for any language.
- **Docs sites from your repositories:** the `docs-kit` command builds a static site from the `docs/` folders of Git repositories, pinned to commits.
- **Broken links never ship:** the build stops on a link to a missing page, file or heading, and on a page without a title.
- **Accessible:** every component is built for WCAG 2.2 AA and checked with axe at desktop and phone sizes.

## Documentation

[The documentation](docs/README.md) starts with two tutorials, [installing the packages](docs/01-getting-started/01-install.md) and [building a docs site](docs/01-getting-started/02-docs-site.md), then covers task guides, a full reference, and how docs-kit works.

## Contributing, security and license

- Contributing: [`CONTRIBUTING.md`](CONTRIBUTING.md) explains how to build, test and submit changes.
- Code of conduct: everyone taking part in this project follows the [Code of Conduct](CODE_OF_CONDUCT.md).
- Security: report vulnerabilities privately as described in [`SECURITY.md`](SECURITY.md).
- License: [MIT](LICENSE-MIT) or [Apache-2.0](LICENSE-APACHE), at your option, except `NavMenu`, `Badge` and `AccessibilitySelect` in `@farhnkrnapratma/docs-ui`, which are under [AGPL-3.0-only](LICENSES/AGPL-3.0-only.txt), and the Paper Mono and Martian Mono fonts, under [OFL-1.1](LICENSES/OFL-1.1.txt). [Licensing](docs/04-explanation/02-license.md) explains what that means for your site.

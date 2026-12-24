# docs.config.ts

A docs site is configured by the default export of `docs.config.ts` in the site's root. This page lists every option. `defineConfig` only adds types; a plain object works the same:

```ts
import { defineConfig } from '@farhnkrnapratma/docs-kit';

export default defineConfig({
    title: 'MDRS',
    description: 'Markdown with live data, charts and diagrams',
    url: 'https://mdrs.fkp.my.id',
    sources: [{ name: 'mdrs', repo: 'farhnkrnapratma/mdrs' }],
    navbar: [{ label: 'GitHub', href: 'https://github.com/farhnkrnapratma/mdrs', external: true }],
    footer: [{ label: 'Project', links: [{ label: 'Source', href: 'https://github.com/farhnkrnapratma/mdrs' }] }],
    license: 'MIT OR Apache-2.0'
});
```

## Site

| Option | Type | Default | Description | Example |
| --- | --- | --- | --- | --- |
| `title` | `string` | | Required. The site name: shown as the brand and appended to page titles | `'MDRS'` |
| `description` | `string` | `''` | The site description. Stored with the site data but not shown yet; a page's own `description:` in front matter is what fills its description meta tag | `'Markdown with live data'` |
| `url` | `string` | | Required. Where the site is published; used for canonical links. A trailing `/` is removed | `'https://mdrs.fkp.my.id'` |
| `sources` | `DocsSource[]` | | Required. The repositories to read, below | `[{ name: 'mdrs', repo: 'farhnkrnapratma/mdrs' }]` |
| `navbar` | `{ label, href, external? }[]` | `[]` | Links in the header. `external: true` opens the link in a new tab | `[{ label: 'GitHub', href: 'https://github.com/…', external: true }]` |
| `footer` | `{ label, links }[]` | `[]` | Link columns in the footer; `links` has the same shape as `navbar` | `[{ label: 'Project', links: [{ label: 'Source', href: '…' }] }]` |
| `license` | `string` | `''` | Shown in the footer | `'MIT OR Apache-2.0'` |

## Sources

| Option | Type | Default | Description | Example |
| --- | --- | --- | --- | --- |
| `name` | `string` | | Required. The key in `docs.lock.json` and in `--source name=path` | `'mdrs'` |
| `repo` | `string` | | Required. `owner/name` on GitHub | `'farhnkrnapratma/mdrs'` |
| `ref` | `string` | `'main'` | Branch, tag or full commit to lock | `'v0.1.0-alpha.1'` |
| `dir` | `string` | `'docs'` | Folder in the repository that holds the pages | `'documentation'` |
| `mount` | `string` | `'/docs'` | Address of the folder on the site | `'/mdrs'` |
| `editBranch` | `string` | `'develop'` | Branch the **Edit on GitHub** link opens | `'main'` |
| `url` | `string` | `https://github.com/<repo>.git` | Clone URL, for a mirror or a private repository | `'git@github.com:you/private-docs.git'` |

Two sources must not produce the same address: give them different `mount` values. For example, a site that documents two projects:

```ts
sources: [
    { name: 'mdrs', repo: 'farhnkrnapratma/mdrs', mount: '/mdrs' },
    { name: 'pelers', repo: 'farhnkrnapratma/pelers', mount: '/pelers' }
]
```

## docs.lock.json

`docs-kit lock --update` writes it; do not edit it by hand. For each source it records `repo`, `ref`, `dir` and the commit `sha`. Changing any of the first three in the config makes builds fail until you run `lock --update` again. Builds use the commit, so a site only changes when the lock does.

## Static files

Files in the site's `static/` folder are served from the site root, for example `static/favicon.svg` at `/favicon.svg`. Without a `favicon.svg`, docs-kit adds a default one.

## See also

- [Build a docs site](../01-getting-started/02-docs-site.md): a config from scratch.
- [Command line](05-cli.md): the commands that read the config.
- [How docs-kit works](../04-explanation/01-how-it-works.md#locked-commits): why sources are locked.

---

[Index](../README.md) · Previous: [`@mdrs/editor`](03-mdrs-editor.md) · Next: [Command line](05-cli.md)

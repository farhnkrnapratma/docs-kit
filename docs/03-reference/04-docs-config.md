# docs.config.ts

A docs site is configured by the default export of `docs.config.ts` in the site's root. `defineConfig` only adds types:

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

| Option | Type | Default | |
| --- | --- | --- | --- |
| `title` | `string` | | Required. The site name: shown as the brand and appended to page titles |
| `description` | `string` | `''` | |
| `url` | `string` | | Required. Where the site is published; used for canonical links. A trailing `/` is removed |
| `sources` | `DocsSource[]` | | Required. The repositories to read, below |
| `navbar` | `{ label, href, external? }[]` | `[]` | Links in the header |
| `footer` | `{ label, links }[]` | `[]` | Link columns in the footer |
| `license` | `string` | `''` | Shown in the footer |

## Sources

| Option | Type | Default | |
| --- | --- | --- | --- |
| `name` | `string` | | Required. The key in `docs.lock.json` and in `--source name=path` |
| `repo` | `string` | | Required. `owner/name` on GitHub |
| `ref` | `string` | `'main'` | Branch, tag or full commit to lock |
| `dir` | `string` | `'docs'` | Folder in the repository that holds the pages |
| `mount` | `string` | `'/docs'` | Address of the folder on the site |
| `editBranch` | `string` | `'develop'` | Branch the **Edit on GitHub** link opens |
| `url` | `string` | `https://github.com/<repo>.git` | Clone URL, for a mirror or a private repository |

Two sources must not produce the same address: give them different `mount` values.

## docs.lock.json

`docs-kit lock --update` writes it; do not edit it by hand. For each source it records `repo`, `ref`, `dir` and the commit `sha`. Changing any of the first three in the config makes builds fail until you run `lock --update` again. Builds use the commit, so a site only changes when the lock does.

## Static files

Files in the site's `static/` folder are served from the site root, for example `static/favicon.svg` at `/favicon.svg`. Without a `favicon.svg`, docs-kit adds a default one.

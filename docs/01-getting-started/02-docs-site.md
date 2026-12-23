# Build a docs site

`@farhnkrnapratma/docs-kit` builds a static documentation site from the `docs/` folder of one or more Git repositories. The site repository holds only a config file and a lock file; the pages stay in the repositories they document, next to the code.

> `@farhnkrnapratma/docs-kit` is not on npm yet. It is released with docs-kit 0.5.0.

## Requirements

- [Bun](https://bun.sh) 1.5 or later. The `docs-kit` command runs on Bun.
- Git 2.25 or later, with network access to the repositories you list. docs-kit fetches them with a partial clone and a sparse checkout, so it downloads only the docs folder.

## 1. Create the site

```sh
mkdir example-docs && cd example-docs
bun init -y
bun add -d @farhnkrnapratma/docs-kit
```

Add `docs.config.ts`:

```ts
import { defineConfig } from '@farhnkrnapratma/docs-kit';

export default defineConfig({
    title: 'Example',
    description: 'Documentation for Example',
    url: 'https://docs.example.com',
    sources: [{ name: 'example', repo: 'you/example' }],
    navbar: [{ label: 'GitHub', href: 'https://github.com/you/example', external: true }],
    license: 'MIT OR Apache-2.0'
});
```

Each source reads `docs/` on the `main` branch of a GitHub repository and serves it under `/docs`. [The config reference](../03-reference/04-docs-config.md) lists every option.

Ignore the build folders:

```sh
printf '.docs-kit/\n.svelte-kit/\ndist/\n' >> .gitignore
```

## 2. Lock the sources

```sh
bunx docs-kit lock --update
```

This resolves each source's branch or tag to a commit and writes it to `docs.lock.json`. Commit that file: every build reads exactly the commits it names, so a push to the product repository cannot change the site until you update the lock again. If a locked tag has moved to another commit, `lock --update` stops instead of following it.

## 3. Preview and build

```sh
bunx docs-kit dev        # http://localhost:5173
bunx docs-kit build      # writes the static site to dist/
bunx docs-kit preview    # serves dist/
```

The build fails, instead of publishing a broken site, when:

- a link points to a page or file that does not exist, or outside the repository;
- a page has no title;
- two pages end up at the same address;
- a page fails to render;
- `docs.lock.json` is missing a source, or a source's `repo`, `ref` or `dir` changed since it was locked.

## Writing pages

Pages are `.md` or `.mdrs` files rendered with [MDRS](https://mdrs.fkp.my.id), which reads ordinary Markdown.

| In the repository | On the site |
| --- | --- |
| `docs/README.md` | `/docs` |
| `docs/01-usage.md` | `/docs/usage` |
| `docs/02-guides/README.md` | `/docs/guides` |
| `docs/02-guides/01-theming.md` | `/docs/guides/theming` |

- **Order.** A number at the start of a file or folder name (`01-`, `02_`) sets its place in the sidebar and is left out of the address. A `README.md` or `index.md` is the folder's own page and comes first. Unnumbered pages follow, sorted by title.
- **Title.** The first `# Heading` is the page title; it moves into the page header. A front matter `title:` overrides it, and `description:` adds a line under it:

  ```markdown
  ---
  title: Theming
  description: Pick the light and dark colour schemes.
  ---

  # Theming
  ```

- **Links.** Link to other pages by their file path, as you would on GitHub: `[Theming](02-guides/01-theming.md)`. docs-kit turns it into the page address. A link to any other file in the repository becomes a GitHub link to the locked commit, and images and other files inside `docs/` are copied into the site.
- **Page header.** Each page shows when its file last changed, an **Edit on GitHub** link to the `develop` branch, and a **View source** link to the locked commit.

## Working on the docs locally

To see changes to a repository you have checked out, without pushing them first, point a source at it:

```sh
bunx docs-kit dev --source example=../example
```

The local copy includes files you have not committed yet. The pages are read when the server starts, so restart `dev` to see edits. Builds for publishing should use the lock.

## Next

- [Deploy the site with any CI](../02-guides/06-deploy.md).
- [The command line](../03-reference/05-cli.md).

# Build a docs site

This tutorial publishes the `docs/` folder of a Git repository as a static website with the `docs-kit` command. The site repository holds only two small files: the pages stay in the repository they document, next to the code, and the site reads them at a commit you choose. At the end you have the site in `dist/`. It takes about ten minutes.

The example reads docs-kit's own `docs/` folder, so you can follow it without a repository of your own. Replace `farhnkrnapratma/docs-kit` with your repository when you are done.

## Prerequisites

- [Bun](https://bun.sh) 1.5 or later. The `docs-kit` command runs on Bun.
- Git 2.25 or later, with network access to GitHub. docs-kit fetches only the docs folder, with a partial clone and a sparse checkout.
- A clone of [docs-kit](https://github.com/farhnkrnapratma/docs-kit) with its dependencies installed (`bun install`). `@farhnkrnapratma/docs-kit` is not published to npm yet, so this tutorial runs the command from that clone. The examples write it as `docs-kit`; set it up once:

  ```sh
  alias docs-kit="bun $HOME/docs-kit/packages/kit/src/cli.ts"
  ```

  Change `$HOME/docs-kit` to where you cloned it.

## 1. Create the site

Make an empty folder and add `docs.config.ts`:

```sh
mkdir example-docs && cd example-docs
```

```ts
export default {
    title: 'docs-kit',
    description: 'Documentation for docs-kit',
    url: 'https://docs.example.com',
    sources: [{ name: 'docs-kit', repo: 'farhnkrnapratma/docs-kit' }],
    license: 'MIT OR Apache-2.0'
};
```

- `title` is the site name, shown as the brand and after every page title.
- `url` is where the site will be published; canonical links use it.
- `sources` lists the repositories to read. This source reads `docs/` on the `main` branch of `farhnkrnapratma/docs-kit` and serves it under `/docs`.

[The config reference](../03-reference/04-docs-config.md) lists every option. Once the package is on npm, wrap the object in `defineConfig` from `@farhnkrnapratma/docs-kit` to get type checking.

Keep the generated folders out of Git:

```sh
printf '.docs-kit/\n.svelte-kit/\ndist/\n' >> .gitignore
```

## 2. Lock the source to a commit

Check the lock first. There is none yet, so the command says what to do:

```sh
docs-kit lock
```

Output:

```text
docs-kit: docs-kit is not locked: run docs-kit lock --update
```

Create it:

```sh
docs-kit lock --update
```

Output:

```text
locked 1 source(s), 20 page(s)
```

`lock --update` resolved `main` to a commit and wrote it to `docs.lock.json`:

```json
{
    "docs-kit": {
        "repo": "farhnkrnapratma/docs-kit",
        "ref": "main",
        "dir": "docs",
        "sha": "f7090831b4ded201866f8d40e2491dcb7591934b"
    }
}
```

Your commit will differ. Commit this file with the config. Every build reads exactly the commit it names, so a push to the documented repository cannot change your site until you run `lock --update` again. That makes each deploy reproducible, and it lets you review docs changes before they go live.

Both `lock` commands also load every page, so they catch broken links and missing titles in a few seconds, without a full build.

## 3. Preview the site

```sh
docs-kit dev
```

Open the address it prints. You see the docs-kit pages with a sidebar on the left, the page in the middle and its table of contents on the right. Each page shows when its file last changed, with links to edit it on GitHub and to view its source at the locked commit.

## 4. Build it

```sh
docs-kit build
```

Output (the end; your times differ):

```text
✓ built in 12.86s
Prerendering
…
> Using @sveltejs/adapter-static
Wrote site to "/home/you/example-docs/dist"
✔ done
built 20 page(s) into dist/
```

`dist/` now holds the whole site as plain HTML. Serve it with `docs-kit preview`, or upload it to any static host; [Deploy with any CI](../02-guides/06-deploy.md) shows how.

The build stops, instead of publishing a broken site, when:

- a link points to a page or file that does not exist, to a heading the page does not have, or outside the repository;
- a page has no title;
- two pages end up at the same address;
- `docs.lock.json` is missing a source, or a source's `repo`, `ref` or `dir` changed since it was locked.

## How files become pages

Pages are `.md` or `.mdrs` files rendered as [MDRS](https://mdrs.fkp.my.id), which reads ordinary Markdown.

| In the repository | On the site |
| --- | --- |
| `docs/README.md` | `/docs` |
| `docs/01-usage.md` | `/docs/usage` |
| `docs/02-guides/README.md` | `/docs/guides` |
| `docs/02-guides/01-theming.md` | `/docs/guides/theming` |

- **Order.** A number at the start of a file or folder name (`01-`, `02_`) sets its place in the sidebar and is left out of the address. A folder's `README.md` or `index.md` is the folder's own page and comes first. Pages without a number follow, sorted by title.
- **Title.** The first `# Heading` is the page title, and it moves into the page header. A `title:` in front matter overrides it, and `description:` adds a line under it:

  ```markdown
  ---
  title: Theming
  description: Pick the light and dark colour schemes.
  ---

  # Theming
  ```

- **Links.** Link to other pages by their file path, as you would on GitHub: `[Theming](02-guides/01-theming.md)`. docs-kit turns it into the page address. A link to another file in the repository becomes a GitHub link at the locked commit, and images and other files inside `docs/` are copied into the site.

## Work on the docs before you push them

To see changes in a repository you have checked out, point the source at your local copy:

```sh
docs-kit dev --source docs-kit=../docs-kit
```

The local copy includes files you have not committed yet. Pages are read when the server starts, so restart `dev` after an edit. `lock --source docs-kit=../docs-kit` checks the local pages in a few seconds. Builds you publish should always use the lock.

## Troubleshooting

| Message | Fix |
| --- | --- |
| `no docs.config.ts in <folder>` | Run the command in the folder that holds `docs.config.ts` |
| `<name> is not locked: run docs-kit lock --update` | You added a source after the last lock. Run `docs-kit lock --update` and commit `docs.lock.json` |
| `docs/README.md: 02-guides/09-missing.md does not exist` | Fix the link in the documented repository. With the lock, the fix reaches the site after `lock --update` |
| `docs/README.md: 01-install.md#install-with-bun points to a missing heading` | The page has no heading with that id. Copy the id from the heading's link on the built page, or rename the heading |
| `docs/02-guides/02-editor.md has no title: add a # heading or a title in front matter` | Give the page a `# Heading` or a `title:` |
| `git -C <path> log … failed: fatal: bad revision 'HEAD'` with `--source` | The local folder is a Git repository without commits. Commit once, or point `--source` at a real checkout |

[Errors](../03-reference/06-errors.md) lists every message.

## Next steps

- [Deploy with any CI](../02-guides/06-deploy.md).
- [The command line](../03-reference/05-cli.md) and [the config](../03-reference/04-docs-config.md) in full.
- [How docs-kit works](../04-explanation/01-how-it-works.md#locked-commits), on why the site reads locked commits.

---

[Index](../README.md) · Previous: [Install the packages](01-install.md) · Next: [Guides](../02-guides/README.md)

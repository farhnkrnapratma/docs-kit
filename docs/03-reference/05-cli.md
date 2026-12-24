# Command line

The `docs-kit` command builds and serves a docs site. This page lists every command, option and file it uses.

```text
docs-kit <command> [--source name=path] [--port number]
```

Run it in the folder that holds `docs.config.ts`, with `bunx docs-kit` or from a `package.json` script. Until `@farhnkrnapratma/docs-kit` is on npm, run it from a docs-kit clone as `bun <clone>/packages/kit/src/cli.ts`; [Build a docs site](../01-getting-started/02-docs-site.md#prerequisites) sets up an alias.

| Command | What it does |
| --- | --- |
| `lock` | Checks that `docs.lock.json` has an entry for every source, with the same `repo`, `ref` and `dir` as `docs.config.ts`. Changes nothing |
| `lock --update` | Resolves each source's `ref` to a commit and writes `docs.lock.json`. Stops if a locked tag now points at a different commit |
| `dev` | Starts a development server. Pages are read once at start; restart it to see edits |
| `build` | Builds the static site into `dist/` |
| `preview` | Serves `dist/` |
| `help` | Prints the usage |

Every command except `help` also loads every page, so `lock` catches broken links and missing titles without a full build.

Every command exits with `0` on success and `1` on an error, after printing the message prefixed with `docs-kit:`.

## Examples

```sh
docs-kit help
```

Output:

```text
Usage: docs-kit <command> [--source name=path] [--port number]

Commands:
  lock [--update]  check docs.lock.json, or pin every source to its current sha
  dev              serve the site with live reload
  build            build the static site into dist/
  preview          serve the built site
```

```sh
docs-kit lock --update
docs-kit lock
```

Output:

```text
locked 1 source(s), 20 page(s)
checked 1 source(s), 20 page(s)
```

## Options

| Option | Type | Default | Description | Example |
| --- | --- | --- | --- | --- |
| `--update` | flag | off | With `lock`: write `docs.lock.json` instead of checking it | `docs-kit lock --update` |
| `--source name=path` | `string` | | Read source `name` from a local checkout instead of the lock, including files not committed yet. Repeat it for several sources | `docs-kit dev --source docs-kit=../docs-kit` |
| `--port number` | `number` | Vite's default (`5173` for `dev`, `4173` for `preview`) | Port for `dev` and `preview`. Fails if the port is taken | `docs-kit dev --port 5190` |

## Files

| Path | |
| --- | --- |
| `docs.config.ts` | The [config](04-docs-config.md) |
| `docs.lock.json` | The locked commits; commit it |
| `static/` | Your static files |
| `.docs-kit/` | Fetched repositories and generated files; ignore it in Git |
| `.svelte-kit/` | SvelteKit's build files; ignore it in Git |
| `dist/` | The built site |

Fetched repositories are cached in `.docs-kit/cache/` by commit, so later builds of the same lock do not download them again.

## See also

- [Build a docs site](../01-getting-started/02-docs-site.md): every command in order.
- [Deploy with any CI](../02-guides/06-deploy.md): the commands in a pipeline.
- [Errors](06-errors.md): what each message means.

---

[Index](../README.md) · Previous: [`docs.config.ts`](04-docs-config.md) · Next: [Errors](06-errors.md)

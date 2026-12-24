# Command line

```text
docs-kit <command> [--source name=path] [--port number]
```

Run it in the folder that holds `docs.config.ts`, with `bunx docs-kit` or from a `package.json` script.

| Command | What it does |
| --- | --- |
| `lock` | Checks that `docs.lock.json` has an entry for every source, with the same `repo`, `ref` and `dir` as `docs.config.ts`. Changes nothing |
| `lock --update` | Resolves each source's `ref` to a commit and writes `docs.lock.json`. Stops if a locked tag now points at a different commit |
| `dev` | Starts a development server. Pages are read once at start; restart it to see edits |
| `build` | Builds the static site into `dist/` |
| `preview` | Serves `dist/` |
| `help` | Prints the usage |

Every command except `help` also loads every page, so `lock` catches broken links and missing titles without a full build.

## Options

| Option | |
| --- | --- |
| `--source name=path` | Read source `name` from a local checkout instead of the lock, including files not committed yet. Repeat it for several sources |
| `--port number` | Port for `dev` and `preview`. Fails if the port is taken |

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

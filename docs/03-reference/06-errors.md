# Errors

Every message the `docs-kit` command can print, and common errors from the packages at run time, with the fix. The command prints its messages prefixed with `docs-kit:` and exits with code `1`.

## Command line

| Message | Cause | Fix |
| --- | --- | --- |
| `unknown command <name>` | The first argument is not `lock`, `dev`, `build`, `preview` or `help`. The usage is printed above it | Check the spelling |
| `unknown option <arg>` | An option other than `--update`, `--source` or `--port` | See [Command line](05-cli.md#options) |
| `--port needs a number` | `--port` without a positive whole number after it | `--port 5190` |
| `--source needs name=path` | `--source` without `name=path` | `--source docs-kit=../docs-kit` |

## Config

| Message | Cause | Fix |
| --- | --- | --- |
| `no docs.config.ts in <folder>` | The command runs in a folder without the config | Run it in the site folder |
| `docs.config.ts must export the config as default` | The file has no default export | `export default { … }` or `export default defineConfig({ … })` |
| `<name>: repo must look like owner/name, got <repo>` | A source's `repo` is a URL or has the wrong shape | Use `owner/name`; put a full clone URL in `url` |

## Lock

| Message | Cause | Fix |
| --- | --- | --- |
| `<name> is not locked: run docs-kit lock --update` | A source has no entry in `docs.lock.json` | Run `docs-kit lock --update` and commit the file |
| `<name> in the config no longer matches docs.lock.json: run docs-kit lock --update` | The source's `repo`, `ref` or `dir` changed since it was locked | Run `docs-kit lock --update` |
| `<name>: docs.lock.json has an invalid sha <sha>` | The file was edited by hand | Remove the entry and run `lock --update` |
| `<name>: <repo> has no branch or tag <ref>` | `ref` names nothing in the repository | Fix `ref` in the config |
| `<name>: tag <ref> of <repo> moved from <sha> to <sha>` | Someone moved a tag the site is locked to | Check with the repository's maintainers that the new commit is intended, then remove the entry and run `lock --update` |
| `<name>: checkout is at <sha>, expected <sha>` | The cached checkout in `.docs-kit/cache/` is damaged | Delete `.docs-kit/` and run the command again |
| `git <args> failed: <reason>` | Git could not fetch or read a repository | Check network access, and for a private repository the credentials and the source's `url` |
| `git -C <path> log … failed: fatal: bad revision 'HEAD'` | `--source` points at a Git repository with no commits | Commit once, or point `--source` at a real checkout |

## Pages

These are collected over all pages and printed together, after `docs-kit found <n> problem(s):`, one per line:

```text
docs-kit: docs-kit found 2 problem(s):
docs/02-guides/02-editor.md has no title: add a # heading or a title in front matter
docs/README.md: 02-guides/09-missing.md does not exist
```

| Message | Cause | Fix |
| --- | --- | --- |
| `<file>: <link> does not exist` | A link points to a file that is not in the repository at the locked commit | Fix the link in the documented repository, then `lock --update` |
| `<file>: <link> points to a missing heading` | A link names a heading (`page.md#section` or `#section`) that the target page does not have. The part after `#` may leave out the `mdrs-` prefix | Fix the part after `#`, or rename the heading |
| `<file>: <link> points outside the repository` | A relative link climbs above the repository root | Link inside the repository, or use a full URL |
| `<file> resolves outside the repository` | A file in the docs folder is a link to a path outside the repository | Replace the link with the file |
| `<file> has no title: add a # heading or a title in front matter` | The page starts with neither | Add `# Title` or `title:` |
| `<file> does not render: <reason>` | MDRS could not render the page | Fix the syntax the reason names |
| `<file> and <other> both map to <route>` | Two files of one source get the same address, such as `README.md` and `index.md` in one folder, or `01-a.md` and `a.md` | Rename or remove one |
| `<source>:<file> and <other> both map to <route>` | Two sources produce the same address | Give the sources different `mount` values |

## Build

| Message | Cause | Fix |
| --- | --- | --- |
| `404 /<path>` … `linked from /docs/...` while prerendering | A page links to an address on the site, such as `/blog`, that the site does not have | Link to the page's file instead, or use a full URL |

## Packages at run time

| Error | Cause | Fix |
| --- | --- | --- |
| `Refused to compile or instantiate WebAssembly module` in the console | The content security policy blocks WebAssembly, which `@mdrs/core/lazy`, pelers and the editor's MDRS features need | Add `'wasm-unsafe-eval'` to `script-src` |
| `Unknown file extension ".svelte"` while prerendering | A docs-kit package is not in your `package.json` dependencies, so the Svelte plugin does not compile it | `bun add` the package |
| `... is not a function` for an icon, or another error from a Svelte package during server rendering | Vite pre-bundled a docs-kit package as plain JavaScript | Keep `@farhnkrnapratma/docs-ui`, `@mdrs/dom` and `@mdrs/editor` in `optimizeDeps.exclude` |
| Components have no styles | Tailwind did not scan the packages | Add the `@source` lines from [Install the packages](../01-getting-started/01-install.md#4-import-the-styles) |
| The page flashes white before turning dark | `theme-init.js` is not loaded, or loads after the page | Load it in `app.html` before `%sveltekit.head%` |
| `Missing an opaque <name> color for the <scheme> scheme` | `themeToken` got a name that is not a colour token | Pass the full name, such as `--color-accent` |

## See also

- [Command line](05-cli.md): the commands and options.
- [`docs.config.ts`](04-docs-config.md): the options the config errors refer to.
- [How docs-kit works](../04-explanation/01-how-it-works.md#a-strict-build): why the build stops on these problems.

---

[Index](../README.md) · Previous: [Command line](05-cli.md) · Next: [Explanation](../04-explanation/README.md)

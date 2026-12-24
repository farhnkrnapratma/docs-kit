# Troubleshooting

## Building a docs site

**`<name> is not locked: run docs-kit lock --update`**
The source was added to `docs.config.ts` after the last lock. Run `bunx docs-kit lock --update` and commit `docs.lock.json`.

**`<name> in the config no longer matches docs.lock.json`**
The source's `repo`, `ref` or `dir` changed. Run `bunx docs-kit lock --update`.

**`tag <ref> of <repo> moved from <sha> to <sha>`**
Someone moved a tag the site is locked to. Check with the repository's maintainers that the new commit is intended, then remove the source's entry from `docs.lock.json` and run `lock --update`.

**`<file>: <link> does not exist`** or **`<file>: <link> points outside the repository`**
Fix the link in the product repository. Links are checked against the locked commit, so a fix only reaches the site after you update the lock.

**`404 GET /something` … `was linked from /docs/...`** during prerendering
A page links to an address on the site, such as `/blog`, that the site does not have. Use a relative link to the page's file, or a full URL.

**`git clone ... failed`**
The build machine cannot reach the repository. Check its network access, and for a private repository, the credentials and the source's `url`.

## Running the packages

**`Refused to compile or instantiate WebAssembly module`** in the console
Your content security policy is missing `'wasm-unsafe-eval'` in `script-src`. `@mdrs/core`, pelers and the editor's MDRS features need it.

**Styles are missing from components**
Tailwind only generates the classes it finds. Add the `@source` lines from [Install the packages](../01-getting-started/01-install.md#3-import-the-styles) to your CSS.

**`... is not a function` for an icon, or other errors from a Svelte library during server rendering**
Vite treated a Svelte component library as plain JavaScript. Keep `@farhnkrnapratma/docs-ui`, `@mdrs/dom` and `@mdrs/editor` in your own `package.json` dependencies, and in `optimizeDeps.exclude`, so the Svelte plugin compiles them.

**The page flashes white before turning dark**
`theme-init.js` is not loaded, or loads after the page. Load it in `app.html` before `%sveltekit.head%`.

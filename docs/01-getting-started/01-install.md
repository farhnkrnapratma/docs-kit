# Install the packages

This tutorial builds a small SvelteKit 3 site from an empty folder: the docs-kit fonts and colour schemes, the site header and footer, and one page written in MDRS with highlighted code. At the end you have a static site in `dist/` that you can open in a browser. It takes about fifteen minutes.

Follow it when you want docs-kit inside an app of your own. If you only want a documentation website, [Build a docs site](02-docs-site.md) is shorter.

## Prerequisites

- [Bun](https://bun.sh) 1.5 or later (`bun --version`).
- Basic knowledge of Svelte components and SvelteKit routes.

## 1. Create the project

Make a folder and give it a `package.json` with the three scripts SvelteKit uses:

```sh
mkdir example-app && cd example-app
mkdir -p src/routes static
cat > package.json <<'EOF'
{
    "name": "example-app",
    "private": true,
    "type": "module",
    "scripts": {
        "dev": "vite dev",
        "build": "vite build",
        "preview": "vite preview"
    }
}
EOF
```

Then add the packages. The first line is what the site uses at run time; the second is the build tooling:

```sh
bun add @farhnkrnapratma/docs-ui @mdrs/dom @mdrs/core
bun add -d @sveltejs/kit @sveltejs/vite-plugin-svelte @sveltejs/adapter-static @tailwindcss/vite tailwindcss svelte vite
```

- `@farhnkrnapratma/docs-ui` brings the fonts, colour schemes and components.
- `@mdrs/core` turns MDRS into HTML.
- `@mdrs/dom` enhances that HTML in the browser: code highlighting, tabs, charts and diagrams.

## 2. Configure Vite

SvelteKit 3 reads its options from the `sveltekit()` Vite plugin, so the whole configuration lives in `vite.config.ts`:

```ts
import tailwindcss from '@tailwindcss/vite';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

export default defineConfig({
    optimizeDeps: { exclude: ['@farhnkrnapratma/docs-ui', '@mdrs/dom', '@mdrs/editor'] },
    plugins: [
        tailwindcss(),
        sveltekit({
            preprocess: vitePreprocess(),
            adapter: adapter({ pages: 'dist', assets: 'dist', fallback: '404.html', strict: true }),
            prerender: { handleHttpError: 'fail' }
        })
    ]
});
```

What each part does:

- `optimizeDeps.exclude` keeps the docs-kit packages away from Vite's dependency pre-bundling. They are Svelte source, and only the Svelte plugin can compile them.
- `adapter-static` writes plain HTML files to `dist/`, so any static host can serve the site.
- `handleHttpError: 'fail'` stops the build when a page links to an address that does not exist, instead of publishing a broken link.

## 3. Add the HTML shell and the theme scripts

Two small scripts from docs-ui apply the reader's colour scheme and accessibility settings before the page paints, so a reader in dark mode never sees a white flash. Copy them into `static/`:

```sh
cp node_modules/@farhnkrnapratma/docs-ui/src/static/theme-init.js static/
cp node_modules/@farhnkrnapratma/docs-ui/src/static/accessibility-init.js static/
```

Create `src/app.html` and load them before `%sveltekit.head%`:

```html
<!doctype html>
<html lang="en">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="color-scheme" content="light dark" />
        <script src="%sveltekit.assets%/theme-init.js"></script>
        <script src="%sveltekit.assets%/accessibility-init.js"></script>
        %sveltekit.head%
    </head>
    <body class="m-0 min-h-screen bg-canvas p-0 font-sans text-fg">
        <div style="display: contents;">%sveltekit.body%</div>
    </body>
</html>
```

`bg-canvas` and `text-fg` are design tokens: they follow whichever colour scheme is active.

## 4. Import the styles

Create `src/app.css`:

```css
@import '@farhnkrnapratma/docs-ui/styles/global.css';
@import '@mdrs/dom/mdrs.css';
@source '../node_modules/@farhnkrnapratma/docs-ui/src';
@source '../node_modules/@mdrs/dom/src';
```

`global.css` brings Tailwind, the fonts, the design tokens and the colour schemes; `mdrs.css` styles rendered MDRS. Tailwind only generates the classes it sees, so the `@source` lines point it at the packages' own files.

## 5. Build the layout

`src/routes/+layout.ts` tells SvelteKit to render every page to HTML at build time:

```ts
export const prerender = true;
```

`src/routes/+layout.svelte` starts the theme and accessibility stores, then draws the header, the page and the footer:

```svelte
<script lang="ts">
    import '../app.css';
    import { page } from '$app/state';
    import { onMount } from 'svelte';
    import SiteFooter from '@farhnkrnapratma/docs-ui/layout/SiteFooter.svelte';
    import SiteHeader from '@farhnkrnapratma/docs-ui/layout/SiteHeader.svelte';
    import SkipLink from '@farhnkrnapratma/docs-ui/components/SkipLink.svelte';
    import ThemeHead from '@farhnkrnapratma/docs-ui/components/ThemeHead.svelte';
    import { a11yStore } from '@farhnkrnapratma/docs-ui/stores/a11yStore.svelte.ts';
    import { themeStore } from '@farhnkrnapratma/docs-ui/stores/themeStore.svelte.ts';

    let { children } = $props();

    onMount(() => {
        const stopTheme = themeStore.init();
        const stopA11y = a11yStore.init();
        return () => {
            stopTheme?.();
            stopA11y?.();
        };
    });
</script>

<ThemeHead />
<SkipLink />
<SiteHeader homeLabel="Example home" links={[{ href: '/', label: 'Guide' }]} current={page.url.pathname}>
    {#snippet brand()}Example{/snippet}
</SiteHeader>
<main id="main" class="mx-auto max-w-3xl px-4 py-8">
    {@render children()}
</main>
<SiteFooter homeLabel="Example home" groups={[{ label: 'Project', links: [{ href: 'https://github.com/you/example', label: 'GitHub' }] }]}>
    {#snippet brand()}Example{/snippet}
    MIT
</SiteFooter>
```

- `ThemeHead` loads the colour schemes; without settings it uses `one-light` and `one-dark`.
- `SkipLink` is the first thing a keyboard user reaches; it jumps to the element with `id="main"`.
- `SiteHeader` includes the light, dark and automatic switch and the accessibility menu.

## 6. Write a page in MDRS

Create the page source, `src/routes/guide.mdrs`:

````markdown
# Example guide

Install the tool:

```sh
bun add example
```

:::note
MDRS is Markdown with extras, such as this note.
:::
````

Render it at build time in `src/routes/+page.server.ts`. Because it is a server file, the renderer runs only during the build, and the browser receives finished HTML:

```ts
import { prepareMarkdownPage } from '@mdrs/core';
import source from './guide.mdrs?raw';

export function load() {
    return prepareMarkdownPage(source);
}
```

Show it in `src/routes/+page.svelte`, and let `@mdrs/dom` enhance it once it is in the page:

```svelte
<script lang="ts">
    import { enhanceHeadingAnchors, enhanceMarkdownContent } from '@mdrs/dom';
    import MdrsHtml from '@mdrs/dom/MdrsHtml.svelte';

    let { data } = $props();
    let article = $state<HTMLElement | null>(null);

    $effect(() => {
        void data.html;
        if (!article) return;
        void enhanceMarkdownContent({ container: article });
        return enhanceHeadingAnchors(article);
    });
</script>

<article bind:this={article} class="mdrs">
    <MdrsHtml html={data.html} />
</article>
```

`enhanceMarkdownContent` highlights the code block and adds its copy button. `enhanceHeadingAnchors` turns headings into links to themselves. The effect reads `data.html`, so it runs again if the content changes.

## 7. Run it

Start the development server:

```sh
bun run dev
```

Open the address it prints (`http://localhost:5173/`). You see the header, the guide with a highlighted `sh` block and a note, and the footer. Switch the theme from the header to check that the colours follow.

Build the static site:

```sh
bun run build
```

Output (the end; your times differ):

```text
✓ built in 24.80s
Prerendering

Run npm run preview to preview your production build locally.

> Using @sveltejs/adapter-static
Wrote site to "dist"
✔ done
```

`dist/` now holds `index.html`, the assets, and `404.html`. `bun run preview` serves it at `http://localhost:4173/`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Components have no styles, or the layout is unstyled | The `@source` lines in `src/app.css` are missing or point to the wrong folder. They are relative to `app.css` |
| `Unknown file extension ".svelte"` while prerendering | A docs-kit package is missing from `dependencies` in your `package.json`, so the Svelte plugin does not compile it. Add it with `bun add` |
| `... is not a function`, or another error from a Svelte package during the build | Vite pre-bundled a docs-kit package. Keep the three packages in `optimizeDeps.exclude` and in your own `package.json` |
| The page flashes white before it turns dark | `theme-init.js` is not in `static/`, or `app.html` loads it after `%sveltekit.head%` |
| `404 /something (linked from /)` during the build | A page links to an address the site does not have. Fix the link; `handleHttpError: 'fail'` stopped the build on purpose |

[Errors](../03-reference/06-errors.md) lists more messages and their fixes.

## Next steps

- Add a [content security policy](../02-guides/01-rendering-mdrs.md#run-under-a-content-security-policy) before you deploy.
- [Render MDRS](../02-guides/01-rendering-mdrs.md) in the browser, and see what each enhancement does.
- [Change the theme](../02-guides/04-theming.md) to other colour schemes.
- [Add an editor](../02-guides/02-editor.md).

---

[Index](../README.md) · Previous: [Getting started](README.md) · Next: [Build a docs site](02-docs-site.md)

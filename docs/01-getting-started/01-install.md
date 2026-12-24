# Install the packages

This page sets up a SvelteKit 3 project with the docs-kit look: fonts, colour schemes, the site header and footer, and rendered MDRS. Every step matches what the pelers, markers and MDRS sites do.

## 1. Add the packages

```sh
bun add @farhnkrnapratma/docs-ui @mdrs/dom @mdrs/core
bun add -d @sveltejs/kit @sveltejs/vite-plugin-svelte @sveltejs/adapter-static @tailwindcss/vite tailwindcss svelte vite
```

Add `@mdrs/editor` too if you want the [editor](../02-guides/02-editor.md).

## 2. Configure Vite

SvelteKit 3 reads its options from the `sveltekit()` plugin, not from `svelte.config.js`. The packages ship source, so keep them out of dependency pre-bundling:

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

`handleHttpError: 'fail'` stops the build on a broken internal link. The [content security policy](#5-add-a-content-security-policy) goes in the same object.

## 3. Import the styles

Create `src/app.css`. `global.css` brings Tailwind, the fonts, the design tokens and the colour schemes. The `@source` lines let Tailwind see the classes the packages use:

```css
@import '@farhnkrnapratma/docs-ui/styles/global.css';
@import '@mdrs/dom/mdrs.css';
@import '@mdrs/editor/editor.css';
@source '../node_modules/@farhnkrnapratma/docs-ui/src';
@source '../node_modules/@mdrs/dom/src';
@source '../node_modules/@mdrs/editor/src';
```

Leave out the editor lines if you do not use the editor.

## 4. Load the theme before the page paints

Two small scripts set the colour scheme and the accessibility settings before the first paint, so a dark-mode reader never sees a white flash. Copy them into `static/`:

```sh
cp node_modules/@farhnkrnapratma/docs-ui/src/static/theme-init.js static/
cp node_modules/@farhnkrnapratma/docs-ui/src/static/accessibility-init.js static/
```

Then load them in `src/app.html`, ahead of `%sveltekit.head%`:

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

## 5. Add a content security policy

The sites run under a hash-based policy. `wasm-unsafe-eval` is there because `@mdrs/core` and the editor's language features run WebAssembly:

```ts
sveltekit({
    csp: {
        mode: 'hash',
        directives: {
            'default-src': ['self'],
            'script-src': ['self', 'wasm-unsafe-eval'],
            'style-src': ['self', 'unsafe-inline'],
            'img-src': ['self', 'data:', 'blob:', 'https:'],
            'font-src': ['self'],
            'connect-src': ['self'],
            'object-src': ['none'],
            'base-uri': ['self'],
            'form-action': ['self']
        }
    }
});
```

## 6. Build the layout

`src/routes/+layout.svelte` starts the theme and accessibility stores and draws the header and footer:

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
<SiteHeader homeLabel="Example home" links={[{ href: '/docs', label: 'Docs' }]} current={page.url.pathname}>
    {#snippet brand()}Example{/snippet}
</SiteHeader>
{@render children()}
<SiteFooter homeLabel="Example home" groups={[{ label: 'Project', links: [{ href: 'https://github.com/you/example', label: 'GitHub' }] }]}>
    {#snippet brand()}Example{/snippet}
    MIT
</SiteFooter>
```

`SkipLink` jumps to the element with `id="main"`, so give your main content that id. `DocsLayout` already does.

## Next

- [Render MDRS](../02-guides/01-rendering-mdrs.md) in a page.
- [Change the colour schemes](../02-guides/04-theming.md).

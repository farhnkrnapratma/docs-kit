# Rendering MDRS

Rendering happens in two steps. `@mdrs/core` turns MDRS into sanitized HTML, on the server or in the browser. `@mdrs/dom` then enhances that HTML in the browser: it highlights code, adds copy buttons, wires up tabs, and draws charts and Mermaid diagrams.

## Render to HTML

Render at build time when the source is known ahead, so the page ships finished HTML:

```ts
import { prepareMarkdownPage } from '@mdrs/core';
import source from './guide.mdrs?raw';

export const prerender = true;

export function load() {
    const { html, headings } = prepareMarkdownPage(source);
    return { html, headings };
}
```

In the browser, use `@mdrs/core/lazy`, which downloads the WebAssembly the first time you call `load()`:

```ts
import { load, prepareMarkdownPage } from '@mdrs/core/lazy';

export async function render(source: string) {
    await load();
    return prepareMarkdownPage(source).html;
}
```

## Show and enhance it

```svelte
<script lang="ts">
    import '@mdrs/dom/mdrs.css';
    import { enhanceHeadingAnchors, enhanceMarkdownContent } from '@mdrs/dom';
    import MdrsHtml from '@mdrs/dom/MdrsHtml.svelte';

    let { html }: { html: string } = $props();
    let article = $state<HTMLElement | null>(null);

    $effect(() => {
        void html;
        if (!article) return;
        void enhanceMarkdownContent({ container: article });
        return enhanceHeadingAnchors(article);
    });
</script>

<article bind:this={article} class="mdrs">
    <MdrsHtml {html} />
</article>
```

`MdrsHtml` inserts the HTML as given. Only pass it output from `@mdrs/core`, which sanitizes it, never HTML from another source.

The effect reads `html` so it runs again when the page changes, and returns the cleanup from `enhanceHeadingAnchors` so old listeners go away.

## What the enhancements do

`enhanceMarkdownContent({ container, isDark, onCodeCopy })` runs these on `container` (default: `document.body`):

- **Code blocks** get syntax highlighting with highlight.js, a language label, a copy button, and a menu that turns line numbers, line wrapping and a clean mode on or off. MDRS and Mermaid code is highlighted too. `onCodeCopy(message)` is called after a copy, for example to show a toast.
- **Tabs** written as MDRS tab groups become keyboard-accessible tabs.
- **Details** blocks get an accessible expand and collapse control.
- **Charts** written as MDRS chart blocks are drawn with LayerChart.
- **Mermaid diagrams** are drawn with [pelers](https://pelers.fkp.my.id). `isDark` picks the diagram colours; it defaults to whether `<html>` has the `dark` class.

`enhanceHeadingAnchors(container)` turns each heading into a link to itself, so readers can copy a link to any section. It returns a cleanup function.

The full list of exports is in the [`@mdrs/dom` reference](../03-reference/02-mdrs-dom.md).

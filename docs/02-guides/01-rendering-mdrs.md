# Render MDRS

This guide turns MDRS into a finished page: `@mdrs/core` renders it to sanitized HTML, and `@mdrs/dom` enhances that HTML in the browser with code highlighting, copy buttons, tabs, charts and Mermaid diagrams. Use it when you show MDRS anywhere in a Svelte app.

## Prerequisites

- A SvelteKit or Vite app with the docs-kit styles, as in [Install the packages](../01-getting-started/01-install.md).
- `@mdrs/core` and `@mdrs/dom` installed.

## 1. Render to HTML

Rendering takes MDRS text and returns the HTML and the list of headings. Pick where it runs:

| Render | When | Import |
| --- | --- | --- |
| At build time, on the server | The source is known before the build: docs, blog posts | `@mdrs/core` |
| In the browser | The reader types or loads the source: editors, playgrounds | `@mdrs/core/lazy` |

### At build time

In a SvelteKit server load function, the renderer runs during the build and the page ships finished HTML:

```ts
import { prepareMarkdownPage } from '@mdrs/core';
import source from './guide.mdrs?raw';

export function load() {
    const { html, headings } = prepareMarkdownPage(source);
    return { html, headings };
}
```

For this source:

````markdown
# Install

Run this once:

```sh
bun add @mdrs/core
```

## Next steps

:::note
Read the guide.
:::
````

`html` is:

```html
<h1 id="mdrs-install">Install</h1>
<p>Run this once:</p>
<pre><code class="language-sh">bun add @mdrs/core
</code></pre>
<h2 id="mdrs-next-steps">Next steps</h2>
<div class="mdrs-alert mdrs-alert--note">
  <div class="mdrs-alert-title">
    <svg …></svg>
    <span>Note</span>
  </div>
  <div class="mdrs-alert-content">
<p>Read the guide.</p>
</div>
</div>
```

and `headings` is the table of contents, without the page title:

```json
[{"id":"mdrs-next-steps","text":"Next steps","level":2}]
```

Heading ids start with `mdrs-`, so they never clash with ids on the rest of your page. Links can still use the short form (`#next-steps`); step 3 resolves it.

### In the browser

`@mdrs/core/lazy` downloads the WebAssembly renderer the first time you call `load()`, so it costs nothing until a reader needs it:

```ts
import { load, prepareMarkdownPage } from '@mdrs/core/lazy';

export async function render(source: string) {
    await load();
    return prepareMarkdownPage(source).html;
}
```

`render('## Hello\n\nFrom **WebAssembly**.')` returns:

```html
<h2 id="mdrs-hello">Hello</h2>
<p>From <strong>WebAssembly</strong>.</p>
```

Calling `load()` again is free: the module is loaded once and reused.

## 2. Show and enhance it

Put the HTML in the page with `MdrsHtml`, then call the enhancers on the element that holds it:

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

- `MdrsHtml` inserts the HTML as it is. Only pass it output from `@mdrs/core`, which sanitizes it; never HTML from another source.
- The effect reads `html`, so it runs again when the content changes.
- It returns the cleanup from `enhanceHeadingAnchors`, so old listeners are removed before new ones are added.

## 3. Scroll to the heading in the address

A link such as `/guide#next-steps` should scroll to the heading with id `mdrs-next-steps`. `resolveMdrsHash` finds it for either form:

```svelte
<script lang="ts">
    import { resolveMdrsHash } from '@mdrs/dom';

    let article = $state<HTMLElement | null>(null);

    function scrollToHash() {
        const target = resolveMdrsHash(location.hash, article);
        if (target && `#${target.id}` !== location.hash) target.scrollIntoView();
    }
</script>

<svelte:window onhashchange={scrollToHash} />
```

Call `scrollToHash()` from the effect in step 2 too, so a page opened from a link scrolls on load.

## What the enhancements do

`enhanceMarkdownContent({ container, isDark, onCodeCopy })` works inside `container` (default: `document.body`):

| Content | Becomes |
| --- | --- |
| Code blocks | Highlighted with highlight.js, with a language label, a copy button, and a menu for line numbers, wrapping and a clean mode. MDRS and Mermaid code is highlighted too |
| Tab groups | Tabs that work with the keyboard |
| Details blocks | An accessible expand and collapse control |
| Chart blocks | Charts drawn with LayerChart |
| Mermaid blocks | Diagrams drawn with [pelers](https://pelers.fkp.my.id). `isDark` picks their colours; by default it follows the `dark` class on `<html>` |

`onCodeCopy(message)` is called after a copy, for example to show a toast with `toastStore.success(message)`.

`enhanceHeadingAnchors(container)` turns each heading into a link to itself, so readers can copy a link to any section.

## Run under a content security policy

A content security policy (CSP) tells the browser which scripts and resources a page may load, which limits the damage of an injected script. The docs-kit sites use this policy in the `sveltekit()` options of `vite.config.ts`:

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

`'wasm-unsafe-eval'` lets the page run WebAssembly, which `@mdrs/core/lazy`, pelers and the editor's MDRS features need. It does not allow `eval` of JavaScript. `mode: 'hash'` makes SvelteKit add a hash for each inline script it writes, so no inline script needs `'unsafe-inline'`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `Refused to compile or instantiate WebAssembly module` in the console | Add `'wasm-unsafe-eval'` to `script-src` |
| Code blocks are plain, without colours or buttons | `enhanceMarkdownContent` did not run on the element that holds the HTML. Check that `article` is bound before the effect calls it |
| Mermaid diagrams use light colours on a dark page | Pass `isDark: themeStore.isDark`, or add the `dark` class to `<html>` |
| A link to `#section` does not scroll | Add the `resolveMdrsHash` step; the real id is `mdrs-section` |

## Next steps

- [Add an editor](02-editor.md) with a live preview of the same rendering.
- The [`@mdrs/dom` reference](../03-reference/02-mdrs-dom.md) lists every export and option.

---

[Index](../README.md) · Previous: [Guides](README.md) · Next: [Add an editor](02-editor.md)

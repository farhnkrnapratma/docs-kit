# Build a playground

A playground is a full-screen page with source on one side and output on the other, like the [pelers playground](https://pelers.fkp.my.id/playground). `PlaygroundShell` from docs-ui draws the frame; you fill in the editor, the output and the controls.

## Prerequisites

- An app set up as in [Install the packages](../01-getting-started/01-install.md), with `@mdrs/editor` from [Add an editor](02-editor.md).
- A renderer that turns the source into output. The example uses [pelers](https://pelers.fkp.my.id) (`bun add @farhnkrnapratma/pelers`), which renders Mermaid to SVG.

## What the shell provides

- A header with your brand, a title, an **Options** menu and room for actions.
- Two panes, each with its own header and actions, split by a divider you can drag or move with the arrow keys. The split is saved in `localStorage` under `storageKey`.
- Below the `md` breakpoint, the panes become two tabs, so the page works on a phone.
- A status bar for messages and errors.
- `id="main"` on the content, so the skip link works.

## 1. Write the page

This is a trimmed version of the pelers playground, which renders Mermaid to SVG. The renderer is WebAssembly, so it loads after the page mounts:

```svelte
<script lang="ts">
    import PlaygroundShell from '@farhnkrnapratma/docs-ui/layout/PlaygroundShell.svelte';
    import CodeEditor from '@mdrs/editor/CodeEditor.svelte';
    import { onMount } from 'svelte';

    type Pelers = typeof import('@farhnkrnapratma/pelers/lazy');

    let pelers = $state<Pelers>();
    let code = $state('flowchart LR\n    A --> B');

    onMount(() => {
        import('@farhnkrnapratma/pelers/lazy').then(async lib => {
            await lib.load();
            pelers = lib;
        });
    });

    const result = $derived.by(() => {
        if (!pelers) return { svg: '', error: 'Loading the renderer…' };
        try {
            return { svg: pelers.render(code).svg, error: '' };
        } catch (error) {
            return { svg: '', error: (error as Error).message };
        }
    });
</script>

<PlaygroundShell title="Example playground" sourceLabel="Mermaid" outputLabel="SVG" storageKey="example-playground-split">
    {#snippet brand()}Example{/snippet}
    {#snippet source()}
        <CodeEditor bind:value={code} language="mermaid" label="Mermaid source" />
    {/snippet}
    {#snippet output()}
        <div role="region" aria-label="Rendered diagram" tabindex="0" class="flex-1 overflow-auto p-4">
            {@html result.svg}
        </div>
    {/snippet}
    {#snippet status()}
        <p>{result.error || 'Rendered'}</p>
    {/snippet}
</PlaygroundShell>
```

The output region is focusable so keyboard users can scroll it. Only put SVG or HTML from a renderer you trust into `{@html}`; pelers and `@mdrs/core` sanitize their output.

Other snippets: `options` fills the Options menu, `actions` goes in the header, and `sourceActions` and `outputActions` go in each pane's header, for buttons such as copy, download and share. The [docs-ui reference](../03-reference/01-docs-ui.md#playgroundshell) lists every prop.

## 2. Hide the site chrome

A playground usually fills the window, so render it without the site header and footer. The sites do it in the root layout:

```svelte
{#if page.url.pathname.startsWith('/playground')}
    {@render children()}
{:else}
    <!-- header, children, footer -->
{/if}
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The status bar stays on "Loading the renderer…" | The renderer's WebAssembly did not load. Check the console for a CSP error and add `'wasm-unsafe-eval'` |
| The split resets on every visit | Give each playground its own `storageKey`; two playgrounds with the same key share one split |
| axe reports `scrollable-region-focusable` | The output region needs `tabindex="0"` and an `aria-label`, as in the example |

## Next steps

- [Change the theme](04-theming.md) so the output follows the reader's colours.
- [Keep pages accessible](05-accessibility.md) and test the playground with axe.

---

[Index](../README.md) · Previous: [Add an editor](02-editor.md) · Next: [Change the theme](04-theming.md)

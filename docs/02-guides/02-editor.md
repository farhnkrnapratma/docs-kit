# The editor

`@mdrs/editor` has two editors. Both are a textarea laid over a highlighted copy of the text, so they stay light, work with every browser's spell check and input methods, and keep the caret aligned with the text.

| | `MarkdownEditor` | `CodeEditor` |
| --- | --- | --- |
| For | Writing MDRS documents | Any language highlight.js knows, plus `mdrs` and `mermaid` |
| Toolbar | Formatting, links, media, import | None |
| Preview | A Preview tab, rendered when you open it | None |
| Language features | Diagnostics, completion, hover, outline | The same, when `language` is `mdrs` |

Import the stylesheet once, in your global CSS:

```css
@import '@mdrs/editor/editor.css';
@source '../node_modules/@mdrs/editor/src';
```

## MarkdownEditor

The editor needs a `render` function for its preview. Use `@mdrs/core/lazy` so the renderer loads only when someone opens the editor:

```svelte
<script lang="ts">
    import { MarkdownEditor } from '@mdrs/editor';
    import { load, prepareMarkdownPage } from '@mdrs/core/lazy';

    let value = $state('# Hello');

    async function render(source: string) {
        await load();
        return prepareMarkdownPage(source).html;
    }
</script>

<MarkdownEditor bind:value {render} autosaveKey="draft:hello" />
```

- `autosaveKey` keeps an unsaved draft in `localStorage` under that key.
- `onImageUpload(file)` and `onVideoUpload(file)` turn the toolbar's media buttons into uploads: return the URL to insert, or `null` to cancel.
- `onImport(file)` and `importAccept` add an import button for whole files.

## CodeEditor

```svelte
<script lang="ts">
    import CodeEditor from '@mdrs/editor/CodeEditor.svelte';

    let code = $state('flowchart LR\n    A --> B');
</script>

<CodeEditor bind:value={code} language="mermaid" label="Mermaid source" />
```

`label` is required: it names the editor for screen readers. Every `CodeEditor` shows line numbers, highlights the current line, and has a status bar with the caret's line and column. `wrap`, `lineNumbers`, `status` and `readonly` turn those parts on or off.

## MDRS language features

With MDRS, either editor checks the text as you type, colours the line number of each line with a problem, and lists the problems in the status bar; click one to jump to it. Completion opens on `:`, `$`, `{` and `.`, or with Ctrl+Space, and hovering a name shows what it is. The language features run WebAssembly that loads the first time an MDRS editor appears, so your CSP needs `'wasm-unsafe-eval'` in `script-src`.

Code folding is not available, because the text is a plain textarea.

All props are listed in the [`@mdrs/editor` reference](../03-reference/03-mdrs-editor.md).

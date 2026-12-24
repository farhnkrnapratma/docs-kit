# Add an editor

This guide adds an editor to a page: `MarkdownEditor` for writing MDRS with a live preview, or `CodeEditor` for code in any language. `@mdrs/editor` has two editors. Both are a textarea laid over a highlighted copy of the text, so they stay light, work with every browser's spell check and input methods, and keep the caret aligned with the text.

| | `MarkdownEditor` | `CodeEditor` |
| --- | --- | --- |
| For | Writing MDRS documents | Any language highlight.js knows, plus `mdrs` and `mermaid` |
| Toolbar | Formatting, links, media, import | None |
| Preview | A Preview tab, rendered when you open it | None |
| Language features | Diagnostics, completion, hover, outline | The same, when `language` is `mdrs` |

## Prerequisites

- An app set up as in [Install the packages](../01-getting-started/01-install.md).
- `@mdrs/editor` installed: `bun add @mdrs/editor`. `MarkdownEditor` also needs `@mdrs/core` for its preview.
- `'wasm-unsafe-eval'` in your [content security policy](01-rendering-mdrs.md#run-under-a-content-security-policy), for the MDRS language features.

## 1. Import the styles

Import the stylesheet once, in your global CSS:

```css
@import '@mdrs/editor/editor.css';
@source '../node_modules/@mdrs/editor/src';
```

## 2. Add MarkdownEditor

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

## 3. Or add CodeEditor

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

## Build your own toolbar with the text helpers

The functions behind the toolbar are exported, so you can add your own buttons. Each takes the text and the selection, and returns a `TextEdit`: the new text and where the selection goes.

```ts
import { assetMarkdown, continueBlock, wrapSelection, type TextEdit } from '@mdrs/editor';

wrapSelection('make this bold', 5, 9, '**', '**');
wrapSelection('make **this** bold', 7, 11, '**', '**');
continueBlock('- first', 7, 7);
continueBlock('- first\n- ', 10, 10);
assetMarkdown('/img/chart.png', 'Sales chart');
```

Output, one line per call:

```text
{"value":"make **this** bold","selectionStart":7,"selectionEnd":11}
{"value":"make this bold","selectionStart":5,"selectionEnd":9}
{"value":"- first\n- ","selectionStart":10,"selectionEnd":10}
{"value":"- first\n","selectionStart":8,"selectionEnd":8}
![Sales chart](/img/chart.png "Sales chart")
```

- `wrapSelection` wraps the selection, and unwraps it when it is already wrapped, so one button toggles.
- `continueBlock` is what Enter does in a list: it starts the next item, and on an empty item it ends the list. Outside a list, quote or task list it returns `null`, so let the key do its normal job.

Apply a `TextEdit` to a textarea:

```ts
function apply(textarea: HTMLTextAreaElement, edit: TextEdit) {
    textarea.value = edit.value;
    textarea.setSelectionRange(edit.selectionStart, edit.selectionEnd);
}
```

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The editor text and its colours are out of line | `editor.css` is not loaded, or your own CSS changes the textarea's font or padding. Remove the override |
| No diagnostics or completion in an MDRS editor | The editor is `readonly`, or the CSP blocks WebAssembly: look for `Refused to compile or instantiate WebAssembly module` in the console |
| The preview tab stays empty | `render` threw or returned nothing. Call it yourself with the same text to see the error |
| A draft from an earlier visit reappears | That is `autosaveKey` at work. Use a different key per document, or leave it out |

## Next steps

- [Build a playground](03-playground.md) around `CodeEditor`.
- The [`@mdrs/editor` reference](../03-reference/03-mdrs-editor.md) lists every prop.

---

[Index](../README.md) · Previous: [Render MDRS](01-rendering-mdrs.md) · Next: [Build a playground](03-playground.md)

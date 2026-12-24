# @mdrs/editor

The MDRS editor and a code editor for any language. [The editor guide](../02-guides/02-editor.md) shows them in use.

| Import path | Contents |
| --- | --- |
| `@mdrs/editor` | `MarkdownEditor`, `CodeEditor`, `highlightCode` and the text helpers |
| `@mdrs/editor/MarkdownEditor.svelte`, `@mdrs/editor/CodeEditor.svelte` | One component each |
| `@mdrs/editor/editor.css` | Editor styles |

## MarkdownEditor

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Bindable. The document |
| `render` | `(markdown) => string \| Promise<string>` | | Required. Turns the document into HTML for the Preview tab |
| `autosaveKey` | `string` | | Saves drafts to `localStorage` under this key |
| `placeholder` | `string` | `'Write your markdown content here...'` | |
| `minHeight` | `string` | `'400px'` | CSS height of the writing area |
| `stickyTopClass`, `stickyBottomClass` | `string` | `'top-0'`, `'bottom-0'` | Where the toolbar and status bar stick, for pages with a fixed header |
| `onblur` | `() => void` | | Called when the writing area loses focus |
| `onImageUpload`, `onVideoUpload` | `(file: File) => Promise<string \| null>` | | Upload a file and return its URL, or `null` to insert nothing |
| `onImport` | `(file: File) => void` | | Shows an import button |
| `importAccept` | `string` | | `accept` value of the import file picker |
| `class` | `string` | | |

## CodeEditor

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `value` | `string` | `''` | Bindable. The code |
| `language` | `string` | | Required. A highlight.js language name, `mdrs` or `mermaid`. Unknown names show plain text |
| `label` | `string` | | Required. Accessible name |
| `readonly` | `boolean` | `false` | |
| `wrap` | `boolean` | the reader's preference | Soft-wrap long lines |
| `lineNumbers` | `boolean` | the reader's preference | Show the line number column |
| `status` | `boolean` | `true` | Show the status bar |
| `placeholder` | `string` | `''` | |
| `class` | `string` | | |

With `language="mdrs"`, the editor adds diagnostics, completion and hover, as long as it is not `readonly`.

## Functions

- `highlightCode(code, language)` returns highlighted HTML, or the escaped code when highlight.js does not know the language. `highlightCode('const x = 1;', 'ts')` returns `<span class="hljs-keyword">const</span> x = <span class="hljs-number">1</span>;`, and `highlightCode('<b>', 'nope')` returns `&lt;b&gt;`.
- `wrapSelection(value, start, end, prefix, suffix?)` wraps the selection, or unwraps it when it is already wrapped, and returns a `TextEdit`.
- `continueBlock(value, start, end)` handles Enter in a list, task list or quote: it starts the next item, or removes an empty item to end the block. It returns `null` outside those blocks.
- `assetMarkdown(url, alt)` returns the MDRS for an image.

`TextEdit` is `{ value, selectionStart, selectionEnd }`: the new text and where to put the selection. [Add an editor](../02-guides/02-editor.md#build-your-own-toolbar-with-the-text-helpers) shows each helper's output.

## See also

- [Add an editor](../02-guides/02-editor.md): both editors and the text helpers in use.
- [Build a playground](../02-guides/03-playground.md): `CodeEditor` in a full-screen page.

---

[Index](../README.md) · Previous: [`@mdrs/dom`](02-mdrs-dom.md) · Next: [`docs.config.ts`](04-docs-config.md)

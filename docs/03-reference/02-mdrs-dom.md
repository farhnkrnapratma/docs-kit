# @mdrs/dom

Browser enhancements for HTML rendered by [`@mdrs/core`](https://github.com/farhnkrnapratma/mdrs). [Rendering MDRS](../02-guides/01-rendering-mdrs.md) shows how the pieces fit together.

| Import path | Contents |
| --- | --- |
| `@mdrs/dom` | The functions and components below |
| `@mdrs/dom/MdrsHtml.svelte` | Inserts rendered HTML |
| `@mdrs/dom/mdrs.css` | Styles for rendered MDRS, including code highlighting |
| `@mdrs/dom/mermaidHighlight.ts` | The Mermaid grammar for highlight.js |

## MdrsHtml

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `html` | `string` | | Required. HTML from `@mdrs/core`; inserted without further sanitizing |
| `as` | `'div' \| 'span'` | `'div'` | Wrapper element |

Other attributes go on the wrapper.

## Enhancing content

### `enhanceMarkdownContent(options?)`

Enhances code blocks, tabs, details, charts and Mermaid diagrams inside a container. Returns a promise that settles when the diagrams are drawn. Call it after the HTML is in the page, and again whenever the HTML is replaced.

| Option | Type | Default | |
| --- | --- | --- | --- |
| `container` | `Element \| null` | `document.body` | Where to look |
| `isDark` | `boolean` | `<html>` has the `dark` class | Colours for diagrams |
| `onCodeCopy` | `(message: string) => void` | | Called after a code block is copied |

### `enhanceHeadingAnchors(container, options?)`

Makes each heading in `container` a link to itself. Headings inside charts and diagrams are left alone. Returns a cleanup function.

| Option | Type | Default | |
| --- | --- | --- | --- |
| `bareFragments` | `boolean` | `false` | Use `#install` in links instead of the rendered id `#mdrs-install` |
| `mountActions` | `(slot, link) => () => void` | | Mount extra controls next to each heading; return a cleanup. `link` is a `HeadingLink`: `{ id, fragment, url, text }` |

### Heading helpers

- `resolveMdrsHash(hash, container?)` finds the element a URL hash points to, accepting both `#install` and `#mdrs-install`.
- `mdrsFragment(id)` strips the `mdrs-` prefix from a heading id: `mdrsFragment('mdrs-install')` returns `install`.
- `activateHeadingAnchor(anchor)` marks one heading anchor as the active one.

## Code blocks

- `codeBlockPrefsStore` holds the reader's code block choices, saved in `localStorage`: `current` (`colorScheme`, `wrap`, `lineNumbers`, `minimal`), and `setColorScheme`, `setWrap`, `setLineNumbers`, `setMinimal`.
- `refreshCodeBlockPrefs()` applies changed choices to blocks already on the page.
- `applyCodeThemeVariables(target, source)` copies a code theme's colours from one element to another.
- `splitHighlightedHtmlLines(html)` splits highlighted HTML into lines, closing and reopening tags at each line break.
- `CodeColorScheme` is `'auto' | 'light' | 'dark'`.

## Components

### CodeTabs

Tabbed code samples with copy and optional download buttons, for example one install command per package manager.

| Prop | Type | |
| --- | --- | --- |
| `tabs` | `{ label, code, copyLabel?, downloadUrl?, downloadLabel? }[]` | Required |
| `ariaLabel` | `string` | Required. Names the tab list |
| `syncKey` | `string` | Tab groups with the same key switch together, and the choice is remembered |
| `command` | `boolean` | Style the code as a shell command |
| `class` | `string` | |

### MarkdownChart

Draws one chart from a `ChartSpec`, the same format as an MDRS chart block. `enhanceMarkdownContent` uses it; mount it yourself to draw a chart outside rendered MDRS.

| Prop | Type |
| --- | --- |
| `spec` | `ChartSpec` |
| `class` | `string` |

## highlight.js grammars

`mermaidLanguage` is a highlight.js grammar for Mermaid. `@mdrs/dom` registers it, and the MDRS grammar, with highlight.js when it loads.

## See also

- [Render MDRS](../02-guides/01-rendering-mdrs.md): rendering and enhancing step by step.
- [`@mdrs/editor`](03-mdrs-editor.md): editing the same content.
- [How docs-kit works](../04-explanation/01-how-it-works.md#rendering-once-at-build-time-enhanced-in-the-browser): why enhancement runs in the browser.

---

[Index](../README.md) · Previous: [`@farhnkrnapratma/docs-ui`](01-docs-ui.md) · Next: [`@mdrs/editor`](03-mdrs-editor.md)

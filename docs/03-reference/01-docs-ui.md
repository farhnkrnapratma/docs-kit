# @farhnkrnapratma/docs-ui

Design tokens, fonts, colour schemes, stores and Svelte components. It does not depend on MDRS or SvelteKit, so it works in any Svelte 5 app.

| Import path | Contents |
| --- | --- |
| `@farhnkrnapratma/docs-ui` | Everything below that is not a stylesheet or a static file |
| `@farhnkrnapratma/docs-ui/layout/*` | Layout components and `navigation.ts` |
| `@farhnkrnapratma/docs-ui/components/*` | Components |
| `@farhnkrnapratma/docs-ui/stores/*` | Stores |
| `@farhnkrnapratma/docs-ui/utils/*` | Utilities |
| `@farhnkrnapratma/docs-ui/styles/global.css` | Tailwind, fonts, tokens and schemes |
| `@farhnkrnapratma/docs-ui/static/*` | `theme-init.js` and `accessibility-init.js` |
| `@farhnkrnapratma/docs-ui/colorSchemes.ts` | `ThemeSettings`, `BUILTIN_SCHEMES` and scheme helpers |

## Layout

Links are `NavLink` objects: `{ href, label, section?, external? }`. An external link opens in a new tab. `NavGroup` is `{ label, links }`.

### SiteHeader

A sticky bar with the brand, the main links, the theme switch and the accessibility menu.

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `brand` | `Snippet` | | Required. Logo or name, linked to `/` |
| `homeLabel` | `string` | | Accessible name of the home link |
| `links` | `NavLink[]` | `[]` | Main navigation |
| `current` | `string` | | Current path, to mark the active link |
| `actions` | `Snippet` | | Extra controls before the theme switch |
| `class` | `string` | | |

### SiteFooter

| Prop | Type | |
| --- | --- | --- |
| `groups` | `NavGroup[]` | Link columns |
| `brand` | `Snippet` | Logo or name |
| `homeLabel` | `string` | Accessible name of the home link |
| `children` | `Snippet` | Small print, such as the licence |
| `class` | `string` | |

### DocsLayout

Three columns: a sidebar of pages, the content in a `<main id="main">`, and a table of contents. Below the `lg` breakpoint the sidebar sits above the content; the table of contents shows from `xl` up.

| Prop | Type | |
| --- | --- | --- |
| `nav` | `NavLink[]` | Required. Sidebar links; `section` groups them under a heading |
| `current` | `string` | Required. Current path |
| `headings` | `{ id, text, level }[]` | Headings for the table of contents |
| `children` | `Snippet` | Required. The page |
| `class` | `string` | |

### TableOfContents

Used by `DocsLayout`; use it alone for a page without a sidebar. It highlights the heading in view.

| Prop | Type | |
| --- | --- | --- |
| `headings` | `{ id, text, level }[]` | Required |
| `title` | `string` | Heading and landmark name |
| `offset` | `number` | Pixels to leave above a heading when scrolling to it |
| `class` | `string` | |

### PlaygroundShell

See [Playgrounds](../02-guides/03-playground.md).

| Prop | Type | Default | |
| --- | --- | --- | --- |
| `brand` | `Snippet` | | Required |
| `source` | `Snippet` | | Required. The left pane |
| `output` | `Snippet` | | Required. The right pane |
| `title` | `string` | | Page title in the header |
| `homeLabel` | `string` | | Accessible name of the home link |
| `options` | `Snippet` | | Contents of the Options menu |
| `actions` | `Snippet` | | Header controls |
| `sourceActions`, `outputActions` | `Snippet` | | Pane header controls |
| `status` | `Snippet` | | Status bar |
| `sourceLabel`, `outputLabel` | `string` | `'Source'`, `'Output'` | Pane names |
| `storageKey` | `string` | `'playground:split'` | `localStorage` key for the split |
| `class` | `string` | | |

### Helpers

- `isCurrentPath(href, current)`: whether `current` is `href` or below it; `/` only matches itself.
- `groupBySection(links)`: `[section, links][]` in first-seen order.
- `clampSplit(value, min = 0.2, max = 0.8)`: keeps a split ratio in range.

```ts
import { clampSplit, groupBySection, isCurrentPath } from '@farhnkrnapratma/docs-ui/layout/navigation.ts';

isCurrentPath('/docs', '/docs/guides/theming');
isCurrentPath('/', '/docs');
groupBySection([
    { href: '/a', label: 'A', section: 'Start' },
    { href: '/b', label: 'B', section: 'Guides' },
    { href: '/c', label: 'C', section: 'Start' }
]).map(([section, links]) => [section, links.map(link => link.label)]);
clampSplit(0.95);
```

Output:

```text
true
false
[["Start",["A","C"]],["Guides",["B"]]]
0.8
```

## Components

| Component | Main props |
| --- | --- |
| `Button` | `type` (`primary`, `secondary`, `tertiary`, `outline`, `ghost`, `danger`), `size`, `href`, `isLoading`, `leading`, `trailing`, `keyboardShortcut` |
| `IconButton` | `ariaLabel` (required), `variant`, `size`, `tooltip`, `href` |
| `Input` | `value`, `label`, `variant` (`standard`, `floating`), `size`, `error`, `required` |
| `Checkbox` | `checked`, `label`, `description` |
| `Dropdown` | `options`, `value`, `label`, `multiple`, `searchable`, `onChange` |
| `Tooltip` | `content`, `placement`, `align`, `delay` |
| `Toast` | Shows `toastStore` messages; render it once |
| `SkipLink` | `targetId` (default `main`), `label` |
| `ThemeHead` | `settings`: see [Theming](../02-guides/04-theming.md) |
| `ThemeSelect` | `theme`, `onThemeChange`, `variant`, `size` |
| `ShortcutBadge` | `combo` |
| `LoadingIndicator` | `size`, `label`, `decorative` |
| `FieldMessage` | `message` (required), `variant` |

## Stores

All stores are Svelte 5 runes objects; read their properties in markup or `$derived` and they update.

| Store | Use |
| --- | --- |
| `themeStore` | `current`, `isDark`, `scheme`, `apply(theme)`, `cycle()`, `setScheme(scheme)`, `resetSchemes()`, `init()` |
| `a11yStore` | `current`, `toggleReduceMotion()`, `toggleHighContrast()`, `toggleFocusHighlight()`, `toggleDyslexicFont()`, `setFontScale(scale)`, `init()` |
| `toastStore` | `show(text, type?, duration?)`, `success`, `error`, `warning`, `info`; `duration` defaults to 2500 ms |
| `platformStore`, `shortcutStore` | Keyboard shortcut labels for the reader's platform, used by `keyboardShortcut` props |
| `readingModeStore`, `scrollStore` | Whether reading mode is on, and how far the page has scrolled |

## Utilities

- `cn(...classes)` joins strings, arrays and `{ class: condition }` objects; when two classes set the same property group, such as `display` or `overflow`, the later one wins. `cn('px-2 block', { hidden: true, 'text-fg': false }, ['rounded'])` returns `px-2 hidden rounded`: `hidden` replaces `block`, and `text-fg` is left out.
- Attachments for `{@attach}`: `autoResize(value)` for textareas, `portal(target)`, `focusScope(scope)`, `popoverPosition(options)`, `shortcut(params)`.
- `themeColors(scheme)` and `themeToken(name, scheme)` read colours of a scheme in script, for example for a canvas. [Change the theme](../02-guides/04-theming.md#read-colours-in-script) shows their output.

## See also

- [Install the packages](../01-getting-started/01-install.md): the components in a working site.
- [Change the theme](../02-guides/04-theming.md): schemes, `themeStore` and the design tokens.
- [Build a playground](../02-guides/03-playground.md): `PlaygroundShell` in use.

---

[Index](../README.md) · Previous: [Reference](README.md) · Next: [`@mdrs/dom`](02-mdrs-dom.md)

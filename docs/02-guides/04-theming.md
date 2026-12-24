# Change the theme

This guide picks the colour schemes a site uses, adds a scheme of your own, and reads theme colours in script. docs-ui colours everything from a [Base16](https://github.com/chriskempson/base16) palette: sixteen colours, from the background (`base00`) to the accent and syntax colours. A site picks one scheme for light mode and one for dark mode, and readers can switch between light, dark and automatic (following the system).

## Prerequisites

- An app set up as in [Install the packages](../01-getting-started/01-install.md), with `ThemeHead` in the root layout and `theme-init.js` in `app.html`.

## 1. Pick the schemes

`ThemeHead` sets the schemes for the whole site. Render it once, in the root layout:

```svelte
<script lang="ts">
    import ThemeHead from '@farhnkrnapratma/docs-ui/components/ThemeHead.svelte';
</script>

<ThemeHead settings={{ light: 'github', dark: 'tokyo-night-dark', custom: [] }} />
```

Without `settings`, the site uses `one-light` and `one-dark`. The built-in schemes are:

- **Light:** `github`, `one-light`, `ayu-light`, `gruvbox-light`, `material-lighter`, `papercolor-light`, `rose-pine-dawn`, `solarized-light`, `tokyo-night-light`, `tomorrow`
- **Dark:** `github-dark`, `github-dark-dimmed`, `one-dark`, `ayu-dark`, `ayu-mirage`, `dracula`, `gruvbox-dark`, `gruvbox-dark-hard`, `material`, `material-palenight`, `monokai`, `nord`, `rose-pine`, `rose-pine-moon`, `solarized-dark`, `tokyo-night-dark`, `tomorrow-night`

`theme-init.js` reads the reader's choice before the first paint, so the page does not flash. See [Install the packages](../01-getting-started/01-install.md#3-add-the-html-shell-and-the-theme-scripts).

## 2. Add your own scheme

Add up to 12 schemes to `custom`. Each needs:

- an `id` made of `custom-` and lowercase letters, digits and single hyphens, at most 40 characters, unique among your schemes;
- a `name` of 1 to 40 characters;
- a `mode`, `light` or `dark`; `light` must name a light scheme and `dark` a dark one;
- all sixteen colours as `#rrggbb`.

```ts
import type { ThemeSettings } from '@farhnkrnapratma/docs-ui/colorSchemes.ts';

export const theme: ThemeSettings = {
    light: 'custom-paper',
    dark: 'one-dark',
    custom: [
        {
            id: 'custom-paper',
            name: 'Paper',
            mode: 'light',
            palette: {
                base00: '#fbf8f1', base01: '#f2ede1', base02: '#e2dccb', base03: '#8a8474',
                base04: '#6b6657', base05: '#2f2c25', base06: '#1f1d18', base07: '#14130f',
                base08: '#b3261e', base09: '#a3560b', base0A: '#8a6d00', base0B: '#2e7d32',
                base0C: '#00796b', base0D: '#1d5fbf', base0E: '#7b3fa6', base0F: '#7a4b2a'
            }
        }
    ]
};
```

| Slot | Used for |
| --- | --- |
| `base00` | Background |
| `base01` | Raised background |
| `base02` | Selection and borders |
| `base03` | Comments |
| `base04` | Secondary text |
| `base05` | Text |
| `base06` | Bright text |
| `base07` | Brightest text |
| `base08` | Variables and errors |
| `base09` | Numbers and constants |
| `base0A` | Classes and warnings |
| `base0B` | Strings and success |
| `base0C` | Support and escapes |
| `base0D` | Functions and accent |
| `base0E` | Keywords |
| `base0F` | Embedded tags |

Check that body text (`base05` on `base00`) and secondary text (`base04` on `base00`) reach a contrast of at least 4.5:1; the axe check in [Accessibility](05-accessibility.md) fails a page when they do not.

## 3. Let readers switch

`ThemeSelect` is the light, dark and automatic switch that `SiteHeader` already includes. To build your own, use the store:

```ts
import { themeStore } from '@farhnkrnapratma/docs-ui/stores/themeStore.svelte.ts';

themeStore.current; // 'auto' | 'light' | 'dark'
themeStore.isDark; // what the page shows right now
themeStore.apply('dark');
themeStore.cycle(); // auto → light → dark → auto
```

Call `themeStore.init()` once on mount; it returns a cleanup function. The choice is kept in `localStorage`.

## 4. Use the design tokens

Components are styled with Tailwind classes that map to tokens, such as `bg-canvas`, `bg-surface`, `text-fg`, `text-fg-secondary`, `border-line` and `text-accent`. They follow the active scheme, so use them instead of fixed colours in your own components. The tokens are defined in `@farhnkrnapratma/docs-ui/styles/tokens.css`.

## Read colours in script

A canvas, a chart library or a `<meta name="theme-color">` cannot use CSS classes. `themeToken(name, scheme?)` resolves a token to a hex colour, and `themeColors(scheme?)` gives the colours a web app manifest needs. Without a scheme, both use the default light scheme:

```ts
import { BUILTIN_SCHEMES } from '@farhnkrnapratma/docs-ui/colorSchemes.ts';
import { themeColors, themeToken } from '@farhnkrnapratma/docs-ui/themeColors.ts';

const dark = BUILTIN_SCHEMES.find(scheme => scheme.id === 'one-dark')!;

themeToken('--color-accent');
themeToken('--color-accent', dark);
themeColors();
```

Output:

```text
#3c5ca3
#81bff2
{"theme_color":"#fafafa","background_color":"#fafafa"}
```

Pass the full custom property name, with `--color-`. A name that is not a token throws `Missing an opaque <name> color for the <scheme> scheme`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| The page flashes light before turning dark | `theme-init.js` is missing from `static/`, or loads after `%sveltekit.head%` |
| A custom scheme is ignored | Its `id` does not start with `custom-`, a colour is not `#rrggbb`, or `light` names a dark scheme. Invalid settings fall back to the defaults |
| Your component stays light in dark mode | It uses fixed colours. Switch to token classes such as `bg-surface` and `text-fg` |

## Next steps

- [Keep pages accessible](05-accessibility.md), including the contrast of your scheme.
- The [docs-ui reference](../03-reference/01-docs-ui.md#stores) lists every method of `themeStore`.

---

[Index](../README.md) · Previous: [Build a playground](03-playground.md) · Next: [Keep pages accessible](05-accessibility.md)

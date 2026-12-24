# Keep pages accessible

Every page on the docs-kit sites is checked against WCAG 2.2 AA at desktop and phone widths before it ships. The components are built for that bar; this page covers what they give you and how to keep your own pages there.

## Prerequisites

- An app set up as in [Install the packages](../01-getting-started/01-install.md).
- For the automated check: `bun add -d @playwright/test @axe-core/playwright` and `bunx playwright install chromium`.

## Reader settings

`a11yStore` holds settings that readers change from the accessibility menu in `SiteHeader`. They apply to the whole site and are kept in `localStorage`:

| Setting | What it does |
| --- | --- |
| Reduce motion | Stops animations, transitions and moving backgrounds |
| High contrast text | Shows secondary and muted text in the main text colour |
| Focus ring highlight | Draws a thick outline around the element the keyboard focuses |
| Dyslexic-friendly font | Switches the site, except code, to Lexend |
| Font scale | Scales text to 100, 110, 120, 130, 140 or 150 percent |

Call `a11yStore.init()` once on mount, as in [Install the packages](../01-getting-started/01-install.md#5-build-the-layout). `accessibility-init.js` applies the saved settings before the first paint.

## What the components handle

- `SkipLink` is the first focusable element and jumps to `#main`.
- `SiteHeader`, `DocsLayout` and `TableOfContents` are labelled landmarks, and the current page link has `aria-current="page"`.
- Menus, dropdowns and tooltips work with the keyboard.
- The playground divider is a focusable separator that moves with the arrow keys.
- The editors label their textarea and announce problems in the status bar.

## Keep your pages accessible

- Give each page one `h1`, and do not skip heading levels.
- Give images alt text. MDRS writes it from `![alt](src)`.
- Label icon buttons: `IconButton` takes an `ariaLabel`.
- Make scrollable output regions focusable (`tabindex="0"`) with a `role` and an `aria-label`, so keyboard users can scroll them.
- Check contrast when you add a [custom colour scheme](04-theming.md#2-add-your-own-scheme).

## Check pages with axe

The sites run [axe](https://github.com/dequelabs/axe-core) on every page with Playwright, at a desktop and a phone size, and also fail on any console error:

```ts
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

for (const path of ['/', '/docs']) {
    test(`${path} has no accessibility violations or console errors`, async ({ page }) => {
        const errors: string[] = [];
        page.on('console', message => {
            if (message.type() === 'error') errors.push(message.text());
        });
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(path);
        await page.waitForLoadState('networkidle');
        const { violations } = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
            .analyze();
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes.map(node => node.target).join(', ')}`)).toEqual([]);
        expect(errors).toEqual([]);
    });
}
```

Run it against the built site, under the same CSP you deploy with, so a blocked script shows up as a console error. Give `playwright.config.ts` two projects, such as `Desktop Chrome` and `Pixel 7`, to cover both widths.

When a page fails, the test prints one line per rule with the elements that break it, for example:

```text
color-contrast: .note-text
scrollable-region-focusable: .output
```

The rule id (`color-contrast`) is the name to look up in the [axe rule list](https://dequeuniversity.com/rules/axe/).

## Troubleshooting

| axe rule | Usual cause and fix |
| --- | --- |
| `color-contrast` | Secondary text on a custom scheme is too light. Darken `base04` (light schemes) or lighten it (dark schemes) |
| `scrollable-region-focusable` | A scrolling box cannot be reached with the keyboard. Add `tabindex="0"`, a `role` and an `aria-label` |
| `heading-order` | A heading level was skipped, such as `h2` then `h4` |
| `button-name` | An icon button has no name. Pass `ariaLabel` to `IconButton` |

## Next steps

- [Deploy with any CI](06-deploy.md), with the check as a step before deploying.

---

[Index](../README.md) · Previous: [Change the theme](04-theming.md) · Next: [Deploy with any CI](06-deploy.md)

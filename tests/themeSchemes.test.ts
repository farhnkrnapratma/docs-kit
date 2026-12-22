// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { flushSync, mount, tick, unmount } from 'svelte';
import { findScheme, THEME_DEFAULT } from '../packages/ui/src/colorSchemes.ts';
import { themeStore } from '../packages/ui/src/stores/themeStore.svelte.ts';

const component = async (path: string) => ((await import(path)) as { default: never }).default;

const ThemeSelect = await component('../packages/ui/src/components/filter/ThemeSelect.svelte');
const ThemeHead = await component('../packages/ui/src/components/ThemeHead.svelte');

const nord = findScheme('nord')!;
const ink = { ...nord, id: 'custom-ink', name: 'Ink' };
const custom = { light: 'github', dark: ink.id, custom: [ink] };
const realFetch = globalThis.fetch;
const mounted: object[] = [];
const root = document.documentElement;

const settle = async () => {
    for (let round = 0; round < 4; round++) {
        await tick();
        await new Promise(resolve => setTimeout(resolve, 0));
        flushSync();
    }
};

function mountInto(target: never, props: Record<string, unknown> = {}) {
    mounted.push(mount(target, { target: document.body, props: props as never }));
}

function click(selector: string) {
    document.querySelector<HTMLElement>(selector)?.click();
    flushSync();
}

beforeEach(() => {
    localStorage.clear();
    themeStore.configure(THEME_DEFAULT);
    themeStore.resetSchemes();
    themeStore.apply('light');
});

afterEach(() => {
    for (const instance of mounted.splice(0)) {
        try {
            void unmount(instance);
        } catch {}
    }
    document.body.innerHTML = '';
    for (const node of document.head.querySelectorAll('meta[name="idstead-schemes"], style'))
        node.remove();
    globalThis.fetch = realFetch;
    themeStore.apply('auto');
});

describe('themeStore schemes', () => {
    test('defaults to the site schemes and paints the root', () => {
        expect(root.dataset.scheme).toBe('github');
        themeStore.apply('dark');
        expect(root.dataset.scheme).toBe('github-dark');
        themeStore.configure(custom);
        expect(root.dataset.scheme).toBe('custom-ink');
        expect(themeStore.catalog.at(-1)?.name).toBe('Ink');
        expect(themeStore.settings).toBe(custom);
    });

    test('remembers picks per mode and switches an explicit mode to match', () => {
        themeStore.setScheme('nord');
        expect(themeStore.current).toBe('dark');
        expect(root.dataset.scheme).toBe('nord');
        expect(localStorage.getItem('idstead_scheme_dark')).toBe('nord');
        expect(themeStore.isPicked('dark')).toBe(true);
        themeStore.setScheme('solarized-light');
        expect(themeStore.current).toBe('light');
        expect(themeStore.scheme.id).toBe('solarized-light');
        themeStore.apply('auto');
        themeStore.setScheme('tomorrow');
        expect(themeStore.current).toBe('auto');
        themeStore.setScheme('missing');
        expect(themeStore.schemeFor('light').id).toBe('tomorrow');
        themeStore.resetSchemes();
        expect(themeStore.isPicked('light')).toBe(false);
        expect(localStorage.getItem('idstead_scheme_light')).toBeNull();
    });

    test('ignores stale picks and follows other tabs', () => {
        localStorage.setItem('idstead_scheme_dark', 'custom-gone');
        localStorage.setItem('theme', 'dark');
        const stop = themeStore.init();
        expect(themeStore.scheme.id).toBe('github-dark');
        expect(themeStore.isPicked('dark')).toBe(false);
        localStorage.setItem('idstead_scheme_dark', 'dracula');
        window.dispatchEvent(
            new window.StorageEvent('storage', { key: 'idstead_scheme_dark', newValue: 'dracula' })
        );
        expect(root.dataset.scheme).toBe('dracula');
        stop?.();
    });
});

describe('ThemeSelect', () => {
    test('switches appearance and schemes from the menu', async () => {
        mountInto(ThemeSelect, { label: 'Theme' });
        await settle();
        click('button[aria-haspopup="dialog"]');
        await settle();
        const dialog = document.querySelector('[role="dialog"]');
        expect(dialog?.textContent).toContain('Light theme');
        expect(dialog?.querySelector('#theme-dark')?.textContent).toContain('GitHub Dark');

        click('[aria-label="Appearance"] button:nth-child(2)');
        expect(themeStore.current).toBe('dark');
        click('#theme-dark');
        await settle();
        const nordOption = [...document.querySelectorAll<HTMLElement>('[role="option"]')].find(
            option => option.textContent?.includes('Nord')
        );
        nordOption?.dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
        await settle();
        expect(document.querySelector('[role="dialog"]')).not.toBeNull();
        nordOption?.click();
        await settle();
        expect(root.dataset.scheme).toBe('nord');
        expect(dialog?.querySelector('#theme-dark')?.textContent).toContain('Nord');

        click('[aria-label="Appearance"] button:nth-child(3)');
        expect(themeStore.current).toBe('auto');
        const reset = [...document.querySelectorAll<HTMLButtonElement>('button')].find(
            button => button.textContent?.trim() === 'Reset to default'
        );
        reset?.click();
        flushSync();
        expect(themeStore.isPicked('dark')).toBe(false);

        window.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape' }));
        await settle();
        expect(document.querySelector('[role="dialog"]')).toBeNull();
        click('button[aria-haspopup="dialog"]');
        await settle();
        document.body.dispatchEvent(new window.PointerEvent('pointerdown', { bubbles: true }));
        await settle();
        expect(document.querySelector('[role="dialog"]')).toBeNull();
    });

    test('hands appearance changes to a callback', async () => {
        const chosen: string[] = [];
        mountInto(ThemeSelect, {
            onThemeChange: (value: string) => chosen.push(value),
            size: 'xs'
        });
        await settle();
        click('button[aria-haspopup="dialog"]');
        await settle();
        click('[aria-label="Appearance"] button:nth-child(1)');
        expect(chosen).toEqual(['light']);
    });
});

describe('ThemeHead', () => {
    test('renders the default schemes and custom scheme styles', async () => {
        mountInto(ThemeHead, { settings: custom });
        await settle();
        expect(
            document.head.querySelector('meta[name="idstead-schemes"]')?.getAttribute('content')
        ).toBe('github custom-ink');
        expect(document.head.innerHTML).toContain("[data-scheme='custom-ink']{--base00:#2e3440;");
        expect(themeStore.settings).toEqual(custom);
    });
});

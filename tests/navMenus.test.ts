// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: AGPL-3.0-only

import { afterEach, expect, test } from 'bun:test';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import { a11yStore } from '../packages/ui/src/stores/a11yStore.svelte.ts';

const load = async (path: string) => ((await import(path)) as { default: never }).default;
const NavMenu = await load('../packages/ui/src/components/NavMenu.svelte');
const AccessibilitySelect = await load(
    '../packages/ui/src/components/filter/AccessibilitySelect.svelte'
);
const Badge = await load('../packages/ui/src/components/Badge.svelte');
const Icon = await load('../packages/ui/src/components/LoadingIndicator.svelte');

const mounted: object[] = [];
const realMatchMedia = window.matchMedia;

const settle = async () => {
    for (let round = 0; round < 4; round++) {
        await tick();
        await new Promise(resolve => setTimeout(resolve, 0));
        flushSync();
    }
};

const mountInto = (component: never, props: Record<string, unknown>, root = false) => {
    const target = root ? document.body : document.createElement('div');
    if (!root) document.body.append(target);
    mounted.push(mount(component, { target, props: props as never }));
    flushSync();
    return target;
};

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
    window.matchMedia = realMatchMedia;
    localStorage.clear();
    a11yStore.reset();
});

const groups = [
    {
        label: 'Pages',
        items: [
            { label: 'Docs', href: '/docs', current: true, icon: Icon },
            { label: 'Source', href: 'https://example.com', external: true }
        ]
    },
    { label: 'Empty', items: [] },
    { label: 'More', items: [{ label: 'Play', href: '/play' }] }
];

test('nav menu opens its groups, marks the current page and closes on a choice', async () => {
    const host = mountInto(NavMenu, { label: 'Other', groups, active: true }, true);
    const trigger = host.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;
    expect(trigger.textContent).toContain('Other');
    expect(trigger.className).toContain('text-fg!');
    trigger.click();
    await settle();
    const nav = document.querySelector('nav[aria-label="Other"]')!;
    expect(nav.textContent).toContain('Pages');
    expect(nav.textContent).not.toContain('Empty');
    expect(nav.querySelectorAll('hr').length).toBe(1);
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toContain('Docs');
    const external = nav.querySelector<HTMLAnchorElement>('a[href="https://example.com"]')!;
    expect(external.target).toBe('_blank');
    expect(external.textContent).toContain('(opens in new tab)');
    expect(nav.querySelector('a[href="/play"]')?.getAttribute('target')).toBeNull();
    nav.querySelector<HTMLAnchorElement>('a[href="/play"]')!.addEventListener('click', event =>
        event.preventDefault()
    );
    nav.querySelector<HTMLAnchorElement>('a[href="/play"]')!.click();
    await settle();
    expect(document.querySelector('nav[aria-label="Other"]')).toBeNull();
});

test('nav menu shows an icon trigger and a quiet label', async () => {
    const host = mountInto(NavMenu, { label: 'Menu', groups, triggerIcon: Icon });
    const trigger = host.querySelector<HTMLButtonElement>('button[aria-label="Menu"]')!;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    trigger.click();
    await settle();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.className).toContain('border-accent');
    const quiet = mountInto(NavMenu, { label: 'Quiet', groups: [] });
    expect(quiet.querySelector('button')?.className).toContain('text-fg-muted!');
});

test('accessibility select changes text size and settings, and closes', async () => {
    const host = mountInto(AccessibilitySelect, { class: 'extra' });
    expect(host.firstElementChild?.className).toContain('inline-flex extra');
    const press = async (label: string) => {
        document.querySelector<HTMLElement>(`button[aria-label^="${label}"]`)!.click();
        await settle();
    };
    await press('Accessibility');
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    await press('Decrease text size');
    expect(a11yStore.current.fontScale).toBe(100);
    for (let step = 0; step < 6; step++) await press('Increase text size');
    expect(a11yStore.current.fontScale).toBe(150);
    await press('Decrease text size');
    expect(a11yStore.current.fontScale).toBe(140);
    const toggle = document.querySelector<HTMLElement>(
        '[role="switch"][aria-label^="Reduce motion"]'
    )!;
    const motion = a11yStore.current.reduceMotion;
    toggle.click();
    await settle();
    expect(a11yStore.current.reduceMotion).toBe(!motion);
    const key = async (init: KeyboardEventInit) => {
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
        window.dispatchEvent(event);
        await settle();
        return event;
    };
    const contrast = a11yStore.current.highContrast;
    expect((await key({ key: '2' })).defaultPrevented).toBe(true);
    expect(a11yStore.current.highContrast).toBe(!contrast);
    expect((await key({ key: '2', ctrlKey: true })).defaultPrevented).toBe(false);
    expect((await key({ key: '9' })).defaultPrevented).toBe(false);
    await key({ key: 'Escape' });
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect((await key({ key: '2' })).defaultPrevented).toBe(false);
    await press('Accessibility');
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await settle();
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    await press('Accessibility');
    document
        .querySelector('[role="dialog"]')!
        .dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    await settle();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    const info = document.querySelector<HTMLElement>('button[aria-label^="Reduce motion: Stops"]')!;
    info.click();
    await settle();
    expect(document.body.textContent).toContain('Stops animations');
    [...document.querySelectorAll<HTMLElement>('[role="dialog"] button')]
        .find(button => button.textContent?.includes('Reset to default'))!
        .click();
    await settle();
    expect(a11yStore.current.fontScale).toBe(100);
    await press('Close accessibility selector');
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    const hidden = mountInto(AccessibilitySelect, { class: 'hidden', dropdownDirection: 'up' });
    expect(hidden.firstElementChild?.className).not.toContain('inline-flex');
});

test('accessibility select marks settings the device turned on', async () => {
    window.matchMedia = ((query: string) =>
        ({
            media: query,
            matches: query.includes('reduce'),
            addEventListener() {},
            removeEventListener() {}
        }) as unknown as MediaQueryList) as typeof window.matchMedia;
    const stop = a11yStore.init();
    mountInto(AccessibilitySelect, {});
    document.querySelector<HTMLElement>('button[aria-label^="Accessibility"]')!.click();
    await settle();
    const toggle = document.querySelector('[role="switch"][aria-label^="Reduce motion"]')!;
    expect(toggle.getAttribute('aria-label')).toContain('device');
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Device');
    stop?.();
});

test('badges render their variants, sizes and circles', () => {
    const text = createRawSnippet(() => ({ render: () => '<span>New</span>' }));
    const plain = mountInto(Badge, { children: text });
    expect(plain.querySelector('span')?.className).toContain('px-2 py-0.5');
    const custom = mountInto(Badge, {
        variant: 'custom',
        color: 'red',
        size: 'md',
        circle: true,
        class: 'extra'
    });
    const badge = custom.querySelector<HTMLElement>('span')!;
    expect(badge.className).toContain('size-7');
    expect(badge.className).toContain('extra');
    expect(badge.style.getPropertyValue('--badge-color')).toBe('red');
});

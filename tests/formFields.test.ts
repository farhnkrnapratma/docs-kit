// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, expect, test } from 'bun:test';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import { FILTER_TOOLBAR_CONTROL_SIZE } from '../packages/ui/src/components/filter/filterToolbarContext.ts';
import type { FormFieldContext } from '../packages/ui/src/types.ts';

const component = async (name: string) =>
    ((await import(`../packages/ui/src/components/${name}.svelte`)) as { default: never }).default;
const Input = await component('Input');
const Dropdown = await component('Dropdown');
const SchemeSwatch = await component('SchemeSwatch');

const mounted: object[] = [];

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
});

const snippet = (html: string) => createRawSnippet(() => ({ render: () => html }));

function render(
    target: never,
    props: Record<string, unknown>,
    context?: {
        field?: FormFieldContext;
        toolbar?: { controlSize: 'sm' | 'md'; stackOnMobile: boolean };
    }
) {
    const host = document.createElement('div');
    document.body.append(host);
    const map = new Map<unknown, unknown>();
    if (context?.field) map.set('formField', context.field);
    if (context?.toolbar) map.set(FILTER_TOOLBAR_CONTROL_SIZE, context.toolbar);
    mounted.push(mount(target, { target: host, props: props as never, context: map }));
    flushSync();
    return host;
}

test('floating inputs take their label, asterisk and counter from the form field', () => {
    const host = render(
        Input,
        { value: 'typed', trailingIcon: 'bi-x', error: true },
        {
            field: {
                id: 'name',
                label: 'Name',
                required: true,
                variant: 'floating',
                counter: '5/40'
            }
        }
    );
    const input = host.querySelector('input')!;
    expect(input.id).toBe('name');
    expect(input.placeholder).toBe(' ');
    expect(host.querySelector('label')?.textContent).toContain('Name');
    expect(host.querySelector('label [aria-hidden="true"]')?.textContent?.trim()).toBe('*');
    expect(host.textContent).toContain('5/40');
    expect(host.querySelector('.bi-x')).not.toBeNull();
});

test('floating inputs honour hideAsterisk and render icons and slots on both sides', () => {
    const host = render(Input, {
        variant: 'floating',
        label: 'Email',
        required: true,
        hideAsterisk: true,
        leadingIcon: 'bi-envelope',
        trailingSlot: snippet('<button type="button">Clear</button>')
    });
    expect(host.querySelector('label [aria-hidden="true"]')).toBeNull();
    expect(host.querySelector('.bi-envelope')).not.toBeNull();
    expect(host.querySelector('button')?.textContent).toBe('Clear');
    const slotted = render(Input, {
        variant: 'floating',
        label: 'Code',
        leadingSlot: snippet('<span>#</span>'),
        valid: true
    });
    expect(slotted.querySelector('label')?.className).toContain('left-12');
    expect(slotted.querySelector('input')?.className).toContain('pl-12');
});

test('search inputs size their icon from the filter toolbar', () => {
    for (const controlSize of ['sm', 'md'] as const) {
        const host = render(
            Input,
            { type: 'search', placeholder: 'Find', fullWidth: false },
            { toolbar: { controlSize, stackOnMobile: false } }
        );
        expect(host.querySelector('input')?.className).toContain(
            controlSize === 'sm' ? 'pl-8' : 'pl-9'
        );
        expect(host.querySelector('svg')).not.toBeNull();
    }
    const large = render(Input, { type: 'search', size: 'lg' });
    expect(large.querySelector('input')?.className).toContain('pl-11');
});

test('floating dropdowns label themselves from the form field', async () => {
    const host = render(
        Dropdown,
        { id: 'tone', options: [{ value: 'a', label: 'Alpha' }] },
        { field: { label: 'Tone', required: true, variant: 'floating' } }
    );
    const label = host.querySelector('label')!;
    expect(label.getAttribute('for')).toBe('tone');
    expect(label.textContent).toContain('Tone');
    expect(label.className).toContain('text-fg-secondary/70');
    host.querySelector('button')!.click();
    flushSync();
    await tick();
    expect(label.className).toContain('text-fg-accent');
});

test('searchable dropdowns filter their options as you type', async () => {
    const host = render(Dropdown, {
        label: 'Fruit',
        searchable: true,
        options: [
            { value: 'apple', label: 'Apple' },
            { value: 'pear', label: 'Pear' }
        ]
    });
    host.querySelector('button')!.click();
    flushSync();
    await tick();
    const search = document.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(search.getAttribute('aria-label')).toBe('Search Fruit');
    search.value = 'pe';
    search.dispatchEvent(new Event('input', { bubbles: true }));
    flushSync();
    const options = [...document.querySelectorAll('[role="option"]')].map(o =>
        o.textContent?.trim()
    );
    expect(options).toEqual(['Pear']);
});

test('toolbar dropdowns stack on mobile', () => {
    const host = render(
        Dropdown,
        { options: [] },
        { toolbar: { controlSize: 'sm', stackOnMobile: true } }
    );
    expect(host.firstElementChild?.className).toContain('sm:inline-flex');
});

test('scheme swatches default to the small size', () => {
    const host = render(SchemeSwatch, {});
    expect(host.firstElementChild?.className).toContain('w-10');
});

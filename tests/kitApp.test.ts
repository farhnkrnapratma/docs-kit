// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, describe, expect, spyOn, test } from 'bun:test';
import { createRawSnippet, flushSync, mount, tick, unmount } from 'svelte';
import { findPage, neighbours, pageTitle, site } from '../packages/kit/src/app/lib/site.ts';
import { entries, load } from '../packages/kit/src/app/routes/[...path]/+page.ts';
import { prerender, trailingSlash } from '../packages/kit/src/app/routes/+layout.ts';

const component = async (path: string) => ((await import(path)) as { default: never }).default;
const Page = await component('../packages/kit/src/app/routes/[...path]/+page.svelte');
const Layout = await component('../packages/kit/src/app/routes/+layout.svelte');
const ErrorPage = await component('../packages/kit/src/app/routes/+error.svelte');
const Article = await component('../packages/kit/src/app/lib/Article.svelte');

const mounted: object[] = [];

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
    document.head.innerHTML = '';
});

function render(target: never, props: Record<string, unknown>) {
    const root = document.createElement('div');
    document.body.append(root);
    mounted.push(mount(target, { target: root, props: props as never }));
    flushSync();
    return root;
}

describe('site helpers', () => {
    test('pages, neighbours and titles come from the site data', () => {
        expect(findPage('/docs/usage')?.title).toBe('Usage');
        expect(findPage('/missing')).toBeUndefined();
        expect(neighbours('/docs')).toEqual({ previous: undefined, next: site.nav[1] });
        expect(neighbours('/docs/usage')).toEqual({ previous: site.nav[0], next: site.nav[2] });
        expect(neighbours('/docs/options')).toEqual({ previous: site.nav[1], next: undefined });
        expect(neighbours('/elsewhere')).toEqual({ previous: undefined, next: undefined });
        expect(pageTitle('Kit')).toBe('Kit');
        expect(pageTitle('Usage')).toBe('Usage · Kit');
        expect(prerender).toBe(true);
        expect(trailingSlash).toBe('never');
    });
});

describe('the docs route', () => {
    test('every page and the root are prerendered', () => {
        expect(entries()).toEqual([
            { path: '' },
            { path: 'docs' },
            { path: 'docs/usage' },
            { path: 'docs/options' }
        ]);
    });

    test('a page loads, the root redirects to the first page, anything else is a 404', () => {
        expect(load({ params: { path: 'docs/usage' } })?.page).toBe(
            findPage('/docs/usage') as never
        );
        expect(() => load({ params: { path: '' } })).toThrow(
            expect.objectContaining({ status: 307, location: '/docs' })
        );
        expect(() => load({ params: { path: 'nope' } })).toThrow(
            expect.objectContaining({ status: 404 })
        );
        const nav = site.nav.splice(0);
        expect(() => load({ params: { path: '' } })).toThrow(
            expect.objectContaining({ status: 404 })
        );
        site.nav.push(...nav);
    });

    test('the page shows the title, the actions, the article and the neighbours', async () => {
        const root = render(Page, { data: { page: findPage('/docs') } });
        await tick();
        expect(root.querySelector('h1')?.textContent).toBe('Kit');
        expect(root.textContent).toContain('Start here');
        expect(root.textContent).toContain('Last updated December 22, 2026');
        expect(root.querySelector('a[href$="/edit/develop/docs/docs.md"]')?.textContent).toBe(
            'Edit on GitHub'
        );
        expect(root.querySelector('a[href$="/blob/abc/docs/docs.md"]')?.textContent).toBe(
            'View source'
        );
        expect(root.querySelector('article.mdrs')?.textContent).toContain('Kit body');
        expect(root.querySelector('nav[aria-label="Pages"]')?.textContent).toContain('Usage →');
        expect(document.title).toBe('Kit');
        expect(
            document.head.querySelector('meta[name="description"]')?.getAttribute('content')
        ).toBe('Start here');
        expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
            'https://kit.test/docs'
        );
    });

    test('a page without a date or description still renders, and the last page has no next link', async () => {
        const usage = render(Page, { data: { page: findPage('/docs/usage') } });
        expect(usage.textContent).not.toContain('Last updated');
        expect(document.head.querySelector('meta[name="description"]')).toBeNull();
        expect(usage.querySelector('nav[aria-label="Pages"]')?.textContent).toContain('← Kit');
        const last = render(Page, { data: { page: findPage('/docs/options') } });
        expect(last.querySelector('nav[aria-label="Pages"]')?.textContent).not.toContain('→');
        const alone = render(Page, {
            data: { page: { ...findPage('/docs/options'), route: '/lonely' } }
        });
        expect(alone.querySelector('nav[aria-label="Pages"]')).toBeNull();
        await tick();
    });
});

describe('layout and errors', () => {
    test('the layout wraps pages in the site header and footer', async () => {
        const root = render(Layout, {
            children: createRawSnippet(() => ({ render: () => '<p>Child</p>' }))
        });
        await tick();
        expect(root.querySelector('header')?.textContent).toContain('Kit');
        expect(root.textContent).toContain('Child');
        expect(root.querySelector('footer')?.textContent).toContain('MIT');
        expect(root.querySelector('a[href="https://github.com/o/kit"]')).not.toBeNull();
    });

    test('the error page shows the status', () => {
        const root = render(ErrorPage, {});
        expect(root.querySelector('h1')?.textContent).toBe('200');
        expect(document.title).toBe('200 · Kit');
    });

    test('the article scrolls to a heading named without the mdrs- prefix, on load and on hash change', async () => {
        const scroll = spyOn(HTMLElement.prototype, 'scrollIntoView').mockImplementation(() => {});
        const html = '<h2 id="mdrs-part">Part</h2><h2 id="mdrs-other">Other</h2>';
        try {
            location.hash = '#part';
            render(Article, { html });
            await tick();
            expect(scroll.mock.contexts.map(el => (el as HTMLElement).id)).toEqual(['mdrs-part']);
            location.hash = '#mdrs-other';
            window.dispatchEvent(new Event('hashchange'));
            location.hash = '#other';
            window.dispatchEvent(new Event('hashchange'));
            location.hash = '#missing';
            window.dispatchEvent(new Event('hashchange'));
            expect(scroll.mock.contexts.map(el => (el as HTMLElement).id)).toEqual([
                'mdrs-part',
                'mdrs-other'
            ]);
        } finally {
            location.hash = '';
            scroll.mockRestore();
        }
    });
});

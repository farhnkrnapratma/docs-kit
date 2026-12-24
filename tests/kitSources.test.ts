// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterAll, describe, expect, test } from 'bun:test';
import {
    existsSync,
    mkdirSync,
    mkdtempSync,
    readFileSync,
    rmSync,
    symlinkSync,
    writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { prepareMarkdownPage } from '@mdrs/core';
import { buildNav, loadDocs } from '../packages/kit/src/index.ts';
import { checkoutSource } from '../packages/kit/src/checkout.ts';
import { resolveSource } from '../packages/kit/src/config.ts';
import { git } from '../packages/kit/src/git.ts';
import { rewriteLinks } from '../packages/kit/src/links.ts';
import { resolveRef } from '../packages/kit/src/lock.ts';
import { orderFor, readTitle, routeFor } from '../packages/kit/src/pages.ts';

const work = mkdtempSync(join(tmpdir(), 'docs-kit-sources-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const env = [
    '-c',
    'user.name=Test',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    '-c',
    'tag.gpgsign=false'
];

function write(root: string, files: Record<string, string>) {
    for (const [path, text] of Object.entries(files)) {
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), text);
    }
}

function commit(root: string, message: string) {
    git(['-C', root, 'add', '-A']);
    git(['-C', root, ...env, 'commit', '--quiet', '-m', message]);
    return git(['-C', root, 'rev-parse', 'HEAD']);
}

function makeRemote(name: string, files: Record<string, string>) {
    const root = join(work, name);
    mkdirSync(root, { recursive: true });
    git(['-C', root, 'init', '--quiet', '-b', 'main']);
    git(['-C', root, 'config', 'uploadpack.allowFilter', 'true']);
    write(root, files);
    return { root, url: `file://${root}`, sha: commit(root, 'docs') };
}

const docs = {
    'README.md': '# Product\n',
    'CONTRIBUTING.md': '# Contributing\n',
    'src/lib.rs': 'fn main() {}\n',
    'docs/README.md': '# Documentation\n\nStart with [usage](01-usage.md).\n',
    'docs/01-usage.md':
        '# Usage\n\nSee [icons](02-output.md#icons), [syntax](04-syntax/), [lists](04-syntax/01-markdown/04-lists.md), [contributing](../CONTRIBUTING.md), [source](../src) and ![logo](img/logo.svg).\n\n## Install\n\nJump to [install](#install).\n',
    'docs/02-output.md':
        '---\ntitle: Output format\ndescription: What the renderer emits\n---\n\n# Output\n\n## Icons\n\nIcons.\n',
    'docs/04-syntax/README.md': '# Syntax\n',
    'docs/04-syntax/01-markdown/04-lists.md': '# Lists\n\n```md\n# not a title\n```\n',
    'docs/img/logo.svg': '<svg xmlns="http://www.w3.org/2000/svg"/>\n'
};

describe('routes and titles', () => {
    test('numeric prefixes set the order and leave the route', () => {
        expect(routeFor('04-syntax/01-markdown/04-lists.md', '/docs')).toBe(
            '/docs/syntax/markdown/lists'
        );
        expect(routeFor('README.md', '/docs')).toBe('/docs');
        expect(routeFor('04-syntax/index.mdrs', '/docs/')).toBe('/docs/syntax');
        expect(routeFor('guide.md', '')).toBe('/guide');
        expect(orderFor('04-syntax/01-markdown/04-lists.md')).toEqual([4, 1, 4]);
        expect(orderFor('04-syntax/README.md')).toEqual([4, -1]);
        expect(orderFor('notes.md')).toEqual([Number.MAX_SAFE_INTEGER]);
    });

    test('the title comes from front matter or the first heading outside code', () => {
        expect(readTitle('# Usage\n\nText\n')).toEqual({
            title: 'Usage',
            description: '',
            body: '\nText\n'
        });
        expect(
            readTitle('---\ntitle: Custom\ndescription: Short\n---\n# Heading ##\nBody').title
        ).toBe('Custom');
        expect(readTitle('```md\n# Not\n```\n\n# Real\n').title).toBe('Real');
        expect(readTitle('~~~\n```\n# Not\n~~~\n# Real\n').title).toBe('Real');
        expect(readTitle('---\ndescription: Only\n---\nNo heading')).toEqual({
            title: '',
            description: 'Only',
            body: 'No heading'
        });
        expect(readTitle('---\ntitle: Kept\n---\nNo heading').title).toBe('Kept');
    });
});

test('pages without a prefix sort by title after the numbered ones', () => {
    const page = (file: string, title: string, order: number[]) =>
        ({ source: 's', file, title, order, route: `/${title}` }) as Parameters<
            typeof buildNav
        >[0][number];
    const max = Number.MAX_SAFE_INTEGER;
    expect(
        buildNav([
            page('docs/zeta.md', 'Zeta', [max]),
            page('docs/alpha.md', 'Alpha', [max]),
            page('docs/01-a/b.md', 'B', [1, max]),
            page('docs/01-first.md', 'First', [1])
        ]).map(item => item.title)
    ).toEqual(['First', 'A', 'Alpha', 'Zeta']);
});

describe('link rewriting', () => {
    const context = {
        file: 'docs/01-usage.md',
        dir: 'docs',
        routes: new Map([
            ['docs/01-usage.md', '/docs/usage'],
            ['docs/02-output.md', '/docs/output'],
            ['docs/04-syntax/README.md', '/docs/syntax']
        ]),
        anchors: new Map([
            ['/docs/usage', new Set(['mdrs-install', 'mdrs-fn-1', 'mdrs-café'])],
            ['/docs/output', new Set(['mdrs-icons'])]
        ]),
        files: new Set([
            'docs/01-usage.md',
            'docs/02-output.md',
            'docs/04-syntax/README.md',
            'docs/img/a b.png',
            'LICENSE',
            'src/lib.rs'
        ]),
        repoUrl: 'https://github.com/o/r',
        rev: 'abc',
        assetBase: '/assets/o/r'
    };

    test('internal links, anchors, assets and files outside docs', () => {
        const html = [
            '<a href="02-output.md#icons">',
            '<a href="04-syntax/">',
            '<a href="#install">',
            '<a href="#mdrs-fn-1">',
            '<a href="#caf%C3%A9">',
            '<a href="#">',
            '<img src="img/a%20b.png">',
            '<a href="../LICENSE">',
            '<a href="../src?plain=1">',
            '<a href="https://example.com">',
            '<a href="/absolute">',
            '<a href="">'
        ].join('');
        const result = rewriteLinks(html, context);
        expect(result.errors).toEqual([]);
        expect(result.assets).toEqual(['docs/img/a b.png']);
        expect(result.html).toBe(
            [
                '<a href="/docs/output#mdrs-icons">',
                '<a href="/docs/syntax">',
                '<a href="#mdrs-install">',
                '<a href="#mdrs-fn-1">',
                '<a href="#mdrs-caf%C3%A9">',
                '<a href="#">',
                '<img src="/assets/o/r/img/a%20b.png">',
                '<a href="https://github.com/o/r/blob/abc/LICENSE">',
                '<a href="https://github.com/o/r/tree/abc/src?plain=1">',
                '<a href="https://example.com">',
                '<a href="/absolute">',
                '<a href="">'
            ].join('')
        );
    });

    test('decoded paths are encoded again so they cannot leave the attribute', () => {
        const result = rewriteLinks('<a href="../%22onmouseover=%22x">', {
            ...context,
            files: new Set([...context.files, '"onmouseover="x'])
        });
        expect(result.html).toBe(
            '<a href="https://github.com/o/r/blob/abc/%22onmouseover%3D%22x">'
        );
    });

    test('broken links and links that leave the repository are errors', () => {
        const result = rewriteLinks(
            '<a href="03-missing.md"><img src="img/none.png"><a href="../../x"><a href="02-output.md#missing"><a href="#gone"><a href="04-syntax/#top"><a href="#%E0">',
            context
        );
        expect(result.errors).toEqual([
            'docs/01-usage.md: 03-missing.md does not exist',
            'docs/01-usage.md: img/none.png does not exist',
            'docs/01-usage.md: ../../x points outside the repository',
            'docs/01-usage.md: 02-output.md#missing points to a missing heading',
            'docs/01-usage.md: #gone points to a missing heading',
            'docs/01-usage.md: 04-syntax/#top points to a missing heading',
            'docs/01-usage.md: #%E0 points to a missing heading'
        ]);
    });
});

describe('sources', () => {
    const remote = makeRemote('product', docs);
    const site = join(work, 'site');
    mkdirSync(site);
    const lockFile = join(site, 'docs.lock.json');
    const cacheDir = join(site, '.docs-kit/cache');
    const source = { name: 'product', repo: 'owner/product', url: remote.url };
    const clones: string[][] = [];
    const counting = (args: string[]) => {
        if (args[0] === 'clone') clones.push(args);
        return git(args);
    };

    test('a build needs a lock first', () => {
        expect(() => loadDocs([source], { lockFile, cacheDir })).toThrow(
            'product is not locked: run docs-kit lock --update'
        );
    });

    test('updating the lock pins main to a sha and loads the pages', () => {
        const loaded = loadDocs([source], { lockFile, cacheDir, update: true, git: counting });
        expect(JSON.parse(readFileSync(lockFile, 'utf8'))).toEqual({
            product: { repo: 'owner/product', ref: 'main', dir: 'docs', sha: remote.sha }
        });
        expect(clones).toHaveLength(1);
        expect(clones[0]).toContain('--filter=blob:none');
        const routes = loaded.pages.map(page => page.route).sort();
        expect(routes).toEqual([
            '/docs',
            '/docs/output',
            '/docs/syntax',
            '/docs/syntax/markdown/lists',
            '/docs/usage'
        ]);
        const usage = loaded.pages.find(page => page.route === '/docs/usage');
        expect(usage?.html).toContain('href="/docs/output#mdrs-icons"');
        expect(usage?.html).toContain('href="/docs/syntax/markdown/lists"');
        expect(usage?.html).toContain(
            `href="https://github.com/owner/product/blob/${remote.sha}/CONTRIBUTING.md"`
        );
        expect(usage?.html).toContain(
            `href="https://github.com/owner/product/tree/${remote.sha}/src"`
        );
        expect(usage?.html).toContain('src="/assets/owner/product/img/logo.svg"');
        expect(usage?.html).not.toContain('<h1');
        expect(usage?.editUrl).toBe(
            'https://github.com/owner/product/edit/develop/docs/01-usage.md'
        );
        expect(usage?.sourceUrl).toBe(
            `https://github.com/owner/product/blob/${remote.sha}/docs/01-usage.md`
        );
        expect(Number.isNaN(Date.parse(usage?.lastUpdated ?? ''))).toBe(false);
        const output = loaded.pages.find(page => page.route === '/docs/output');
        expect(output?.title).toBe('Output format');
        expect(output?.description).toBe('What the renderer emits');
        expect(loaded.assets).toEqual([
            {
                from: join(cacheDir, `owner__product@${remote.sha}`, 'docs/img/logo.svg'),
                to: '/assets/owner/product/img/logo.svg'
            }
        ]);
        expect(buildNav(loaded.pages)).toEqual([
            { title: 'Documentation', route: '/docs', children: [] },
            { title: 'Usage', route: '/docs/usage', children: [] },
            { title: 'Output format', route: '/docs/output', children: [] },
            {
                title: 'Syntax',
                route: '/docs/syntax',
                children: [
                    {
                        title: 'Markdown',
                        children: [
                            { title: 'Lists', route: '/docs/syntax/markdown/lists', children: [] }
                        ]
                    }
                ]
            }
        ]);
    });

    test('later builds use the locked sha and the cache, even after main moves', () => {
        write(remote.root, { 'docs/05-new.md': '# New\n' });
        commit(remote.root, 'more docs');
        const loaded = loadDocs([source], { lockFile, cacheDir, git: counting });
        expect(clones).toHaveLength(1);
        expect(loaded.pages.some(page => page.route === '/docs/new')).toBe(false);
        const updated = loadDocs([source], { lockFile, cacheDir, update: true, git: counting });
        expect(updated.pages.some(page => page.route === '/docs/new')).toBe(true);
        expect(clones).toHaveLength(2);
    });

    test('a config that no longer matches the lock fails', () => {
        expect(() => loadDocs([{ ...source, ref: 'v1' }], { lockFile, cacheDir })).toThrow(
            'product in the config no longer matches docs.lock.json: run docs-kit lock --update'
        );
        const lock = JSON.parse(readFileSync(lockFile, 'utf8'));
        writeFileSync(lockFile, JSON.stringify({ product: { ...lock.product, sha: 'nope' } }));
        expect(() => loadDocs([source], { lockFile, cacheDir })).toThrow(
            'docs.lock.json has an invalid sha nope'
        );
        writeFileSync(lockFile, JSON.stringify(lock));
    });

    test('a tag that moves is refused', () => {
        git(['-C', remote.root, ...env, 'tag', '-a', 'v1', '-m', 'v1']);
        const tagged = { ...source, ref: 'v1' };
        const first = loadDocs([tagged], { lockFile, cacheDir, update: true });
        expect(first.pages.length).toBeGreaterThan(0);
        write(remote.root, { 'docs/06-later.md': '# Later\n' });
        commit(remote.root, 'later');
        git(['-C', remote.root, ...env, 'tag', '-f', '-a', 'v1', '-m', 'v1 again']);
        expect(() => loadDocs([tagged], { lockFile, cacheDir, update: true })).toThrow(
            /tag v1 of owner\/product moved from [0-9a-f]{40} to [0-9a-f]{40}/
        );
        loadDocs([source], { lockFile, cacheDir, update: true });
    });

    test('broken links, missing titles and clashing routes fail the build', () => {
        const broken = makeRemote('broken', {
            'docs/01-a.md': '# A\n\n[gone](02-gone.md)\n',
            'docs/a.md': 'No title\n',
            'docs/02-b.md': '# B\n\nBOOM\n'
        });
        const brokenLock = join(site, 'broken.lock.json');
        expect(() =>
            loadDocs([{ name: 'broken', repo: 'owner/broken', url: broken.url }], {
                lockFile: brokenLock,
                cacheDir,
                update: true,
                render: source => {
                    if (source.includes('BOOM')) throw new Error('boom');
                    return prepareMarkdownPage(source);
                }
            })
        ).toThrow(
            /^docs-kit found 4 problem\(s\):\ndocs\/a\.md and docs\/01-a\.md both map to \/docs\/a\ndocs\/02-b\.md does not render: boom\ndocs\/a\.md has no title: add a # heading or a title in front matter\ndocs\/01-a\.md: 02-gone\.md does not exist$/
        );
        expect(existsSync(brokenLock)).toBe(false);
    });

    test('symlinks that point outside the checkout are refused', () => {
        const linked = makeRemote('linked', {
            'docs/01-a.md': '# A\n\n![secret](img/secret.png)\n',
            'outside.txt': 'outside\n'
        });
        mkdirSync(join(linked.root, 'docs/img'), { recursive: true });
        symlinkSync('/etc/hostname', join(linked.root, 'docs/02-host.md'));
        symlinkSync('/etc/hostname', join(linked.root, 'docs/img/secret.png'));
        symlinkSync('../outside.txt', join(linked.root, 'docs/03-inside.md'));
        commit(linked.root, 'links');
        const linkedLock = join(site, 'linked.lock.json');
        const load = () =>
            loadDocs([{ name: 'linked', repo: 'owner/linked', url: linked.url }], {
                lockFile: linkedLock,
                cacheDir,
                update: true
            });
        expect(load).toThrow('docs/02-host.md resolves outside the repository');
        expect(load).toThrow('docs/img/secret.png resolves outside the repository');
        expect(load).not.toThrow('docs/03-inside.md resolves outside the repository');
    });

    test('two sources cannot share a route', () => {
        const other = makeRemote('other', { 'docs/01-usage.md': '# Usage\n' });
        const twoLock = join(site, 'two.lock.json');
        expect(() =>
            loadDocs([source, { name: 'other', repo: 'owner/other', url: other.url }], {
                lockFile: twoLock,
                cacheDir,
                update: true
            })
        ).toThrow('other:docs/01-usage.md and product:docs/01-usage.md both map to /docs/usage');
        const mounted = loadDocs(
            [source, { name: 'other', repo: 'owner/other', url: other.url, mount: '/other' }],
            { lockFile: twoLock, cacheDir, update: true }
        );
        expect(mounted.pages.some(page => page.route === '/other/usage')).toBe(true);
    });

    test('a local override reads the working tree', () => {
        write(remote.root, { 'docs/07-draft.md': '# Draft\n' });
        const loaded = loadDocs([source], {
            lockFile,
            cacheDir,
            overrides: { product: remote.root }
        });
        const draft = loaded.pages.find(page => page.route === '/docs/draft');
        expect(draft?.lastUpdated).toBe('');
        expect(draft?.sourceUrl).toBe(
            'https://github.com/owner/product/blob/HEAD/docs/07-draft.md'
        );
    });

    test('refs resolve to shas and bad sources fail cleanly', () => {
        const resolved = resolveSource(source);
        const sha = 'a'.repeat(40);
        expect(resolveRef({ ...resolved, ref: sha }, git)).toEqual({ sha, tag: false });
        expect(() => resolveRef({ ...resolved, ref: 'nope' }, git)).toThrow(
            'product: owner/product has no branch or tag nope'
        );
        expect(() => resolveSource({ name: 'bad', repo: 'nope' })).toThrow(
            'bad: repo must look like owner/name, got nope'
        );
        const missing = resolveSource({
            name: 'missing',
            repo: 'owner/missing',
            url: `file://${join(work, 'missing')}`
        });
        expect(() => checkoutSource(missing, sha, cacheDir, git)).toThrow(/^git clone .* failed: /);
        expect(existsSync(join(cacheDir, `owner__missing@${sha}.tmp-${process.pid}`))).toBe(false);
        mkdirSync(join(cacheDir, `owner__product@${sha}`), { recursive: true });
        expect(() =>
            checkoutSource(resolveSource(source), sha, cacheDir, () => 'b'.repeat(40))
        ).toThrow(`product: checkout is at ${'b'.repeat(40)}, expected ${sha}`);
    });
});

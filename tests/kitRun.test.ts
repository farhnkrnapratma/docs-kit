// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterAll, describe, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { InlineConfig, Plugin } from 'vite';
import { defineConfig } from '../packages/kit/src/index.ts';
import type { DocPage, LoadedDocs } from '../packages/kit/src/load.ts';
import { prepareStatic, prepareStyles } from '../packages/kit/src/prepare.ts';
import { loadConfig, parseArgs, run, USAGE } from '../packages/kit/src/run.ts';
import { flattenNav, siteData } from '../packages/kit/src/site.ts';
import { SITE_MODULE, sitePlugin, viteConfig } from '../packages/kit/src/vite.ts';

const work = mkdtempSync(join(tmpdir(), 'docs-kit-run-'));
afterAll(() => rmSync(work, { recursive: true, force: true }));

const page = (route: string, title: string): DocPage => ({
    source: 's',
    route,
    file: `docs${route}.md`,
    title,
    description: '',
    order: [1],
    html: `<p>${title}</p>`,
    headings: [],
    editUrl: '',
    sourceUrl: '',
    lastUpdated: ''
});

function site(
    name: string,
    config = "export default { title: 'Kit', url: 'https://kit.test/', sources: [] };"
) {
    const root = join(work, name);
    mkdirSync(root, { recursive: true });
    writeFileSync(join(root, 'docs.config.ts'), config);
    return root;
}

describe('arguments and config', () => {
    test('options parse and bad ones are refused', () => {
        expect(parseArgs(['build', '--source', 'mdrs=../mdrs', '--port', '5190'])).toEqual({
            command: 'build',
            overrides: { mdrs: '../mdrs' },
            update: false,
            port: 5190
        });
        expect(parseArgs(['lock', '--update']).update).toBe(true);
        expect(parseArgs([]).command).toBe('');
        expect(() => parseArgs(['dev', '--source', 'mdrs'])).toThrow('--source needs name=path');
        expect(() => parseArgs(['dev', '--source'])).toThrow('--source needs name=path');
        expect(() => parseArgs(['dev', '--port', 'x'])).toThrow('--port needs a number');
        expect(() => parseArgs(['dev', '--fast'])).toThrow('unknown option --fast');
    });

    test('the config is the default export of docs.config.ts', async () => {
        expect((await loadConfig(site('config'))).title).toBe('Kit');
        await expect(loadConfig(join(work, 'none'))).rejects.toThrow('no docs.config.ts in');
        await expect(loadConfig(site('named', 'export const config = {};'))).rejects.toThrow(
            'docs.config.ts must export the config as default'
        );
        const config = { title: 'T', url: 'https://t.test', sources: [] };
        expect(defineConfig(config)).toBe(config);
    });
});

describe('site data', () => {
    test('nested navigation flattens into sections and the config gets defaults', () => {
        const nav = [
            { title: 'Intro', route: '/docs', children: [] },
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
        ];
        expect(flattenNav(nav)).toEqual([
            { href: '/docs', label: 'Intro', section: undefined },
            { href: '/docs/syntax', label: 'Syntax', section: undefined },
            { href: '/docs/syntax/markdown/lists', label: 'Lists', section: 'Syntax / Markdown' }
        ]);
        const data = siteData({ title: 'T', url: 'https://t.test//', sources: [] }, [], nav);
        expect(data).toMatchObject({
            description: '',
            url: 'https://t.test',
            navbar: [],
            footer: [],
            license: ''
        });
    });
});

describe('build inputs', () => {
    test('static files merge the site, the theme scripts, a default icon and doc assets', () => {
        const root = site('static');
        mkdirSync(join(root, 'static'));
        writeFileSync(join(root, 'static/robots.txt'), 'ok');
        writeFileSync(join(root, 'logo.svg'), '<svg/>');
        const out = prepareStatic(root, [
            { from: join(root, 'logo.svg'), to: '/assets/o/r/img/logo.svg' }
        ]);
        expect(readFileSync(join(out, 'robots.txt'), 'utf8')).toBe('ok');
        expect(readFileSync(join(out, 'assets/o/r/img/logo.svg'), 'utf8')).toBe('<svg/>');
        expect(existsSync(join(out, 'theme-init.js'))).toBe(true);
        expect(readFileSync(join(out, 'favicon.svg'), 'utf8')).toContain('<svg');
        writeFileSync(join(root, 'static/favicon.svg'), 'mine');
        expect(
            readFileSync(join(prepareStatic(join(work, 'static'), []), 'favicon.svg'), 'utf8')
        ).toBe('mine');
        const bare = site('bare');
        expect(existsSync(join(prepareStatic(bare, []), 'accessibility-init.js'))).toBe(true);
    });

    test('the stylesheet imports and scans the packages by absolute path', () => {
        const css = readFileSync(prepareStyles(site('styles')), 'utf8');
        expect(css).toMatch(/^@import "\/.+\/styles\/global\.css";$/m);
        expect(css).toMatch(/^@import "\/.+\/mdrs\.css";$/m);
        expect(css.match(/^@source "\/.+";$/gm)).toHaveLength(3);
    });

    test('the vite config serves the site data from a virtual module', async () => {
        const data = siteData(
            { title: 'T', url: 'https://t.test', sources: [] },
            [page('/docs', 'Docs')],
            []
        );
        const plugin = sitePlugin(data) as Plugin & {
            resolveId: (id: string) => string | undefined;
            load: (id: string) => string | undefined;
        };
        expect(plugin.resolveId(SITE_MODULE)).toBe(`\0${SITE_MODULE}`);
        expect(plugin.resolveId('other')).toBeUndefined();
        expect(plugin.load(`\0${SITE_MODULE}`)).toBe(`export default ${JSON.stringify(data)};`);
        expect(plugin.load('other')).toBeUndefined();
        const config = viteConfig('/site', data, {
            staticDir: '/site/.docs-kit/static',
            styles: '/site/.docs-kit/app.css'
        });
        expect(config).toMatchObject({
            root: '/site',
            configFile: false,
            resolve: { alias: { 'docs-kit:styles': '/site/.docs-kit/app.css' } }
        });
        const names = (config.plugins as unknown[])
            .flat(3)
            .map(item => (item as { name?: string }).name);
        expect(names).toContain('docs-kit-site');
        expect(typeof ((config.plugins ?? []).at(-1) as Promise<unknown>).then).toBe('function');
    });
});

describe('commands', () => {
    const docs: LoadedDocs = {
        pages: [page('/docs', 'Docs'), page('/docs/usage', 'Usage')],
        assets: []
    };

    function harness() {
        const calls: {
            name: string;
            config?: InlineConfig;
            update?: boolean;
            overrides?: Record<string, string>;
        }[] = [];
        const lines: string[] = [];
        const options = {
            cwd: site('commands'),
            log: (line: string) => lines.push(line),
            load: ((
                _sources: unknown,
                loadOptions: { update?: boolean; overrides?: Record<string, string> }
            ) => {
                calls.push({
                    name: 'load',
                    update: loadOptions.update,
                    overrides: loadOptions.overrides
                });
                return docs;
            }) as never,
            vite: {
                build: async (config: InlineConfig) => calls.push({ name: 'build', config }),
                createServer: async (config: InlineConfig) => ({
                    listen: async () => calls.push({ name: 'listen', config }),
                    printUrls: () => calls.push({ name: 'urls' })
                }),
                preview: async (config: InlineConfig) => ({
                    printUrls: () => calls.push({ name: 'preview', config })
                })
            }
        };
        return { calls, lines, options };
    }

    test('no command or help prints the usage, an unknown command fails', async () => {
        const { lines, options } = harness();
        await run([], options);
        await run(['help'], options);
        await expect(run(['deploy'], options)).rejects.toThrow('unknown command deploy');
        expect(lines).toEqual([USAGE, USAGE, USAGE]);
    });

    test('lock checks or updates the lock', async () => {
        const { calls, lines, options } = harness();
        await run(['lock'], options);
        await run(['lock', '--update'], options);
        await run(['build', '--update'], options);
        expect(calls.filter(call => call.name === 'load').map(call => call.update)).toEqual([
            false,
            true,
            false
        ]);
        expect(lines.slice(0, 2)).toEqual([
            'checked 0 source(s), 2 page(s)',
            'locked 0 source(s), 2 page(s)'
        ]);
    });

    test('build, dev and preview hand the vite config to vite', async () => {
        const { calls, lines, options } = harness();
        await run(['build', '--source', 's=../s'], options);
        expect(calls[0]).toEqual({ name: 'load', update: false, overrides: { s: '../s' } });
        expect(calls[1].config?.root).toBe(options.cwd);
        expect(lines).toContain('built 2 page(s) into dist/');
        await run(['dev', '--port', '5190'], options);
        expect(calls.find(call => call.name === 'listen')?.config?.server).toEqual({
            port: 5190,
            strictPort: true
        });
        expect(calls.some(call => call.name === 'urls')).toBe(true);
        await run(['preview', '--port', '5191'], options);
        expect(calls.find(call => call.name === 'preview')?.config?.preview).toEqual({
            port: 5191,
            strictPort: true
        });
    });
});

describe('the command line entry', () => {
    test('prints the usage, and reports failures with exit code 1', async () => {
        const { main } = await import('../packages/kit/src/cli.ts');
        const logs: string[] = [];
        const errors: string[] = [];
        const log = console.log;
        const error = console.error;
        console.log = (line: string) => logs.push(line);
        console.error = (line: string) => errors.push(line);
        const codes: number[] = [];
        try {
            await main([], code => codes.push(code));
            await main(['deploy'], code => codes.push(code));
        } finally {
            console.log = log;
            console.error = error;
        }
        expect(logs).toEqual([USAGE, USAGE]);
        expect(errors).toEqual(['docs-kit: unknown command deploy']);
        expect(codes).toEqual([1]);
    });

    test('a build goes through the full vite builder', async () => {
        const { viteApi } = await import('../packages/kit/src/cli.ts');
        const boom = {
            name: 'boom',
            config() {
                throw new Error('builder ran');
            }
        };
        await expect(
            viteApi.build({ configFile: false, root: work, logLevel: 'silent', plugins: [boom] })
        ).rejects.toThrow('builder ran');
    });
});

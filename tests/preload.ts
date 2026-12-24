// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { GlobalRegistrator } from '@happy-dom/global-registrator';
import { compile, compileModule } from 'svelte/compiler';

const natives = [
    'Request',
    'Response',
    'Headers',
    'fetch',
    'FormData',
    'Blob',
    'File',
    'AbortController',
    'AbortSignal',
    'URL',
    'URLSearchParams',
    'ReadableStream',
    'WritableStream',
    'TransformStream',
    'TextEncoder',
    'TextDecoder',
    'MessageChannel',
    'MessagePort',
    'BroadcastChannel',
    'DOMException'
] as const;
const saved = Object.fromEntries(
    natives.map(name => [name, (globalThis as Record<string, unknown>)[name]])
);

GlobalRegistrator.register({
    url: 'https://dom.test/',
    settings: { handleDisabledFileLoadingAsSuccess: true }
});
Object.assign(globalThis, saved);

Element.prototype.animate = function animate(_frames: unknown, options?: unknown) {
    const duration =
        typeof options === 'number'
            ? options
            : Number((options as { duration?: number })?.duration ?? 0);
    const animation = {
        playState: 'running',
        effect: null as unknown,
        currentTime: 0,
        onfinish: null as null | (() => void),
        cancel() {
            animation.playState = 'idle';
            clearTimeout(timer);
        }
    };
    const timer = setTimeout(() => {
        animation.playState = 'finished';
        animation.onfinish?.();
    }, duration);
    return animation as unknown as Animation;
};

const kitPage = (route: string, title: string, lastUpdated: string) => ({
    source: 'kit',
    route,
    file: `docs${route}.md`,
    title,
    description: route === '/docs' ? 'Start here' : '',
    order: [1],
    html: `<h2 id="mdrs-intro">Intro</h2><p>${title} body</p>`,
    headings: [{ id: 'mdrs-intro', text: 'Intro', level: 2 }],
    editUrl: `https://github.com/o/kit/edit/develop/docs${route}.md`,
    sourceUrl: `https://github.com/o/kit/blob/abc/docs${route}.md`,
    lastUpdated
});

export const kitSite = {
    title: 'Kit',
    description: 'Docs',
    url: 'https://kit.test',
    navbar: [{ label: 'GitHub', href: 'https://github.com/o/kit', external: true }],
    footer: [{ label: 'Project', links: [{ label: 'Source', href: 'https://github.com/o/kit' }] }],
    license: 'MIT',
    pages: [
        kitPage('/docs', 'Kit', '2026-12-22T09:00:00+07:00'),
        kitPage('/docs/usage', 'Usage', ''),
        kitPage('/docs/options', 'Options', '2026-12-23T09:00:00+07:00')
    ],
    nav: [
        { href: '/docs', label: 'Kit' },
        { href: '/docs/usage', label: 'Usage' },
        { href: '/docs/options', label: 'Options', section: 'Reference' }
    ]
};

const modules = new URL('../node_modules/', import.meta.url).pathname;
const redirects: Record<string, string> = {
    svelte: 'svelte/src/index-client.js',
    'svelte/internal/init-operations': 'svelte/src/internal/init-operations.js',
    'svelte/legacy': 'svelte/src/legacy/legacy-client.js',
    'svelte/reactivity': 'svelte/src/reactivity/index-client.js',
    'svelte/store': 'svelte/src/store/index-client.js'
};

Bun.plugin({
    name: 'svelte-client',
    setup(build) {
        for (const [specifier, target] of Object.entries(redirects)) {
            build.module(specifier, () => ({
                contents: `export * from ${JSON.stringify(modules + target)};`,
                loader: 'js'
            }));
        }
        const noop = () => {};
        const asyncNoop = async () => {};
        build.module('$app/env', () => ({
            exports: { browser: true, dev: false, building: false, version: 'test' },
            loader: 'object'
        }));
        build.module('$app/env/public', () => ({ exports: {}, loader: 'object' }));
        build.module('$app/env/private', () => ({ exports: {}, loader: 'object' }));
        build.module('$app/state', () => ({
            exports: {
                page: {
                    url: new URL('https://dom.test/'),
                    params: {},
                    route: { id: null },
                    status: 200,
                    error: null,
                    data: {},
                    form: null,
                    state: {}
                },
                navigating: {
                    from: null,
                    to: null,
                    type: null,
                    willUnload: false,
                    delta: undefined,
                    complete: undefined
                },
                updated: { current: false, check: asyncNoop }
            },
            loader: 'object'
        }));
        build.module('$app/navigation', () => ({
            exports: {
                goto: asyncNoop,
                invalidate: asyncNoop,
                invalidateAll: asyncNoop,
                refreshAll: asyncNoop,
                preloadData: asyncNoop,
                preloadCode: asyncNoop,
                pushState: noop,
                replaceState: noop,
                beforeNavigate: noop,
                afterNavigate: noop,
                onNavigate: noop,
                disableScrollHandling: noop
            },
            loader: 'object'
        }));
        build.module('$app/stores', () => ({
            exports: {
                page: { subscribe: noop },
                navigating: { subscribe: noop },
                updated: { subscribe: noop, check: asyncNoop }
            },
            loader: 'object'
        }));
        build.module('virtual:docs-kit/site', () => ({
            exports: { default: kitSite },
            loader: 'object'
        }));
        build.module('docs-kit:styles', () => ({ exports: {}, loader: 'object' }));
        build.module('cloudflare:workers', () => ({
            exports: { env: {}, waitUntil: noop },
            loader: 'object'
        }));
        build.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
            const source = await Bun.file(path).text();
            const { js } = compile(source, { filename: path, generate: 'client', dev: false });
            const map = Buffer.from(JSON.stringify(js.map)).toString('base64');
            return {
                contents: `${js.code}\n//# sourceMappingURL=data:application/json;base64,${map}`,
                loader: 'js'
            };
        });
        build.onLoad({ filter: /\.svelte\.(ts|js)$/ }, async ({ path }) => {
            const source = await Bun.file(path).text();
            const code = path.endsWith('.ts')
                ? new Bun.Transpiler({ loader: 'ts' }).transformSync(source)
                : source;
            const { js } = compileModule(code, { filename: path, generate: 'client', dev: false });
            return { contents: js.code, loader: 'js' };
        });
    }
});

const { loadLanguage } = await import('../packages/editor/src/languageState.svelte.ts');
await loadLanguage(
    await Bun.file(Bun.fileURLToPath(import.meta.resolve('@mdrs/core/language/wasm'))).arrayBuffer()
);

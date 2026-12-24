// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { join } from 'node:path';
import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import type { InlineConfig, Plugin } from 'vite';
import type { SiteData } from './site.ts';

const SVELTE_PACKAGES = ['@farhnkrnapratma/docs-ui', '@mdrs/dom', '@lucide/svelte', 'layerchart'];

export const SITE_MODULE = 'virtual:docs-kit/site';

const app = join(import.meta.dirname, 'app');

export function sitePlugin(data: SiteData): Plugin {
    const id = `\0${SITE_MODULE}`;
    return {
        name: 'docs-kit-site',
        resolveId: source => (source === SITE_MODULE ? id : undefined),
        load: target => (target === id ? `export default ${JSON.stringify(data)};` : undefined)
    };
}

export function viteConfig(
    root: string,
    data: SiteData,
    paths: { staticDir: string; styles: string }
): InlineConfig {
    return {
        root,
        configFile: false,
        resolve: { alias: { 'docs-kit:styles': paths.styles } },
        optimizeDeps: { exclude: SVELTE_PACKAGES },
        ssr: { noExternal: SVELTE_PACKAGES },
        plugins: [
            tailwindcss(),
            sitePlugin(data),
            sveltekit({
                preprocess: vitePreprocess(),
                adapter: adapter({
                    pages: join(root, 'dist'),
                    assets: join(root, 'dist'),
                    fallback: '404.html',
                    strict: true
                }),
                outDir: join(root, '.svelte-kit'),
                files: {
                    routes: join(app, 'routes'),
                    appTemplate: join(app, 'app.html'),
                    assets: paths.staticDir
                },
                prerender: { handleHttpError: 'fail', entries: ['*'] },
                csp: {
                    mode: 'hash',
                    directives: {
                        'default-src': ['self'],
                        'script-src': ['self', 'wasm-unsafe-eval'],
                        'style-src': ['self', 'unsafe-inline'],
                        'img-src': ['self', 'data:', 'blob:', 'https:'],
                        'font-src': ['self'],
                        'connect-src': ['self'],
                        'object-src': ['none'],
                        'base-uri': ['self'],
                        'form-action': ['self']
                    }
                }
            })
        ]
    };
}

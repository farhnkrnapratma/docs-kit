// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { InlineConfig } from 'vite';
import { type LoadOptions, loadDocs } from './load.ts';
import { buildNav } from './nav.ts';
import { prepareStatic, prepareStyles } from './prepare.ts';
import { type SiteConfig, siteData } from './site.ts';
import { viteConfig } from './vite.ts';

interface Vite {
    build(config: InlineConfig): Promise<unknown>;
    createServer(config: InlineConfig): Promise<{ listen(): Promise<unknown>; printUrls(): void }>;
    preview(config: InlineConfig): Promise<{ printUrls(): void }>;
}

interface RunOptions {
    cwd: string;
    vite: Vite;
    log: (line: string) => void;
    load?: typeof loadDocs;
}

export const USAGE = `Usage: docs-kit <command> [--source name=path] [--port number]

Commands:
  lock [--update]  check docs.lock.json, or pin every source to its current sha
  dev              serve the site with live reload
  build            build the static site into dist/
  preview          serve the built site`;

export function parseArgs(argv: string[]) {
    const [command = '', ...rest] = argv;
    const overrides: Record<string, string> = {};
    let update = false;
    let port: number | undefined;
    for (let index = 0; index < rest.length; index++) {
        const arg = rest[index];
        if (arg === '--update') update = true;
        else if (arg === '--port') {
            port = Number(rest[++index]);
            if (!Number.isInteger(port) || port <= 0) throw new Error('--port needs a number');
        } else if (arg === '--source') {
            const [name, path] = (rest[++index] ?? '').split('=');
            if (!name || !path) throw new Error('--source needs name=path');
            overrides[name] = path;
        } else throw new Error(`unknown option ${arg}`);
    }
    return { command, overrides, update, port };
}

export async function loadConfig(cwd: string): Promise<SiteConfig> {
    const file = join(cwd, 'docs.config.ts');
    if (!existsSync(file)) throw new Error(`no docs.config.ts in ${cwd}`);
    const module = (await import(pathToFileURL(file).href)) as { default?: SiteConfig };
    if (!module.default) throw new Error('docs.config.ts must export the config as default');
    return module.default;
}

export async function run(argv: string[], options: RunOptions): Promise<void> {
    const { command, overrides, update, port } = parseArgs(argv);
    if (!['lock', 'dev', 'build', 'preview'].includes(command)) {
        options.log(USAGE);
        if (command && command !== 'help') throw new Error(`unknown command ${command}`);
        return;
    }
    const config = await loadConfig(options.cwd);
    const loadOptions: LoadOptions = {
        lockFile: join(options.cwd, 'docs.lock.json'),
        cacheDir: join(options.cwd, '.docs-kit/cache'),
        update: command === 'lock' && update,
        overrides
    };
    const docs = (options.load ?? loadDocs)(config.sources, loadOptions);
    if (command === 'lock') {
        options.log(
            `${update ? 'locked' : 'checked'} ${config.sources.length} source(s), ${docs.pages.length} page(s)`
        );
        return;
    }
    const data = siteData(config, docs.pages, buildNav(docs.pages));
    const vite = viteConfig(options.cwd, data, {
        staticDir: prepareStatic(options.cwd, docs.assets),
        styles: prepareStyles(options.cwd)
    });
    if (port) {
        vite.server = { port, strictPort: true };
        vite.preview = { port, strictPort: true };
    }
    if (command === 'build') {
        await options.vite.build(vite);
        options.log(`built ${docs.pages.length} page(s) into dist/`);
    } else if (command === 'dev') {
        const server = await options.vite.createServer(vite);
        await server.listen();
        server.printUrls();
    } else {
        (await options.vite.preview(vite)).printUrls();
    }
}

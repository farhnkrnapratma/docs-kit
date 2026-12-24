// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { copyFileSync, cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { DocAsset } from './load.ts';

const require = createRequire(import.meta.url);

const FAVICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#4078f2"/><path d="M9 9h9a5 5 0 0 1 0 10h-5v4H9z" fill="#fff"/></svg>\n';

export function prepareStatic(root: string, assets: DocAsset[]): string {
    const out = join(root, '.docs-kit/static');
    rmSync(out, { recursive: true, force: true });
    mkdirSync(out, { recursive: true });
    if (existsSync(join(root, 'static'))) cpSync(join(root, 'static'), out, { recursive: true });
    if (!existsSync(join(out, 'favicon.svg'))) writeFileSync(join(out, 'favicon.svg'), FAVICON);
    for (const script of ['theme-init.js', 'accessibility-init.js']) {
        copyFileSync(
            require.resolve(`@farhnkrnapratma/docs-ui/static/${script}`),
            join(out, script)
        );
    }
    for (const asset of assets) {
        const target = join(out, asset.to);
        mkdirSync(dirname(target), { recursive: true });
        copyFileSync(asset.from, target);
    }
    return out;
}

export function prepareStyles(root: string): string {
    const sources = [
        dirname(dirname(require.resolve('@farhnkrnapratma/docs-ui/styles/global.css'))),
        dirname(require.resolve('@mdrs/dom/mdrs.css')),
        join(import.meta.dirname, 'app')
    ];
    const file = join(root, '.docs-kit/app.css');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(
        file,
        [
            `@import ${JSON.stringify(require.resolve('@farhnkrnapratma/docs-ui/styles/global.css'))};`,
            `@import ${JSON.stringify(require.resolve('@mdrs/dom/mdrs.css'))};`,
            ...sources.map(source => `@source ${JSON.stringify(source)};`),
            ''
        ].join('\n')
    );
    return file;
}

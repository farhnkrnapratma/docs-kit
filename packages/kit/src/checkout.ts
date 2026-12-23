// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { existsSync, mkdirSync, renameSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import type { ResolvedSource } from './config.ts';
import type { Git } from './git.ts';

export interface Checkout {
    root: string;
    rev: string;
    files: string[];
}

export function checkoutSource(
    source: ResolvedSource,
    sha: string,
    cacheDir: string,
    git: Git
): Checkout {
    const root = join(cacheDir, `${source.repo.replace('/', '__')}@${sha}`);
    if (!existsSync(root)) {
        mkdirSync(cacheDir, { recursive: true });
        const work = `${root}.tmp-${process.pid}`;
        rmSync(work, { recursive: true, force: true });
        try {
            git(['clone', '--quiet', '--filter=blob:none', '--no-checkout', source.url, work]);
            git(['-C', work, 'sparse-checkout', 'set', source.dir]);
            git(['-C', work, 'checkout', '--quiet', '--detach', sha]);
        } catch (error) {
            rmSync(work, { recursive: true, force: true });
            throw error;
        }
        renameSync(work, root);
    }
    const head = git(['-C', root, 'rev-parse', 'HEAD']);
    if (head !== sha) throw new Error(`${source.name}: checkout is at ${head}, expected ${sha}`);
    return {
        root,
        rev: sha,
        files: git(['-C', root, 'ls-tree', '-r', '--name-only', sha]).split('\n')
    };
}

export function localSource(path: string, git: Git): Checkout {
    const root = git(['-C', path, 'rev-parse', '--show-toplevel']);
    const files = git(['-C', root, 'ls-files', '--cached', '--others', '--exclude-standard']);
    return { root, rev: 'HEAD', files: files.split('\n').filter(Boolean) };
}

// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { readFileSync, realpathSync } from 'node:fs';
import { join, posix, sep } from 'node:path';
import { prepareMarkdownPage } from '@mdrs/core';
import { checkoutSource, localSource, type Checkout } from './checkout.ts';
import { type DocsSource, type ResolvedSource, resolveSource } from './config.ts';
import { type Git, git as runGit } from './git.ts';
import { rewriteLinks } from './links.ts';
import { lockSources, readLock, writeLock } from './lock.ts';
import { DOC_FILE, orderFor, readTitle, routeFor } from './pages.ts';

interface Heading {
    id: string;
    text: string;
    level: number;
}

export interface DocPage {
    source: string;
    route: string;
    file: string;
    title: string;
    description: string;
    order: number[];
    html: string;
    headings: Heading[];
    editUrl: string;
    sourceUrl: string;
    lastUpdated: string;
}

export interface DocAsset {
    from: string;
    to: string;
}

export interface LoadedDocs {
    pages: DocPage[];
    assets: DocAsset[];
}

type Render = (source: string) => { html: string; headings: Heading[] };

export interface LoadOptions {
    lockFile: string;
    cacheDir: string;
    update?: boolean;
    overrides?: Record<string, string>;
    render?: Render;
    git?: Git;
}

const defaultRender: Render = source => prepareMarkdownPage(source);

function insideCheckout(root: string, file: string): string {
    const base = realpathSync(root);
    const real = realpathSync(join(base, file));
    if (!real.startsWith(`${base}${sep}`) || real.startsWith(`${join(base, '.git')}${sep}`)) {
        throw new Error(`${file} resolves outside the repository`);
    }
    return real;
}

export function loadSource(
    source: ResolvedSource,
    checkout: Checkout,
    render: Render,
    git: Git
): LoadedDocs & { errors: string[] } {
    const errors: string[] = [];
    const prefix = `${source.dir}/`;
    const docs = checkout.files.filter(file => file.startsWith(prefix) && DOC_FILE.test(file));
    const routes = new Map<string, string>();
    const owners = new Map<string, string>();
    for (const file of docs) {
        const route = routeFor(file.slice(prefix.length), source.mount);
        const owner = owners.get(route);
        if (owner) errors.push(`${file} and ${owner} both map to ${route}`);
        owners.set(route, file);
        routes.set(file, route);
    }
    const repoUrl = `https://github.com/${source.repo}`;
    const rendered = docs.map(file => {
        let text = '';
        try {
            text = readFileSync(insideCheckout(checkout.root, file), 'utf8');
        } catch (error) {
            errors.push((error as Error).message);
        }
        const { title, description, body } = readTitle(text);
        if (!title) errors.push(`${file} has no title: add a # heading or a title in front matter`);
        try {
            return { file, title, description, ...render(body) };
        } catch (error) {
            errors.push(`${file} does not render: ${(error as Error).message}`);
            return { file, title, description, html: '', headings: [] };
        }
    });
    const anchors = new Map(
        rendered.map(page => [
            routes.get(page.file) as string,
            new Set(Array.from(page.html.matchAll(/\bid="([^"]*)"/g), match => match[1]))
        ])
    );
    const files = new Set(checkout.files);
    const assets = new Map<string, string>();
    const assetBase = `/assets/${source.repo}`;
    const pages = rendered.map(page => {
        const links = rewriteLinks(page.html, {
            file: page.file,
            dir: source.dir,
            routes,
            anchors,
            files,
            repoUrl,
            rev: checkout.rev,
            assetBase
        });
        errors.push(...links.errors);
        for (const asset of links.assets) {
            assets.set(asset, `${assetBase}/${posix.relative(source.dir, asset)}`);
        }
        return {
            source: source.name,
            route: routes.get(page.file) as string,
            file: page.file,
            title: page.title,
            description: page.description,
            order: orderFor(page.file.slice(prefix.length)),
            html: links.html,
            headings: page.headings,
            editUrl: `${repoUrl}/edit/${source.editBranch}/${page.file}`,
            sourceUrl: `${repoUrl}/blob/${checkout.rev}/${page.file}`,
            lastUpdated: git([
                '-C',
                checkout.root,
                'log',
                '-1',
                '--format=%cI',
                checkout.rev,
                '--',
                page.file
            ])
        };
    });
    return {
        pages,
        assets: [...assets].flatMap(([from, to]) => {
            try {
                return [{ from: insideCheckout(checkout.root, from), to }];
            } catch (error) {
                errors.push((error as Error).message);
                return [];
            }
        }),
        errors
    };
}

export function loadDocs(sources: DocsSource[], options: LoadOptions): LoadedDocs {
    const git = options.git ?? runGit;
    const render = options.render ?? defaultRender;
    const resolved = sources.map(resolveSource);
    const lock = lockSources(resolved, readLock(options.lockFile), {
        update: options.update ?? false,
        git
    });
    const result: LoadedDocs = { pages: [], assets: [] };
    const errors: string[] = [];
    const routes = new Map<string, string>();
    for (const source of resolved) {
        const local = options.overrides?.[source.name];
        const checkout = local
            ? localSource(local, git)
            : checkoutSource(source, lock[source.name].sha, options.cacheDir, git);
        const loaded = loadSource(source, checkout, render, git);
        errors.push(...loaded.errors);
        for (const page of loaded.pages) {
            const other = routes.get(page.route);
            if (other && !other.startsWith(`${page.source}:`)) {
                errors.push(`${page.source}:${page.file} and ${other} both map to ${page.route}`);
            }
            routes.set(page.route, `${page.source}:${page.file}`);
        }
        result.pages.push(...loaded.pages);
        result.assets.push(...loaded.assets);
    }
    if (errors.length)
        throw new Error(`docs-kit found ${errors.length} problem(s):\n${errors.join('\n')}`);
    if (options.update) writeLock(options.lockFile, lock);
    return result;
}

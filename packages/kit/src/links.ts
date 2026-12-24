// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { posix } from 'node:path';

interface LinkContext {
    file: string;
    dir: string;
    routes: Map<string, string>;
    anchors: Map<string, Set<string>>;
    files: Set<string>;
    repoUrl: string;
    rev: string;
    assetBase: string;
}

interface RewrittenLinks {
    html: string;
    assets: string[];
    errors: string[];
}

const encodePath = (path: string) => path.split('/').map(encodeURIComponent).join('/');

const ABSOLUTE = /^([a-z][a-z\d+.-]*:|\/)/i;

function decode(id: string) {
    try {
        return decodeURIComponent(id);
    } catch {
        return id;
    }
}

function anchor(hash: string, ids: Set<string> | undefined, missing: () => void) {
    if (hash.length <= 1) return hash;
    const id = hash.slice(1);
    const decoded = decode(id);
    if (ids?.has(`mdrs-${decoded}`)) return `#mdrs-${id}`;
    if (!ids?.has(decoded)) missing();
    return hash;
}

function isDirectory(files: Set<string>, path: string) {
    const prefix = `${path}/`;
    for (const file of files) if (file.startsWith(prefix)) return true;
    return false;
}

export function rewriteLinks(html: string, context: LinkContext): RewrittenLinks {
    const assets: string[] = [];
    const errors: string[] = [];
    const page = context.routes.get(context.file) as string;
    const rewritten = html.replace(/\b(href|src)="([^"]*)"/g, (match, attribute, value) => {
        const missing = () => errors.push(`${context.file}: ${value} points to a missing heading`);
        if (value.startsWith('#'))
            return `${attribute}="${anchor(value, context.anchors.get(page), missing)}"`;
        if (!value || ABSOLUTE.test(value)) return match;
        const split = value.search(/[?#]/);
        const pathPart = split < 0 ? value : value.slice(0, split);
        const suffix = split < 0 ? '' : value.slice(split);
        const target = posix
            .normalize(posix.join(posix.dirname(context.file), decodeURIComponent(pathPart)))
            .replace(/\/$/, '');
        if (target === '..' || target.startsWith('../')) {
            errors.push(`${context.file}: ${value} points outside the repository`);
            return match;
        }
        const route =
            context.routes.get(target) ??
            context.routes.get(`${target}/README.md`) ??
            context.routes.get(`${target}/index.md`);
        if (route) {
            const hash = suffix.startsWith('#') ? suffix : '';
            return `${attribute}="${encodePath(route)}${anchor(hash, context.anchors.get(route), missing)}"`;
        }
        const directory = !context.files.has(target) && isDirectory(context.files, target);
        if (!context.files.has(target) && !directory) {
            errors.push(`${context.file}: ${value} does not exist`);
            return match;
        }
        const inside = target.startsWith(`${context.dir}/`);
        if (inside && !directory && !/\.(md|mdrs)$/.test(target)) {
            assets.push(target);
            return `${attribute}="${context.assetBase}/${encodePath(posix.relative(context.dir, target))}${suffix}"`;
        }
        const kind = directory ? 'tree' : 'blob';
        return `${attribute}="${context.repoUrl}/${kind}/${context.rev}/${encodePath(target)}${suffix}"`;
    });
    return { html: rewritten, assets, errors };
}

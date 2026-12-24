// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

const PREFIX = /^(\d+)[-_]/;
const FRONT_MATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/;
const INDEX = /^(readme|index)$/i;
export const DOC_FILE = /\.(md|mdrs)$/;

function strip(segment: string) {
    return segment.replace(PREFIX, '');
}

export function routeFor(path: string, mount: string): string {
    const segments = path.replace(DOC_FILE, '').split('/');
    const last = segments.pop() as string;
    const parts = segments.map(strip);
    if (!INDEX.test(last)) parts.push(strip(last));
    const route = [mount.replace(/\/+$/, ''), ...parts].filter(Boolean).join('/');
    return route.startsWith('/') ? route : `/${route}`;
}

export function orderFor(path: string): number[] {
    const segments = path.replace(DOC_FILE, '').split('/');
    const last = segments[segments.length - 1];
    return segments.map((segment, index) =>
        index === segments.length - 1 && INDEX.test(last)
            ? -1
            : Number(PREFIX.exec(segment)?.[1] ?? Number.MAX_SAFE_INTEGER)
    );
}

export function readTitle(source: string): { title: string; description: string; body: string } {
    const meta: Record<string, string> = {};
    let body = source;
    const match = FRONT_MATTER.exec(source);
    if (match) {
        for (const line of match[1].split(/\r?\n/)) {
            const colon = line.indexOf(':');
            if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
        }
        body = source.slice(match[0].length);
    }
    const lines = body.split('\n');
    let fence = '';
    for (let index = 0; index < lines.length; index++) {
        const line = lines[index];
        const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
        if (marker && (!fence || marker.startsWith(fence))) {
            fence = fence ? '' : marker;
            continue;
        }
        const heading = fence ? null : /^#\s+(.+?)\s*#*\s*$/.exec(line);
        if (heading) {
            lines.splice(index, 1);
            return {
                title: meta.title || heading[1],
                description: meta.description ?? '',
                body: lines.join('\n')
            };
        }
    }
    return { title: meta.title ?? '', description: meta.description ?? '', body };
}

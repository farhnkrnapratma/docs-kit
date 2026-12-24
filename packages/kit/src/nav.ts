// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import type { DocPage } from './load.ts';

export interface NavItem {
    title: string;
    route?: string;
    children: NavItem[];
}

function compare(a: DocPage, b: DocPage) {
    for (let index = 0; index < Math.min(a.order.length, b.order.length); index++) {
        if (a.order[index] !== b.order[index]) return a.order[index] - b.order[index];
    }
    return a.order.length - b.order.length || a.title.localeCompare(b.title);
}

function label(segment: string) {
    const words = segment.replace(/^\d+[-_]/, '').replace(/[-_]+/g, ' ');
    return words.charAt(0).toUpperCase() + words.slice(1);
}

export function buildNav(pages: DocPage[]): NavItem[] {
    const root: NavItem = { title: '', children: [] };
    const groups = new Map<string, NavItem>([['', root]]);
    for (const page of [...pages].sort(compare)) {
        const segments = page.file.split('/').slice(1, -1);
        let parent = root;
        let key = '';
        for (const segment of segments) {
            key = `${key}/${segment}`;
            let group = groups.get(`${page.source}:${key}`);
            if (!group) {
                group = { title: label(segment), children: [] };
                groups.set(`${page.source}:${key}`, group);
                parent.children.push(group);
            }
            parent = group;
        }
        if (
            /^(readme|index)\.(md|mdrs)$/i.test(page.file.split('/').pop() as string) &&
            segments.length
        ) {
            parent.title = page.title;
            parent.route = page.route;
        } else {
            parent.children.push({ title: page.title, route: page.route, children: [] });
        }
    }
    return root.children;
}

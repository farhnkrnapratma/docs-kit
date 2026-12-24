// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import data from 'virtual:docs-kit/site';

export const site = data;

export function findPage(route: string) {
    return site.pages.find(page => page.route === route);
}

export function neighbours(route: string) {
    const index = site.nav.findIndex(link => link.href === route);
    return {
        previous: index > 0 ? site.nav[index - 1] : undefined,
        next: index >= 0 && index < site.nav.length - 1 ? site.nav[index + 1] : undefined
    };
}

export function pageTitle(title: string) {
    return title === site.title ? title : `${title} · ${site.title}`;
}

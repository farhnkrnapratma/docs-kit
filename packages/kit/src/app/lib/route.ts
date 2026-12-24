// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { error, redirect } from '@sveltejs/kit';
import { findPage, site } from './site.ts';

export function entries() {
    return [{ path: '' }, ...site.pages.map(page => ({ path: page.route.slice(1) }))];
}

export function load({ params }: { params: { path: string } }) {
    const route = `/${params.path}`;
    const page = findPage(route);
    if (page) return { page };
    if (route === '/' && site.nav.length) redirect(307, site.nav[0].href);
    error(404, 'Not found');
}

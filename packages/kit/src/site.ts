// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import type { DocsSource } from './config.ts';
import type { DocPage } from './load.ts';
import type { NavItem } from './nav.ts';

export interface SiteLink {
    label: string;
    href: string;
    external?: boolean;
}

export interface SiteConfig {
    title: string;
    description?: string;
    url: string;
    sources: DocsSource[];
    navbar?: SiteLink[];
    footer?: { label: string; links: SiteLink[] }[];
    license?: string;
}

export interface SiteData {
    title: string;
    description: string;
    url: string;
    navbar: SiteLink[];
    footer: { label: string; links: SiteLink[] }[];
    license: string;
    pages: DocPage[];
    nav: { href: string; label: string; section?: string }[];
}

export function defineConfig(config: SiteConfig): SiteConfig {
    return config;
}

export function flattenNav(items: NavItem[], section?: string): SiteData['nav'] {
    return items.flatMap(item => {
        const own = item.route ? [{ href: item.route, label: item.title, section }] : [];
        if (!item.children.length) return own;
        const inner = section ? `${section} / ${item.title}` : item.title;
        return [...own, ...flattenNav(item.children, inner)];
    });
}

export function siteData(config: SiteConfig, pages: DocPage[], nav: NavItem[]): SiteData {
    return {
        title: config.title,
        description: config.description ?? '',
        url: config.url.replace(/\/+$/, ''),
        navbar: config.navbar ?? [],
        footer: config.footer ?? [],
        license: config.license ?? '',
        pages,
        nav: flattenNav(nav)
    };
}

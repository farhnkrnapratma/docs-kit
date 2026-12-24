// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

export interface DocsSource {
    name: string;
    repo: string;
    ref?: string;
    dir?: string;
    mount?: string;
    editBranch?: string;
    url?: string;
}

export type ResolvedSource = Required<DocsSource>;

export function resolveSource(source: DocsSource): ResolvedSource {
    if (!/^[\w.-]+\/[\w.-]+$/.test(source.repo)) {
        throw new Error(`${source.name}: repo must look like owner/name, got ${source.repo}`);
    }
    return {
        ref: 'main',
        dir: 'docs',
        mount: '/docs',
        editBranch: 'develop',
        url: `https://github.com/${source.repo}.git`,
        ...source
    };
}

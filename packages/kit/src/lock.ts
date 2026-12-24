// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import type { ResolvedSource } from './config.ts';
import type { Git } from './git.ts';

interface LockEntry {
    repo: string;
    ref: string;
    dir: string;
    sha: string;
}

type Lock = Record<string, LockEntry>;

const SHA = /^[0-9a-f]{40}$/;

export function readLock(path: string): Lock {
    return existsSync(path) ? (JSON.parse(readFileSync(path, 'utf8')) as Lock) : {};
}

export function writeLock(path: string, lock: Lock) {
    writeFileSync(path, `${JSON.stringify(lock, null, 4)}\n`);
}

export function resolveRef(source: ResolvedSource, git: Git): { sha: string; tag: boolean } {
    if (SHA.test(source.ref)) return { sha: source.ref, tag: false };
    const refs = new Map<string, string>();
    for (const line of git(['ls-remote', source.url, source.ref, `${source.ref}^{}`]).split('\n')) {
        const [sha, name] = line.split('\t');
        if (sha && name) refs.set(name, sha);
    }
    const tag = refs.get(`refs/tags/${source.ref}^{}`) ?? refs.get(`refs/tags/${source.ref}`);
    const branch = refs.get(`refs/heads/${source.ref}`);
    const sha = branch ?? tag;
    if (!sha) throw new Error(`${source.name}: ${source.repo} has no branch or tag ${source.ref}`);
    return { sha, tag: !branch };
}

export function lockSources(
    sources: ResolvedSource[],
    lock: Lock,
    options: { update: boolean; git: Git }
): Lock {
    const next: Lock = {};
    for (const source of sources) {
        const entry = lock[source.name];
        const same =
            entry?.repo === source.repo && entry.ref === source.ref && entry.dir === source.dir;
        if (!options.update) {
            if (!entry) {
                throw new Error(`${source.name} is not locked: run docs-kit lock --update`);
            }
            if (!same) {
                throw new Error(
                    `${source.name} in the config no longer matches docs.lock.json: run docs-kit lock --update`
                );
            }
            if (!SHA.test(entry.sha)) {
                throw new Error(`${source.name}: docs.lock.json has an invalid sha ${entry.sha}`);
            }
            next[source.name] = entry;
            continue;
        }
        const { sha, tag } = resolveRef(source, options.git);
        if (tag && same && entry.sha !== sha) {
            throw new Error(
                `${source.name}: tag ${source.ref} of ${source.repo} moved from ${entry.sha} to ${sha}`
            );
        }
        next[source.name] = { repo: source.repo, ref: source.ref, dir: source.dir, sha };
    }
    return next;
}

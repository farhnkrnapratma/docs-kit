#!/usr/bin/env bun
// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { createBuilder, createServer, type InlineConfig, preview } from 'vite';
import { run } from './run.ts';

export const viteApi = {
    build: async (config: InlineConfig) => (await createBuilder(config)).buildApp(),
    createServer,
    preview
};

export async function main(argv: string[], exit: (code: number) => void): Promise<void> {
    try {
        await run(argv, { cwd: process.cwd(), vite: viteApi, log: line => console.log(line) });
    } catch (error) {
        console.error(`docs-kit: ${(error as Error).message}`);
        exit(1);
    }
}

if (import.meta.main) await main(process.argv.slice(2), process.exit);

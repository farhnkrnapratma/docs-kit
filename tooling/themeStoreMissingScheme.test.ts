// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { expect, mock, test } from 'bun:test';

const actual = await import('../packages/ui/src/colorSchemes.ts');

mock.module('../packages/ui/src/colorSchemes.ts', () => ({
    ...actual,
    findScheme: () => undefined
}));

const { themeStore } = await import('../packages/ui/src/stores/themeStore.svelte.ts');

test('the theme store fails loudly when no scheme matches the mode', () => {
    expect(() => themeStore.scheme).toThrow('No light color scheme is available.');
});

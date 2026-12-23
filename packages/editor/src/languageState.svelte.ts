// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { load, type WasmSource } from '@mdrs/core/language';

export const languageState = $state({ ready: false });

export async function loadLanguage(source?: WasmSource): Promise<void> {
    await load(source);
    languageState.ready = true;
}

// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { describe, expect, test } from 'bun:test';
import path from 'node:path';
import {
    BASE16_SLOTS,
    BUILTIN_SCHEMES,
    contrastRatio,
    customSchemeCss,
    customSchemeId,
    DEFAULT_SCHEMES,
    findScheme,
    mixHex,
    normalizeHex,
    parseBase16Yaml,
    parseThemeSettings,
    schemeCatalog,
    schemeModeOf,
    schemeRoles,
    storedThemeSettings,
    TEXT_CONTRAST,
    THEME_DEFAULT,
    ThemeSettingsError,
    type Base16Palette,
    type ColorScheme
} from '../packages/ui/src/colorSchemes.ts';
import { OUTPUTS, parseCss, renderAll, SPECS } from '../tooling/colorSchemes.ts';

const ROOT = path.resolve(import.meta.dir, '..');
const TEXT_ROLES = [
    'fg',
    'fg-secondary',
    'fg-muted',
    'fg-accent',
    'fg-success',
    'fg-warning',
    'fg-danger'
] as const;

function palette(seed: string): Base16Palette {
    return Object.fromEntries(BASE16_SLOTS.map(slot => [slot, seed])) as Base16Palette;
}

function custom(name: string, mode: 'light' | 'dark', colors: Base16Palette): ColorScheme {
    return { id: customSchemeId(name), name, mode, palette: colors };
}

function textContrast(scheme: Base16Palette) {
    const roles = schemeRoles(scheme);
    const surfaces = [scheme.base00, roles['surface-subtle']];
    return Math.min(
        ...TEXT_ROLES.flatMap(role => surfaces.map(surface => contrastRatio(roles[role], surface)))
    );
}

function labelContrast(scheme: Base16Palette) {
    const roles = schemeRoles(scheme);
    return Math.min(
        contrastRatio(roles['on-accent'], roles['fg-accent']),
        contrastRatio(roles['on-accent-hover'], roles['accent-hover']),
        contrastRatio(roles['on-danger'], roles['fg-danger'])
    );
}

describe('generated scheme files', () => {
    test('match the generator output', async () => {
        const rendered = await renderAll();
        for (const [name, file] of Object.entries(OUTPUTS) as [keyof typeof OUTPUTS, string][])
            expect(await Bun.file(path.join(ROOT, file)).text()).toBe(rendered[name]);
    });

    test('every base16 scheme uses the highlight.js palette and declares its mode', async () => {
        for (const spec of SPECS) {
            const scheme = findScheme(spec.id);
            expect(scheme?.mode).toBe(spec.mode);
            expect(schemeModeOf(scheme!.palette)).toBe(spec.mode);
            if (!('base16' in spec.source)) continue;
            const css = await Bun.file(
                path.join(ROOT, `node_modules/highlight.js/styles/base16/${spec.source.base16}.css`)
            ).text();
            for (const slot of BASE16_SLOTS)
                expect(css.toLowerCase()).toContain(
                    `${slot.toLowerCase()}  ${scheme!.palette[slot]}`
                );
        }
    });

    test('schemes keep highlight.js token colors unless they are hard to read', async () => {
        const schemes = await Bun.file(path.join(ROOT, OUTPUTS.schemes)).text();
        for (const spec of SPECS) {
            if (!('hljs' in spec.source)) continue;
            const original = await Bun.file(
                path.join(ROOT, `node_modules/highlight.js/styles/${spec.source.hljs}.css`)
            ).text();
            const keyword = parseCss(original).findLast(rule =>
                rule.selectors.includes('.hljs-keyword')
            );
            const start = schemes.indexOf(`[data-scheme='${spec.id}']`);
            const block = schemes.slice(start, schemes.indexOf('}', start));
            const palette = findScheme(spec.id)!.palette;
            const declared = block.match(/--hl-keyword: (#[0-9a-f]{6})/)?.[1] ?? palette.base0E;
            const source = normalizeHex(keyword?.declarations.color)!;
            const activeLine = mixHex(palette.base00, palette.base05, 0.92);
            if (declared !== source)
                expect(
                    Math.min(
                        contrastRatio(source, palette.base00),
                        contrastRatio(source, activeLine)
                    )
                ).toBeLessThan(TEXT_CONTRAST);
            expect(contrastRatio(declared, activeLine)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        }
    });

    test('ships the default One schemes', () => {
        expect(findScheme(DEFAULT_SCHEMES.light)?.name).toBe('Atom One Light');
        expect(findScheme(DEFAULT_SCHEMES.dark)?.name).toBe('Atom One Dark');
        expect(new Set(BUILTIN_SCHEMES.map(scheme => scheme.id)).size).toBe(BUILTIN_SCHEMES.length);
    });
});

describe('scheme contrast', () => {
    for (const scheme of BUILTIN_SCHEMES) {
        test(`${scheme.name} text and button labels reach ${TEXT_CONTRAST}:1`, () => {
            expect(textContrast(scheme.palette)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
            expect(labelContrast(scheme.palette)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        });
    }

    test('custom palettes are corrected to stay readable', () => {
        const washed = {
            ...palette('#f4f4f4'),
            base00: '#ffffff',
            base01: '#202020',
            base05: '#cccccc',
            base0D: '#aaccff'
        };
        expect(textContrast(washed)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        expect(labelContrast(washed)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        const flat = palette('#777777');
        expect(textContrast({ ...flat, base00: '#000000' })).toBeGreaterThanOrEqual(TEXT_CONTRAST);
        expect(contrastRatio(schemeRoles(flat).fg, flat.base00)).toBeGreaterThanOrEqual(
            TEXT_CONTRAST
        );
    });

    test('mixes and compares colors', () => {
        expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
        expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
        expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
    });
});

describe('theme settings', () => {
    const night = custom('Midnight Ink', 'dark', { ...palette('#cccccc'), base00: '#101018' });

    test('parse custom themes and the default choices', () => {
        const parsed = parseThemeSettings({
            light: 'solarized-light',
            dark: night.id,
            custom: [{ ...night, palette: { ...night.palette, base05: 'ABCDEF' } }]
        });
        expect(parsed.dark).toBe('custom-midnight-ink');
        expect(parsed.custom[0].palette.base05).toBe('#abcdef');
        expect(schemeCatalog(parsed.custom).at(-1)?.id).toBe(night.id);
        expect(storedThemeSettings(parsed)).toEqual(parsed);
    });

    test('reject invalid settings with the failing field', () => {
        const cases: [unknown, string][] = [
            [null, 'theme'],
            [{ light: 'github', dark: 'github-dark', custom: 'x' }, 'custom'],
            [{ light: 'github-dark', dark: 'github-dark' }, 'light'],
            [{ light: 'github', dark: 'github' }, 'dark'],
            [{ light: 'github', dark: 'nope' }, 'dark'],
            [
                {
                    light: 'github',
                    dark: 'github-dark',
                    custom: Array.from({ length: 13 }, (_, index) =>
                        custom(`T${index}`, 'dark', night.palette)
                    )
                },
                'custom'
            ],
            [
                { light: 'github', dark: 'github-dark', custom: [{ ...night, name: '' }] },
                'custom.0.name'
            ],
            [
                { light: 'github', dark: 'github-dark', custom: [{ ...night, mode: 'dim' }] },
                'custom.0.mode'
            ],
            [
                { light: 'github', dark: 'github-dark', custom: [{ ...night, id: 'nord' }] },
                'custom.0.id'
            ],
            [
                {
                    light: 'github',
                    dark: 'github-dark',
                    custom: [{ ...night, palette: { base00: 'red' } }]
                },
                'custom.0.palette.base00'
            ],
            [{ light: 'github', dark: 'github-dark', custom: [night, night] }, 'custom.1.name']
        ];
        for (const [input, field] of cases) {
            let error: unknown;
            try {
                parseThemeSettings(input);
            } catch (caught) {
                error = caught;
            }
            expect(error).toBeInstanceOf(ThemeSettingsError);
            expect((error as ThemeSettingsError).field).toBe(field);
        }
        expect(storedThemeSettings({ light: 'nope' })).toEqual(THEME_DEFAULT);
    });

    test('custom CSS holds only validated colors and custom IDs', () => {
        const css = customSchemeCss([night, { ...night, id: 'github' }]);
        expect(css.startsWith(`[data-scheme='${night.id}']{--base00:#101018;`)).toBe(true);
        expect(css).toContain('--scheme-fg:');
        expect(css).not.toContain("'github'");
        expect(() =>
            customSchemeCss([{ ...night, palette: { ...night.palette, base00: 'red;}body{' } }])
        ).toThrow(ThemeSettingsError);
    });

    test('names become custom IDs', () => {
        expect(customSchemeId('  Rosé Night!! ')).toBe('custom-rose-night');
        expect(customSchemeId('***')).toBe('custom-theme');
        expect(customSchemeId('x'.repeat(80)).length).toBeLessThanOrEqual(40);
    });
});

describe('base16 YAML', () => {
    test('reads the tinted-theming and flat formats', () => {
        const modern = parseBase16Yaml(`system: "base16"
name: "Ayu Dark"
variant: "dark"
palette:
  base00: "#0b0e14"
  base0D: "#59C2FF"`);
        expect(modern).toEqual({
            name: 'Ayu Dark',
            mode: 'dark',
            palette: { base00: '#0b0e14', base0D: '#59c2ff' }
        });
        const legacy = parseBase16Yaml(
            'scheme: "Old"\nbase00: "282828" # bg\nbase05: d5c4a1\nbase07: zz'
        );
        expect(legacy).toEqual({ name: 'Old', palette: { base00: '#282828', base05: '#d5c4a1' } });
        expect(parseBase16Yaml('variant: dim\n- list')).toEqual({ palette: {} });
    });
});

describe('contrast fallback', () => {
    test('a mid-grey palette falls back to the extreme no surface can beat', () => {
        const roles = schemeRoles({ ...palette('#808080'), base00: '#737373', base01: '#858585' });
        expect(roles.fg).toBe('#ffffff');
    });

    test('danger labels fall back to the best candidate when none is readable on both fills', () => {
        const roles = schemeRoles({
            base00: '#000000',
            base01: '#000000',
            base02: '#d84819',
            base03: '#3fdd91',
            base04: '#986a2c',
            base05: '#2e104a',
            base06: '#228ebb',
            base07: '#44abf5',
            base08: '#d107d9',
            base09: '#8ecc0a',
            base0A: '#210712',
            base0B: '#358ed7',
            base0C: '#a21d4a',
            base0D: '#5b6671',
            base0E: '#e8abd7',
            base0F: '#36848e'
        });
        expect(roles['on-danger']).toMatch(/^#[0-9a-f]{6}$/);
    });
});

// SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama
//
// SPDX-License-Identifier: MIT OR Apache-2.0

import { afterEach, describe, expect, test } from 'bun:test';
import { flushSync, mount, tick, unmount } from 'svelte';
import { highlightCode } from '../packages/editor/src/highlight.ts';
import { docSegments } from '../packages/editor/src/language.ts';

const CodeEditor = (
    (await import('../packages/editor/src/CodeEditor.svelte')) as { default: never }
).default;
const EditorAssist = (
    (await import('../packages/editor/src/EditorAssist.svelte')) as { default: never }
).default;
const ThemeSelect = (
    (await import('../packages/ui/src/components/filter/ThemeSelect.svelte')) as { default: never }
).default;
const mounted: object[] = [];

afterEach(() => {
    for (const instance of mounted.splice(0)) void unmount(instance);
    document.body.innerHTML = '';
});

describe('highlightCode', () => {
    test('highlights Mermaid diagrams, keywords, arrows, strings and comments', () => {
        const html = highlightCode(
            '%%{init: {"theme": "dark"}}%%\nsankey-beta\nflowchart LR\n  %% a note\n  box["Box"] -->|go| B\n  B -.-> C\n  subgraph S\n  end',
            'mermaid'
        );
        expect(html).toContain('<span class="hljs-meta">%%{init');
        expect(html).toContain('<span class="hljs-built_in">sankey-beta</span>');
        expect(html).toContain('<span class="hljs-built_in">flowchart</span>');
        expect(html).toContain('<span class="hljs-literal">LR</span>');
        expect(html).toContain('<span class="hljs-comment">%% a note</span>');
        expect(html).toContain('<span class="hljs-string">&quot;Box&quot;</span>');
        expect(html).toContain('<span class="hljs-operator">--&gt;|go|</span>');
        expect(html).toContain('<span class="hljs-operator">-.-&gt;</span>');
        expect(html).toContain('<span class="hljs-keyword">subgraph</span>');
        expect(html).not.toContain('b<span class="hljs-operator">');
    });

    test('escapes languages it does not know and highlights known ones', () => {
        expect(highlightCode('<a & b>', 'nope')).toBe('&lt;a &amp; b&gt;');
        expect(highlightCode('<p>x</p>', 'xml')).toContain('hljs-tag');
        expect(highlightCode(':::note\nx\n:::', 'mdrs')).toContain('<span');
    });
});

describe('CodeEditor', () => {
    function render(props: Record<string, unknown>) {
        const target = document.createElement('div');
        document.body.append(target);
        mounted.push(mount(CodeEditor, { target, props: props as never }));
        flushSync();
        return {
            target,
            area: target.querySelector('textarea')!,
            lines: () => target.querySelectorAll('.editor-code-line').length,
            numbers: () =>
                [...target.querySelectorAll('.editor-gutter-num')].map(node => node.textContent)
        };
    }

    function key(area: HTMLTextAreaElement, init: KeyboardEventInit) {
        const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
        area.dispatchEvent(event);
        flushSync();
        return event;
    }

    test('shows highlighted lines, the active line and a status bar, and indents with Tab', async () => {
        const ui = render({
            value: 'flowchart LR\n  A --> B\n',
            language: 'mermaid',
            label: 'Mermaid'
        });
        expect(ui.area.getAttribute('aria-label')).toBe('Mermaid');
        expect(ui.area.getAttribute('aria-autocomplete')).toBeNull();
        expect(ui.lines()).toBe(3);
        expect(ui.numbers()).toEqual(['1', '2', '3']);
        expect(ui.target.querySelector('code')?.className).toContain('language-mermaid');
        expect(ui.target.querySelector('.hljs-built_in')?.textContent).toBe('flowchart');
        expect(
            ui.target.querySelector('.editor-code-line-active .editor-gutter-num')?.textContent
        ).toBe('1');
        expect(ui.target.querySelector('.editor-status-bar')?.textContent).toContain('Ln 1, Col 1');
        expect(ui.target.textContent).not.toContain('Outline');
        ui.area.setSelectionRange(0, 0);
        expect(key(ui.area, { key: 'Tab' }).defaultPrevented).toBe(true);
        await tick();
        expect(ui.area.value).toMatch(/^\s+flowchart/);
        expect(key(ui.area, { key: 'Tab', shiftKey: true }).defaultPrevented).toBe(false);
        ui.area.value = 'graph TD';
        ui.area.dispatchEvent(new Event('input', { bubbles: true }));
        flushSync();
        expect(ui.lines()).toBe(1);
    });

    test('assists MDRS with problems and the outline', async () => {
        const ui = render({ value: ':::callout\nbody\n:::', language: 'mdrs', label: 'MDRS' });
        expect(ui.area.getAttribute('aria-autocomplete')).toBe('list');
        await new Promise(resolve => setTimeout(resolve, 350));
        flushSync();
        const status = ui.target.querySelector('.editor-status-bar')!;
        expect(status.textContent).toContain('Outline');
        expect(
            status.querySelector('[aria-label^="Problems"]')?.getAttribute('aria-label')
        ).toContain('1');
        status.querySelector<HTMLElement>('button[aria-label^="Problems"]')!.click();
        await new Promise(resolve => setTimeout(resolve, 0));
        flushSync();
        [...document.querySelectorAll<HTMLElement>('[role="dialog"] li button')].at(-1)!.click();
        await new Promise(resolve => setTimeout(resolve, 0));
        flushSync();
        expect(ui.target.querySelector('.editor-status-bar')?.textContent).toContain('Ln 1, Col 1');
        expect(document.activeElement).toBe(ui.area);
        expect(status.querySelector('.bi-markdown-fill')).toBeNull();
        status.querySelector<HTMLElement>('button[aria-label="Outline"]')!.click();
        await new Promise(resolve => setTimeout(resolve, 0));
        flushSync();
        expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    });

    test('read-only editors keep their text, skip assist and can hide numbers and status', () => {
        const ui = render({
            value: '<svg></svg>',
            language: 'mdrs',
            label: 'SVG',
            readonly: true,
            wrap: true,
            class: 'extra'
        });
        expect(ui.area.readOnly).toBe(true);
        expect(ui.area.getAttribute('aria-autocomplete')).toBeNull();
        expect(ui.target.querySelector('.code-editor')?.className).toContain('extra');
        expect(ui.target.querySelector('pre')?.className).toContain('whitespace-pre-wrap');
        expect(key(ui.area, { key: 'Tab' }).defaultPrevented).toBe(false);
        const bare = render({ language: 'css', label: 'CSS', lineNumbers: false, status: false });
        expect(bare.lines()).toBe(1);
        expect(bare.numbers()).toEqual([]);
        expect(bare.target.querySelector('.editor-status-bar')).toBeNull();
    });
});

describe('assist documentation', () => {
    test('splits Markdown into text, inline code and safe links', () => {
        expect(docSegments('Use `:::note` here. [Docs](https://example.com/x)!')).toEqual([
            { kind: 'text', text: 'Use ' },
            { kind: 'code', text: ':::note' },
            { kind: 'text', text: ' here. ' },
            { kind: 'link', text: 'Docs', href: 'https://example.com/x' },
            { kind: 'text', text: '!' }
        ]);
        expect(docSegments('[bad](javascript:alert(1))')).toEqual([
            { kind: 'text', text: '[bad](javascript:alert(1))' }
        ]);
        expect(docSegments('')).toEqual([]);
    });

    test('renders links in suggestions and hover info and keeps the editor focused', () => {
        const target = document.createElement('div');
        document.body.append(target);
        const accepted: unknown[] = [];
        mounted.push(
            mount(EditorAssist, {
                target,
                props: {
                    id: 'a',
                    suggestions: [
                        {
                            label: ':::note',
                            detail: 'MDRS',
                            documentation: 'A `note`. [Docs](https://example.com)'
                        }
                    ],
                    selected: 0,
                    info: '',
                    style: '',
                    onaccept: (item: unknown) => accepted.push(item)
                } as never
            })
        );
        flushSync();
        const link = target.querySelector<HTMLAnchorElement>('a[href="https://example.com"]')!;
        expect(link.target).toBe('_blank');
        expect(link.rel).toBe('noopener noreferrer');
        expect(target.querySelector('p code')?.textContent).toBe('note');
        const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        link.dispatchEvent(down);
        expect(down.defaultPrevented).toBe(true);
        target
            .querySelector('[role="option"]')!
            .dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
        expect(accepted.length).toBe(1);
        const hover = document.createElement('div');
        document.body.append(hover);
        mounted.push(
            mount(EditorAssist, {
                target: hover,
                props: {
                    id: 'b',
                    suggestions: [],
                    selected: 0,
                    info: 'See [Docs](https://example.com/y)',
                    style: '',
                    onaccept() {}
                } as never
            })
        );
        flushSync();
        const tip = hover.querySelector('[role="tooltip"]')!;
        expect(tip.querySelector('a')?.getAttribute('href')).toBe('https://example.com/y');
        const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        tip.querySelector('a')!.dispatchEvent(press);
        expect(press.defaultPrevented).toBe(true);
    });

    test('the ghost theme button uses a quiet hover', () => {
        const target = document.createElement('div');
        document.body.append(target);
        mounted.push(mount(ThemeSelect, { target, props: { variant: 'ghost' } as never }));
        flushSync();
        expect(target.querySelector('button')?.className).toContain('hover:bg-surface-hover');
        expect(target.querySelector('button')?.className).not.toContain('border-line-subtle');
    });
});

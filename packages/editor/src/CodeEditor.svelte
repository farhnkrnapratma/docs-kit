<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import { onMount } from 'svelte';
    import type { Attachment } from 'svelte/attachments';
    import { applyCodeThemeVariables } from '@mdrs/dom/codeBlocks.ts';
    import { cn } from '@farhnkrnapratma/docs-ui/utils/cn.ts';
    import { themeStore } from '@farhnkrnapratma/docs-ui/stores/themeStore.svelte.ts';
    import EditorCodeArea from './EditorCodeArea.svelte';
    import EditorStatusBar from './EditorStatusBar.svelte';
    import { outline as documentOutline, type OutlineEntry } from './language';
    import { EditorPreferences } from './preferences.svelte';
    import { editorProblems, problemLines, type EditorProblem } from './problems';
    import { languageState, loadLanguage } from './languageState.svelte';

    interface Props {
        value?: string;
        language: string;
        label: string;
        readonly?: boolean;
        wrap?: boolean;
        lineNumbers?: boolean;
        status?: boolean;
        placeholder?: string;
        class?: string;
    }

    let {
        value = $bindable(''),
        language,
        label,
        readonly = false,
        wrap,
        lineNumbers,
        status = true,
        placeholder = '',
        class: className = ''
    }: Props = $props();

    const preferences = new EditorPreferences();
    onMount(() => {
        preferences.load();
        if (wrap !== undefined) preferences.lineWrapMode = wrap ? 'soft' : 'none';
        if (lineNumbers !== undefined) preferences.showLineNumbers = lineNumbers;
        if (language === 'mdrs')
            loadLanguage().catch(console.error);
    });

    let cursor = $state({ line: 1, column: 1 });
    let codeArea = $state<ReturnType<typeof EditorCodeArea> | null>(null);
    let problems = $state<EditorProblem[]>([]);
    let outline = $state<OutlineEntry[]>([]);

    const theme = $derived<'light' | 'dark'>(themeStore.isDark ? 'dark' : 'light');
    const lineEnding = $derived<'LF' | 'CRLF'>(value.includes('\r\n') ? 'CRLF' : 'LF');
    const linesWithProblems = $derived(problemLines(problems));

    $effect(() => {
        if (language !== 'mdrs' || !languageState.ready) return;
        const content = value;
        const timer = setTimeout(() => {
            problems = editorProblems(content);
            outline = documentOutline(content);
        }, 300);
        return () => clearTimeout(timer);
    });

    const codeTheme: Attachment<HTMLSpanElement> = probe => {
        const shell = probe.parentElement;
        const current = theme;
        if (shell && current) applyCodeThemeVariables(shell, probe);
    };
</script>

<div
    data-code-theme={theme}
    class={cn('code-editor editor-shell relative flex min-h-0 flex-1 flex-col', className)}>
    <span
        {@attach codeTheme}
        class="editor-theme-probe hljs"
        aria-hidden="true"></span>
    <div class="editor-surface min-h-0 flex-1 overflow-auto font-mono">
        <EditorCodeArea
            bind:this={codeArea}
            bind:value
            bind:cursor
            {language}
            {label}
            {readonly}
            {preferences}
            {theme}
            {placeholder}
            minHeight="100%"
            problemLines={linesWithProblems} />
    </div>
    {#if status}
        <EditorStatusBar
            {preferences}
            line={cursor.line}
            column={cursor.column}
            {lineEnding}
            {problems}
            {outline}
            showAutosave={false}
            insights={language === 'mdrs'}
            stickyClass="bottom-0"
            onGoTo={position => codeArea?.goTo(position)} />
    {/if}
</div>

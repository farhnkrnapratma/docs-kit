<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import type { Snippet } from 'svelte';
    import { SlidersHorizontal } from '@lucide/svelte';
    import Button from '../components/Button.svelte';
    import Dropdown from '../components/Dropdown.svelte';
    import AccessibilitySelect from '../components/filter/AccessibilitySelect.svelte';
    import ThemeSelect from '../components/filter/ThemeSelect.svelte';
    import { themeStore } from '../stores/themeStore.svelte';
    import { cn } from '../utils/cn';
    import { clampSplit } from './navigation';

    interface Props {
        brand: Snippet;
        title?: string;
        homeLabel?: string;
        options?: Snippet;
        actions?: Snippet;
        source: Snippet;
        output: Snippet;
        sourceActions?: Snippet;
        outputActions?: Snippet;
        status?: Snippet;
        sourceLabel?: string;
        outputLabel?: string;
        storageKey?: string;
        class?: string;
    }

    let {
        brand,
        title = 'Playground',
        homeLabel = 'Home',
        options,
        actions,
        source,
        output,
        sourceActions,
        outputActions,
        status,
        sourceLabel = 'Source',
        outputLabel = 'Output',
        storageKey = 'playground:split',
        class: className = ''
    }: Props = $props();

    const STEP = 0.05;
    const id = $props.id();
    let split = $state(read());
    let view = $state<'source' | 'output'>('source');
    let columns = $state<HTMLElement | null>(null);
    let drag: { pointer: number; x: number; split: number; width: number } | undefined;

    function read() {
        try {
            return clampSplit(Number(localStorage.getItem(storageKey) ?? 0.5));
        } catch {
            return 0.5;
        }
    }

    function set(next: number) {
        split = clampSplit(next);
        try {
            localStorage.setItem(storageKey, String(split));
        } catch {
            return;
        }
    }

    function onKeydown(event: KeyboardEvent) {
        const moves: Record<string, number> = {
            ArrowLeft: split - STEP,
            ArrowRight: split + STEP,
            Home: 0,
            End: 1
        };
        if (!(event.key in moves)) return;
        event.preventDefault();
        set(moves[event.key]);
    }

    function onPointerDown(event: PointerEvent) {
        if (event.button !== 0 || !columns) return;
        event.preventDefault();
        const handle = event.currentTarget as HTMLElement;
        handle.setPointerCapture?.(event.pointerId);
        drag = {
            pointer: event.pointerId,
            x: event.clientX,
            split,
            width: columns.getBoundingClientRect().width
        };
    }

    function onPointerMove(event: PointerEvent) {
        if (!drag || event.pointerId !== drag.pointer || !drag.width) return;
        set(drag.split + (event.clientX - drag.x) / drag.width);
    }

    function onPointerEnd() {
        drag = undefined;
    }

    function onTabKeydown(event: KeyboardEvent) {
        const next: Record<string, 'source' | 'output'> = {
            ArrowLeft: view === 'source' ? 'output' : 'source',
            ArrowRight: view === 'source' ? 'output' : 'source',
            Home: 'source',
            End: 'output'
        };
        if (!(event.key in next)) return;
        event.preventDefault();
        view = next[event.key];
        document.getElementById(`${id}-${view}-tab`)?.focus();
    }

    const tab = (name: 'source' | 'output') =>
        cn(
            'flex-1 rounded-sm px-3 py-1 text-xs font-medium',
            view === name ? 'bg-accent-strong text-on-accent' : 'text-fg-secondary'
        );
</script>

{#snippet paneHeader(label: string, paneActions?: Snippet)}
    <div
        class={cn(
            'h-9 shrink-0 items-center gap-2 border-b border-line-subtle bg-surface px-3 font-sans',
            paneActions ? 'flex' : 'hidden md:flex'
        )}>
        <h2 class="hidden text-xxs font-semibold tracking-wide text-fg-muted uppercase md:block">{label}</h2>
        <div class="ml-auto flex items-center gap-1">{@render paneActions?.()}</div>
    </div>
{/snippet}

<div class={cn('playground-shell flex h-dvh flex-col bg-canvas text-fg', className)}>
    <header
        class="flex h-14 shrink-0 items-center gap-2 border-b border-line-subtle bg-surface px-3 font-sans sm:gap-3 sm:px-4">
        <Button
            href="/"
            type="ghost"
            size="sm"
            aria-label={homeLabel}
            class="shrink-0 gap-2 px-1 text-base font-semibold text-fg!">
            {@render brand()}
        </Button>
        <span
            aria-hidden="true"
            class="hidden h-5 w-px bg-line-subtle sm:block"></span>
        <h1 class="hidden shrink-0 text-sm font-medium text-fg-secondary sm:block">{title}</h1>
        <div class="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            {#if options}
                <Dropdown
                    ariaLabel="Options"
                    placement="bottom-end">
                    {#snippet trigger({ isOpen, toggle })}
                        <Button
                            type="outline"
                            size="sm"
                            onclick={toggle}
                            aria-haspopup="dialog"
                            aria-expanded={isOpen}
                            class="gap-1.5">
                            {#snippet leading()}<SlidersHorizontal class="size-4" />{/snippet}
                            <span class="hidden sm:inline">Options</span>
                            <span class="sr-only sm:hidden">Options</span>
                        </Button>
                    {/snippet}
                    <div class="flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3 text-sm">
                        {@render options()}
                    </div>
                </Dropdown>
            {/if}
            {@render actions?.()}
            <ThemeSelect
                theme={themeStore.current}
                onThemeChange={themeStore.apply} />
            <AccessibilitySelect />
        </div>
    </header>
    <main
        id="main"
        class="flex min-h-0 flex-1 flex-col">
    <div
        role="tablist"
        aria-label="Playground views"
        tabindex="-1"
        onkeydown={onTabKeydown}
        class="m-2 flex shrink-0 rounded-md border border-line-subtle p-0.5 md:hidden">
        <button
            type="button"
            role="tab"
            id="{id}-source-tab"
            aria-controls="{id}-source"
            aria-selected={view === 'source'}
            tabindex={view === 'source' ? 0 : -1}
            class={tab('source')}
            onclick={() => (view = 'source')}>{sourceLabel}</button>
        <button
            type="button"
            role="tab"
            id="{id}-output-tab"
            aria-controls="{id}-output"
            aria-selected={view === 'output'}
            tabindex={view === 'output' ? 0 : -1}
            class={tab('output')}
            onclick={() => (view = 'output')}>{outputLabel}</button>
    </div>
    <div
        bind:this={columns}
        class="playground-columns flex min-h-0 flex-1 flex-col md:grid md:grid-rows-[minmax(0,1fr)_auto]"
        style:grid-template-columns="minmax(180px, {split}fr) 6px minmax(180px, {1 - split}fr)">
        <div
            id="{id}-source"
            role="tabpanel"
            aria-labelledby="{id}-source-tab"
            class={cn('min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:col-start-1 md:row-span-2 md:row-start-1 md:flex', view === 'source' ? 'flex' : 'hidden')}>
            {@render paneHeader(sourceLabel, sourceActions)}
            <div class="flex min-h-0 flex-1 flex-col">{@render source()}</div>
        </div>
        <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
        <div
            role="separator"
            tabindex="0"
            aria-orientation="vertical"
            aria-label="Resize {sourceLabel} and {outputLabel}"
            aria-valuemin={20}
            aria-valuemax={80}
            aria-valuenow={Math.round(split * 100)}
            aria-valuetext="{Math.round(split * 100)}% {sourceLabel}, {100 - Math.round(split * 100)}% {outputLabel}"
            class="relative hidden cursor-col-resize md:col-start-2 md:row-span-2 md:row-start-1 bg-canvas transition-colors after:absolute after:inset-y-0 after:left-1/2 after:w-px after:-translate-x-1/2 after:bg-line-strong hover:after:w-0.5 hover:after:bg-accent focus-visible:after:w-0.5 focus-visible:after:bg-accent focus-visible:outline-none md:block"
            onkeydown={onKeydown}
            ondblclick={() => set(0.5)}
            onpointerdown={onPointerDown}
            onpointermove={onPointerMove}
            onpointerup={onPointerEnd}
            onpointercancel={onPointerEnd}>
        </div>
        <div
            id="{id}-output"
            role="tabpanel"
            aria-labelledby="{id}-output-tab"
            class={cn('min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:col-start-3 md:row-start-1 md:flex', view === 'output' ? 'flex' : 'hidden')}>
            {@render paneHeader(outputLabel, outputActions)}
            <div class="flex min-h-0 flex-1 flex-col">{@render output()}</div>
        </div>
        {#if status}
            <div
                role="status"
                class="playground-status flex min-h-8 shrink-0 flex-wrap items-center gap-x-3 border-t px-3 font-mono text-xxs select-none sm:px-4 md:col-start-3 md:row-start-2">
                {@render status()}
            </div>
        {/if}
    </div>
    </main>
</div>

<style>
    .playground-status {
        background-color: color-mix(in srgb, var(--base00) 96%, var(--scheme-fg));
        border-color: color-mix(in srgb, var(--scheme-fg) 18%, var(--base00));
        color: color-mix(in srgb, var(--scheme-fg) 80%, var(--base00));
    }
</style>

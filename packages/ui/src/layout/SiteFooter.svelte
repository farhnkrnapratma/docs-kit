<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import type { Snippet } from 'svelte';
    import Button from '../components/Button.svelte';
    import AccessibilitySelect from '../components/filter/AccessibilitySelect.svelte';
    import ThemeSelect from '../components/filter/ThemeSelect.svelte';
    import { themeStore } from '../stores/themeStore.svelte';
    import { cn } from '../utils/cn';
    import type { NavGroup } from './navigation';

    interface Props {
        groups?: NavGroup[];
        brand?: Snippet;
        homeLabel?: string;
        children?: Snippet;
        class?: string;
    }

    let {
        groups = [],
        brand,
        homeLabel = 'Home',
        children,
        class: className = ''
    }: Props = $props();

    const visibleGroups = $derived(groups.filter(group => group.links.length > 0));
    const headingId = $props.id();
</script>

<footer
    class={cn(
        'site-footer relative z-10 mx-auto mt-auto w-full font-sans text-xs leading-normal text-fg-muted',
        className
    )}>
    <div class="rounded-md glass-card p-3.5 sm:p-6">
        <div class="flex flex-col gap-5 sm:gap-6">
            {#if visibleGroups.length}
                <div class="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4 sm:gap-6">
                    {#each visibleGroups as group, index (group.label)}
                        <nav
                            aria-labelledby="{headingId}-{index}"
                            class="flex min-w-0 flex-col gap-2">
                            <h2
                                id="{headingId}-{index}"
                                class="text-xs font-semibold text-fg">
                                {group.label}
                            </h2>
                            <ul class="flex flex-col gap-2 text-fg-secondary">
                                {#each group.links as link (link.href)}
                                    <li>
                                        <a
                                            href={link.href}
                                            target={link.external ? '_blank' : undefined}
                                            rel={link.external ? 'noopener noreferrer' : undefined}
                                            class="relative inline-flex shrink-0 items-center rounded-xs transition-colors hover:text-fg-accent focus-visible:text-fg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring">
                                            {link.label}
                                        </a>
                                    </li>
                                {/each}
                            </ul>
                        </nav>
                    {/each}
                </div>
            {/if}
            <div
                class={cn(
                    'flex flex-col gap-3 sm:gap-4',
                    visibleGroups.length && 'border-t border-line-subtle pt-4 sm:pt-5'
                )}>
                <div
                    class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    {#if brand}
                        <Button
                            href="/"
                            type="ghost"
                            size="sm"
                            aria-label={homeLabel}
                            class="-ml-1 w-fit shrink-0 gap-2 px-1 text-base font-semibold text-fg!">
                            {@render brand()}
                        </Button>
                    {/if}
                    <div class="flex shrink-0 items-center gap-1.5 sm:ml-auto sm:gap-2">
                        <ThemeSelect
                            theme={themeStore.current}
                            onThemeChange={themeStore.apply}
                            dropdownDirection="up" />
                        <AccessibilitySelect dropdownDirection="up" />
                    </div>
                </div>
                {#if children}
                    <div class="text-xs font-medium text-fg-muted">{@render children()}</div>
                {/if}
            </div>
        </div>
    </div>
</footer>

<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import type { Snippet } from 'svelte';
    import { Menu } from '@lucide/svelte';
    import Button from '../components/Button.svelte';
    import NavMenu from '../components/NavMenu.svelte';
    import AccessibilitySelect from '../components/filter/AccessibilitySelect.svelte';
    import ThemeSelect from '../components/filter/ThemeSelect.svelte';
    import { themeStore } from '../stores/themeStore.svelte';
    import { cn } from '../utils/cn';
    import { isCurrentPath, type NavLink } from './navigation';

    interface Props {
        brand: Snippet;
        homeLabel?: string;
        links?: NavLink[];
        current?: string;
        actions?: Snippet;
        class?: string;
    }

    let {
        brand,
        homeLabel = 'Home',
        links = [],
        current = '',
        actions,
        class: className = ''
    }: Props = $props();

    const menuGroups = $derived([
        {
            label: 'Pages',
            items: links.map(link => ({
                label: link.label,
                href: link.href,
                external: link.external,
                current: isCurrentPath(link.href, current)
            }))
        }
    ]);
</script>

<header
    class={cn(
        'site-header sticky top-0 z-40 border-b border-line-subtle bg-surface font-sans text-fg',
        className
    )}>
    <div class="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
        <Button
            href="/"
            type="ghost"
            size="sm"
            aria-label={homeLabel}
            class="shrink-0 gap-2 px-1 text-base font-semibold text-fg!">
            {@render brand()}
        </Button>
        <nav
            aria-label="Main"
            class="hidden items-center gap-0.5 md:flex">
            {#each links as link (link.href)}
                {const active = $derived(isCurrentPath(link.href, current))}
                <Button
                    href={link.href}
                    type="ghost"
                    size="sm"
                    aria-current={active ? 'page' : undefined}
                    target={link.external ? '_blank' : undefined}
                    rel={link.external ? 'noopener noreferrer' : undefined}
                    class={cn(
                        'px-2 text-sm font-medium',
                        active ? 'text-fg!' : 'text-fg-muted! hover:text-fg!'
                    )}>
                    {link.label}
                </Button>
            {/each}
        </nav>
        <div class="ml-auto flex items-center gap-1.5 sm:gap-2">
            {@render actions?.()}
            <ThemeSelect
                theme={themeStore.current}
                onThemeChange={themeStore.apply} />
            <AccessibilitySelect />
            {#if links.length}
                <NavMenu
                    label="Menu"
                    groups={menuGroups}
                    placement="bottom-end"
                    triggerIcon={Menu}
                    class="md:hidden" />
            {/if}
        </div>
    </div>
</header>

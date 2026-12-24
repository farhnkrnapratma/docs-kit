<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import DocsLayout from '@farhnkrnapratma/docs-ui/layout/DocsLayout.svelte';
    import Article from '../../lib/Article.svelte';
    import { neighbours, pageTitle, site } from '../../lib/site.ts';
    import type { DocPage } from '../../../load.ts';

    let { data }: { data: { page: DocPage } } = $props();

    const around = $derived(neighbours(data.page.route));
    const updated = $derived(
        data.page.lastUpdated
            ? new Date(data.page.lastUpdated).toLocaleDateString('en', { dateStyle: 'long' })
            : ''
    );
</script>

<svelte:head>
    <title>{pageTitle(data.page.title)}</title>
    {#if data.page.description}
        <meta
            name="description"
            content={data.page.description} />
    {/if}
    <link
        rel="canonical"
        href="{site.url}{data.page.route}" />
</svelte:head>

<DocsLayout
    nav={site.nav}
    current={data.page.route}
    headings={data.page.headings}>
    <header class="mb-6 border-b border-border pb-4">
        <h1 class="text-3xl font-semibold text-fg">{data.page.title}</h1>
        {#if data.page.description}
            <p class="mt-2 text-fg-secondary">{data.page.description}</p>
        {/if}
        <p class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-fg-muted">
            {#if updated}<span>Last updated {updated}</span>{/if}
            <a
                class="text-fg-accent hover:underline"
                href={data.page.editUrl}>Edit on GitHub</a>
            <a
                class="text-fg-accent hover:underline"
                href={data.page.sourceUrl}>View source</a>
        </p>
    </header>
    <Article html={data.page.html} />
    {#if around.previous || around.next}
        <nav
            aria-label="Pages"
            class="mt-10 flex justify-between gap-4 border-t border-border pt-4 text-sm">
            {#if around.previous}
                <a
                    class="text-fg-accent hover:underline"
                    href={around.previous.href}>← {around.previous.label}</a>
            {:else}<span></span>{/if}
            {#if around.next}
                <a
                    class="text-fg-accent hover:underline"
                    href={around.next.href}>{around.next.label} →</a>
            {/if}
        </nav>
    {/if}
</DocsLayout>

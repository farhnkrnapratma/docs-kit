<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import 'docs-kit:styles';
    import SkipLink from '@farhnkrnapratma/docs-ui/components/SkipLink.svelte';
    import ThemeHead from '@farhnkrnapratma/docs-ui/components/ThemeHead.svelte';
    import SiteFooter from '@farhnkrnapratma/docs-ui/layout/SiteFooter.svelte';
    import SiteHeader from '@farhnkrnapratma/docs-ui/layout/SiteHeader.svelte';
    import { a11yStore } from '@farhnkrnapratma/docs-ui/stores/a11yStore.svelte.ts';
    import { themeStore } from '@farhnkrnapratma/docs-ui/stores/themeStore.svelte.ts';
    import { page } from '$app/state';
    import { onMount } from 'svelte';
    import { site } from '../lib/site.ts';

    let { children } = $props();

    onMount(() => {
        const stopTheme = themeStore.init();
        const stopA11y = a11yStore.init();
        return () => {
            stopTheme?.();
            stopA11y?.();
        };
    });
</script>

<ThemeHead />
<SkipLink />
<div class="flex min-h-dvh flex-col">
    <SiteHeader
        homeLabel="{site.title} home"
        links={site.navbar}
        current={page.url.pathname}>
        {#snippet brand()}<span class="font-semibold">{site.title}</span>{/snippet}
    </SiteHeader>
    <div class="flex-1">
        {@render children()}
    </div>
    <div class="mx-auto w-full max-w-7xl px-3 pb-6 sm:px-6">
        <SiteFooter
            homeLabel="{site.title} home"
            groups={site.footer}>
            {#snippet brand()}<span class="font-semibold">{site.title}</span>{/snippet}
            {site.license}
        </SiteFooter>
    </div>
</div>

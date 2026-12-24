<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import { page } from '$app/state';
    import { pageTitle } from '../lib/site.ts';
</script>

<svelte:head>
    <title>{pageTitle(`${page.status}`)}</title>
</svelte:head>

<main
    id="main"
    class="mx-auto max-w-3xl px-4 py-16">
    <h1 class="text-3xl font-semibold">{page.status}</h1>
    <p class="mt-2 text-fg-secondary">{page.error?.message}</p>
    <p class="mt-6"><a
            class="text-fg-accent hover:underline"
            href="/">Back to the documentation</a></p>
</main>

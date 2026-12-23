<!--
SPDX-FileCopyrightText: 2026 Farhan Kurnia Pratama

SPDX-License-Identifier: MIT OR Apache-2.0
-->

<script lang="ts">
    import { enhanceHeadingAnchors, enhanceMarkdownContent } from '@mdrs/dom';
    import MdrsHtml from '@mdrs/dom/MdrsHtml.svelte';

    let { html }: { html: string } = $props();

    let article = $state<HTMLElement | null>(null);

    $effect(() => {
        void html;
        if (!article) return;
        void enhanceMarkdownContent({ container: article });
        return enhanceHeadingAnchors(article);
    });
</script>

<article
    bind:this={article}
    class="mdrs min-w-0">
    <MdrsHtml {html} />
</article>

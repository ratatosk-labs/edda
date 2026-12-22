<script lang="ts">
	import Left from '~icons/solar/arrow-left-linear';
	import Right from '~icons/solar/arrow-right-linear';
	import { pageToc } from '$lib/toc';

	let { data } = $props();
	let doc = $derived(data.doc);
	let toc = $derived(pageToc(doc.toc));
</script>

<svelte:head>
	<title>{doc.title} · ratatosk</title>
	{#if doc.summary}<meta name="description" content={doc.summary} />{/if}
</svelte:head>

<div class="xl:grid xl:grid-cols-[minmax(0,1fr)_12rem] xl:gap-12">
	<article class="max-w-[44rem] py-10 sm:py-14">
		<p class="text-sm text-ink-3">{doc.group}</p>
		<h1 class="mt-1 text-[2.1rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2.5rem]">{doc.title}</h1>
		{#if doc.summary}<p class="mt-3 font-serif text-[1.2rem] leading-relaxed text-ink-2">{doc.summary}</p>{/if}

		<div class="prose mt-10">{@html doc.html}</div>

		<nav class="mt-16 grid gap-3 border-t border-rule pt-6 sm:grid-cols-2" aria-label="Next and previous">
			{#if data.prev}
				<a href="/docs/{data.prev.slug}" class="group rounded-md py-2 text-ink-2 hover:text-ink">
					<span class="flex items-center gap-1 text-xs text-ink-3"><Left class="size-3.5" /> Previous</span>
					<span class="font-medium">{data.prev.title}</span>
				</a>
			{:else}<span></span>{/if}
			{#if data.next}
				<a href="/docs/{data.next.slug}" class="group rounded-md py-2 text-right text-ink-2 hover:text-ink">
					<span class="flex items-center justify-end gap-1 text-xs text-ink-3">Next <Right class="size-3.5" /></span>
					<span class="font-medium">{data.next.title}</span>
				</a>
			{/if}
		</nav>
	</article>

	{#if toc.length > 1}
		<aside class="hidden xl:block" aria-label="On this page">
			<div class="fixed top-15 bottom-0 w-[12rem] overflow-y-auto py-14">
			<h2 class="mb-3 text-xs font-medium tracking-wide text-ink-3 uppercase">On this page</h2>
			<ul class="space-y-1.5 text-sm">
				{#each toc as h}
					<li class={h.depth === 3 ? 'pl-3' : ''}><a href="#{h.id}" class="text-ink-2 hover:text-ink">{h.text}</a></li>
				{/each}
			</ul>
			</div>
		</aside>
	{/if}
</div>

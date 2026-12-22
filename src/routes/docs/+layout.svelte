<script lang="ts">
	import { page } from '$app/state';
	import { pageToc, type Heading } from '$lib/toc';
	import Menu from '~icons/solar/hamburger-menu-linear';
	import List from '~icons/solar/list-linear';
	import Down from '~icons/solar/alt-arrow-down-linear';

	let { data, children } = $props();
	// narrow windows: the docs list and the page's sections open from a bar that stays under the header
	let open = $state<'docs' | 'toc' | null>(null);
	const here = (slug: string) => page.url.pathname === `/docs/${slug}`;
	const toc = $derived(pageToc((page.data.doc?.toc as Heading[] | undefined) ?? []));
	$effect(() => {
		page.url.pathname;
		open = null;
	});
	const toggle = (which: 'docs' | 'toc') => (open = open === which ? null : which);
	// a picked link closes the menu (a section link changes only the hash)
	const picked = (e: MouseEvent) => (e.target as Element).closest('a') && (open = null);
</script>

{#snippet links()}
	{#each data.nav as g}
		<h2 class="mt-7 mb-2 text-xs font-medium tracking-wide text-ink-3 uppercase first:mt-0">{g.group}</h2>
		<ul class="space-y-0.5">
			{#each g.pages as p}
				<li>
					<a
						href="/docs/{p.slug}"
						aria-current={here(p.slug) ? 'page' : undefined}
						class="-ml-3 block border-l-2 py-1 pl-3 text-[0.95rem] {here(p.slug)
							? 'border-cap text-ink'
							: 'border-transparent text-ink-2 hover:text-ink'}">{p.title}</a
					>
				</li>
			{/each}
		</ul>
	{/each}
{/snippet}

<div class="mx-auto max-w-[76rem] px-5 lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12">
	<!-- fixed without left or right: it stays where its column puts it, and the footer scrolls in beside it -->
	<aside class="hidden lg:block" aria-label="Docs">
		<div class="fixed top-15 bottom-0 w-[13rem] overflow-y-auto py-10 pl-3">{@render links()}</div>
	</aside>

	<div class="min-w-0">
		<div
			class="sticky top-15 z-20 -mx-5 border-b border-rule bg-paper px-5 lg:mx-0 lg:px-0 xl:hidden {toc.length > 1
				? ''
				: 'lg:hidden'}"
		>
			<div class="flex items-center gap-6 py-3 text-sm">
				<button type="button" onclick={() => toggle('docs')} class="flex items-center gap-2 lg:hidden {open === 'docs' ? 'text-ink' : 'text-ink-2 hover:text-ink'}" aria-expanded={open === 'docs'}>
					<Menu class="size-4" /> All docs
				</button>
				{#if toc.length > 1}
					<button type="button" onclick={() => toggle('toc')} class="flex items-center gap-2 {open === 'toc' ? 'text-ink' : 'text-ink-2 hover:text-ink'}" aria-expanded={open === 'toc'}>
						<List class="size-4" /> On this page <Down class="size-3.5 transition-transform {open === 'toc' ? 'rotate-180' : ''}" />
					</button>
				{/if}
			</div>
			{#if open}
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<nav class="max-h-[calc(100dvh-9rem)] overflow-y-auto pt-1 pb-5 pl-3" aria-label={open === 'docs' ? 'Docs' : 'On this page'} onclick={picked}>
					{#if open === 'docs'}
						{@render links()}
					{:else}
						<ul class="space-y-1.5">
							{#each toc as h}
								<li class={h.depth === 3 ? 'pl-3' : ''}><a href="#{h.id}" class="text-[0.95rem] text-ink-2 hover:text-ink">{h.text}</a></li>
							{/each}
						</ul>
					{/if}
				</nav>
			{/if}
		</div>
		{@render children()}
	</div>
</div>

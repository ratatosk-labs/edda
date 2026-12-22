<script lang="ts">
	import { goto } from '$app/navigation';
	import Magnifer from '~icons/solar/magnifer-linear';
	import { find, loadIndex, palette, snippet, type Entry } from '$lib/search.svelte';

	let dialog: HTMLDialogElement;
	let input = $state<HTMLInputElement>();
	let list = $state<HTMLUListElement>();
	let query = $state('');
	let entries = $state<Entry[]>([]);
	let active = $state(0);

	const start: { title: string; url: string; hint: string }[] = [
		{ title: 'Install', url: '/docs/install', hint: 'Docker Compose, volumes, first sign-in' },
		{ title: 'Config reference', url: '/docs/reference', hint: 'every key, its default and its rules' },
		{ title: 'Examples', url: '/docs/examples', hint: 'whole config files to start from' },
		{ title: 'Quality profiles', url: '/docs/profiles', hint: 'TRaSH profiles and your own scores' },
		{ title: 'Secrets', url: '/docs/secrets', hint: 'the RATATOSK_* variables' }
	];
	const kinds = { page: 'Page', section: 'Section', key: 'Config key', example: 'Example' };

	let results = $derived(find(entries, query));
	let count = $derived(query.trim() ? results.length : start.length);

	$effect(() => {
		if (palette.open && !dialog.open) {
			dialog.showModal();
			loadIndex().then((e) => (entries = e));
			input?.select();
		} else if (!palette.open && dialog.open) dialog.close();
	});
	$effect(() => {
		query;
		active = 0;
	});
	$effect(() => {
		list?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
	});

	function go(url: string) {
		palette.open = false;
		goto(url);
	}

	function keys(e: KeyboardEvent) {
		if (e.key === 'ArrowDown' || (e.key === 'n' && e.ctrlKey)) {
			e.preventDefault();
			active = (active + 1) % Math.max(count, 1);
		} else if (e.key === 'ArrowUp' || (e.key === 'p' && e.ctrlKey)) {
			e.preventDefault();
			active = (active - 1 + count) % Math.max(count, 1);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			const url = query.trim() ? results[active]?.url : start[active]?.url;
			if (url) go(url);
		}
	}

	function global(e: KeyboardEvent) {
		const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable]');
		if ((e.key === 'k' && (e.ctrlKey || e.metaKey)) || (e.key === '/' && !typing && !palette.open)) {
			e.preventDefault();
			palette.open = !palette.open;
		}
	}

	// the matched words, marked; the text is escaped first
	function mark(text: string): string {
		const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
		const words = query
			.trim()
			.split(/\s+/)
			.filter(Boolean)
			.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'));
		return words.length ? safe.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>') : safe;
	}
</script>

<svelte:window onkeydown={global} />

<dialog
	bind:this={dialog}
	onclose={() => (palette.open = false)}
	onclick={(e) => e.target === dialog && (palette.open = false)}
	class="m-auto mt-[12vh] w-[min(40rem,calc(100vw-2rem))] max-w-none rounded-lg border border-rule bg-paper p-0 text-ink shadow-[0_24px_60px_-20px_rgb(0_0_0/0.35)] backdrop:bg-black/30 dark:backdrop:bg-black/60"
	aria-label="Search the docs"
>
	<div class="flex items-center gap-3 border-b border-rule px-4">
		<Magnifer class="size-[1.1rem] shrink-0 text-ink-3" />
		<input
			bind:this={input}
			bind:value={query}
			onkeydown={keys}
			class="h-13 w-full bg-transparent text-[1.02rem] outline-none placeholder:text-ink-3 focus-visible:outline-none"
			placeholder="Search the docs and config keys"
			spellcheck="false"
			autocomplete="off"
			role="combobox"
			aria-expanded="true"
			aria-controls="search-results"
			aria-activedescendant="search-{active}"
		/>
		<kbd class="hidden rounded-sm border border-rule px-1.5 py-0.5 font-mono text-[0.7rem] text-ink-3 sm:block">esc</kbd>
	</div>

	<ul bind:this={list} id="search-results" role="listbox" class="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
		{#if !query.trim()}
			<li class="px-3 pt-1 pb-2 text-xs font-medium tracking-wide text-ink-3 uppercase">Start here</li>
			{#each start as s, i}
				<li id="search-{i}" data-i={i} role="option" aria-selected={i === active}>
					<a
						href={s.url}
						onclick={(e) => (e.preventDefault(), go(s.url))}
						onmousemove={() => (active = i)}
						class="flex items-baseline justify-between gap-4 rounded-md px-3 py-2 {i === active ? 'bg-paper-2' : ''}"
					>
						<span class="font-medium">{s.title}</span>
						<span class="truncate text-sm text-ink-3">{s.hint}</span>
					</a>
				</li>
			{/each}
		{:else if results.length === 0}
			<li class="px-3 py-8 text-center text-ink-3">
				Nothing for “{query.trim()}”. Try a config key, like <code class="font-mono text-ink-2">rssInterval</code>.
			</li>
		{:else}
			{#each results as r, i (r.url + r.title)}
				<li id="search-{i}" data-i={i} role="option" aria-selected={i === active}>
					<a
						href={r.url}
						onclick={(e) => (e.preventDefault(), go(r.url))}
						onmousemove={() => (active = i)}
						class="block rounded-md px-3 py-2 {i === active ? 'bg-paper-2' : ''}"
					>
						<span class="flex items-baseline justify-between gap-4">
							<span class="truncate font-medium {r.kind === 'key' ? 'font-mono text-[0.92rem]' : ''}">{@html mark(r.title)}</span>
							<span class="shrink-0 text-xs text-ink-3">{kinds[r.kind]}{r.kind !== 'page' ? ` · ${r.page}` : ''}</span>
						</span>
						{#if r.text}
							<span class="mt-0.5 block truncate text-sm text-ink-2">{@html mark(snippet(r.text, query))}</span>
						{/if}
					</a>
				</li>
			{/each}
		{/if}
	</ul>

	<div class="flex gap-4 border-t border-rule px-4 py-2 text-xs text-ink-3">
		<span><kbd class="font-mono">↑↓</kbd> move</span>
		<span><kbd class="font-mono">↵</kbd> open</span>
		<span class="ml-auto"><kbd class="font-mono">/</kbd> or <kbd class="font-mono">Ctrl K</kbd> anywhere</span>
	</div>
</dialog>

<style>
	:global(dialog mark) {
		background: color-mix(in srgb, var(--cap) 22%, transparent);
		color: inherit;
		border-radius: 2px;
	}
</style>

<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import Logo from '$lib/components/Logo.svelte';
	import Search from '$lib/components/Search.svelte';
	import ThemeToggle from '$lib/components/ThemeToggle.svelte';
	import { palette } from '$lib/search.svelte';
	import { repos, site } from '$lib/site';
	import Magnifer from '~icons/solar/magnifer-linear';

	let { children } = $props();

	const nav = [
		{ href: '/docs/introduction', label: 'Docs', match: '/docs' },
		{ href: '/docs/examples', label: 'Examples', match: '/docs/examples' },
		{ href: repos[0].url, label: 'Source', match: '' }
	];
	const current = (match: string) =>
		match !== '' && page.url.pathname.startsWith(match) && !(match === '/docs' && page.url.pathname === '/docs/examples');

	// copy buttons on code blocks, wherever they are
	function copy(e: MouseEvent) {
		const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
		const code = btn?.closest('.code')?.querySelector('pre');
		if (!btn || !code) return;
		navigator.clipboard.writeText(code.innerText).then(() => {
			btn.textContent = 'Copied';
			setTimeout(() => (btn.textContent = 'Copy'), 1400);
		});
	}
</script>

<svelte:head>
	<meta name="description" content={site.description} />
	<meta property="og:site_name" content={site.name} />
	<meta property="og:image" content="{site.url}/og.png" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<svelte:document onclick={copy} />

<a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-paper focus:p-2">Skip to content</a>

<header class="sticky top-0 z-30 border-b border-rule bg-paper/90 backdrop-blur-sm">
	<div class="mx-auto flex h-15 max-w-[76rem] items-center gap-3 px-5 sm:gap-6">
		<a href="/" class="flex items-center gap-2.5 text-ink" aria-label="ratatosk, home">
			<Logo class="size-7" />
			<span class="text-[1.2rem] font-semibold tracking-[-0.015em]">ratatosk</span>
		</a>
		<nav class="flex items-center gap-1" aria-label="Main">
			{#each nav as n}
				<a
					href={n.href}
					class="rounded-md px-2.5 py-1.5 text-[0.95rem] {n.label !== 'Docs' ? 'hidden sm:block' : ''} {current(n.match) ? 'text-ink' : 'text-ink-2 hover:text-ink'}"
					aria-current={current(n.match) ? 'page' : undefined}
					rel={n.match === '' ? 'noopener' : undefined}>{n.label}</a
				>
			{/each}
		</nav>
		<div class="ml-auto flex items-center gap-1.5">
			<button
				type="button"
				onclick={() => (palette.open = true)}
				class="flex h-9 items-center gap-2 rounded-md border border-rule pr-1.5 pl-2.5 text-sm text-ink-3 hover:border-ink-3 hover:text-ink-2 sm:w-56"
				aria-label="Search the docs"
			>
				<Magnifer class="size-4" />
				<span class="hidden sm:inline">Search the docs</span>
				<kbd class="ml-auto hidden rounded-sm border border-rule px-1.5 py-0.5 font-mono text-[0.7rem] sm:block">Ctrl K</kbd>
			</button>
			<ThemeToggle />
		</div>
	</div>
</header>

<main id="main">
	{@render children()}
</main>

<!-- above the docs' fixed sidebars: it slides over them at the end of a page, they never move -->
<footer class="relative z-10 mt-24 border-t border-rule bg-paper">
	<div class="mx-auto grid max-w-[76rem] gap-10 px-5 py-12 text-sm text-ink-2 sm:grid-cols-[1fr_auto_auto]">
		<div class="max-w-sm">
			<a href="/" class="flex items-center gap-2 text-ink">
				<Logo class="size-6" />
				<span class="font-semibold">ratatosk</span>
			</a>
			<p class="mt-3 leading-relaxed">
				Free software under the GPL-3.0. Not affiliated with Sonarr, Radarr, TRaSH Guides, TMDB or TheTVDB.
			</p>
		</div>
		<div>
			<h2 class="mb-3 font-medium text-ink">Source</h2>
			<ul class="space-y-2">
				{#each repos as r}
					<li><a class="hover:text-ink" href={r.url} rel="noopener">{r.name}</a></li>
				{/each}
			</ul>
		</div>
		<div>
			<h2 class="mb-3 font-medium text-ink">Docs</h2>
			<ul class="space-y-2">
				<li><a class="hover:text-ink" href="/docs/install">Install</a></li>
				<li><a class="hover:text-ink" href="/docs/reference">Config reference</a></li>
				<li><a class="hover:text-ink" href="/docs/examples">Examples</a></li>
			</ul>
		</div>
	</div>
</footer>

<Search />

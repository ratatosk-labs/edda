<script lang="ts">
	const shots = [
		{ id: 'library', label: 'Library', caption: 'Movies, series and anime, each library in its own root folder.' },
		{ id: 'series', label: 'Series', caption: 'Seasons and episodes: monitor, search, pick a release by hand, or leave it to the schedule.' },
		{ id: 'profiles', label: 'Profiles', caption: 'TRaSH quality profiles, with your own scores shown against theirs.' },
		{ id: 'palette', label: 'Search', caption: 'Find anything in the library, or add it, from the keyboard.' }
	];
	let current = $state('library');
	let shot = $derived(shots.find((s) => s.id === current)!);

	function keys(e: KeyboardEvent) {
		const i = shots.findIndex((s) => s.id === current);
		const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!step) return;
		e.preventDefault();
		current = shots[(i + step + shots.length) % shots.length].id;
		(e.currentTarget as HTMLElement).querySelector<HTMLElement>(`[data-id="${current}"]`)?.focus();
	}
</script>

<figure>
	<div role="tablist" aria-label="Screenshots" tabindex="-1" onkeydown={keys} class="flex flex-wrap gap-1">
		{#each shots as s}
			<button
				type="button"
				role="tab"
				data-id={s.id}
				id="tab-{s.id}"
				aria-selected={s.id === current}
				aria-controls="shot"
				tabindex={s.id === current ? 0 : -1}
				onclick={() => (current = s.id)}
				class="rounded-md px-3 py-1.5 text-sm {s.id === current ? 'bg-paper-2 text-ink' : 'text-ink-2 hover:text-ink'}"
				>{s.label}</button
			>
		{/each}
	</div>
	<div
		id="shot"
		role="tabpanel"
		aria-labelledby="tab-{current}"
		class="mt-3 aspect-[16/10] overflow-hidden rounded-lg border border-rule bg-paper-2 shadow-[0_30px_60px_-40px_rgb(0_0_0/0.45)]"
	>
		{#each shots as s, i}
			<img
				src="/shots/{s.id}-light.webp"
				alt="ratatosk: {s.label.toLowerCase()} page"
				width="1800"
				height="1125"
				loading={i === 0 ? 'eager' : 'lazy'}
				class="only-light size-full object-cover object-top"
				hidden={s.id !== current}
			/>
			<img
				src="/shots/{s.id}-dark.webp"
				alt="ratatosk: {s.label.toLowerCase()} page"
				width="1800"
				height="1125"
				loading={i === 0 ? 'eager' : 'lazy'}
				class="only-dark size-full object-cover object-top"
				hidden={s.id !== current}
			/>
		{/each}
	</div>
	<figcaption class="mt-3 text-sm text-ink-2">{shot.caption}</figcaption>
</figure>

<style>
	img[hidden] {
		display: none !important;
	}
</style>

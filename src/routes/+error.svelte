<script lang="ts">
	import { page } from '$app/state';
	import Logo from '$lib/components/Logo.svelte';
</script>

<svelte:head><title>{page.status} · ratatosk</title></svelte:head>

<div class="mx-auto max-w-[76rem] px-5 py-28">
	<Logo class="size-12" />
	<h1 class="mt-6 text-4xl font-semibold tracking-tight">{page.status === 404 ? 'Not here' : 'Something broke'}</h1>
	<p class="mt-4 max-w-md font-serif text-lg text-ink-2">
		{#if page.status === 404}
			The squirrel looked up and down the tree and found no page at this address. Try the search, or start from the
			<a class="text-cap-ink underline" href="/docs/introduction">docs</a>.
		{:else}
			{page.error?.message}
		{/if}
	</p>
</div>

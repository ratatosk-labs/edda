<script lang="ts">
	import Sun from '~icons/solar/sun-2-linear';
	import Moon from '~icons/solar/moon-linear';

	let dark = $state(false);
	$effect(() => {
		dark = document.documentElement.classList.contains('dark');
	});

	function toggle() {
		dark = !dark;
		document.documentElement.classList.toggle('dark', dark);
		try {
			localStorage.setItem('theme', dark ? 'dark' : 'light');
		} catch {}
	}
</script>

<button
	type="button"
	onclick={toggle}
	class="grid size-9 place-items-center rounded-md text-ink-2 hover:bg-paper-2 hover:text-ink"
	aria-label={dark ? 'Use the light theme' : 'Use the dark theme'}
	title={dark ? 'Light theme' : 'Dark theme'}
>
	{#if dark}<Sun class="size-[1.15rem]" />{:else}<Moon class="size-[1.15rem]" />{/if}
</button>

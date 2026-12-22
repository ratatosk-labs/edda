<script lang="ts">
	let { class: cls = 'size-7' }: { class?: string } = $props();
</script>

<!-- the ratatosk acorn: its cap, and a download arrow in the nut -->
<svg class={cls} viewBox="10 10 100 100" aria-hidden="true">
	<path d="M60 14 V26" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" />
	<path d="M26 50 Q60 14 94 50 Z" fill="var(--cap)" />
	<path d="M34 56 H86 Q86 94 60 106 Q34 94 34 56 Z" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round" />
	<path d="M60 66 V88 M50 78 L60 88 L70 78" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" />
</svg>

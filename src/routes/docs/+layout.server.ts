import { docs, groups } from '$lib/server/content';

export const load = () => ({
	nav: groups.map((group) => ({
		group,
		pages: docs.filter((d) => d.group === group).map(({ slug, title }) => ({ slug, title }))
	}))
});

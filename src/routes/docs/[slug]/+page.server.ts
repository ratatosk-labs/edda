import { error } from '@sveltejs/kit';
import { docs } from '$lib/server/content';

export const entries = () => docs.map((d) => ({ slug: d.slug }));

export const load = ({ params }) => {
	const i = docs.findIndex((d) => d.slug === params.slug);
	if (i < 0) error(404, 'No such page');
	const link = (d?: (typeof docs)[number]) => (d ? { slug: d.slug, title: d.title } : null);
	return { doc: docs[i], prev: link(docs[i - 1]), next: link(docs[i + 1]) };
};

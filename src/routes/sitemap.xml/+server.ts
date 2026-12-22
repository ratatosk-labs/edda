import { docs } from '$lib/server/content';
import { site } from '$lib/site';

export const prerender = true;

export const GET = () => {
	const urls = ['/', ...docs.map((d) => `/docs/${d.slug}`)];
	const body =
		'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		urls.map((u) => `  <url><loc>${site.url}${u === '/' ? '' : u}</loc></url>`).join('\n') +
		'\n</urlset>\n';
	return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};

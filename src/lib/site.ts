// One place for links that change at release.
export const site = {
	name: 'ratatosk',
	url: 'https://ratatosk.tv',
	description:
		'Your media, made small: a self-hosted manager for movies, series and anime from usenet, scored with TRaSH Guides, declared in one YAML file.'
};

// The public GitHub organization.
const org = 'https://github.com/ratatosk-labs';

export const repos = [
	{ name: 'ratatosk', url: `${org}/ratatosk`, about: 'The application: library, search, downloads, import.' },
	{ name: 'yggdrasil', url: `${org}/yggdrasil`, about: 'The metadata server: TMDB, TheTVDB and TheXEM behind one cache.' },
	{ name: 'edda', url: `${org}/edda`, about: 'This site and its docs.' }
];

export const image = 'ghcr.io/ratatosk-labs/ratatosk';
export const ygg = 'https://ygg.ratatosk.tv';

// Words a reader may not know, explained in a tooltip where a page first uses them.
export const terms: Record<string, string> = {
	yggdrasil:
		'The metadata server ratatosk asks by default, at ygg.ratatosk.tv. It holds the TMDB and TheTVDB keys and one shared cache, so you need no keys of your own. It sees only which titles you look up.'
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const skipTags = /(<h[1-6][\s\S]*?<\/h[1-6]>|<figure[\s\S]*?<\/figure>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<[^>]+>)/;
const skipLinks = /(<h[1-6][\s\S]*?<\/h[1-6]>|<figure[\s\S]*?<\/figure>|<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>|<a\b[\s\S]*?<\/a>|<[^>]+>)/;

/** Replaces the first match of re in the text of html (not in tags, code, headings, or links when skipping them). */
function first(html: string, skip: RegExp, re: RegExp, to: (word: string) => string): string {
	let done = false;
	return html
		.split(skip)
		.map((part, i) => {
			if (done || i % 2 === 1) return part;
			return part.replace(re, (word) => (done ? word : ((done = true), to(word))));
		})
		.join('');
}

// What ratatosk uses, borrows from or ports: linked where a page first names it.
export const tools: Record<string, string> = {
	'TRaSH Guides': 'https://trash-guides.info',
	TRaSH: 'https://trash-guides.info',
	Sonarr: 'https://sonarr.tv',
	Radarr: 'https://radarr.video',
	Prowlarr: 'https://prowlarr.com',
	TMDB: 'https://www.themoviedb.org',
	TheTVDB: 'https://thetvdb.com',
	TheXEM: 'https://thexem.info',
	SABnzbd: 'https://sabnzbd.org',
	NZBGet: 'https://nzbget.com',
	'Pocket ID': 'https://pocket-id.org',
	Jellyfin: 'https://jellyfin.org',
	Newznab: 'https://newznab.readthedocs.io/en/latest/misc/api/',
	Renovate: 'https://docs.renovatebot.com'
};
export const trashGuides = tools['TRaSH Guides'];

const tool = new RegExp(`\\b(${Object.keys(tools).sort((a, b) => b.length - a.length).join('|')})\\b`, 'g');

/**
 * Links each tool where the page first names it, and explains each term where it is first used.
 * seen carries what is already done across several calls for one page.
 */
export function annotate(html: string, seen = new Set<string>()): string {
	for (const url of new Set(Object.values(tools))) if (html.includes(`href="${url}"`)) seen.add(url);
	html = html
		.split(skipLinks)
		.map((part, i) =>
			i % 2 === 1
				? part
				: part.replace(tool, (name) => {
						const url = tools[name];
						if (seen.has(url)) return name;
						seen.add(url);
						return `<a href="${url}" rel="noopener" class="tool">${name}</a>`;
					})
		)
		.join('');
	for (const [word, tip] of Object.entries(terms)) {
		if (seen.has(word)) continue;
		const before = html;
		html = first(html, skipTags, new RegExp(`\\b${word}\\b`, 'i'), (w) =>
			`<span class="term" tabindex="0">${w}<span class="tip" role="tooltip">${esc(tip)}</span></span>`
		);
		if (html !== before) seen.add(word);
	}
	return html;
}

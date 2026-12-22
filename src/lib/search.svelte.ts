export const palette = $state({ open: false });

export type Entry = { title: string; page: string; url: string; text: string; kind: 'page' | 'section' | 'key' | 'example' };

let index: Promise<Entry[]> | null = null;
export const loadIndex = () => (index ??= fetch('/search.json').then((r) => r.json()));

const norm = (s: string) => s.toLowerCase();

// Every word must match somewhere; titles and config keys count most.
export function find(entries: Entry[], query: string, limit = 12): Entry[] {
	const words = norm(query).split(/\s+/).filter(Boolean);
	if (!words.length) return [];
	const q = words.join(' ');
	const scored: [number, Entry][] = [];
	for (const e of entries) {
		const title = norm(e.title);
		const all = `${title} ${norm(e.page)} ${norm(e.text)}`;
		if (!words.every((w) => all.includes(w))) continue;
		let s = 0;
		if (title === q) s += 100;
		else if (title.startsWith(q)) s += 60;
		else if (title.includes(q)) s += 30;
		for (const w of words) {
			if (title.includes(w)) s += 10;
			if (norm(e.page).includes(w)) s += 2;
		}
		if (e.kind === 'key' && title.split('.').pop() === q) s += 40;
		if (e.kind === 'page') s += 4;
		scored.push([s, e]);
	}
	return scored
		.sort((a, b) => b[0] - a[0] || a[1].title.length - b[1].title.length)
		.slice(0, limit)
		.map(([, e]) => e);
}

// The text around the first match, for the result's second line.
export function snippet(text: string, query: string, width = 110): string {
	const words = norm(query).split(/\s+/).filter(Boolean);
	const t = norm(text);
	const at = Math.min(...words.map((w) => t.indexOf(w)).filter((i) => i >= 0), Infinity);
	if (!isFinite(at)) return text.slice(0, width);
	const start = Math.max(0, at - 30);
	return (start > 0 ? '…' : '') + text.slice(start, start + width).trim() + (start + width < text.length ? '…' : '');
}

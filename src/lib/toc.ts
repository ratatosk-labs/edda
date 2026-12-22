export type Heading = { depth: number; id: string; text: string };

/** A page's "On this page" list: its h2s, or with fewer than three of them every h2 and h3. */
export function pageToc(toc: Heading[]): Heading[] {
	const h2 = toc.filter((h) => h.depth === 2).length;
	return toc.filter((h) => h.depth === 2 || h2 < 3);
}

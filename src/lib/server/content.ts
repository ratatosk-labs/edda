// Docs and examples, rendered once at build time (every page is prerendered).
import { Marked, type Token, type Tokens } from 'marked';
import { annotate } from '$lib/site';
import { createCssVariablesTheme, createHighlighter } from 'shiki';

export type Heading = { depth: number; id: string; text: string };
export type Doc = {
	slug: string;
	title: string;
	group: string;
	order: number;
	summary: string;
	html: string;
	toc: Heading[];
};
export type Example = { slug: string; title: string; about: string; yaml: string };
export type Entry = { title: string; page: string; url: string; text: string; kind: 'page' | 'section' | 'key' | 'example' };

export const groups = ['Start', 'Configure'];

const docFiles = import.meta.glob('/src/content/docs/*.md', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const exampleFiles = import.meta.glob('/src/content/examples/*.yaml', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

const theme = createCssVariablesTheme({ name: 'css-variables', variablePrefix: '--shiki-', fontStyle: true });
const shiki = await createHighlighter({ themes: [theme], langs: ['yaml', 'shell', 'nix', 'json'] });

const base = (path: string) => path.split('/').pop()!.replace(/\.\w+$/, '');
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const slugify = (s: string) =>
	s
		.toLowerCase()
		.replace(/[<>]/g, '')
		.replace(/&[a-z]+;/g, '')
		.replace(/[`*_]/g, '')
		.replace(/[^a-z0-9.\[\]-]+/g, '-')
		.replace(/[.\[\]]+/g, '-')
		.replace(/^-+|-+$/g, '');
// plain text of inline Markdown, for search and headings
const plain = (s: string) =>
	s
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/`([^`]*)`/g, '$1')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[*_>#|]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

function codeBlock(code: string, lang: string, title = ''): string {
	const html = shiki.codeToHtml(code.replace(/\n$/, ''), { lang: lang || 'text', theme: 'css-variables' });
	const label = title || (lang === 'shell' ? 'shell' : lang);
	return (
		`<figure class="code not-prose"><figcaption class="code-head"><span>${esc(label)}</span>` +
		`<button type="button" class="copy" data-copy>Copy</button></figcaption>${html}</figure>`
	);
}

// examples/<slug>.yaml: "# title:" and "# about:" lines on top, then the config
export const examples: Example[] = Object.entries(exampleFiles)
	.map(([path, raw]) => {
		let title = base(path);
		let about = '';
		const lines = raw.split('\n');
		while (lines.length && /^# (title|about):/.test(lines[0])) {
			const [, k, v] = lines.shift()!.match(/^# (title|about):\s*(.*)$/)!;
			if (k === 'title') title = v;
			else about = about ? `${about} ${v}` : v;
		}
		return { slug: base(path), title, about, yaml: lines.join('\n').replace(/^\n+/, '') };
	})
	.sort((a, b) => a.slug.localeCompare(b.slug));

function render(slug: string, body: string): { html: string; toc: Heading[] } {
	const toc: Heading[] = [];
	const marked = new Marked({ gfm: true });
	marked.use({
		walkTokens(token: Token) {
			if (token.type === 'code') {
				const t = token as Tokens.Code;
				const [lang = '', ...rest] = (t.lang ?? '').split(/\s+/);
				const title = rest.join(' ').match(/title="([^"]*)"/)?.[1] ?? '';
				Object.assign(token, { type: 'html', block: true, text: codeBlock(t.text, lang, title) });
			}
		},
		renderer: {
			heading({ tokens, depth, text }) {
				const html = this.parser.parseInline(tokens);
				const id = slugify(text);
				if (depth === 2 || depth === 3) toc.push({ depth, id, text: plain(text) });
				return `<h${depth} id="${id}"><a class="anchor" href="#${id}">${html}</a></h${depth}>\n`;
			},
			paragraph({ tokens, text }) {
				// "::example <slug>" puts an example config in the page
				const m = text.match(/^::example ([\w-]+)$/);
				if (m) {
					const ex = examples.find((e) => e.slug === m[1]);
					if (!ex) throw new Error(`${slug}: no example "${m[1]}"`);
					toc.push({ depth: 3, id: ex.slug, text: ex.title });
					const about = ex.about ? `<p>${marked.parseInline(ex.about, { async: false })}</p>\n` : '';
					return (
						`<h3 id="${ex.slug}"><a class="anchor" href="#${ex.slug}">${esc(ex.title)}</a></h3>\n${about}` +
						codeBlock(ex.yaml, 'yaml', 'ratatosk.yaml') +
						'\n'
					);
				}
				return `<p>${this.parser.parseInline(tokens)}</p>\n`;
			},
			link({ href, title, tokens }) {
				const text = this.parser.parseInline(tokens);
				const ext = /^https?:/.test(href);
				return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ''}${ext ? ' rel="noopener"' : ''}>${text}</a>`;
			},
			table(t) {
				return `<div class="table">${marked.Renderer.prototype.table.call(this, t)}</div>`;
			}
		}
	});
	return { html: annotate(marked.parse(body, { async: false }) as string), toc };
}

function frontmatter(raw: string): [Record<string, string>, string] {
	const m = raw.match(/^---\n([\s\S]*?)\n---\n/);
	if (!m) return [{}, raw];
	const meta: Record<string, string> = {};
	for (const line of m[1].split('\n')) {
		const i = line.indexOf(':');
		if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
	}
	return [meta, raw.slice(m[0].length)];
}

const sources = Object.entries(docFiles).map(([path, raw]) => {
	const [meta, body] = frontmatter(raw);
	return { slug: base(path), meta, body };
});

export const docs: Doc[] = sources
	.map(({ slug, meta, body }) => {
		const { html, toc } = render(slug, body);
		return {
			slug,
			title: meta.title ?? slug,
			group: meta.group ?? 'Start',
			order: Number(meta.order ?? 99),
			summary: meta.summary ?? '',
			html,
			toc
		};
	})
	.sort((a, b) => groups.indexOf(a.group) - groups.indexOf(b.group) || a.order - b.order);

for (const d of docs) if (!groups.includes(d.group)) throw new Error(`${d.slug}: unknown group ${d.group}`);

// The Ctrl+K index: pages, their sections, config keys (reference headings in
// code) and the examples.
export function searchIndex(): Entry[] {
	const out: Entry[] = [];
	for (const { slug, meta, body } of sources) {
		const title = meta.title ?? slug;
		const url = `/docs/${slug}`;
		out.push({ title, page: title, url, text: meta.summary ?? '', kind: 'page' });
		const parts = body.split(/^(?=#{2,4} )/m);
		for (const part of parts) {
			const h = part.match(/^(#{2,4}) (.+)$/m);
			if (!h || part.indexOf(h[0]) !== 0) continue;
			const text = plain(part.slice(h[0].length)).slice(0, 400);
			const heading = h[2];
			const key = /^`[^`]+`$/.test(heading.trim());
			out.push({ title: plain(heading), page: title, url: `${url}#${slugify(heading)}`, text, kind: key ? 'key' : 'section' });
		}
	}
	for (const ex of examples) {
		out.push({
			title: ex.title,
			page: 'Examples',
			url: `/docs/examples#${ex.slug}`,
			text: `${ex.about} ${ex.yaml.replace(/\s+/g, ' ')}`.slice(0, 600),
			kind: 'example'
		});
	}
	return out;
}

// An example's config as a highlighted code block (for the home page).
export function exampleBlock(slug: string): string {
	const ex = examples.find((e) => e.slug === slug);
	if (!ex) throw new Error(`no example "${slug}"`);
	return codeBlock(ex.yaml, 'yaml', 'ratatosk.yaml');
}

<script lang="ts">
	import Logo from '$lib/components/Logo.svelte';
	import Shots from '$lib/components/Shots.svelte';
	import { repos, site, annotate, trashGuides } from '$lib/site';
	import Right from '~icons/solar/arrow-right-linear';
	import Out from '~icons/solar/arrow-right-up-linear';

	let { data } = $props();

	// one page: each tool linked once, the hero's TRaSH link counts
	const seen = new Set<string>([trashGuides]);
	const note = (text: string) => annotate(text, seen);

	const does = [
		{
			title: 'Library',
			text: 'Movies, series and anime, each library in its own folder. Metadata comes from TMDB, with TheTVDB and TheXEM for episode numbering, through yggdrasil, so no API keys are needed.'
		},
		{
			title: 'Search',
			text: 'Reads your Newznab indexers directly, by RSS and when something is wanted, and keeps to the limits you give each one. No Prowlarr in between.'
		},
		{
			title: 'Scoring',
			text: 'TRaSH Guides’ custom formats and quality profiles, pinned to a commit, with your own scores on top. Release names are read by ports of Sonarr’s and Radarr’s parsers.'
		},
		{
			title: 'Import',
			text: 'Sends the best release to SABnzbd- or NZBGet-compatible services, then hardlinks what finishes into the library and names it the TRaSH way. Existing folders come in through Library Import. Without indexers and a client, ratatosk is a library manager only.'
		}
	];

	const principles = [
		{ title: 'Small.', text: 'One binary and one SQLite file, and nothing else to run.' },
		{
			title: 'Reuse what works.',
			text: 'TRaSH Guides for scoring, Sonarr’s and Radarr’s parsers for release names, TMDB and TheTVDB for metadata. Writing something that already exists is the last resort.'
		},
		{ title: 'Few options.', text: 'A setting is added when a real setup breaks without it, not because someone might want it.' },
		{
			title: 'Declared, not clicked.',
			text: 'Everything can live in one YAML file and the environment, and ratatosk never writes the file. The UI is for what you leave out of it: quality profiles and service keys.'
		},
		{
			title: 'Automation assists, you decide.',
			text: 'Anything the schedule does, you can do or undo by hand: for the library, a series, a season, an episode or a single file.'
		},
		{
			title: 'Same decisions.',
			text: 'Where ratatosk does what Sonarr and Radarr do, it decides the same way, and the tests check that against the real applications.'
		}
	];

	const wont = [
		['Torrents.', 'Usenet only, through SABnzbd- or NZBGet-compatible services.'],
		['Requests.', 'A request app sits in front of it, not inside it.'],
		['Users.', 'One admin account, or admins and viewers from your OIDC provider.'],
		['Plugins, scripts, several databases or clustering.', '']
	];

	// first, so the tools are linked where they are thanked
	const thanksHtml = [
		'ratatosk would not exist without Sonarr and Radarr. Their maintainers and contributors have spent more than a decade working out how release names are read, which release to grab and how files are named, and ratatosk ports parts of their code: the release parsers, the rules that accept or reject a release, matching a release to a series or movie, the NZBGet client and file naming. Both are GPL-3.0, as ratatosk is.',
		'If you want torrents, plugins, a large thriving community or a project with years of use behind it, use them.',
		'Its scoring is TRaSH Guides’ work, and its metadata comes from TMDB, TheTVDB and TheXEM.'
	].map(note);
	const doesHtml = does.map((d) => ({ ...d, html: note(d.text) }));
	const principlesHtml = principles.map((p) => ({ ...p, html: note(p.text) }));
	const wontHtml = wont.map(([head, rest]) => [head, note(rest)]);
</script>

<svelte:head>
	<title>ratatosk: movies and series from usenet, declared in one file</title>
	<meta property="og:title" content="ratatosk" />
	<meta property="og:description" content={site.description} />
	<meta property="og:url" content={site.url} />
</svelte:head>

<div class="mx-auto max-w-[76rem] px-5">
	<section class="pt-16 pb-14 sm:pt-24">
		<div class="flex items-center gap-3 text-ink-2">
			<Logo class="size-10 text-ink" />
			<span class="text-sm">Early development · usenet only · GPL-3.0</span>
		</div>
		<h1 class="mt-7 max-w-[17ch] text-[2.6rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[4rem]">
			Your media, made small.
		</h1>
		<p class="mt-6 max-w-[36rem] font-serif text-[1.2rem] leading-relaxed text-ink-2 sm:text-[1.3rem]">
			ratatosk keeps your library of movies, series and anime. It finds releases on your usenet indexers, scores them with <a href={trashGuides} rel="noopener" class="text-ink underline decoration-rule underline-offset-4 hover:decoration-cap">TRaSH
			Guides</a>, sends the best to your download client and imports what it finishes. Its settings are one YAML file in Git.
		</p>
		<div class="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
			<a href="/docs/introduction" class="flex items-center gap-2 rounded-md bg-ink px-4 py-2.5 font-medium text-paper hover:bg-ink-2">
				Read the docs <Right class="size-4" />
			</a>
			<a href={repos[0].url} rel="noopener" class="flex items-center gap-1.5 font-medium text-ink-2 hover:text-ink">
				Source <Out class="size-4" />
			</a>
		</div>
	</section>

	<Shots />

	<section class="mt-28" aria-labelledby="does">
		<h2 id="does" class="text-sm font-medium tracking-wide text-ink-3 uppercase">What it does</h2>
		<dl class="mt-6 grid gap-x-12 sm:grid-cols-2">
			{#each doesHtml as d}
				<div class="border-t border-rule py-6">
					<dt class="text-lg font-semibold">{d.title}</dt>
					<dd class="mt-2 font-serif text-[1.06rem] leading-relaxed text-ink-2">{@html d.html}</dd>
				</div>
			{/each}
		</dl>
	</section>

	<section class="mt-24 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="file">
		<div class="lg:pt-2">
			<h2 id="file" class="text-sm font-medium tracking-wide text-ink-3 uppercase">One file</h2>
			<p class="mt-5 text-[1.65rem] leading-snug font-semibold tracking-[-0.02em]">This is a whole configuration.</p>
			<div class="mt-5 space-y-4 font-serif text-[1.06rem] leading-relaxed text-ink-2">
				<p>
					Everything else has a default. Quality profiles and the indexer and client keys can be set in the UI until you put them in
					the file or the environment.
				</p>
				<p>
					Change the file and ratatosk applies it within seconds. A file with mistakes is reported, every mistake at once, and the last
					good one stays in effect. <code class="font-mono text-[0.88em] text-ink">ratatosk validate</code> runs the same checks in CI.
				</p>
			</div>
			<p class="mt-6 flex flex-wrap gap-x-6 gap-y-2 font-medium">
				<a href="/docs/reference" class="text-cap-ink hover:underline">Every key</a>
				<a href="/docs/examples" class="text-cap-ink hover:underline">More examples</a>
			</p>
		</div>
		<div>{@html data.smallest}</div>
	</section>

	<section class="mt-28" aria-labelledby="philosophy">
		<h2 id="philosophy" class="text-sm font-medium tracking-wide text-ink-3 uppercase">How it is built</h2>
		<ol class="mt-6 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
			{#each principlesHtml as p, i}
				<li class="border-t border-rule py-6">
					<span class="font-mono text-sm text-cap">{String(i + 1).padStart(2, '0')}</span>
					<h3 class="mt-2 text-lg font-semibold">{p.title}</h3>
					<p class="mt-2 font-serif text-[1.04rem] leading-relaxed text-ink-2">{@html p.html}</p>
				</li>
			{/each}
		</ol>
	</section>

	<section class="mt-24 grid gap-8 border-t border-rule pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="wont">
		<div>
			<h2 id="wont" class="text-sm font-medium tracking-wide text-ink-3 uppercase">What it will not do</h2>
			<p class="mt-5 max-w-md font-serif text-[1.06rem] leading-relaxed text-ink-2">
				Saying no is how it stays small. These are deliberate, not missing.
			</p>
		</div>
		<ul class="space-y-3 text-[1.05rem]">
			{#each wontHtml as [head, rest]}
				<li class="flex gap-3">
					<span class="mt-[0.6rem] h-px w-4 shrink-0 bg-ink-3"></span>
					<span><span class="font-semibold">{head}</span> <span class="text-ink-2">{@html rest}</span></span>
				</li>
			{/each}
		</ul>
	</section>

	<section class="mt-28 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="thanks">
		<div>
			<h2 id="thanks" class="text-sm font-medium tracking-wide text-ink-3 uppercase">Thanks</h2>
			<p class="mt-5 text-[1.65rem] leading-snug font-semibold tracking-[-0.02em]">Built on years of other people’s work.</p>
		</div>
		<div class="space-y-4 font-serif text-[1.06rem] leading-relaxed text-ink-2">
			{#each thanksHtml as t}
				<p>{@html t}</p>
			{/each}
		</div>
	</section>

	<section class="mt-28 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16" aria-labelledby="names">
		<div>
			<h2 id="names" class="text-sm font-medium tracking-wide text-ink-3 uppercase">The names</h2>
			<p class="mt-5 font-serif text-[1.15rem] leading-relaxed text-ink">
				In the Norse poems, Ratatoskr is the squirrel who runs up and down the world tree Yggdrasil, carrying words between the eagle
				at its top and the serpent at its roots. The Edda is where those poems were written down.
			</p>
			<p class="mt-4 font-serif text-[1.06rem] leading-relaxed text-ink-2">
				Here the squirrel fetches releases for your library, the tree is what it asks about everything that exists, and the Edda is
				this site.
			</p>
		</div>
		<ul class="divide-y divide-rule border-y border-rule">
			{#each repos as r}
				<li>
					<a href={r.url} rel="noopener" class="group flex items-baseline gap-4 py-5">
						<span class="w-24 shrink-0 font-mono font-medium">{r.name}</span>
						<span class="text-ink-2 group-hover:text-ink">{r.about}</span>
						<Out class="ml-auto size-4 shrink-0 self-center text-ink-3 group-hover:text-ink" />
					</a>
				</li>
			{/each}
		</ul>
	</section>
</div>

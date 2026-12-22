# edda

The website and docs of [ratatosk](https://github.com/ratatosk-labs/ratatosk), served at https://ratatosk.tv.

A static SvelteKit site: the pages are prerendered, the docs are Markdown in `src/content/docs`, and the
example configs are YAML in `src/content/examples`. Ctrl+K (or `/`) searches pages, sections and every
config key from an index built with the site (`/search.json`).

## Develop

Needs Nix (`direnv allow` or `nix develop`) and `just`.

```
just dev        # http://localhost:5173 with hot reload
just build      # the site in build/
just preview    # build, then serve build/ on http://localhost:4173
just check      # type-check, and validate every example config
just nix        # the site as Nix builds it
```

`just check` runs `ratatosk validate` on each example, so they stay valid configs. It needs a ratatosk
binary (`RATATOSK=path/to/ratatosk`) and, offline, a TRaSH Guides checkout:

```
RATATOSK=../ratatosk/result/bin/ratatosk just check --trash-dir path/to/Guides/docs/json
```

## Writing docs

A page is `src/content/docs/<slug>.md` with `title`, `group` (Start or Configure), `order` and `summary`
in its front matter. In the reference, a heading in backticks (`` ### `indexers.list[].url` ``) becomes a
config key in the search. `::example <slug>` on its own line puts an example config into a page.

An example is `src/content/examples/<slug>.yaml`, starting with `# title:` and `# about:` lines.

The first mention of a tool on a page links to it, and terms such as yggdrasil get a tooltip
(`src/lib/site.ts`).

## Deploy

The flake has the site as `packages.default` and a NixOS module, `services.edda`: nginx on
`127.0.0.1:8081` with security headers, meant to sit behind a proxy or tunnel that terminates TLS.

```nix
services.edda.enable = true; # hostName defaults to ratatosk.tv
```

## License

GPL-3.0, as ratatosk.

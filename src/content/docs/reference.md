---
title: Config reference
group: Configure
order: 2
summary: Every key in ratatosk.yaml, with its default and the rules it is checked against.
---

Keys are grouped by section, in the order a file usually has them. "Required" means the file is rejected without it. Durations are written like `15m`, `24h` or `2s`.

## server

### `server.listen`

Address to listen on. Default `:8080`.

### `server.publicURL`

**Required.** The address people use to reach ratatosk, such as `https://ratatosk.example.com`. Used for the OIDC redirect (`/auth/callback` under it) and for links; with an `https` URL, session cookies are marked `Secure`. An absolute http(s) URL.

Changes to `server` take effect after a restart.

## auth

Leave the section out for a single local admin. See [Signing in](/docs/sign-in) for the three modes.

### `auth.mode`

`local`, `oidc` or `none`. Default: `oidc` when any other `auth` key is set, else `local`. `none` turns the login off; set it only on a trusted network or behind a proxy that signs people in.

### `auth.issuer`

OIDC only, required there. The provider's issuer URL, such as `https://id.example.com`.

### `auth.clientID`

OIDC only, required there. The client ID registered at the provider. Its secret goes in `RATATOSK_OIDC_CLIENT_SECRET`.

### `auth.adminGroup`

OIDC only, required there. Members of this group (from the `groups` claim) are admins: full control.

### `auth.viewerGroup`

OIDC only, optional. Members can look but not change anything. Must differ from `adminGroup`. Anyone in neither group is refused.

Changes to `auth` take effect after a restart.

## metadata

### `metadata.url`

Where TMDB, TheTVDB and TheXEM are asked. Default `https://ygg.ratatosk.tv`, the public [yggdrasil](/docs/metadata), which needs no keys from you. Set it to `""` to ask the services directly with your own keys (`RATATOSK_TMDB_API_KEY`, and optionally `RATATOSK_TVDB_API_KEY`), or to the address of your own yggdrasil.

## indexers

Usenet indexers that speak Newznab, which ratatosk queries directly.

### `indexers.rssInterval`

How often every indexer's RSS feed is read. Default `15m`. Must be positive.

### `indexers.list`

Optional, together with `clients`: list both, or leave both out to use ratatosk as a library manager only (see [Without downloads](/docs/introduction#without-downloads)). Each entry is one indexer:

```yaml
indexers:
  list:
    - name: main
      url: https://indexer.example.com/api
      title: Main indexer
      priority: 25
      limits: { queries: 100, grabs: 50, window: 24h, spacing: 2s }
```

### `indexers.list[].name`

**Required.** Lower case letters, digits and `_`, unique. It names the indexer's key variable: `main` reads `RATATOSK_INDEXER_MAIN_API_KEY`.

### `indexers.list[].url`

**Required.** The Newznab API endpoint, up to and including the API path, such as `https://indexer.example.com/api`. No query string: the key never goes in the URL.

### `indexers.list[].title`

The name shown in the UI and kept in history and the blocklist. Default: `name`. Unique, ignoring case.

### `indexers.list[].priority`

1 to 50, lower preferred. Default 25. When two releases are otherwise equal in quality and score, the one from the indexer with the lower priority wins.

### `indexers.list[].noKey`

`true` for an indexer that asks for no API key (some anime indexers are open to everyone): ratatosk then sends none and does not ask for its secret. Default `false`.

### `indexers.list[].libraries`

The libraries the indexer is used for: any of `series`, `anime` and `movie`, each one that is on. Left out, it is used for all of them. Searches for an item skip the indexers that are not for its library, and the indexer's RSS feed asks only for those libraries' categories (`anime` includes the TV ones, where anime is often posted too). An anime-only indexer, for example:

```yaml
    - name: anime
      url: https://anime.example.org/api
      noKey: true
      libraries: [anime]
```

### `indexers.list[].mode`

Which searches use the indexer:

- `both` (default): RSS, automatic searches and interactive searches.
- `automatic`: RSS and automatic searches (the daily wanted search, the search after adding, the search after a failed download, and the Search button). Interactive search leaves it out.
- `interactive`: interactive search only. RSS and automatic searches leave it out, so it spends its allowance only on releases you pick by hand.
- `onDemand`: only when you ask for it. An interactive search starts without it and shows an **Ask** button with the queries asking will take; RSS and automatic searches never use it. For an indexer with a very small allowance.

```yaml
    - name: tiny
      url: https://tiny.example.net/api
      mode: onDemand
```

See [Indexers](/docs/indexers#mode) for more.

### `indexers.list[].limits`

The indexer's own limits, so ratatosk stays inside your account's allowance. The Status page shows how much of each is used.

| Key | Default | |
|---|---|---|
| `queries` | 0 | RSS reads and searches per window; 0 means no limit |
| `grabs` | 0 | NZB downloads per window; 0 means no limit |
| `window` | `24h` | `24h` or `1h`, a rolling window |
| `spacing` | `2s` | least time between two requests, at most `1m` |

## clients

Optional, together with `indexers.list`: both or neither. Download clients, tried in the order listed.

```yaml
clients:
  - name: sab
    type: sabnzbd
    url: http://sabnzbd:8080
    publicURL: https://sab.example.com
    category: { series: tv, anime: anime, movie: movies }
```

### `clients[].name`

**Required.** Lower case letters, digits and `_`, unique. It names the client's secret variables, such as `RATATOSK_CLIENT_SAB_API_KEY`.

### `clients[].type`

**Required.** `sabnzbd` or `nzbget`: the API the service speaks, so any SABnzbd- or NZBGet-compatible one works. `sabnzbd` uses an API key, `nzbget` a username and password.

### `clients[].url`

**Required.** The address ratatosk talks to, such as `http://sabnzbd:8080`.

### `clients[].publicURL`

Optional. The client's web UI, linked from the queue.

### `clients[].category`

The download category for each library: `series`, `anime` and `movie`. **Required** for every library that is on, and not allowed for a library that is off. The categories tell ratatosk which downloads are its own.

## paths

### `paths.downloads`

**Required** with download clients, otherwise not used. Where finished downloads are, as ratatosk sees them. An absolute path, on the same filesystem as the library roots so imports can hardlink.

### `paths.roots`

**Required**, at least one. The root folder of each library, `series`, `anime` and `movie`, as absolute paths. A library is on when its root is set. Roots must not be, contain or lie inside each other.

The roots are the library: ratatosk never reads or writes outside them, and items whose folders are not inside a root leave the library. See [the roots are the library](/docs/configuration#the-roots-are-the-library).

### `paths.remap`

Optional. When the download client sees the downloads folder under another path than ratatosk does:

```yaml
paths:
  remap:
    - { client: /data/usenet, local: /downloads }
```

Both are absolute paths. A path the client reports under `client` is read under `local`.

## trash

The [TRaSH Guides](https://trash-guides.info) data that scoring uses, from their Git repository.

### `trash.repo`

Default `https://github.com/TRaSH-Guides/Guides`.

### `trash.ref`

The commit to use, as a full 40-character SHA. **Required** with `profiles` in the file, and not allowed without them: then the Profiles page picks commits. Pinning means scores only change when you change the ref, for example in a pull request that a tool such as Renovate opens. A new ref is downloaded on reload; if that fails, the last good config stays.

## profiles

Quality profiles, by library. Leave the whole section out to manage them on the Profiles page instead. See [Quality profiles](/docs/profiles) for how they work.

```yaml
profiles:
  series:
    formats: [{ trash: 15a05bc7c1a36e2b57fd628f8977e2fc, score: 200 }]
    "WEB-1080p": { trashProfile: 72dae194fc92bf828f32cde7744e51a1 }
  anime:
    "Remux-1080p": { trashProfile: 20e0fc959f1f1704bed501f23bdae76f }
  movies:
    "HD Bluray + WEB": { trashProfile: d1d67249d3890e49bc12e275d989a7e9 }
```

### `profiles.series`, `profiles.anime`, `profiles.movies`

The profiles of each library, by name. Names are unique across all three, and an item refers to its profile by name. Anime profiles use Sonarr's qualities and formats, like series.

### `profiles.<library>.formats`

Formats for every profile of that library, listed like a profile's [`formats`](#profiles-library-name-formats). They apply after the TRaSH profile's scores; a profile's own `formats` override them. Because of this key, no profile can be called `formats`.

### `profiles.<library>.<name>.trashProfile`

A TRaSH quality profile to start from, by its `trash_id`: its qualities, cutoff, score thresholds and formats. Everything below changes it.

### `profiles.<library>.<name>.qualities`

The qualities the profile accepts, **lowest first**. Replaces the TRaSH profile's when set. Required without `trashProfile`.

Series and anime: `SDTV`, `DVD`, `WEBDL-480p`, `WEBRip-480p`, `Bluray-480p`, `Bluray-576p`, `HDTV-720p`, `WEBDL-720p`, `WEBRip-720p`, `Bluray-720p`, `HDTV-1080p`, `WEBDL-1080p`, `WEBRip-1080p`, `Bluray-1080p`, `Bluray-1080p Remux`, `HDTV-2160p`, `WEBDL-2160p`, `WEBRip-2160p`, `Bluray-2160p`, `Bluray-2160p Remux`, `Raw-HD`.

Movies: `WORKPRINT`, `CAM`, `TELESYNC`, `TELECINE`, `DVDSCR`, `REGIONAL`, `SDTV`, `DVD`, `DVD-R`, `HDTV-720p`, `HDTV-1080p`, `HDTV-2160p`, `WEBDL-480p`, `WEBDL-720p`, `WEBDL-1080p`, `WEBDL-2160p`, `WEBRip-480p`, `WEBRip-720p`, `WEBRip-1080p`, `WEBRip-2160p`, `Bluray-480p`, `Bluray-576p`, `Bluray-720p`, `Bluray-1080p`, `Bluray-2160p`, `Remux-1080p`, `Remux-2160p`, `BR-DISK`, `Raw-HD`.

### `profiles.<library>.<name>.cutoff`

The quality at which upgrades stop. One of the profile's qualities, or with a TRaSH profile also one of its quality groups (such as `WEB 1080p`). Required without `trashProfile`, which brings its own.

### `profiles.<library>.<name>.minScore`

The lowest custom-format score a release may have to be grabbed. Default: the TRaSH profile's, else 0.

### `profiles.<library>.<name>.cutoffScore`

Once the file in the library has this score, ratatosk stops upgrading it for a better score. At least `minScore`. Default: the TRaSH profile's.

### `profiles.<library>.<name>.formats`

Custom formats to add or rescore, by TRaSH `trash_id`. Use the IDs of the library's app: Sonarr's for series and anime, Radarr's for movies. The same format often has a different ID in each.

```yaml
formats:
  - { trash: b2550eb333d27b75833e25b8c2557b38 }                # TRaSH's score
  - { trash: 15a05bc7c1a36e2b57fd628f8977e2fc, score: -10000 } # your own
```

Without `score`, the format gets TRaSH's score for the profile's score set, else its default. Each ID once per list.

## defaults

The profile new items get, per library. **Required** for every library that is on when `profiles` is in the file, and not allowed without `profiles` (the Profiles page sets defaults then).

### `defaults.seriesProfile`

A profile under `profiles.series`.

### `defaults.animeProfile`

A profile under `profiles.anime`.

### `defaults.movieProfile`

A profile under `profiles.movies`.

## naming

How imported files and folders are named, in Sonarr's and Radarr's token syntax. The defaults are TRaSH's, with the TMDB or TVDB ID in folder names for Jellyfin and Plex. Set only the keys you want to change.

### `naming.series`

The series folder.

```yaml
series: "{Series CleanTitleWithoutYear} {(Series Year)} [{Series ProviderId}]"
```

### `naming.season`

The season folder: `"Season {season:00}"`.

### `naming.episode`

Episode files of standard series. Must contain `{season}` and `{episode}`.

```yaml
episode: "{Series CleanTitleWithoutYear} {(Series Year)} - S{season:00}E{episode:00} - {Episode CleanTitle:90} {[Custom Formats]}{[Quality Full]}{[Mediainfo AudioCodec}{ Mediainfo AudioChannels]}{[MediaInfo VideoDynamicRangeType]}{[Mediainfo VideoCodec]}{-Release Group}"
```

### `naming.daily`

Episode files of daily series. Must contain `{Air-Date}`, or `{season}` and `{episode}`.

### `naming.anime`

Episode files of anime. Must contain `{absolute}`, or `{season}` and `{episode}`.

### `naming.movieFolder`

The movie folder: `"{Movie CleanTitle} ({Release Year}) [tmdbid-{TmdbId}]"`.

### `naming.movie`

Movie files.

```yaml
movie: "{Movie CleanTitle} {(Release Year)} [tmdbid-{TmdbId}] - {{Edition Tags}} {[MediaInfo 3D]}{[Custom Formats]}{[Quality Full]}{[Mediainfo AudioCodec}{ Mediainfo AudioChannels]}{[MediaInfo VideoDynamicRangeType]}{[Mediainfo VideoCodec]}{-Release Group}"
```

### Tokens

`{prefix Token:format suffix}`: text inside the braces is kept only when the token has a value, so `{(Series Year)}` disappears for a series without a year. Case and separators in token names are ignored; an all lower case or all upper case token cases its value the same way, and a `.`, `_` or `-` inside the token replaces spaces (`{Series.CleanTitle}`). `:N` truncates a title, `:00` pads a number. Names may not contain path separators.

Series tokens include `Series Title`, `Series CleanTitle`, `Series TitleYear`, `Series CleanTitleWithoutYear`, `Series TitleThe`, `Series Year`, `season`, `episode`, `absolute`, `Air-Date`, `Episode Title` and `Episode CleanTitle`. Movie tokens include `Movie Title`, `Movie CleanTitle`, `Movie TitleThe`, `Release Year`, `Edition Tags` and `MediaInfo 3D`. Both have `Quality Full`, `Release Group`, `Original Title`, `Custom Formats` (`:a,b` keeps, `:-a,b` drops), `Custom Format:Name`, the IDs and the `MediaInfo` tokens: `Video`, `VideoCodec`, `VideoBitDepth`, `VideoDynamicRange`, `VideoDynamicRangeType`, `Audio`, `AudioCodec`, `AudioChannels`, `AudioLanguages`, `AudioLanguagesAll`, `SubtitleLanguages`, `Simple` and `Full`.

## import

### `import.mode`

`hardlink` (default) or `copy`. Hardlinks need the downloads and the library on one filesystem. Files are never moved out of the downloads folder.

## apiKeys

Optional. Keys for other services that call ratatosk, such as a request app or a media server. Each key is declared here with a name and a scope. Its secret comes from `RATATOSK_API_KEY_<NAME>` or is created on the Integrations page, where it is shown once. A service sends it in the `X-Api-Key` header, and history names the key as the actor (`api:requests_app`).

```yaml
apiKeys:
  - name: requests_app
    scope: requests
  - name: scanner
    scope: read
```

### `apiKeys[].name`

**Required.** Lower case letters, digits and `_`, unique. It names the key's variable: `scanner` reads `RATATOSK_API_KEY_SCANNER`.

### `apiKeys[].scope`

`read` (default): libraries, profiles, request status and the file changes feed. `requests`: all of that, and adding titles and searching for them. A key reaches nothing else.

Webhooks are not declared here: they are set up on the Integrations page (see [integrations](/docs/integrations)), because their URLs often hold a token. They send what Sonarr and Radarr send (On Import, On Upgrade, On Rename, On File Delete, On Series or Movie Delete), so a media server's Sonarr or Radarr webhook takes them as they are.

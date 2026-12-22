---
title: Introduction
group: Start
order: 1
summary: What ratatosk is, what it does for you, and what it leaves out on purpose.
---

ratatosk manages a library of movies, series and anime downloaded from usenet. One program with one database does all of it: it knows what you have and what you want, looks for releases on your Newznab indexers, picks the best one with [TRaSH Guides](https://trash-guides.info) scoring, hands it to a SABnzbd- or NZBGet-compatible service, and imports the result into your library.

> ratatosk is in early development: 0.1.0 is its first release. The config format can still change, and these pages follow the newest release.

## How it works

1. **You add a movie or a series.** Metadata comes from TMDB, and for series optionally TheTVDB, with TheXEM for scene numbering. By default it all goes through [yggdrasil](/docs/metadata), so you need no API keys.
2. **ratatosk looks for it.** It reads each indexer's RSS feed on a schedule and searches for anything wanted and missing. Every release is parsed the way Sonarr and Radarr parse it, matched against TRaSH's custom formats and given a score.
3. **The best release is sent to your download client**, as long as it fits the item's quality profile. Better releases replace it later, up to the profile's cutoff.
4. **The finished download is imported.** Files are hardlinked into the library folder and renamed with TRaSH's naming scheme.

At every step you can step in by hand. Search a single episode, pick a release yourself, block one, import a folder manually, or move a series between libraries.

## Three libraries

Series, anime and movies are separate libraries, each with its own root folder, download category and default quality profile. A library is on when you give it a root folder. If you only want movies, configure only the movie root.

## Without downloads

Indexers and a download client are optional. Leave both out and ratatosk manages the library you already have: it adds the folders you already have through [Library import](/docs/install#an-existing-library), keeps metadata current, names and organises files, reads their audio and subtitle languages, and shows what is missing. Searching, the queue and the blocklist are hidden. Add indexers and a client later and it starts downloading. See the [library-only example](/docs/examples#library-only).

## Declared in a file

Everything ratatosk needs can be written down: [one YAML file](/docs/configuration) for settings and [environment variables](/docs/secrets) for secrets. It never writes that file and reloads it when it changes, so it fits a Git repository and a GitOps setup. If you would rather click, quality profiles and service keys can be set in the UI instead, as long as the file leaves them out.

## Left out on purpose

- **Torrents.** Usenet only.
- **Requests.** Use a request app in front of ratatosk.
- **Users.** One local admin, or admins and viewers from your OIDC provider. No user management.
- **Indexer management.** Indexers are listed in the config file, with no indexer sync.
- **Plugins, custom scripts, calendars, subtitle downloads.** Subtitle files that come with a release are imported with it.

## Next

[Install it](/docs/install), then start from one of the [examples](/docs/examples).

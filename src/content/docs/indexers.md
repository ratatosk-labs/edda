---
title: Indexers
group: Configure
order: 7
summary: Newznab indexers, listed in the config file. Choose which searches use each one, and keep each inside its allowance with limits.
---

ratatosk reads Newznab indexers directly, without Prowlarr. Each indexer is one entry under `indexers.list` in the [config file](/docs/configuration), with its API key in the environment or set on the Status page (see [secrets](/docs/secrets)). Every key is in the [reference](/docs/reference#indexers-list).

```yaml
indexers:
  rssInterval: 15m
  list:
    - name: main
      url: https://indexer.example.com/api
      priority: 1
      limits: { queries: 1000, grabs: 100 }
    - name: anime
      url: https://anime.example.org/api
      noKey: true
      libraries: [anime]
    - name: tiny
      url: https://tiny.example.net/api
      mode: onDemand
      limits: { queries: 10, window: 24h }
```

## How indexers are used

ratatosk asks indexers in three ways:

- **RSS** reads each indexer's newest releases every `rssInterval` and grabs what the library wants. This is how most episodes and movies are found.
- **Automatic searches** look for something specific and grab the best release: the daily search for missing episodes and upgrades, the search after adding an item, the search again after a failed download, and the Search button.
- **Interactive searches** list every release found, rejected ones included, and you pick what to grab.

## Mode

`mode` decides which of these use an indexer:

| `mode` | RSS and automatic searches | Interactive search |
|---|---|---|
| `both` (default) | yes | asked at once |
| `automatic` | yes | no |
| `interactive` | no | asked at once |
| `onDemand` | no | only when you ask |

- **`automatic`** suits an indexer you want working in the background but whose results you do not want in the interactive list.
- **`interactive`** keeps automation away from an indexer, so it is used only when you search by hand. Every interactive search still asks it.
- **`onDemand`** is for an indexer with a very small allowance. No search ever asks it unless you do, so it spends nothing until you choose to.

## Asking an onDemand indexer

An interactive search starts on the other indexers straight away. Each onDemand indexer for the item's library gets an **Ask** button in the search's header, with the queries asking will take and how many the indexer has left:

> Ask Tiny · about 1–2 queries, 7 left

Click it and ratatosk searches that indexer too. Its releases join the same list, ranked with the rest. Each indexer can be asked once per search. A search again within 30 minutes reuses its answer, so asking again costs nothing. The button is greyed out when the indexer has no queries left.

The cost comes from the search plan. A search asks by ID first (TVDB, TMDB or IMDb, as the indexer supports), and moves on to searches by title only when the ID search finds nothing. The lower number is the case where the first searches find releases. The higher one is where every step runs. A search for a whole season or series is several searches, and the cost adds them up. In the rare case where one request returns a full page of 100 releases, the next page costs another query.

## Libraries

`libraries` keeps an indexer to some libraries: any of `series`, `anime` and `movie`. Searches for an item skip the indexers that are not for its library, and the RSS feed asks only for those libraries' categories. An anime indexer, for example, is `libraries: [anime]`. Left out, the indexer is used for every library.

## Limits

`limits` keeps ratatosk inside your account's allowance. Every request except the indexer's capabilities counts:

- **`queries`**: RSS reads and searches per window.
- **`grabs`**: NZB downloads per window.
- **`window`**: `24h` (default) or `1h`, a rolling window, so a query counts until 24 hours after it was made. Counts are kept in the database and survive restarts.
- **`spacing`**: the least time between two requests to the indexer, `2s` by default.

When an indexer reaches a limit it is *limited* until its oldest counted request leaves the window. RSS and searches skip it in the meantime, and the Status page shows when it is back.

RSS comes first. Automatic searches stop using an indexer while its queries left are no more than the RSS reads still due in the window. With a 24h window and `rssInterval: 15m`, that is 96. A backlog search never leaves RSS without queries. Searches you start yourself may use the rest.

At its grab limit an indexer's releases are still considered, but the grab goes to the next best release from another indexer. If there is none, the item waits for the next RSS read or search.

## When an indexer fails

ratatosk backs off from an indexer that fails, as Prowlarr does: 1 minute after the first failure, then 5 minutes, 15 minutes, 30 minutes, 1 hour, 3 hours, 6 hours, 12 hours and 24 hours. Each success steps back one level. If the indexer sends a 429 status with a `Retry-After` time, ratatosk waits exactly that long. A 429 without one, or a Newznab "Request limit reached" answer, pauses it for at least an hour.

A wrong API key or URL (Newznab errors 100 to 199, HTTP 401 or 403) marks the indexer *bad config*. Retrying would not fix that, so ratatosk stops asking until the key or the config changes, or you click **Retry now** on the Status page.

A paused, limited or unconfigured indexer is never dropped silently. Each RSS read and search logs the indexers it skipped and why, and the interactive search names them. An RSS read fails only when no indexer could be read.

## The Status page

The Status page lists every indexer: its state (ok, limited, paused, bad config, or not set up when its key is missing), its last success, its queries and grabs in the window against its limits, and its last RSS read. You can set or remove an indexer's key there, unless it comes from the environment.

Changes to `indexers` in the config file apply within seconds. A new indexer, or one whose URL or key changed, is checked at once, so a wrong key shows on the Status page while you set it up. Counts and backoff belong to the indexer's `name`, so renaming one starts it fresh.

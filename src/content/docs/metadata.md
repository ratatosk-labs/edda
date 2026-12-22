---
title: Metadata and yggdrasil
group: Configure
order: 6
summary: Titles, episodes and posters come from TMDB, TheTVDB and TheXEM, by default through the public yggdrasil, so you need no keys.
---

ratatosk needs to know what exists: movies, series, their seasons and episodes, and how scene releases number them. It gets that from three services:

- **TMDB** for movies and series;
- **TheTVDB**, optionally, for series, as Sonarr uses it;
- **TheXEM** for scene numbering and alternative names.

## The public yggdrasil

By default ratatosk asks [yggdrasil](https://github.com/ratatosk-labs/yggdrasil) at `https://ygg.ratatosk.tv`. yggdrasil holds the API keys and one shared cache, so your ratatosk needs no keys, and the services are not asked the same question by every instance.

yggdrasil only serves metadata. It sees which titles and IDs your ratatosk asks about, and nothing else: not your files, indexers or downloads. Posters are not served through it: they load straight from TMDB's and TheTVDB's image servers.

## Your own keys

To ask the services directly, turn yggdrasil off and give your own keys:

```yaml
metadata:
  url: ""
```

```shell
RATATOSK_TMDB_API_KEY=...   # required: a TMDB v3 key or v4 read access token
RATATOSK_TVDB_API_KEY=...   # optional: turns TheTVDB on
RATATOSK_TVDB_PIN=...       # optional: for keys that need a subscriber PIN
```

The keys can also be set on the Status page. Without a TheTVDB key, series use TMDB only.

## Your own yggdrasil

yggdrasil is one small Go binary with a NixOS module and a container image. Run it with your keys and point `metadata.url` at it. See its [README](https://github.com/ratatosk-labs/yggdrasil).

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Metadata is also provided by TheTVDB and TheXEM. ratatosk's About page carries their names and logos.

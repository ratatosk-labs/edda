---
title: Quality profiles
group: Configure
order: 4
summary: A profile says which qualities an item may have and how releases are scored. Start from a TRaSH profile and change only what you disagree with.
---

Every item has a quality profile. It decides which releases may be grabbed, which one is best, and when to stop upgrading. The scoring comes from [TRaSH Guides](https://trash-guides.info): their custom formats recognise things like the release group, the source, HDR or the codec, and their profiles give each format a score.

## In the file or on the Profiles page

There are two ways to manage profiles, and you pick one:

- **In the file.** A `profiles` section, with `defaults` and a pinned `trash.ref`. The Profiles page shows the profiles and changes nothing. This is the way for Git.
- **On the Profiles page.** Leave `profiles`, `defaults` and `trash.ref` out of the file. The page lists TRaSH's profiles for each library; use the ones you want, pick a default, and change format scores. TRaSH updates are offered there, one profile at a time.

## A profile in the file

Profiles sit under their library, `series`, `anime` or `movies`, and are named after their quality. Most only name a TRaSH profile:

```yaml
profiles:
  series:
    "WEB-1080p": { trashProfile: 72dae194fc92bf828f32cde7744e51a1 }
  movies:
    "HD Bluray + WEB": { trashProfile: d1d67249d3890e49bc12e275d989a7e9 }

defaults:
  seriesProfile: "WEB-1080p"
  movieProfile: "HD Bluray + WEB"
```

The ID is the `trash_id` in TRaSH's JSON files, under `docs/json/sonarr/quality-profiles` and `docs/json/radarr/quality-profiles` in their repository. Anime profiles use Sonarr's.

## Changing scores

TRaSH sets AV1 to −10000 in most profiles, which means never. To allow it instead, give the format your own score:

```yaml
profiles:
  movies:
    "HD Bluray + WEB":
      trashProfile: d1d67249d3890e49bc12e275d989a7e9
      formats: [{ trash: cae4ca30163749b891686f95532519bd, score: 200 }]
```

The Profiles page shows each change against TRaSH's score, here "AV1 −10000 → 200".

### Format IDs differ per app

Sonarr and Radarr keep separate copies of the formats, often with different IDs. AV1 is `15a05bc7c1a36e2b57fd628f8977e2fc` in Sonarr and `cae4ca30163749b891686f95532519bd` in Radarr. Series and anime profiles take Sonarr's IDs, movie profiles Radarr's. A wrong one is caught by `ratatosk validate`:

```text
profiles.movies.formats[0]: no movie TRaSH custom format "15a05bc7c1a36e2b57fd628f8977e2fc" at this ref
```

### Once for every profile of a library

A change you want in all of a library's profiles goes in the library's own `formats`, next to the profiles:

```yaml
profiles:
  series:
    formats: [{ trash: 15a05bc7c1a36e2b57fd628f8977e2fc, score: 200 }] # AV1, Sonarr's ID
    "WEB-1080p": { trashProfile: 72dae194fc92bf828f32cde7744e51a1 }
    "WEB-2160p": { trashProfile: d1498e7d189fbe6c7110ceaabb7473e6 }
  movies:
    formats: [{ trash: cae4ca30163749b891686f95532519bd, score: 200 }] # AV1, Radarr's ID
    "HD Bluray + WEB": { trashProfile: d1d67249d3890e49bc12e275d989a7e9 }
    "UHD Bluray + WEB": { trashProfile: 64fb5f9858489bdac2af690e27c8f42f }
```

The order is: TRaSH's scores, then the library's `formats`, then the profile's own `formats`. So one profile can still differ from the rest.

## Your own qualities and cutoff

A profile can also be written without TRaSH, or change the TRaSH profile's qualities and cutoff:

```yaml
profiles:
  series:
    "Anything HD":
      qualities: [HDTV-720p, WEBDL-720p, HDTV-1080p, WEBDL-1080p, Bluray-1080p] # lowest first
      cutoff: Bluray-1080p
      minScore: 0
```

Qualities are listed lowest first. The cutoff is where quality upgrades stop; `cutoffScore` is where score upgrades stop; `minScore` is the least a release must score to be grabbed. Every key is in the [reference](/docs/reference#profiles), and [Your own profiles](/docs/examples#own-profiles) is a whole file.

## When TRaSH changes

Scores only change when `trash.ref` does. Bump it in a pull request, let `ratatosk validate` check it in CI, and merge. ratatosk downloads the new data on reload; if that fails, it keeps the last good config.

Items whose profile was renamed or removed move to their library's profile if there is exactly one. With several, they stay until you pick one, and the log says which.

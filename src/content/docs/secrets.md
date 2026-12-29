---
title: Secrets
group: Configure
order: 3
summary: Keys and passwords come from environment variables, never the config file. Service keys can be set on the Status page instead.
---

Secrets have fixed names and are read once at start, so changing one needs a restart. None of them belong in the config file.

## The variables

| Variable | When |
|---|---|
| `RATATOSK_INDEXER_<NAME>_API_KEY` | each indexer without `noKey`; `<NAME>` is its `name` in upper case |
| `RATATOSK_CLIENT_<NAME>_API_KEY` | each SABnzbd client; `<NAME>` is its `name` in upper case |
| `RATATOSK_CLIENT_<NAME>_USERNAME`, `RATATOSK_CLIENT_<NAME>_PASSWORD` | each NZBGet client |
| `RATATOSK_OIDC_CLIENT_SECRET` | required with `auth.mode: oidc` |
| `RATATOSK_SESSION_KEY` | optional: at least 32 bytes, base64, to encrypt session cookies. Unset, one is generated and kept in the database |
| `RATATOSK_TMDB_API_KEY` | only with `metadata.url: ""`: a TMDB v3 key or v4 read access token |
| `RATATOSK_TVDB_API_KEY` | optional, with `metadata.url: ""`: turns TheTVDB on |
| `RATATOSK_TVDB_PIN` | optional: TheTVDB subscriber PIN, for keys that need one |
| `RATATOSK_API_KEY_<NAME>` | optional, each key in `apiKeys`; `<NAME>` is its `name` in upper case. Unset, the key is created on the [Integrations page](/docs/integrations) |

An indexer named `main` reads `RATATOSK_INDEXER_MAIN_API_KEY`; a client named `sab` reads `RATATOSK_CLIENT_SAB_API_KEY`.

A session key can be made with:

```shell
openssl rand -base64 32
```

## Or on the Status page

The indexer and download client keys, and the TMDB and TheTVDB keys, can be set on the Status page instead. A variable that is set always wins: the page shows "from RATATOSK_…" and cannot change it. Without the variable, an admin sets the key in a small dialog; it applies at once and the connection is checked again. Keys set this way are stored encrypted and are never shown again.

A service without its key is "not set up". ratatosk still starts, the Status page says which key is missing, and the sidebar's Status entry gets a dot until it is fixed.

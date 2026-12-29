---
title: The config file
group: Configure
order: 1
summary: One YAML file holds every setting. ratatosk reads it, checks it strictly and reloads it when it changes, but never writes it.
---

ratatosk reads its settings from one YAML file, `/config/ratatosk.yaml` unless `--config` says otherwise. Secrets never go in the file; they come from [environment variables](/docs/secrets). Every key is listed in the [reference](/docs/reference), and the [examples](/docs/examples) are complete files to start from.

## Strict

The file is checked before it is used, and every mistake is reported at once:

- unknown keys are errors, so a typo never silently does nothing;
- names, URLs, paths, durations and qualities must be valid;
- library roots must be absolute and must not overlap;
- profiles must exist where defaults point to them, and be of the right kind;
- TRaSH profile and format IDs must exist at the pinned commit.

Mistakes name the key, for example:

```text
profiles.movies.formats[0]: no movie TRaSH custom format "15a05bc7c1a36e2b57fd628f8977e2fc" at this ref
```

## Reloaded on change

ratatosk checks the file every few seconds. A valid change takes effect at once, without a restart. A file with mistakes is not applied: the last good config stays in effect, the mistakes are logged, admins see them in a banner on every page, and the metric `ratatosk_config_reload_failed` is 1.

Changes to `server` and `auth` are the exception: they need a restart, and the banner says so until then.

Polling instead of watching the file means a Kubernetes ConfigMap, which is swapped by symlink, is picked up too.

## Checked in CI

`ratatosk validate` runs the same checks without starting anything, so a pull request can be checked before it is merged:

```shell
ratatosk validate ratatosk.yaml
```

It downloads the TRaSH data for the pinned commit once into a cache (`--cache DIR`), or reads a local copy of TRaSH's `docs/json` folder with `--trash-dir DIR`. Service keys are not needed. With `auth.mode: oidc` it does check that `RATATOSK_OIDC_CLIENT_SECRET` is set, so give it any value in CI.

## Defaults

Every key has a default except the public URL and at least one library root. The [smallest config](/docs/examples#smallest) adds an indexer, a download client and the downloads folder. A partial `naming` block changes only the keys it sets.

## The file or the UI

Some things can be set in either place, but never both at once:

| What | In the file | Otherwise |
|---|---|---|
| Quality profiles and defaults | `profiles`, `defaults`, `trash.ref` | the Profiles page |
| Indexer and download client keys | environment variables | the Status page |
| API key secrets | environment variables | the Integrations page |

When the file has a `profiles` section, the Profiles page shows those profiles and changes nothing. When it leaves the section out, the page lets you pick TRaSH profiles and change their scores, and keeps them in the database. Everything else is file only, except webhooks, which are set up only on the [Integrations page](/docs/integrations).

## The roots are the library

ratatosk keeps items only in folders inside a library root and never touches anything outside the roots. If you change or remove a root, items whose folders are no longer inside one leave the library at the next start or reload. Their files stay where they are. A root that is missing on disk, such as an unmounted share, removes nothing.

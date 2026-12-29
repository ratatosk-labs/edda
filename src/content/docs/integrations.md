---
title: Integrations
group: Configure
order: 8
summary: API keys let other services ask ratatosk for things, and webhooks tell them when files change. Both are on the Integrations page.
---

Other services work with ratatosk in two directions. A request app or a scanner calls ratatosk with an **API key**. A media server hears about new, renamed and deleted files through a **webhook**. The Integrations page in the sidebar holds both, and only admins see it.

## API keys

Each key is declared in the [config file](/docs/reference#apikeys) with a name and a scope:

```yaml
apiKeys:
  - name: requests_app
    scope: requests
  - name: scanner
    scope: read
```

A name tells you which service did something: history shows the key as the actor, such as `api:requests_app`. Give each service its own key, so one can be replaced without touching the others.

### Scopes

| Scope | What the key can do |
|---|---|
| `read` (default) | list the libraries and their profiles, ask for the status of titles, and read the feed of file changes |
| `requests` | all of `read`, and add titles and search for them |

A key reaches nothing else: not the rest of the API and not the web UI. A `read` key that tries to add a title gets a 403 that names the scope it needs.

### The secret

A key's secret comes from `RATATOSK_API_KEY_<NAME>`, with the name in upper case: `scanner` reads `RATATOSK_API_KEY_SCANNER` (see [secrets](/docs/secrets)). Without the variable, create the key on the Integrations page. It is shown once, so copy it into the other service right away.

The table lists each declared key with its scope, where its secret comes from, and when it was last used. **Recreate** makes a new secret, and the old one stops working at once. The trash can removes the secret, and the key does nothing until it is created again. A key whose secret comes from its variable cannot be changed on the page.

A service sends the key in the `X-Api-Key` header.

## Webhooks

A webhook sends a POST to a URL when files change. The body is the JSON that Sonarr and Radarr send, so a service that takes Sonarr or Radarr webhooks takes ratatosk's as they are. Series send what Sonarr sends, and movies what Radarr sends.

Webhooks are set up only on the Integrations page, not in the config file, because their URLs often hold a token.

### Triggers

| Trigger | Sent when |
|---|---|
| On Import | a download or a manual import adds a file |
| On Upgrade | an import replaces a file with a better one |
| On Rename | files or a folder are renamed or moved, or a file is assigned to another episode or movie |
| On File Delete | a file is deleted or found missing from disk. A file replaced by an upgrade is sent as On Upgrade instead |
| On Series or Movie Delete | a series or movie is deleted |

### Adding one

**Add webhook** asks for a name, the URL and at least one trigger. **Test** sends Sonarr's test event to the URL without saving, so you can check that the service answers. Click the pen to edit a webhook. The URL is never shown again: leave it empty to keep the one that is saved. The red trash can deletes the webhook.

The table shows each webhook's site (only the scheme and host of its URL), its triggers, its last delivery, and its last error if there was one.

### Delivery

ratatosk checks history every few seconds and sends each change in order. A webhook starts from the moment it is added, so earlier changes are not sent.

A change that is not delivered is tried again after 1, 5, 15 and 30 minutes, then every hour. A change is sent at least once, so now and then a service may get one twice. A change more than a day old is skipped rather than sent late: by then the other service has usually found it with its own scan.

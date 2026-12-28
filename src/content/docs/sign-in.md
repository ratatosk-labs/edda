---
title: Signing in
group: Configure
order: 5
summary: One local admin by default, or admins and viewers from your OIDC provider, or no login at all behind your own.
---

ratatosk has three ways to sign in, set by [`auth.mode`](/docs/reference#auth-mode). Changing them needs a restart.

## Local admin

The default, without an `auth` section. There is one account, `admin`, and no other users.

While there is no admin yet, every start logs a new one-time setup code. Open ratatosk, enter the code and choose a password of at least 12 characters. Failed sign-ins are slowed down to one try a second and logged with the address they came from.

To reset the password, delete the account and set it up again:

```shell
ratatosk reset-admin
```

then restart ratatosk and use the new setup code from its log. Sessions from before the reset stop working.

## OIDC

Sign in through any OIDC provider, such as Authentik, Keycloak or [Pocket ID](https://pocket-id.org). ratatosk has no ties to any of them, though Pocket ID is a favourite: its UI components are what ratatosk is built with. ratatosk asks for the `openid profile email groups` scopes and decides the role from the `groups` claim:

```yaml
auth:
  issuer: https://id.example.com
  clientID: ratatosk
  adminGroup: ratatosk_admins
  viewerGroup: ratatosk
```

- members of `adminGroup` can do everything;
- members of `viewerGroup` can look but change nothing;
- anyone else is refused.

At the provider, register a client with the redirect URL `<server.publicURL>/auth/callback`, for example `https://ratatosk.example.com/auth/callback`, and put its secret in `RATATOSK_OIDC_CLIENT_SECRET`.

Roles are read at every sign-in. A session lasts 7 days from the last visit and at most 30 days from sign-in, so a role taken away at the provider applies by then.

## No login

```yaml
auth:
  mode: none
```

Everyone who can reach ratatosk is an admin. Use it only on a network you trust, or behind a proxy that signs people in first. Every start logs a warning.

## In every mode

Session cookies are encrypted, `HttpOnly` and `SameSite=Lax`, and `Secure` when `server.publicURL` is `https`. Every response carries a strict Content Security Policy. `/healthz`, `/readyz` and `/metrics` need no login, and the metrics hold no titles.

ratatosk connects to the indexer and download client URLs in the config file, internal addresses included, and an admin's manual import may read any path under the downloads folder and the library roots. Whoever can change the config file, or is an admin, decides what ratatosk talks to and reads, so keep both to people you trust. Behind a proxy with `https`, set `server.publicURL` to the `https` address so cookies are marked `Secure`.

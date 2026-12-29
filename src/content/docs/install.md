---
title: Install
group: Start
order: 2
summary: Run the container or the NixOS module, give it a config file and your folders, and sign in with the setup code.
---

ratatosk is one static binary, shipped as a small container image (distroless, runs as user 65532) and as a Nix flake with a NixOS module. It needs:

- a **config file**, by default `/config/ratatosk.yaml`;
- a **data folder** for its SQLite database and caches, by default the config file's folder;
- your **download folder and library folders**, at the paths the config names.

> Images are on GitHub's container registry: a tag per release such as `0.1.12`, `latest` for the newest release, and `dev` for the newest build of the main branch.

## Docker Compose

```yaml title="compose.yaml"
services:
  ratatosk:
    image: ghcr.io/ratatosk-labs/ratatosk:0.1.12 # or latest
    restart: unless-stopped
    user: "1000:1000" # owns /config and can write to /data
    ports:
      - "8080:8080"
    environment:
      RATATOSK_INDEXER_MAIN_API_KEY: ${MAIN_API_KEY}
      RATATOSK_CLIENT_SAB_API_KEY: ${SAB_API_KEY}
    volumes:
      - ./config:/config
      - /srv/data:/data
```

with `./config/ratatosk.yaml` holding, for example, [the smallest config](/docs/examples#smallest). The keys can also be left out and set on the Status page later.

## NixOS

The repository is a flake. Its NixOS module runs ratatosk as a systemd service, with the config written in Nix:

```nix title="flake.nix"
{
  inputs.ratatosk.url = "github:ratatosk-labs/ratatosk";

  outputs = { nixpkgs, ratatosk, ... }: {
    nixosConfigurations.media = nixpkgs.lib.nixosSystem {
      system = "x86_64-linux";
      modules = [
        ratatosk.nixosModules.default
        ./configuration.nix
      ];
    };
  };
}
```

```nix title="configuration.nix"
{
  services.ratatosk = {
    enable = true;
    group = "media"; # shared with the download client: ratatosk hardlinks its downloads
    environmentFile = "/run/secrets/ratatosk.env"; # RATATOSK_INDEXER_MAIN_API_KEY=… and so on
    settings = {
      server.publicURL = "https://ratatosk.example.com";
      indexers.list = [
        { name = "main"; url = "https://indexer.example.com/api"; }
      ];
      clients = [
        { name = "sab"; type = "sabnzbd"; url = "http://127.0.0.1:8080"; category = { series = "tv"; movie = "movies"; }; }
      ];
      paths = {
        downloads = "/data/usenet";
        roots = { series = "/data/media/tv"; movie = "/data/media/movies"; };
      };
    };
  };
}
```

`settings` takes the same keys as [ratatosk.yaml](/docs/reference), and a change restarts the service. To keep the YAML file instead, and have ratatosk reload it without a restart, point `configFile` at it: `services.ratatosk.configFile = "/etc/ratatosk/ratatosk.yaml";`. Never put keys in `settings`: everything there ends up in the world-readable Nix store. They belong in `environmentFile`, or on the Status page.

| Option | Default | |
|---|---|---|
| `enable` | `false` | |
| `settings` | `{ }` | the config, as Nix |
| `configFile` | from `settings` | a config file of your own |
| `environmentFile` | none | secrets, as `KEY=value` lines |
| `dataDir` | `/var/lib/ratatosk` | database and caches |
| `user`, `group` | `ratatosk` | created when left at the default |
| `package` | this flake's | |

The service runs with umask `0002`, so the folders and copies it makes are group-writable, for the download client and media server in the same group. `nix run github:ratatosk-labs/ratatosk -- validate ratatosk.yaml` checks a file without installing anything.

## Folders and hardlinks

ratatosk imports by **hardlinking** finished downloads into the library. That is instant and uses no extra space, but only works when the downloads and the library are on the **same filesystem**. Mount one parent folder that holds both, as `/data` above, and give the download client the same mount:

```text
/data
├── usenet          paths.downloads, and where SABnzbd puts finished jobs
└── media
    ├── tv          paths.roots.series
    ├── anime       paths.roots.anime
    └── movies      paths.roots.movie
```

If the download client sees the downloads under a different path, map it with [`paths.remap`](/docs/reference#paths-remap). Set [`import.mode: copy`](/docs/reference#import-mode) if hardlinks are impossible.

The data folder holds a SQLite database. Put it on local or block storage, never on NFS or SMB: SQLite needs working file locks.

## First sign-in

Without an `auth` section ratatosk has a single local admin. On the first start it logs a one-time setup code:

```shell
docker compose logs ratatosk | grep -i "setup code"   # Docker
journalctl -u ratatosk | grep -i "setup code"        # NixOS
```

Open ratatosk, enter the code and choose a password of at least 12 characters. The code makes sure that whoever reaches a new instance first cannot claim it. To start over, run `ratatosk reset-admin` and restart. For sign-in through an OIDC provider, see [Signing in](/docs/sign-in).

## An existing library

Point the library roots at the folders you already have, then open **Import**. Its **Folders** tab lists every folder in the roots that is not in the library yet:

- **Identified**: the folder's name carries a TVDB or TMDB id, such as `Breaking Bad (2008) [tvdbid-81189]` or `Inception (2010) [tmdbid-27205]`. Each row shows what the id is. Import them all at once.
- **Not identified**: no id in the name, or one that is not found. Nothing is guessed: identify each folder by searching for it, and it moves to the first list.

Imported items get their library's default profile. Only what is on disk is monitored, the episodes you have and the seasons they are in, so episodes those seasons gain later are picked up too. Nothing is searched at import. From then on RSS finds new episodes and better releases; to fill gaps, monitor the episodes you are missing and they are searched like any other. Files are left where they are; [rename](/docs/reference#naming) them later if you want ratatosk's names.

## Kubernetes

The same image works in a cluster. The config can come from a ConfigMap: ratatosk polls the file every few seconds, so ConfigMap updates are picked up without a restart. Secrets can come from a Secret with `envFrom`. Use a ReadWriteOnce volume for the data folder.

Probes and monitoring:

| Path | |
|---|---|
| `/healthz` | liveness: the process answers |
| `/readyz` | readiness: the database answers |
| `/metrics` | Prometheus metrics, without titles |

## Commands

```shell
ratatosk serve [--config /config/ratatosk.yaml] [--data-dir DIR]
ratatosk validate [--cache DIR] [--trash-dir DIR] FILE   # checks a config file; exits non-zero on mistakes
ratatosk reset-admin [--config FILE] [--data-dir DIR]   # removes the local admin; the next start logs a setup code
ratatosk version
```

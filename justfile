# list recipes
default:
    @just --list

# the site with hot reload on http://localhost:5173
dev:
    pnpm install --frozen-lockfile
    pnpm dev

# build into build/
build:
    pnpm install --frozen-lockfile
    pnpm build

# type-check, and validate every example config with ratatosk (RATATOSK=path/to/binary)
check *trash_dir:
    pnpm check
    scripts/check-examples.sh {{ trash_dir }}

# serve the built site on http://localhost:4173
preview: build
    pnpm preview

# the site as Nix builds it
nix:
    nix build .#default

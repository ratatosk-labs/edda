#!/usr/bin/env bash
# Validates every example config with `ratatosk validate` (TRaSH IDs included).
#   RATATOSK=path/to/ratatosk scripts/check-examples.sh [--trash-dir DIR]
set -euo pipefail
cd "$(dirname "$0")/.."
bin=${RATATOSK:-ratatosk}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fail=0
for f in src/content/examples/*.yaml; do
	cp "$f" "$tmp/$(basename "$f")"
	# secrets are not part of the files; oidc needs its client secret to load
	if ! env -i PATH="$PATH" HOME="${HOME:-$tmp}" RATATOSK_OIDC_CLIENT_SECRET=example \
		"$bin" validate "$@" "$tmp/$(basename "$f")"; then
		fail=1
	fi
done
exit $fail

#!/usr/bin/env bash
# Builds the Firefox extension and signs it on AMO as an unlisted (private, self-distributed) add-on.
# Credentials come from WEB_EXT_API_KEY / WEB_EXT_API_SECRET when set, otherwise from the macOS
# Keychain entries `amo-jwt-issuer` and `amo-jwt-secret` (see README → Releasing).
# They're passed to web-ext through the environment, never as arguments, so they don't show up in `ps`.
set -euo pipefail

keychain() {
  security find-generic-password -a "$USER" -s "$1" -w 2>/dev/null || {
    echo "No Keychain entry '$1'. Set up the AMO API key first (README → Releasing)." >&2
    exit 1
  }
}

if [[ -z "${WEB_EXT_API_KEY:-}" || -z "${WEB_EXT_API_SECRET:-}" ]]; then
  if ! command -v security >/dev/null; then
    echo "Set WEB_EXT_API_KEY and WEB_EXT_API_SECRET (the AMO JWT issuer and secret)." >&2
    exit 1
  fi
  WEB_EXT_API_KEY="$(keychain amo-jwt-issuer)"
  WEB_EXT_API_SECRET="$(keychain amo-jwt-secret)"
  export WEB_EXT_API_KEY WEB_EXT_API_SECRET
fi

pnpm build:firefox
# AMO rejects a version it has already signed; release-please bumps `version` for each release.
pnpm exec web-ext sign --channel unlisted --source-dir .output/firefox-mv3 --artifacts-dir .output/signed

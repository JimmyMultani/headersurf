#!/usr/bin/env bash
# Builds the Firefox extension and signs it on AMO as an unlisted (private, self-distributed) add-on,
# leaving the signed .xpi in .output/signed/.
#
# Resumable: if AMO already has this version (e.g. an earlier run timed out waiting for approval),
# the upload is skipped and the script just waits for AMO to sign it, then downloads it.
#
# Credentials come from WEB_EXT_API_KEY / WEB_EXT_API_SECRET when set, otherwise from the macOS
# Keychain entries `amo-jwt-issuer` and `amo-jwt-secret` (see README → Releasing).
# They're passed through the environment, never as arguments, so they don't show up in `ps`.
set -euo pipefail

tools="$(cd "$(dirname "$0")" && pwd)"
manifest=.output/firefox-mv3/manifest.json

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

set +e
node "$tools/amo-signed-xpi.mjs" exists "$manifest"
found=$?
set -e

case "$found" in
  0) echo "Skipping upload; waiting for AMO to sign the existing upload." ;;
  3) pnpm exec web-ext sign --channel unlisted --approval-timeout 0 --source-dir .output/firefox-mv3 ;;
  *) exit "$found" ;;
esac

node "$tools/amo-signed-xpi.mjs" download "$manifest" .output/signed \
  --timeout-minutes "${AMO_APPROVAL_TIMEOUT_MINUTES:-60}"

#!/usr/bin/env bash
# Regenerates public/icon/*.png (picked up by WXT for the manifest) from the SVGs in assets/icon/.
# 16px uses icon-16.svg, a simplified version that stays crisp in the toolbar.
# Needs rsvg-convert: `brew install librsvg`.
set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v rsvg-convert >/dev/null; then
  echo "rsvg-convert not found. Install it with: brew install librsvg" >&2
  exit 1
fi

mkdir -p public/icon
rsvg-convert -w 16 -h 16 assets/icon/icon-16.svg -o public/icon/16.png
for size in 32 48 96 128; do
  rsvg-convert -w "$size" -h "$size" assets/icon/icon.svg -o "public/icon/$size.png"
done
echo "Wrote public/icon/{16,32,48,96,128}.png"

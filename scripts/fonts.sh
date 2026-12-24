#!/usr/bin/env bash
# Makes the three font files from their free sources (SIL Open Font License, see licenses/).
# Run it only when a page needs a new character: add the character to CHARS, run this, and commit the result.
# The names stay in the files, as the license is one of them.
# Needs: pip install fonttools==4.67.0 brotli
set -euo pipefail
CHARS="U+0020-007E,U+00A0,U+00A7,U+00A9,U+00B0,U+00B1,U+00B7,U+00BC-00BE,U+00D7,U+00E9,U+2013,U+2014,U+2018,U+2019,U+201C,U+201D,U+2022,U+2026,U+2032,U+2033,U+2192,U+2212"
FEATURES="kern,liga,calt,ccmp,locl,mark,mkmk,tnum,case"
root=$(cd "$(dirname "$0")/.." && pwd); tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT; cd "$tmp"
npm pack --silent @fontsource-variable/archivo@5.3.1 @fontsource/b612-mono@5.3.1 >/dev/null
for f in *.tgz; do mkdir "${f%.tgz}"; tar xzf "$f" -C "${f%.tgz}"; done
A=$(echo fontsource-variable-archivo-*/package/files); B=$(echo fontsource-b612-mono-*/package/files)
fonttools varLib.instancer -q "$A/archivo-latin-standard-italic.woff2" wght=900 wdth=118 -o display.ttf
fonttools varLib.instancer -q "$A/archivo-latin-standard-normal.woff2" wght=400:700 wdth=100 -o text.ttf
for n in display text; do pyftsubset $n.ttf --unicodes="$CHARS" --layout-features="$FEATURES" --name-IDs="*" --flavor=woff2 --output-file="$root/src/k/fonts/$n.woff2"; done
pyftsubset "$B/b612-mono-latin-400-normal.woff2" --unicodes="$CHARS" --layout-features="$FEATURES" --name-IDs="*" --flavor=woff2 --output-file="$root/src/k/fonts/mono.woff2"
# Share pictures are drawn at build time by a tool that can't read woff2.
fonttools ttLib.woff2 decompress -o share.ttf display.ttf
pyftsubset share.ttf --unicodes="$CHARS" --layout-features=kern --name-IDs="*" --output-file="$root/lib/fonts/display.ttf"
# The old pages have the same files at a fixed address.
if [ -d "$root/app/(old)" ]; then cp "$root"/src/k/fonts/*.woff2 "$root/public/fonts/"; fi

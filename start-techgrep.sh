#!/bin/sh
set -eu
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  printf '%s\n' "Techgrep needs Node.js 22.12 or newer. Node.js 24 is recommended." >&2
  exit 1
fi
exec node scripts/start.mjs "$@"

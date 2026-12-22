#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
command -v node >/dev/null || { echo 'Install Node.js 24.22.3+ (24.x) or 26.13.1+ (including npm), then rerun this command.' >&2; exit 1; }
exec node scripts/install.mjs "$@"

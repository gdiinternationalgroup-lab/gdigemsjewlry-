#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Usage: $0 <staging|production> <target-commit-sha-run-id-attempt> [academy]" >&2
  exit 2
fi
exec "$SCRIPT_DIR/deploy.sh" "$1" "$2" "${3:-academy}"

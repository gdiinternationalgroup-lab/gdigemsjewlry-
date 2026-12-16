#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <staging|production> <target-commit-sha-run-id-attempt>" >&2
  exit 2
fi
exec "$SCRIPT_DIR/deploy.sh" "$1" "$2"

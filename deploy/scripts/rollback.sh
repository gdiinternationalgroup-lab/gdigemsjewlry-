#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <staging|production> <previously-healthy-target-release-tag>" >&2
  exit 2
fi
TARGET="$1"
RELEASE_TAG="$2"
case "$TARGET" in staging|production) ;; *) echo "Target must be staging or production" >&2; exit 2 ;; esac

# deploy.sh validates that the immutable tag is for this target, waits for health,
# and attempts to restore the currently recorded release if this rollback fails.
echo "Requesting $TARGET rollback to the exact previously verified image tag."
exec "$SCRIPT_DIR/deploy.sh" "$TARGET" "$RELEASE_TAG"

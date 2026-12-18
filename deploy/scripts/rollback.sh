#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
if [[ $# -lt 2 || $# -gt 3 ]]; then
  echo "Usage: $0 <staging|production> <previously-healthy-target-release-tag> [academy|master-os|shop|service-hub]" >&2
  exit 2
fi
TARGET="$1"
RELEASE_TAG="$2"
SERVICE="${3:-academy}"
case "$TARGET" in staging|production) ;; *) echo "Target must be staging or production" >&2; exit 2 ;; esac

# deploy.sh validates that the immutable tag is for this target, waits for health,
# and attempts to restore the currently recorded release if this rollback fails.
echo "Requesting $TARGET/$SERVICE rollback to the exact previously verified image tag."
exec "$SCRIPT_DIR/deploy.sh" "$TARGET" "$RELEASE_TAG" "$SERVICE"

#!/usr/bin/env bash
set -Eeuo pipefail

TARGET="${1:-}"
RELEASE_TAG="${2:-}"
case "$TARGET" in staging|production) ;; *) echo "Usage: $0 <staging|production> <immutable-image-tag>" >&2; exit 2 ;; esac
TAG_PATTERN="^${TARGET}-[a-f0-9]{40}-[0-9]+-[0-9]+$"
[[ "$RELEASE_TAG" =~ $TAG_PATTERN ]] || { echo "Release tag must be <target>-<commit-sha>-<run-id>-<attempt>" >&2; exit 2; }

ROOT="${GDI_DEPLOY_ROOT:-/opt/gdi-ecosystem}"
SHARED="$ROOT/shared"
REPO="${GDI_DEPLOY_REPO:-$ROOT/repository}"
ENV_FILE="$SHARED/$TARGET.env"
STATE_FILE="$SHARED/$TARGET-current-release"
COMPOSE=(docker compose --project-directory "$REPO" --env-file "$ENV_FILE" -f "$REPO/docker-compose.yml")
[[ "$TARGET" == staging ]] && COMPOSE+=( -f "$REPO/docker-compose.staging.yml" )

for f in "$ENV_FILE" "$REPO/docker-compose.yml" "$REPO/docker-compose.staging.yml"; do
  [[ -f "$f" ]] || { echo "Required deployment file missing: $f" >&2; exit 1; }
done
[[ -r "$ENV_FILE" ]] || { echo "Cannot read $ENV_FILE" >&2; exit 1; }
[[ "$(stat -c '%a' "$ENV_FILE")" == 600 ]] || { echo "Require $ENV_FILE mode 0600 (owner-only)" >&2; exit 1; }
mkdir -p "$SHARED"
chmod 700 "$SHARED"

export GDI_RELEASE_TAG="$RELEASE_TAG"
"${COMPOSE[@]}" config --quiet
PREVIOUS=""
if [[ -f "$STATE_FILE" ]]; then
  PREVIOUS="$(cat "$STATE_FILE")"
  [[ "$PREVIOUS" =~ $TAG_PATTERN ]] || { echo "Invalid previous release record; stop for owner review" >&2; exit 1; }
fi
echo "Pulling release $RELEASE_TAG for $TARGET"
"${COMPOSE[@]}" pull

if "${COMPOSE[@]}" up -d --no-build --wait --wait-timeout 180; then
  printf '%s\n' "$RELEASE_TAG" > "$STATE_FILE.tmp"
  chmod 600 "$STATE_FILE.tmp"
  mv "$STATE_FILE.tmp" "$STATE_FILE"
  echo "Release $RELEASE_TAG is healthy on $TARGET"
  exit 0
fi

echo "Deployment failed; attempting rollback" >&2
if [[ -n "$PREVIOUS" && "$PREVIOUS" != "$RELEASE_TAG" ]]; then
  export GDI_RELEASE_TAG="$PREVIOUS"
  if "${COMPOSE[@]}" pull && "${COMPOSE[@]}" up -d --no-build --wait --wait-timeout 180; then
    echo "Rolled back to $PREVIOUS. State file unchanged." >&2
    exit 1
  fi
fi
# No cleanup or volume/network pruning is done. Leave containers for owner diagnosis if no known-good image.
echo "No healthy previous release could be restored. Existing resources were not pruned." >&2
exit 1

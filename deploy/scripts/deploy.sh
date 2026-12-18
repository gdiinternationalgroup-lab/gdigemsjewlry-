#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-}"
RELEASE_TAG="${2:-}"
SERVICE="${3:-academy}"
case "$TARGET" in staging|production) ;; *) echo "Usage: $0 <staging|production> <immutable-image-tag> [academy|master-os|shop|service-hub]" >&2; exit 2 ;; esac
case "$SERVICE" in academy|master-os|shop|service-hub) ;; *) echo "Service must be academy, master-os, shop, or service-hub" >&2; exit 2 ;; esac
TAG_PATTERN="^${TARGET}-[a-f0-9]{40}-[0-9]+-[0-9]+$"
[[ "$RELEASE_TAG" =~ $TAG_PATTERN ]] || { echo "Release tag must be <target>-<commit-sha>-<run-id>-<attempt>" >&2; exit 2; }

ROOT="${GDI_DEPLOY_ROOT:-/opt/gdi-ecosystem}"
SHARED="$ROOT/shared"
REPO="${GDI_DEPLOY_REPO:-$ROOT/repository}"
ENV_FILE="$SHARED/$TARGET.env"
STATE_FILE="$SHARED/$TARGET-$SERVICE-current-release"
# Trust the protected target env file for Compose interpolation, not ambient runner variables.
COMPOSE=(env \
  -u GDI_COMPOSE_PROJECT -u GDI_NETWORK_NAME -u GDI_IMAGE_PREFIX \
  -u GDI_APP_MEMORY_LIMIT -u GDI_APP_CPUS \
  -u ACADEMY_BIND_PORT -u MASTER_OS_BIND_PORT -u SHOP_BIND_PORT -u SERVICE_HUB_BIND_PORT \
  -u NEXT_PUBLIC_COMPANION_APK_URL -u COMPOSE_FILE -u COMPOSE_ENV_FILES -u COMPOSE_PROFILES -u COMPOSE_PROJECT_NAME \
  -u DOCKER_HOST -u DOCKER_CONTEXT \
  docker compose --project-directory "$REPO" --env-file "$ENV_FILE" -f "$REPO/docker-compose.yml")
[[ "$TARGET" == staging ]] && COMPOSE+=( -f "$REPO/docker-compose.staging.yml" )

for f in "$ENV_FILE" "$REPO/docker-compose.yml" "$REPO/docker-compose.staging.yml"; do
  [[ -f "$f" ]] || { echo "Required deployment file missing: $f" >&2; exit 1; }
done
[[ -r "$ENV_FILE" ]] || { echo "Cannot read $ENV_FILE" >&2; exit 1; }
[[ "$(stat -c '%a' "$ENV_FILE")" == 600 ]] || { echo "Require $ENV_FILE mode 0600 (owner-only)" >&2; exit 1; }
[[ ! -L "$SHARED" ]] || { echo "Refusing symlinked protected deployment directory: $SHARED" >&2; exit 1; }
mkdir -p -- "$SHARED"
[[ -d "$SHARED" && ! -L "$SHARED" ]] || { echo "Protected deployment directory is missing or symlinked: $SHARED" >&2; exit 1; }
chmod 700 -- "$SHARED"
"$SCRIPT_DIR/validate-env.sh" "$TARGET" "$ENV_FILE" "gdiinternationalgroup-lab/gdigemsjewlry-" "$ROOT"

export GDI_RELEASE_TAG="$RELEASE_TAG"
"${COMPOSE[@]}" config --quiet
PREVIOUS=""
if [[ -f "$STATE_FILE" ]]; then
  PREVIOUS="$(cat "$STATE_FILE")"
  [[ "$PREVIOUS" =~ $TAG_PATTERN ]] || { echo "Invalid previous release record; stop for owner review" >&2; exit 1; }
fi
echo "Pulling release $RELEASE_TAG for $TARGET service $SERVICE"
"${COMPOSE[@]}" pull "$SERVICE"

if "${COMPOSE[@]}" up -d --no-build --wait --wait-timeout 180 "$SERVICE"; then
  printf '%s\n' "$RELEASE_TAG" > "$STATE_FILE.tmp"
  chmod 600 "$STATE_FILE.tmp"
  mv "$STATE_FILE.tmp" "$STATE_FILE"
  echo "Release $RELEASE_TAG is healthy on $TARGET/$SERVICE"
  exit 0
fi

echo "Deployment failed for $TARGET/$SERVICE; attempting rollback" >&2
if [[ -n "$PREVIOUS" && "$PREVIOUS" != "$RELEASE_TAG" ]]; then
  export GDI_RELEASE_TAG="$PREVIOUS"
  if "${COMPOSE[@]}" pull "$SERVICE" && "${COMPOSE[@]}" up -d --no-build --wait --wait-timeout 180 "$SERVICE"; then
    echo "Rolled back $TARGET/$SERVICE to $PREVIOUS. State file unchanged." >&2
    exit 1
  fi
fi
# No cleanup or volume/network pruning is done. Leave containers for owner diagnosis if no known-good image.
echo "No healthy previous release could be restored for $TARGET/$SERVICE. Existing resources were not pruned." >&2
exit 1

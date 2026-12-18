#!/usr/bin/env bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
TARGET="${1:-}"
case "$TARGET" in staging|production) ;; *) echo "Usage: $0 <staging|production>" >&2; exit 2 ;; esac
ROOT="${GDI_DEPLOY_ROOT:-/opt/gdi-ecosystem}"
ENV_FILE="$ROOT/shared/$TARGET.env"
REPO="${GDI_DEPLOY_REPO:-$ROOT/repository}"

printf 'Target: %s\nRoot: %s\nRepository: %s\n' "$TARGET" "$ROOT" "$REPO"
command -v docker >/dev/null || { echo 'Docker CLI unavailable' >&2; exit 1; }
DOCKER=(env \
  -u DOCKER_HOST -u DOCKER_CONTEXT -u COMPOSE_FILE -u COMPOSE_ENV_FILES -u COMPOSE_PROFILES -u COMPOSE_PROJECT_NAME \
  docker)
"${DOCKER[@]}" compose version
[[ -r "$ENV_FILE" ]] || { echo "Missing protected env file $ENV_FILE" >&2; exit 1; }
[[ "$(stat -c '%a' "$ENV_FILE")" == 600 ]] || { echo "Require $ENV_FILE mode 0600 (owner-only)" >&2; exit 1; }
[[ -f "$REPO/docker-compose.yml" && -f "$REPO/docker-compose.staging.yml" ]] || { echo "Deployment checkout is incomplete at $REPO" >&2; exit 1; }
# Trust the protected target env file for Compose interpolation, not ambient host variables.
ARGS=(env \
  -u GDI_COMPOSE_PROJECT -u GDI_NETWORK_NAME -u GDI_IMAGE_PREFIX \
  -u GDI_APP_MEMORY_LIMIT -u GDI_APP_CPUS \
  -u ACADEMY_BIND_PORT -u MASTER_OS_BIND_PORT -u SHOP_BIND_PORT -u SERVICE_HUB_BIND_PORT \
  -u NEXT_PUBLIC_COMPANION_APK_URL -u COMPOSE_FILE -u COMPOSE_ENV_FILES -u COMPOSE_PROFILES -u COMPOSE_PROJECT_NAME \
  -u DOCKER_HOST -u DOCKER_CONTEXT \
  docker compose --project-directory "$REPO" --env-file "$ENV_FILE" -f "$REPO/docker-compose.yml")
[[ "$TARGET" == staging ]] && ARGS+=( -f "$REPO/docker-compose.staging.yml" )
"$SCRIPT_DIR/validate-env.sh" "$TARGET" "$ENV_FILE" "gdiinternationalgroup-lab/gdigemsjewlry-" "$ROOT"
GDI_RELEASE_TAG=preflight "${ARGS[@]}" config --quiet

printf '\nRead-only host and workload inventory:\n'
"${DOCKER[@]}" info --format 'Server={{.Name}} StorageDriver={{.Driver}} Cgroup={{.CgroupVersion}}'
"${DOCKER[@]}" ps --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}'
"${DOCKER[@]}" network ls
if command -v ss >/dev/null; then
  ss -lnt
elif command -v netstat >/dev/null; then
  netstat -lnt
else
  echo 'Neither ss nor netstat found; owner must verify occupied ports manually.'
fi
printf '\nCompose and protected-file checks passed. Nothing was started/stopped and no proxy, firewall, database, image or Docker resource was changed.\n'

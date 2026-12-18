#!/usr/bin/env bash
set -Eeuo pipefail

TARGET="${1:-}"
ENV_FILE="${2:-}"
EXPECTED_REPOSITORY="${3:-gdiinternationalgroup-lab/gdigemsjewlry-}"
ROOT="${4:-${GDI_DEPLOY_ROOT:-/opt/gdi-ecosystem}}"

case "$TARGET" in staging|production) ;; *) echo "Usage: $0 <staging|production> <protected-env-file> [repository] [deploy-root]" >&2; exit 2 ;; esac
[[ "$EXPECTED_REPOSITORY" == "gdiinternationalgroup-lab/gdigemsjewlry-" ]] || { echo "Unexpected repository; deployment config is pinned to gdiinternationalgroup-lab/gdigemsjewlry-." >&2; exit 1; }
EXPECTED_ENV_FILE="$ROOT/shared/$TARGET.env"
[[ "$ENV_FILE" == "$EXPECTED_ENV_FILE" ]] || { echo "Expected protected deployment file $EXPECTED_ENV_FILE" >&2; exit 1; }
[[ -d "$ROOT/shared" && ! -L "$ROOT/shared" ]] || { echo "Protected deployment directory is missing or symlinked: $ROOT/shared" >&2; exit 1; }
[[ "$(stat -c '%a' "$ROOT/shared")" == 700 ]] || { echo "Require $ROOT/shared mode 0700" >&2; exit 1; }
[[ -f "$ENV_FILE" && ! -L "$ENV_FILE" && -r "$ENV_FILE" ]] || { echo "Protected deployment file is missing, unreadable, or symlinked: $ENV_FILE" >&2; exit 1; }
[[ "$(stat -c '%a' "$ENV_FILE")" == 600 ]] || { echo "Require $ENV_FILE mode 0600" >&2; exit 1; }

# Deployment config is intentionally allowlisted. Compose uses it only for
# interpolation; it is not injected into app containers.
declare -A values=()
declare -A allowed=(
  [GDI_COMPOSE_PROJECT]=1
  [GDI_NETWORK_NAME]=1
  [GDI_IMAGE_PREFIX]=1
  [GDI_RELEASE_TAG]=1
  [GDI_PUBLIC_SITE_ONLY]=1
  [GDI_APP_MEMORY_LIMIT]=1
  [GDI_APP_CPUS]=1
  [ACADEMY_BIND_PORT]=1
  [NEXT_PUBLIC_SUPABASE_URL]=1
  [NEXT_PUBLIC_SUPABASE_ANON_KEY]=1
  [NEXT_PUBLIC_COMPANION_APK_URL]=1
  [NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION]=1
  [NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT]=1
  [NEXT_PUBLIC_ENABLE_STUDENT_QR]=1
  [NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES]=1
  [NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE]=1
  [NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT]=1
  [NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER]=1
  [GDI_ENABLE_ATTENDANCE_SCANNER]=1
)

while IFS= read -r line || [[ -n "$line" ]]; do
  line="${line%$'\r'}"
  [[ "$line" =~ ^[[:space:]]*$ || "$line" =~ ^[[:space:]]*# ]] && continue
  if [[ ! "$line" =~ ^([A-Za-z_][A-Za-z0-9_]*)=(.*)$ ]]; then
    echo "Invalid deployment env syntax or bare pass-through; use KEY=VALUE only." >&2
    exit 1
  fi
  key="${BASH_REMATCH[1]}"
  value="${BASH_REMATCH[2]}"
  if [[ -v "values[$key]" ]]; then
    echo "Duplicate deployment env key: $key" >&2
    exit 1
  fi
  if [[ ! -v "allowed[$key]" ]]; then
    echo "Unexpected deployment env key: $key" >&2
    exit 1
  fi
  values["$key"]="$value"
done < "$ENV_FILE"

required=(
  GDI_COMPOSE_PROJECT GDI_NETWORK_NAME GDI_IMAGE_PREFIX GDI_RELEASE_TAG
  GDI_PUBLIC_SITE_ONLY GDI_APP_MEMORY_LIMIT GDI_APP_CPUS ACADEMY_BIND_PORT
  NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT
  NEXT_PUBLIC_ENABLE_STUDENT_QR NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES
  NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT
  NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER GDI_ENABLE_ATTENDANCE_SCANNER
)
for key in "${required[@]}"; do
  if [[ ! -v "values[$key]" ]]; then
    echo "Missing required deployment env key: $key" >&2
    exit 1
  fi
done

[[ "${values[GDI_PUBLIC_SITE_ONLY]}" == "true" ]] || { echo "GDI_PUBLIC_SITE_ONLY must be true" >&2; exit 1; }
[[ "${values[GDI_IMAGE_PREFIX]}" == "ghcr.io/$EXPECTED_REPOSITORY" ]] || { echo "GDI_IMAGE_PREFIX does not match the approved repository" >&2; exit 1; }
[[ "${values[GDI_COMPOSE_PROJECT]}" =~ ^[a-z0-9][a-z0-9_-]*$ ]] || { echo "Invalid GDI_COMPOSE_PROJECT" >&2; exit 1; }
[[ "${values[GDI_NETWORK_NAME]}" =~ ^[a-z0-9][a-z0-9_-]*$ ]] || { echo "Invalid GDI_NETWORK_NAME" >&2; exit 1; }
# Prevent accidental reuse of an older GDI stack or a shared CEYTEQ project.
[[ "${values[GDI_COMPOSE_PROJECT]}" == "gdi-$TARGET-18c4c77" &&
   "${values[GDI_NETWORK_NAME]}" == "gdi_${TARGET}_18c4c77" ]] || {
  echo "Unexpected project/network for the isolated GDI release" >&2; exit 1;
}
case "$TARGET:${values[ACADEMY_BIND_PORT]}" in
  staging:13120|production:13020) ;;
  *) echo "Unexpected or reserved Academy port" >&2; exit 1 ;;
esac
[[ "${values[GDI_APP_MEMORY_LIMIT]}" =~ ^[0-9]+(m|g)?$ ]] || { echo "Invalid GDI_APP_MEMORY_LIMIT" >&2; exit 1; }
[[ "${values[GDI_APP_CPUS]}" =~ ^[0-9]+([.][0-9]+)?$ ]] || { echo "Invalid GDI_APP_CPUS" >&2; exit 1; }
[[ "${values[ACADEMY_BIND_PORT]}" =~ ^[0-9]+$ ]] && (( values[ACADEMY_BIND_PORT] >= 1024 && values[ACADEMY_BIND_PORT] <= 65535 )) || { echo "Invalid ACADEMY_BIND_PORT" >&2; exit 1; }
[[ -z "${values[NEXT_PUBLIC_SUPABASE_URL]:-}" && -z "${values[NEXT_PUBLIC_SUPABASE_ANON_KEY]:-}" ]] || { echo "Public-only Academy deployment cannot contain Supabase URL/key values" >&2; exit 1; }
if [[ -n "${values[NEXT_PUBLIC_COMPANION_APK_URL]:-}" && ! "${values[NEXT_PUBLIC_COMPANION_APK_URL]}" =~ ^https:// ]]; then
  echo "NEXT_PUBLIC_COMPANION_APK_URL must be blank or HTTPS" >&2
  exit 1
fi
for key in \
  NEXT_PUBLIC_ENABLE_STUDENT_REGISTRATION \
  NEXT_PUBLIC_ENABLE_COURSE_SELF_ENROLLMENT \
  NEXT_PUBLIC_ENABLE_STUDENT_QR \
  NEXT_PUBLIC_ENABLE_STUDENT_ONLINE_CLASSES \
  NEXT_PUBLIC_ENABLE_LIBRARY_STORAGE \
  NEXT_PUBLIC_ENABLE_ROLE_MANAGEMENT \
  NEXT_PUBLIC_ENABLE_ATTENDANCE_SCANNER \
  GDI_ENABLE_ATTENDANCE_SCANNER; do
  [[ "${values[$key]}" == "false" ]] || { echo "$key must be false" >&2; exit 1; }
done

printf 'Public-only %s deployment configuration passed for %s.\n' "$TARGET" "$ENV_FILE"

#!/usr/bin/env bash
set -Eeuo pipefail

TARGET="${1:-}"
if [[ "$TARGET" != "staging" ]]; then
  echo "Usage: $0 staging" >&2
  echo "This bootstrap script intentionally does not initialize production configuration." >&2
  exit 2
fi

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
EXAMPLE="$SCRIPT_DIR/../env/staging.env.example"
ROOT="${GDI_DEPLOY_ROOT:-/opt/gdi-ecosystem}"
SHARED="$ROOT/shared"
ENV_FILE="$SHARED/staging.env"

[[ -f "$EXAMPLE" ]] || { echo "Staging template missing: $EXAMPLE" >&2; exit 1; }
umask 077
[[ ! -L "$SHARED" ]] || { echo "Refusing symlinked protected deployment directory: $SHARED" >&2; exit 1; }
install -d -m 0700 "$SHARED"
[[ -d "$SHARED" && ! -L "$SHARED" ]] || { echo "Protected deployment directory is missing or symlinked: $SHARED" >&2; exit 1; }
if [[ -e "$ENV_FILE" || -L "$ENV_FILE" ]]; then
  [[ -f "$ENV_FILE" && ! -L "$ENV_FILE" ]] || { echo "Refusing non-regular staging env path: $ENV_FILE" >&2; exit 1; }
  [[ "$(stat -c '%a' "$ENV_FILE")" == 600 ]] || { echo "Existing file must be owner-only (mode 0600): $ENV_FILE" >&2; exit 1; }
  echo "Preserved existing staging config: $ENV_FILE"
else
  install -m 0600 "$EXAMPLE" "$ENV_FILE"
  echo "Created placeholder staging config: $ENV_FILE"
  echo "Public-only Academy staging uses no Supabase URL or key; keep these values empty."
  echo "Any separate backend/security rehearsal requires its own isolated Supabase staging project."
fi
printf '\nNo Docker commands, proxy/firewall/DNS changes, service restarts, database operations or production configuration were performed.\n'

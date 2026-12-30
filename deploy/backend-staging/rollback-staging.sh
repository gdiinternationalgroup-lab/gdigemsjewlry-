#!/usr/bin/env bash
# Non-destructive side-by-side recovery, subject to explicit staging approval.
# Does not stop, remove, replace, or redirect traffic from any running service.
set -euo pipefail
if [[ $# != 3 || $3 != '--approved-staging-recovery' ]]; then
  echo 'Usage after approval: rollback-staging.sh <protected-env-file> <previous-image-id> --approved-staging-recovery' >&2; exit 2
fi
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
env_file=$1; image=$2
[[ "$env_file" = /* && "$image" =~ ^sha256:[a-f0-9]{64}$ ]] || { echo 'Use an absolute env path and exact previously approved local image ID.' >&2; exit 1; }
command -v docker >/dev/null && command -v node >/dev/null && command -v python3 >/dev/null && command -v curl >/dev/null || { echo 'Missing required tool.' >&2; exit 1; }
node "$script_dir/validate-env.mjs" "$env_file"
[[ $(grep -c '^MASTER_OS_STAGING_PORT=13248$' "$env_file") == 1 ]] || { echo 'Recovery must use separately reviewed port 13248; do not reuse active ports.' >&2; exit 1; }
python3 "$script_dir/check-port.py" 13248
node "$script_dir/verify-backend.mjs" "$env_file"
config_sha=$(node "$script_dir/config-fingerprint.mjs" "$env_file")
[[ "$config_sha" =~ ^[a-f0-9]{64}$ ]] || exit 1
clean_env=(env -i "HOME=$HOME" "PATH=$PATH" "GDI_STAGING_IMAGE=$image" "GDI_STAGING_CONFIG_SHA=$config_sha")
kind=$("${clean_env[@]}" docker image inspect --format '{{index .Config.Labels "org.gdi.kind"}}' "$image")
image_sha=$("${clean_env[@]}" docker image inspect --format '{{index .Config.Labels "org.gdi.public-config-sha256"}}' "$image")
[[ "$kind" == master-os-staging && "$image_sha" == "$config_sha" ]] || { echo 'Prior image does not match the staging configuration. Stop.' >&2; exit 1; }
suffix=$(od -An -N12 -tx1 /dev/urandom | tr -d ' \n')
[[ "$suffix" =~ ^[a-f0-9]{24}$ ]] || exit 1
project="gdi-p02-recovery-$suffix"
compose=("${clean_env[@]}" docker compose --project-name "$project" --env-file "$env_file" -f "$script_dir/compose.yml")
existing=$("${clean_env[@]}" docker ps -aq --filter "label=com.docker.compose.project=$project")
[[ -z "$existing" ]] || { echo 'Unexpected project collision; stop.' >&2; exit 1; }
"${compose[@]}" config --quiet
printf 'Starting separate GDI staging recovery project %s on loopback 13248; no traffic switch.\n' "$project"
python3 "$script_dir/check-port.py" 13248
"${compose[@]}" up -d --pull never --no-build --no-deps --no-recreate master-os
for attempt in {1..20}; do
  if "$script_dir/check.sh" 13248; then
    echo 'Recovery copy passed basic smoke; current service and proxy remain unchanged.'
    exit 0
  fi
  sleep 3
done
echo 'Recovery smoke failed. New recovery container left untouched for owner review.' >&2
exit 1

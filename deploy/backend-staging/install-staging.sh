#!/usr/bin/env bash
# DRAFT for later explicit approval only. Never touches an existing Compose project.
# A new isolated project is created and left for review, including on failure.
set -euo pipefail
if [[ $# != 3 || $3 != '--approved-staging-only' ]]; then
  echo 'Usage after explicit staging approval: install-staging.sh <protected-env-file> <reviewed-local-image-id> --approved-staging-only' >&2; exit 2
fi
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
env_file=$1; image=$2
[[ "$env_file" = /* && "$image" =~ ^sha256:[a-f0-9]{64}$ ]] || { echo 'Use an absolute env path and the reviewed full local image ID.' >&2; exit 1; }
command -v docker >/dev/null && command -v node >/dev/null && command -v python3 >/dev/null && command -v curl >/dev/null || { echo 'Docker, Node, Python 3 and curl are required.' >&2; exit 1; }
node "$script_dir/validate-env.mjs" "$env_file"
# The separately reviewed port is fixed for this initial release. No sourced env file.
[[ $(grep -c '^MASTER_OS_STAGING_PORT=13247$' "$env_file") == 1 ]] || { echo 'Initial port must be 13247; review before selecting a different port.' >&2; exit 1; }
python3 "$script_dir/check-port.py"
node "$script_dir/verify-backend.mjs" "$env_file"
available=$(awk '/MemAvailable:/ {print $2}' /proc/meminfo)
[[ "$available" =~ ^[0-9]+$ ]] && (( available >= 2097152 )) || { echo 'Less than 2 GiB available; stop and review capacity.' >&2; exit 1; }
# A random project name prevents replacement or recreation of existing services.
suffix=$(od -An -N12 -tx1 /dev/urandom | tr -d ' \n')
[[ "$suffix" =~ ^[a-f0-9]{24}$ ]] || { echo 'Could not generate release identifier.' >&2; exit 1; }
project="gdi-p02-$suffix"
config_sha=$(node "$script_dir/config-fingerprint.mjs" "$env_file")
[[ "$config_sha" =~ ^[a-f0-9]{64}$ ]] || exit 1
clean_env=(env -i "HOME=$HOME" "PATH=$PATH" "GDI_STAGING_IMAGE=$image" "GDI_STAGING_CONFIG_SHA=$config_sha")
compose=("${clean_env[@]}" docker compose --project-name "$project" --env-file "$env_file" -f "$script_dir/compose.yml")
existing=$("${clean_env[@]}" docker ps -aq --filter "label=com.docker.compose.project=$project")
[[ -z "$existing" ]] || { echo 'Unexpected project collision; stop.' >&2; exit 1; }
kind=$("${clean_env[@]}" docker image inspect --format '{{index .Config.Labels "org.gdi.kind"}}' "$image")
image_sha=$("${clean_env[@]}" docker image inspect --format '{{index .Config.Labels "org.gdi.public-config-sha256"}}' "$image")
[[ "$kind" == master-os-staging && "$image_sha" == "$config_sha" ]] || { echo 'Image does not match staging configuration; stop.' >&2; exit 1; }
"${compose[@]}" config --quiet
printf 'New GDI staging project: %s\nImage: %s\n' "$project" "$image"
echo 'Using preloaded, owner-reviewed staging image; no existing GDI container will be stopped or removed.'
python3 "$script_dir/check-port.py"
# Unique project and --no-recreate mean no existing project service is replaced.
"${compose[@]}" up -d --pull never --no-build --no-deps --no-recreate master-os
for attempt in {1..20}; do
  if "$script_dir/check.sh" 13247; then
    echo 'Staging smoke passed. Record the project and image ID securely.'
    "${clean_env[@]}" docker image inspect --format 'Image ID: {{.Id}}' "$image"
    echo 'No proxy, DNS, database, or production deployment was changed.'
    exit 0
  fi
  sleep 3
done
echo 'Smoke failed. Staging container was left untouched for owner review; do not deploy production.' >&2
exit 1

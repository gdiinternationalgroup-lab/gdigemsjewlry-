#!/usr/bin/env bash
# Future isolated development-machine build only. Never run on the shared host.
# This builds a local image but never starts a service, pushes, or contacts GDI production.
set -euo pipefail
if [[ $# != 2 || $2 != '--isolated-build-host-only' ]]; then
  echo 'Usage on an approved separate build machine: build-rehearsal.sh <protected-staging-env> --isolated-build-host-only' >&2; exit 2
fi
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
env_file=$1
[[ "$env_file" = /* ]] || { echo 'Environment file path must be absolute.' >&2; exit 1; }
command -v docker >/dev/null && command -v node >/dev/null || { echo 'Docker and Node required.' >&2; exit 1; }
node "$script_dir/validate-env.mjs" "$env_file"
config_sha=$(node "$script_dir/config-fingerprint.mjs" "$env_file")
[[ "$config_sha" =~ ^[a-f0-9]{64}$ ]] || exit 1
suffix=$(od -An -N12 -tx1 /dev/urandom | tr -d ' \n')
[[ "$suffix" =~ ^[a-f0-9]{24}$ ]] || exit 1
project="gdi-rehearsal-build-$suffix"
image="gdi-masteros-rehearsal:$suffix"
clean_env=(env -i "HOME=$HOME" "PATH=$PATH" "GDI_STAGING_IMAGE=$image" "GDI_STAGING_CONFIG_SHA=$config_sha")
if "${clean_env[@]}" docker image inspect "$image" >/dev/null 2>&1; then echo 'Unexpected image tag collision.' >&2; exit 1; fi
compose=("${clean_env[@]}" docker compose --project-name "$project" --env-file "$env_file" -f "$script_dir/compose.yml")
"${compose[@]}" config --quiet
"${compose[@]}" build master-os
kind=$("${clean_env[@]}" docker image inspect --format '{{index .Config.Labels "org.gdi.kind"}}' "$image")
fingerprint=$("${clean_env[@]}" docker image inspect --format '{{index .Config.Labels "org.gdi.public-config-sha256"}}' "$image")
[[ "$kind" == master-os-staging && "$fingerprint" == "$config_sha" ]] || { echo 'Image labels mismatch; do not use.' >&2; exit 1; }
printf 'Local staging image tag: %s\n' "$image"
"${clean_env[@]}" docker image inspect --format 'Local image ID: {{.Id}}' "$image"
echo 'Build only. No service started or image pushed. Verify provenance and test on this isolated machine before considering server transfer.'

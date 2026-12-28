#!/usr/bin/env bash
# GDI synthetic staging only. Run as the SSH user, with authorized sudo Docker.
set -euo pipefail
umask 077
export PATH=/usr/sbin:/usr/bin:/sbin:/bin
name=gdi-master-os-staging-release-50599564629-2
netname=$name-network
marker=gdi-staging-d5a81c4-50599564629-2
image=gdi-staging-accepted:ci
sha=ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07
state="$HOME/.local/state/gdi-master-os-staging-50599564629-2"
port=13247
docker_gdi() { sudo -n docker --host unix:///var/run/docker.sock "$@"; }
die() { echo "GDI staging: $*" >&2; exit 1; }
for cmd in sudo docker curl sha256sum ss df awk grep nproc; do command -v "$cmd" >/dev/null || die "Missing required command: $cmd"; done
docker_gdi info --format '{{.OSType}}' >/dev/null || die 'Authorized sudo Docker access is required.'

# Read and verify only GDI resources recorded by this installer.
rollback_gdi() {
  local nid cid count ids found label cname nname
  [[ -d "$state" && ! -L "$state" ]] || { echo 'No trusted GDI state directory.' >&2; return 1; }
  if [[ ! -f "$state/network-id" ]]; then
    [[ ! -e "$state/container-id" ]] || return 1
    rmdir -- "$state" || return 1
    return 0
  fi
  nid=$(cat -- "$state/network-id")
  [[ "$nid" =~ ^[a-f0-9]{64}$ ]] || return 1
  nname=$(docker_gdi network inspect --format '{{.Name}}' "$nid") || return 1
  label=$(docker_gdi network inspect --format '{{index .Labels "org.gdi.staging.release"}}' "$nid") || return 1
  [[ "$nname" == "$netname" && "$label" == "$marker" ]] || return 1
  count=$(docker_gdi network inspect --format '{{len .Containers}}' "$nid") || return 1
  ids=$(docker_gdi network inspect --format '{{range $id, $_ := .Containers}}{{println $id}}{{end}}' "$nid") || return 1
  if [[ -f "$state/container-id" ]]; then
    cid=$(cat -- "$state/container-id")
    [[ "$cid" =~ ^[a-f0-9]{64}$ ]] || return 1
    found=$(docker_gdi container inspect --format '{{.Id}}' "$cid") || return 1
    cname=$(docker_gdi container inspect --format '{{.Name}}' "$cid") || return 1
    label=$(docker_gdi container inspect --format '{{index .Config.Labels "org.gdi.staging.release"}}' "$cid") || return 1
    [[ "$found" == "$cid" && "$cname" == "/$name" && "$label" == "$marker" ]] || return 1
    [[ "$count" == 0 || ( "$count" == 1 && "$ids" == "$cid" ) ]] || return 1
    docker_gdi container stop --time 15 "$cid" >/dev/null || return 1
    docker_gdi container rm "$cid" >/dev/null || return 1
  else
    # A missing ID plus an existing name means identity was not recorded.
    if docker_gdi container inspect "$name" >/dev/null 2>&1; then return 1; fi
    [[ "$count" == 0 ]] || return 1
  fi
  count=$(docker_gdi network inspect --format '{{len .Containers}}' "$nid") || return 1
  [[ "$count" == 0 ]] || return 1
  docker_gdi network rm "$nid" >/dev/null || return 1
  rm -f -- "$state/container-id" "$state/network-id"
  rmdir -- "$state" || return 1
  echo 'Removed only the recorded GDI container and empty GDI network; image retained.'
}

case "${1:-}" in
  rollback)
    [[ $# == 1 ]] || die 'Usage: rollback'
    rollback_gdi || die 'Rollback refused or incomplete; inspect only recorded GDI resources.'
    exit 0 ;;
  install) [[ $# == 2 && -f "$2" && ! -L "$2" ]] || die 'Usage: install ARCHIVE' ;;
  *) die 'Usage: install ARCHIVE | rollback' ;;
esac
archive=$2
[[ ! -e "$state" ]] || die 'Reserved GDI state directory already exists.'
[[ $(nproc) -ge 2 ]] || die 'At least two available CPUs required.'
mem=$(awk '/^MemAvailable:/ {print $2; exit}' /proc/meminfo)
[[ "$mem" =~ ^[0-9]+$ && "$mem" -ge 1572864 ]] || die 'At least 1.5 GiB available memory required.'
version=$(docker_gdi version --format '{{.Server.Version}}')
[[ "$version" =~ ^([0-9]+)\. ]] && (( BASH_REMATCH[1] >= 28 )) || die 'Docker 28 or newer required; no upgrade attempted.'
root=$(docker_gdi info --format '{{.DockerRootDir}}')
[[ "$root" == /* && -d "$root" ]] || die 'Cannot inspect Docker storage capacity.'
free=$(df -Pk -- "$root" | awk 'END {print $4}')
[[ "$free" =~ ^[0-9]+$ && "$free" -ge 3145728 ]] || die 'At least 3 GiB free Docker storage required.'
port_free() {
  local listeners
  listeners=$(ss -H -ltn) || return 1
  ! awk -v p=":$port" '$4 ~ p"$" {found=1} END {exit !found}' <<< "$listeners"
}
port_free || die 'Port 13247 is already listening.'
if docker_gdi container inspect "$name" >/dev/null 2>&1; then die 'Reserved GDI container name exists.'; fi
if docker_gdi network inspect "$netname" >/dev/null 2>&1; then die 'Reserved GDI network name exists.'; fi
if docker_gdi image inspect "$image" >/dev/null 2>&1; then die 'Reserved image tag already exists; refusing overwrite.'; fi
printf '%s  %s\n' "$sha" "$archive" | sha256sum --check --status || die 'Transferred archive SHA256 mismatch.'
echo 'PASS GDI capacity, port, reserved names, and host archive checksum.'
# Never rebuild, delete or retag another image.
if docker_gdi image inspect "$image" >/dev/null 2>&1; then die 'Reserved image tag appeared during verification.'; fi
docker_gdi image load --input "$archive" || die 'Verified image load failed.'
image_id=$(docker_gdi image inspect --format '{{.Id}}' "$image")
[[ "$image_id" =~ ^sha256:[a-f0-9]{64}$ ]] || die 'Invalid loaded image identity.'
mkdir -p -- "$HOME/.local/state"
mkdir -m 700 -- "$state" || die 'Could not create exclusive GDI state.'
on_error() {
  local status=$?
  trap - ERR
  echo 'GDI install failed; attempting exact-resource rollback.' >&2
  if [[ ${nid:-} =~ ^[a-f0-9]{64}$ && ! -f "$state/network-id" ]]; then
    printf '%s' "$nid" > "$state/network-id" || { echo 'Network ID could not be recorded; manual GDI-only review required.' >&2; exit "$status"; }
  fi
  if [[ ${cid:-} =~ ^[a-f0-9]{64}$ && ! -f "$state/container-id" ]]; then
    printf '%s' "$cid" > "$state/container-id" || { echo 'Container ID could not be recorded; manual GDI-only review required.' >&2; exit "$status"; }
  fi
  rollback_gdi || echo 'Automatic cleanup refused or incomplete; inspect recorded GDI resources only.' >&2
  exit "$status"
}
trap on_error ERR
nid=$(docker_gdi network create --driver bridge --opt com.docker.network.bridge.enable_icc=false --label "org.gdi.staging.release=$marker" "$netname")
[[ "$nid" =~ ^[a-f0-9]{64}$ ]]
printf '%s' "$nid" > "$state/network-id"
port_free || { echo 'Port 13247 became occupied.' >&2; false; }
cid=$(docker_gdi create --name "$name" --network "$nid" --label "org.gdi.staging.release=$marker" --publish "127.0.0.1:$port:3001" --read-only --tmpfs '/tmp:rw,noexec,nosuid,size=64m' --tmpfs '/app/apps/master-os/.next/cache:rw,noexec,nosuid,size=128m,uid=1000,gid=1000' --cap-drop ALL --security-opt no-new-privileges --memory 1g --cpus 1 --pids-limit 256 "$image_id")
[[ "$cid" =~ ^[a-f0-9]{64}$ ]]
printf '%s' "$cid" > "$state/container-id"
docker_gdi start "$cid" >/dev/null
healthy=false
for ((i=0;i<60;i++)); do
  body=$(mktemp)
  code=$(curl --noproxy '*' --silent --show-error --max-time 2 --output "$body" --write-out '%{http_code}' "http://127.0.0.1:$port/api/health/live" 2>/dev/null) || code=000
  if [[ "$code" == 200 ]] && grep -Eq '"status"[[:space:]]*:[[:space:]]*"ok"' "$body"; then healthy=true; fi
  rm -f -- "$body"
  $healthy && break
  sleep 2
done
$healthy || { echo 'GDI health check failed.' >&2; false; }
trap - ERR
echo 'PASS GDI staging health on 127.0.0.1:13247; use a private SSH tunnel.'

#!/usr/bin/env bash
set -euo pipefail
stage=setup
tmp=$(mktemp -d)
name=gdi-master-os-staging-release-50599564629-2
state="$HOME/.local/state/gdi-master-os-staging-50599564629-2"
script=deploy/gdi-staging/install-staging.sh
docker_gdi() { sudo -n docker --host unix:///var/run/docker.sock "$@"; }
trap 'result=$?; if ((result != 0)); then echo "::error::Bash rehearsal failed at $stage"; fi; test -z "${port_pid:-}" || kill "$port_pid" 2>/dev/null || true; docker_gdi rm -f gdi-bash-synthetic-sentinel >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
repo=gdiinternationalgroup-lab/gdigemsjewlry-
tag=gdi-staging-d5a81c4-50599564629-2
stage=off-host-release-verification
release=$(gh api "repos/$repo/releases/tags/$tag")
test "$(jq -r .immutable <<< "$release")" = true
test "$(jq -r '.assets[] | select(.name=="gdi-master-os-staging.tar") | .digest' <<< "$release")" = sha256:ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07
gh release download "$tag" --repo "$repo" --pattern gdi-master-os-staging.tar --dir "$tmp"
archive="$tmp/gdi-master-os-staging.tar"
printf '%s  %s\n' ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07 "$archive" | sha256sum --check
gh attestation verify "$archive" --repo "$repo" --signer-workflow "$repo/.github/workflows/core-staging-artifact.yml" --deny-self-hosted-runners >/dev/null
echo 'PASS off-host immutable release, downloaded artifact SHA256, and GitHub-hosted provenance.'
stage=cpu-capacity
sed 's/$(nproc) -ge 2/$(nproc) -ge 999999/' "$script" > "$tmp/cpu.sh"
if bash "$tmp/cpu.sh" install "$archive" >"$tmp/cpu.log" 2>&1; then exit 1; fi
grep -q 'two available CPUs' "$tmp/cpu.log"
stage=memory-capacity
sed 's/-ge 1572864/-ge 999999999999/' "$script" > "$tmp/mem.sh"
if bash "$tmp/mem.sh" install "$archive" >"$tmp/mem.log" 2>&1; then exit 1; fi
grep -q 'available memory' "$tmp/mem.log"
stage=disk-capacity
sed 's/-ge 3145728/-ge 999999999999/' "$script" > "$tmp/disk.sh"
if bash "$tmp/disk.sh" install "$archive" >"$tmp/disk.log" 2>&1; then exit 1; fi
grep -q 'free Docker storage' "$tmp/disk.log"
test ! -e "$state"
stage=port-conflict
python3 -m http.server 13247 --bind 127.0.0.1 >"$tmp/server.log" 2>&1 & port_pid=$!
for n in {1..30}; do curl -fsS http://127.0.0.1:13247/ >/dev/null 2>&1 && break; sleep 1; done
if bash "$script" install "$archive" >"$tmp/port.log" 2>&1; then exit 1; fi
grep -q 'already listening' "$tmp/port.log"
kill -0 "$port_pid"; kill "$port_pid"; wait "$port_pid" 2>/dev/null || true; port_pid=
test ! -e "$state"
stage=host-checksum-rejection
sed 's/ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07/0000000000000000000000000000000000000000000000000000000000000000/' "$script" >"$tmp/hash.sh"
if bash "$tmp/hash.sh" install "$archive" >"$tmp/hash.log" 2>&1; then exit 1; fi
grep -q 'archive SHA256 mismatch' "$tmp/hash.log"
test ! -e "$state"
stage=install
bash "$script" install "$archive"
stage=network-and-health
id=$(cat "$state/container-id"); nid=$(cat "$state/network-id")
test "$(docker_gdi inspect "$id" --format '{{(index .HostConfig.PortBindings "3001/tcp" 0).HostIp}}')" = 127.0.0.1
test "$(docker_gdi network inspect "$nid" --format '{{.Name}}')" = "$name-network"
test "$(docker_gdi network inspect "$nid" --format '{{index .Options "com.docker.network.bridge.enable_icc"}}')" = false
test "$(docker_gdi inspect "$id" --format '{{.HostConfig.Memory}}')" = 1073741824
curl -fsS http://127.0.0.1:13247/api/health/live | grep -q '"status":"ok"'
docker_gdi run -d --name gdi-bash-synthetic-sentinel --network bridge --entrypoint node gdi-staging-accepted:ci -e 'setInterval(()=>{},1000)' >/dev/null
ip=$(docker_gdi inspect "$id" --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
docker_gdi exec gdi-bash-synthetic-sentinel node -e 'const n=require("net"),s=n.connect({host:process.argv[1],port:3001});s.setTimeout(2000);s.on("connect",()=>process.exit(1));s.on("error",()=>process.exit(0));s.on("timeout",()=>process.exit(0));' "$ip"
stage=rollback-identity-refusal
sentinel=$(docker_gdi inspect --format '{{.Id}}' gdi-bash-synthetic-sentinel)
printf '%s' "$sentinel" > "$state/container-id"
if bash "$script" rollback >"$tmp/identity.log" 2>&1; then echo '::error::Rollback accepted an unrelated container ID'; exit 1; fi
test "$(docker_gdi inspect "$sentinel" --format '{{.State.Running}}')" = true
test "$(docker_gdi inspect "$id" --format '{{.State.Running}}')" = true
printf '%s' "$id" > "$state/container-id"
stage=rollback-extra-endpoint-refusal
docker_gdi network connect "$nid" "$sentinel"
if bash "$script" rollback >"$tmp/endpoint.log" 2>&1; then echo '::error::Rollback accepted an unexpected network endpoint'; exit 1; fi
test "$(docker_gdi inspect "$sentinel" --format '{{.State.Running}}')" = true
test "$(docker_gdi inspect "$id" --format '{{.State.Running}}')" = true
docker_gdi network disconnect "$nid" "$sentinel"
stage=exact-rollback
bash "$script" rollback
! docker_gdi container inspect "$id" >/dev/null 2>&1
! docker_gdi network inspect "$nid" >/dev/null 2>&1
test ! -e "$state"
test "$(docker_gdi inspect gdi-bash-synthetic-sentinel --format '{{.State.Running}}')" = true
docker_gdi rm -f gdi-bash-synthetic-sentinel >/dev/null
docker_gdi image rm gdi-staging-accepted:ci >/dev/null
stage=health-negative-cleanup
sed -e 's@/api/health/live@/api/health/installer-negative-test@' -e 's/i<60/i<2/' "$script" > "$tmp/health.sh"
if bash "$tmp/health.sh" install "$archive" >"$tmp/health.log" 2>&1; then echo '::error::Redirected health was accepted'; exit 1; fi
grep -q 'health check failed' "$tmp/health.log"
test ! -e "$state"
! docker_gdi container inspect "$name" >/dev/null 2>&1
! docker_gdi network inspect "$name-network" >/dev/null 2>&1
echo 'PASS sudo Bash installer, capacity guards, host checksum, loopback isolation, health failure cleanup and exact rollback.'

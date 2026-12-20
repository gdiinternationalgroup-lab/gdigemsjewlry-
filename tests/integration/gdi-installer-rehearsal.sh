#!/usr/bin/env bash
set -euo pipefail
# GitHub-hosted disposable runner only. No staging credentials or server access.
repo=gdiinternationalgroup-lab/gdigemsjewlry-
tag=gdi-staging-d5a81c4-50599564629-2
script=deploy/gdi-staging/Invoke-GdiStaging.ps1
name=gdi-master-os-staging-release-50599564629-2
state="$HOME/.local/state/gdi-master-os-staging-50599564629-2"
tmp=$(mktemp -d)
realgh=$(command -v gh)
stage=setup
trap 'status=$?; if (( status != 0 )); then echo "::error::Installer rehearsal failed during: $stage"; fi; test -z "${port_pid:-}" || kill "$port_pid" 2>/dev/null || true; docker rm -f gdi-installer-synthetic-sentinel >/dev/null 2>&1 || true; rm -rf "$tmp"' EXIT
mkdir -p "$tmp/asset" "$tmp/bin"
"$realgh" release download "$tag" --repo "$repo" --pattern gdi-master-os-staging.tar --dir "$tmp/asset"
printf '%s  %s\n' ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07 "$tmp/asset/gdi-master-os-staging.tar" | sha256sum --check
# Keep all attempts byte-identical to the independently checked immutable asset.
cat > "$tmp/bin/gh" <<'EOF'
#!/usr/bin/env bash
if [[ "$1 $2" == 'release download' ]]; then
  while (($#)); do if [[ "$1" == --dir ]]; then cp "$ASSET/gdi-master-os-staging.tar" "$2/"; exit; fi; shift; done
  exit 1
fi
exec "$REAL_GH" "$@"
EOF
cat > "$tmp/bin/df" <<'EOF'
#!/usr/bin/env bash
if [[ "${GDI_TEST_LOW_DISK:-}" == yes ]]; then printf 'Filesystem 1024-blocks Used Available Capacity Mounted on\n/dev/test 100 99 1 99%% /\n'; else exec /usr/bin/df "$@"; fi
EOF
chmod +x "$tmp/bin/gh" "$tmp/bin/df"
export REAL_GH="$realgh" ASSET="$tmp/asset" PATH="$tmp/bin:$PATH"
run() { pwsh -NoProfile -File "$1" -Action "$2"; }
stage=cpu-capacity
# Exercise each capacity threshold using negative-only script variants.
sed 's/ProcessorCount -lt 2/ProcessorCount -lt 999999/' "$script" >"$tmp/bad-cpu.ps1"
if run "$tmp/bad-cpu.ps1" Install >"$tmp/cpu.log" 2>&1; then echo 'CPU guard did not fail'; exit 1; fi
grep -q 'At least two CPUs' "$tmp/cpu.log"
stage=memory-capacity
sed 's/-lt 1572864/-lt 999999999999/' "$script" >"$tmp/bad-memory.ps1"
if run "$tmp/bad-memory.ps1" Install >"$tmp/memory.log" 2>&1; then echo 'Memory guard did not fail'; exit 1; fi
grep -q 'available memory is required' "$tmp/memory.log"
stage=disk-capacity
# Capacity must fail before any GDI Docker resources are created.
if GDI_TEST_LOW_DISK=yes run "$script" Install >"$tmp/capacity.log" 2>&1; then echo 'Low-disk guard did not fail'; exit 1; fi
grep -q '3 GiB free' "$tmp/capacity.log"
test ! -e "$state"
stage=port-conflict
# An occupied port must fail without touching the occupying process.
python3 -m http.server 13247 --bind 127.0.0.1 >"$tmp/port.log" 2>&1 & port_pid=$!
for n in {1..30}; do curl -fsS http://127.0.0.1:13247/ >/dev/null 2>&1 && break; sleep 1; done
if run "$script" Install >"$tmp/occupied.log" 2>&1; then echo 'Occupied-port guard did not fail'; exit 1; fi
grep -q 'Port 13247 is not available' "$tmp/occupied.log"
test ! -e "$state"; kill -0 "$port_pid"; kill "$port_pid"; wait "$port_pid" 2>/dev/null || true; port_pid=
stage=checksum-rejection
# Rehearse checksum failure with the real asset but a deliberately wrong pin.
sed 's/ff969192d7b502563dbe81127fc7a4d33863478d2c9fbdfab556d9e47ce15b07/0000000000000000000000000000000000000000000000000000000000000000/' "$script" >"$tmp/bad-hash.ps1"
if run "$tmp/bad-hash.ps1" Install >"$tmp/hash.log" 2>&1; then echo 'Checksum mismatch accepted'; exit 1; fi
grep -q 'SHA256 mismatch' "$tmp/hash.log"
test ! -e "$state"
stage=positive-install
# Existing release only, verified hash and provenance; never build or publish.
run "$script" Install
stage=inspect-running-container
id=$(cat "$state/container-id"); network=$(cat "$state/network-id")
test "$(docker inspect "$id" --format '{{(index .HostConfig.PortBindings "3001/tcp" 0).HostIp}}')" = 127.0.0.1
test "$(docker network inspect "$network" --format '{{.Name}}')" = "$name-network"
test "$(docker network inspect "$network" --format '{{index .Options "com.docker.network.bridge.enable_icc"}}')" = false
curl --fail --silent --show-error http://127.0.0.1:13247/api/health/live >/dev/null
stage=network-isolation
# An unrelated synthetic container remains running and must not reach GDI's bridge.
docker run -d --name gdi-installer-synthetic-sentinel --network bridge --entrypoint node gdi-staging-accepted:ci -e 'setInterval(()=>{},1000)' >/dev/null
ip=$(docker inspect "$id" --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}')
test -n "$ip"
docker exec gdi-installer-synthetic-sentinel node -e 'const n=require("net"),s=n.connect({host:process.argv[1],port:3001});s.setTimeout(2000);s.on("connect",()=>process.exit(1));s.on("error",()=>process.exit(0));s.on("timeout",()=>process.exit(0));' "$ip"
stage=rollback
run "$script" Rollback
! docker inspect "$id" >/dev/null 2>&1
! docker network inspect "$network" >/dev/null 2>&1
test ! -e "$state"
test "$(docker inspect gdi-installer-synthetic-sentinel --format '{{.State.Running}}')" = true
docker rm -f gdi-installer-synthetic-sentinel >/dev/null
stage=runner-image-reset
# Only a synthetic runner image is removed so a second install can be attempted.
docker image rm gdi-staging-accepted:ci >/dev/null
stage=health-failure-cleanup
# Inject an unreachable health endpoint and shorter retry budget; the install
# must fail, then automatically remove only its recorded resources.
sed -e 's@/api/health/live@/api/health/installer-negative-test@' -e 's/\$i -lt 60/\$i -lt 2/' "$script" >"$tmp/bad-health.ps1"
stage=health-negative-install
if run "$tmp/bad-health.ps1" Install >"$tmp/health.log" 2>&1; then echo '::error::Bad health accepted'; exit 1; fi
stage=health-expected-error
if ! grep -q 'did not become healthy' "$tmp/health.log"; then
  for category in 'already exists' 'already in use' 'Docker image load failed' 'network creation failed' 'Could not determine Docker' 'available memory is required' 'network has unexpected endpoints' 'Automatic rollback could not safely'; do
    if grep -q "$category" "$tmp/health.log"; then echo "::error::Health rehearsal category: $category"; fi
  done
  exit 1
fi
stage=health-cleanup-state
test ! -e "$state"
stage=health-cleanup-container
! docker container inspect "$name" >/dev/null 2>&1
stage=health-cleanup-network
! docker network inspect "$name-network" >/dev/null 2>&1
echo 'PASS installer capacity, port, immutable archive, health, isolation, failure cleanup, and exact rollback.'

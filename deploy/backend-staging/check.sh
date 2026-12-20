#!/usr/bin/env bash
# Non-mutating local/SSH-tunnel smoke test. Not a security certification.
set -euo pipefail
port=${1:-}
[[ "$port" =~ ^[0-9]{1,5}$ ]] && (( port >= 1024 && port <= 65535 )) || { echo 'Usage: check.sh <local-loopback-port>' >&2; exit 2; }
base="http://127.0.0.1:$port"
body=$(curl --fail --silent --show-error --max-time 5 "$base/api/health/live")
printf '%s' "$body" | python3 -c 'import json,sys; data=json.load(sys.stdin); sys.exit(0 if data.get("status")=="ok" else 1)'
login=$(curl --silent --show-error --max-time 5 -o /dev/null -w '%{http_code}' "$base/login")
[[ "$login" == 200 ]] || { echo 'Login page not available.' >&2; exit 1; }
response=$(curl --silent --show-error --max-time 5 -o /dev/null -w '%{http_code} %{redirect_url}' "$base/dashboard")
[[ "$response" == "307 $base/login?next=%2Fdashboard" ]] || { echo 'Dashboard did not produce expected unauthenticated redirect.' >&2; exit 1; }
echo 'Liveness and unauthenticated login redirect passed. MFA, authorization and RLS are not verified.'

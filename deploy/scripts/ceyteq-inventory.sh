#!/usr/bin/env bash
# Read-only. No config dumps, container environments, logs, or secret values.
set -euo pipefail
[[ $(hostname -s) == ubuntu-4gb-hel1-2 ]] || { echo 'Unexpected host'; exit 1; }
uname -m
date -u
free -h
df -h / /var/lib/docker
docker version --format 'Docker {{.Server.Version}}'
docker compose version
docker ps -a --format '{{.Names}} {{.Status}} {{.Ports}}' | grep -E '^(gdi|ceyteqos-)'
docker network ls --format '{{.Name}}' | grep -E '^(gdi|ceyteqos_)'
ss -lntH | grep -E ':(22|80|443|13000|13010|13110|13020|13120) '
for port in 13020 13120; do
  [[ -z $(ss -lntH "sport = :$port") ]] || { echo "Occupied: $port"; exit 1; }
done
for t in staging production; do
  [[ -z $(docker ps -aq --filter "label=com.docker.compose.project=gdi-$t-18c4c77") ]]
  [[ -z $(docker network ls -q --filter "name=^gdi_${t}_18c4c77$") ]]
done
[[ $(docker inspect -f '{{.State.Health.Status}}' ceyteqos-app-1) == healthy ]]
proxy=ceyteqos-caddy-1
docker exec "$proxy" caddy version
docker exec "$proxy" wget -qO- http://127.0.0.1:2019/config/ | python3 -c '
import sys,json,re
servers=json.load(sys.stdin)["apps"]["http"]["servers"]
routes=[r for s in servers.values() for r in s.get("routes",[]) if r.get("match")==[{"host":["gdilk.ceyteq.online"]}]]
if len(routes)!=1:sys.exit("Unexpected GDI route count")
u=routes[0]["handle"][0]["upstreams"][0]["dial"]
if not re.fullmatch(r"gdi[a-z0-9.-]+:3000",u):sys.exit("Unexpected GDI upstream")
print("Active GDI upstream",u)'
if docker exec "$proxy" grep -Fq gdilk.ceyteq.online /etc/caddy/Caddyfile;then echo 'GDI hostname present in Caddyfile';else echo 'Check persistence before Caddy restart';fi
getent ahostsv4 gdilk.ceyteq.online | awk 'NR==1 {print "DNS",$1}'
curl --max-time 12 -fsS -o /dev/null -w 'HTTPS %{http_code} TLS verify %{ssl_verify_result}\n' https://gdilk.ceyteq.online/api/health/live
timeout 10 openssl s_client -connect 127.0.0.1:443 -servername gdilk.ceyteq.online </dev/null 2>/dev/null | openssl x509 -noout -dates -checkhost gdilk.ceyteq.online
echo 'READ-ONLY CHECK COMPLETE'

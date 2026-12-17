#!/usr/bin/env bash
# Non-destructive inventory for the existing CEYTEQ Ubuntu host.
# Does not install packages, create files, contact private endpoints, or modify services.
set -u

section() { printf '\n==== %s ====\n' "$1"; }

section 'Timestamp and host identity'
printf 'time_utc='; date -u '+%Y-%m-%dT%H:%M:%SZ'
hostname
hostname -f 2>/dev/null || true
if command -v hostnamectl >/dev/null 2>&1; then hostnamectl --static 2>/dev/null || true; fi
if [[ -r /etc/os-release ]]; then . /etc/os-release; printf 'os=%s %s\n' "${PRETTY_NAME:-unknown}" "${VERSION_ID:-}"; fi
uname -m

section 'CPU, memory, disk and uptime'
printf 'logical_cpus='; getconf _NPROCESSORS_ONLN 2>/dev/null || nproc 2>/dev/null || true
free -h 2>/dev/null || true
df -hT / 2>/dev/null || df -h /
uptime 2>/dev/null || true

section 'Application directory names only'
for base in /opt /srv /var/www; do
  if [[ -d "$base" ]]; then
    printf '%s immediate child names:\n' "$base"
    find "$base" -mindepth 1 -maxdepth 1 -printf '%f\n' 2>/dev/null | sort || true
  else
    printf '%s: absent\n' "$base"
  fi
done

section 'System health and relevant running services'
if command -v systemctl >/dev/null 2>&1; then
  printf 'system_state='; systemctl is-system-running 2>/dev/null || true
  systemctl --failed --no-legend --no-pager 2>/dev/null || true
  systemctl list-units --type=service --state=running --no-legend --no-pager 2>/dev/null \
    | grep -Ei 'ceyteq|nginx|apache|httpd|caddy|traefik|docker|containerd|actions\.runner|runner' || true
else
  echo 'systemd unavailable'
fi

section 'Docker inventory (read only)'
if command -v docker >/dev/null 2>&1; then
  docker --version 2>&1 || true
  docker compose version 2>&1 || true
  docker ps -a --format 'table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}' 2>&1 || true
  docker network ls --format 'table {{.Name}}\t{{.Driver}}' 2>&1 || true
else
  echo 'Docker CLI unavailable'
fi

section 'Listening TCP/UDP sockets'
if command -v ss >/dev/null 2>&1; then ss -lntup 2>&1 || ss -lnt 2>&1 || true
elif command -v netstat >/dev/null 2>&1; then netstat -lntup 2>&1 || true
else echo 'Neither ss nor netstat available'; fi

section 'Reverse proxy (no configuration dump)'
for proxy in nginx caddy apache2 httpd; do
  if command -v "$proxy" >/dev/null 2>&1; then
    printf '%s: installed\n' "$proxy"
    if [[ "$proxy" == nginx ]]; then nginx -t 2>&1 || true; fi
  fi
done

section 'Outbound HTTPS reachability (unauthenticated health only)'
if command -v curl >/dev/null 2>&1; then
  for label_url in \
    'github=https://github.com' \
    'ghcr=https://ghcr.io/v2/' \
    'supabase=https://arrfwadhuzzpqveuqyvw.supabase.co/auth/v1/health'; do
    label="${label_url%%=*}"; url="${label_url#*=}"
    printf '%s ' "$label"
    curl --silent --show-error --location --connect-timeout 5 --max-time 10 \
      --output /dev/null --write-out 'http=%{http_code} tls_verify=%{ssl_verify_result} remote_ip=%{remote_ip}\n' \
      "$url" 2>&1 || echo 'request_failed'
  done
else echo 'curl unavailable; outbound checks skipped'; fi

section 'GitHub repository read access'
if command -v git >/dev/null 2>&1; then
  if git ls-remote https://github.com/gdiinternationalgroup-lab/gdigemsjewlry-.git HEAD >/dev/null 2>&1; then
    echo 'public repository HEAD reachable'
  else
    echo 'repository read failed (check DNS, outbound HTTPS and GitHub policy)'
  fi
fi

section 'Public GDI Academy hostname (read-only)'
if command -v getent >/dev/null 2>&1; then
  getent ahostsv4 gdilk.ceyteq.online 2>/dev/null | awk '!seen[$1]++ { print "A=" $1 }' || true
else echo 'getent unavailable; DNS check skipped'; fi
if command -v curl >/dev/null 2>&1; then
  if ! curl --silent --show-error --location --connect-timeout 5 --max-time 12 --max-redirs 3 \
    --output /dev/null --write-out 'http=%{http_code} tls_verify=%{ssl_verify_result} remote_ip=%{remote_ip}\n' \
    https://gdilk.ceyteq.online; then
    echo 'HTTPS check failed (inspect DNS, TLS and reverse-proxy routing with the owner)'
  fi
else echo 'curl unavailable; public HTTPS check skipped'; fi

printf '\nRead-only inventory complete. No files, services, containers, firewall, proxy, DNS or Supabase state were changed.\n'

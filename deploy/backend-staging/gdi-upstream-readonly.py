#!/usr/bin/env python3
"""Compare public GDI Next.js asset fingerprints with owner-listed GDI ports.

This cannot prove Caddy's current routing: caches, replicas and identical builds may
make results ambiguous. Makes only GET requests to the GDI public host and the
five owner-listed local GDI ports. Does not inspect proxy configuration.
"""
import hashlib
import re
import urllib.error
import urllib.request

PORTS = (13020, 13120, 13010, 13110, 13000)
ASSETS = re.compile(rb'/_next/static/[^\s"\'<>?]+')

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

def fingerprint(body):
    assets = sorted(set(ASSETS.findall(body)))
    if not assets:
        return None
    return hashlib.sha256(b'\n'.join(assets)).hexdigest()[:16]

def get(url):
    opener = urllib.request.build_opener(NoRedirect, urllib.request.ProxyHandler({}))
    try:
        with opener.open(urllib.request.Request(url, headers={'Cache-Control':'no-cache'}), timeout=8) as response:
            if response.status != 200:
                return response.status, None
            body = response.read(2_000_001)
            if len(body) > 2_000_000:
                return response.status, None
            return response.status, fingerprint(body)
    except urllib.error.HTTPError as error:
        return error.code, None
    except (OSError, ValueError):
        return None, None

def main():
    public_status, public_fp = get('https://gdilk.ceyteq.online/')
    print(f'GDI public homepage: HTTP {public_status or "unavailable"}; asset fingerprint {public_fp or "unavailable"}')
    matches = []
    for port in PORTS:
        status, fp = get(f'http://127.0.0.1:{port}/')
        match = bool(public_fp and fp and fp == public_fp)
        if match:
            matches.append(port)
        print(f'GDI port {port}: HTTP {status or "unavailable"}; fingerprint {fp or "unavailable"}; matches public: {"yes" if match else "no/unknown"}')
    print('Candidate matches:', ', '.join(map(str, matches)) if matches else 'none')
    print('Inconclusive as proof: identical builds, caches, routing rules and replicas can produce matching or different fingerprints. Confirm exact routing with the proxy owner using a GDI-specific route inspection.')

if __name__ == '__main__':
    main()

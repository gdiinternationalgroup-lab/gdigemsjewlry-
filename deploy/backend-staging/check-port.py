#!/usr/bin/env python3
"""Read-only bind probe for the proposed GDI staging port, no process inventory."""
import errno
import socket
import sys

try:
    PORT = int(sys.argv[1]) if len(sys.argv) == 2 else 13247
    if len(sys.argv) > 2 or not 1024 <= PORT <= 65535:
        raise ValueError()
except ValueError:
    print('Usage: check-port.py [unprivileged-port]')
    sys.exit(2)
sockets = []
try:
    for family, address in ((socket.AF_INET, ('127.0.0.1', PORT)), (socket.AF_INET6, ('::1', PORT))):
        try:
            sock = socket.socket(family, socket.SOCK_STREAM)
            sockets.append(sock)
            if family == socket.AF_INET6:
                sock.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 1)
            sock.bind(address)
        except OSError as exc:
            if family == socket.AF_INET6 and exc.errno in (errno.EAFNOSUPPORT, errno.EADDRNOTAVAIL):
                print('IPv6 loopback unavailable; IPv6 availability not verified.')
                continue
            print(f'Port {PORT} cannot be bound on a loopback address; stop and select another approved port.')
            sys.exit(1)
    print(f'Port {PORT} was bindable on checked loopback addresses at this instant; not reserved. Docker bind remains the final collision check.')
finally:
    for sock in sockets:
        sock.close()

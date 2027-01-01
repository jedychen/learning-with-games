#!/bin/bash
# Sets up accounts and progress sync for the learning games ON THE SERVER. Run as root there
# (server/remote.sh install uploads this file with sync.py and runs it; nobody needs to copy it by hand).
#
# What it adds, and nothing else:
#   /opt/lwg-sync/sync.py                   the program (Python 3 standard library only)
#   /var/lib/lwg-sync/                      its data: one SQLite file, and dated copies of it
#   user lwg-sync                           a system user that can do nothing but run the program
#   lwg-sync.service                        keeps the program running, on 127.0.0.1:8787 only (not reachable from outside)
#   lwg-sync-backup.timer                   a dated copy of the data file every night, newest 14 kept
#   /usr/local/bin/lwg-sync                 the command for accounts: lwg-sync adduser NAME, passwd NAME, users ...
#   /etc/nginx/snippets/lwg-sync.conf       passes /learning/api/ to the program
#   one "include snippets/lwg-sync.conf;" line in the https part of the Nginx site that serves the games
#
# It opens no port, changes no firewall rule and touches neither Docker nor certificates. The Nginx file is copied
# before the change and put back if "nginx -t" does not pass. Running it again updates the program and changes nothing else.
#
#   bash setup.sh            install or update
#   bash setup.sh --remove   stop the program and take the Nginx line out again (the data stays in /var/lib/lwg-sync)

set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
APP=/opt/lwg-sync
DATA=/var/lib/lwg-sync
WHO=lwg-sync
PORT=8787
WEBROOT="${LWG_WEBROOT:-/var/www/jedychen}"      # the folder the website is served from; the games are in its learning/ folder
SNIP=/etc/nginx/snippets/lwg-sync.conf
INCLUDE='include snippets/lwg-sync.conf;'

say() { printf '\n== %s\n' "$*"; }
stop() { printf '\nStopping: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" = 0 ] || stop "run this as root."
for c in python3 nginx systemctl; do command -v "$c" >/dev/null || stop "$c is not installed on this server."; done
python3 - <<'PY' || stop "this Python is too old or is missing a part the program needs (3.6 or newer, with sqlite3)."
import sys, sqlite3, hashlib
assert sys.version_info >= (3, 6)
PY

# The Nginx site file that serves the games: the enabled one with this web root.
site_file() {
  local f
  for f in /etc/nginx/sites-enabled/* /etc/nginx/conf.d/*.conf; do
    [ -f "$f" ] || continue
    if grep -Eq "^[[:space:]]*root[[:space:]]+$WEBROOT/?;" "$f"; then readlink -f "$f"; return 0; fi
  done
  return 1
}

# Adds (add) or takes out (remove) the include line. It goes only into server blocks that have this web root AND a
# certificate, so the accounts are never offered over plain http. Prints what it did.
edit_site() {
  python3 - "$1" "$2" "$WEBROOT" "$INCLUDE" <<'PY'
import re, sys
mode, path, webroot, inc = sys.argv[1:5]
src = open(path, encoding='utf-8').read()
if mode == 'remove':
    out = re.sub(r'\n[ \t]*' + re.escape(inc) + r'[^\n]*', '', src)
    open(path, 'w', encoding='utf-8').write(out); print('removed' if out != src else 'absent'); sys.exit(0)
def blocks(text):
    """(start, end) of every top-level server { ... } block, comments and quoted text skipped"""
    found, i, n = [], 0, len(text)
    for m in re.finditer(r'(?m)^[ \t]*server[ \t\r\n]*\{', text):
        if m.start() < i: continue
        depth, j, quote = 0, m.end() - 1, ''
        while j < n:
            c = text[j]
            if quote:
                if c == '\\': j += 1
                elif c == quote: quote = ''
            elif c in '"\'': quote = c
            elif c == '#':
                while j < n and text[j] != '\n': j += 1
            elif c == '{': depth += 1
            elif c == '}':
                depth -= 1
                if depth == 0: break
            j += 1
        found.append((m.start(), j + 1)); i = j + 1
    return found
root = re.compile(r'(?m)^([ \t]*)root[ \t]+' + re.escape(webroot) + r'/?;[^\n]*$')
out, last, done, had = [], 0, 0, 0
for a, b in blocks(src):
    body = src[a:b]
    if inc in body: had += 1; continue
    m = root.search(body)
    if not m or not re.search(r'(?m)^[ \t]*ssl_certificate[ \t]', body): continue
    at = a + m.end()
    out.append(src[last:at]); out.append('\n' + m.group(1) + inc + '   # learning games: accounts and progress sync'); last = at; done += 1
out.append(src[last:])
if done: open(path, 'w', encoding='utf-8').write(''.join(out))
print('added %d' % done if done else ('present' if had else 'nowhere'))
PY
}

if [ "${1:-}" = "--remove" ]; then
  say "Stopping the program"
  systemctl disable --now lwg-sync.service lwg-sync-backup.timer 2>/dev/null || true
  if SITE="$(site_file)"; then
    KEEP="/root/lwg-sync-nginx-before-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$KEEP"; cp -p "$SITE" "$KEEP/"
    edit_site remove "$SITE" >/dev/null; rm -f "$SNIP"
    if nginx -t 2>/dev/null; then systemctl reload nginx; else cp -p "$KEEP/$(basename "$SITE")" "$SITE"; stop "Nginx did not accept the change; its file was put back."; fi
  fi
  rm -f /etc/systemd/system/lwg-sync.service /etc/systemd/system/lwg-sync-backup.service /etc/systemd/system/lwg-sync-backup.timer /usr/local/bin/lwg-sync
  systemctl daemon-reload
  echo "Removed. The accounts and progress are still in $DATA; delete that folder yourself if you want them gone."
  exit 0
fi

[ -f "$HERE/sync.py" ] || stop "sync.py is not next to this script."
SITE="$(site_file)" || stop "no enabled Nginx site serves $WEBROOT. Nothing was changed."
[ -d "$WEBROOT/learning" ] || echo "Note: $WEBROOT/learning does not exist yet; the games have not been uploaded to this server."

# the port must be free, or already ours
LISTENING="$(ss -lnt 2>/dev/null || true)"
if printf '%s\n' "$LISTENING" | grep -Eq "[:.]$PORT[[:space:]]" && ! systemctl is-active --quiet lwg-sync.service; then
  stop "something else already listens on port $PORT. Nothing was changed."
fi

say "The program"
id -u "$WHO" >/dev/null 2>&1 || useradd --system --user-group --home-dir "$DATA" --no-create-home --shell /usr/sbin/nologin "$WHO"
install -d -m 755 "$APP"
install -m 644 "$HERE/sync.py" "$APP/sync.py"
install -d -m 700 -o "$WHO" -g "$WHO" "$DATA"

cat > /usr/local/bin/lwg-sync <<SH
#!/bin/bash
# Accounts for the learning games:  lwg-sync adduser NAME | passwd NAME | users | deluser NAME | history NAME GAME | restore NAME GAME VER | backup
[ "\$(id -u)" = 0 ] || { echo "Run this as root (or with sudo)."; exit 1; }
case "\${1:-}" in serve) echo "The program runs as a service: systemctl status lwg-sync"; exit 1;; esac
exec runuser -u $WHO -- env LWG_DATA=$DATA python3 $APP/sync.py "\$@"
SH
chmod 755 /usr/local/bin/lwg-sync

cat > /etc/systemd/system/lwg-sync.service <<UNIT
[Unit]
Description=Learning with Games: accounts and progress sync
After=network.target

[Service]
User=$WHO
Group=$WHO
Environment=LWG_DATA=$DATA
Environment=LWG_COOKIE_PATH=/learning/
ExecStart=/usr/bin/env python3 $APP/sync.py serve --host 127.0.0.1 --port $PORT
Restart=on-failure
RestartSec=3
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=$DATA
MemoryMax=200M

[Install]
WantedBy=multi-user.target
UNIT

cat > /etc/systemd/system/lwg-sync-backup.service <<UNIT
[Unit]
Description=Learning with Games: nightly copy of the accounts and progress

[Service]
Type=oneshot
User=$WHO
Group=$WHO
Environment=LWG_DATA=$DATA
ExecStart=/usr/bin/env python3 $APP/sync.py backup
UNIT

cat > /etc/systemd/system/lwg-sync-backup.timer <<UNIT
[Unit]
Description=Learning with Games: nightly copy of the accounts and progress

[Timer]
OnCalendar=*-*-* 04:20:00
Persistent=true

[Install]
WantedBy=timers.target
UNIT

systemctl daemon-reload
systemctl enable --quiet lwg-sync.service lwg-sync-backup.timer
systemctl restart lwg-sync.service
systemctl start lwg-sync-backup.timer

# it must answer on this machine before Nginx is pointed at it
OK=0
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if python3 - "$PORT" <<'PY' 2>/dev/null
import json, sys, urllib.request
r = urllib.request.urlopen('http://127.0.0.1:%s/learning/api/me' % sys.argv[1], timeout=3)
assert 'user' in json.loads(r.read().decode())
PY
  then OK=1; break; fi
  sleep 1
done
[ "$OK" = 1 ] || { journalctl -u lwg-sync -n 20 --no-pager || true; stop "the program did not answer on 127.0.0.1:$PORT. Nginx was not changed."; }
echo "Running, and answering on 127.0.0.1:$PORT."

say "Nginx"
mkdir -p "$(dirname "$SNIP")"
cat > "$SNIP" <<'CONF'
# Learning with Games: accounts and progress sync. The program is server/sync.py of the learning-with-games
# repository and listens on this machine only. ^~ keeps the image and font rules of the site away from these addresses.
location ^~ /learning/api/ {
    proxy_pass http://127.0.0.1:8787;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto https;
    client_max_body_size 2m;
    proxy_connect_timeout 5s;
    proxy_read_timeout 30s;
}
CONF
KEEP="/root/lwg-sync-nginx-before-$(date +%Y%m%d-%H%M%S)"; mkdir -p "$KEEP"; cp -p "$SITE" "$KEEP/"
DID="$(edit_site add "$SITE")"
case "$DID" in
  nowhere) rm -rf "$KEEP"; stop "no https part of $SITE has the web root $WEBROOT, so there was nowhere to put the line. Nginx was not changed; the program is running but not reachable from outside." ;;
  present) rm -rf "$KEEP"; echo "The line was already in $SITE." ;;
  *) echo "Line put into $SITE ($DID). The file as it was: $KEEP/" ;;
esac
if nginx -t 2>/tmp/lwg-nginx-test.txt; then
  systemctl reload nginx; echo "Nginx accepted it and was reloaded."
else
  cat /tmp/lwg-nginx-test.txt >&2
  if [ -d "$KEEP" ]; then cp -p "$KEEP/$(basename "$SITE")" "$SITE"; fi
  stop "Nginx did not accept the change. Its site file was put back as it was and Nginx was not reloaded."
fi
rm -f /tmp/lwg-nginx-test.txt

say "Done"
echo "Accounts so far:"; lwg-sync users || true
echo "Make one with:  lwg-sync adduser NAME"

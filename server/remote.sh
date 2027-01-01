#!/bin/bash
# Accounts and progress sync, from this computer. The server is the one in deploy.local (see deploy.sh); each command
# asks for the server password, which you type yourself.
#
#   ./server/remote.sh install          upload sync.py and setup.sh, and set everything up (safe to run again: it updates)
#   ./server/remote.sh adduser NAME     make an account; asks for its password twice
#   ./server/remote.sh passwd NAME      give an account a new password (its devices are signed out)
#   ./server/remote.sh users            list the accounts
#   ./server/remote.sh status           is the program running, and does the site answer
#   ./server/remote.sh backup           fetch the nightly copies of the data into server-backups/ here (git ignores it)
#   ./server/remote.sh remove           take it off the server again (the data stays there)
#
# What install does on the server is written at the top of server/setup.sh.

set -e
cd "$(dirname "$0")/.."
SERVER="${LEARNING_DEPLOY_SERVER:-}"
if [ -f deploy.local ]; then . ./deploy.local; fi
[ -n "$SERVER" ] || { echo 'Stopping: no server set. Put a line SERVER="user@host" in deploy.local, next to deploy.sh.'; exit 1; }
SITE="${LEARNING_SITE:-https://jedychen.com/learning}"
NAME_OK='^[a-z0-9][a-z0-9_.-]{2,31}$'

answers() {
  local got; got="$(curl -s -m 15 "$SITE/api/me?v=$RANDOM" || true)"
  case "$got" in
    *'"user"'*) echo "The site answers: $SITE/api/me -> $got"; return 0 ;;
    *) echo "The site does NOT answer as expected at $SITE/api/me (got: ${got:0:80})"; return 1 ;;
  esac
}
need_name() { echo "$1" | grep -Eq "$NAME_OK" || { echo "A name is 3 to 32 characters: small letters, digits, dot, dash or underscore, starting with a letter or digit."; exit 1; }; }

case "${1:-}" in
  install)
    python3 server/test_sync.py >/dev/null 2>&1 || { echo "Stopping: the program's own tests do not pass here (python3 server/test_sync.py). Nothing was uploaded."; exit 1; }
    echo "Uploading the program and setting it up. Type the server password when asked."
    COPYFILE_DISABLE=1 tar --no-xattrs -C server -cf - sync.py setup.sh | ssh "$SERVER" 'set -e; D=/root/lwg-sync-install; rm -rf "$D"; mkdir -p "$D"; tar -xf - -C "$D"; bash "$D/setup.sh"'
    echo ""; answers || { echo "The program is set up on the server, but the public address does not reach it yet. Nothing else was changed."; exit 1; }
    echo "Next: ./server/remote.sh adduser NAME   then upload the pages with ./deploy.sh"
    ;;
  adduser|passwd)
    need_name "${2:-}"
    echo "Two different passwords are asked for: first the SERVER password, then (twice) the password for the learning account \"$2\"."
    ssh -t "$SERVER" "lwg-sync $1 $2"
    ;;
  users)  ssh "$SERVER" 'lwg-sync users' ;;
  status) ssh "$SERVER" 'systemctl is-active lwg-sync.service; systemctl is-active lwg-sync-backup.timer; ls -1 /var/lib/lwg-sync | grep -c "^backup-" | sed "s/$/ nightly copies kept/"'; answers ;;
  backup)
    mkdir -p server-backups
    rsync -az --include='backup-*.db' --exclude='*' "$SERVER:/var/lib/lwg-sync/" server-backups/
    echo "In server-backups/:"; ls -1 server-backups | tail -5
    ;;
  remove) ssh "$SERVER" 'bash /root/lwg-sync-install/setup.sh --remove' ;;
  *) sed -n '2,14p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac

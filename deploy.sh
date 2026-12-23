#!/bin/bash

# Uploads the learning games to the portfolio web server:
#
#   index.html                  -> https://jedychen.com/learning/index.html
#   learning-<name>/index.html  -> https://jedychen.com/learning/learning-<name>/index.html
#
# Every game is one self-contained index.html, so that file is all that is
# uploaded: no sources, tests, market data or scripts leave this machine.
# A new learning-<name> folder is picked up automatically.
#
#   ./deploy.sh              rebuild each game, then upload
#   ./deploy.sh --dry-run    rebuild, then only list what would be uploaded
#   ./deploy.sh --no-build   upload the index.html files as they are
#
# The only thing this machine needs is SSH access to the web server; it asks
# for the server password once.
#
# The server address is not written in this file, because this repository is
# public and the site sits behind a CDN that hides the server. It is read
# from deploy.local, a file next to this script that git ignores:
#
#   SERVER="user@host"
#
# (or from the LEARNING_DEPLOY_SERVER environment variable).

set -e

cd "$(dirname "$0")"

SERVER="${LEARNING_DEPLOY_SERVER:-}"
if [ -f deploy.local ]; then
  . ./deploy.local
fi
if [ -z "$SERVER" ]; then
  echo 'Stopping: no server set. Put a line SERVER="user@host" in deploy.local, next to deploy.sh.'
  exit 1
fi
# Folder inside the web root served by Nginx (the portfolio lives in
# /var/www/jedychen). The portfolio's own deploy.sh skips this folder, so a
# portfolio deploy does not delete the games.
DEST="/var/www/jedychen/learning"

BUILD=1
DRY=""
for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY="--dry-run" ;;
    --no-build) BUILD=0 ;;
    *) echo "Unknown option: $arg (use --dry-run or --no-build)"; exit 1 ;;
  esac
done

if [ ! -f index.html ]; then
  echo "Stopping: the learning home page (index.html) is missing."
  exit 1
fi

GAMES=()
for dir in learning-*/; do
  dir="${dir%/}"
  [ -d "$dir" ] || continue
  if [ "$BUILD" = 1 ] && [ -f "$dir/scripts/build.js" ]; then
    echo ""
    echo "Building $dir..."
    (cd "$dir" && node scripts/build.js)
  fi
  if [ ! -f "$dir/index.html" ]; then
    echo "Stopping: $dir has no index.html."
    exit 1
  fi
  GAMES+=("$dir")
done

if [ ${#GAMES[@]} -eq 0 ]; then
  echo "Stopping: no learning-* folders found."
  exit 1
fi

echo ""
if [ -n "$DRY" ]; then
  echo "Dry run: listing what would go to $SERVER:$DEST/ (nothing is uploaded)..."
else
  echo "Uploading the home page and ${#GAMES[@]} games to $SERVER:$DEST/ ..."
fi

# Only the home page and each game's index.html pass the filter. --delete
# removes a game from the server once its folder is gone here; it only ever
# looks inside $DEST. The folder is created on the server in the same SSH
# connection, so the password is asked once.
REMOTE_RSYNC="mkdir -p '$DEST' && rsync"
# A dry run must not change the server, not even to create the folder.
if [ -n "$DRY" ]; then
  REMOTE_RSYNC="rsync"
fi

rsync -avz --delete $DRY \
  --rsync-path="$REMOTE_RSYNC" \
  --include='/index.html' \
  --include='/learning-*/' \
  --include='/learning-*/index.html' \
  --exclude='*' \
  ./ \
  "$SERVER:$DEST/"

echo ""
if [ -n "$DRY" ]; then
  echo "Dry run finished."
else
  echo "Done."
  echo "  https://jedychen.com/learning/index.html"
  for dir in "${GAMES[@]}"; do
    echo "  https://jedychen.com/learning/$dir/index.html"
  done
fi

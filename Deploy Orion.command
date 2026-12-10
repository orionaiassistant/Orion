#!/bin/bash
# Double-click on a Mac (or run "bash 'Deploy Orion.command'" anywhere) to put Orion on the web.
# Run it again whenever you get a new version of Orion: it updates the live site in about a minute,
# and anyone with Orion open gets the new version automatically.
# Needs Node.js 18 or newer from https://nodejs.org. The first run opens your browser to log in to Cloudflare.
set -e
cd "$(dirname "$0")"
echo "Orion: logging in to Cloudflare (a browser window opens the first time)…"
npx --yes wrangler@4 whoami >/dev/null 2>&1 || npx --yes wrangler@4 login
echo "Orion: stamping this version…"
STAMP=$(date +%Y%m%d%H%M%S)
echo "{\"v\":\"$STAMP\"}" > public/version.json
sed -i.bak -E "s/\?v=[A-Za-z0-9]+/?v=$STAMP/g" public/index.html && rm -f public/index.html.bak
echo "Orion: applying any new database updates…"
npx --yes wrangler@4 d1 migrations apply orion --remote
echo "Orion: publishing the website and server…"
npx --yes wrangler@4 deploy
if [ ! -f .secrets-set ]; then
  echo "Orion: creating private keys (only the first time)…"
  openssl rand -hex 24 | npx --yes wrangler@4 secret put SESSION_SALT
  openssl rand -hex 32 | npx --yes wrangler@4 secret put ENCRYPTION_KEY
  touch .secrets-set
fi
echo ""
echo "Done. Orion is live at https://orionaiassistant.com (and https://orion.appclaudebuilding.workers.dev)"
read -n 1 -s -r -p "Press any key to close."

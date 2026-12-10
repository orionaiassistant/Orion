#!/bin/bash
# Double-click on a Mac (or run "bash 'Deploy Orion.command'" anywhere) to put Orion on the web.
# Needs Node.js 18 or newer from https://nodejs.org. The first run opens your browser to log in to Cloudflare.
set -e
cd "$(dirname "$0")"
echo "Orion: logging in to Cloudflare (a browser window opens the first time)…"
npx --yes wrangler@4 whoami >/dev/null 2>&1 || npx --yes wrangler@4 login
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
echo "Done. Orion is live at https://orion.appclaudebuilding.workers.dev"
read -n 1 -s -r -p "Press any key to close."

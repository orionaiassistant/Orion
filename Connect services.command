#!/bin/bash
# Double-click on a Mac to connect payments, email, texts and premium voice to your live Orion.
# Run "Deploy Orion.command" once first. Each key is typed into a hidden prompt here and stored
# encrypted in Cloudflare. It is never saved in these files and never needs to go in a chat.
cd "$(dirname "$0")"
put(){ echo ""; echo "Paste your $2 and press Return (nothing shows while you type or paste):"; npx --yes wrangler@4 secret put "$1"; }
while true; do
  echo ""
  echo "=== Connect services to Orion ==="
  echo "1) Payments   Stripe secret key (Plus at \$9.99 and Founding Supporters)"
  echo "2) Email      Resend API key (free for 3,000 emails a month)"
  echo "3) Texts      Telnyx (pay per text plus a small monthly number fee)"
  echo "4) Texts      Twilio (pay per text plus a small monthly number fee)"
  echo "5) Voice      ElevenLabs API key (the most natural voice)"
  echo "6) Telegram   Free messages for everyone (a bot you create in 1 minute)"
  echo "7) Done"
  read -r -p "Choose 1-7: " c
  case "$c" in
    1) echo "In Stripe: Developers > API keys > Secret key (starts with sk_live_)."; put STRIPE_SECRET_KEY "Stripe secret key";;
    2) echo "At resend.com: add and verify orionaiassistant.com, then API Keys > Create."; put RESEND_API_KEY "Resend API key";;
    3) echo "At telnyx.com: buy a number with SMS, register it for US texting (10DLC), create a Messaging Profile, then API Keys."; put TELNYX_API_KEY "Telnyx API key"; put TELNYX_FROM "Telnyx number, like +16025551234";;
    4) echo "At twilio.com: buy a number with SMS and register it for US texting (A2P 10DLC). The Console home shows the Account SID and Auth Token."; put TWILIO_SID "Twilio Account SID"; put TWILIO_TOKEN "Twilio Auth Token"; put TWILIO_FROM "Twilio number, like +16025551234";;
    5) echo "At elevenlabs.io: Profile > API Keys. Orion picks a natural default voice; to choose your own, add a voice ID next."; put ELEVENLABS_API_KEY "ElevenLabs API key"
       read -r -p "Add your own ElevenLabs voice ID too? (y/N) " y; [ "$y" = "y" ] && put ELEVEN_VOICE_ORION "ElevenLabs voice ID";;
    6) echo "In Telegram, open @BotFather, send /newbot, name it Orion and pick a username ending in bot. Copy the token it gives you."; put TELEGRAM_BOT_TOKEN "Telegram bot token";;
    7) echo "All set. Changes are live right away."; break;;
    *) echo "Pick a number from 1 to 7.";;
  esac
done
read -n 1 -s -r -p "Press any key to close."

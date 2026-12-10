@echo off
REM Double-click on Windows to connect payments, email, texts and premium voice to your live Orion.
REM Run "Deploy Orion (Windows).bat" once first. Keys are typed into a hidden prompt and stored encrypted in Cloudflare.
cd /d "%~dp0"
:menu
echo.
echo === Connect services to Orion ===
echo 1) Payments   Stripe secret key
echo 2) Email      Resend API key (free for 3,000 emails a month)
echo 3) Texts      Telnyx
echo 4) Texts      Twilio
echo 5) Voice      ElevenLabs API key
echo 6) Telegram   Free messages (a bot you create in 1 minute)
echo 7) Done
set /p c=Choose 1-6:
if "%c%"=="1" (echo In Stripe: Developers ^> API keys ^> Secret key. & call npx --yes wrangler@4 secret put STRIPE_SECRET_KEY & goto menu)
if "%c%"=="2" (echo At resend.com: verify orionaiassistant.com, then API Keys ^> Create. & call npx --yes wrangler@4 secret put RESEND_API_KEY & goto menu)
if "%c%"=="3" (echo At telnyx.com: buy an SMS number, then API Keys. & call npx --yes wrangler@4 secret put TELNYX_API_KEY & echo Now the number, like +16025551234: & call npx --yes wrangler@4 secret put TELNYX_FROM & goto menu)
if "%c%"=="4" (echo At twilio.com: buy an SMS number. Console shows the SID and token. & call npx --yes wrangler@4 secret put TWILIO_SID & call npx --yes wrangler@4 secret put TWILIO_TOKEN & echo Now the number, like +16025551234: & call npx --yes wrangler@4 secret put TWILIO_FROM & goto menu)
if "%c%"=="5" (echo At elevenlabs.io: Profile ^> API Keys. & call npx --yes wrangler@4 secret put ELEVENLABS_API_KEY & goto menu)
if "%c%"=="6" (echo In Telegram open @BotFather, send /newbot, then copy the token. & call npx --yes wrangler@4 secret put TELEGRAM_BOT_TOKEN & goto menu)
if "%c%"=="7" (echo All set. Changes are live right away. & pause & exit /b)
goto menu

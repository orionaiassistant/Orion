@echo off
REM Double-click on Windows to put Orion on the web. Run it again for every new version: the live site
REM updates in about a minute and open copies of Orion refresh themselves. Needs Node.js 18+ from https://nodejs.org
cd /d "%~dp0"
call npx --yes wrangler@4 whoami >nul 2>&1 || call npx --yes wrangler@4 login
powershell -NoProfile -Command "$s=Get-Date -Format yyyyMMddHHmmss; Set-Content -Path public\version.json -Value ('{\"v\":\"'+$s+'\"}'); (Get-Content public\index.html -Raw) -replace '\?v=[A-Za-z0-9]+',('?v='+$s) | Set-Content -NoNewline public\index.html"
call npx --yes wrangler@4 d1 migrations apply orion --remote
call npx --yes wrangler@4 deploy
if not exist .secrets-set (
  powershell -NoProfile -Command "$b=New-Object byte[] 24;[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b);($b|%%{$_.ToString('x2')}) -join ''" | call npx --yes wrangler@4 secret put SESSION_SALT
  powershell -NoProfile -Command "$b=New-Object byte[] 32;[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b);($b|%%{$_.ToString('x2')}) -join ''" | call npx --yes wrangler@4 secret put ENCRYPTION_KEY
  echo.>.secrets-set
)
echo Done. Orion is live at https://orionaiassistant.com
pause

@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)"
if errorlevel 1 (
  echo Install Node.js 24 with npm, then reopen this file.
  goto failed
)
if not exist node_modules\.bin\next.cmd (
  call npm ci --no-audit --no-fund
  if errorlevel 1 goto failed
)
if not exist .env.local (
  node setup.mjs
  if errorlevel 1 goto failed
) else (
  echo Use the DESK_PASSWORD saved in .env.local
)
if not exist .next\BUILD_ID (
  call npm run build
  if errorlevel 1 goto failed
)
echo Open http://127.0.0.1:3000 when the server is ready. Keep this window open.
call npm start -- -H 127.0.0.1 -p 3000
if errorlevel 1 goto failed
exit /b 0
:failed
echo Relay could not start. See the error above.
pause
exit /b 1

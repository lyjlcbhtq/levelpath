@echo off
setlocal
cd /d "%~dp0"
echo Open http://127.0.0.1:8080/ to use Levelpath.
echo Keep this window open. Press Ctrl+C to stop.
if exist "..\.contest-work\contest.ps1" (
  pwsh -NoLogo -NoProfile -Command "& '..\.contest-work\contest.ps1' -Project (Get-Location).Path -Run { python -m http.server 8080 --bind 127.0.0.1 }"
) else (
  python -m http.server 8080 --bind 127.0.0.1
)

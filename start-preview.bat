@echo off
setlocal
cd /d "%~dp0"
echo Fitness Kingdom preview running at http://127.0.0.1:8080
echo Press Ctrl+C to stop.
python -m http.server 8080 --bind 127.0.0.1

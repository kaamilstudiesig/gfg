@echo off
REM Starts the AlgoNotes laptop server. Keep this window open while you use the website.
cd /d "%~dp0"
uv run server.py
pause

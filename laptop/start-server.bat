@echo off
REM Starts the AlgoNotes laptop server. Keep this window open while you use the website.
pushd "%~dp0" || (echo Could not open the laptop server folder. & pause & exit /b 1)
uv run server.py
popd
pause

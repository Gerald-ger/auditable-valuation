@echo off
rem Starts the installed app: one server window, then the browser.
rem
rem The backend serves the built frontend itself (backend/main.py mounts
rem frontend\dist when it exists), so there is no dev server and no Node at run
rem time. Close the server window to stop the app. For development, with the
rem frontend reloading as you edit, use start.bat instead.
rem
rem Another port:  set PORT=8123  then run run.bat from that same window.
setlocal
cd /d "%~dp0"

set "PY=backend\.venv\Scripts\python.exe"
if not exist "%PY%" (
    echo Not installed yet - double-click install.bat first.
    pause
    exit /b 1
)
if not exist "frontend\dist\index.html" (
    echo The frontend has not been built - double-click install.bat first.
    pause
    exit /b 1
)

if not defined PORT set "PORT=8000"
set "URL=http://127.0.0.1:%PORT%"

rem Something already on the port would answer the readiness check below, and the
rem browser would open on it while this server failed to bind. Most often it is
rem this app, started earlier and still running.
%PY% -c "import socket, sys; sys.exit(0 if socket.socket().connect_ex(('127.0.0.1', int(sys.argv[1]))) == 0 else 1)" %PORT%
if not errorlevel 1 (
    echo Something is already running on port %PORT% - possibly this app, started earlier.
    echo If so, open %URL% in your browser. Otherwise close that program, or pick
    echo another port: type  set PORT=8123  in a command prompt here, then run.bat.
    pause
    exit /b 1
)

rem cmd /k keeps the window open if the server stops with an error, so the error
rem can be read rather than flashing past.
start "Auditable Valuation - close this window to stop" cmd /k %PY% -m uvicorn backend.main:app --host 127.0.0.1 --port %PORT%

echo Starting the server at %URL% ...
rem Waits on the page itself rather than a fixed sleep: the first start imports
rem OpenBB and can take a while. ping is the delay because timeout refuses to
rem run when input is redirected.
for /l %%i in (1,1,90) do (
    %PY% -c "import sys, urllib.request; urllib.request.urlopen(sys.argv[1], timeout=2)" %URL%/ >nul 2>&1 && goto ready
    ping -n 2 127.0.0.1 >nul
)
echo The server did not answer within 90 seconds. The server window shows why.
pause
exit /b 1

:ready
start "" %URL%/
echo Opened %URL% in your browser. Close the server window to stop the app.
exit /b 0

@echo off
rem One-step install on Windows: a Python virtualenv, the backend's packages and
rem a built frontend. Afterwards run.bat starts the app in one window.
rem
rem Added 2026-12-12 for people who want the app rather than the source: the
rem README's Install section is five commands across two toolchains, and a
rem mistyped interpreter path fails far from the cause. This runs the same five
rem commands, in the same order, and stops at the first one that fails.
rem
rem Safe to run again, for example after downloading a newer version: it reuses
rem backend\.venv and reinstalls exactly the pinned set.
rem
rem The zip on the Releases page comes with the frontend built, marked by
rem frontend\dist\PREBUILT (deploy\package_release.py). Steps 3 and 4 are skipped
rem then, so Node is not needed. The marker rather than the folder, because a
rem checkout that was built once has the folder too, and has to be built again.
setlocal
cd /d "%~dp0"
set "PREBUILT=frontend\dist\PREBUILT"
set "STEPS=4"
if exist "%PREBUILT%" set "STEPS=2"

rem --- Python 3.12+ ----------------------------------------------------------
rem The py launcher first, newest supported version first, because `python` on a
rem fresh Windows can be the Microsoft Store stub. 3.15 is skipped on purpose:
rem README.md#prerequisites records that eight pins have no cp315 wheel yet.
set "PY="
for %%V in (3.14 3.13 3.12) do (
    if not defined PY (
        py -%%V -c "import sys" >nul 2>&1 && set "PY=py -%%V"
    )
)
if not defined PY (
    python -c "import sys; sys.exit(0 if sys.version_info >= (3, 12) else 1)" >nul 2>&1 && set "PY=python"
)
if not defined PY (
    echo Python 3.12, 3.13 or 3.14 was not found.
    echo Install one from https://www.python.org/downloads/ and run install.bat again.
    goto fail
)

set "VENV_PY=backend\.venv\Scripts\python.exe"
echo.
echo [1/%STEPS%] Creating the Python environment in backend\.venv
if not exist "%VENV_PY%" (
    %PY% -m venv backend\.venv || goto fail
) else (
    "%VENV_PY%" -c "import sys; sys.exit(0 if sys.version_info >= (3, 12) else 1)" >nul 2>&1 || (
        echo backend\.venv was made with a Python older than 3.12.
        echo Delete the backend\.venv folder and run install.bat again.
        goto fail
    )
)

echo.
echo [2/%STEPS%] Installing the backend's Python packages - a few minutes the first time
rem `-e .` first: it is the step that reads requires-python, so a wrong
rem interpreter is refused in seconds instead of after the whole install.
"%VENV_PY%" -m pip install -e . || goto fail
"%VENV_PY%" -m pip install -r backend\requirements.txt || goto fail

if exist "%PREBUILT%" goto installed

rem --- Node 20.19+ or 22.12+ -------------------------------------------------
rem The toolchain's own floor (Vite 8, oxlint, plugin-react), mirrored in
rem frontend\package.json `engines`. Node is needed to build, not to run.
where node >nul 2>&1 || (
    echo Node.js was not found. Install the LTS version from https://nodejs.org/
    echo and run install.bat again.
    goto fail
)
node -e "const [a, b] = process.versions.node.split('.').map(Number); process.exit((a === 20 && b >= 19) || (a === 22 && b >= 12) || a >= 23 ? 0 : 1)" || (
    echo Node.js 20.19 or newer is needed. Install the LTS version from https://nodejs.org/
    goto fail
)

echo.
echo [3/4] Installing the frontend's packages
rem `call`, because npm is npm.cmd: a batch file that runs another without
rem `call` never comes back to the next line.
pushd frontend
call npm ci || (popd & goto fail)

echo.
echo [4/4] Building the frontend
call npm run build || (popd & goto fail)
popd

:installed
echo.
echo Installed. Double-click run.bat to start the app.
echo Optional: a free FMP key improves peer discovery - see docs\credentials.md.
echo Optional: install Ollama for the AI explanations - see README.md.
pause
exit /b 0

:fail
echo.
echo Install stopped. The message above says which step failed.
pause
exit /b 1

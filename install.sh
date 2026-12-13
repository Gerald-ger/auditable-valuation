#!/usr/bin/env bash
# One-step install on macOS/Linux: a Python virtualenv, the backend's packages and
# a built frontend. Afterwards ./run.sh starts the app. Counterpart to install.bat.
#
# Added 2026-12-12 for people who want the app rather than the source: it runs the
# README's Install commands in the same order and stops at the first that fails.
# Safe to run again, for example after pulling a newer version: it reuses
# backend/.venv and reinstalls exactly the pinned set.
#
# The zip on the Releases page comes with the frontend built, marked by
# frontend/dist/PREBUILT (deploy/package_release.py). Steps 3 and 4 are skipped
# then, so Node is not needed. The marker rather than the folder, because a
# checkout that was built once has the folder too, and has to be built again.
set -euo pipefail
cd "$(dirname "$0")"
PREBUILT="frontend/dist/PREBUILT"
STEPS=4
if [ -f "$PREBUILT" ]; then STEPS=2; fi

say()  { printf '\n%s\n' "$*"; }
fail() { printf '\n%s\n' "$*" >&2; exit 1; }
py_ok() { "$1" -c 'import sys; sys.exit(0 if sys.version_info >= (3, 12) else 1)' >/dev/null 2>&1; }

# --- Python 3.12+ ------------------------------------------------------------
# Versioned names first, newest supported first. 3.15 is not on the list on
# purpose: README.md#prerequisites records that eight pins have no cp315 wheel yet.
PY=""
for cand in python3.14 python3.13 python3.12 python3 python; do
  if command -v "$cand" >/dev/null 2>&1 && py_ok "$cand"; then PY="$cand"; break; fi
done
[ -n "$PY" ] || fail "Python 3.12, 3.13 or 3.14 was not found. Install one from https://www.python.org/downloads/ and run ./install.sh again."

VENV_PY="backend/.venv/bin/python"
say "[1/$STEPS] Creating the Python environment in backend/.venv ($("$PY" --version 2>&1))"
if [ ! -x "$VENV_PY" ]; then
  "$PY" -m venv backend/.venv
elif ! py_ok "$VENV_PY"; then
  fail "backend/.venv was made with a Python older than 3.12. Delete that folder and run ./install.sh again."
fi

say "[2/$STEPS] Installing the backend's Python packages - a few minutes the first time"
# `-e .` first: it is the step that reads requires-python, so a wrong interpreter
# is refused in seconds instead of after the whole install.
"$VENV_PY" -m pip install -e .
"$VENV_PY" -m pip install -r backend/requirements.txt

if [ ! -f "$PREBUILT" ]; then
# --- Node 20.19+ or 22.12+ ---------------------------------------------------
# The toolchain's own floor (Vite 8, oxlint, plugin-react), mirrored in
# frontend/package.json `engines`. Node is needed to build, not to run.
command -v node >/dev/null 2>&1 \
  || fail "Node.js was not found. Install the LTS version from https://nodejs.org/ and run ./install.sh again."
node -e 'const [a, b] = process.versions.node.split(".").map(Number); process.exit((a === 20 && b >= 19) || (a === 22 && b >= 12) || a >= 23 ? 0 : 1)' \
  || fail "Node.js 20.19 or newer is needed; this is $(node --version). Install the LTS version from https://nodejs.org/"

say "[3/4] Installing the frontend's packages"
npm --prefix frontend ci

say "[4/4] Building the frontend"
npm --prefix frontend run build
fi

say "Installed. Start the app with ./run.sh"
echo "Optional: a free FMP key improves peer discovery - see docs/credentials.md."
echo "Optional: install Ollama for the AI explanations - see README.md."

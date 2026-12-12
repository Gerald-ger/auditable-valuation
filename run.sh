#!/usr/bin/env bash
# Starts the installed app in this terminal and opens the browser. Ctrl-C stops it.
#
# The backend serves the built frontend itself (backend/main.py mounts
# frontend/dist when it exists), so there is no dev server and no Node at run
# time. For development, with the frontend reloading as you edit, use
# ./start.sh instead. Another port: PORT=8123 ./run.sh
set -euo pipefail
cd "$(dirname "$0")"

PY="backend/.venv/bin/python"
[ -x "$PY" ] || { echo "Not installed yet - run ./install.sh first." >&2; exit 1; }
[ -f frontend/dist/index.html ] \
  || { echo "The frontend has not been built - run ./install.sh first." >&2; exit 1; }

PORT="${PORT:-8000}"
URL="http://127.0.0.1:${PORT}"

# Something already on the port would answer the readiness check below, and the
# browser would open on it while this server failed to bind. Most often it is
# this app, started earlier and still running.
if "$PY" -c 'import socket, sys; sys.exit(0 if socket.socket().connect_ex(("127.0.0.1", int(sys.argv[1]))) == 0 else 1)' "$PORT"; then
  echo "Something is already running on port $PORT - possibly this app, started earlier." >&2
  echo "If so, open $URL in your browser. Otherwise stop it, or use another port: PORT=8123 ./run.sh" >&2
  exit 1
fi

# Waits on the page itself rather than a fixed sleep: the first start imports
# OpenBB and can take a while. The venv's Python does the probing, so curl is
# not a requirement. Backgrounded; it exits once the browser is open.
(
  for _ in $(seq 1 90); do
    if "$PY" -c 'import sys, urllib.request; urllib.request.urlopen(sys.argv[1], timeout=2)' "$URL/" >/dev/null 2>&1; then
      if command -v xdg-open >/dev/null 2>&1; then
        xdg-open "$URL/" >/dev/null 2>&1
      elif command -v open >/dev/null 2>&1; then
        open "$URL/"
      else
        echo "Open $URL in your browser."
      fi
      exit 0
    fi
    sleep 1
  done
  echo "The server did not answer within 90 seconds - see the error above." >&2
) &

# exec, so Ctrl-C reaches uvicorn directly and nothing is left holding the port.
exec "$PY" -m uvicorn backend.main:app --host 127.0.0.1 --port "$PORT"

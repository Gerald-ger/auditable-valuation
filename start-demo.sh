#!/usr/bin/env bash
# Cold-starts the platform in DEMO MODE: the eight committed fixtures instead of
# a live data vendor. No API key, no network, no Ollama needed.
#
# Delegates to start.sh rather than copying it, so the virtualenv check, the
# Ctrl-C trap and the browser launch have one definition.
set -euo pipefail
cd "$(dirname "$0")"

# In the zip from the Releases page (frontend/dist/PREBUILT, see install.sh)
# there is no Vite to start, so it goes through run.sh there.
export DEMO_MODE=1
if [ -f frontend/dist/PREBUILT ]; then exec ./run.sh; fi
exec ./start.sh

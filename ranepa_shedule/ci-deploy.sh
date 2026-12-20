#!/bin/bash
set -euo pipefail
if [ "${SSH_ORIGINAL_COMMAND:-}" = "ping" ]; then
  echo pong
  exit 0
fi
exec bash /home/gorkycode/ranepa_shedule/ranepa_shedule/update.sh

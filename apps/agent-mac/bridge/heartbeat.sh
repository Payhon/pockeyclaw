#!/usr/bin/env bash
set -euo pipefail

SERVER_CORE_URL="${SERVER_CORE_URL:-http://localhost:8080}"
DEVICE_ID="${DEVICE_ID:-}"
DEVICE_ONLINE="${DEVICE_ONLINE:-true}"

if [[ -z "$DEVICE_ID" ]]; then
  echo "DEVICE_ID is required. Example: DEVICE_ID=dev-123 ./heartbeat.sh"
  exit 1
fi

payload=$(python3 - <<PY
import json
import os

payload = {
    "deviceId": os.environ.get("DEVICE_ID", ""),
    "online": os.environ.get("DEVICE_ONLINE", "true").lower() not in ("false", "0", "no"),
}
print(json.dumps(payload))
PY
)

curl -sS \
  -X POST \
  -H "Content-Type: application/json" \
  -d "$payload" \
  "$SERVER_CORE_URL/v1/devices/heartbeat"

echo

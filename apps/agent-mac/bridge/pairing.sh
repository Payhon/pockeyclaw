#!/usr/bin/env bash
set -euo pipefail

SERVER_CORE_URL="${SERVER_CORE_URL:-http://localhost:8080}"
PAIR_CODE="${PAIR_CODE:-}"
DEVICE_ID="${DEVICE_ID:-}"
DEVICE_NAME="${DEVICE_NAME:-PockeyClaw Mac}"
DEVICE_PLATFORM="${DEVICE_PLATFORM:-macos}"

if [[ -z "$PAIR_CODE" ]]; then
  echo "PAIR_CODE is required. Example: PAIR_CODE=ABCD12 ./pairing.sh"
  exit 1
fi

payload=$(python3 - <<PY
import json
import os

payload = {
    "code": os.environ.get("PAIR_CODE", ""),
    "deviceId": os.environ.get("DEVICE_ID", ""),
    "name": os.environ.get("DEVICE_NAME", "PockeyClaw Mac"),
    "platform": os.environ.get("DEVICE_PLATFORM", "macos"),
}
print(json.dumps(payload))
PY
)

curl -sS \
  -X POST \
  -H "Content-Type: application/json" \
  -d "$payload" \
  "$SERVER_CORE_URL/v1/devices/pair/confirm"

echo

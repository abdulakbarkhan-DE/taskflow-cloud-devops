#!/usr/bin/env bash
set -euo pipefail
url=${1:?Usage: check-availability.sh http://application-url}
for attempt in $(seq 1 5); do
  printf '%s check=%s ' "$(date -u +%FT%TZ)" "$attempt"
  curl --fail --silent --show-error --max-time 10 "$url/health"
  printf '\n'
  if [ "$attempt" -lt 5 ]; then sleep 10; fi
done

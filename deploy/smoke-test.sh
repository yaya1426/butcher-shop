#!/usr/bin/env bash
# Checks a running copy of the app from outside.
#   deploy/smoke-test.sh STORE_DOMAIN ADMIN_DOMAIN [extra curl options]
set -euo pipefail
store=$1 admin=$2
shift 2

# Retries for up to a minute: the first HTTPS certificate takes a moment.
expect() {
  local name=$1 url=$2 status=$3 text=$4 body code
  shift 4
  for _ in {1..12}; do
    body=$(curl --silent --max-time 10 --write-out '\n%{http_code}' "$@" "$url") || true
    code=${body##*$'\n'}
    if [ "$code" = "$status" ] && [[ "$body" == *"$text"* ]]; then
      echo "ok    $name"
      return
    fi
    sleep 5
  done
  echo "FAIL  $name: $url answered $code, expected $status"
  exit 1
}

expect "store page" "https://$store/" 200 '<div id="root">' "$@"
expect "API and database" "https://$store/api/health" 200 '"database":"ok"' "$@"
expect "admin page" "https://$admin/" 200 '<div id="root">' "$@"
expect "admin API is closed to visitors" "https://$admin/api/admin/test" 401 NOT_LOGGED_IN "$@"
expect "also on the store's address" "https://$store/api/admin/test" 401 NOT_LOGGED_IN "$@"

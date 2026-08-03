#!/usr/bin/env bash
source "$(dirname "${BASH_SOURCE[0]}")/../demo-common.sh"
# Admin (REST)

: "${ADMIN_PASSWORD:?Set the disposable demo ADMIN_PASSWORD first.}"
ADMIN_USERNAME=${ADMIN_USERNAME:-admin}
# Login without printing the session token.
login_body=$(jq -nc --arg username "$ADMIN_USERNAME" --arg password "$ADMIN_PASSWORD" '{username:$username,password:$password}')
login_response=$(curl -fsS -X POST "$BASE_URL/api/admin/auth/login" \
  -H "Content-Type: application/json" -d "$login_body")
TOKEN=$(printf '%s\n' "$login_response" | jq -er 'select(.ok == true) | .token | select(type == "string" and length > 0)')

# Settings list (public - no auth)
curl -fsS "$BASE_URL/api/admin/settings"

# Settings list (admin - all)
curl -fsS "$BASE_URL/api/admin/settings" \
  -H "X-Dashboard-Session: $TOKEN"

# Get setting by key

# Update setting
curl -fsS -X PUT "$BASE_URL/api/admin/settings/DEBUG_SQL" \
  -H "Content-Type: application/json" \
  -H "X-Dashboard-Session: $TOKEN" \
  -d '{"value":"true"}'

# Reset setting
curl -fsS -X POST "$BASE_URL/api/admin/settings/reset/DEBUG_SQL" \
  -H "X-Dashboard-Session: $TOKEN"

if [ "${SEED_DEMO_DATABASE:-}" = 1 ]; then
  # Seed data
  curl -fsS -X POST "$BASE_URL/api/admin/data/seed" \
    -H "X-Dashboard-Session: $TOKEN"
fi

if [ "${RESET_DEMO_DATABASE:-}" = 1 ]; then
  # Reset database
  curl -fsS -X POST "$BASE_URL/api/admin/data/reset" \
    -H "X-Dashboard-Session: $TOKEN"
fi

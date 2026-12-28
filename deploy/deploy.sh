#!/usr/bin/env bash
# Runs on the VPS. GitHub Actions uploads it to the app folder together with
# docker-compose.next.yml, then calls it with these variables set:
#   IMAGE_PREFIX  IMAGE_TAG  STORE_DOMAIN  ADMIN_DOMAIN
#
# Starts the new version and waits until it is healthy. If it is not, the previous version
# is started again and the script fails. The database volume is never touched.
set -euo pipefail
cd "$(dirname "$0")"
umask 077

: "${IMAGE_PREFIX:?}" "${IMAGE_TAG:?}" "${STORE_DOMAIN:?}" "${ADMIN_DOMAIN:?}"

start() {
  docker compose pull --quiet &&
    docker compose up --detach --wait --wait-timeout 180 --remove-orphans
}

# First deploy: generate the passwords. They exist only in this file on the VPS.
if [ ! -f .env ]; then
  echo "First deploy: creating .env"
  admin_password=$(openssl rand -hex 12)
  admin_password_hash=$(docker run --rm caddy:2-alpine caddy hash-password --plaintext "$admin_password")
  cat > .env.next <<ENV
POSTGRES_PASSWORD=$(openssl rand -hex 24)
ADMIN_PASSWORD=$admin_password
ADMIN_PASSWORD_HASH='$admin_password_hash'
ENV
  mv .env.next .env
fi

# Keep the running version so it can be restored.
rm -f .env.previous docker-compose.previous.yml
if [ -f docker-compose.yml ]; then
  cp .env .env.previous
  cp docker-compose.yml docker-compose.previous.yml
fi

{
  grep -vE '^(IMAGE_PREFIX|IMAGE_TAG|STORE_DOMAIN|ADMIN_DOMAIN)=' .env
  echo "IMAGE_PREFIX=$IMAGE_PREFIX"
  echo "IMAGE_TAG=$IMAGE_TAG"
  echo "STORE_DOMAIN=$STORE_DOMAIN"
  echo "ADMIN_DOMAIN=$ADMIN_DOMAIN"
} > .env.next
mv .env.next .env
mv docker-compose.next.yml docker-compose.yml

# The shell's values would override .env, also during a rollback.
unset IMAGE_PREFIX IMAGE_TAG STORE_DOMAIN ADMIN_DOMAIN

if start; then
  # Remove this app's old images, keeping a week of them.
  docker image prune --all --force --filter "until=168h" \
    --filter "label=org.opencontainers.image.source=https://github.com/yaya1426/butcher-shop" > /dev/null
  echo "Deployed."
  exit 0
fi

# The workflow log is public, so container logs are not printed here.
echo "The new version did not become healthy:"
docker compose ps --all || true

if [ -f docker-compose.previous.yml ]; then
  echo "Restoring the previous version."
  mv .env.previous .env
  mv docker-compose.previous.yml docker-compose.yml
  start && echo "The previous version is running again."
fi
exit 1

#!/usr/bin/env bash
# Runs on the VPS. GitHub Actions copies this file here together with the new
# docker-compose.$IMAGE_TAG.yml, then calls it with these variables set:
#   IMAGE_PREFIX  IMAGE_TAG  STORE_DOMAIN  ADMIN_DOMAIN
#
# Updates the database, then starts the new version and waits until it is healthy. If either
# fails, the previous version is started again and the script fails. A failed database update
# changes nothing; one that succeeded is not undone, so the previous version has to work with it.
set -euo pipefail
cd "$(dirname "$0")"
umask 077

exec 9> .deploy.lock
if ! flock -n 9; then
  echo "Another deploy is still running."
  rm -f "docker-compose.$IMAGE_TAG.yml"
  exit 1
fi
mv "docker-compose.$IMAGE_TAG.yml" docker-compose.next.yml

# Copies a file in one step, so an interrupted deploy never leaves half of one.
copy() {
  cp "$1" "$2.tmp"
  mv "$2.tmp" "$2"
}

start() {
  docker compose up --detach --wait --wait-timeout 180 --remove-orphans
}

# Uses the new version's files before they replace the running version's. Never part of a
# rollback: an older version does not know the newer migrations.
# Its image is large and only needed once, so it is removed right after.
migrate() {
  local status=0
  docker compose --env-file .env.next --file docker-compose.next.yml \
    run --rm --no-TTY --quiet-pull migrate > migrate.log 2>&1 || status=$?
  docker image rm "$migrate_image" > /dev/null 2>&1 || true
  return "$status"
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

{
  grep -vE '^(IMAGE_PREFIX|IMAGE_TAG|STORE_DOMAIN|ADMIN_DOMAIN)=' .env
  echo "IMAGE_PREFIX=$IMAGE_PREFIX"
  echo "IMAGE_TAG=$IMAGE_TAG"
  echo "STORE_DOMAIN=$STORE_DOMAIN"
  echo "ADMIN_DOMAIN=$ADMIN_DOMAIN"
} > .env.next

migrate_image=$IMAGE_PREFIX-migrate:$IMAGE_TAG
# The shell's values would override the .env files, also during a rollback.
unset IMAGE_PREFIX IMAGE_TAG STORE_DOMAIN ADMIN_DOMAIN

# The rollback files hold the last version that worked. They exist only from here until the
# new version works, so finding them means that a deploy was interrupted: keep them then.
if [ -f docker-compose.yml ] && [ ! -f docker-compose.rollback.yml ]; then
  copy .env .env.rollback
  copy docker-compose.yml docker-compose.rollback.yml
fi

if ! migrate; then
  echo "The database update failed. See migrate.log on the VPS."
else
  mv .env.next .env
  mv docker-compose.next.yml docker-compose.yml

  if docker compose pull --quiet && start; then
    # The .previous files are from an older version of this script.
    rm -f docker-compose.rollback.yml .env.rollback docker-compose.previous.yml .env.previous
    # Remove this app's old images, keeping a week of them.
    docker image prune --all --force --filter "until=168h" \
      --filter "label=org.opencontainers.image.source=https://github.com/yaya1426/butcher-shop" > /dev/null
    echo "Deployed."
    exit 0
  fi

  # The workflow log is public, so container logs are not printed here.
  echo "The new version did not become healthy:"
  docker compose ps --all || true
fi

if [ -f docker-compose.rollback.yml ]; then
  # Without a pull: its images are still here, and the registry may be what failed.
  echo "Restoring the previous version."
  copy .env.rollback .env
  copy docker-compose.rollback.yml docker-compose.yml
  if start; then
    rm -f docker-compose.rollback.yml .env.rollback
    echo "The previous version is running again."
  fi
fi
exit 1

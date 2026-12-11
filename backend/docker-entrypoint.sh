#!/bin/sh
set -e

# Only the api runs migrations, so the worker and the api never race.
if [ "${RUN_MIGRATIONS:-0}" = "1" ]; then
  echo "Running database migrations..."
  alembic upgrade head
fi

exec "$@"

#!/usr/bin/env bash
# Nightly database backup (#9.1)
# Dumps PostgreSQL from the db container, uploads the file to Cloudflare R2,
# and deletes backups older than 14 days. Runs from cron on the server.
#
# Needs: docker, and an rclone remote called "r2" (rclone config create r2 s3 ...).
# Restore: see infra/restore.md (#9.2).

set -euo pipefail

CONTAINER="${DB_CONTAINER:-clinic-db-1}"
REMOTE="${BACKUP_REMOTE:-r2:clinic-backups}"
KEEP="${BACKUP_KEEP:-14d}"
# Better Stack heartbeat (#9.3). Set in the crontab, not in git.
# Success pings the URL; failure pings URL/fail so the alert comes at once.
HEARTBEAT_URL="${HEARTBEAT_URL:-}"

log() { echo "$(date -u +%FT%TZ) $*"; }

ping_heartbeat() {
  [ -n "$HEARTBEAT_URL" ] || return 0
  curl -fsS -m 10 --retry 3 -o /dev/null "$HEARTBEAT_URL$1" || log "WARN: heartbeat ping failed"
}

trap 'log "ERROR: backup failed (line $LINENO)"; ping_heartbeat /fail' ERR

stamp=$(date -u +%Y-%m-%dT%H%M%SZ)
file="clinic-$stamp.dump"

# Work in a temp folder that is removed on exit, even if a step fails
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

log "dump start: $file"
# -Fc = custom format: compressed, restored with pg_restore.
# Single quotes: $POSTGRES_USER/$POSTGRES_DB expand inside the container,
# so no credentials live in this script.
docker exec "$CONTAINER" sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$tmp/$file"

if [ ! -s "$tmp/$file" ]; then
  log "ERROR: dump is empty"
  ping_heartbeat /fail
  exit 1
fi
log "dump ok: $(du -h "$tmp/$file" | cut -f1)"

# copyto checks the file after upload (size + hash)
rclone copyto "$tmp/$file" "$REMOTE/$file"
log "uploaded to $REMOTE/$file"

# Retention: delete only our dump files older than $KEEP
rclone delete "$REMOTE" --min-age "$KEEP" --include "clinic-*.dump"
log "retention ok: removed dumps older than $KEEP"

log "backup done"
ping_heartbeat ""

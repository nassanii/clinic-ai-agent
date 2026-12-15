# Restore the database from a backup

Backups are made every night at 01:00 (server time, CET) by `infra/backup.sh`
and kept for 14 days in Cloudflare R2, bucket `clinic-backups` (#9.1).
Each file is a `pg_dump -Fc` dump named `clinic-<UTC time>.dump`.

All commands run on the server (`ssh contabo`) as `abdurrahman`.

## Last drill

| Date | Backup | Result | Time |
|---|---|---|---|
| 2026-12-15 | `clinic-2026-12-15T123326Z.dump` (2 KB) | `alembic_version` and row counts match production | 59 s |

Most of the time is starting the scratch container. The restore itself grows with
the database size; run the drill again when the database is bigger and update the table.

## A. Restore drill (safe: production is not touched)

Do this once a month, and after any change to `backup.sh`.

### 1. Download the latest backup

```bash
latest=$(rclone lsf r2:clinic-backups --include "clinic-*.dump" | sort | tail -1)
echo "$latest"
mkdir -p /tmp/restore
rclone copyto "r2:clinic-backups/$latest" "/tmp/restore/$latest"
```

To pick an older one, list them with `rclone ls r2:clinic-backups`.

### 2. Start a scratch PostgreSQL

Same image as production, so the `vector` extension is there.

```bash
docker run -d --name restore-test -e POSTGRES_PASSWORD=restore pgvector/pgvector:pg16
until docker exec restore-test pg_isready -U postgres -q; do sleep 1; done
```

The first start restarts PostgreSQL once; if the next step says it cannot connect,
wait 5 seconds and run it again.

### 3. Restore into it

```bash
docker exec restore-test createdb -U postgres clinic
docker cp "/tmp/restore/$latest" restore-test:/tmp/backup.dump
docker exec restore-test pg_restore -U postgres -d clinic --no-owner --no-privileges /tmp/backup.dump
```

`--no-owner --no-privileges`: the scratch database has only the `postgres` user,
not production's `clinic` user.

### 4. Check it matches production

```bash
COUNTS="SELECT table_name, (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from public.%I', table_name), false, true, '')))[1]::text FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY 1;"

# restored
docker exec restore-test psql -U postgres -d clinic -At -c "SELECT version_num FROM alembic_version;" -c "$COUNTS"

# production
docker exec clinic-db-1 sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -At -c "SELECT version_num FROM alembic_version;" -c "$0"' "$COUNTS"
```

The `alembic_version` must be the same. Row counts can be a little higher in
production (rows added since the backup), never lower.

### 5. Clean up

```bash
docker rm -f restore-test
rm -rf /tmp/restore
```

## B. Real recovery (production database lost)

Only when production data is gone or broken. Patients will get no replies
while the API is stopped.

```bash
cd ~/apps/yasmin
export TAG=$(docker inspect clinic-api-1 --format '{{index .Config.Image}}' | cut -d: -f2)  # or the tag you want
```

If the server itself is gone: set up a new one (`infra/server-setup.md`), copy
`compose.prod.yaml` and `.env` to `~/apps/yasmin`, configure rclone
(`rclone config create r2 s3 provider=Cloudflare ...`), and set `TAG` by hand.

1. Download the backup (step A.1).
2. Stop everything that writes to the database:
   ```bash
   docker compose -f compose.prod.yaml stop api worker
   docker compose -f compose.prod.yaml up -d db
   ```
3. Recreate the database and restore:
   ```bash
   docker exec clinic-db-1 sh -c 'dropdb -U "$POSTGRES_USER" --if-exists "$POSTGRES_DB" && createdb -U "$POSTGRES_USER" "$POSTGRES_DB"'
   docker cp "/tmp/restore/$latest" clinic-db-1:/tmp/backup.dump
   docker exec clinic-db-1 sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --no-owner /tmp/backup.dump'
   ```
4. Start the app and check it:
   ```bash
   docker compose -f compose.prod.yaml up -d
   curl -fsS https://api.yasmin.nassani.me/health
   ```
5. Write down what was lost: everything after the backup time in the file name (up to 24 hours).

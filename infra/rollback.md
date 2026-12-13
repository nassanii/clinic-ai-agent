# Rollback

Put an older version back on the server when a deploy broke the app.

## When to use it

The deploy went green, but the app is broken: errors in the logs, WhatsApp replies failing, the dashboard not loading. If the deploy itself failed, nothing changed on the server and there is nothing to roll back.

## How

1. Find the last good commit. Every merge to `main` built images tagged with its full SHA:

   ```bash
   git log --format="%H %s" -5 main
   ```

2. Run the Deploy workflow with that SHA. It skips the build and deploys the existing images.

   - On GitHub: Actions → Deploy → Run workflow → paste the full 40-character SHA.
   - Or from the terminal:

     ```bash
     gh workflow run deploy.yml -f sha=<full-sha>
     gh run watch
     ```

3. The workflow passes only when `/health` reports that SHA. Check it yourself:

   ```bash
   curl https://api.yasmin.nassani.me/health
   ```

The SHA must be the full 40 characters and must be a commit that went through the Deploy workflow. Otherwise there is no image with that tag and the pull fails.

## Warning: migrations do not roll back

A rollback changes the code, not the database. The API runs `alembic upgrade head` on start, but never downgrades.

If the broken deploy ran a migration:

- If the old code still works with the new schema (an added column or table), a rollback is safe.
- If it does not (a renamed or dropped column), do not roll back. Fix forward: merge a fix, and the normal deploy ships it.
- Only if the migration has a working `downgrade`, and you have a fresh backup, downgrade it on the server before you roll back:

  ```bash
  cd ~/apps/yasmin
  TAG=<current-sha> docker compose -f compose.prod.yaml exec api alembic downgrade -1
  ```

## Going forward again

Merge the fix to `main`; the normal deploy runs. Or run the workflow again with the newest SHA.

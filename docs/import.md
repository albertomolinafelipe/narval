# Import a DigitalOcean directory backup

This is a one-off data operation, **not** a deployment step. The
[importer](../scripts/import-directory.mjs) reads the `public.startups` COPY
block as data. It never executes the dump. It selects only `profile_setup=true`
and only images used by those profiles. It preserves profile UUIDs, timestamps,
public contact fields and badges. It excludes drafts, orphaned photos, legacy
owners, owner emails, users, analytics, credentials, sessions and claim tokens.

All selected profiles get the designated admin's `owner_id` and `claimed=false`.
This is custody for [later transfer](admin.md), not eight personal editor slots.
The reviewed backup should produce **8 profiles and 51 distinct photos**. Stop
if a different backup or unexpected totals appear.

## Prepare offline

1. Keep the original `pg_dumpall-*.sql.gz` and matching `minio-*.tar.gz` in a
   private ignored backup directory. Use one pair. Set `BACKUP` to that directory
   or leave it unset if exactly one `narval-do-backup-*` directory exists.
2. Run `make recover-media` once if `recovered-media/` doesn't exist. This reads
   the `narval` bucket from a temporary copy of the raw MinIO volume in a
   network-isolated container. Never upload the raw volume to Nhost.
3. Run `make import-plan`. It validates references offline and reports counts.
   Don't commit recovered files, dumps, logs with personal data or environment
   files. Don't run the commands below in CI.

## Rehearse on local Nhost

Start the [local stack](development.md#run-locally) on a fresh branch volume,
sign in with local OTP and [grant the local account the admin role](admin.md).
Set `CUSTODIAN_ID` to its UUID. Run:

```sh
export CUSTODIAN_ID='<local-user-uuid>'
make import-local
make import-local  # expect zero pending rows and files
make test-local
```

Local requests use loopback and local `.secrets`, never the linked cloud
project. The target must have the new migrations and permissions applied.

## Hosted import — only after approval and merge

1. Confirm the Nhost deployment succeeded, review existing [public bucket
   contents](storage.md) and back up the target. Confirm the account and
   project in the Nhost dashboard. Hosted requests are pinned to Narval's
   production Nhost project, not the web environment or backup URLs.
2. [Grant the verified production custodian `narval_admin`](admin.md). Recheck
   the UUID; the local user ID will not work. Use a private Bash shell and
   enter the hosted Hasura admin secret at the hidden prompt, never in chat,
   a command argument or browser code.

   ```bash
   export CUSTODIAN_ID='<production-user-uuid>'
   read -rs -p 'Hosted Hasura admin secret: ' NARVAL_CLOUD_ADMIN_SECRET; echo
   export NARVAL_CLOUD_ADMIN_SECRET
   make import-cloud-plan
   ```

3. The plan reads the target without writing. Check the counts and conflicts.
   Only with explicit approval, apply once and clear the environment:

   ```bash
   CONFIRM_IMPORT=gonarval.com make import-cloud-apply
   unset NARVAL_CLOUD_ADMIN_SECRET CUSTODIAN_ID
   ```

4. Check the verification summary. Visit the public directory and confirm the
   eight listings and images. As custodian, confirm the transfer controls appear
   before handing any startup over. No automated ownership matching occurs.

## Failure and retry

File IDs derive from the old object path and bytes. Uploads go through the
Storage API into `profiles`. Each public download is compared byte-for-byte
before missing rows are inserted in one GraphQL mutation. Public reads then
check ownership, publication and media references. Storage and Postgres do
not share a transaction: interrupted uploads can leave public files without
rows. Rerun the plan, inspect conflicts and retry the same backup with the
same custodian. Don't overwrite a changed or transferred profile. Never clear
the entire bucket or database to retry. For rollback, identify newly inserted
IDs against the pre-import snapshot and review references before any deletion.

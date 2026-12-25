# Profile photos

`profiles` is a single **public** Nhost Storage bucket for JPEGs up to 5 MiB.
Completed uploads are public even before a profile is saved or published.
Never upload private documents or secrets. Storage routes use file UUIDs,
not folders. [The resolver](../web/src/lib/startup/media.ts) builds
`NHOST_STORAGE_URL/files/<uuid>` for display. Editor caches retain raw IDs.

## Stored media

`startups.media` is a non-null JSONB object. PostgreSQL requires exactly these
four keys. The default is:

```json
{"logo": null, "banner": null, "gallery": [], "founders": {}}
```

Logo and banner are file UUIDs or null. Gallery holds up to four file UUIDs
in display order. Founder photos map a stable founder UUID to a file UUID;
omit the entry for a founder without a photo. The separate `startups.founders`
array contains up to five people with unique IDs, names and optional LinkedIn
handles. Renaming or reordering people does not reassign portraits.

The web app validates the object with Zod and projects it into display fields.
Use Hasura `_append` to replace only edited top-level media keys. Save the
founder list and its complete photo map together in one mutation.

## Ownership and cleanup

Find all files for one startup, including uploads not yet saved:

```sql
SELECT file_id, pending FROM public.startup_assets WHERE startup_id = '<startup-uuid>';
```

This table is internal, not tracked in Hasura. The website sends `<startup_id>.jpg`
as the upload filename because Nhost initializes the row before writing custom
metadata. Hasura sets the uploader from the session; Postgres checks
claimed ownership or admin access to an unclaimed startup before reserving the
file. Only that uploader can attach the pending JPEG. Attached photos stay with
the startup across transfers. Privileged imports can share a file across rows.

Edit or delete the startup, not the index or Storage rows. The last reference
across all slots and startups releases the file. The database removes its metadata
in the same transaction and Nhost Storage 0.17 queues asynchronous object deletion
via `storage.files_to_delete`. Pending uploads (including canceled edits) remain
linked until saved or the startup is deleted; there is no timed purge.

## Rollout

Fresh databases need only migrations and metadata. For existing databases:

1. Pause edits and uploads at migration `1780000000006`. Confirm a backup is
   available. Run [prepare-profile-media.sql](../scripts/prepare-profile-media.sql)
   once on the target database with a migration-capable role. For example, with
   psql already configured for the intended database:
   `psql -v ON_ERROR_STOP=1 -f scripts/prepare-profile-media.sql`.
   This stages UUIDs from `nhost://` references and assigns founder IDs without
   rewriting legacy columns, timestamps or objects. Reruns skip unchanged rows.
2. Apply migration `1780000000007` and the matching Hasura metadata, then deploy
   the Worker before reopening the site. The migration rejects missing or stale
   preparation, validates staged data, indexes all references including drafts,
   and drops legacy fields. Old GraphQL clients must reload.
3. Check public images and owner/admin edits. Previously unreferenced uploads
   are not automatically attributed or deleted. Rollback restores legacy fields
   for surviving references, not deleted files. Restore matching metadata and UI.

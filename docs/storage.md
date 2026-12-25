# Profile photos

The `profiles` bucket is for **public JPEGs only**, up to 5 MiB each. All
completed uploads in this bucket are public, including draft photos, replaced
photos and files not referenced by any row. This is not a private URL scheme.
Before deploying this policy to a populated project, review existing files in
`profiles`. Move sensitive material to a separate private bucket first.

| Database field | Representation |
| --- | --- |
| `logo_url`, `banner_image` | `nhost://<file-uuid>` or empty |
| `founders` | JSONB array; each `photo_url` uses the same reference |
| `gallery` | JSON array encoded as text, up to four references |

Store the file ID with the `nhost://` prefix, not an absolute URL, object key
or signed link. Nhost Storage tracks the bucket in `storage.files`. The
[media resolver](../web/src/lib/startup/media.ts) turns references into
`NHOST_STORAGE_URL/files/<file-uuid>` at runtime. The same row can be served
from local and hosted storage without rewriting URLs. Social links and websites
are normal URLs.

A claimed owner or Narval admin uploads through Storage and saves the returned
ID on the profile. Hasura sets the uploader from the session. Postgres checks that
new references are completed JPEGs in `profiles` uploaded by the editor, or
that the reference was already on the profile. This preserves imported images
and images from a previous owner. There is no `startup_assets` join table.

Removing a reference does **not** delete the object. Before manual deletion,
check all four fields across all profiles (including drafts), then delete
through Storage, not by deleting a database row. Never put documents, secrets
or private user uploads in `profiles`.

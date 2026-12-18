# Backend

Nhost Auth issues sessions after email OTP. Hasura checks the signed JWT and
applies the [table permissions](../nhost/metadata/databases/default/tables/).
Postgres enforces constraints and triggers even outside the UI. No separate
application server is needed.

## Startup lifecycle

| State | Read access | Who can change it? |
| --- | --- | --- |
| Draft (`profile_setup=false`, `claimed=true`) | Its owner | Its owner |
| Published, claimed | Everyone | Owner edits profile fields; admins can review Instagram |
| Published, unclaimed | Everyone | Assigned admin can transfer; admins can review Instagram |

`user` inserts a name. Hasura sets `owner_id` from the JWT and `claimed=true`.
The partial unique index on claimed `owner_id` lets an account edit one claimed
startup while holding multiple imported profiles for transfer. Publication and
ownership are separate; an unclaimed listing isn't a draft. No public claim
link or claim token is needed. See [administration](admin.md).

Owners cannot update `owner_id`, `claimed` or verification fields. Changing
Instagram clears its badge. Changing the website clears domain verification.
[Profile photos](storage.md) have a separate visibility policy from these rows.
Favorites and boosts are keyed by user and startup. A boost lasts seven days;
the count view excludes expired boosts and unpublished startups.

## Changing the contract

1. Add `up.sql` and `down.sql` under a new timestamped directory in
   [migrations](../nhost/migrations/default/). Don't rewrite applied migrations.
2. Update Hasura metadata in the same PR. Check allowed columns, row filters,
   insert presets and post-update checks. Never grant the browser admin access.
3. Run `make migrate` on the local branch, then `make generate`. Check both
   application schemas and commit the generated TypeScript, not schema snapshots.
4. Run `make test-editor` with local Mailhog. It uses disposable OTP users to
   check draft isolation, public photos, blocked owner updates, role spoofing,
   badge reset and one-time transfers. It removes its fixtures. Repeated runs
   can hit local OTP limits; let them reset rather than raising hosted limits.
5. Rehearse down/up in a disposable local database. A rollback of the admin
   migration removes role assignments and reconstructs media links from current
   references. It cannot retroactively make downloaded photos private.

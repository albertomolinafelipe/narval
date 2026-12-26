# Backend

Nhost Auth issues sessions after email OTP. Hasura checks the signed JWT and
applies the [table permissions](../nhost/metadata/databases/default/tables/).
Postgres enforces constraints and triggers even outside the UI. No separate
application server is needed.

## Data model

The schema is the result of applying [SQL migrations](../nhost/migrations/default/)
in order, not a legacy dump or a generated GraphQL snapshot. The application
uses these relations; Nhost manages the underlying Auth and Storage schemas.

| Relation | Identity and relationships | Meaning |
| --- | --- | --- |
| `auth.users` | UUID `id`; roles in `auth.user_roles` | OTP account, not a public directory profile. |
| `public.startups` | UUID `id`; unique `name`; nullable `owner_id → auth.users.id` | One row per startup. Claimed rows require an owner. A verified domain is unique among verified rows. |
| `public.favorites` | Primary key `(user_id, startup_id)` → user and startup | Private bookmark. The user can add or remove it. |
| `public.boosts` | Same composite key, plus `expires_at` | One active boost per pair. A trigger removes an expired pair before a repeat insert. |
| `public.boost_counts` | View grouped by `startup_id` | Public active totals for published startups. Hasura exposes `startup.boost_count.total`; a missing count means zero. |
| `storage.files` | UUID `id` in bucket `profiles` | Public JPEGs. See [media format](storage.md). |
| `public.startup_assets` | `(startup_id, file_id)` → startup and file | Internal index of pending and attached uploads, not exposed to Hasura roles. |
| `public.early_adopters` | Ranked view | Positions 1–50 ordered by first publication. |
| `public.early_adopter_progress` | Single-row view | Current badge count, including temporarily unpublished profiles. |

Hasura supplies the user ID for favorites and boosts. Inserts require a published
startup; users can read only their own entries for published startups, and only
active boosts. Both tables cascade on user or startup deletion. There is no
monthly awards table; the website ranks current boosts.

### Early adopters

Migration `1780000000008` sets `startups.first_published_at` to the migration time
for all existing published startups. A trigger records it once for future
publications, including unclaimed listings. Draft creation does not count.
Transfers, unpublishing and republication preserve the original timestamp.
The first 50 by that timestamp earn badges; ties use creation time, then ID.
Deleting a startup moves later ranks up and promotes #51 if present.
Rolling back drops publication timestamps.

`make test-early-adopters` exercises these rules in a disposable local database.
Hasura exposes the position only for visible startups and an anonymous total
for directory progress. Neither is editable through application roles.

### Profile fields

- `id` is stable. `website` is editable; only `verified` plus `verified_domain`
  supplies a domain alias. `instagram_verified` is independent. Updates refresh
  `updated_at`. Neither a matching name nor a URL grants ownership.
- `stage`, `industry` and `current_round` have SQL checks. Keep them aligned with
  [web enums](../web/src/lib/enums.ts). `team_size` and `founded_year` are integers.
- `founders` is a JSONB array with stable IDs. `media` is a [JSONB object](storage.md)
  with all profile file references. `features`, `milestones` and `product_links`
  are **text containing JSON**, not JSONB. Use the [profile schema](../web/src/lib/startup/profile.ts)
  and [structured field parsers](../web/src/lib/startup/structured.ts) for conversions.
- Fundraising (`is_raising`, round, ask and use), hiring (`is_hiring`, `open_roles`),
  contribution text and general, funding and talent contacts live on the profile.
  `open_roles` is text: [role helpers](../web/src/lib/startup/roles.ts) read legacy
  comma-separated titles and JSON arrays. The editor writes an encoded array of
  objects with `title` and optional `area`, `commitment` and `place`. `funding_ask`
  remains text: whole amounts display as euros; free-form asks are preserved.
  Treat published contact fields and `owner_id` as public, not private account data.

## Startup lifecycle

| State | Read access | Who can change it? |
| --- | --- | --- |
| Draft (`profile_setup=false`, `claimed=true`) | Its owner | Its owner |
| Published, claimed | Everyone | Owner edits profile fields; admins can review Instagram |
| Published, unclaimed | Everyone | Admins can edit and review Instagram; only the assigned admin can transfer |

`user` inserts a name. Hasura sets `owner_id` from the JWT and `claimed=true`.
The partial unique index on claimed `owner_id` lets an account edit one claimed
startup while holding multiple imported profiles for transfer. Publication and
ownership are separate; an unclaimed listing isn't a draft. No public claim
link or claim token is needed. See [administration](admin.md).

The editor uses the default `user` role for both paths. The update filter checks
claimed ownership or a published, unclaimed row plus a live `narval_admin`
assignment in `auth.user_roles`. A post-update check keeps unclaimed rows public.
The dedicated `narval_admin` operations remain separate for verification and transfer.

Owners cannot update `owner_id`, `claimed` or verification fields. Changing
Instagram clears its badge. Changing the website clears domain verification.
[Profile photos](storage.md) have a separate visibility policy from these rows.
Favorites and boosts are keyed by user and startup. A boost lasts seven days;
the count view excludes expired boosts and unpublished startups.

## Company-domain verification

A claimed owner saves a website and selects **Verify domain** in the editor.
The user-only Hasura mutation `verify_startup_domain` takes the startup ID and
expected saved website, not an email address. Postgres checks both against the
current row, then matches the active owner's verified Nhost Auth email. No
second OTP, external email service or privileged Worker secret is required.

This proves mailbox access at verification time, not DNS control. Use an ASCII
hostname or HTTP(S) URL without credentials or a port. Case and a leading
`www.` are ignored; other subdomains must match exactly. Common shared email
providers are excluded in `company_domain`. The unique index prevents duplicate
verified aliases. Website changes revoke the badge and alias. Unclaimed profiles
cannot use this flow. Existing verified profiles are not reverified on rollout.

## Instagram verification

The untracked `instagram_requests` table holds at most one code per startup.
Only the owner and currently assigned Narval admins can query the active
`pending_instagram_requests` view. The owner query has a separate private
cache; never add codes to public profile fragments, analytics or URLs.
`request_instagram_verification` locks the startup and reuses an active code.
Expired rows disappear from the view immediately and are purged on issuance.
`review_instagram` checks the live role, saved link and request ID under a row
lock. Only unclaimed listings can be verified without a request. No client
role can set the badge directly. See [the review workflow](admin.md).

## Changing the contract

1. Add `up.sql` and `down.sql` under a new timestamped directory in
   [migrations](../nhost/migrations/default/). Don't rewrite applied migrations.
2. Update Hasura metadata in the same PR. Check allowed columns, row filters,
   insert presets and post-update checks. Never grant the browser admin access.
3. Run `make migrate` on the local branch, then `make generate`. Check both
   application schemas and commit the generated TypeScript, not schema snapshots.
4. Run `make test-editor` with local Mailhog. It uses disposable OTP users to
   check draft isolation, startup-scoped uploads, shared file cleanup, owner restrictions,
   badge reset and one-time transfers. It removes its fixtures. Repeated runs
   can hit local OTP limits; let them reset rather than raising hosted limits.
5. Rehearse down/up in a disposable local database. A rollback of the admin
   migration removes role assignments and reconstructs media links from current
   references. It cannot retroactively make downloaded photos private.

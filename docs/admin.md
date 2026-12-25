# Startup administration

`narval_admin` is an additional Nhost role, **not** Hasura's unrestricted
`admin`. It can see a few columns of published profiles, change the Instagram
badge and run a constrained transfer. It cannot read drafts, enumerate Auth
accounts or edit arbitrary profile fields through that role.

## Grant access

1. Sign in once with email OTP. In the correct Nhost project's Auth users,
   verify the email and copy the user's UUID. Keep `user` as the default role.
2. After the migration has deployed, add `narval_admin` to that account's
   allowed roles. Do not add it to the signup defaults in `nhost.toml`. If the
   dashboard lacks a role editor, run this in the project's trusted SQL console
   after replacing the placeholder:

   ```sql
   INSERT INTO auth.user_roles (user_id, role)
   SELECT id, 'narval_admin' FROM auth.users
   WHERE id = '<verified-user-uuid>' AND email_verified
     AND NOT disabled AND NOT is_anonymous
   ON CONFLICT DO NOTHING;
   ```

3. Sign out and back in for a fresh JWT. Open **Startup administration** from
   the account menu or `/admin/instagram-verifications`.

To revoke access, remove that account's `narval_admin` assignment and revoke
its sessions. Previously issued access tokens can retain privileges until
expiry. Transfers, unclaimed profile edits and admin photo uploads check the
live role assignment in Postgres.

## What the controls do

- **Edit** opens the normal editor for any published, unclaimed startup, even
  if another admin holds it. Saves are public immediately. **Done** returns to
  administration. Editing never claims, transfers or unpublishes the listing.
  After transfer, an open admin editor can no longer save it.
- **Verify Instagram** only after independently confirming control of the
  linked account, for example by DM. There is no automated code exchange.
  The mutation checks the reviewed URL so a stale tab cannot verify a new
  handle. **Reset verification** removes the badge.
- **Transfer ownership** appears only on unclaimed profiles assigned to you.
  Confirm the recipient's identity and copy their Nhost UUID from Auth. They
  must be active, verified and without a claimed startup. Confirm the name and
  UUID before submitting. `transfer_startup` checks custody and the recipient,
  assigns `owner_id` and marks the row claimed in one update. You cannot undo
  it from this page. Ask the recipient to refresh and open the editor.

The menu reads `session.user.roles` for presentation. Only admin operations
request `x-hasura-role: narval_admin`. Hasura validates that role against the
JWT; editing browser state or sending the header alone is not authorization.

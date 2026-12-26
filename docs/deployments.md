# Deployments

Follow the [development workflow](../README.md#develop-against-hosted-nhost).
To ship code to [gonarval.com](https://gonarval.com), open a PR targeting
`main`. GitHub requires **one approving review**, a branch up to date with
`main`, and a passing Web checks job (`check`). Approval alone does not deploy.
Merging starts two independent deployments.
There is no release tag. Keep changes compatible during rollout and verify
both sides before [importing data](import.md).

**Media cutover (1780000000007):** before merging, follow the [one-time preparation](storage.md#rollout). Schedule maintenance until both deployments are verified; the old and new GraphQL fields are incompatible.

## What ships where

| Change | Deployment path | Verify |
| --- | --- | --- |
| Next.js UI, server rendering, assets or Worker configuration | GitHub Actions → OpenNext → Wrangler → `narval-web` | Actions log, Worker version and public URLs |
| Database schema, permissions or Nhost service configuration | Nhost GitHub integration → linked project | Nhost deployment log and Hasura metadata consistency |
| Listings, account assignments and uploaded photos | Not synchronized by a code deploy | Verify the intended project's records and Storage separately |

Neither pipeline waits for the other. For a breaking schema change, add compatible
fields and permissions first, deploy clients that use them, then remove old
fields in a later release. The web workflow does not run Nhost migrations.

## Web — Cloudflare Workers

[GitHub Actions](../.github/workflows/ci.yml) installs dependencies, runs lint
and tests, builds OpenNext and runs a Wrangler dry run. The production step
only runs on `main` and uploads the built `narval-web` Worker. A manual run on
`main` also deploys. PR builds do not deploy.

- `CLOUDFLARE_ACCOUNT_ID`: GitHub repository variable.
- `CLOUDFLARE_API_TOKEN`: GitHub Actions secret scoped to Workers Scripts Edit
  for the hosting account. No Cloudflare personal login or DNS token in CI.
- `NEXT_PUBLIC_MAPBOX_TOKEN`: optional Actions secret. This is a browser-visible
  `pk.` token. Restrict its origins in Mapbox. Never use a secret Mapbox key.
- [Wrangler configuration](../web/wrangler.jsonc): public Nhost endpoints,
  static assets, self-binding and compatibility flags. No admin secrets.

[OpenNext](../web/open-next.config.ts) adapts the Next.js build into
`web/.open-next/worker.js` and `web/.open-next/assets/`. Wrangler binds the assets
and the Worker self-reference. The custom domains are configured in Cloudflare,
not declared as routes in Wrangler; `workers_dev` and preview URLs are disabled.
The three `NHOST_*_URL` bindings are runtime values, unlike build-time
`NEXT_PUBLIC_*` variables. If the hosted project changes, review both Wrangler
and the [Makefile](../Makefile) and check Auth, GraphQL and Storage together.

Cloudflare manages `gonarval.com` and `www.gonarval.com` as Worker custom
domains with TLS. DNS should not also point these names at another provider.
`make worker-check` builds and measures compressed size without deploying.
Keep it under the plan limit. For an approved manual deploy only, run
`make worker-login`, `make worker-check`, then `make worker-deploy`. The last
command publishes the existing bundle. `make image` builds an alternative
standalone container; Workers does not run that image.

## Backend — Nhost

The Nhost GitHub integration applies [service configuration](../nhost/nhost.toml),
[SQL migrations](../nhost/migrations/default/) and [Hasura metadata](../nhost/metadata/). Check project deployment logs and metadata consistency. It
does **not** copy local rows, role assignments, secrets or Storage objects.
Custom Auth email templates in `nhost/emails/` require [Nhost Pro](https://nhost.io/pricing)
or higher. `Email templates skipped (plan: false, dir exists: yes)` means the
plan excludes custom branding, not that sign-in emails are disabled.

Manage production secrets in Nhost. Local commands don't require project
linking. Do not link or restore a hosted project as part of local development.

## Verify and roll back

Check the GitHub run and Nhost logs, then visit both HTTPS domains. Confirm
`/api/nhost` points to the intended project, `/startups` loads, and a published
profile resolves with images. Test sign-in and the editor on a designated account.

If only the web deployment regresses, restore the last working Worker version
in Cloudflare and follow up with a revert PR. This does not roll back Postgres.
For backend changes, inspect affected data and take a backup before applying
an approved corrective migration. A code revert won't remove imported files,
restore revoked roles or reverse ownership transfers.

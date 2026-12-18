# Narval

`web/` is a standalone Next.js app. `nhost/` owns the Postgres schema, Hasura
permissions, Storage and Auth configuration. Browsing, email OTP, favorites and
seven-day boosts use Nhost. Imported startups are unowned: profile claims, owner
editing, new media uploads and admin verification are not migrated yet.

## Run locally

Use Docker and `nix develop` (Node 24, Nhost CLI 1.54.2). With direnv, reload the
shell after changing the flake. No cloud login or project link is needed locally.

1. `make backend` starts Nhost. Keep `.secrets` local. Do not rerun `nhost init`.
2. Copy `web/.env.example` to `web/.env.local` if it does not exist. Keep the
   `/v1` suffix on all three service URLs. They must be reachable by the browser
   and the Next.js server. Mapbox and Umami are optional.
3. Run `make install`, then `make dev`. Open http://localhost:3000/startups.
   Local OTP emails arrive at http://local.mailhog.local.nhost.run:1337.
4. `make stop` stops the local backend. Nhost uses per-branch Docker volumes.

### Restore a local directory

From the repo root, set `BACKUP` to the ignored directory containing a
`pg_dumpall-*.sql.gz` and a matching `minio-*.tar.gz` (one `narval-do-backup-*`
directory is detected automatically). Keep the originals and recovered files out of Git.

- `make recover-media` reads a copy of the `narval` bucket with a network-isolated
  MinIO container. Run once; it refuses to overwrite `recovered-media/`.
- `make import-local` targets loopback only. It reads the startups COPY block as
  data, not SQL. It never imports users, owner emails, tokens or sessions. It
  preserves profile IDs and publication status, clears ownership and skips existing
  rows. Repeating the import verifies files without duplicating them.
- The database stores `nhost://<file-id>` references for logos, banners, founders
  and gallery images. The frontend resolves them against `NHOST_STORAGE_URL`.
  Only files linked to published profiles can be downloaded anonymously.
- `make test-local` checks public profiles and images on a populated local stack.

## Development

Run `make lint-check typecheck test build`. After editing SQL migrations and Hasura
metadata, run `make migrate` (restarts local Nhost) and `make generate`. This
introspects the local `user` role and generates typed documents from `.graphql`
files. Commit the generated TypeScript, not the temporary schema or secrets.

Add operations in `web/src/lib/graphql/`, domain transformations in `lib/startup/`
and cache behavior in TanStack Query hooks. Keep UI components independent of
transport and storage hosts. See `AGENTS.md` for migration boundaries.

## Hosting

The Nhost GitHub integration deploys configuration and migrations, **not local
rows or storage files**. Importing data to a hosted project is a separate step.
For CLI linking use `nix develop --command nhost link`; the older CLI 1.42.1
queries the removed `workspaces` field.

- On a Next.js host such as Vercel, use `web` as the root and Next.js defaults.
- On a container host, run the standalone image on port 3000. `make image` builds
  locally. A tag like `web-v0.1.0` runs checks and publishes
  `ghcr.io/<owner>/<repo>-web:web-v0.1.0` without deploying it.

Set `NHOST_GRAPHQL_URL`, `NHOST_STORAGE_URL` and `NHOST_AUTH_URL` to public
service endpoints at runtime. Never pass an admin secret to the web app. Optional
image build inputs are the `NEXT_PUBLIC_MAPBOX_TOKEN` GitHub secret and `UMAMI_URL`
and `UMAMI_WEBSITE_ID` repository variables. For source builds use `web/.env.example`.

# Narval

`nhost/` contains the unlinked Nhost project. `apps/web/` is a standalone Next.js app.
This migration slice is **read-only**: public startup lists and detail pages use Nhost
GraphQL. Sign-in, claims, editing, admin, uploads, favorites and boosts are not migrated.
There is no data import or link to a hosted project.

## Local development

Use Node 24, Docker and the Nhost CLI (initialized with 1.54.2).

1. Run `make backend` from the root. Keep `.secrets` local. Do not rerun `nhost init`.
2. Copy `apps/web/.env.example` to `apps/web/.env.local`. Set `NHOST_GRAPHQL_URL`
   to the full GraphQL endpoint from the CLI. No admin credential is needed.
3. Run `make install` and `make dev` in another terminal. Open http://localhost:3000.
4. In the local Nhost dashboard create an auth user, then add a startup with that
   `owner_id`, a `name` and `profile_setup = true`. Check `/startups` and its detail
   page. Setting `profile_setup = false` should hide it from both public queries.

Run `make lint-check test build` for web checks. Database migrations and Hasura
permissions live in `nhost/migrations/default` and `nhost/metadata`, respectively.
Never commit production dumps, backups, `.secrets` or local env files.

## Hosting

- **Simplest:** import the GitHub repo in Vercel, select `apps/web` as the root,
  use the Next.js defaults and set `NHOST_GRAPHQL_URL` to a reachable Nhost endpoint.
  Git integration handles previews and production deploys. No Vercel code is required.
- **Other hosts:** `make image` builds a standalone Node image. Push a tag such as
  `web-v0.1.0` to run checks and publish `ghcr.io/<owner>/<repo>-web:web-v0.1.0`.
  Configure any container host to run that image on port 3000 with `NHOST_GRAPHQL_URL`.
  The workflow publishes only; it does not deploy or provision a host.

Optional public build settings: Mapbox uses the `NEXT_PUBLIC_MAPBOX_TOKEN` GitHub
secret; analytics uses `UMAMI_URL` and `UMAMI_WEBSITE_ID` repository variables.
For source-based hosts use the names in `apps/web/.env.example` instead.

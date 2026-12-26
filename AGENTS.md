# Narval — agent guide

Start with [setup and commands](docs/development.md) and the [system map](docs/README.md).
Work from the repository root in small, testable slices. Pause for manual
verification after each slice.

**`make dev` connects to live Nhost**, including Auth, database and uploads.
Check `/api/nhost` before investigating missing data. For isolated writes use
`make backend` and `make dev-local` in separate terminals. Never link a project,
restore backups, modify hosted data or deploy without explicit approval.

## Where to work

- [Website](docs/frontend.md): Next.js App Router in `web/src/app/`. Reuse
  `web/src/components/ui/` and CSS tokens. Keep shared startup display logic in
  `web/src/lib/startup/`, filters in `constraints.ts` and validation in `profile.ts`.
  Public reads go through `web/src/lib/api/startups.ts`; owner operations use
  `web/src/lib/graphql/editor.ts` and `owned-profile.ts`. Never put draft data
  into public caches.
- [Data model and permissions](docs/backend.md): change SQL up/down migrations
  and Hasura metadata together. Grant only necessary rows and columns. Published
  profiles are public even if unclaimed; [transfer](docs/admin.md) is separate
  from publication. [Profile uploads](docs/storage.md) are public even for drafts.
- [Deployment](docs/deployments.md): merging to `main` can deploy both the
  Cloudflare Worker and the Nhost backend independently. Do not assume order.
  Keep secrets, claim tokens, production data, local env files and backups out
  of Git, Docker images, browser code and logs.

## Pull requests

Work on a feature branch from current `main`. Follow the [development workflow](README.md#develop-against-hosted-nhost).
When asked to publish, target `main`. Use the [PR template](.github/pull_request_template.md) with `- [ ] Web`
and `- [ ] Nhost backend`, marking each affected area with `[x]`. Follow with
3–5 short bullets summarizing the changes. No other sections. Shipping to gonarval.com
requires a merge after one approving review and green Web checks on an up-to-date branch.

## Checks

Add focused tests for logic changes. After schema or operation changes run
`make generate` against local Nhost; never hand-edit generated GraphQL files.
Use `make test-editor` for local permissions. Before release run
`make lint-check typecheck test build` and `make worker-check` for Workers.

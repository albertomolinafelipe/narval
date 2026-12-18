# Frontend

`web/` uses the Next.js App Router, TanStack Query and the Nhost SDK. See
[local setup](../README.md#run-locally). Run `make dev` from the repository
root. Only public service URLs belong in `NHOST_AUTH_URL`, `NHOST_GRAPHQL_URL`
and `NHOST_STORAGE_URL`. Each includes `/v1`. Server code reads them at runtime;
browsers obtain them from `/api/nhost`. A 503 there means a URL is missing.

## Data paths

- **Directory:** `/startups` and public detail pages use
  [startups.ts](../web/src/lib/api/startups.ts). Public queries omit the session
  and explicitly filter for published rows. Lookup uses a UUID or a verified
  domain. Shared display logic and [media resolution](storage.md) live in
  `web/src/lib/startup/`; list filters belong in `constraints.ts`.
- **Editor:** `/startups/new` creates the signed-in user's private draft.
  `/startups/in/[id]/edit` uses `owned-profile.ts` and `editor.ts`. Keep the
  owner query keyed by user ID and check the returned owner before writing to
  its cache. After saving a published profile, fetch it anonymously and use
  that result to refresh the public detail and directory. Never copy owner
  data into public queries, even when the profile is published.
- **Admin:** `user/context.tsx` follows session changes. The account menu and
  admin page check the allowed roles. `graphql/admin.ts` requests the scoped
  role per operation, not on the shared client. [Hasura enforces access](admin.md).
- **UI:** use the existing token-based components in `web/src/components/ui/`.
  Keep network calls out of presentation components where possible. Startup types
  are inferred from the native Zod schemas in `web/src/lib/startup/profile.ts`.
  The editor accepts only explicitly allowed fields, not arbitrary GraphQL patches.

## GraphQL and tests

Edit operations in `web/src/lib/graphql/`. Run `make generate` with local Nhost
running. [Codegen](../web/codegen.ts) checks admin operations against the local
`narval_admin` schema and other operations against `user`. It does not expose
an unrestricted schema to the client. Commit the generated TypeScript. Print
generated documents before passing them to the SDK; codegen strips locations.

Run `make lint-check typecheck test build`. `make test-editor` needs local Auth,
Mailhog, Hasura and Storage. `make test-local` additionally needs published
fixtures; it checks public UUID/domain lookups and image downloads.

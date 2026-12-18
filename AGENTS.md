# Narval — agent guide

Read `README.md` for the migration status and developer commands. Work in small,
testable slices and pause for manual verification after each slice.

- `nhost/` is the backend. Maintain SQL up/down migrations and Hasura
  metadata together. Grant only necessary row and column permissions. Completed
  shells (`profile_setup = true`) are public even if unclaimed. Never expose
  credentials or claim tokens. Do not link, restore backups or deploy without approval.
- `web/` is a provider-independent Next.js application. Use the root Makefile.
  Run `make generate` after schema or operation changes. Public reads use `src/lib/api/startups.ts`. `src/lib/api/gen/` is a frozen legacy
  contract for UI types, validation and pending admin features, not a running REST backend. Do not hand-edit it.
  Owner operations use `src/lib/graphql/editor.ts` and `owned-profile.ts`; never put
  draft data into public query caches. Use `make test-editor` for local permission checks.
  Replace remaining operations with Nhost equivalents as features migrate.
- Keep shared startup display logic in `src/lib/startup/`, list filters in
  `constraints.ts`, and use existing token-based UI components. Add focused tests
  for logic changes. Run `make lint-check test build` before release.
- No production data, local env files, backups, or `.secrets` in Git or Docker images.

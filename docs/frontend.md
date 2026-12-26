# Frontend

`web/` uses the Next.js App Router, TanStack Query and the Nhost SDK. See
[setup](development.md). From the root, `make dev` uses hosted Nhost and
`make dev-local` uses the local stack. Both commands explicitly set the three
service URLs, overriding Next.js env files. Running npm directly bypasses that
selection. Only public service URLs belong in `NHOST_AUTH_URL`, `NHOST_GRAPHQL_URL`
and `NHOST_STORAGE_URL`. Each includes `/v1`. Server code reads them at runtime;
browsers obtain them from `/api/nhost`. A 503 there means a URL is missing.

## Route map

Routes live in [web/src/app](../web/src/app/). Use [startupPath](../web/src/lib/startup-url.ts)
for links, not a name-derived slug.

| Route | Responsibility |
| --- | --- |
| `/`, `/about` | Hero and seven scroll-driven scenes in `_scenes/`, with playback controls. About uses three shorter acts in `_acts/`. Both have reduced-motion layouts. |
| `/map` | Map-only view of the public directory with the same search and filters. Map tiles require a public Mapbox token. |
| `/opportunities` | Open roles and fundraising rounds from published profiles. Area filters apply to individual roles. |
| `/badges` | Early adopter numbers and domain and Instagram verification marks. |
| `/startups` | Directory; [query hooks](../web/src/lib/api/use-startups-query.ts) sort by recency or active boosts and apply per-user flags. |
| `/startups/in/[id]`, `/startups/[slug]` | Server-rendered public detail. The UUID route redirects verified profiles to their domain alias. |
| `/startups/new`, `/startups/in/[id]/edit` | Draft creation, owner editing and admin edits of unclaimed listings. Editing always uses a UUID. |
| `/awards` | Current boost rankings by sector, not historical monthly winners. |
| `/admin/instagram-verifications` | Edit links for unclaimed profiles, badge review and ownership transfers. |
| `/investors`, `/claim/[token]` | Placeholders, not working registration or claim flows. |
| `/api/nhost` | [Runtime configuration](../web/src/app/api/nhost/route.ts), not an authenticated data endpoint. |

Use [site constants](../web/src/lib/site.ts) and [profile metadata](../web/src/lib/startup/metadata.ts)
for social shares. Both profile URLs use the same public, versioned 1200×630 PNG
at `/api/share/<uuid>?v=<updated_at>`. Only published profiles render. The Worker
uses a resized Nhost Storage JPEG or an initial, never a user-provided URL.
Rendering failures redirect to the static site card. After changing `next/og`,
check `make worker-check` and test a PNG with Wrangler locally.
The sitemap reads public rows at request time so
builds do not depend on Nhost. For an unclaimed profile, the Instagram contact
button starts a conversation only; [admin transfer](admin.md) is still required.

## Data paths

- **Directory:** `/startups` and public detail pages use
  [startups.ts](../web/src/lib/api/startups.ts). Public queries omit the session
  and explicitly filter for published rows. Lookup uses a UUID or a verified
  domain. Shared display logic and [media resolution](storage.md) live in
  `web/src/lib/startup/`; list filters belong in `constraints.ts`.
- **Session and engagement:** [getNhost](../web/src/lib/nhost.ts) creates the
  browser SDK client using [serviceUrls](../web/src/lib/nhost-config.ts).
  [Engagement](../web/src/lib/graphql/engagement.ts) caches favorites and boosts
  by user ID. Personalize the public results without changing the shared rows.
- **Editor:** `/startups/new` creates the signed-in user's private draft.
  `/startups/in/[id]/edit` uses `owned-profile.ts` and `editor.ts`. Keep the
  owner query keyed by user ID and check the returned owner before writing to
  its cache. After saving a published profile, fetch it anonymously and use
  that result to refresh the public detail and directory. Never copy owner
  data into public queries, even when the profile is published.
- **Admin:** `user/context.tsx` follows session changes. The account menu and
  admin page check the allowed roles. `graphql/admin.ts` requests the scoped
  role per operation, not on the shared client. The shared editor uses the
  default role and keeps unclaimed rows keyed by both admin ID and startup ID,
  separate from the admin's own profile. Only public reads refresh the directory. [Hasura enforces access](admin.md).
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

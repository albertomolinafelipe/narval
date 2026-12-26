# Narval documentation

Run commands from the repository root. [Start the website](development.md#develop-against-hosted-nhost)
with `make dev` for the live directory, or use the [isolated stack](development.md#run-locally)
for test accounts, schema changes and permission tests.

## System map

```text
Browser → gonarval.com → Cloudflare Worker (OpenNext / Next.js) + assets
   │                         │
   │ GET /api/nhost          └─ Public profile rendering → Hasura GraphQL
   │ returns service URLs
   ├─ Nhost Auth → email OTP and session JWT
   ├─ Hasura GraphQL → role and row checks → Postgres
   └─ Nhost Storage → uploads and public profile photos
```

The Worker serves the website, not a privileged API proxy. The browser talks
straight to Nhost. Postgres holds the profile data and file references; Storage
holds the image bytes. A local web server can use the same live backend as the
Worker. Check the GraphQL host returned by `/api/nhost` before comparing row
counts with a dashboard or assuming a cache problem.

## Guides

- [Development workflow](development.md) — setup, production data precautions, checks and PR approval.
- [Backend](backend.md) — tables, authorization, migrations and permission tests.
- [Administration](admin.md) — grant or revoke access, verify Instagram and transfer a startup.
- [Profile photos](storage.md) — bucket permissions, database references and deletion.
- [Frontend](frontend.md) — routes, sessions, data access, code generation and caching.
- [Deployments](deployments.md) — Cloudflare, Nhost, configuration and rollback.
- [DigitalOcean import](import.md) — recover, plan, rehearse and verify a production import.

# Narval

A startup directory built with Next.js (`web/`) and Nhost (`nhost/`). The web
app runs on Cloudflare Workers. See the [documentation index](docs/README.md)
for architecture, administration, storage, deployment and backup imports.

## Develop against hosted Nhost

Run `make install` then `make dev` with Node 24. Open http://localhost:3000/startups.
No Docker or local backend is required. **Sign-ins, edits and uploads use the
live Narval project.** The Makefile overrides local service URLs for this command.

## Run locally

Use Docker and `nix develop` (Node 24, Nhost CLI 1.54.2). With direnv, reload the
shell after changing the flake. No cloud login or project link is needed locally.

1. `make backend` starts Nhost. Keep `.secrets` local. Do not rerun `nhost init`.
2. Copy `web/.env.example` to `web/.env.local` if it doesn't exist. Keep `/v1`
   on all three endpoints. Mapbox and Umami are optional.
3. Run `make install`, then `make dev-local`. Open http://localhost:3000/startups.
   Local OTP emails arrive at http://local.mailhog.local.nhost.run:1337.
4. Sign in and choose **Create startup profile**. Draft data stays private;
   uploaded photos are **public immediately**. Publish to list the startup.
5. `make stop` stops the local backend. Nhost uses per-branch Docker volumes.

## Before opening a PR

Run `make lint-check typecheck test build`. After editing SQL or Hasura metadata,
run `make migrate` to restart local Nhost. Regenerate GraphQL types with
`make generate` after schema or operation changes. `make test-editor` exercises
local permissions; `make worker-check` builds and measures the Cloudflare bundle.

Merging to `main` deploys code and backend configuration, **not database rows or
files**. Follow the [import runbook](docs/import.md) separately, with approval.

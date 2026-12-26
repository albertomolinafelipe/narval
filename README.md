# Narval

A startup directory built with Next.js (`web/`) and Nhost (`nhost/`). The web
app runs on Cloudflare Workers. See the [documentation index](docs/README.md)
for architecture, administration, storage, deployment and backup imports.

## Develop against hosted Nhost

**Only the website runs locally. `make dev` connects to production Nhost**, even
if your local environment points elsewhere. Sign-ins send real emails. Edits,
uploads and deletions affect live data immediately, before any PR or merge.
Use the [isolated stack](#run-locally) for test accounts or anything that writes data.

1. Start a feature branch from the latest `main`. From the repository root with
   Node 24, run `make install` on first setup, then `make dev`. No Docker required.
2. Open http://localhost:3000/startups. Edit the code and check the result locally.
3. Run the [pre-PR checks](#before-opening-a-pr), commit your changes and push
   your branch. Open a pull request targeting `main` and request a review.
4. Use the [PR template](.github/pull_request_template.md) with two checkboxes, marking each area changed:

   - [ ] Web
   - [ ] Nhost backend

   Follow them with 3–5 short bullet points summarizing the changes.
5. Merge only after **one reviewer approves**, the branch is up to date with
   `main` and **Web checks** pass. Merging triggers [deployment](docs/deployments.md).
   Once it succeeds, verify the change on [gonarval.com](https://gonarval.com).
   Starting the dev server, pushing a branch or opening a PR does not deploy code.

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

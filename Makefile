NHOST ?= nhost
.PHONY: test-editor dev backend install test lint lint-check build image stop migrate recover-media import-local format generate typecheck test-local
# Explicit runtime URLs take precedence over Next's ignored .env files.
.PHONY: dev-local
dev:
	cd web && NHOST_AUTH_URL=https://mecxifmqshzzpwiojkwr.auth.eu-central-1.nhost.run/v1 \
	  NHOST_GRAPHQL_URL=https://mecxifmqshzzpwiojkwr.graphql.eu-central-1.nhost.run/v1 \
	  NHOST_STORAGE_URL=https://mecxifmqshzzpwiojkwr.storage.eu-central-1.nhost.run/v1 npm run dev
dev-local:
	cd web && NHOST_AUTH_URL=http://local.auth.local.nhost.run:1337/v1 \
	  NHOST_GRAPHQL_URL=http://local.graphql.local.nhost.run:1337/v1 \
	  NHOST_STORAGE_URL=http://local.storage.local.nhost.run:1337/v1 npm run dev
backend:
	$(NHOST) up --disable-tls --http-port 1337 --postgres-port 55432 --down-on-error
install:
	cd web && npm ci
test:
	node --test scripts/import-directory.test.mjs
	cd web && npm test
lint:
	cd web && npm run lint -- --fix
lint-check:
	cd web && npm run lint
build:
	cd web && npm run build
image:
	docker build -t narval-web web
stop:
	$(NHOST) down
migrate: stop
	$(MAKE) backend
BACKUP ?= $(wildcard narval-do-backup-*)
recover-media:
	@test -d "$(BACKUP)" || { echo "Set BACKUP to one backup directory"; exit 1; }
	bash scripts/recover-media.sh "$(BACKUP)"/minio-*.tar.gz "$(BACKUP)/recovered-media"
.PHONY: import-plan import-cloud-plan import-cloud-apply
import-plan: override MODE = plan
import-local: override MODE = local
import-cloud-plan: override MODE = cloud-plan
import-cloud-apply: override MODE = cloud-apply
import-plan import-local import-cloud-plan import-cloud-apply:
	@test -d "$(BACKUP)/recovered-media" || { echo "Run make recover-media first"; exit 1; }
	node scripts/import-directory.mjs $(MODE) "$(BACKUP)"/pg_dumpall-*.sql.gz "$(BACKUP)/recovered-media"
format:
	cd web && npm exec -- prettier --write $(FILES)
generate:
	cd web && node scripts/introspect.mjs && npm exec -- graphql-codegen --config codegen.ts
typecheck:
	cd web && npm exec -- tsc --noEmit
test-local:
	cd web && TEST_LOCAL_NHOST=1 npm test -- directory.integration
.PHONY: test-early-adopters
test-early-adopters:
	bash scripts/test-early-adopters.sh
test-editor:
	cd web && node scripts/test-editor.mjs

.PHONY: worker worker-check worker-login worker-deploy
worker:
	cd web && npm run build:worker
worker-check: worker
	cd web && npx wrangler deploy --dry-run
worker-login:
	cd web && npx wrangler login --scopes account:read user:read workers_scripts:write workers_routes:write zone:read
worker-deploy:
	cd web && npm run deploy:worker

NHOST ?= nhost
.PHONY: dev backend install test lint lint-check build image
dev:
	cd web && npm run dev
backend:
	$(NHOST) up --disable-tls --http-port 1337 --postgres-port 55432 --down-on-error
install:
	cd web && npm ci
test:
	cd web && npm test
lint:
	cd web && npm run lint -- --fix
lint-check:
	cd web && npm run lint
build:
	cd web && npm run build
image:
	docker build -t narval-web web
local-db:
	docker exec -i narval-postgres-1 psql -U postgres -d local -v ON_ERROR_STOP=1
stop:
	$(NHOST) down
migrate: stop
	$(MAKE) backend
BACKUP ?= $(firstword $(wildcard narval-do-backup-*))
recover-media:
	bash scripts/recover-media.sh "$(BACKUP)"/minio-*.tar.gz "$(BACKUP)/recovered-media"
import-local:
	node scripts/import-local.mjs "$(BACKUP)"/pg_dumpall-*.sql.gz "$(BACKUP)/recovered-media"
format:
	cd web && npm exec -- prettier --write $(FILES)
generate:
	cd web && node scripts/introspect.mjs && npm exec -- graphql-codegen --config codegen.ts
typecheck:
	cd web && npm exec -- tsc --noEmit
test-local:
	cd web && TEST_LOCAL_NHOST=1 npm test -- directory.integration

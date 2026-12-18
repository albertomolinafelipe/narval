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
.PHONY: migrate
migrate:
	$(NHOST) dev hasura migrate apply --database-name default
	$(NHOST) dev hasura metadata apply

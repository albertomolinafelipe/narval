NHOST ?= nhost
.PHONY: dev backend install test lint lint-check build image
dev:
	cd apps/web && npm run dev
backend:
	$(NHOST) up
install:
	cd apps/web && npm ci
test:
	cd apps/web && npm test
lint:
	cd apps/web && npm run lint -- --fix
lint-check:
	cd apps/web && npm run lint
build:
	cd apps/web && npm run build
image:
	docker build -t narval-web apps/web

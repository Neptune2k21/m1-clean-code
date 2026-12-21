API_DIR := src/api
PNPM    := pnpm --dir $(API_DIR)



.PHONY: install dev start debug build start-prod \
        test test-watch test-cov test-e2e lint archi format check clean

# les commandes sont des raccourcis pour moi car je suis sur linux lancer les npm si ça marche pas
install:
	$(PNPM) install

dev:
	$(PNPM) run start:dev

start: 
	$(PNPM) run start

debug:
	$(PNPM) run start:debug

build:
	$(PNPM) run build

start-prod: build 
	$(PNPM) run start:prod

test: 
	$(PNPM) run test

test-watch: 
	$(PNPM) run test:watch

test-cov:
	$(PNPM) run test:cov

test-e2e:
	$(PNPM) run test:e2e

archi:
	$(PNPM) run archi

lint:
	$(PNPM) run lint

format:
	$(PNPM) run format

check: lint archi test build

clean:
	rm -rf $(API_DIR)/dist $(API_DIR)/coverage

.PHONY: client client-test client-build client-lint client-coverage

client:
	pnpm --filter ./src/client start

client-test client-build client-lint:
	pnpm --filter ./src/client run $(patsubst client-%,%,$@)

client-coverage:
	pnpm --filter ./src/client run test:cov

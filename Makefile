.PHONY: install dev start debug build start-prod test test-watch test-cov test-e2e lint format check clean

install:
	pnpm install

start build test lint format:
	npm run $@

dev:
	npm --prefix src/api run start:dev

debug:
	npm --prefix src/api run start:debug

start-prod: build
	npm --prefix src/api run start:prod

test-watch:
	npm --prefix src/api run test:watch

test-cov:
	npm run test:cov

test-e2e:
	npm run test:e2e

check: lint test build

clean:
	rm -rf src/api/dist src/api/coverage src/client/dist src/client/coverage

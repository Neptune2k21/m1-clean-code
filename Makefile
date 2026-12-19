.PHONY: install dev start debug build start-prod test test-watch test-cov test-e2e lint format check clean

install:
	pnpm install

start build test lint format:
	npm run $@

dev:
	npm --prefix back run start:dev

debug:
	npm --prefix back run start:debug

start-prod: build
	npm --prefix back run start:prod

test-watch:
	npm --prefix back run test:watch

test-cov:
	npm run test:cov

test-e2e:
	npm run test:e2e

check: lint test build

clean:
	rm -rf back/dist back/coverage front/dist front/coverage

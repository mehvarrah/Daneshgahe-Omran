---
name: omran-backend
description: Use for University API, Express, backend storage, PostgreSQL, migration or database repair tasks (بک‌اند، دیتابیس). Covers contract tracing, adapter parity and isolated verification.
---

# Trace and repair a university API

Work from the repository root. Start with one failing request and a synthetic user. For a broad audit, inventory the mounted modules and repeat this loop per workflow.

1. Find the request in [account_api.ts](../../../src/platform/storage/account_api.ts) or its actual caller. Record method, path, required session, body, response and the UI behavior on failure. Compare the mounted [router](../../../backend/http/router.ts), module handler and [API description](../../../backend/http/openapi_v1.ts). Check middleware order, including per-route JSON limits.
2. Follow [backend wiring](../../../backend/index.ts) and [configuration](../../../backend/config/env.ts) to the active adapter. Reproduce in a temporary local data directory or disposable test database. Distinguish auth disabled, guest data, local-file persistence and PostgreSQL. Never print environment values or user records.
3. Add a failing test beside the affected module in [backend/modules](../../../backend/modules). For a write, check the response, independent read-back, retry and a rejected input that leaves stored state unchanged. Verify ownership with two fixture users. Check both memory/local and PostgreSQL implementations where present.
4. For schema changes, inspect [migration order and checksums](../../../backend/db/migrator.ts). Add a numbered migration in [migrations](../../../backend/db/migrations) and preserve applied files. Verify a fresh install, upgrade with existing rows and second run. Include recovery steps. Keep live deployments and data outside local tests.

## Select verification

Run the [inventory](scripts/test-inventory.mjs) before claiming backend coverage. It reads filenames and explicit npm test lists without executing tests or opening a database.

```sh
node .agents/skills/omran-backend/scripts/test-inventory.mjs
npm run test:backend
```

For uncovered files, run the relevant paths directly. For example, use `node --import tsx --test backend/modules/notifications/notifications.test.ts`.

For SQL changes, use [the PostgreSQL suite](../../../backend/db/postgres.integration.test.ts) only with a disposable TEST_DATABASE_URL and the appropriate TEST_DATABASE_MIGRATOR_URL. Run `REQUIRE_PG_TESTS=true npm run test:backend:pg` so missing configuration cannot look like success. Report untested adapters, skipped integration tests and any deployment prerequisites.

# Deployment & Local Runtime Guide (PostgreSQL 16 LTS + Node 22 LTS)

> **Portability Guarantee:** Daneshgahe Omran runs on any standard Linux VPS with **Node.js 22 LTS** and **PostgreSQL 16 LTS**. Zero Firebase, Firestore, Cloud SQL, or vendor lock-in.

---

## 1. Local Development (Docker Compose + PostgreSQL 16 + Mailpit)

```bash
# 1. Start PostgreSQL 16 (loopback 127.0.0.1:5432, persistent volume) & Mailpit local SMTP (127.0.0.1:1025 / UI :8025)
docker compose up -d

# 2. Create your local .env from .env.example (never commit .env!)
cp .env.example .env

# 3. Run versioned SQL migrations using the dedicated migrator role
DATABASE_MIGRATOR_URL="postgresql://omran_migrator:omran_local_migrator_only@127.0.0.1:5432/omran_dev" \
  npm run backend:migrate

# 4. Run the Express + Vite dev server with backend enabled
AUTH_ENABLED=true \
DATABASE_URL="postgresql://omran_app:omran_local_app_only@127.0.0.1:5432/omran_dev" \
  npm run dev

# 5. Verify endpoints
curl -i http://127.0.0.1:3000/api/v1/health
curl -i http://127.0.0.1:3000/api/v1/ready
curl -i http://127.0.0.1:3000/api/v1/does-not-exist   # Must return 404 JSON, never index.html
```

### Running Real PostgreSQL Integration & Persistence Tests Locally
```bash
TEST_DATABASE_MIGRATOR_URL="postgresql://omran_migrator:omran_local_migrator_only@127.0.0.1:5432/omran_dev" \
TEST_DATABASE_URL="postgresql://omran_app:omran_local_app_only@127.0.0.1:5432/omran_dev" \
  npm run test:backend:pg
```
> Safety guard: `test:backend:pg` refuses to run if `NODE_ENV=production` or if the URL contains `prod`/`production`.

---

## 2. Why `dist/` Alone (and `netlify.toml`) Cannot Run `/api/v1`

- `netlify.toml` publishes static `dist/` with `/* -> /index.html 200`. It **does not run Express `server.ts`** or connect to PostgreSQL.
- In static-only mode (or when `AUTH_ENABLED=false` on Express), the existing public university site, all 13 faculties, calculators, 3D labs, and local guest progress continue working unchanged.
- To enable student accounts, PostgreSQL persistence, and cross-device sync in production, deploy `server.ts` on a VPS behind a single-domain HTTPS reverse proxy.

---

## 3. Production Reference Deployment (Single-Domain VPS + HTTPS)

1. **Provision PostgreSQL 16 LTS** on `127.0.0.1:5432` or a private subnet (never public internet). Create separate `omran_migrator` (DDL) and `omran_app` (CRUD-only) roles as in `infra/postgres/01-init-roles.sh` using strong random passwords stored outside the repo (`/etc/daneshkade-omran/server.env`, mode `0600`).
2. **Build frontend assets:**
   ```bash
   npm ci
   npm run build
   ```
3. **Run migrations before starting/reloading Node:**
   ```bash
   NODE_ENV=production DATABASE_MIGRATOR_URL="postgresql://omran_migrator:...@127.0.0.1:5432/omran_prod" \
     npm run backend:migrate
   ```
4. **Run Express (`server.ts`) under Node 22 LTS** bound to `127.0.0.1:3000` (see `infra/deploy/omran-server.service.example`) with `TRUST_PROXY=true`, `AUTH_ENABLED=true`, and `DATABASE_SSL=require` (when crossing hosts).
5. **Terminate HTTPS on the same domain** with Caddy or Nginx (see `infra/deploy/Caddyfile.example`). Keep `/api/v1/*` strictly uncached (`Cache-Control: private, no-store`).

## 4. VPS-to-VPS Portability (`pg_dump` / `pg_restore`)
```bash
# Export full database in portable custom format
pg_dump --format=custom --no-owner --no-privileges \
  "postgresql://omran_migrator:...@127.0.0.1:5432/omran_prod" > omran_backup.dump

# Restore onto any fresh PostgreSQL 16 VPS
pg_restore --no-owner --no-privileges --dbname="postgresql://omran_migrator:...@127.0.0.1:5432/omran_prod" \
  omran_backup.dump
```

#!/bin/sh
set -eu

# Initializes separate least-privilege PostgreSQL 16 roles on first database creation:
#   - omran_migrator : schema/DDL migrations only (CREATE/ALTER/DROP)
#   - omran_app      : runtime application CRUD only (SELECT/INSERT/UPDATE/DELETE, no DDL)

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -v migrator_pw="$OMRAN_MIGRATOR_PASSWORD" \
  -v app_pw="$OMRAN_APP_PASSWORD" \
  -v db_name="$POSTGRES_DB" <<'EOSQL'
SELECT format('CREATE ROLE omran_migrator LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE', :'migrator_pw')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'omran_migrator')\gexec

SELECT format('CREATE ROLE omran_app LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE', :'app_pw')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'omran_app')\gexec

REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT CONNECT ON DATABASE :"db_name" TO omran_migrator, omran_app;
GRANT USAGE, CREATE ON SCHEMA public TO omran_migrator;
GRANT USAGE ON SCHEMA public TO omran_app;

-- Grant CRUD on all future tables and sequences created by omran_migrator
ALTER DEFAULT PRIVILEGES FOR ROLE omran_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO omran_app;

ALTER DEFAULT PRIVILEGES FOR ROLE omran_migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO omran_app;
EOSQL

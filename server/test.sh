#!/usr/bin/env bash
# The counter's checks: the function's answers (Deno) and the SQL on a
# throwaway Supabase Postgres. Needs Docker; touches nothing else.
set -euo pipefail
cd "$(dirname "$0")/.."
NAME=site_visits_sql_test
PG_IMAGE=${SUPABASE_PG_IMAGE:-ghcr.io/supabase/postgres:17.6.1.159}
DENO_IMAGE=${DENO_IMAGE:-denoland/deno:2.1.4}

docker run --rm --network none -v "$PWD:/site:ro" -w /site "$DENO_IMAGE" \
  test --no-lock --allow-read server/tests/function_test.ts

docker rm -f "$NAME" >/dev/null 2>&1 || true
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT
docker run -d --name "$NAME" --network none -e POSTGRES_PASSWORD=postgres "$PG_IMAGE" >/dev/null
for _ in $(seq 1 60); do
  # The image restarts once while it sets itself up: wait for the real one.
  if docker exec "$NAME" psql -U postgres -tAc "select 1 from pg_roles where rolname = 'service_role'" 2>/dev/null | grep -q 1; then
    sleep 3
    docker exec "$NAME" psql -U postgres -tAc "select 1" >/dev/null 2>&1 && break
  fi
  sleep 1
done
psql() { docker exec -i "$NAME" psql -U postgres -q -v ON_ERROR_STOP=1 "$@"; }
# Twice: it can be run again without harm.
for _ in 1 2; do
  for f in server/supabase/migrations/*.sql; do psql < "$f" >/dev/null; done
done
out=$(psql < server/tests/site_visits_test.sql 2>&1) || { echo "$out" | grep -v 'NOTICE:  ok' >&2; exit 1; }
echo "✓ $(echo "$out" | grep -c 'ok  ') SQL checks passed"

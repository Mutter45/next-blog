#!/bin/sh
set -eu

npm run build
# Only the connected Production database is migrated; preview builds and
# deployments without the optional Neon integration remain read-only.
if [ "${VERCEL:-}" = "1" ] && [ "${VERCEL_ENV:-}" = "production" ] && [ -n "${DATABASE_URL:-}" ]; then
  npm run db:migrate
fi

#!/bin/sh
# Container entry point: run the worker or the web app (see Dockerfile).
role="${LUMORA_ROLE:-}"
if [ -z "$role" ]; then
  if [ -n "${RAILWAY_ENVIRONMENT_ID:-}${RAILWAY_ENVIRONMENT:-}" ]; then role=worker; else role=web; fi
fi
echo "[start] role: $role"
if [ "$role" = worker ]; then exec npm run worker; fi
npx prisma db push --skip-generate && exec npm run start

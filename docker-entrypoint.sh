#!/bin/sh
set -e

echo "Applying Prisma database migrations..."
npx prisma migrate deploy

echo "Ensuring initial admin user..."
npx tsx prisma/seed.ts

echo "Starting Next.js server..."
exec node server.js

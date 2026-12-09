# Getmo Homecare — Database service

PostgreSQL is the system of record for the platform. This service folder owns provisioning, local development, backups and schema snapshots.

> The **Prisma schema, migrations and seed** live in `../frontend/prisma/` because Prisma Client is a build-time dependency of the full-stack Next.js service. `schema.sql` here is a generated snapshot of the live schema for DBAs and external tools.

## Local database

```bash
cp .env.example .env
docker compose up -d
docker compose ps          # wait for healthy
```

This exposes PostgreSQL on `localhost:5433` with database `getmo`.

Application connection string (`frontend/.env`):

```
DATABASE_URL=postgresql://getmo:getmo_dev_password@localhost:5433/getmo?schema=public
```

## Migrations & seed (run from the frontend service)

```bash
cd ../frontend
npm run db:migrate     # prisma migrate dev
npm run db:seed        # demo data (development only)
npm run db:deploy      # apply migrations in production
npm run db:studio      # Prisma Studio
```

## Schema snapshot

Regenerate `schema.sql` after migrations:

```bash
docker exec getmo-pg pg_dump -U getmo -d getmo --schema-only --no-owner --no-privileges > schema.sql
```

Key tables: users/roles/permissions, catalog (categories, brands, products, images, inventory), cart/wishlist, orders/items/status history, payments/events/refunds, prescriptions/reviews, coupons/usages, reviews, notifications, blog, delivery, audit logs, site settings.

## Backups

```bash
./backup.sh                          # writes backups/getmo_<timestamp>.dump
./restore.sh backups/<file>.dump     # destructive restore
```

Schedule `backup.sh` (cron or managed platform) and ship dumps to encrypted object storage. Test restores regularly.

## Production

Use a managed PostgreSQL provider (Neon, Supabase, RDS, Cloud SQL). Requirements:
- TLS connections
- Automated backups + point-in-time recovery
- Least-privilege application role
- Network restrictions / private networking
- Connection pooling (PgBouncer or provider pooler) for serverless deployments

Never commit real `.env` files or dumps.

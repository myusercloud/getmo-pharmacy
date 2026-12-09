# Deployment

## Option A — Vercel + managed PostgreSQL (recommended)

1. Project root: `frontend/`.
2. Build command: `npx prisma generate && npm run build`.
3. Install command: `npm ci`.
4. Set environment variables from `frontend/.env.example` (including `DATABASE_URL`, `AUTH_SECRET`, M-Pesa, storage).
5. Run migrations in your release pipeline: `npx prisma migrate deploy` (or `npm run db:deploy`).
6. Set `MPESA_CALLBACK_URL=https://<domain>/api/payments/mpesa/callback`.
7. Use S3-compatible private storage for prescriptions (local disk is ephemeral on Vercel).
8. Product image uploads use local disk by default — switch `/api/admin/upload` to S3/CDN for Vercel.

## Option B — Docker

```bash
cp frontend/.env.example frontend/.env     # set secrets
docker compose -f infra/docker-compose.yml up -d --build
cd frontend && npm run db:deploy           # apply migrations
```

Put a TLS-terminating reverse proxy (Caddy/Nginx/cloud LB) in front of port 3000. Persist the private storage volume or use S3 for prescriptions.

## First admin & secrets

```bash
cd frontend
ADMIN_EMAIL=owner@domain ADMIN_PASSWORD='a-strong-password' npm run create-super-admin
```

Never run the demo seed in production. Do not enable `MPESA_MODE=mock` in production.

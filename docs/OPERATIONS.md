# Operations runbook

## Local development

```bash
# 1. Database
cd database && cp .env.example .env && docker compose up -d && cd ..

# 2. Frontend
cd frontend
cp .env.example .env          # set AUTH_SECRET, DATABASE_URL
npm install
npm run db:migrate
npm run db:seed               # demo data only
npm run dev
```

Or from the repo root: `npm install:all && npm run db:migrate && npm run db:seed && npm run dev`.

The root `package.json` delegates to the `frontend` workspace.

## Demo accounts (development seed)
| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@getmohomecare.local` | `Admin@12345` |
| Pharmacist | `pharmacist@getmohomecare.local` | `Pharmacy@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

## Live environments (Vercel)

| Branch | Vercel project | URL | Database |
|---|---|---|---|
| `production` | `getmo-production` | https://getmo-production.vercel.app | Neon `getmo-db` (empty — populate via admin) |
| `staging` | `getmo-staging` | https://getmo-staging-flax.vercel.app | Neon `getmo-db-staging` (seeded demo data) |
| `dev` | — | local / preview only | — |

Owner: Vercel account `myusercloud` (team `myuserclouds-projects`). Hosted storage uses `STORAGE_DRIVER=database` (prescriptions + product images in PostgreSQL) because the serverless filesystem is read-only. Set S3 credentials and `STORAGE_DRIVER=s3` for object storage at scale.

> Older deployments under a previous Vercel account are superseded. Use the URLs above.

### Automatic branch deploys (Git-integrated)
Both Vercel projects are connected to `github.com/myusercloud/getmo-pharmacy` with **Root Directory `frontend`**:

- push to **`staging`** → deploys `getmo-staging`
- push to **`production`** → deploys `getmo-production`
- other branches are skipped by each project's Ignore Command

The Vercel build runs `npm run vercel-build`, which generates Prisma Client, applies `prisma migrate deploy` for production builds, then runs `next build`. No extra token or CLI deploy step is required. The separate `E2E (Playwright)` workflow only runs tests, and `Keep warm` pings `/api/health`.

### Manual deploy
```bash
cd frontend
npx --yes vercel deploy -p getmo-staging --prod --yes      # staging
npx --yes vercel deploy -p getmo-production --prod --yes   # production
```

## Performance notes
- Vercel functions run in **fra1 (Frankfurt)** via `frontend/vercel.json`, co-located with the Neon databases (`eu-central-1`) — this removed a transatlantic round trip per query.
- Navigation categories, site settings and homepage data are cached (`unstable_cache`) with tag invalidation from admin actions; shop/admin routes have loading skeletons.
- `.github/workflows/keep-warm.yml` pings `/api/health` on both environments every 5 minutes so Neon does not autosuspend (free-tier cold starts are the main source of multi-second first requests).
- For consistently fast first requests, upgrade Neon to an always-on compute plan or run a dedicated uptime monitor against `/api/health`.

## Automated E2E
Playwright specs live in `frontend/tests/e2e`. Local: `npm run test:e2e` (starts the app and uses the seeded DB). CI: `.github/workflows/e2e.yml` spins up ephemeral PostgreSQL, migrates, seeds, builds and runs the suite. Run against hosted staging with `PLAYWRIGHT_BASE_URL=https://getmo-staging-flax.vercel.app npm run test:e2e` (creates test data in staging).

## Production deploy
1. Provision PostgreSQL (see `database/README.md`) and run `npm run db:deploy`.
2. Set environment variables from `frontend/.env.example` in the host.
3. Configure M-Pesa (`MPESA_MODE=sandbox|live`, keys, public callback URL).
4. Configure private S3 storage for prescriptions.
5. Create the first Super Admin:
   ```bash
   cd frontend
   ADMIN_EMAIL=owner@domain ADMIN_PASSWORD='strong-password' npm run create-super-admin
   ```
6. Build/start: `npm --prefix frontend run build` then `npm --prefix frontend run start`.
7. Never run the demo seed in production.

## Health & monitoring
- Application: platform logs + `/api/search?q=vit` as a public liveness probe (or platform health checks).
- Errors: wire `SENTRY_DSN` in the hosting platform (integration point reserved).
- Payments: monitor `Payment` rows stuck `PENDING`/`INITIATED`; reconcile via Admin → Transactions.
- Database: automated backups (`database/backup.sh`) + PITR; test restores.

## Incident notes
- Prescription exposure: immediately rotate storage credentials, audit `AuditLog` and file access, notify per Kenya DPA 2019.
- Suspected payment fraud: do not mark paid; verify via provider, review `PaymentEvent` idempotency keys.
- Demo credentials in production: deactivate/delete accounts and rotate secrets.

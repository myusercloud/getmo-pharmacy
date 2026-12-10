# Getmo Homecare — Pharmacy E-commerce Platform

Production-oriented online pharmacy for **Getmo Homecare** (Kenya) — medicines, wellness and home healthcare with M-Pesa payments and pharmacist prescription verification.

This is a **single repository** organized into clear service folders, so there is one source of truth and no mirrored repos to keep in sync.

```
.
├── frontend/     Next.js 15 full-stack service (storefront + admin + server actions + APIs)
├── database/     PostgreSQL provisioning, schema snapshot, backups/restore
├── shared/       Framework-agnostic domain contracts (counties, permissions, statuses)
├── docs/         Architecture, API, brand and operations documentation
└── infra/        Docker image, compose stack and deployment notes
```

> **Why the backend lives in `frontend/`:** the app is built on Next.js App Router with React Server Components, Server Actions and Route Handlers. That is a single deployable full-stack service — authentication, business logic, Prisma data access and M-Pesa callbacks all run server-side in the same runtime as the UI. Keeping it together avoids rewriting every server page/action to call a remote API. The other services (database tooling, shared contracts, docs, infra) are fully separated.

## Live environments

| Branch | Environment | URL |
|---|---|---|
| `production` | Main site (Vercel `getmo-production`) | https://getmo-production.vercel.app |
| `staging` | Testing (Vercel `getmo-staging`, seeded demo data) | https://getmo-staging-flax.vercel.app |
| `dev` | Local development | `http://localhost:3000` |

Staging is fully seeded and verified with end-to-end browser tests (registration, cart, checkout, admin, prescription upload, private file serving, product image upload). Production starts with an empty database — create the first Super Admin and populate the catalogue when ready (see `docs/OPERATIONS.md`).

Prescriptions and uploaded product images are stored in PostgreSQL (`STORAGE_DRIVER=database`) on the Vercel deployments because serverless filesystems are read-only; S3 remains supported for production-scale storage.

## Quick start

```bash
# 1. Database
cp database/.env.example database/.env
npm run db:up

# 2. Frontend
cd frontend
cp .env.example .env
#   set AUTH_SECRET:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
#   DATABASE_URL defaults to postgresql://getmo:getmo_dev_password@localhost:5433/getmo?schema=public
npm install

cd ..
npm run db:migrate
npm run db:seed      # demo data only (refuses NODE_ENV=production)
npm run dev          # http://localhost:3000
```

### Demo accounts (development only)
| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@getmohomecare.local` | `Admin@12345` |
| Pharmacist | `pharmacist@getmohomecare.local` | `Pharmacy@12345` |
| Order Manager | `orders@getmohomecare.local` | `Orders@12345` |
| Inventory Manager | `inventory@getmohomecare.local` | `Stock@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

## Verification

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Browser E2E (requires Chrome + a running server): `npm run test:e2e`.

## Service details

| Folder | README | Purpose |
|---|---|---|
| `frontend/` | [README](frontend/README.md) | Full application: storefront, accounts, admin console, payments, prescriptions |
| `database/` | [README](database/README.md) | Local Postgres, schema snapshot, backups, restore |
| `shared/` | [README](shared/README.md) | Shared Kenyan counties, RBAC permissions, status contracts |
| `docs/` | [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Brand](docs/BRAND.md) · [Operations](docs/OPERATIONS.md) | Design and engineering docs |
| `infra/` | [Deploy](infra/deploy.md) | Dockerfile, compose stack, deployment |

## External services (configure before go-live)
- **M-Pesa Daraja** — set `MPESA_MODE` + credentials + public callback URL. Default is `mock` (no real charge).
- **Object storage** — optional S3; the hosted deployments currently use database-backed private/public storage.
- **Email/SMS** — SMTP/provider; logs when unset.
- **Cards** — not enabled (no gateway); no fake card success.

Full details in [frontend/README.md](frontend/README.md).

## Git / repository

Everything lives in one repository: **`github.com/myusercloud/getmo-pharmacy`**. The service folders inside it are the source of truth; there are no mirrored per-service repositories to keep in sync.

The earlier per-service mirror repos (`getmo-frontend`, `getmo-database`, `getmo-shared`, `getmo-docs`, `getmo-infra`) have been archived on GitHub to remove duplication. Their history remains available for reference.

© Getmo Homecare.

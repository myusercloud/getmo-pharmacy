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
| Order Manager | `orders@getmohomecare.local` | `Orders@12345` |
| Inventory Manager | `inventory@getmohomecare.local` | `Stock@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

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

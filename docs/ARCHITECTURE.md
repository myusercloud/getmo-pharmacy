# Architecture

Getmo Homecare is organized as a **single repository with clear service folders**. The umbrella repository (`getmo-pharmacy`) is the only source of truth; per-service mirror repositories were archived to avoid duplication.

```
.
├── frontend/     Next.js 15 full-stack service (storefront + admin UI + server actions + route handlers)
├── database/     PostgreSQL provisioning, schema snapshot, backups and restore tooling
├── shared/       Framework-agnostic domain contracts (counties, permissions, statuses)
├── docs/         Architecture, brand, API and operations documentation
└── infra/        Container images, compose stack and deployment configuration
```

> **Why is the backend inside `frontend/`?**
> The application uses Next.js App Router with React Server Components, Server Actions and Route Handlers. This is a single deployable full-stack service: the "backend" (authentication, business logic, Prisma data access, payments) runs server-side inside the same Next.js runtime that renders the storefront and admin UI. Splitting it into a remote API would require rewriting every server component/action to make network calls. The selected architecture keeps that proven model while separating **supporting services** (database, shared contracts, docs, infra) into their own folders/repos.

## Services

### `frontend/` — Next.js full-stack service
- **UI:** `/` storefront, `/account`, `/admin` console.
- **Server Actions:** `frontend/src/actions/**` — auth, cart, checkout, prescriptions, account, reviews, admin operations.
- **Route Handlers:** `frontend/src/app/api/**` — search, M-Pesa callback/reconcile, private prescription files, order status polling, admin uploads, CSV export.
- **Data access:** Prisma (`src/lib/db.ts`), schema in `frontend/prisma/`.
- **Domain logic:** `src/lib/` (cart, checkout, M-Pesa, payments, storage, RBAC, session, notifications).
- **Edge middleware:** `src/middleware.ts` gates `/admin`.
- **Deployment:** `next build` → `next start` (Vercel or container).

### `database/`
- Docker Compose for local PostgreSQL.
- `schema.sql` snapshot of the live schema.
- `backup.sh` / `restore.sh`.
- Prisma migrations are applied from the frontend service (they are part of the app's build lifecycle).

### `shared/`
- Canonical reference data consumed by documentation, integrations and future clients.
- Generated from the frontend TypeScript source; semantics must not diverge.

### `docs/`
- This document, API reference, brand system and operations runbook.

### `infra/`
- Dockerfile for the frontend image, full compose stack (app + database), and deployment notes.

## Request & data flow

```
Browser
  │  HTTPS
  ▼
Next.js (frontend service)
  ├─ React Server Components ──► Prisma ──► PostgreSQL (database service)
  ├─ Server Actions ───────────► Prisma / M-Pesa / private storage
  ├─ Route Handlers ───────────► Prisma / M-Pesa callbacks / file streaming
  └─ Session (signed JWT cookie, jose) + RBAC
```

## Authentication & authorization
- Passwords hashed with bcrypt; sessions are signed JWTs in `httpOnly`, `SameSite=Lax` cookies.
- `/admin` is gated twice: edge middleware (token + non-customer role) and the admin layout (live DB user + `isStaff`).
- Every admin mutation re-checks a granular permission (`src/lib/rbac.ts`) and writes an `AuditLog`.
- Staff roles: **Super Admin** (everything, including staff management) and **Pharmacist** (near-full operational access, excluding staff account management). Customers cannot access `/admin`.

## Order lifecycle
```
PENDING ──payment confirmed──► CONFIRMED ──► PROCESSING ──► READY_FOR_DISPATCH ──► DISPATCHED ──► DELIVERED
   │                                                                                                
   └────────── cancelled / payment failed ──────────► CANCELLED (stock restored)
                                                                      RETURNED (stock restored)
```
- Stock is decremented atomically at order creation (guarded `stockQuantity >= quantity`) with an inventory movement.
- Cancellation/return restores stock exactly once (`stockCommitted` flag).
- Dispatch is blocked unless payment is confirmed (or cash on delivery) and any prescription items are pharmacist-approved.

## Payments (M-Pesa Daraja)
1. Checkout recomputes totals server-side and creates order + payment in a serializable transaction.
2. STK Push is initiated; failure triggers a compensating transaction (stock + coupon restored, order cancelled).
3. Safaricom callback → found by `CheckoutRequestID` → `PaymentEvent` idempotency key → amount validation → optional provider re-query → transactional update.
4. Admin "Verify status" queries the provider; there is no manual "mark paid" capability.

`MPESA_MODE`: `mock` (dev default when unconfigured) · `sandbox` · `live`. The development simulator is disabled in production.

## Prescriptions
- Private storage (local outside `public/`, or private S3).
- Access only by owner or staff with `prescriptions:read`, streamed through `/api/files/prescriptions/[id]` with `no-store`.
- Pharmacist decisions require `prescriptions:review`, are recorded in `PrescriptionReview`, and notify the customer.
- Checkout blocks prescription items without an approved prescription; dispatch is blocked without approval.

## SEO & performance
- Server rendering for catalogue/category/product/blog pages; dynamic metadata; JSON-LD (Pharmacy, Product, Breadcrumb, Article).
- `sitemap.xml`, `robots.txt`, security headers, image optimization.

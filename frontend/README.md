# Getmo Homecare — Online Pharmacy & Home Healthcare

A production-oriented, full-stack pharmacy e-commerce platform for **Getmo Homecare** (Kenya). Built with Next.js App Router, TypeScript, PostgreSQL and Prisma, with M-Pesa payments, pharmacist prescription verification, and a secure role-based admin console.

> **Brand:** Getmo Homecare · **Market:** Kenya · **Currency:** KES · **Primary payment:** M-Pesa

---

## 1. What's included

**Storefront**
- Homepage with dynamic categories, featured/best-selling products, offers, prescription CTA, testimonials from approved reviews, and health articles.
- Product catalogue with search, sorting, filtering (category, brand, price, stock), pagination and SEO-friendly URLs.
- Product pages with gallery, pricing/discounts, stock status, prescription flags, reviews and structured data.
- Persistent cart (secure cookie) with server-side price/stock validation.
- Guest and authenticated checkout, coupon codes, delivery fee calculation, M-Pesa STK push, cash on delivery.
- Customer accounts: profile, addresses, orders + timeline, prescriptions, wishlist, notifications, password reset.
- Prescription upload (JPG/PNG/WebP/PDF) stored **privately** and accessible only to the owner or authorised staff.
- Blog / health hub, FAQ, delivery, privacy and terms pages.
- SEO: metadata, canonicals, Open Graph/Twitter, JSON-LD (Pharmacy, Product, Breadcrumb, Article), sitemap, robots.
- WhatsApp support links, newsletter signup, accessible responsive design.

**Admin console (`/admin`)**
- Live dashboard: sales, orders by status, pending payments, low stock, recent orders & transactions, 7-day sales chart.
- Product management with image upload/URLs, pricing, stock, prescription flag, SEO fields, archive/restore.
- Categories & brands, inventory adjustments with movement log.
- Orders: search/filter, detail, status workflow, internal notes, invoice printing, refund requests.
- Transactions: search, status filters, CSV export, provider reconciliation (no "mark paid" shortcut).
- Customers: profiles, order history, suspend/reactivate (Super Admin).
- Prescriptions: private document viewer, pharmacist decisions and notes.
- Coupons, blog content, review moderation.
- Staff/roles management, site settings, audit log.

**Roles:** `SUPER_ADMIN`, `ADMIN`, `PHARMACIST`, `ORDER_MANAGER`, `INVENTORY_MANAGER`, `CUSTOMER` with granular permissions (see `src/lib/rbac.ts`).

---

## 2. Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, React 19) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS v4 + custom design tokens |
| UI | Hand-built shadcn-style primitives, Lucide icons |
| Database | PostgreSQL + Prisma ORM |
| Auth | Signed JWT session (jose) + bcrypt password hashing + RBAC |
| Validation | Zod |
| Payments | Safaricom M-Pesa Daraja (STK Push) + extensible provider seam |
| Storage | Local private driver or S3-compatible (`@aws-sdk/client-s3`) |
| Tests | Vitest (unit + DB integration) |

---

## 3. Brand & design

Brand assets were extracted from the existing Getmo Homecare identity. Tokens live in `src/app/globals.css`.

| Token | Value | Use |
|---|---|---|
| Brand (deep purple) | `#452A7D` | Primary actions, logo |
| Accent (teal) | `#64CCD7` | Highlights, highlights CTA |
| Ink (navy) | `#0B2738` | Text, admin shell |
| Cream | `#F4F7F6` | Page background |

- The logo is recreated as an SVG/typographic lockup in `src/components/shop/logo.tsx`. Replace with the official asset if a higher-resolution version becomes available.
- Typography uses a system sans stack plus a serif display stack for headings — no external font downloads, so builds work offline/air-gapped.
- The design avoids the generic blue pharmacy template: deep purple + teal, spacious layout, restrained motion.

---

## 4. Project structure

```
prisma/
  schema.prisma          # full relational schema
  migrations/            # SQL migrations
  seed.ts                # demo catalogue, staff, coupons, content
src/
  app/
    (shop)/              # storefront routes + layout
    admin/               # admin console routes + layout
    api/                 # auth-adjacent APIs, M-Pesa, files, search, uploads
    sitemap.ts robots.ts
  actions/               # server actions (auth, cart, checkout, admin/*)
  components/            # ui, shop, admin, auth
  lib/                   # db, auth, rbac, cart, checkout, mpesa, storage, ...
  middleware.ts          # edge gate for /admin
tests/                   # vitest unit + integration tests
```

---

## 5. Local setup

### Prerequisites
- Node.js 20+ (tested on 22)
- Docker (for PostgreSQL) or an existing PostgreSQL 14+
- npm

### Steps

```bash
# 1. Install dependencies
npm install

# 2. Start PostgreSQL (example using Docker)
docker run -d --name getmo-pg \
  -e POSTGRES_USER=getmo \
  -e POSTGRES_PASSWORD=getmo_dev_password \
  -e POSTGRES_DB=getmo \
  -p 5433:5432 postgres:16-alpine

# 3. Configure environment
cp .env.example .env
#   - set DATABASE_URL (matches the container above by default)
#   - generate AUTH_SECRET:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Create the schema and seed demo data
npx prisma migrate dev
npm run db:seed

# 5. Run
npm run dev          # http://localhost:3000
```

### Demo accounts (development seed only)

| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@getmohomecare.local` | `Admin@12345` |
| Pharmacist | `pharmacist@getmohomecare.local` | `Pharmacy@12345` |
| Order Manager | `orders@getmohomecare.local` | `Orders@12345` |
| Inventory Manager | `inventory@getmohomecare.local` | `Stock@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

> The seed refuses to run when `NODE_ENV=production` unless `ALLOW_DEMO_SEED=true` is explicitly set. **Never** enable demo accounts in production.

---

## 6. Environment variables

See `.env.example`. Key groups:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_APP_URL` | Canonical URL, used in emails/sitemap/callbacks |
| `AUTH_SECRET` | JWT signing secret (≥24 chars, 32-byte hex recommended) |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Digits only, e.g. `2547…` |
| `DELIVERY_FEE_KES`, `FREE_DELIVERY_THRESHOLD_KES` | Defaults (also editable in Admin → Settings) |
| `MPESA_MODE` | `mock` \| `sandbox` \| `live` |
| `MPESA_CONSUMER_KEY/SECRET`, `MPESA_PASSKEY`, `MPESA_SHORTCODE`, `MPESA_CALLBACK_URL` | Daraja credentials |
| `STORAGE_DRIVER` | `local` or `s3` |
| `S3_*` | S3-compatible bucket config for private prescriptions |
| `SMTP_*` | Optional email delivery (logs when unset) |

---

## 7. Payments (M-Pesa Daraja)

The flow is implemented end-to-end:

1. Checkout validates input and recomputes totals server-side.
2. Order + payment rows are created in a database transaction; stock is decremented atomically with an inventory movement.
3. For M-Pesa, the server calls **STK Push**. If initiation fails, a compensating transaction restores stock and cancels the order.
4. Safaricom sends a callback to `POST /api/payments/mpesa/callback`.
5. The callback handler:
   - finds the transaction by `CheckoutRequestID` (never trusts a client redirect),
   - records a `PaymentEvent` with a unique idempotency key,
   - validates the paid amount against the order,
   - optionally re-queries Daraja's Transaction Status API,
   - updates the payment and order (`PAID` / `CONFIRMED`) inside a transaction,
   - notifies the customer.
6. Duplicate callbacks are ignored safely.

**Modes**
- `MPESA_MODE=mock` (default when credentials are absent): no real prompt is sent; orders stay pending. A development-only simulator exists at `POST /api/payments/mpesa/mock-callback` (disabled in production and when not in mock mode) which is useful for local end-to-end testing. It runs through the same verified handler — it does not bypass payment logic.
- `MPESA_MODE=sandbox` / `live`: real Daraja calls. Configure credentials and a publicly reachable callback URL (use ngrok/cloudflared locally).

**Admin reconciliation:** the Transactions screen has **Verify status**, which calls the provider. There is intentionally **no** button that marks a payment paid manually.

**Cards:** the checkout shows a clearly-labelled "coming soon" state. A `PaymentProvider` seam is in place; enabling a Kenyan card gateway requires adding a provider and credentials. No card transaction is faked.

---

## 8. File storage (prescriptions)

- `STORAGE_DRIVER=local`: files are written to `storage/private/` (outside `public/`) and served only via `GET /api/files/prescriptions/[id]`, which checks ownership or staff permission. Never link directly to a file key.
- `STORAGE_DRIVER=s3`: private objects in an S3-compatible bucket.
- Validation: JPG/PNG/WebP/PDF, max 8MB, MIME checked.
- Product images uploaded through the admin are stored in `public/uploads/products` (local driver). For Vercel/object storage, replace the writer in `src/app/api/admin/upload/route.ts` with an S3/CDN upload and return the public URL.

---

## 9. Prescription workflow

Statuses: `SUBMITTED → UNDER_REVIEW → (ADDITIONAL_INFO_REQUIRED | APPROVED | REJECTED | EXPIRED)`.

- Guests and customers can upload; logged-in uploads appear in their account.
- Only users with `prescriptions:review` (Pharmacists, or Super Admin) can record decisions.
- Each decision writes a `PrescriptionReview` and notifies the customer (in-app + email integration point).
- Orders containing prescription items are blocked at checkout unless the customer has an approved prescription covering the item.
- Order fulfilment is blocked at `READY_FOR_DISPATCH`/`DISPATCHED` if a linked prescription is not approved.
- Documents are private and never exposed publicly.

This supports professional oversight; ensure your pharmacy operates under the applicable Pharmacy and Poisons Board requirements before going live.

---

## 10. Testing

```bash
npm run typecheck        # tsc --noEmit
npm run lint             # eslint
npm run test             # Vitest unit + integration
npm run test:e2e         # Playwright E2E (chromium)
npm run test:e2e:mobile  # Playwright E2E (mobile viewport)
npm run test:e2e:ui      # Playwright UI mode
npm run test:e2e:report  # open the last HTML report
npm run build            # production build
```

Playwright is configured in `playwright.config.ts` (`tests/e2e/*.spec.ts`). By default it starts the local dev server on port 3000 and uses the seeded demo accounts. To run against a deployed environment:

```bash
PLAYWRIGHT_BASE_URL=https://getmo-staging-flax.vercel.app npm run test:e2e
```

⚠️ Against staging the tests create a customer, an order and a prescription. Use the dedicated staging environment only. Install browsers once with `npm run test:e2e:install`. CI runs the suite against an ephemeral Postgres (`.github/workflows/e2e.yml`).

Current coverage (Vitest, `tests/`):
- Money formatting/rounding and quantity bounds.
- RBAC permission matrix for every staff role.
- M-Pesa phone normalisation and timestamp.
- Zod validation for registration, checkout and products.
- **Checkout integration:** order creation, server-side totals, stock decrement + inventory movement, coupon application + usage limits, prescription gating, insufficient-stock rejection, approved-prescription ordering.
- **Payment callback integration:** success, amount mismatch, cancelled request, unknown reference, and duplicate-callback idempotency.

Tests run against the configured `DATABASE_URL` and clean up their own records. They require a migrated database (and `MPESA_MODE=mock`).

---

## 11. Deployment

Recommended: **Vercel + managed PostgreSQL + private object storage**.

1. Provision PostgreSQL (Neon/Supabase/RDS) and set `DATABASE_URL`.
2. Run `npm run db:deploy` (Prisma `migrate deploy`) in CI/release.
3. Set all environment variables in the hosting provider. Set `MPESA_MODE=sandbox`/`live` and a public `MPESA_CALLBACK_URL` (`https://your-domain/api/payments/mpesa/callback`).
4. Set `STORAGE_DRIVER=s3` with bucket credentials; bucket must be **private**.
5. Build with `npm run build`, start with `npm run start` (Vercel handles this).
6. Create the first Super Admin securely (do **not** run the demo seed in production):
   ```bash
   ADMIN_EMAIL=owner@your-domain.com ADMIN_PASSWORD='a-strong-password'    ADMIN_NAME='Owner Name' npm run create-super-admin
   ```
7. Configure backups for PostgreSQL and object storage retention.
8. Fund/stage M-Pesa credentials and test the sandbox callback before enabling live.

### Production checklist
- [ ] `AUTH_SECRET` set to a strong random value
- [ ] `MPESA_MODE` not `mock`; real credentials and callback URL configured
- [ ] `STORAGE_DRIVER=s3` (or persistent private volume) with private ACLs
- [ ] SMTP/email provider configured (otherwise notifications are logged only)
- [ ] HTTPS enforced (security headers are set in `next.config.ts`)
- [ ] Demo seed not run in production
- [ ] Staff accounts created with strong passwords and correct roles
- [ ] Database backups + monitoring configured
- [ ] Pharmacy regulatory approvals in place

---

## 12. Security notes

- Passwords hashed with bcrypt (cost 12); sessions are signed JWTs in `httpOnly`, `SameSite=Lax`, `Secure` (prod) cookies.
- `/admin` is gated in edge middleware by session + role, then re-checked against the database in the admin layout (handles deactivation).
- Every admin action re-checks a granular permission server-side and writes an `AuditLog` entry.
- All monetary values use Prisma `Decimal`; totals are always recomputed on the server.
- Input validated with Zod on every mutation.
- Payment callbacks are idempotent and amount-validated; provider re-query where credentials exist.
- Security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS) in `next.config.ts`.
- Simple in-memory rate limiting is included for auth/checkout/uploads (replace with Redis for multi-instance production).
- Prescription files are never served from `public/`; the file route enforces ownership/permission and sets `no-store`.

---

## 13. Known limitations / integration status

These are implemented honestly and documented rather than faked:

- **Live M-Pesa credentials are not included.** Sandbox/live must be configured. Default is `mock`.
- **Card payments** are not enabled (no gateway configured). The UI states this and the provider seam is ready.
- **Email/SMS delivery** logs to the server console until an SMTP/provider is configured. The integration point is `sendEmail` in `src/lib/notifications.ts`.
- **Refunds** are recorded as requests (`REQUESTED`); completing a reversal requires the payment provider's refund/reversal API. There is no fake "refunded" button.
- **Product image uploads** use local disk by default; switch to object storage for serverless deployment (see §8).
- **Rate limiting** is in-memory (single instance); use a shared store for horizontal scaling.
- Reviews require moderation before appearing publicly.

---

## 14. Troubleshooting

| Symptom | Fix |
|---|---|
| `AUTH_SECRET is missing` | Set `AUTH_SECRET` in `.env` |
| Prisma P1001 | Ensure PostgreSQL is running and `DATABASE_URL` matches |
| `next/font` fetch errors | Not applicable — the project uses system font stacks |
| M-Pesa callback never arrives | Localhost isn't reachable; expose with ngrok and set `MPESA_CALLBACK_URL` |
| Orders stuck pending in dev | Use `MPESA_MODE=mock` + the dev simulator, or configure sandbox credentials |
| Prescription file 403 | You must be the owner or staff with `prescriptions:read` |
| Product images 404 on Vercel | Local uploads are ephemeral; configure S3/CDN |

---

## 15. Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` / `start` | Production build / run |
| `npm run lint` / `typecheck` | Static checks |
| `npm run test` | Vitest unit + integration suite |
| `npm run test:e2e` | Playwright E2E suite (starts the local server) |
| `npm run test:e2e:mobile` | Playwright E2E (mobile) |
| `npm run test:e2e:ui` | Playwright interactive UI |
| `npm run db:migrate` | Create/apply dev migration |
| `npm run db:deploy` | Apply migrations in production |
| `npm run db:seed` | Seed demo data |
| `npm run db:reset` | Reset + migrate dev DB |
| `npm run db:studio` | Prisma Studio |

---

© Getmo Homecare. Built as a deploy-ready platform. Configure real payment, storage, email and pharmacy credentials before accepting live orders.

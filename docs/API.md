# API & action reference

All server-side interfaces live in the `frontend/` service. Mutations validate input with Zod and enforce authentication/authorization server-side.

## Route Handlers (HTTP)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/search?q=` | Public | Product/category search suggestions |
| POST | `/api/payments/mpesa/callback` | Provider | Daraja STK callback (idempotent, amount-validated) |
| POST | `/api/payments/mpesa/mock-callback` | Dev only | Callback simulator (`MPESA_MODE=mock`, non-production) |
| GET | `/api/orders/[orderNumber]/status` | Owner/staff/cookie | Payment/order status polling |
| GET | `/api/files/prescriptions/[id]` | Owner or `prescriptions:read` | Private prescription stream |
| POST | `/api/admin/upload` | `products:write` | Product image upload |
| GET | `/admin/transactions/export` | `transactions:read` | Transaction CSV export |

There is **no** endpoint that marks a payment successful without provider verification.

## Server Actions

### Customer
- `auth.ts`: register, login, logout, forgot password, reset password.
- `cart.ts`: add / update / remove cart lines.
- `checkout.ts`: `placeOrderAction` (creates order, initiates M-Pesa), `applyCouponAction`.
- `prescription.ts`: upload prescription (private storage).
- `wishlist.ts`: toggle / remove.
- `account.ts`: profile, password, addresses, notifications.
- `review.ts`: submit review (moderated).
- `newsletter.ts`: subscribe.

### Admin
- `admin/products.ts`: create, update, archive/restore.
- `admin/catalog.ts`: categories, brands, stock adjustment.
- `admin/orders.ts`: status updates (stock restoration + guards), internal notes.
- `admin/prescriptions.ts`: pharmacist decision.
- `admin/users.ts`: create/update staff, suspend customers.
- `admin/coupons.ts`: create / toggle.
- `admin/content.ts`: blog create/update/publish, site settings, review moderation.
- `admin/payments.ts`: provider reconciliation, refund request.

## Status enums

**Order:** `PENDING`, `CONFIRMED`, `PROCESSING`, `READY_FOR_DISPATCH`, `DISPATCHED`, `DELIVERED`, `CANCELLED`, `RETURNED`

**Transaction (Payment):** `INITIATED`, `PENDING`, `SUCCESSFUL`, `FAILED`, `CANCELLED`, `REFUNDED`, `PARTIALLY_REFUNDED`

**Prescription:** `SUBMITTED`, `UNDER_REVIEW`, `ADDITIONAL_INFO_REQUIRED`, `APPROVED`, `REJECTED`, `EXPIRED`

Canonical labels and UI variants: `shared/data/statuses.json`.

# Getmo Homecare — Manual QA checklist

Test every feature below in order. Each item lists **where**, **steps** and **expected result**.

> **Local:** app at `http://localhost:3000`, PostgreSQL in Docker (`getmo-pg`), `MPESA_MODE=mock`.
> **Hosted staging:** replace `http://localhost:3000` with **https://getmo-staging-flax.vercel.app** (demo data seeded). The M-Pesa simulator is enabled on staging via `ALLOW_MOCK_CALLBACK=true`; it is disabled on production.

---

## 0. Setup & demo data

- [ ] **App is running** — `http://localhost:3000` returns the storefront. Expected: homepage with hero, categories, featured products.
- [ ] **Database is seeded** — 33 products, 10 categories, 3 demo orders, 3 blog posts. Verify with:
  ```bash
  docker exec getmo-pg psql -U getmo -d getmo -c 'select count(*) from "Product";'
  ```
- [ ] **Demo accounts work** (see table below).
- [ ] **Reset data if needed** — from repo root `npm run db:reset` (⚠️ wipes all data and re-seeds).

| Role | Login | Password |
|---|---|---|
| Super Admin | `superadmin@getmohomecare.local` | `Admin@12345` |
| Pharmacist | `pharmacist@getmohomecare.local` | `Pharmacy@12345` |
| Order Manager | `orders@getmohomecare.local` | `Orders@12345` |
| Inventory Manager | `inventory@getmohomecare.local` | `Stock@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

**Useful switches**
- **Run development mode** (needed for password-reset link in terminal and the M-Pesa simulator):
  ```bash
  lsof -ti:3000 | xargs -r kill
  cd frontend && npm run dev
  ```
  Switch back with `lsof -ti:3000 | xargs -r kill && npm run build && npm start` (from repo root).
- **Coupons:** `WELCOME10` (10% off, min KSh 1,000), `FREESHIP` (KSh 300 off, min KSh 2,000).
- **Demo orders:** `GH-SEED-0001` (delivered/paid), `GH-SEED-0002` (processing/paid), `GH-SEED-0003` (pending/unpaid).

---

## 1. Storefront & SEO

- [ ] **Announcement bar** — top of `/`. Expected: delivery promo text.
- [ ] **Header** — logo, search, category menu, account, wishlist, cart. Expected: all visible; cart badge shows count.
- [ ] **Hero + trust strip** — `/`. Expected: CTAs "Shop medicines" and "Upload prescription"; trust points.
- [ ] **Shop by category** — click any category card. Expected: category page lists its products.
- [ ] **Featured / best sellers / offers** — homepage sections populated from DB.
- [ ] **Testimonials** — homepage shows the seeded approved review. Expected: rating + review.
- [ ] **Health hub preview** — homepage blog cards → `/blog`.
- [ ] **Blog listing & article** — `/blog` → open an article. Expected: rendered markdown, metadata, "Read next".
- [ ] **Static pages** — `/about`, `/contact`, `/faq`, `/delivery`, `/privacy`, `/terms`. Expected: content + contact details.
- [ ] **Contact page** — phone, email, WhatsApp links resolve.
- [ ] **WhatsApp float** — bottom-right button. Expected: opens `wa.me` link with prefilled message.
- [ ] **Newsletter** — footer form, enter an email → Join. Expected: success message.
- [ ] **404** — open `/this-does-not-exist`. Expected: branded not-found page.
- [ ] **SEO metadata** — view page source of `/products`. Expected: unique `<title>`, meta description, canonical, Open Graph.
- [ ] **Structured data** — product page source contains `application/ld+json` with `"@type":"Product"`.
- [ ] **Sitemap & robots** — `/sitemap.xml` lists products/categories/posts; `/robots.txt` disallows `/admin`, `/account`, `/api`.
- [ ] **OG image** — `/og.png` loads.

---

## 2. Search & catalogue

- [ ] **Search suggestions** — type "vit" in header search. Expected: dropdown suggestions; click a result opens product.
- [ ] **Full search** — press Enter / click Search. Expected: `/search?q=vit`, results + filters + sort.
- [ ] **Catalogue** — `/products`. Expected: filters sidebar, sort dropdown, pagination.
- [ ] **Filter by brand** — choose a brand → Apply. Expected: URL has `brand=`, product count updates.
- [ ] **Filter by price** — set min/max → Apply. Expected: price range respected.
- [ ] **In stock only** — toggle → Apply. Expected: out-of-stock hidden.
- [ ] **Sorting** — change sort. Expected: order changes instantly (featured, price, newest, discount).
- [ ] **Category page** — `/categories/vitamins-supplements`. Expected: description, products, breadcrumbs.
- [ ] **Pagination** — if >12 results, navigate pages. Expected: page param updates, results change.

---

## 3. Product detail

- [ ] **Product page** — `/products/paracetamol-500mg-tablets-20-pack`. Expected: gallery, price, stock, description, add-to-cart, wishlist.
- [ ] **Discount display** — `/products/digital-blood-pressure-monitor`. Expected: compare-at price + "Save %" badge.
- [ ] **Prescription notice** — `/products/amoxicillin-500mg-capsules-21-pack`. Expected: "Prescription only" badge, amber notice, upload link.
- [ ] **Reviews** — BP monitor page has an approved review. Expected: rating shown.
- [ ] **Related products** — bottom of page. Expected: same-category suggestions.
- [ ] **Structured data** — page source contains Product JSON-LD with price in KES.

---

## 4. Cart

- [ ] **Add to cart** — on a product, choose qty → Add. Expected: success message, header badge updates.
- [ ] **Persistent cart** — refresh page / close tab / reopen. Expected: cart persists (cookie).
- [ ] **Cart page** — `/cart`. Expected: items, qty steppers, remove, totals.
- [ ] **Update quantity** — increase/decrease. Expected: line total + subtotal + total recalculate.
- [ ] **Remove item** — trash icon. Expected: row removed; empty state if last item.
- [ ] **Free-delivery progress** — subtotal below KSh 5,000. Expected: "Add KSh X more" progress bar.
- [ ] **Free delivery** — add BP monitor (KSh 6,500). Expected: "unlocked free delivery", delivery = Free.
- [ ] **Stock cap** — try increasing beyond stock. Expected: plus button disabled / server clamps.
- [ ] **Rx notice** — cart with an Rx item shows prescription warning.

---

## 5. Authentication & account

- [ ] **Register** — `/register`, fill name/email/phone/password (8+, letter+number), accept consent → Create account. Expected: signed in, redirected to `/account`.
- [ ] **Validation** — weak password / invalid phone. Expected: inline error.
- [ ] **Login** — `/login` with `customer@example.com / Customer@12345`. Expected: `/account`.
- [ ] **Role redirect** — login as Super Admin. Expected: redirected to `/admin`.
- [ ] **Logout** — account menu / admin sidebar. Expected: session cleared, redirected home.
- [ ] **Account overview** — `/account`. Expected: stats, recent orders, prescriptions, notifications.
- [ ] **Orders** — `/account/orders` → open an order. Expected: items, totals, timeline, payment, address.
- [ ] **Addresses** — `/account/addresses`, add an address, set default, delete. Expected: persists; default flag.
- [ ] **Profile** — `/account/profile`, change name/phone → Save. Expected: success + header name updates.
- [ ] **Password change** — enter current + new → Update. Expected: success; re-login works with new password.
- [ ] **Password reset (dev mode)** — `/forgot-password`, submit `customer@example.com`; check dev terminal for `[dev] password reset link: …`; open link, set new password, login. Expected: works.
- [ ] **Wishlist** — heart a product while signed in. Expected: saved; appears in `/account/wishlist`; remove works.
- [ ] **Notifications** — `/account/notifications`. Expected: order/prescription notifications; "Mark all as read".
- [ ] **Account protection** — logout, open `/account`. Expected: redirect to `/login?next=…`.

---

## 6. Checkout, coupons & payments

### Cash on delivery (works in current production server)
- [ ] **Guest checkout** — incognito, add an OTC product, `/checkout`. Expected: guest notice; complete details + address.
- [ ] **Logged-in checkout** — address pre-fills from default address.
- [ ] **Coupon preview** — subtotal ≥ KSh 1,000, enter `WELCOME10` → Apply coupon. Expected: "you save 10%"; totals update.
- [ ] **Invalid coupon** — `BADCODE` → Apply. Expected: error message.
- [ ] **COD order** — choose Cash on delivery, accept consent → Place order. Expected: order confirmation, status Confirmed, payment Pending.
- [ ] **Server totals** — edit nothing; totals match cart (server recomputes).
- [ ] **Order appears in account** — as logged-in customer, `/account/orders`. Expected: new order listed.
- [ ] **Order appears in admin** — login admin → `/admin/orders`. Expected: new order at top.

### M-Pesa (mock mode — requires dev server)
1. Switch to dev mode (see §0), add an OTC product, checkout with **M-Pesa**, number `0712345678`.
2. Expected: success page shows **"Payment pending"** with the prompt message; order PENDING.
3. Get the transaction reference:
   ```bash
   docker exec getmo-pg psql -U getmo -d getmo -t -A \
     -c "select \"checkoutRequestId\" from \"Payment\" where status='PENDING' order by \"createdAt\" desc limit 1"
   ```
4. Simulate the provider callback:
   ```bash
   curl -s -X POST http://localhost:3000/api/payments/mpesa/mock-callback \
     -H 'Content-Type: application/json' \
     -d '{"checkoutRequestId":"<PASTE_ID>"}'
   ```
   Expected: `{"ok":true,...}`.
5. Refresh the order page. Expected: **Paid**, order **Confirmed**; admin Transactions shows **Successful**.
- [ ] **Duplicate callback** — repeat the curl. Expected: `ignored:true`; no duplicate event.
- [ ] **Failure path** — new order, then:
  ```bash
  curl -s -X POST http://localhost:3000/api/payments/mpesa/mock-callback \
    -H 'Content-Type: application/json' \
    -d '{"checkoutRequestId":"<ID>","resultCode":1032,"resultDesc":"Cancelled by user"}'
  ```
  Expected: payment CANCELLED, order payment FAILED.
- [ ] **No manual mark-paid** — admin Transactions only offers "Verify status" (provider query), never a direct "mark paid".
- [ ] **Card** — checkout shows card as "coming soon" and blocks it honestly.
- [ ] **Real sandbox** — not configured. Set `MPESA_MODE=sandbox`, Daraja keys and a public `MPESA_CALLBACK_URL` (tunnel) to test live STK.

---

## 7. Prescriptions & Rx ordering

- [ ] **Upload (logged in)** — open `/products/amoxicillin-500mg-capsules-21-pack` → Upload prescription. Expected: product prefilled; attach JPG/PNG/PDF (<8MB), consent → submit; success + reference.
- [ ] **Appears in account** — `/account/prescriptions` shows "Submitted" + file name.
- [ ] **Appears in admin** — login as **Pharmacist** → `/admin/prescriptions` → Review.
- [ ] **Private viewer** — prescription detail shows document inline (image/PDF).
- [ ] **Review → Approve** — choose Approve, add note → Record. Expected: status Approved; customer notified.
- [ ] **Rx checkout gate** — before approval, checkout with an Rx item is blocked server-side. After approval, checkout succeeds.
- [ ] **Additional info** — submit another prescription, choose "Additional information required". Expected: customer sees note + status.
- [ ] **Reject** — expected: customer sees Rejected + message.
- [ ] **Private access control** — as the uploader open `/api/files/prescriptions/<id>` (from "View document"). Expected: file. As **another** customer: `403`. Logged out (incognito): `401`. Never public.

---

## 8. Reviews, coupons, notifications

- [ ] **Submit review** — signed in, product page → Write a review. Expected: "submitted for moderation"; not public yet.
- [ ] **Moderate** — Admin → Reviews → Approve. Expected: review appears on product page and homepage testimonials.
- [ ] **Coupon usage** — after a WELCOME10 order, Admin → Coupons shows used count incremented.
- [ ] **Coupon limits** — disabled coupon or below min subtotal rejected at checkout.
- [ ] **Notification on status change** — admin changes an order status; customer `/account/notifications` shows an update.

---

## 9. Admin access & RBAC

- [ ] **Unauthenticated** — incognito `/admin`. Expected: redirect to `/login?next=/admin`.
- [ ] **Customer blocked** — login as customer, open `/admin`. Expected: redirect to login.
- [ ] **Super Admin** — sees all nav groups including Staff & roles, Settings, Audit.
- [ ] **Pharmacist** — only Products (read), Orders, Prescriptions; can review prescriptions; cannot manage users/settings/coupons.
- [ ] **Order Manager** — Orders (write), Transactions, Customers, Prescriptions (read); cannot edit products/staff.
- [ ] **Inventory Manager** — Products, Categories & brands, Inventory; cannot see orders/transactions.
- [ ] **Admin role** — create one in Staff & roles; nav excludes Staff/Settings; includes catalogue, orders, transactions, coupons, content, audit.
- [ ] **Direct URL permission check** — e.g., pharmacist opens `/admin/users`. Expected: page fails/denies (no users:manage).

---

## 10. Admin dashboard

- [ ] **KPIs** — `/admin`. Expected: total sales, today's sales, orders, customers, processing, completed, pending payments, cancelled — from real DB.
- [ ] **Sales chart** — last 7 days bars reflect paid orders.
- [ ] **Low stock** — lists products at/below threshold.
- [ ] **Recent orders / transactions** — links open details.
- [ ] **No hardcoded data** — place a new order, refresh dashboard; totals change.

---

## 11. Products management

- [ ] **List & search** — `/admin/products`; search by name/SKU; tabs Active/Archived/All.
- [ ] **Create product** — New product: fill fields, category, price, stock, flags; upload an image (or paste URL) → Create. Expected: redirect, product in list + storefront.
- [ ] **Edit product** — change price/description/flags → Save. Expected: storefront updates; stock is read-only here (use Inventory).
- [ ] **Archive / restore** — Archive hides from store; Restore returns it.
- [ ] **Prescription flag** — set/unset "Prescription required"; storefront badge/notice changes.
- [ ] **Image upload** — upload JPG/PNG/WebP; saved under `public/uploads/products`; thumbnail appears.
- [ ] **Validation** — duplicate slug/SKU rejected; negative price rejected.

---

## 12. Categories, brands & inventory

- [ ] **Categories** — `/admin/categories`; add a category (name/slug/parent); appears in storefront nav/footer.
- [ ] **Brands** — add a brand; usable in product form.
- [ ] **Toggle visibility** — Hide/Show category or brand; storefront reflects it.
- [ ] **Inventory** — `/admin/inventory`; totals, low/out-of-stock stats.
- [ ] **Stock in** — add units → product stock increases; movement logged.
- [ ] **Stock out** — reduce units; cannot go below zero.
- [ ] **Set exact quantity** — adjustment type; balance updates.
- [ ] **Movement ledger** — recent movements show +/-/set with product.

---

## 13. Orders & fulfilment

- [ ] **List/filter/search** — `/admin/orders`; filter status/payment; search order no/name/phone.
- [ ] **Order detail** — `/admin/orders/<id>`; customer, items, totals, timeline, payments, delivery.
- [ ] **Status update** — advance a **paid** (or COD) order. Expected: status + timeline + customer notification.
- [ ] **Unpaid guard** — `GH-SEED-0003` (unpaid) → try Processing. Expected: error requiring payment.
- [ ] **Rx dispatch guard** — order with Rx items and no approved prescription → READY/DISPATCHED blocked.
- [ ] **Cancel restores stock** — cancel an order; stock increases once; status Cancelled.
- [ ] **Internal notes** — save a note; persists; not visible to customer.
- [ ] **Invoice** — open Invoice → Print. Expected: printable invoice with business/order details.
- [ ] **Refund request** — on a paid order, record a refund ≤ total. Expected: `REQUESTED` in order/transactions; no automatic fake refund.

---

## 14. Transactions

- [ ] **List/search/filter** — `/admin/transactions`; search by order/checkout ID/receipt; filter status.
- [ ] **Reference details** — shows checkout ID, M-Pesa receipt, failure reason.
- [ ] **Verify status** — click Verify status. With mock/no creds: explanatory message (no change). With Daraja creds: authoritative query.
- [ ] **CSV export** — `/admin/transactions/export` downloads CSV.
- [ ] **No manual paid toggle** — confirm there is none.

---

## 15. Customers

- [ ] **List/search** — `/admin/customers`; search name/email/phone.
- [ ] **Detail** — `/admin/customers/<id>`; profile, lifetime value, orders, addresses, prescriptions.
- [ ] **Suspend** — Super Admin → Suspend account. Expected: customer cannot log in / session invalidated.
- [ ] **Reactivate** — restore access.
- [ ] **Permission** — non–Super Admin cannot suspend (only `users:manage`).

---

## 16. Prescription administration

- [ ] **Filter by status** — `/admin/prescriptions` tabs.
- [ ] **Review decision** — approve/reject/request info; review history recorded.
- [ ] **Customer notification** — appears in customer notifications.
- [ ] **Private file** — opens inline only for authorised staff; `no-store` caching.

---

## 17. Coupons & promotions

- [ ] **Create coupon** — `/admin/coupons`; percentage/fixed, min spend, max uses, expiry → Create.
- [ ] **Toggle** — Enable/Disable.
- [ ] **Checkout** — new coupon applies; usage increments; limits enforced.

---

## 18. Content, reviews & settings

- [ ] **Blog create** — `/admin/content`; fill title/slug/excerpt/content (markdown), publish. Expected: appears at `/blog` and `/blog/<slug>`.
- [ ] **Blog edit/unpublish** — changes reflected; unpublished hidden.
- [ ] **Review moderation** — approve/hide; storefront updates.
- [ ] **Site settings** — `/admin/settings`; change announcement, phone, email, delivery fee, free-delivery threshold → Save. Expected: storefront announcement/delivery recalculated.
- [ ] **Settings persist** — refresh; values remain.

---

## 19. Staff, roles & audit

- [ ] **Create staff** — `/admin/users`; create an ADMIN/PHARMACIST etc.; login works with initial password.
- [ ] **Change role** — dropdown updates permissions on next login/navigation.
- [ ] **Disable/enable** — disabled staff cannot access.
- [ ] **Self-protection** — cannot change own role; only Super Admin modifies Super Admins.
- [ ] **Audit log** — `/admin/audit` shows product/order/prescription/coupon/staff actions with actor + timestamp.

---

## 20. Security & privacy checks

- [ ] **Admin middleware** — direct `/admin` without staff session redirects.
- [ ] **Account isolation** — customer A cannot open customer B's order URL (`/account/orders/<no>` → 404).
- [ ] **Prescription isolation** — 403/401 as described in §7.
- [ ] **Server-side pricing** — totals recomputed; tampering with cart cookie cannot change price (only product IDs/qty; server validates stock/price).
- [ ] **Payment integrity** — callback idempotent; amount mismatch rejected (covered by automated tests).
- [ ] **Rate limiting** — 11 failed logins within 5 min → "Too many attempts".
- [ ] **Security headers** — response headers include `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS.
  ```bash
  curl -sI http://localhost:3000/ | grep -iE 'x-content|x-frame|referrer|permissions|strict-transport'
  ```
- [ ] **Secrets not exposed** — no M-Pesa/S3/SMTP keys in client bundle or page source.
- [ ] **Consent** — registration/checkout/prescription forms require consent.
- [ ] **Private storage** — files are not under `public/` (local driver stores in `storage/private`).

---

## 21. Responsive & accessibility

- [ ] **Mobile** (DevTools ~390px) — header drawer, search, filters bottom sheet, cart, checkout stack correctly.
- [ ] **Tablet** — grids reflow without overflow.
- [ ] **Keyboard** — Tab reveals "Skip to content"; focus rings visible; menus/buttons operable.
- [ ] **Images** — meaningful alt text on products.
- [ ] **Contrast** — text readable on brand/navy backgrounds.
- [ ] **Semantics** — one H1 per page; headings hierarchical; forms labelled.

---

## 22. Automated checks

- [ ] `npm run typecheck` — no errors.
- [ ] `npm run lint` — no errors.
- [ ] `npm run test` — 27 tests pass (RBAC, validation, M-Pesa, checkout, coupons, stock, prescriptions).
- [ ] `npm run build` — production build succeeds.
- [ ] `npm run test:e2e` — register → add to cart → COD checkout → admin sees order. Requires Chrome + running server. ⚠️ Creates a test customer/order (reset DB after).

---

## 23. Expected limitations (not failures)

- [ ] **Real M-Pesa** requires production credentials + public callback URL (currently `mock`).
- [ ] **Card payments** disabled (no gateway configured) — UI says so.
- [ ] **Email/SMS** logs to server until SMTP/provider configured (password reset link prints only in dev).
- [ ] **Object storage** — hosted staging/production use database-backed storage (`STORAGE_DRIVER=database`); local dev uses `storage/private`. S3 is optional for scale.
- [ ] **Refund reversal** requires provider action; the app records requests only.
- [ ] **Rate limiting** is in-memory (single instance).
- [ ] **Product image uploads** use local disk in dev and database storage on the hosted deployments (S3/CDN recommended for scale).

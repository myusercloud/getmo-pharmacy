# Getmo Pharmacy — Client Report

**Prepared for:** Client review
**Date:** December 2026
**Environments:** Staging (demo data) · Production (ready for catalogue)

---

## Overview

Getmo Pharmacy is a complete online pharmacy platform covering the customer storefront, prescription verification, secure checkout, delivery tracking, and a staff admin console. It is fully responsive and works on mobile, tablet, and desktop.

---

## Core functionality

**Customer storefront**
- Responsive homepage, category browsing, live search, filtering, sorting, and pagination.
- Product pages with image gallery, pricing, stock status, and prescription badges.
- Health hub (blog), About, Contact, Delivery, FAQ, Privacy, and Terms pages.
- Mobile bottom navigation and WhatsApp support.

**Prescriptions**
- Photo/PDF prescription upload with private, access-controlled storage.
- Pharmacist review console with status workflow, notes, and full history.
- Customers are notified on every status change.
- Prescription-only products can only be ordered with an approved prescription.

**Checkout & delivery**
- Guest or account checkout with server-verified totals.
- M-Pesa (STK push) and Cash on Delivery; mock payment mode for demos.
- Coupons, saved addresses, delivery fees, and free-delivery threshold.
- Order tracking from Pending through to Delivered.

**Customer account**
- Orders, prescriptions, wishlist, addresses, profile/password, and notifications.

**Admin console**
- Dashboard, products, categories & brands, inventory, orders, transactions, refunds, customers, prescriptions, coupons, content/blog, reviews, staff roles, site settings, and audit log.
- Role-based access for Super Admin and Pharmacist; customers cannot access admin.

**Security & reliability**
- Bcrypt password hashing, JWT sessions, server-side role checks, rate limiting, security headers, private prescription files, and audit logging.
- Automated end-to-end tests and health monitoring.

---

## Demo access

**Staging:** https://getmo-staging-flax.vercel.app

| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@getmopharmacy.local` | `Admin@12345` |
| Pharmacist | `pharmacist@getmopharmacy.local` | `Pharmacy@12345` |
| Customer | `customer@example.com` | `Customer@12345` |

**Production:** https://getmo-production.vercel.app (catalogue starts empty until populated)

---

## Before go-live

- Add M-Pesa live credentials and public callback URL.
- Configure SMTP/email sender details.
- Set support phone, email, WhatsApp, delivery fee, and free-delivery threshold.
- Populate the production catalogue and create the first Super Admin.
- Optional: S3 storage for prescriptions and product images at scale.

---

**Status:** Ready for client review and final go-live configuration.

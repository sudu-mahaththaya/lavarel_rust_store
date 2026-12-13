# KDX Store — Sri Lanka E-Commerce (Laravel for Rust)

A complete COD-first e-commerce store for Sri Lanka, built with Laravel for Rust,
Inertia + React + TypeScript + Tailwind CSS.

## Payment methods (Sri Lanka focused)

1. **Cash on Delivery (default / recommended)** — customers order with just a Sri
   Lankan mobile number (07xxxxxxxx), name and address. No account or card needed.
   The total to collect is shown everywhere, including on the order page.
2. **Bank Transfer + receipt upload** — customers see the shop's bank details
   (bank, branch, account name/number) at checkout, transfer the exact total, and
   upload the receipt/screenshot (JPG, PNG, PDF or WebP, max 5MB) either during
   checkout or later from their order page. Receipts are stored on the private
   disk (never public) and an admin verifies them in the admin panel before
   packing (`Receipt uploaded → Paid ✓`).

## Brand & company pages

The store presents as **KDX Store (Pvt) Ltd**, an **online-only** Sri Lankan
store (no walk-in shop): support phone, email and hours come from `.env`
(`SHOP_PHONE`, `SHOP_EMAIL`, `SHOP_HOURS`, optional `BUSINESS_REG_NO`) and are
shown in the header, hero, footer and company pages. The design uses a
deep-indigo brand palette with orange accents (`--color-brand-*` /
`--color-accent-*` in `resources/css/app.css`).

- `/about` — online-only story, how phone confirmation + dispatch works
- `/contact` — support channels plus full bank-transfer details
- `/policies` — delivery zones & fees, COD and bank-transfer terms,
  cancellations, 7-day damaged/wrong-item returns, and privacy

Before going live, replace the placeholder phone/bank details in `.env` with
the real business details and set `BUSINESS_REG_NO`.

## Delivery

- All 25 districts with zone-based fees: Colombo Rs 300, Gampaha/Kalutara Rs 350,
  standard districts Rs 450, eastern/northern/remote districts Rs 500–550.
- **Free delivery on orders over Rs 5,000** (`FREE_DELIVERY_THRESHOLD`).
- Order tracking: customers open **Track Order**, enter order number + phone, and
  see fulfillment status (Pending → Confirmed → Packed → Handed to Courier →
  Delivered), courier name and tracking number.

## Features

- **Shop** — animated hero with live deal countdown, scrolling deals rail
  (biggest % off first), featured picks, category pills, and a sticky filter
  bar: search, category, price range (min/max Rs), in-stock and on-sale
  toggles, sorting (price ↑↓, name, ★ top rated), removable filter chips and
  numbered pagination. Product cards show discount %, star ratings, low-stock
  urgency bars, wishlist hearts and a hover quick-add. The header search has
  **live suggestions** (`GET /search?q=`), adding to cart pops a toast with a
  "View cart" shortcut, and mobile gets an app-style bottom nav. Product pages
  have breadcrumbs, a quantity stepper, **Buy Now — COD**, a district delivery
  fee estimator, a sticky mobile buy bar, rating distribution bars and tappable
  star-review input.
- **Cart & guest checkout** — session cart, Sri Lankan phone validation
  (07…/+94… normalized to 07…), district delivery fee calculated server-side,
  stock decremented transactionally at checkout. **Coupon codes** apply in the
  cart (`WELCOME10` = 10% off, `LK500` = Rs 500 off over Rs 5,000); the fee and
  free-delivery threshold are based on the discounted subtotal.
- **Accounts** — register/login/logout (optional for shopping), admin role.
- **Customer dashboard** (`/account`) — every logged-in customer gets their own
  dashboard with order stats, recent orders and notifications:
  - **My Orders** — filter by status, reorder items into the cart, print invoices.
  - **Saved Addresses** — CRUD + set-default; checkout can prefill from them.
  - **Wishlist** — hearts on product cards/pages everywhere.
  - **Notifications** — order placed, receipt uploaded, and every admin status
    change (badge in the header).
  - **Profile & Password** — name/phone update, password change.
  - **Reviews** — logged-in customers rate products (shown on product pages).
  Invoices are printable/PDF-friendly (`/orders/{n}/invoice`).
- **Admin** (`/admin`) — dashboard (orders, receipts to verify, COD orders,
  revenue, low stock), product CRUD (price in Rs LKR, SKU, stock, **image
  upload** or URL, category, active toggle), category management, order
  management (verify bank receipts & view them, set courier + tracking, cancel
  returns stock, payment/fulfillment statuses — customers are notified),
  **coupon codes** (% or fixed Rs off, min subtotal, max uses, expiry),
  **customer management** (order history, promote/demote admins), and
  **review moderation** (hide/delete), a **featured** toggle, an **Offer** toggle (offers are admin-decided only — a product appears in Offers/the offers rail only when the admin flags it, never automatically from its compare-at price), and a **Product Features** field (one feature per line, shown as a Highlights checklist on the product page) on products, and
  the newsletter subscriber list backend (`POST /newsletter`, duplicate-safe).
  The cart shows a free-delivery progress bar and tappable coupon chips
  (WELCOME10 / LK500 copy-to-apply); checkout shows a 3-step indicator.
- **Seeded catalogue** — admin user, categories and sample Sri Lankan products.

## Quick start

```sh
cp .env.example .env   # set APP_KEY, DATABASE_URL (Postgres) and bank details
cargo run -- migrate:fresh --seed
npm install
npm run build
cargo run                # http://localhost:8000
```

Seeded admin: `admin@kdxstore.lk` / `password` — change it in production.
Seeded customer: `test@example.com` / `password`.

Bank details shown at checkout come from `.env`
(`BANK_NAME`, `BANK_BRANCH`, `BANK_ACCOUNT_NAME`, `BANK_ACCOUNT_NUMBER`) —
update them with your real account before going live.

## Tests

```sh
cargo test               # feature tests run on in-memory SQLite (see src/testing.rs)
npm run types:check
npm run check
```

Production uses PostgreSQL (`database-postgres`); SQLite is also enabled for tests.

## 📚 Learn: Zero to Hero Tutorial

A free 12-chapter master tutorial for building this exact app from scratch — setup, database, auth, shop, COD checkout, orders, dashboard, admin, UI/UX, testing and free deployment, with real code from this repo:

**➡️ https://sudu-mahaththaya.github.io/lavarel_rust_store/**

Source lives in [`docs/`](docs/index.html) and is published via GitHub Pages on every push to `main`.

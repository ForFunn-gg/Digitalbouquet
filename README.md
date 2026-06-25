# FloraSync

A unified web e-commerce and point-of-sale (POS) system for bouquet retailers, built from the FloraSync working plan. One Postgres database backs both the online storefront and the in-store register, so stock counts stay accurate everywhere.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS v3.4 |
| Backend | Next.js Route Handlers |
| Database | PostgreSQL (Supabase free tier) |
| ORM | Prisma |
| Auth | NextAuth.js v5 (Credentials provider, JWT sessions) |
| State / Forms | Zustand + React Hook Form + Zod |
| HTTP | Axios |
| Hosting | Vercel (Hobby) |

## MVP features implemented

1. **Product catalog** — `/` and `/products/[slug]`, server-rendered from Prisma, filterable by category.
2. **Shopping cart** — Zustand store (`src/store/cart-store.ts`) persisted to `localStorage`, used on `/cart`.
3. **Customer accounts** — `/register` and `/login`, credentials hashed with bcrypt, sessions via NextAuth JWT.
4. **Online checkout** — `/checkout` posts to `POST /api/orders` with `channel: "ONLINE"`.
5. **In-store POS register** — `/dashboard/pos`, a receipt-style ticket UI that posts to the same `/api/orders` endpoint with `channel: "POS"`.
6. **Order management dashboard** — `/dashboard/orders`, lists both channels, lets staff update status.
7. **Inventory management** — `/dashboard/inventory`, add/edit products, adjust stock, audit trail via `InventoryLog`.

Stock is deducted atomically inside a Prisma transaction whenever an order (online or POS) is created, so both channels always read from the same numbers.

## Getting started

### 1. Install dependencies
```bash
npm install
```

### 2. Set up Supabase
1. Create a free project at [supabase.com](https://supabase.com).
2. In **Project Settings → Database**, copy the **Connection string** (URI) for both:
   - `DATABASE_URL` — use the **Connection pooling** (port 6543) URI.
   - `DIRECT_URL` — use the **Direct connection** (port 5432) URI. Prisma needs this for migrations.

### 3. Configure environment variables
```bash
cp .env.example .env
```
Fill in `DATABASE_URL`, `DIRECT_URL`, and generate `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 4. Push the schema and seed data
```bash
npm run db:push
npm run db:seed
```
This creates the tables and seeds 6 sample bouquets plus an admin account:
- **Email:** `admin@florasync.shop`
- **Password:** `Admin123!`

### 5. Run the dev server
```bash
npm run dev
```
Visit `http://localhost:3000`. Sign in with the admin account above to reach `/dashboard`.

## Folder structure

```
src/
  app/
    page.tsx                 Catalog (home)
    products/[slug]/         Product detail
    cart/                    Cart page
    checkout/                Checkout form → POST /api/orders
    login/ register/         Auth pages
    (dashboard)/dashboard/   Staff-only area (gated by middleware.ts)
      page.tsx                Overview stats
      orders/                 Order management
      inventory/              Stock + product CRUD
      pos/                    POS register
    api/
      auth/[...nextauth]/     NextAuth handler
      register/               Customer sign-up
      products/                GET/POST products, [id] for GET/PUT/DELETE
      orders/                  GET/POST orders (shared by checkout + POS), [id] for status updates
      inventory/               GET log / POST stock adjustment
  components/                 Shared UI (navbar, product card, POS register, etc.)
  lib/                        Prisma client, validation schemas, formatting helpers
  store/                       Zustand cart store
  auth.ts                      NextAuth config
  middleware.ts                 Protects /dashboard/* for ADMIN/STAFF roles
prisma/
  schema.prisma                Data model (User, Product, Order, OrderItem, InventoryLog)
  seed.ts                       Sample data
```

## API contract

All routes live under `/api`. Staff-only routes require an authenticated session with role `ADMIN` or `STAFF`.

| Method | Route | Access | Description |
|---|---|---|---|
| POST | `/api/register` | Public | Create a customer account |
| GET | `/api/products` | Public (`?all=true` is staff-only) | List active products, or all products for management |
| POST | `/api/products` | Staff | Create a product |
| GET | `/api/products/:id` | Public | Get one product |
| PUT | `/api/products/:id` | Staff | Update a product (price, stock, etc.) |
| DELETE | `/api/products/:id` | Staff | Soft-delete (hides from storefront) |
| POST | `/api/orders` | Public for `channel: "ONLINE"`, staff for `"POS"` | Place an order; deducts stock transactionally |
| GET | `/api/orders` | Staff | List orders, filterable by `?channel=` and `?status=` |
| GET | `/api/orders/:id` | Staff | Order detail |
| PATCH | `/api/orders/:id` | Staff | Update order status |
| GET | `/api/inventory` | Staff | Recent stock-change log |
| POST | `/api/inventory` | Staff | Manually adjust stock (restock/correction) |

## Notes for the team

- The database ERD lives in `prisma/schema.prisma` — run `npx prisma studio` to browse data visually.
- Roles are `CUSTOMER`, `STAFF`, `ADMIN`. Promote a user to `STAFF`/`ADMIN` directly in the database (or via Prisma Studio) to give them dashboard access.
- Deploying to Vercel: set the same environment variables in the Vercel project settings, and run `npx prisma db push` once against the production database before the first deploy.

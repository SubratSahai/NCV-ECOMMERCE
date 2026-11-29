# NVC E-Commerce Platform (New Venture Corporation)

A full-stack **B2B + B2C e-commerce platform** for **New Venture Corporation (NVC)** — a Pune-based electrical metering and LED lighting enterprise (established 2013) featuring its flagship lighting brand, **LUCASTA LED LIGHTS**.

---

## Tech Stack

- **Frontend (`frontend/`):** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Zustand, TanStack Query, Axios, Lucide Icons
- **Backend (`backend/`):** Node.js, Express, TypeScript, SQLite (`better-sqlite3`), JWT authentication, Zod validation

---

## Project Structure

```text
nvc-ecommerce/
├── backend/                  # Express + TypeScript + SQLite REST API (Port 4000)
│   ├── src/
│   │   ├── config/           # Environment config & SQLite connection
│   │   ├── controllers/      # Route handlers (auth, products, orders, admin, enquiries)
│   │   ├── database/         # SQLite migrations & seed script (54 products + admin)
│   │   ├── middleware/       # Auth, admin RBAC, CORS, rate limiting, validation
│   │   ├── repositories/     # Database queries
│   │   ├── routes/           # Express API routers
│   │   └── services/         # Business logic (auth, cart, orders, products)
│   └── .env.example          # Environment variables template
└── frontend/                 # Next.js 14 Storefront & Admin Console (Port 3000)
    ├── app/
    │   ├── (shop)/           # Categories, brands, solutions, product details, cart, checkout, compare, search
    │   ├── (account)/        # Customer dashboard, orders, addresses, wishlist, returns
    │   ├── (admin)/admin/    # Isolated Admin Console & /admin/login
    │   ├── (business)/       # B2B: Request a Quote, Bulk Order, Become a Dealer, Project Enquiry
    │   ├── (content)/        # About, Blog, Contact
    │   ├── (support)/        # Support, FAQs, Order Tracking
    │   ├── (legal)/          # Privacy, Terms, Shipping, Refund policies
    │   └── auth/             # Customer /auth/login and /auth/register
    ├── components/           # Reusable UI, layout, home, cart, checkout, and admin components
    ├── lib/                  # Axios API client, TanStack Query hooks, Zustand stores
    └── next.config.mjs       # Proxies /api/* requests to http://localhost:4000/api/*
```

---

## Prerequisites

- **Node.js** (v18+ or v20+ LTS recommended; tested on v26.13.1 with `better-sqlite3@^13.2.0`)
- **npm**

---

## Getting Started (Local Development)

Open **two separate terminals** from the repository root (`nvc-ecommerce`).

### 1. Start the Backend (Terminal 1)

```bash
cd backend
cp .env.example .env       # On PowerShell: Copy-Item .env.example .env
npm install
npm run seed               # Runs SQLite migrations & seeds 54 products + admin user
npm run dev                # Starts API server on http://localhost:4000
```

> **Note:** `npm run dev` also runs `runMigrations()` automatically on startup.

### 2. Start the Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev                # Starts Next.js on http://localhost:3000
```

Open **http://localhost:3000** in your browser. All `/api/*` requests from the frontend are automatically proxied to `http://localhost:4000/api/*` via `frontend/next.config.mjs`.

---

## How Everything Works

### 1. Storefront & B2B Flows
- **Discovery:** Browse by category (`/c/[category]`), flagship brand (`/brand/lucasta`), application (`/solutions/[app]`), or search (`/search`).
- **Product Details & Compare:** View specifications, select variants, add to cart/wishlist, or compare products side-by-side (`/compare`).
- **B2B Enquiries:** Dedicated forms for **Request a Quote**, **Bulk Order**, **Become a Dealer**, and **Project Enquiry** under `/business/*`.

### 2. Customer Authentication & Order Flow
- **Customer Sign In / Register:** `/auth/login` and `/auth/register` authenticate against `/api/auth/login` and `/api/auth/register` using JWT tokens stored in `localStorage` (`nvc-auth-storage`).
- **Checkout → My Orders → Admin Panel Correlation:**
  1. Adding items to the cart and completing checkout at `/checkout` calls `POST /api/orders/checkout`.
  2. The backend saves the shipping address in `addresses`, creates the order and `order_lines` in SQLite, and generates an order number (`NVC-YYYYMMDD-XXXXX`).
  3. The order immediately appears in the customer's **My Orders** (`/account/orders`) and in the **Admin Console** (`/admin/orders`).
  4. When an admin updates the order status (`pending` → `confirmed` → `processing` → `shipped` → `delivered`), the updated status reflects in **My Orders** and **Order Tracking** (`/support/track-order`).

### 3. Isolated Admin Console
- The Admin Console (`/admin/*`) is completely separated from the customer storefront (no customer Header, Footer, or navigation links point to it).
- **Admin Login URL:** `http://localhost:3000/admin/login`
- **Default Seeded Admin Credentials** (from `backend/.env.example`):
  - **Email:** `admin@nvc.com`
  - **Password:** `Admin@123456`
- **Admin Modules:** Dashboard Overview, Products, Orders, Enquiries (RFQ/Bulk/Dealer), Coupons, Banners, and Blog.

---

## Production Build & Deployment (Hostinger VPS / Node.js)

Because both the Next.js frontend and Express + SQLite backend require Node.js processes, deploy on a **Hostinger VPS** (or Node.js hosting) rather than static-only shared hosting:

1. **Backend:**
   ```bash
   cd backend
   npm install
   npm run build
   npm start
   ```
   Update `backend/.env` with strong `JWT_SECRET`, `JWT_REFRESH_SECRET`, a new `ADMIN_PASSWORD`, and your production `CORS_ORIGIN`.

2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run build
   npm start
   ```
   Run both processes with **PM2** behind **Nginx** as a reverse proxy.

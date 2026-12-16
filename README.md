# VERDÉ — Skincare storefront

A polished, responsive skincare storefront adapted from the original Cats microservices project. The architecture is preserved: Next.js App Router, NestJS authentication and catalog/order services, a NestJS API gateway, and MongoDB.

## Features
- Public product catalog with search, category filtering, price sorting, detail pages and a saved shopping bag.
- Customer registration and sign-in with hashed passwords and JWT authentication.
- Cash-on-delivery order requests, server-calculated prices, availability checks, delivery charges and customer order history.
- Admin dashboard with product create/edit/delete and stock counts, plus order status management.
- Six fictional sample products, EGP prices, original AI-generated product imagery, and a locally stored storefront preview when services are offline.
- No real card processing, online payment, shipment integration or email sending. Demo content and prices may be customized.

## Quick start (macOS / Windows / Linux)
Requires a supported Node.js LTS version (Node 22 recommended), npm and MongoDB running on 127.0.0.1:27017.

1. Unzip the package and open a terminal in the **skincare-store** folder.
2. Start MongoDB. If you have Docker Desktop, run:
   ```bash
   docker compose up -d
   ```
   Or use your local MongoDB installation. On macOS, if MongoDB Community 7.0 is already installed with Homebrew, run `brew services start mongodb-community@7.0`.
3. Run:
   ```bash
   npm run setup
   npm run dev
   ```
   Setup creates local .env files, random secrets and a unique administrator password; then installs dependencies for each app. If setup was interrupted, use the manual setup below.
4. Open **http://localhost:3100**. The admin email and random password are printed after setup and are available locally in `auth-service/.env`. Sign in to open the dashboard. Customers can self-register.

### Frontend-only preview
No database is required to browse the sample products and test the shopping bag:
```bash
cd frontend
npm ci
npm run dev
```
Open http://localhost:3100. While the backend is unavailable, checkout and account services do not work and the catalog is explicitly labelled as a preview.

### Manual setup
Copy each backend folder's `.env.example` to `.env` and frontend's `.env.local.example` to `.env.local`. Replace the placeholders with strong randomly generated secrets, ensuring the same INTERNAL_API_KEY in products-service and gateway. ADMIN_PASSWORD must have at least 12 characters. If using Atlas, supply separate database-specific MongoDB connection strings; keep network access restricted. The administrator is created only on initial startup if the account does not exist (not reset on later startups). Set SEED_DEMO_PRODUCTS=false after first seed if you do not want an empty catalog repopulated on restart. Then run `npm ci` in each of the four folders and from root run `npm run dev`, or start each app in a separate terminal using `npm run start:dev` for the backend and `npm run dev` for frontend.

## Architecture
```
Browser → Next.js :3100 → Gateway :3000/api
                               ├── Auth :3001 → verde_auth
                               └── Products & Orders :3002 → verde_shop
```
The storefront uses a Next.js same-origin API rewrite by default. Auth and product services bind to loopback by default. The gateway validates bearer JWTs with auth-service; product service accepts only gateway requests carrying the configured internal key. Product mutations and order status changes require an administrator; customer order history is scoped to the signed-in user.

| Method | Gateway route | Access |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | Public |
| GET | /api/products, /api/products/:id | Public |
| POST | /api/products | Admin |
| PATCH / DELETE | /api/products/:id | Admin |
| POST | /api/orders | Signed-in user |
| GET | /api/orders | Own orders; admin sees all |
| PATCH | /api/orders/:id | Admin |

## Business rules
Prices use Egyptian pounds (EGP); delivery is EGP 60 or free at EGP 1,000 and above. Server calculates the subtotal and delivery using catalog prices at submission time. Requests are pending until manually confirmed. Stock checks take place at submission, but **inventory is not reserved or automatically decremented**; verify availability and adjust stock from the dashboard before confirming each order. No online payment is collected.

## Customizing for a buyer
- Edit `frontend/app/globals.css` for colors, typography, responsiveness and spacing.
- Update logo/brand text in Navbar, Footer and layout metadata, store description in homepage and image assets under `frontend/public/images`.
- Edit products through the admin dashboard; sample data lives in both `products-service/src/products/sample-products.ts` and `frontend/lib/demo-products.js`.
- All photos are fictional AI-generated product mockups for the template, not photographs of actual products. Replace with actual SKU photos, ingredients, sizes, labels and verified claims before selling skincare.
- For real public operation, configure HTTPS, a real deployment environment, secure session handling, rate limiting, backups, privacy/returns/shipping rules, real inventory reservation and order handling, and security testing. Use your own verified brand and payment/fulfillment integrations if needed.

## Validation
```bash
npm run build
npm test
```
The tests require backend dependencies and compiled output (build first). See TESTING.md for verification scope.

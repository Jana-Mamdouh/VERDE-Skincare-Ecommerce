# Verification report

## Passed
- Fresh dependency installation in each of the four applications.
- Production build: Auth service, Products service, API gateway and Next.js storefront.
- 9 automated Node service tests: valid sample product DTOs and image paths, invalid price/category/stock/URL, nested order validation, server-calculated total and duplicate SKU handling, free delivery and insufficient stock, order isolation, internal key check, admin-only mutations and password hashing/role protection.
- Chromium desktop (1440 × 1000) and mobile (390 × 844) preview: catalog, search, category filter, bag add/quantity/remove, reload persistence, sign-in page, image load, no page-level JS errors and no horizontal page overflow.
- Chromium with mocked API responses: customer login, checkout form and order receipt, order history, admin sign-in, product create/edit/delete, order status changes.
- Visual checks of storefront, shopping bag and admin inventory on desktop, and storefront on mobile.

## Not verified
A live MongoDB instance was unavailable in the test environment, so end-to-end persistence, real account creation/sign-in through the gateway and real order submission were not tested against a running database. Browser flows were exercised with mock API replies; backend unit tests use mock database models. Run locally with MongoDB using the setup instructions before accepting live orders.

No real online payment, automated stock reservation, shipping provider, or public deployment is included.

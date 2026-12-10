# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce demo for browsing neighbourhood groceries, tracking inventory, and managing simulated 10-minute delivery orders.

## Application overview

The app includes a branded storefront, category browsing, instant product search, a persistent cart, an Express REST API, file-backed local product/inventory/order data, a protected admin dashboard, and a validated demo checkout. No payment gateway or real delivery service is connected.

## Technology

- React 18 and Vite
- JavaScript, HTML, and custom responsive CSS
- React Router, Lucide React, and Framer Motion
- Express 5 API with JSON file persistence for local demo data
- Browser localStorage for the cart and last order; sessionStorage for the admin access key
- Product photography from Unsplash (requires an internet connection to load)

## Project structure

```text
src/
  components/   Reusable storefront, product, and cart UI
  admin/        Catalogue, inventory, and order dashboard
  context/      Cart state and API-backed product data
  data/         Local categories and product catalogue
  pages/        Home, checkout, and confirmation routes
  services/     Frontend API client
  styles/       Responsive global design system
  utils/        Currency and cart calculations
server/
  app.js         REST routes and admin access guard
  commerceStore.js Product, stock, and order persistence
  data/          Local runtime data (ignored by Git)
```

## Get started

Install Node.js 20 or later and dependencies, then run both frontend and API together:

```bash
npm install
npm install
npm run dev
```

Open the local URL printed by Vite. The API runs on `127.0.0.1:3001`; Vite proxies `/api` requests to it. The API prints a generated local admin access key at startup. Open **Admin dashboard** in the footer and enter that key. To keep the key stable across restarts, set `DASHORA_ADMIN_KEY` to a value of at least 16 characters before starting the server.

Run API and persistence tests with:

```bash
npm test
```

Create a production frontend build with:

```bash
npm run build
```

## Main features

- Search products by name or category and filter by category cards.
- Add items, change quantities, and remove items from the slide-out cart.
- Cart contents persist in this browser between refreshes.
- Product and category searches use the catalogue REST API.
- Admin users can add, edit, hide, and restore products; update stock; view orders; and advance order status.
- Checkout validates customer details, rechecks stock and server-side prices, and persists the demo order.
- Confirmation displays a demo order ID, items, total, and 10-minute estimate.
- Responsive layouts support desktop, tablet, and mobile.

## API overview

- `GET /api/health`
- `GET /api/products`, `GET /api/products/:id`
- `POST /api/orders` (demo checkout; server validates prices and stock)
- Admin key required: `GET /api/admin/products`, `POST/PUT/DELETE /api/admin/products`, `PATCH /api/admin/products/:id/inventory`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`

## MVP limitations

The JSON store is intended for local demos, not concurrent production traffic. The generated admin key is local-only; configure a stable secret for repeat sessions. This branch does not implement customer accounts or role management, payment processing, real fulfilment, or a live delivery estimate. Images are remotely hosted and need internet access.

## Future roadmap

Keep future work isolated by domain: customer authentication and roles, replacing the JSON store with a database, order tracking, payment integration, recommendations, and delivery management. The API routes, dashboard, and frontend API client are separate modules so these providers can be replaced incrementally.

Suggested branch names:

```text
feature/user-authentication
feature/backend-api
feature/admin-dashboard
feature/order-tracking
feature/payment-integration
feature/recommendation-system
feature/delivery-management
```

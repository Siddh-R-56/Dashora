# DASHORA

**Freshness Meets Speed.** DASHORA is a responsive quick-commerce storefront concept for browsing neighbourhood groceries and placing a simulated 10-minute delivery order.

## Application overview

The MVP includes a branded storefront, category browsing, instant product search, a persistent cart, and a validated demo checkout with an order confirmation page. No account, payment, delivery service, or backend is connected.

## Technology

- React 18 and Vite
- JavaScript, HTML, and custom responsive CSS
- React Router, Lucide React, and Framer Motion
- Browser localStorage for cart and last demo order
- Product photography from Unsplash (requires an internet connection to load)

## Project structure

```text
src/
  components/   Reusable storefront, product, and cart UI
  context/      Cart state and persistence
  data/         Local categories and product catalogue
  pages/        Home, checkout, and confirmation routes
  styles/       Responsive global design system
  utils/        Currency and cart calculations
```

## Get started

Install Node.js 20 or later, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Create a production build with:

```bash
npm run build
```

## Main features

- Search products by name or category and filter by category cards.
- Add items, change quantities, and remove items from the slide-out cart.
- Cart contents persist in this browser between refreshes.
- Checkout validates required details and Indian mobile number format.
- Confirmation displays a demo order ID, items, total, and 10-minute estimate.
- Responsive layouts support desktop, tablet, and mobile.

## MVP limitations

This is a front-end demonstration. The sample location is fixed; there is no authentication, inventory validation, live delivery estimate, backend, payment processing, or actual order fulfilment. Images are remotely hosted and need internet access.

## Future roadmap

Keep future features isolated in feature branches: user authentication, backend APIs and database, admin and inventory tools, order tracking, payment integration, recommendations, and delivery management. Keep the current local mock data and cart interface stable while replacing their data providers incrementally.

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

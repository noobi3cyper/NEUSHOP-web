# NEUSHOP

A student storefront for NEU merchandise. The app combines an existing responsive HTML/CSS/JavaScript storefront with an Express API and PostgreSQL persistence.

## Features

- Browse categories, search products and view product details
- Add products to a browser cart and submit an order
- Manage catalog products and view orders in the admin interface
- Persist products and orders in PostgreSQL; seed sample products on first start

## Run locally

Requirements: Node.js 22.9+ and PostgreSQL 16 (or Docker with Compose).

1. Run `docker compose up -d db` to start the local database.
2. Copy `.env.example` to `.env` and adjust the connection URL if needed.
3. Run `npm ci` and then `npm start`.
4. Open http://localhost:3000.

The server initializes the tables and sample catalog automatically. To use an existing PostgreSQL instance, set `DATABASE_URL` in `.env` and skip the Compose step. Use `npm run dev` for automatic restarts.

## Demo walkthrough

Browse the catalog, add items to the cart and complete checkout. The admin page is accessible from the existing demo account menu. The original browser-based demo accounts remain in the UI. The application is intended for local demonstration and has no production account service. Payment selection records a preference only; no payment is processed.

## Architecture

```
Browser storefront / admin
        |
        | HTTP JSON
        v
Express API  --->  PostgreSQL
```

The cart is kept in browser storage. Product changes and submitted orders are shared through the API. Order totals are calculated from catalog prices on the server.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/products | List products |
| POST | /api/products | Create a product |
| PUT | /api/products/:id | Update a product |
| DELETE | /api/products/:id | Delete a product |
| POST | /api/orders | Place an order |
| GET | /api/orders | List orders |

## Tests

Run `npm test` for domain tests covering product input and order calculation.

## Project layout

- `web/` — storefront and admin pages, styles and browser scripts
- `server/` — API, database initialization and sample catalog
- `test/` — automated tests

## Local data

The browser stores the cart and demo account state. PostgreSQL stores the catalog and orders. `docker compose down` stops the database while retaining its volume.

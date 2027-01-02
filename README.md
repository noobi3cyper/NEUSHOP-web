# NEUSHOP

A responsive campus merchandise storefront built with React, TypeScript, Vite, Express and PostgreSQL.

## Features

- Catalog search, category filters and product details
- Browser cart with quantities and checkout
- Local demo administration for products and orders
- PostgreSQL persistence and sample catalog initialization
- Custom product illustrations

## Local development

Requirements: Node.js 22.12+ and Docker Desktop (or PostgreSQL).

```powershell
npm ci
Copy-Item .env.example .env
docker compose up -d db
npm run dev
```

Open http://localhost:5173 for the React development server. The API runs at http://localhost:3000 and Vite forwards API requests to it. The Compose default database port is 5433. If you already have a .env, keep it and ensure DATABASE_URL matches the published database port.

## Production-style local build

```powershell
npm run build
npm start
```

Open http://localhost:3000. Express serves the compiled frontend. Stop the development processes before starting this mode.

## Usage

Browse products, add items to the cart and submit an order using sample customer details. Open **Quản trị** to view orders and manage products. Administration is a local demo. Payment selection records a preference and no online payment is processed.

## Architecture

```
React + TypeScript / Vite
        | JSON API
        v
Express server
        |
        v
PostgreSQL
```

Cart quantities are stored in the browser. Product and order records are stored in PostgreSQL. The server calculates order totals using catalog prices.

## Commands

| Command | Purpose |
| --- | --- |
| npm run dev | Run the Vite frontend and Node backend |
| npm run build | Type-check and compile the frontend |
| npm start | Serve the built frontend and API |
| npm test | Run domain and API tests |
| docker compose down | Stop the local database while retaining its volume |

API routes: GET/POST /api/products, PUT/DELETE /api/products/:id, GET/POST /api/orders.

## Layout

- `frontend/` — React application, TypeScript types and styles
- `server/` — Express API and PostgreSQL initialization
- `test/` — domain and API tests using an in-memory database stub
- `web/` — original HTML storefront retained for reference

API tests use a database stub. To verify persistence, run PostgreSQL locally and place an order through the app.

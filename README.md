# NEUSHOP

A responsive campus merchandise storefront built with React, TypeScript, Express and PostgreSQL. The project demonstrates a complete local shopping and order-review workflow with a NEU-inspired visual identity.

## Features

- Campus campaign carousel, promotional offers and discount codes
- Sticky navigation, category mega menus and instant search with recent searches
- Product catalog, details, saved items and browser-based cart
- Checkout with server-calculated totals and stock reservation
- Admin demo for product management, stock adjustments and order review
- Order status history and browser-local purchase history
- Account dropdown and profile screens as **UI previews**
- Responsive layouts for desktop and mobile

## Architecture

```text
React + TypeScript + Vite
          |
        JSON API
          |
       Express
          |
      PostgreSQL
```

Products and orders are persisted in PostgreSQL. Cart, saved products, search history and order references are stored in the browser. The API reserves stock when an order is placed and restores it when the order is rejected.

## Run locally

Requirements are Node.js 22.12+ and Docker Desktop with Docker Compose.

```powershell
npm ci
Copy-Item .env.example .env
docker compose up -d db
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The API runs on port 3000 and the database is exposed on port 5433. If you already have a `.env` file, keep it and check that its database connection matches your local Compose setup.

To serve the compiled frontend locally:

```powershell
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000). Stop the development processes first.

## Demo walkthrough

1. Browse a campaign slide and search for a product.
2. Add an in-stock product to the cart and check out with sample customer details.
3. Try the `CAMPUS10` or `STUDIO15` discount code.
4. Open **Quản trị** from the footer to review the order or adjust stock.
5. Open **Đơn hàng** to refresh the order status and view its history.
6. Open the account dropdown and select **Xem thử menu sau đăng nhập** to explore the account UI.

The Studio 207 campaign is fictional. Account screens are previews and do not create or sign in real accounts. Payment selection records a preference only. Administration is intended for the local demo.

## Quality checks

```powershell
npm test
npm run build
```

The automated tests cover domain rules and API flows using an in-memory database stub. Run the local demo with PostgreSQL to verify persistence. GitHub Actions runs the same test and build commands on pushes and pull requests.

## Project structure

- `frontend/` — React components, TypeScript types and responsive styles
- `server/` — Express routes, order and inventory logic, PostgreSQL initialization
- `test/` — domain and API tests
- `docs/` — workflow notes
- `web/` — original HTML storefront retained for reference

## Credits

Campus photo attribution is in [frontend/public/campus/ATTRIBUTION.md](frontend/public/campus/ATTRIBUTION.md). Product illustrations are drawn in the application.

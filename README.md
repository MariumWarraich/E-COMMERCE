# Axorvian — Full Stack E-Commerce System

A production-style e-commerce platform built for the Axorvian Internship Program (Task 5): React
on the frontend, Express/Node on the backend, and **MongoDB** (via Mongoose) as the database.

## What's included

- **JWT authentication** — register, login, forgot/reset password, protected & role-based routes
- **Shopping** — browse, search, filter (category/price/stock), sort, product detail with reviews
- **Wishlist & cart** — add/update/remove, persisted per user
- **Checkout & orders** — places an order, decrements stock, full order history + order detail page
- **Admin dashboard** — revenue chart, top products, order-status breakdown, low-stock count
- **Admin management** — products (with image upload), categories, order status updates, user roles
- **Modern, light UI** — custom design system (see below), fully responsive, with a signature
  animated 3D category cube on the homepage and a subtle 3D tilt effect on product cards

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite, React Router, Tailwind CSS |
| Backend | Node.js + Express |
| Database | **MongoDB** via Mongoose (documents for Users, Products, Categories, Orders, Reviews, Wishlists, Cart items) |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Uploads | Multer (local disk storage under `/backend/uploads`) |

> **Bonus features status:** Stripe and Cloudinary are stubbed but not wired to real accounts (no
> keys are included, by design). Email notifications are simulated — `forgot-password` returns the
> reset token directly in the API response instead of emailing it, so the flow is fully testable
> without an SMTP provider. Role-based access control (user/admin/superadmin) **is** fully implemented.

## Project structure

```
axorvian-ecommerce/
├── backend/
│   ├── models/
│   │   ├── connectDB.js       # Mongoose connection helper
│   │   ├── plugins.js         # shared toJSON transform (id instead of _id, strips secrets)
│   │   └── User.js, Category.js, Product.js, Review.js, Wishlist.js, CartItem.js, Order.js
│   ├── middleware/auth.js    # JWT verification + role guard
│   ├── routes/                # authRoutes, productRoutes, categoryRoutes, cartRoutes,
│   │                           # wishlistRoutes, orderRoutes, adminRoutes
│   ├── utils/                 # apiResponse (response formatting + error handler), upload, seed.js
│   ├── uploads/                # uploaded product/avatar images
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/axios.js        # axios instance with JWT header + /api proxy
    │   ├── context/             # AuthContext, CartContext
    │   ├── components/          # Navbar, Footer, ProductCard, Hero3D, AdminLayout, route guards…
    │   └── pages/                # Home, Products, ProductDetail, Cart, Wishlist, Checkout,
    │                              # Orders, OrderDetail, Profile, auth pages, admin/*
    └── index.html / vite.config.js / tailwind.config.js
```

## Design system (light theme)

- **Colors** — canvas `#FAFAF8`, surface `#FFFFFF`, ink (text) `#14171A`, pine (primary) `#1F6F54`,
  coral (accent/CTA) `#FF6B4A`
- **Type** — Fraunces (display/serif headings), Inter (body/UI), IBM Plex Mono (prices — a small
  "receipt" detail that ties into the shopping theme)
- **Signature element** — a CSS-only, auto-rotating 3D cube on the homepage showing the four
  flagship categories, plus a mouse-tracked 3D tilt on every product card. No dark mode; the whole
  UI stays on the light canvas palette. Motion respects `prefers-reduced-motion`.

---

## Running the project in VS Code

### Prerequisites
- [Node.js](https://nodejs.org) v18+ installed
- **MongoDB running locally** — either:
  - MongoDB Community Server installed as a service (Windows/macOS installer, or `sudo systemctl start mongod` on Linux), listening on the default `mongodb://127.0.0.1:27017`, **or**
  - [MongoDB Atlas](https://www.mongodb.com/atlas) free tier — just paste your connection string into `backend/.env` as `MONGO_URI`
- VS Code (or any editor)

### 1. Unzip and open
Unzip the project and open the `axorvian-ecommerce` folder in VS Code
(`File → Open Folder…`). Open **two terminals** (Terminal → New Terminal, then split it) — one
for the backend, one for the frontend.

### 2. Make sure MongoDB is actually running
- **Windows**: MongoDB is usually installed as a Windows Service and starts automatically. Check
  Services (`services.msc`) for "MongoDB Server", or run `net start MongoDB` from an admin prompt.
- **macOS (Homebrew)**: `brew services start mongodb-community`
- **Linux**: `sudo systemctl start mongod` (then `sudo systemctl status mongod` to confirm)
- **Atlas**: nothing to start — just make sure `backend/.env`'s `MONGO_URI` points at your cluster
  and your current IP is allow-listed in Atlas's Network Access settings.

If MongoDB isn't reachable, the backend will print a clear connection error and exit — see
`backend/models/connectDB.js`.

### 3. Backend setup (Terminal 1)
```bash
cd backend
npm install
npm run seed     # connects to MongoDB and seeds demo data (safe to run once)
npm run dev       # starts the API on http://localhost:5000 (nodemon, auto-restarts)
```
If you don't have `nodemon`/prefer not to install dev deps, `npm start` also works.

This creates demo accounts you can log in with immediately:
- **Admin:** `admin@axorvian.com` / `Admin@123`
- **Shopper:** `user@axorvian.com` / `User@123`

### 4. Frontend setup (Terminal 2)
```bash
cd frontend
npm install
npm run dev       # starts the app on http://localhost:5173
```

Open **http://localhost:5173** in your browser. The Vite dev server proxies `/api` and
`/uploads` requests to the backend on port 5000 (see `frontend/vite.config.js`), so no CORS
configuration is needed in development.

### 5. Re-seeding
The seed script only runs once — if the `users` collection already has documents it skips itself.
To start fresh, either drop the `axorvian` database (in `mongosh`: `use axorvian` then
`db.dropDatabase()`), or use MongoDB Compass to delete it, then run `npm run seed` again.

### 6. Production build (optional)
```bash
cd frontend
npm run build      # outputs static files to frontend/dist
```
Serve `frontend/dist` with any static host, and point it at a deployed instance of the backend
(update `CLIENT_URL` in `backend/.env` and the frontend's API base URL accordingly).

---

## API overview

All responses are shaped as `{ success, message, data, meta? }`. Base URL: `/api`.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `/auth/login`, `/auth/forgot-password`, `/auth/reset-password/:token`, `GET /auth/me`, `PUT /auth/me`, `PUT /auth/change-password` |
| Products | `GET /products` (search/category/price/sort/pagination), `GET /products/:slug`, `POST/PUT/DELETE /products/:id` (admin), `POST /products/:id/reviews` |
| Categories | `GET /categories`, `POST/PUT/DELETE /categories/:id` (admin) |
| Cart | `GET/POST /cart`, `PUT/DELETE /cart/:productId` |
| Wishlist | `GET/POST /wishlist`, `DELETE /wishlist/:productId` |
| Orders | `POST /orders` (checkout), `GET /orders/my`, `GET /orders/:id`, `GET /orders` (admin), `PUT /orders/:id/status` (admin) |
| Admin | `GET /admin/stats`, `GET /admin/users`, `PUT /admin/users/:id/role`, `DELETE /admin/users/:id` |

See `PROJECT_REPORT.md` for the database schema explanation and a fuller write-up.

## Notes on scope

This is a from-scratch build covering every core requirement in the task brief (auth, user
features, admin features, backend API design with pagination/filtering/sorting, database design,
full frontend, documentation). Payment (Stripe), email, and Cloudinary are intentionally left as
clearly-marked stubs rather than wired to live third-party accounts, since that would require
credentials only you can provide — the code paths and UI for them are in place and ready to
connect a real key to.

A standalone (non-replica-set) local MongoDB doesn't support multi-document transactions, so the
checkout flow (create order → decrement stock → clear cart) runs as sequential operations rather
than an atomic transaction. This is called out in `backend/routes/orderRoutes.js` — if you deploy
against a replica set or Atlas (which is a replica set by default), it's straightforward to wrap
that block in a Mongoose session/transaction for full atomicity.

# Axorvian — Full Stack E-Commerce System
### Project Report

---

## 1. Project overview

Axorvian is a full-stack e-commerce platform built for Task 5 of the Axorvian Internship Program.
It implements the complete shopper journey — browse, search, wishlist, cart, checkout, order
tracking — alongside an admin console for managing products, categories, orders, and users, with
a revenue and activity dashboard. The stack follows the brief's MERN pattern: MongoDB, Express,
React, Node.js, with Mongoose as the object-document mapper.

## 2. Technologies used

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast dev server, standard component model |
| Routing | React Router v6 | Nested routes, protected/admin route guards |
| Styling | Tailwind CSS | Utility-first, fast to keep the design system consistent |
| State | React Context (Auth, Cart) | App is small enough that Redux/Zustand would be overhead |
| HTTP | Axios | Request/response interceptors for the JWT header |
| Backend | Node.js + Express | Standard REST API framework, matches the brief |
| Database | MongoDB + Mongoose | Document model fits products/orders naturally; brief's specified DB |
| Auth | `jsonwebtoken` + `bcryptjs` | Industry-standard JWT + salted password hashing |
| Uploads | `multer` | Disk storage for product images and avatars |
| Validation | `express-validator` | Request-level validation for auth endpoints |

## 3. Database schema explanation

Collections and their Mongoose schemas live under `backend/models/`.

- **User** — `name`, `email` (unique), hashed `password` (excluded from query results by default
  via `select: false`), `role` (`user` / `admin` / `superadmin`), `avatar`, `phone`, `address`, and
  a `resetToken` / `resetTokenExpiry` pair used by the forgot/reset-password flow (also hidden by
  default and only pulled in explicitly where needed).
- **Category** — `name` (unique), `slug` (unique), `description`, `image`.
- **Product** — `name`, `slug` (unique), `description`, `price`, optional `discountPrice`, `stock`,
  a `category` reference (`ObjectId` → Category), an `images` array of upload paths, plus
  denormalized `rating`, `numReviews`, and `popularity` counters that are updated whenever a review
  or order is created (avoids recomputing aggregates on every product-list request). A compound
  text index on `name`/`description` and a regular index on `category` keep listing and search
  queries fast as the catalog grows.
- **Review** — one document per user review, with `product` and `user` references.
- **Wishlist** / **CartItem** — join-style collections linking `user` and `product`, each with a
  compound unique index (`{ user: 1, product: 1 }`) so adding an item twice increments quantity
  (cart) or is a no-op (wishlist) instead of creating duplicates.
- **Order** — an embedded `items` array snapshotting each purchased product's name/price/quantity
  at the time of purchase (so historical orders stay accurate even if a product's price later
  changes), plus `subtotal`, `shipping`, `total`, `shippingAddress`, `paymentMethod`,
  `paymentStatus`, and a fulfillment `status` (`processing → shipped → delivered`, or `cancelled`).

All schemas share a small `plugins.js` helper that rewrites Mongo's `_id`/`__v` into a plain `id`
field on every JSON response (so the API and frontend never need to think about `ObjectId`
formatting) and strips `password`/`resetToken`/`resetTokenExpiry` from any serialized document as
a safety net, even if a route forgets to exclude them explicitly.

## 4. API design

Every route returns a consistent envelope — `{ success, message, data, meta? }` — via a small
`utils/apiResponse.js` helper, with a centralized Express error handler as the final middleware.
Product and order listings support **pagination** (`page`/`limit`), **filtering** (`category`,
`minPrice`/`maxPrice`, `inStock`, order `status`), **sorting** (`newest`, `price_asc`, `price_desc`,
`rating`, `popularity`), and **search** (case-insensitive regex match against name/description).
Admin dashboard statistics (`GET /admin/stats`) are computed with MongoDB aggregation pipelines —
`$group`/`$sum` for revenue and order-status breakdowns, `$dateToString` to bucket revenue by day.

Authorization is layered as Express middleware: `protect` verifies the JWT and attaches `req.user`;
`adminOnly` then checks `req.user.role`. Every admin route (`/admin/*`, product/category
create-edit-delete, order status updates) is gated behind both.

Checkout (`POST /orders`) validates stock across the whole cart before writing anything, then
creates the order, decrements each product's stock, and clears the cart. These run as sequential
operations rather than a single atomic transaction, because a standalone (non-replica-set) local
MongoDB instance doesn't support multi-document transactions — this is documented inline in
`orderRoutes.js`. Deploying against a replica set (or MongoDB Atlas, which is a replica set by
default) makes it straightforward to wrap that block in a proper session/transaction.

## 5. Frontend architecture

`AuthContext` owns the current user and token (persisted in `localStorage`); `CartContext` owns the
cart and wishlist and refetches them whenever the user changes. `ProtectedRoute` and `AdminRoute`
wrap pages that require a logged-in user or an admin role respectively, redirecting to `/login` or
`/` otherwise. Admin pages share a single `AdminLayout` with a left-hand nav, keeping the console
visually and structurally consistent across Products, Categories, Orders, and Users. The frontend
is unaware of the database layer underneath the API — it consumes the same JSON envelope regardless
of what's storing the data.

### Design system
The UI uses a light, warm-neutral canvas (`#FAFAF8`) with a deep pine green as the primary action
color and a coral accent for price/CTA emphasis. Fraunces (serif) carries headings, Inter carries
body/UI text, and IBM Plex Mono is used specifically for prices, giving them a receipt-like
legibility that ties back to the shopping context. The signature interactive element is a CSS-only
3D cube on the homepage that auto-rotates through the four flagship categories (pausing on
hover/focus, and replaced with a static angle when `prefers-reduced-motion` is set), paired with a
mouse-tracked tilt effect on every product card for a lightweight sense of depth without a 3D
rendering library.

## 6. Folder structure

See `README.md` for the annotated tree. In short: `backend/{models,middleware,routes,utils}` plus
`server.js`; `frontend/src/{api,context,components,pages}` with `pages/admin/*` for the console.

## 7. Installation and execution

Full steps are in `README.md`. Summary: make sure MongoDB is running locally (or point
`MONGO_URI` at an Atlas cluster), then `cd backend && npm install && npm run seed && npm run dev`,
and in a second terminal `cd frontend && npm install && npm run dev`, then open
`http://localhost:5173`. Demo accounts (admin and shopper) are created by the seed script.

## 8. Known limitations / bonus feature status

- **Stripe / Cloudinary**: integration points exist (checkout's `paymentMethod: 'card'` option and
  the product-image upload path) but are not wired to live keys, since that requires credentials
  only the account owner can provide.
- **Email notifications**: simulated — the forgot-password endpoint returns the reset token in the
  API response (and the frontend surfaces it directly) instead of sending an email, so the full
  flow is testable without configuring an SMTP provider.
- **Role-based access control**: fully implemented (`user` / `admin` / `superadmin`), including an
  admin UI for promoting/demoting other users.
- **Transactions**: checkout is not wrapped in a MongoDB session/transaction by default (see §4) —
  straightforward to add once running against a replica set.

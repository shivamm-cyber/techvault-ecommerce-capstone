# TechVault — MERN Stack E-Commerce Platform

**Course:** Web Dev 3 — Major Capstone Project (10 Marks)  
**Student Name:** SHIVAM  
**University Roll No:** `2501660042`  
**Program:** BCA Cyber Security  
**Institution:** School of Engineering & Technology, K.R. Mangalam University  
**Project Choice:** Option 03 — E-Commerce Platform  

---

## Executive Summary & Project Idea

**TechVault** is a production-grade **MERN Stack (`MongoDB`, `Express.js`, `React.js`, `Node.js`)** full-stack e-commerce web application engineered for developer hardware, cybersecurity auditing tools, embedded IoT boards, and engineering peripherals.

Instead of a static UI mockup, TechVault implements an unbroken end-to-end digital storefront workflow with persistent database storage, `bcryptjs` credential hashing, `jsonwebtoken` (JWT) authentication, strict Express role-based authorization (`admin` vs. `customer`), interactive product discovery with variants & verified reviews, persistent cart & wishlist, simulated sandbox payment checkout with atomic inventory deduction, customer order tracking/cancellation, and a protected store administration dashboard.

---

## Evaluation Rubric & Technical Checklist Mapping (10 Marks)

| Assessment Criteria | Max Marks | Implementation Evidence in TechVault (MERN) |
| :--- | :---: | :--- |
| **Authentication & Customer/Admin Authorization** | **1.5** | `bcryptjs` salted hashing, signed HS256 JWT tokens, Forgot/Reset password, `protect` & `requireRole('admin')` Express middleware. |
| **Catalogue, Search/Filter & Product Details** | **2.0** | Category filtering, keyword search, price/rating sorting, stock status badges, product detail view with variants & verified customer reviews. |
| **Cart, Checkout & Payment/Order Workflow** | **3.0** | Database-persisted cart & wishlist, quantity controls, saved delivery addresses, mock payment sandbox, atomic stock deduction & order cancellation. |
| **Admin Inventory, Orders & Database/API Quality** | **2.0** | Protected Admin dashboard with Product CRUD (with delete confirmation), order fulfillment status lifecycle (`Placed` -> `Confirmed` -> `Shipped` -> `Delivered`), revenue analytics, Mongoose ODM schemas. |
| **UI/UX, Validation & Demo Quality** | **1.5** | React 18 + Vite + Tailwind CSS responsive SPA, slide-out Cart drawer, 4-stage visual order stepper, NotFound error page, toast alerts & one-click demo login switcher. |
| **TOTAL** | **10.0** | **Verified End-to-End Working MERN Application (`12/12` API & SPA Tests Passing)** |

---

## Technology Stack (MERN)

- **MongoDB + Mongoose (`server/models/`):** Structured Mongoose schemas (`User`, `Category`, `Product`, `Cart`, `Order`) with references, validation, and nested subdocuments (`addresses`, `reviews`, `itemsSnapshot`). Includes an automatic resilient local JSON document-store adapter (`server/data/ecommerce_db.json`) when `MONGO_URI` is unset, ensuring zero-downtime cloud startup before Atlas credentials are attached.
- **Express.js (`server/`):** Modular MVC-style Express REST API (`config/`, `models/`, `middleware/`, `controllers/`, `routes/`, `utils/`) with centralized 404/error handling, CORS, and static SPA serving.
- **React.js + Vite (`client/`):** React 18 component architecture (`components/`, `pages/`, `context/AuthContext.jsx`, `services/api.js`) styled with Tailwind CSS and Lucide icons.
- **Node.js Security:** Password hashing via `bcryptjs` (salt rounds), stateless `jsonwebtoken` bearer auth, environment configuration via `dotenv` (`.env` excluded from Git via `.gitignore`).

---

## Key Functional Pages & Features

1. **Public Storefront (`HomePage` & `ProductDetailPage`):** Search bar, category chips, price/rating sorting, low-stock indicators, variant selector, wishlist heart toggle, and interactive customer review submission.
2. **Authentication & Account Recovery (`AuthPage`):** Sign In, Create Account, Reset Password flow, and quick **Customer / Admin** demo switcher buttons in the navigation bar.
3. **Cart Drawer & Sandbox Checkout (`CartDrawer` & `CheckoutModal`):** Persistent cart synced to the backend database, saved-address auto-fill or new address entry, clearly labeled sandbox test payment card (no real financial credentials collected), subtotal/shipping/tax computation, and atomic stock checks.
4. **Customer Profile & Order Tracking (`ProfilePage` & `OrdersPage`):** Profile & saved delivery address manager, saved wishlist drawer, order detail breakdown, and 4-stage progress stepper with cancellation support for newly placed orders.
5. **Admin Store Operations (`AdminDashboardPage`):** KPI summary tiles (revenue, orders, customers, low stock), inventory Create/Edit/Delete with explicit delete confirmation modal, and order status progression controls.

---

## Demonstration Test Accounts

| Role | Email | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Store Administrator** | `admin@techvault.io` | `admin123` | Full Store Access: Add/edit/delete inventory items, advance customer order fulfillment status, view revenue & stock analytics. |
| **Registered Customer** | `shivam@techvault.io` | `customer123` | Shopping Access: Browse products, manage wishlist & cart, submit reviews, checkout with sandbox payment, manage addresses & track orders. |

*(One-click demo sign-in buttons for both roles are also built directly into the header and Auth page.)*

---

## Database Schemas Overview (`server/models/`)

- **`User` (`User.js`):** `userId`, `name`, `email` (unique lowercase), `passwordHash` (bcrypt), `role` (`customer` | `admin`), `addresses[]`, `wishlist[]`
- **`Category` (`Category.js`):** `categoryId`, `name`, `slug` (unique), `description`
- **`Product` (`Product.js`):** `productId`, `name`, `category`, `categoryId`, `price`, `originalPrice`, `stock`, `rating`, `reviewsCount`, `variants[]`, `image`, `description`, `reviews[]`
- **`Cart` (`Cart.js`):** `userId` (unique), `items: [{ productId, quantity, variant, addedAt }]`
- **`Order` (`Order.js`):** `orderId`, `userId`, `userName`, `userEmail`, `items[]`, `subtotal`, `shipping`, `tax`, `total`, `shippingAddress`, `paymentMethod`, `paymentStatus`, `orderStatus` (`Placed` | `Confirmed` | `Shipped` | `Delivered` | `Cancelled`), `trackingNumber`

---

## REST API Endpoint Directory (26 Endpoints)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | System status, MERN stack metadata, active DB mode |
| `POST` | `/api/auth/register` | Public | Register customer account (hashed with `bcryptjs`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue JWT token |
| `POST` | `/api/auth/reset-password` | Public | Reset account password safely |
| `GET` | `/api/auth/me` | Authenticated | Fetch active logged-in user profile |
| `PUT` | `/api/auth/profile` | Authenticated | Update name or saved delivery addresses |
| `GET` | `/api/categories` | Public | Retrieve product category taxonomy |
| `GET` | `/api/products` | Public | List products with category, search & sort queries |
| `GET` | `/api/products/:id` | Public | Fetch single product specs, variants & reviews |
| `POST` | `/api/products` | Admin Only | Create new catalogue item |
| `PUT` | `/api/products/:id` | Admin Only | Update product pricing, details & stock |
| `DELETE` | `/api/products/:id` | Admin Only | Remove product from catalogue |
| `POST` | `/api/products/:id/reviews` | Authenticated | Submit verified customer rating & review |
| `GET` | `/api/cart` | Authenticated | Retrieve current user's cart |
| `POST` | `/api/cart/add` | Authenticated | Add product/variant to cart |
| `PUT` | `/api/cart/update` | Authenticated | Update cart quantity or remove on zero |
| `DELETE` | `/api/cart/remove/:id` | Authenticated | Remove line item from cart |
| `GET` | `/api/wishlist` | Authenticated | Fetch saved wishlist product IDs |
| `POST` | `/api/wishlist/toggle` | Authenticated | Add/remove product from wishlist |
| `POST` | `/api/orders/checkout` | Authenticated | Validate stock, process mock payment, create order |
| `GET` | `/api/orders/my-orders` | Authenticated | Fetch logged-in user's order history |
| `GET` | `/api/orders/:id` | Authenticated | Fetch single order detail (owner/admin guarded) |
| `PUT` | `/api/orders/:id/cancel` | Authenticated | Cancel eligible `Placed`/`Confirmed` order & restore stock |
| `GET` | `/api/admin/orders` | Admin Only | View all customer orders |
| `PUT` | `/api/admin/orders/:id/status` | Admin Only | Update order fulfillment status |
| `GET` | `/api/admin/stats` | Admin Only | Retrieve store KPIs (revenue, orders, low-stock count) |

---

## Environment Variables & Security

Create a `.env` file locally (never commit `.env` to GitHub — see `.env.example`):

```env
PORT=5000
NODE_ENV=production
JWT_SECRET=replace_with_a_long_random_secret_string
# Optional: attach a MongoDB Atlas connection string for managed cloud persistence
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/techvault
```

- Passwords are always salted and hashed with `bcryptjs`.
- Protected routes require a valid `Authorization: Bearer <token>` header verified with `jsonwebtoken`.
- Admin endpoints enforce `requireRole('admin')` server-side on Express middleware.

---

## Setup, Build & Testing Guide

### Local Setup
```bash
# 1. Install backend dependencies & build React Vite client SPA
npm install
npm run build

# 2. Start the MERN server (serves API + built React client on port 5000)
npm start
```
Open **`http://localhost:5000`** in your browser.

### Automated Integration Tests
```bash
npm test
```
Executes all **12 automated MERN end-to-end integration tests** (`test/api_test.js` — verifying built React SPA serving, `/api/health`, `/api/products`, `401` invalid password rejection, `bcryptjs` + JWT login, `403` RBAC admin guard, cart mutation, checkout stock deduction & `201` order creation, admin status progression, admin product create/delete lifecycle, and `404` JSON error handling) and writes `test_execution_trace.txt`.

### Cloud Deployment (Render Blueprint)
This repository includes [`render.yaml`](./render.yaml) for one-click Web Service deployment on Render:
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** `NODE_ENV=production`, `JWT_SECRET` (auto-generated), and optional `MONGO_URI` (MongoDB Atlas URI).

---

## Repository Directory Structure

```text
SHIVAM_2501660042_FullStack_Capstone/
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/           # Navbar, CartDrawer, CheckoutModal, OrderStepper, Toast
│       ├── context/              # AuthContext.jsx
│       ├── pages/                # Home, ProductDetail, Auth, Orders, Profile, AdminDashboard, NotFound
│       ├── services/             # api.js HTTP client
│       ├── App.jsx
│       ├── index.css
│       └── main.jsx
├── server/
│   ├── config/db.js              # MongoDB / Mongoose + resilient document store connector
│   ├── controllers/              # auth, product, cart, order, admin controllers
│   ├── middleware/               # authMiddleware.js (JWT & RBAC), errorHandler.js
│   ├── models/                   # Mongoose schemas: User, Category, Product, Cart, Order
│   ├── routes/                   # Express route modules
│   ├── utils/                    # seedData.js, storeAdapter.js
│   └── server.js                 # Express application entry point & SPA host
├── test/
│   └── api_test.js               # 12-case automated MERN integration test suite
├── .env.example                  # Sample environment variables (zero secrets)
├── .gitignore
├── package.json
├── render.yaml                   # Render cloud web service blueprint
└── README.md
```

---

## Academic Declaration

I hereby confirm that **"TechVault — MERN Stack E-Commerce Platform"** is my individual work prepared for the **Web Dev 3 Major Capstone Project** under the curriculum guidelines of **School of Engineering & Technology, K.R. Mangalam University**.

**Student:** SHIVAM  
**Roll Number:** 2501660042  
**Program:** BCA Cyber Security

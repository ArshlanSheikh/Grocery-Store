# Low Price Store — MERN Grocery E-Commerce Platform

> **"Everything You Need, At Prices You Love."**

Low Price Store is a complete, production-ready grocery e-commerce platform built exclusively with the **MERN JavaScript ecosystem** (MongoDB, Express.js, React.js + Vite, Node.js, Tailwind CSS, Redux Toolkit).

---

## Key Features

### Customer-Facing Website
- **Modern Storefront**: Top announcement bar, live debounced search, PIN-code delivery area selector, 16-category mega menu, hero banners, daily deals spotlight, best sellers, fresh produce section, testimonials, newsletter, and WhatsApp support link.
- **Product Discovery & Details**: Multi-filter shop page (category, brand, price range, discount %, stock availability, sort, pagination), Quick View modal, weight/pack selector (`250g`, `500g`, `1kg`, `1L`, loose fractional items), customer reviews & ratings, related products.
- **Shopping Cart & Multi-Step Checkout**: Slide-over cart drawer + full cart page, promo coupon application (`WELCOME20`, `SAVE100`, `FRESH10`), server-side financial calculations, and 5-step validated checkout (Customer Info → Delivery Address → Delivery Slots → Payment [COD / Razorpay] → Order Confirmation).
- **Customer Account & Order Tracking**: JWT HTTP-only cookie authentication, saved addresses CRUD, wishlist, order history with eligible cancellation + automatic stock restoration, and visual 6-stage order progress timeline.

### Secure Admin Dashboard (`/admin`)
- **Analytics Overview**: Revenue, orders, customers, products, pending/completed counts, low-stock alerts, Recharts revenue & order fulfilment charts, best-selling products, and recent orders.
- **Catalog & Inventory**: Full Product & Category CRUD (multi-image upload via Cloudinary or local `/uploads` fallback), stock adjustments, and inventory audit logs.
- **Orders, Customers, Coupons, Delivery & Reports**: Order status updates, delivery personnel assignment, printable tax invoices, customer management, coupon CRUD, delivery slots/PIN-code configuration, daily/weekly/monthly/yearly reports with **CSV export**, and store settings.

---

## Folder Structure

```text
ecom-grocery/
├── .env.example
├── README.md
├── client/                  # React + Vite + Tailwind + Redux Toolkit frontend
│   ├── public/              # robots.txt, sitemap.xml
│   └── src/
│       ├── api/             # Axios instance
│       ├── components/      # Reusable UI, layouts, CartDrawer, ProductCard
│       ├── pages/           # Customer & Admin pages
│       ├── store/           # Redux Toolkit slices
│       └── utils/           # INR formatters, CSV exporter
└── server/                  # Node.js + Express + Mongoose backend
    ├── config/              # MongoDB, Cloudinary, Razorpay config
    ├── controllers/         # Modular business logic controllers
    ├── middleware/          # Auth, RBAC, error, validation, upload
    ├── models/              # 13 Mongoose schemas with indexes
    ├── routes/              # REST API route modules
    ├── services/            # Server-side pricing & coupon service
    ├── utils/               # Seed script, response helpers
    └── validators/          # Express-validator rules
```

---

## Local Setup & Installation

### Prerequisites
- Node.js `v18+`
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas URI)

### 1. Configure Environment Variables
Copy `.env.example` values into `server/.env` and `client/.env` (development defaults are already pre-populated for local MongoDB):

- `server/.env`:
  - `PORT=5000`
  - `MONGO_URI=mongodb://127.0.0.1:27017/low_price_store`
  - `JWT_SECRET=your_secret_key`
  - Optional: `CLOUDINARY_*` (falls back to local `/uploads` automatically) and `RAZORPAY_*` (falls back to configurable test/simulation checkout automatically).

### 2. Install Dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 3. Seed Initial Categories, Products, Coupons & Demo Accounts
```bash
cd server
npm run seed
```

### 4. Run Backend & Frontend
Terminal 1 (Backend API on port `5000`):
```bash
cd server
npm run dev
```

Terminal 2 (Frontend Vite app on port `5173`):
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Demo Accounts & Coupons (Seeded)
- **Admin Dashboard (`/admin`)**: `admin@lowpricestore.in` / `Password123!`
- **Customer Account**: `rahul@example.com` / `Password123!`
- **Sample Coupons**: `WELCOME20`, `SAVE100`, `FRESH10`
- **Serviceable Demo PIN Codes**: `560001`, `560034`, `560038`, `560047`, `560071`, `560095`, `400001`, `110001`

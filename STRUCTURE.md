# OliveCris — Skincare & Hair Care

Complete, production-ready single-brand e-commerce platform built with **React + Vite + Tailwind CSS**, **Node.js + Express.js**, **MySQL**, and **Razorpay**.

## Project Folder Structure

```text
Skincare_Website/
├── frontend/                     # React + Vite + Tailwind CSS storefront & admin UI
│   ├── public/
│   │   ├── images/               # Brand hero, collection & product imagery
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/                  # Axios instance & typed API modules
│   │   ├── components/
│   │   │   ├── admin/            # Admin layout & reusable admin components
│   │   │   ├── common/           # Logo, buttons, modals, loaders, badges
│   │   │   ├── layout/           # AnnouncementBar, Navbar, Footer
│   │   │   └── product/          # ProductCard, QuickView, Gallery, Reviews
│   │   ├── context/              # AuthContext, CartContext, WishlistContext, ToastContext
│   │   ├── pages/
│   │   │   ├── admin/            # AdminLogin, Dashboard, Products, Categories, Orders, Customers, Banners, Reports, Settings
│   │   │   ├── auth/             # Login, Register
│   │   │   ├── customer/         # Account, Orders, OrderTracking, Wishlist
│   │   │   ├── info/             # About, Contact, FAQ, Policies
│   │   │   └── shop/             # Home, Shop, ProductDetails, Cart, Checkout, OrderSuccess, OrderFailure
│   │   ├── utils/                # Currency formatting, validators, helpers
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/                      # Node.js + Express REST API
│   ├── src/
│   │   ├── config/               # db.js, env.js, razorpay.js, storage.js
│   │   ├── controllers/          # auth, product, category, cart, wishlist, address, order, payment, admin, banner, review
│   │   ├── db/                   # schema runner, seedAdmin.js, seedSampleData.js
│   │   ├── middleware/           # auth.js, errorHandler.js, rateLimiter.js, upload.js, validate.js
│   │   ├── models/               # SQL query repositories per table
│   │   ├── routes/               # Express route definitions
│   │   ├── services/             # razorpayService.js, orderService.js, analyticsService.js
│   │   ├── utils/                # ApiError.js, asyncHandler.js, jwt.js, slugify.js
│   │   ├── validators/           # express-validator schemas
│   │   ├── app.js                # Express app setup (CORS, Helmet, cookies, routes)
│   │   └── server.js             # Entry point
│   ├── uploads/                  # Local product/banner image uploads (gitignored)
│   ├── tests/                    # Automated API & security tests
│   ├── .env.example
│   └── package.json
├── database/
│   ├── schema.sql                # Complete MySQL relational schema (13 tables)
│   └── migrations/
│       └── 001_initial_schema.sql
├── docs/
│   ├── API.md                    # Complete REST API documentation
│   └── HOSTINGER_DEPLOYMENT.md   # Step-by-step Hostinger deployment guide
└── README.md
```

# OliveCris — Skincare & Hair Care (*Nature Meets Luxury*)

A complete, production-ready single-brand luxury e-commerce platform for **OliveCris** built with **React + Vite + Tailwind CSS**, **Node.js + Express**, **MySQL**, and **Razorpay**.

## Key Features
- **Single-Brand Architecture**: One Owner/Admin manages catalog, inventory, banners, orders, and analytics; many customers browse, save wishlists, and purchase.
- **Luxury Storefront**: Ivory White, Champagne Gold, Olive Green, and Soft Beige aesthetic with responsive navigation, editorial homepage, 9 product categories, product detail galleries, reviews, cart, wishlist, checkout, and order tracking.
- **Owner Admin Dashboard**: Dedicated `/admin/login`, revenue & order analytics with date filters, full product CRUD with multi-image upload, category management, order fulfillment statuses, customer directory, banner manager, and sales reports.
- **Secure Payments & Auth**: bcrypt password hashing, JWT in HTTP-only cookies, Helmet security headers, rate limiting, input validation, and server-side Razorpay HMAC-SHA256 payment & webhook verification.

## Quick Start (Local Development)

### 1. Database Setup
Ensure MySQL 8.0+ is running locally, then run:
```bash
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env
# Edit .env with your MySQL credentials, JWT_SECRET, and Razorpay test keys
npm install
npm run seed:admin
npm run seed:sample
npm run dev
```
The API server starts on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
The storefront opens on `http://localhost:5173`.

### 4. Testing
Run backend unit & signature-verification tests:
```bash
cd backend
npm test
```
Build the frontend for production:
```bash
cd frontend
npm run build
```

## Documentation
- [Project Folder Structure](STRUCTURE.md)
- [REST API Documentation](docs/API.md)
- [Hostinger Deployment Guide](docs/HOSTINGER_DEPLOYMENT.md)

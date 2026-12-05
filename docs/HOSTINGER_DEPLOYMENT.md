# Hostinger Deployment Guide — OliveCris

This guide covers deploying **OliveCris** (React + Vite frontend, Node.js + Express backend, MySQL database, Razorpay) on **Hostinger** (Cloud / Business Web Hosting with Node.js, or Hostinger VPS).

## 1. MySQL Database Setup (Hostinger hPanel)
1. Log in to Hostinger **hPanel** → **Databases** → **Management**.
2. Create a new MySQL database (e.g., `u123456_olivecris`) and database user with a strong password.
3. Open **phpMyAdmin** for that database and import `database/schema.sql` (remove or adjust the `CREATE DATABASE` / `USE` lines if hPanel restricts database creation in SQL).

## 2. Backend Deployment (Node.js App)
1. Upload the `backend/` folder to your Hostinger Node.js app directory (or clone from Git).
2. Copy `backend/.env.example` to `backend/.env` and configure production values:
   - `NODE_ENV=production`
   - `PORT=5000` (or the port assigned by Hostinger)
   - `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` from step 1
   - `JWT_SECRET` (generate with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`)
   - `COOKIE_SECURE=true`, `COOKIE_SAME_SITE=lax` (or `none` if frontend & API are on different subdomains over HTTPS)
   - `FRONTEND_URL=https://olivecris.com`
   - `PUBLIC_API_URL=https://api.olivecris.com`
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
3. Install dependencies & seed the single owner admin account:
   ```bash
   npm install --production
   npm run seed:admin
   # Optional: seed initial categories & sample products
   npm run seed:sample
   ```
4. Start the backend with PM2 (VPS) or Hostinger's Node.js Application Manager (`src/server.js`).

## 3. Frontend Build & Deployment
1. In `frontend/`, create `.env` from `.env.example`:
   ```env
   VITE_API_BASE_URL=https://api.olivecris.com/api
   VITE_RAZORPAY_KEY_ID=rzp_live_your_key_id
   VITE_BRAND_NAME=OliveCris
   ```
2. Build static production assets:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
3. Upload the contents of `frontend/dist/` to `public_html/` on Hostinger.
4. Add `.htaccess` inside `public_html/` so React Router client-side routes work on refresh:
   ```apache
   <IfModule mod_rewrite.c>
     RewriteEngine On
     RewriteBase /
     RewriteRule ^index\.html$ - [L]
     RewriteCond %{REQUEST_FILENAME} !-f
     RewriteCond %{REQUEST_FILENAME} !-d
     RewriteRule . /index.html [L]
   </IfModule>
   ```

## 4. Razorpay Live Mode & Webhook
1. In Razorpay Dashboard → **Settings → Webhooks**, add:
   - URL: `https://api.olivecris.com/api/payments/webhook`
   - Secret: matches `RAZORPAY_WEBHOOK_SECRET` in `backend/.env`
   - Events: `payment.captured`, `payment.failed`, `order.paid`
2. Switch `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` from `rzp_test_...` to `rzp_live_...` when ready for live transactions.

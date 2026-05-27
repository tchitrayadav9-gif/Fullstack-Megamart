# MegaMart – Smart Multi-Category E-commerce Platform

A full-stack, production-ready E-commerce website inspired by the styling guidelines of Apple and Amazon. It features a complete multi-category product catalog, shopping cart, wishlist, multi-role checkout dashboards, JWT authentication, and a fully functional sandboxed payment flow.

---

## 🚀 Key Features

* **Multi-Category Catalog**: Seeds 10 categories (Electronics, Fashion, Grocery, Books, Home, Automotive, etc.) with real high-resolution Unsplash photo URLs.
* **Smart Search & Filters**: Multi-faceted sidebar searching (categories, price sliders, rating levels, sorting, brand filters).
* **Shopping Cart & Wishlist**: Dynamic subtotal computations, sales tax calculations, flat shipping rules, and promo coupon codes (`MEGAMART10` for 10% off).
* **Multi-Role Dashboards**:
  * **Customer Portal**: Track orders, save shipping address details, review listings.
  * **Seller Workspace**: Inventory catalog moderation, price adjustments, dispatch order updates.
  * **Admin Console**: Moderate registries, review total platform performance sales metrics.
* **Simulated Checkout Gateway**: End-to-end checkout stepper linked to sandboxed Stripe/Razorpay mock payment verification panels.
* **Light / Dark Mode**: Premium glassmorphic cards, custom typography (Inter), and hover transition effects.
* **MongoDB & JSON Database Fallback**: Auto-detects local JSON database fallback (`db.json`) if MongoDB credentials are not provided, allowing it to work offline out-of-the-box.

---

## 🛠️ Tech Stack

* **Frontend**: React.js, TypeScript, Tailwind CSS, Redux Toolkit, Axios, Lucide Icons, Vite
* **Backend**: Node.js, Express.js, TypeScript, REST APIs, JWT Auth, bcryptjs
* **Database**: MongoDB Atlas / Mongoose (with local file `db.json` fallback)

---

## 🔑 Pre-Configured Capstone Test Accounts

Log in directly using these pre-seeded profiles:

| Account Type | Email | Password |
|---|---|---|
| **System Admin** | `admin@megamart.com` | `password123` |
| **Verified Seller** | `seller@megamart.com` | `password123` |
| **Regular Customer** | `customer@megamart.com` | `password123` |

---

## ⚙️ Installation & Running Guide

### 1. Backend Server Setup
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. (Optional) Set up your `MONGODB_URI` inside `server/.env`. If left blank, the server will automatically fall back to writing to local file `server/db.json`.
4. Seed the database with the mock inventory and accounts:
   ```bash
   npm run seed
   ```
5. Start the Express backend:
   ```bash
   npm run dev
   ```
   *The API server starts on [http://localhost:5000](http://localhost:5000).*

### 2. Frontend Client Setup
1. Navigate to the client folder in a new terminal:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The client application starts on [http://localhost:3000](http://localhost:3000).*

# ShopKart Backend (Node.js + Express + XAMPP MySQL)

REST API backend for the ShopKart frontend running on port `5000` with MySQL (XAMPP).

## Prerequisites

- **Node.js** (v18+ recommended)
- **XAMPP** with **MySQL** (and optionally Apache for phpMyAdmin)

## Setup & Run

1. **Start MySQL in XAMPP Control Panel**
   - Open XAMPP Control Panel and click **Start** next to **MySQL** (default port `3306`, user `root`, empty password).

2. **Install dependencies** (already installed if `node_modules` exists):
   ```powershell
   cd backend
   npm.cmd install
   ```

3. **Configure environment** (optional):
   - Default credentials in `backend/.env` match standard XAMPP:
     - `DB_HOST=localhost`
     - `DB_PORT=3306`
     - `DB_USER=root`
     - `DB_PASSWORD=`
     - `DB_NAME=shopkart_db`
     - `PORT=5000`

4. **Initialize & seed the database** (also runs automatically when the server starts):
   ```powershell
   npm.cmd run db:init
   ```
   > Alternatively, you can import `backend/database/schema.sql` in phpMyAdmin (`http://localhost/phpmyadmin`).

5. **Start the backend server**:
   ```powershell
   npm.cmd run dev
   ```
   Or for production mode:
   ```powershell
   npm.cmd start
   ```

6. **Demo Login Account** (seeded automatically):
   - Email: `demo@shopkart.com`
   - Password: `password123`

## API Endpoints

- `GET /api/health` — Server and MySQL connection check
- `POST /api/auth/register` — Create user account
- `POST /api/auth/login` — Sign in and receive JWT token
- `GET /api/auth/me` — Verify token and return current user profile
- `GET /api/products?category=&search=` — List/filter products
- `GET /api/products/categories` — List category counts
- `GET /api/products/:id` — Product details
- `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id` — Product CRUD
- `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:id`, `DELETE /api/cart/:id`, `DELETE /api/cart` — Shopping cart
- `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders`, `POST /api/orders/:id/cancel` — Orders
- `GET /api/orders/returns/all`, `POST /api/orders/returns` — Returns & refunds
- `GET /api/amazon/status`, `GET /api/amazon/search`, `GET /api/amazon/deals`, `GET /api/amazon/product/:asin`, `POST /api/amazon/import` — Amazon catalog hub

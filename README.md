# 🛍️ ShopAdmin — MERN E-Commerce Admin Dashboard

## Project Structure

```
AI-Ecommerce Admin/
├── backend/          # Node.js + Express API
│   ├── config/db.js
│   ├── middleware/authMiddleware.js
│   ├── models/       # User, Product, Order, Customer
│   ├── routes/       # auth, orders, products, customers, dashboard
│   ├── .env          # ← MongoDB URI + JWT Secret
│   ├── seed.js       # Database seeder
│   └── server.js     # Entry point (port 5000)
│
└── frontend/         # React + Tailwind CSS
    └── src/
        ├── components/   # Sidebar, Navbar, Modal, SharedUI
        ├── context/      # AuthContext (JWT)
        ├── layouts/      # MainLayout
        ├── pages/        # Dashboard, Orders, Products, Customers
        └── services/     # Axios API instance
```

---

## 🚀 Getting Started

### Step 1: Fix MongoDB Connection

Edit `backend/.env`:

```env
# Option A: MongoDB Atlas (cloud)
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shopadmin?retryWrites=true&w=majority

# Option B: Local MongoDB
MONGO_URI=mongodb://localhost:27017/shopadmin

JWT_SECRET=shopadmin_super_secret_jwt_key_2024
PORT=5000
```

> **If using MongoDB Atlas**, make sure to:
> 1. Whitelist your IP in Atlas → Network Access
> 2. Ensure your cluster is not paused (Atlas pauses free clusters after 60 days of inactivity)
> 3. Use the correct username/password

### Step 2: Seed the Database

```bash
cd backend
npm run seed
```

This creates:
- 1 admin user (admin@shop.com / admin123)
- 5 sample products with images
- 6 sample customers
- 8 sample orders

### Step 3: Start Backend (Terminal 1)

```bash
cd backend
npm run dev
# Server runs at http://localhost:5000
```

### Step 4: Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
# App runs at http://localhost:5173
```

---

## 🔐 Login Credentials

| Field    | Value            |
|----------|------------------|
| Email    | admin@shop.com   |
| Password | admin123         |

---

## 📡 API Endpoints

| Method | Endpoint               | Description         |
|--------|------------------------|---------------------|
| POST   | /api/auth/login        | Admin login         |
| GET    | /api/dashboard/stats   | Dashboard overview  |
| GET    | /api/orders            | List orders         |
| POST   | /api/orders            | Create order        |
| PUT    | /api/orders/:id        | Update order        |
| DELETE | /api/orders/:id        | Delete order        |
| GET    | /api/products          | List products       |
| POST   | /api/products          | Create product      |
| PUT    | /api/products/:id      | Update product      |
| DELETE | /api/products/:id      | Delete product      |
| GET    | /api/customers         | List customers      |
| POST   | /api/customers         | Create customer     |
| PUT    | /api/customers/:id     | Update customer     |
| DELETE | /api/customers/:id     | Delete customer     |

---

## ⚠️ Common Issues

### `querySrv ECONNREFUSED` (MongoDB Atlas)
Your Atlas cluster is likely:
1. **Paused** → Log into [atlas.mongodb.com](https://cloud.mongodb.com), resume the cluster
2. **IP not whitelisted** → Go to Network Access, add `0.0.0.0/0` (allow all) for testing
3. **Wrong credentials** → Double check username/password in the connection string

### Frontend can't reach backend
The Vite dev server proxies `/api/*` to `http://localhost:5000`. Ensure backend is running.

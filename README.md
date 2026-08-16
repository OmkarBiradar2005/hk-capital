# HK Capital Premium Clothing — Full-Stack E-Commerce Platform

A production-ready clothing and footwear e-commerce website built with React, Node.js, MongoDB, and WhatsApp-based ordering.

## ✨ Features

- **Customer Website** — Premium product browsing, search, filtering
- **Product Variants** — Size + Color combinations with individual stock management
- **WhatsApp Ordering** — Direct ordering via pre-filled WhatsApp messages
- **Shopping Cart** — Guest (localStorage) + Authenticated (MongoDB) cart
- **Wishlist** — Save products for later
- **Customer Authentication** — JWT-based login/register
- **Product Reviews** — 5-star ratings with admin moderation
- **Admin Dashboard** — Full product/category/order/customer management
- **Cloudinary Images** — Multiple product images with upload/delete/reorder
- **SEO-friendly URLs** — Product slugs like `/product/mens-premium-black-tshirt`
- **Responsive** — Mobile-first, works on all screen sizes

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB (Atlas) |
| Auth | JWT + bcryptjs |
| Images | Cloudinary |
| Ordering | WhatsApp |
| Deployment | Vercel (frontend) + Render (backend) |

## 📁 Project Structure

```
hk_brand/
├── client/          # React + Vite frontend
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       └── utils/
└── server/          # Node.js + Express backend
    ├── models/
    ├── routes/
    ├── middleware/
    └── utils/
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (for Phase 8)

### 1. Clone and Install

```bash
git clone https://github.com/yourusername/hk-capital.git
cd hk-capital

# Install server dependencies
cd server && npm install

# Install client dependencies
cd ../client && npm install
```

### 2. Configure Environment Variables

**Server** — Copy `server/.env.example` to `server/.env` and fill in:
```env
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_secret
CLIENT_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
ADMIN_EMAIL=admin@hkcapital.com
ADMIN_PASSWORD=YourSecurePassword
```

**Client** — Copy `client/.env.example` to `client/.env` and fill in:
```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_WHATSAPP_NUMBER=919876543210
VITE_SITE_URL=http://localhost:5173
```

### 3. Seed the Database

```bash
cd server
npm run seed
```

This creates:
- Admin user (from env vars)
- All categories (men's/women's clothing + shoes)
- 40 demo products

### 4. Run in Development

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend
cd client && npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

## 🔑 Default Admin Credentials

```
Email: admin@hkcapital.com
Password: Admin@123
```
**Change these immediately in production!**

## 🌐 Deployment

### Frontend → Vercel
1. Push to GitHub
2. Import repo to Vercel
3. Set environment variables:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com/api`
   - `VITE_WHATSAPP_NUMBER=91XXXXXXXXXX`
   - `VITE_SITE_URL=https://your-domain.com`

### Backend → Render
1. Create new Web Service on Render
2. Set environment variables (same as server/.env)
3. Build command: `npm install`
4. Start command: `npm start`

### Database → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Get connection string
3. Set as `MONGODB_URI` in server environment

## 📱 WhatsApp Ordering

The `VITE_WHATSAPP_NUMBER` must be in international format **without** spaces, hyphens, or `+`:

```
India +91 98765 43210  →  919876543210
```

## API Endpoints

```
GET  /api/health
POST /api/auth/register
POST /api/auth/login
GET  /api/products
GET  /api/products/:slug
GET  /api/categories
GET  /api/cart
POST /api/cart
GET  /api/wishlist
POST /api/orders
GET  /api/admin/dashboard
```

## License

© 2025 HK Capital Premium Clothing. All rights reserved.

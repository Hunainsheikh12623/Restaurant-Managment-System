# 🍽️ Restaurant Management System

A full-stack, real-time restaurant management platform built with the **MERN stack** (MongoDB, Express, React, Node.js) and **Socket.IO**. The system is split into three cooperating pieces: a **customer-facing ordering app** (accessed via QR code at the table), an **admin dashboard** for staff to manage orders, tables, billing, and menus, and a **Node/Express backend API** that powers both.

Orders placed by a customer appear on the admin dashboard instantly (no refresh needed) thanks to WebSocket-based real-time updates, and customers can track their order status live from "Pending" all the way to "Served."

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Screenshots](#-screenshots)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [Folder Structure](#-folder-structure)
- [Database Models](#-database-models)
- [API Reference](#-api-reference)
- [Real-Time Events (Socket.IO)](#-real-time-events-socketio)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup](#2-backend-setup)
  - [3. Customer App Setup](#3-customer-app-setup)
  - [4. Admin Dashboard Setup](#4-admin-dashboard-setup)
  - [5. Seed the Menu Database](#5-seed-the-menu-database)
- [Environment Variables](#-environment-variables)
- [Usage Flow](#-usage-flow)
- [Available Scripts](#-available-scripts)
- [Roadmap / Ideas for Improvement](#-roadmap--ideas-for-improvement)
- [License](#-license)

---

## 📖 Overview

This project digitizes the dine-in restaurant experience end-to-end:

1. A customer scans a **QR code on their table**, which opens the customer web app pre-loaded with their table number.
2. They browse the menu by category, add items to a cart, and place an order.
3. The order instantly appears on the **admin dashboard** — no polling, no refresh — via Socket.IO.
4. Kitchen/floor staff update the order status (`pending → preparing → ready → served`) from the dashboard, and the customer sees these updates live on their **order tracking** page.
4. Once the customer is done, staff generate a **bill**, process payment (cash, card, EasyPaisa, JazzCash, or bank transfer), and the table is automatically freed for the next guest.
5. All completed transactions feed into a **revenue/analytics** module for daily/monthly reporting and best-seller insights.

---

## ✨ Key Features

### Customer App
- 📱 QR-code based table identification (table number passed via URL param, persisted in `localStorage`)
- 🍔 Browse menu items by category with a responsive, mobile-first UI
- 🛒 Persistent shopping cart (auto-expires after 2 hours) with quantity controls (max 20 per item, 30 unique items)
- ✅ One-tap order placement
- 📡 Live order tracking screen showing real-time status updates (Pending → Preparing → Ready → Served)

### Admin Dashboard
- 📊 **Dashboard** — at-a-glance overview of live restaurant activity
- 🧾 **Orders Management** — view incoming orders in real time and update their status
- 🍽️ **Table Management** — track which tables are occupied/free, bulk-create tables, and manually free a table
- 💳 **Billing** — generate bills per table/order, apply tax & service charge, and record payments across multiple payment methods
- 📋 **Menu Management** — full CRUD for menu items and categories
- 📈 **Analytics** — daily/monthly revenue, best-selling items, and table performance reports
- 🔔 Real-time notifications for new orders and payment confirmations via Socket.IO

### Backend API
- 🔐 RESTful API built with Express 5
- 🗄️ MongoDB + Mongoose models with indexes for fast querying
- 🔌 Socket.IO server for pushing real-time events to connected clients
- 🌱 Database seeder script with a ready-made restaurant menu (Breakfast, Fast Food, Main Course, Biryani & Rice, BBQ/Grills, Beverages, Desserts)

---

## 🖼️ Screenshots

### Customer App

| Menu | Order Placed |
|---|---|
| ![Customer Menu](images/customer-menu.png) | ![Order Placed](images/customer-order-placed.png) |

| Order Being Prepared | Order Received |
|---|---|
| ![Order Being Prepared](images/customer-order-being-prepared.png) | ![Order Received](images/customer-track-order-received.png) |

| Order Ready to be Served | Order Served |
|---|---|
| ![Order Ready](images/customer-track-order-ready.png) | ![Order Served](images/customer-track-order-served.png) |

### Admin Dashboard

**Main Dashboard**

![Admin Dashboard](images/admin-dashboard.png)

**Analytics**

![Admin Dashboard Analytics](images/admin-dashboard-analytics.png)

**Table Management**

![Admin Dashboard Tables](images/admin-dashboard-tables.png)

**Orders — Pending / Ready / Served**

| Pending Orders | Order Ready | Order Served |
|---|---|---|
| ![Orders Pending](images/admin-dashboard-orders-pending.png) | ![Order Ready](images/admin-dashboard-order-ready.png) | ![Order Served](images/admin-dashboard-order-served.png) |

**Billing**

| Billing Overview | Process Payment | Payment Successful |
|---|---|---|
| ![Billing](images/admin-dashboard-billing.png) | ![Process Payment](images/admin-dashboard-billing-process-payment.png) | ![Payment Successful](images/admin-dashboard-billing-payment-success.png) |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend (Customer App & Admin Dashboard) | React 19, Vite 7, React Router 7, Tailwind CSS 3 |
| Charts / Data Viz | Recharts |
| Icons | lucide-react |
| HTTP Client | Axios |
| Real-time Communication | Socket.IO (server + client) |
| Backend | Node.js, Express 5 |
| Database | MongoDB with Mongoose ODM |
| Dev Tooling | ESLint, Nodemon, PostCSS, Autoprefixer |

---

## 🏗️ Project Architecture

```
┌────────────────────┐        REST API        ┌──────────────────────┐
│   Customer App      │◄──────────────────────►│                       │
│ (React + Vite)      │                        │                       │
│ localhost:5173       │  Socket.IO (real-time) │   Backend API         │
└────────────────────┘◄──────────────────────►│  (Express + Socket.IO)│
                                                │  localhost:5000       │
┌────────────────────┐        REST API        │                       │
│  Admin Dashboard     │◄──────────────────────►│                       │
│ (React + Vite)       │                        └──────────┬────────────┘
│ localhost:5174        │  Socket.IO (real-time)             │
└────────────────────┘◄──────────────────────────────────┘             │
                                                              ▼
                                                     ┌──────────────────┐
                                                     │   MongoDB          │
                                                     │ (Menu, Orders,      │
                                                     │  Bills, Tables,      │
                                                     │  Revenue, Category)  │
                                                     └──────────────────┘
```

- The **customer app** and **admin dashboard** are two independent Vite projects, each with their own `package.json`, deployable separately.
- Both apps talk to the same **Express backend**, which exposes REST endpoints under `/api/*` and a Socket.IO server for push notifications.
- **MongoDB** is the single source of truth, accessed exclusively through the backend via Mongoose models.

---

## 📁 Folder Structure

```
Restaurant-Management-System/
├── backend/
│   ├── models/
│   │   ├── Bill.js              # Bill schema (items, tax, payment status/method)
│   │   ├── CategoryModel.js     # Menu category schema
│   │   ├── Menu.js              # Menu item schema
│   │   ├── Order.js             # Order schema with status lifecycle
│   │   ├── Revenue.js           # Revenue record schema (for analytics)
│   │   └── Table.js             # Table occupancy schema
│   ├── routes/
│   │   ├── billRoutes.js        # Bill generation & payment endpoints
│   │   ├── categoryRoutes.js    # Category CRUD
│   │   ├── menuRoutes.js        # Menu item CRUD
│   │   ├── orderRoutes.js       # Order lifecycle endpoints
│   │   ├── revenueRoutes.js     # Revenue & analytics endpoints
│   │   └── tableRoutes.js       # Table CRUD & status endpoints
│   ├── seeder.js                # Seeds MongoDB with categories & menu items
│   ├── server.js                # Express + Socket.IO entry point
│   └── package.json
│
├── frontend/
│   ├── customer-app/            # Customer-facing ordering PWA
│   │   ├── src/
│   │   │   ├── pages/
│   │   │   │   ├── MenuPage.jsx
│   │   │   │   ├── CartPage.jsx
│   │   │   │   ├── OrderConfirmation.jsx
│   │   │   │   └── OrderTracking.jsx
│   │   │   ├── services/
│   │   │   │   ├── api.js       # Axios instance
│   │   │   │   └── socket.js    # Socket.IO client
│   │   │   ├── App.jsx          # Routing & cart/table state
│   │   │   └── main.jsx
│   │   └── package.json
│   │
│   └── admin-dashboard/         # Staff/admin management console
│       ├── src/
│       │   ├── pages/
│       │   │   ├── Dashboard.jsx
│       │   │   ├── OrdersManagement.jsx
│       │   │   ├── TableManagement.jsx
│       │   │   ├── BillingPage.jsx
│       │   │   ├── MenuManagement.jsx
│       │   │   └── Analytics.jsx
│       │   ├── components/
│       │   │   └── Layout.jsx   # Sidebar/nav layout wrapper
│       │   ├── services/
│       │   │   ├── api.js
│       │   │   └── socket.js
│       │   ├── App.jsx          # Routing
│       │   └── main.jsx
│       └── package.json
│
├── images/                      # Screenshots used in this README
└── README.md
```

---

## 🗄️ Database Models

| Model | Purpose | Notable Fields |
|---|---|---|
| **Menu** | A single menu item | `name`, `price`, `category`, `image` |
| **Category** | Menu category (e.g. Beverages) | `name` (unique) |
| **Order** | A customer order tied to a table | `tableNumber`, `items[]`, `subtotal`, `status` (`pending`\|`preparing`\|`ready`\|`served`), `archived` |
| **Table** | Physical table state | `tableNumber` (unique), `isOccupied`, `currentOrderId` |
| **Bill** | Generated bill for an order/table | `orderId`, `tableNumber`, `items[]`, `subtotal`, `tax`, `serviceCharge`, `total`, `paymentStatus` (`unpaid`\|`paid`), `paymentMethod` (`cash`\|`card`\|`easypaisa`\|`jazzcash`\|`bank_transfer`), `paidAt` |
| **Revenue** | Historical revenue record created after a bill is paid | `date`, `orderId`, `billId`, `tableNumber`, `items[]`, `subtotal`, `tax`, `serviceCharge`, `total`, `paymentMethod` |

All models use Mongoose `timestamps: true` and have indexes on frequently-queried fields (status, table number, date, etc.) for performance.

The `Order` model also includes:
- A virtual `age` property (time since order creation)
- An `isStale()` helper method to flag orders older than 2 hours

---

## 🔌 API Reference

Base URL: `http://localhost:5000/api`

### Menu — `/menu`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/menu` | Get all menu items |
| POST | `/menu` | Create a new menu item |
| PUT | `/menu/:id` | Update a menu item |
| DELETE | `/menu/:id` | Delete a menu item |

### Categories — `/categories`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | Get all categories |
| POST | `/categories` | Create a category |
| DELETE | `/categories/:id` | Delete a category |

### Orders — `/orders`
| Method | Endpoint | Description |
|---|---|---|
| POST | `/orders` | Place a new order |
| GET | `/orders` | Get all active orders |
| GET | `/orders/table/:tableNumber` | Get orders for a specific table |
| GET | `/orders/:id` | Get a single order |
| PATCH | `/orders/:id/status` | Update order status (pending/preparing/ready/served) |
| PATCH | `/orders/:id/archive` | Archive an order |
| GET | `/orders/archived/all` | Get all archived orders |
| DELETE | `/orders` | Delete orders |

### Bills — `/bills`
| Method | Endpoint | Description |
|---|---|---|
| POST | `/bills/generate/:orderId` | Generate a bill for a specific order |
| POST | `/bills/generate/table/:tableNumber` | Generate a consolidated bill for a table |
| GET | `/bills/table/:tableNumber` | Get bill(s) for a table |
| POST | `/bills/pay/:billId` | Mark a bill as paid & record payment method |
| GET | `/bills` | Get all bills |
| GET | `/bills/:id` | Get a single bill |
| DELETE | `/bills` | Delete bills |

### Tables — `/tables`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/tables` | Get all tables |
| GET | `/tables/:tableNumber` | Get a single table |
| POST | `/tables` | Create a table |
| POST | `/tables/bulk` | Bulk-create multiple tables |
| PATCH | `/tables/:tableNumber/free` | Mark a table as free/unoccupied |
| PATCH | `/tables/:id/status` | Update table occupancy status |
| DELETE | `/tables/:id` | Delete a table |
| DELETE | `/tables` | Delete all tables |

### Revenue / Analytics — `/revenue`
| Method | Endpoint | Description |
|---|---|---|
| GET | `/revenue` | Get all revenue records |
| GET | `/revenue/daily/:date` | Get revenue for a specific day (`YYYY-MM-DD`) |
| GET | `/revenue/monthly/:year/:month` | Get revenue for a specific month |
| GET | `/revenue/best-sellers` | Get best-selling menu items |
| GET | `/revenue/table-performance` | Get per-table revenue performance |
| DELETE | `/revenue` | Delete revenue records |

---

## ⚡ Real-Time Events (Socket.IO)

The backend runs a Socket.IO server alongside the Express app (`server.js`) so both the customer app and admin dashboard can subscribe to live updates without polling.

| Event | Emitted When | Consumed By |
|---|---|---|
| `new-order` | A customer places a new order | Admin Dashboard (Orders Management) |
| `order-updated` | Order status changes (e.g. preparing → ready) | Customer App (Order Tracking) & Admin Dashboard |
| `payment-success` | A bill is successfully paid | Admin Dashboard (Billing) |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ and npm
- [MongoDB](https://www.mongodb.com/) (local install or a hosted instance like MongoDB Atlas)

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/Restaurant-Managment-System.git
cd Restaurant-Managment-System
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (see [Environment Variables](#-environment-variables)), then start the server:
```bash
npm run dev
```
The API will be running at `http://localhost:5000`.

### 3. Customer App Setup
```bash
cd frontend/customer-app
npm install
npm run dev
```
The customer app will be available at `http://localhost:5173` (default Vite port). Access it with a table number query param, e.g.:
```
http://localhost:5173/?table=4
```

### 4. Admin Dashboard Setup
```bash
cd frontend/admin-dashboard
npm install
npm run dev
```
The dashboard will be available at `http://localhost:5174` (or the next available Vite port).

### 5. Seed the Menu Database
From the `backend/` folder, run the seeder to populate MongoDB with sample categories and menu items (Breakfast, Fast Food, Main Course, Biryani & Rice, BBQ/Grills, Beverages, Desserts — 60+ items):
```bash
cd backend
node seeder.js
```
> ⚠️ This clears any existing `Category` and `Menu` collections before importing.

---

## 🔑 Environment Variables

Each app reads its configuration from a local `.env` file (not committed to source control). Create the following files:

**`backend/.env`**
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

**`frontend/customer-app/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=Restaurant Customer App
```

**`frontend/admin-dashboard/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=Restaurant Admin Dashboard
```

For production deployments, create matching `.env.production` files pointing at your deployed backend URL.

---

## 🔄 Usage Flow

1. **Setup**: Staff create tables via the admin dashboard (`Table Management`) and print/place a QR code on each table linking to `https://your-customer-app-url/?table=<tableNumber>`.
2. **Ordering**: A customer scans the QR code, browses the menu by category, adds items to their cart, and places the order.
3. **Kitchen workflow**: The order appears instantly on the admin dashboard's `Orders Management` page. Staff progress it through `pending → preparing → ready → served`.
4. **Live tracking**: The customer watches their order status update in real time on the tracking page.
5. **Billing**: Once the customer is ready to pay, staff generate a bill from the `Billing` page (tax + service charge auto-calculated), select a payment method, and confirm payment.
6. **Table turnover**: The table is automatically freed and ready for the next guest.
7. **Analytics**: Completed transactions roll up into the `Analytics` page for daily/monthly revenue, best-sellers, and table performance insights.

---

## 📜 Available Scripts

**Backend** (`backend/package.json`)
| Script | Description |
|---|---|
| `npm run dev` | Start the backend with Nodemon (auto-restart on changes) |
| `node seeder.js` | Seed the database with sample menu data |

**Frontend (both `customer-app` and `admin-dashboard`)**
| Script | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

---

## 🗺️ Roadmap / Ideas for Improvement

- 🔐 Add authentication/authorization for the admin dashboard
- 🖼️ Menu item image upload support (the `Menu` model already has an optional `image` field)
- 🧾 PDF/print-friendly bill generation
- 📱 PWA install support for the customer app
- 🌐 Multi-language support
- 🐳 Dockerize the full stack for one-command local setup

---

## 📄 License

This project currently does not specify a license. Add a `LICENSE` file to define usage terms (MIT is a common choice for open-source projects like this).

---

*Built with ❤️ using the MERN stack + Socket.IO.*

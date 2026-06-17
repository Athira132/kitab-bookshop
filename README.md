# Kitab — Bookshop Management System

A full-stack MERN application for managing a bookshop's inventory, orders, billing, and customers, with a customer-facing storefront and a staff admin portal.

## Features

- **Customer storefront** — browse books with cover images, add to cart, place an order to pay/collect at the counter
- **Staff portal** (authenticated) — dashboard with live stats, inventory management with CSV bulk import, order tracking with a pickup/payment workflow, assisted billing for in-person customers, and customer directory
- **Stock management** — stock is reserved at checkout and only decremented once staff confirms the order is collected and paid

## Tech stack

- **Frontend:** React, React Router, Axios, Vite
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB

## Project structure

```
bookshop/
├── client/          React frontend
└── server/          Express + MongoDB backend
```

## Getting started

### Prerequisites
- Node.js (v18+)
- MongoDB running locally or a connection string

### Backend setup
```bash
cd server
npm install
cp .env.example .env   # then fill in your own values
npm run dev
```

### Frontend setup
```bash
cd client
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`, the backend on `http://localhost:5000`.

### Environment variables (server/.env)

| Variable | Description |
|---|---|
| `PORT` | Port for the Express server |
| `MONGO_URI` | MongoDB connection string |
| `STAFF_USERNAME` | Shared staff portal login ID |
| `STAFF_PASSWORD` | Shared staff portal password |
| `AUTH_SECRET` | Secret used to sign staff session tokens |

## License

This project is for personal/portfolio use.

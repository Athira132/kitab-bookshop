# PageTurn — Bookshop Management System
## MERN Stack — Step by Step Guide

---

## STEP 1 — Prerequisites

Install these before starting:
- Node.js (v18+): https://nodejs.org
- MongoDB Community: https://www.mongodb.com/try/download/community
- Git: https://git-scm.com

---

## STEP 2 — Project Structure

```
bookshop/
├── server/                  ← Node.js + Express backend
│   ├── models/
│   │   ├── Book.js
│   │   ├── Customer.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── books.js
│   │   ├── customers.js
│   │   └── orders.js
│   ├── controllers/
│   │   ├── bookController.js
│   │   ├── customerController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── .env
│   └── index.js
│
└── client/                  ← React frontend
    └── src/
        ├── components/
        │   ├── Sidebar.jsx
        │   ├── Topbar.jsx
        │   └── shared/
        │       ├── Badge.jsx
        │       └── StatCard.jsx
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Inventory.jsx
        │   ├── Orders.jsx
        │   ├── Billing.jsx
        │   └── Customers.jsx
        ├── services/
        │   ├── bookService.js
        │   ├── customerService.js
        │   └── orderService.js
        ├── context/
        │   └── AppContext.jsx
        └── App.jsx
```

---

## STEP 3 — Initialize Projects

### Backend
```bash
mkdir bookshop && cd bookshop
mkdir server && cd server
npm init -y
npm install express mongoose dotenv cors morgan multer
npm install --save-dev nodemon
cd ..
```

### Frontend
```bash
npm create vite@latest client -- --template react
cd client
npm install
npm install axios react-router-dom
cd ..
```

---

## STEP 4 — Run Both Servers

### Terminal 1 (backend):
```bash
cd server && npm run dev
```

### Terminal 2 (frontend):
```bash
cd client && npm run dev
```

Backend runs on: http://localhost:5000
Frontend runs on: http://localhost:5173

---

## API Endpoints Reference

### Books
| Method | Endpoint            | Description         |
|--------|---------------------|---------------------|
| GET    | /api/books          | Get all books       |
| GET    | /api/books/:id      | Get one book        |
| POST   | /api/books          | Add new book        |
| PUT    | /api/books/:id      | Update book         |
| DELETE | /api/books/:id      | Delete book         |

### Customers
| Method | Endpoint              | Description           |
|--------|-----------------------|-----------------------|
| GET    | /api/customers        | Get all customers     |
| GET    | /api/customers/:id    | Get one customer      |
| POST   | /api/customers        | Add new customer      |
| PUT    | /api/customers/:id    | Update customer       |

### Orders
| Method | Endpoint           | Description        |
|--------|--------------------|--------------------|
| GET    | /api/orders        | Get all orders     |
| GET    | /api/orders/:id    | Get one order      |
| POST   | /api/orders        | Create order       |
| PUT    | /api/orders/:id    | Update order status|

---

## MongoDB Collections

### Book document
```json
{
  "title": "The God of Small Things",
  "author": "Arundhati Roy",
  "isbn": "978-81-8400-000-1",
  "genre": "Fiction",
  "price": 399,
  "stock": 2,
  "coverUrl": "https://covers.openlibrary.org/b/isbn/9780679457312-M.jpg",
  "description": "..."
}
```

### Customer document
```json
{
  "name": "Arjun Nair",
  "email": "arjun@email.com",
  "phone": "+91 98765 43210",
  "address": "Palakkad, Kerala"
}
```

### Order document
```json
{
  "customer": "<customer_id>",
  "items": [
    { "book": "<book_id>", "quantity": 2, "price": 399 }
  ],
  "total": 798,
  "paymentMethod": "UPI",
  "status": "paid"
}
```

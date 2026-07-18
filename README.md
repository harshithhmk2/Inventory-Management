# NexusStock - Inventory Management System

A premium, real-time Inventory Management System combining a **FastAPI (Python 3.11.9)** backend, a **React (Vite)** frontend, and a **PostgreSQL** database.

## System Features

1. **Dashboard Analytics**: Real-time trackers for net inventory value, low-stock alerts, total SKUs, and active categories.
2. **Product Catalog CRUD**: Operations for creating, editing, and deleting inventory items with reorder levels.
3. **Dedicated Stock Adjustment**: Action buttons to adjust stock levels with logged reasons (e.g. Sales, Intake, Damage).
4. **Ledger Audit Log**: Automatic logging of transactions (`STOCK_IN`, `STOCK_OUT`, `ADJUSTMENT`) whenever stock quantities change.
5. **Supplier and Category Management**: Settings to configure wholesale merchants and department categories.

## Port Map & Links

Both servers are currently configured and running in the background:
* **Frontend Application**: [http://localhost:5173/](http://localhost:5173/)
* **Backend API Documentation (Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

## Technical Setup instructions

### Database Initialization
The database has been configured on local PostgreSQL with credentials saved in `backend/.env`.

### Starting the Backend Server
```bash
cd backend
.\venv\Scripts\activate
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

### Starting the Frontend Server
```bash
cd frontend
npm run dev
```

# Subscription Analyzer — MERN Full Stack FinTech

**Roll Assignment:**
- Table A (digit 5): Subscription Analyzer
- Table B (digit 4): Alert System
- Table C ((5+4)%3 = 2 → but using Basic): 1 collection — Subscription

---

## Project Structure

```
subscription-analyzer/
├── backend/
│   ├── config/db.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect middleware
│   │   └── validationMiddleware.js # Input validation middleware
│   ├── models/
│   │   ├── User.js                 # Auth only
│   │   └── Subscription.js         # Single collection (Basic complexity)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── subscriptionRoutes.js   # CRUD + /alerts (core logic)
│   ├── server.js
│   └── .env.example
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── Subscriptions.js
        │   └── Alerts.js           # Core FinTech Logic UI
        ├── components/
        │   ├── Navbar.js
        │   └── ProtectedRoute.js
        ├── context/AuthContext.js
        ├── api.js
        └── App.js
```

---

## Core FinTech Logic — Alert System

`GET /api/subscriptions/alerts` runs 5 rule-based checks:

| Rule | Condition | Alert Type |
|------|-----------|------------|
| R1_HIGH_COST | Single sub > PKR 3,000/month | danger |
| R2_OVERSPEND | Total monthly > PKR 8,000 | danger |
| R3_LARGE_YEARLY | Yearly sub > PKR 15,000/year | warning |
| R4_CATEGORY_DOMINANCE | One category > 50% of spend | warning |
| R5_COUNT | More than 5 active subscriptions | info |

**Two meaningful queries:**
1. **Aggregation** — Groups subscriptions by category string, sums monthly cost per group, calculates percentage of total.
2. **Filtering** — Filters active subscriptions per rule condition (threshold-based decisions).

---

## Database Design — Basic Complexity (1 Collection)

### Subscription Collection
| Field | Type | Notes |
|-------|------|-------|
| user | ObjectId (ref User) | Auth only — not a data relationship |
| name | String | required |
| cost | Number | required, min 0 |
| billingCycle | String (enum) | monthly/yearly/weekly |
| startDate | Date | required |
| isActive | Boolean | default true |
| notes | String | optional |
| category | String (enum) | embedded value — no separate collection |

**Justification for embedding category as string:** Basic complexity (1 collection) requires no collection relationship. Category options are fixed/predefined, so embedding the value directly in Subscription is more efficient than maintaining a separate Category collection with ObjectId references.

---

## Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm start
```

### Environment Variables
```
MONGO_URI=mongodb+srv://...
JWT_SECRET=your_secret_key
PORT=5000
```

---

## Deployment
- Frontend → Vercel / Netlify
- Backend → Render / Railway
- Database → MongoDB Atlas

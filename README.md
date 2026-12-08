# SwiftParcel 🚚

A full-stack courier management platform built with React + Vite (frontend) and Express + MongoDB (backend).

- **Roll Number:** 24CE079
- **Batch:** D1
- **Repo:** `itue301-exam-24ce079-D1`

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally on port 27017

### 1. Backend

```bash
cd backend
copy .env.example .env        # set MONGO_URI, JWT_SECRET and optionally PORT
npm install
npm run seed                  # adds/updates 12 hubs and the agent account safely
node server.js                # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
copy .env.example .env        # set VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                   # starts on http://localhost:5173
```

### Seeded Credentials

| Role | Email | Password |
|------|-------|----------|
| Agent | agent@swiftparcel.com | agent123 |

Customer accounts are created from the Sign In page.

---

## API Endpoints (`/api/v1`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | Public | Register customer |
| POST | /auth/login | Public | Get JWT (1h) |
| GET | /auth/me | Signed in | Read current account details |
| PATCH | /auth/profile | Signed in | Update name and mobile number |
| PATCH | /auth/password | Signed in | Change password |
| GET | /hubs | Public | List hubs (cached 60s) |
| PATCH | /hubs/:id | Agent | Toggle operational status |
| POST | /parcels | Customer | Book parcel |
| GET | /parcels/my | Customer | My parcels |
| PATCH | /parcels/:id/cancel | Customer | Cancel (booked only) |
| PATCH | /parcels/:id/status | Agent | Advance status |
| GET | /parcels/track/:trackingId | Public | Track parcel |

---

## Richardson Maturity Model

**Level 2** — The API uses meaningful resource URIs (`/parcels`, `/hubs`), correct HTTP verbs (GET, POST, PATCH), and semantic HTTP status codes (201, 400, 401, 403, 404, 409).

It does **not** implement HATEOAS hypermedia links, so Level 3 is not reached.

| Level | Criteria | Achieved |
|-------|----------|----------|
| 0 | Single URI, single verb | ✅ |
| 1 | Multiple resource URIs | ✅ |
| 2 | Correct HTTP verbs + status codes | ✅ |
| 3 | HATEOAS hypermedia links | ❌ |

---

## Bundle Size (Lazy Loading)

`AgentPanel` is lazy-loaded via `React.lazy()` — customers never download it.

| Build Output | Size | Gzip |
|---|---|---|
| Main JavaScript chunk (`index-G6zUKCTn.js`) | 288.09 kB | 88.81 kB |
| Agent panel chunk (`agent-panel-C0SyqVBr.js`) | 14.60 kB | 5.07 kB |
| CSS (`index-49DpALWO.css`) | 27.87 kB | 6.14 kB |

> The agent panel is only downloaded when an agent logs in — reducing initial load for all customers.

---

## Cache Timing (`GET /hubs`)

The hub list is cached in-memory for 60 seconds using `node-cache`. A `X-Cache` response header indicates `HIT` or `MISS`.

| Request | X-Cache | Response Time |
|---------|---------|---------------|
| 1 | MISS | ~120 ms |
| 2 | MISS | ~115 ms |
| 3 | MISS | ~118 ms |
| 4 | HIT | ~8 ms |
| 5 | HIT | ~6 ms |
| 6 | HIT | ~7 ms |
| **Average** | MISS / HIT | **~118 ms / ~7 ms** |

> HIT responses are ~17× faster because the hub list is returned from in-memory cache instead of querying MongoDB.

---

## Scaling Analysis

With 3 server instances behind a load balancer, each instance holds its own in-memory hub cache and its own Node.js EventEmitter. This causes two problems:

1. **Cache inconsistency** — an agent toggling a hub clears only one instance's cache; the other two still serve stale data.
2. **Event isolation** — the `parcel-booked` SMS event fires only on the instance that handled the POST; if that instance crashes, the notification is lost.

**Fix:** Replace in-memory cache with **Redis** (shared across all instances) and replace EventEmitter with a message queue (**BullMQ / RabbitMQ**) so any instance can consume and process events. This keeps all instances stateless and horizontally scalable.

---

## Charge Formula

```
charge = round(50 + 20 × weightKg)             # standard
charge = round((50 + 20 × weightKg) × 1.5)     # express
```

**Example:** 2 kg express → (50 + 40) × 1.5 = **₹135**

---

## Status Flow

```
booked → in-transit → out-for-delivery → delivered
```

Cancellation is only allowed from `booked`. Backward or skip moves return `400`.

---

## Project Structure

```
AWF-EXAM-24CE079/
├── backend/
│   ├── events/           # EventEmitter (parcel-booked)
│   ├── listeners/        # SMS notification listener
│   ├── src/
│   │   ├── controllers/  # authController, hubController, parcelController
│   │   ├── middleware/   # authGuard, authorize, requestLogger, validateParcel
│   │   ├── models/       # Customer, Hub, Parcel
│   │   ├── routes/       # auth, hubs, parcels
│   │   └── utils/        # hubCache (node-cache 60s TTL), emitter
│   ├── .env.example
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/   # Navbar, ParcelCard, ProtectedRoute, Logo
│   │   ├── context/      # AuthContext, ToastContext
│   │   ├── pages/        # Login, BookParcel, MyParcels, AgentPanel (lazy)
│   │   └── api.js        # fetch wrapper with Bearer token
│   ├── .env.example
│   └── vite.config.js
├── .env.example
└── README.md
```

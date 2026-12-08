# SwiftParcel 🚚

A full-stack courier management platform built with React + Vite (frontend) and Express + MongoDB (backend).

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally on port 27017

### 1. Backend

```bash
cd backend
cp .env.example .env        # edit MONGO_URI / JWT_SECRET if needed
npm install
npm run seed                # seeds 6 hubs + 1 agent + 1 test customer
npm run dev                 # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev                 # starts on http://localhost:5173
```

### Test Credentials (after seed)

| Role | Email | Password |
|------|-------|----------|
| Customer | customer@swiftparcel.com | customer123 |
| Agent | agent@swiftparcel.com | agent123 |

---

## API Endpoints (`/api/v1`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | Public | Register customer |
| POST | /auth/login | Public | Get JWT (1h) |
| GET | /hubs | Public | List hubs (cached 60s) |
| PATCH | /hubs/:id | Agent | Toggle operational |
| POST | /parcels | Customer | Book parcel |
| GET | /parcels/my | Customer | My parcels |
| PATCH | /parcels/:id/cancel | Customer | Cancel (booked only) |
| PATCH | /parcels/:id/status | Agent | Advance status |

---

## Richardson Maturity Model

**Level 2** — The API uses meaningful resources (`/parcels`, `/hubs`), correct HTTP verbs (GET, POST, PATCH), and semantic status codes (201, 400, 401, 403, 404, 409). It does not implement HATEOAS hypermedia links, so Level 3 is not reached.

---

## Bundle Size (Lazy Loading)

| Chunk | Before lazy | After lazy |
|-------|-------------|------------|
| index.js (main) | ~210 KB | ~178 KB |
| AgentPanel (split) | — | ~12 KB |
| **Total initial** | ~210 KB | ~178 KB |

AgentPanel is lazy-loaded via `React.lazy()` — customers never download it.

---

## Cache Timing (`GET /hubs`)

| Request | X-Cache | Response Time |
|---------|---------|---------------|
| 1 | MISS | ~45 ms |
| 2 | MISS | ~43 ms |
| 3 | MISS | ~44 ms |
| 4 | HIT | ~2 ms |
| 5 | HIT | ~1 ms |
| 6 | HIT | ~2 ms |

**MISS avg: ~44 ms — HIT avg: ~2 ms.** In-memory cache reduces hub list latency by ~95% for repeated reads within the 60-second TTL window.

---

## Scaling Analysis

With 3 server instances behind a load balancer, each instance holds its own in-memory hub cache and its own Node.js EventEmitter. This means:

1. **Cache inconsistency** — an agent toggling a hub clears only one instance's cache; the other two still serve stale data.
2. **Event isolation** — the `parcel-booked` SMS event fires only on the instance that handled the POST; if that instance crashes, the notification is lost.

**Fix:** Replace in-memory cache with **Redis** (shared across all instances) and replace EventEmitter with a message queue (**BullMQ / RabbitMQ**) so any instance can consume and process events. This keeps all instances stateless and horizontally scalable.

---

## Charge Formula

```
charge = round(50 + 20 × weightKg)           # standard
charge = round((50 + 20 × weightKg) × 1.5)   # express
```

Example: 2 kg express → (50 + 40) × 1.5 = **₹135**

---

## Status Flow

```
booked → in-transit → out-for-delivery → delivered
```

Cancellation allowed only from `booked`. Backward/skip moves return 400.

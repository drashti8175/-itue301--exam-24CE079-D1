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
Copy-Item .env.example .env # then set MONGO_URI, JWT_SECRET and optionally PORT
npm install
npm run seed                # adds/updates 12 hubs and the agent account safely
node server.js              # starts on http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
Copy-Item .env.example .env # set VITE_API_URL=http://localhost:5000/api/v1
npm install
npm run dev                 # starts on http://localhost:5173
```

### Seeded agent (after seed)

| Role | Email | Password |
|------|-------|----------|
| Agent | agent@swiftparcel.com | agent123 |

Customer accounts are created from the Customer Sign In page. Registration requires a valid 10-digit Indian mobile number (starting 6–9) and a password with at least 8 characters, uppercase, lowercase, and a number. Run `npm run seed` again at any time to safely add/update the expanded list of operational hubs without deleting existing parcels.

---

## API Endpoints (`/api/v1`)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | Public | Register customer |
| POST | /auth/login | Public | Get JWT (1h) |
| GET | /auth/me | Signed in | Read current account details |
| PATCH | /auth/profile | Signed in | Update name and verified mobile number |
| PATCH | /auth/password | Signed in | Change password after current-password verification |
| GET | /hubs | Public | List hubs (cached 60s) |
| PATCH | /hubs/:id | Agent | Toggle operational |
| POST | /parcels | Customer | Book parcel |
| GET | /parcels/my | Customer | My parcels |
| PATCH | /parcels/:id/cancel | Customer | Cancel (booked only) |
| PATCH | /parcels/:id/status | Agent | Advance status |
| GET | /parcels/track/:trackingId | Public | Track a parcel without exposing customer data |

---

## Richardson Maturity Model

**Level 2** — The API uses meaningful resources (`/parcels`, `/hubs`), correct HTTP verbs (GET, POST, PATCH), and semantic status codes (201, 400, 401, 403, 404, 409). It does not implement HATEOAS hypermedia links, so Level 3 is not reached.

---

## Bundle Size (Lazy Loading)

| Build output | Before lazy loading | After lazy loading |
|-------|-------------|------------|
| Main JavaScript chunk |  |  |
| Agent panel chunk |  |  |

AgentPanel is lazy-loaded via `React.lazy()` — customers never download it.

---

## Cache Timing (`GET /hubs`)

| Request | X-Cache | Response Time |
|---------|---------|---------------|
| 1 | MISS |  |
| 2 | MISS |  |
| 3 | MISS |  |
| 4 | HIT |  |
| 5 | HIT |  |
| 6 | HIT |  |
| Average | MISS / HIT |  /  |

Fill these timings after testing: a HIT should normally be faster because the hub list is returned from the 60-second in-memory cache instead of MongoDB.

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

## Thunder Client checklist

1. `POST /api/v1/auth/register` with name, email and password. Repeat the email to confirm `409`.
2. `POST /api/v1/auth/login` as the new customer and save the returned token.
3. `GET /api/v1/hubs` twice; verify `X-Cache: MISS` then `X-Cache: HIT`.
4. `POST /api/v1/parcels` with the customer Bearer token, an operational hub ID, destination city, weight and service type. Confirm the returned charge and tracking ID.
5. `PATCH /api/v1/parcels/:id/cancel` with the owner token while its status is `booked`.
6. Login as `agent@swiftparcel.com` / `agent123`; use `PATCH /api/v1/parcels/:id/status` with `{ "status": "in-transit" }`, then advance one status at a time.
7. Error checks: malformed booking body (`400`), absent Bearer token (`401`), customer calling the agent hub route (`403`), duplicate registration (`409`), and an unknown URL (`404`).

## Suggested report screenshots

- Login and registration page, plus the customer dashboard empty state.
- Hub API cache headers showing one MISS and one HIT.
- Booking form with the live estimated charge and the booking confirmation tracking ID.
- My Parcels page showing an express tag, coloured status badge and cancellation control.
- Agent panel with hub toggling and sequential status updates.
- Thunder Client examples for successful booking and the four error responses above.

## Submission evidence kit

- Import [SwiftParcel_Postman_Collection.json](docs/SwiftParcel_Postman_Collection.json) into Postman to run the required API tests.
- Follow [REPORT_CAPTURE_GUIDE.md](docs/REPORT_CAPTURE_GUIDE.md) to take each real screenshot and assemble `24CE079_SetA_Report.pdf`.
- Before submission, rename the public GitHub repository to the exact required format: `itue301-exam-24ce079-A`. Then submit its URL and the final commit SHA shown by `git rev-parse HEAD`.

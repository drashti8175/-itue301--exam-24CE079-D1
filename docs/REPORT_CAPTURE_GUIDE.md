# SwiftParcel Set A report capture guide

Create the final file as `24CE079_SetA_Report.pdf`. Use your own running project and your own screenshots—do not use placeholder or edited evidence.

## 1. Start the project

1. Start MongoDB locally or configure your MongoDB Atlas connection in `backend/.env`.
2. In `backend/.env`, set `MONGO_URI`, a long random `JWT_SECRET`, and `PORT=5000`.
3. In `frontend/.env`, set `VITE_API_URL=http://localhost:5000/api/v1`.
4. In one terminal: `cd backend`, `npm install`, `npm run seed`, then `node server.js`.
5. In a second terminal: `cd frontend`, `npm install`, then `npm run dev`.
6. Import `docs/SwiftParcel_Postman_Collection.json` into Postman. In the collection variables, replace `customerEmail` with a unique email address.

## 2. Required screenshot sequence

### A. MyParcels page

1. Use Postman request 1 and then request 2 to create/login a customer.
2. Run request 3. It automatically saves the first operational hub `_id` in the collection variable `hubId`; verify it under the collection's **Variables** tab.
3. Run request 5. It returns 201 and saves `parcelId` and `trackingId` automatically.
4. Open the frontend, sign in as the same customer, and visit **My Parcels**.
5. Take one screenshot showing a ParcelCard, its coloured badge, EXPRESS tag, and the status filter.

### B. POST parcel returns 201

1. In Postman, run request 5 with a new unique parcel (change destination or repeat after getting a new hub ID if needed).
2. Screenshot the request method/URL, status **201 Created**, and the response containing `trackingId` and server-calculated `charge`.
3. Keep the backend terminal visible for the next screenshot: it must show the `[POST] [/api/v1/parcels] [201] ...` request logger line before `[NOTIFY] done ...`.

### C. Task 4 error response

1. Run request 10 and screenshot the **400** response with `{ "success": false, "message": ... }`.
2. Run request 11 immediately afterwards and screenshot the **409** duplicate-email response. Either 400 or 409 is required; include both if possible.

### D. AgentPanel lazy chunk and Slow 3G evidence

1. In `frontend`, run `npm run build` and screenshot the output lines for `index-...js` and `agent-panel-...js`.
2. Run `npm run dev`, open Chrome DevTools → Network, check **Disable cache**, then choose **Slow 3G** from the throttling menu.
3. Sign in as the seeded agent (`agent@swiftparcel.com` / `agent123`).
4. Screenshot Network showing the separate `agent-panel-...js` request when `/agent` opens. For strongest evidence, first browse customer/public pages and then open `/agent`.

### E. Cache MISS then HIT

1. In Postman, run request 3 and open the response **Headers** tab; screenshot `X-Cache: MISS` and the response time.
2. Run request 4 immediately; screenshot `X-Cache: HIT` and its response time.
3. For the README cache table, repeat this sequence until you have three MISS timings (wait at least 60 seconds between each, or restart the API) and three immediate HIT timings. Calculate and enter each average.

### F. MongoDB document

1. Open MongoDB Compass or Atlas.
2. Select the `swiftparcel` database and the `parcels` collection.
3. Screenshot the document created by request 5, including `trackingId`, `customerId`, `originHubId`, `charge`, `status`, `createdAt`, and `updatedAt`.

## 3. Final report order

1. Cover page: `SwiftParcel: Courier Booking & Tracking System`, name, roll number `24CE079`, Set A, and GitHub URL.
2. Project setup and technology stack.
3. UI screenshot: MyParcels page with filters and badges.
4. API evidence: 201 booking; then 400/409 validation error.
5. Lazy loading evidence: build output and Slow 3G Network tab.
6. Cache evidence: MISS/HIT headers plus filled timing table.
7. Event evidence: terminal output with 201 logger before `[NOTIFY] done`.
8. MongoDB saved Parcel document.
9. Richardson Level 2 and scaling analysis (both are already in the README).

Before export, verify that every screenshot is readable and that passwords, tokens, connection strings, and JWT secrets are hidden.

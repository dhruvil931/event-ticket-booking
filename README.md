# StagePass — Event Ticket Booking System

A full-stack Event Ticket Booking System built with Node.js, Express, SQLite (`better-sqlite3`), and React (Vite + Tailwind CSS) following strict Test-Driven Development (TDD).

---

## 1. Project Overview and Features

- **Authentication & Role-Based Access:** User registration and login using JWT (`user` and `admin` roles) with `bcryptjs` password hashing and `helmet` / `cors` / auth rate limiting.
- **Event Management (Admin):** Create, update, delete events, and add seat capacity.
- **Event Discovery (Users):** Browse upcoming events sorted chronologically and filter by name, venue, category, date range, and price range.
- **Atomic Ticket Booking:** Concurrent-safe ticket booking inside synchronous SQLite transactions with historical price snapshots.
- **Booking Management:** View personal bookings and cancel confirmed passes before the event starts to restore seats.
- **Modern Responsive UI:** Light/dark theme toggle, category color coding, low-seat warnings, skeleton loaders, confirmation dialogs, and toast notifications.

---

## 2. Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js 20+, Express (ES Modules) |
| Database | SQLite via `better-sqlite3` |
| Auth & Security | `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit` |
| Backend Tests | Jest, Supertest (isolated temp file SQLite DB per suite) |
| Frontend | React 18 (Vite), Tailwind CSS, React Router, Axios, `lucide-react`, `react-hot-toast` |
| Frontend Tests | Vitest, React Testing Library |

---

## 3. Setup & Deployment

### Backend (Local)

```bash
cd backend
npm install
cp .env.example .env
npm run seed
npm run dev
```

Run backend tests and coverage:

```bash
cd backend
npm test
npm run test:coverage
```

### Frontend (Local)

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Run frontend tests and production build:

```bash
cd frontend
npm test
npm run build
```

### Deployment (Render + Vercel)

1. **Backend API on Render** (uses [render.yaml](render.yaml)):
   - Create a new Web Service connected to this repo with Root Directory `backend`.
   - Build command: `npm install`, Start command: `npm start`, Health check path: `/api/health`.
   - Set environment variables: `JWT_SECRET`, `CORS_ORIGIN` (your Vercel URL), `DB_PATH`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.
   - Run `npm run seed` once from the Render Shell to seed the admin account and sample events.
2. **Frontend on Vercel** (uses [frontend/vercel.json](frontend/vercel.json)):
   - Import the repo in Vercel with Root Directory `frontend` and Framework Preset `Vite`.
   - Set `VITE_API_URL` to `https://<your-render-service>.onrender.com/api`.
   - Deploy; `frontend/vercel.json` handles client-side SPA route rewrites.

---

## 4. API Reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Health check for API and SQLite DB |
| `POST` | `/api/auth/register` | Public | Register a new `user` account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a 1-day JWT |
| `GET` | `/api/events` | User / Admin | List upcoming events sorted by date |
| `GET` | `/api/events/search` | User / Admin | Search upcoming events (`name`, `venue`, `category`, `dateFrom`, `dateTo`, `minPrice`, `maxPrice`) |
| `GET` | `/api/events/:id` | User / Admin | Get full details for a single event |
| `POST` | `/api/events` | Admin | Create a new upcoming event |
| `PUT` | `/api/events/:id` | Admin | Update event details and total seats |
| `DELETE` | `/api/events/:id` | Admin | Delete an event (`409` if confirmed bookings exist) |
| `POST` | `/api/events/:id/add-seats` | Admin | Increase total and available seats |
| `POST` | `/api/events/:id/book` | User / Admin | Atomically book tickets with price snapshot |
| `GET` | `/api/bookings/me` | User / Admin | List the current user's bookings, newest first |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel a confirmed booking and return seats |
| `POST` | `/api/favorites/:eventId` | User / Admin | Toggle an event in the user's favorites |
| `GET` | `/api/favorites` | User / Admin | List the current user's favorited events |
| `GET` | `/api/users/me` | User / Admin | Get user profile (no hash) and booking totals |
| `PUT` | `/api/users/me` | User / Admin | Update user name and/or password (requires `oldPassword`) |
| `GET` | `/api/admin/stats` | Admin | Get summary metrics, category breakdown, event revenue, and bookings |

---

## 5. Design Decisions

- **Deleting an event with confirmed bookings returns `409 Conflict`:** Prevents silent data loss or orphaned active tickets; admins must cancel bookings first.
- **UTC ISO-8601 date strings:** All timestamps and event dates are stored and compared in UTC to avoid timezone drift.
- **Price snapshot at booking time:** `bookings.total_price` stores `price_now * tickets` so later admin price updates do not alter historical receipts.
- **Atomic SQLite transactions:** Seat decrements use conditional `UPDATE ... WHERE seats_available >= ?` inside a synchronous transaction to prevent overselling under concurrent requests.

---

## 6. Test Report

### Backend (`npm run test:coverage` in `backend/`)

```text
Test Suites: 12 passed, 12 total
Tests:       85 passed, 85 total

------------------------|---------|----------|---------|---------|------------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
------------------------|---------|----------|---------|---------|------------------------
All files               |    95.3 |    85.24 |     100 |   95.75 |
 src/services           |   98.63 |     93.1 |     100 |     100 |
  adminService.js       |     100 |      100 |     100 |     100 |
  authService.js        |     100 |      100 |     100 |     100 |
  bookingService.js     |     100 |      100 |     100 |     100 |
  eventService.js       |     100 |    93.75 |     100 |     100 | 23
  favoriteService.js    |     100 |      100 |     100 |     100 |
  userService.js        |    92.3 |    86.36 |     100 |     100 | 30-48
------------------------|---------|----------|---------|---------|------------------------
```

### Frontend (`npm test` in `frontend/`)

```text
Test Files  3 passed (3)
Tests       8 passed (8)
```

---

## 7. Screenshots

Add your captured screenshots to `docs/screenshots/` and replace or verify the image links below:

- **Login / Register:** `docs/screenshots/login.png`
- **Dashboard:** `docs/screenshots/dashboard.png`
- **Booking Modal:** `docs/screenshots/booking-modal.png`
- **My Bookings:** `docs/screenshots/my-bookings.png`
- **Admin Panel:** `docs/screenshots/admin.png`

---

## 8. My AI Usage

<!-- Replace the placeholders below with your own honest reflection. -->

- **Tools used:** _[e.g., Antigravity / AI pair-programmer]_
- **How I used them:** _[Describe how you reviewed tests, code, and commits phase by phase]_
- **My reflection:** _[What worked well, what you changed or questioned, and what you learned]_

---

## 9. Live Demo

- **Frontend (Vercel):** _[Add your deployed Vercel URL]_
- **Backend API (Render):** _[Add your deployed Render URL]_

# Smart Service Desk — Local Development Setup Guide

> **Important Branch Notice:** As of this documentation update, the repository branches are:
> - `main` (`b5b4701`) — `README.md` and `docs/`
> - `origin/backend` (`ad1ad48`) — `server/` (Phases 2, 3, and 4)
> - `origin/frontend` (`373d14e`) — `client/` (Phases 1 and 3; mock-backed Phase 4 UI)
>
> Until `backend` and `frontend` are merged into `main`, check out each branch (or merge them locally on a test branch) to run `server/` and `client/`.

---

## 1. Prerequisites

- **Node.js** (LTS recommended; supports `--watch` used by `npm run dev` in `server/package.json` and Vite 6 in `client/`)
- **npm** (bundled with Node.js)
- **MySQL** server (local or accessible host)
- **Git**

---

## 2. Database Setup (Phase 2)

1. Start your local MySQL server.
2. Import the schema and initial category seed data from `origin/backend`:
   ```bash
   mysql -u <your_mysql_user> -p < server/database/schema.sql
   ```
3. Confirm all 4 tables and 5 categories exist:
   ```sql
   USE smart_service_desk;
   SHOW TABLES;
   SELECT * FROM categories;
   ```
   *(Expected tables: `users`, `categories`, `tickets`, `comments`. Expected categories: `Technical Support`, `Hardware`, `Software`, `Network`, `Other`.)*
4. *(Optional, for testing `admin`/`staff` workflows)*: Public registration only creates `employee` accounts, and `schema.sql` seeds no users. To test admin/staff endpoints, insert or update a user's `role` in MySQL directly (never commit real passwords or hashes).

---

## 3. Backend Setup (`server/`)

1. Navigate to `server/` and install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Configure `server/.env` (never commit `.env` or real secrets):
   ```env
   PORT=5000
   NODE_ENV=development
   CORS_ORIGIN=http://localhost:5173

   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=<your_mysql_user>
   DB_PASSWORD=<your_mysql_password>
   DB_NAME=smart_service_desk
   DB_CONNECTION_LIMIT=10

   JWT_SECRET=<generate_a_long_random_secret>
   JWT_EXPIRES_IN=1d
   ```
4. Start the backend server:
   - **Development (auto-reload):** `npm run dev`
   - **Standard start:** `npm start`
5. Verify backend and database health:
   ```bash
   curl http://localhost:5000/api/health
   curl http://localhost:5000/api/health/db
   ```

### Backend Environment Variables Reference

| Variable | Example / Default | Required | Notes |
| --- | --- | --- | --- |
| `PORT` | `5000` | No (default `5000`) | Express listening port |
| `NODE_ENV` | `development` | No | Controls stack trace visibility on non-DB errors |
| `CORS_ORIGIN` | *(empty in `.env.example`)* | No | Comma-separated allowed origins; enables `credentials: true` when set |
| `DB_HOST` | `localhost` | Yes | MySQL host |
| `DB_PORT` | `3306` | No (default `3306`) | MySQL port |
| `DB_USER` | `root` | Yes | MySQL username |
| `DB_PASSWORD` | *(empty in `.env.example`)* | Env-dependent | MySQL password |
| `DB_NAME` | `smart_service_desk` | Yes | Database name |
| `DB_CONNECTION_LIMIT` | `10` | No (default `10`) | Pool connection limit |
| `JWT_SECRET` | *(placeholder in `.env.example`)* | **Yes** | Server returns `500` on token sign/verify if missing |
| `JWT_EXPIRES_IN` | `1d` | No (default `1d`) | `jsonwebtoken` expiration string |

---

## 4. Frontend Setup (`client/`)

1. Navigate to `client/` and install dependencies:
   ```bash
   cd client
   npm install
   ```
2. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
3. Configure `client/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Run or build the frontend:
   - **Development server (port `5173`):** `npm run dev`
   - **Production build:** `npm run build`
   - **Preview build:** `npm run preview`

> **Note:** On `origin/frontend`, authentication (`/login`, `/register`, `/auth/me`, `/users/profile`) calls `VITE_API_URL`. Ticket pages (`/dashboard`, `/tickets`, `/tickets/new`) currently display mock data from `client/src/data/mockData.js`.

---

## 5. Common Troubleshooting

| Issue | Likely Cause | Fix |
| --- | --- | --- |
| `GET /api/health/db` returns `503` | MySQL stopped or wrong `DB_*` credentials | Start MySQL and verify `server/.env` values match your DB user/database |
| Auth endpoint returns `500` | `JWT_SECRET` missing or blank in `server/.env` | Set a long random `JWT_SECRET` and restart the server |
| Browser blocks API calls (CORS error) | `CORS_ORIGIN` doesn't match Vite URL | Set `CORS_ORIGIN=http://localhost:5173` (no trailing slash) |
| Frontend cannot reach backend | `VITE_API_URL` missing `/api` or wrong port | Set `VITE_API_URL=http://localhost:5000/api` and restart Vite |
| `401` redirect loop on refresh | Expired/invalid token in `localStorage` | `AuthContext` clears `ssd_auth_token` automatically; sign in again |

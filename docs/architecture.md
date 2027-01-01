# Smart Service Desk — Architecture & Folder Structure

> **Source of Truth:** Inspected directly from `origin/backend` (`ad1ad48`) and `origin/frontend` (`373d14e`). Both branches are not yet merged into `main` (`b5b4701`).

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    Browser["Browser (React 19 + Vite)\nPort 5173"]
    Axios["Axios Client\nclient/src/services/api.js\nBearer Token Interceptor"]
    Express["Express 5 API Server\nserver/app.js\nPort 5000"]
    AuthMW["Auth Middleware\nauthenticate / authorizeRoles"]
    Controllers["Controllers\nauth, user, category,\nticket, comment"]
    Models["Models\nmysql2/promise Pool"]
    MySQL[("MySQL\nsmart_service_desk\nPort 3306")]

    Browser --> Axios
    Axios -- "HTTP/JSON\nAuthorization: Bearer <token>" --> Express
    Express --> AuthMW
    AuthMW --> Controllers
    Controllers --> Models
    Models -- "Parameterized SQL" --> MySQL
```

---

## 2. Repository Folder Structure

Combined view across branches (`main`, `origin/backend`, `origin/frontend`):

```text
smart-service-Desk/
├── README.md                          # Project overview, setup, docs index (on main)
├── docs/                              # Project documentation (on main)
│   ├── project-overview.md
│   ├── architecture.md
│   ├── setup-guide.md
│   ├── database-design.md
│   ├── authentication.md
│   ├── ticket-management.md
│   ├── api-documentation.md
│   ├── role-permissions.md
│   ├── testing-and-qa.md
│   └── requirements.md                # Earlier pre-implementation draft (superseded)
├── server/                            # Express.js backend (origin/backend)
│   ├── .env.example
│   ├── .gitignore
│   ├── app.js                         # App bootstrap, CORS, routes, error middleware
│   ├── package.json
│   ├── package-lock.json
│   ├── config/
│   │   └── db.js                      # mysql2/promise connection pool + testConnection()
│   ├── database/
│   │   └── schema.sql                 # Database, 4 tables, indexes, FKs, category seed
│   ├── middleware/
│   │   ├── authMiddleware.js          # authenticate() & authorizeRoles()
│   │   └── errorHandler.js            # notFoundHandler() & errorHandler()
│   ├── routes/
│   │   ├── healthRoutes.js            # GET /api/health, GET /api/health/db
│   │   ├── authRoutes.js              # /api/auth/*
│   │   ├── userRoutes.js              # /api/users/*
│   │   ├── categoryRoutes.js          # /api/categories
│   │   └── ticketRoutes.js            # /api/tickets/* (incl. comments & assign)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── categoryController.js
│   │   ├── ticketController.js
│   │   └── commentController.js
│   ├── models/
│   │   ├── userModel.js
│   │   ├── categoryModel.js
│   │   ├── ticketModel.js
│   │   └── commentModel.js
│   └── utils/
│       ├── token.js                   # JWT generateToken() & verifyToken()
│       ├── validation.js              # Auth input validation & email normalization
│       └── ticketValidation.js        # Ticket, query, assign, & comment validation
└── client/                            # React + Vite frontend (origin/frontend)
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── package-lock.json
    ├── vite.config.js                 # React + Tailwind v4 Vite plugins, port 5173
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.jsx
        ├── App.jsx                    # Providers + BrowserRouter route tree
        ├── index.css
        ├── assets/
        │   └── logo.svg
        ├── context/
        │   └── AuthContext.jsx        # Centralized auth state, hydration, 401 handler
        ├── hooks/
        │   └── useTickets.jsx         # Ticket state (currently mock-backed)
        ├── layouts/
        │   └── DashboardLayout.jsx    # Sidebar + Topbar + <Outlet />
        ├── components/
        │   ├── ProtectedRoute.jsx     # Guards private routes; AuthLoadingScreen
        │   ├── PublicOnlyRoute.jsx    # Redirects signed-in users away from auth pages
        │   ├── Sidebar.jsx            # Role-aware navigation (UX only) + logout
        │   ├── Topbar.jsx             # Search, mock notifications, profile dropdown
        │   ├── PageHeader.jsx
        │   ├── StatCard.jsx
        │   ├── StatusBadge.jsx        # StatusBadge & PriorityBadge
        │   ├── TicketTable.jsx
        │   ├── TicketDetailModal.jsx  # Ticket drawer (currently mock-backed)
        │   ├── LoadingState.jsx
        │   ├── EmptyState.jsx
        │   └── Icons.jsx
        ├── pages/
        │   ├── LoginPage.jsx          # Wired to POST /api/auth/login
        │   ├── RegisterPage.jsx       # Wired to POST /api/auth/register
        │   ├── ProfilePage.jsx        # Wired to GET /api/users/profile
        │   ├── DashboardPage.jsx      # Uses auth currentUser + mock tickets
        │   ├── TicketsPage.jsx        # Uses mock tickets
        │   ├── CreateTicketPage.jsx   # Uses mock tickets / constants
        │   └── NotFoundPage.jsx
        ├── services/
        │   ├── api.js                 # Shared Axios instance + interceptors + ApiError
        │   ├── authService.js         # Live: /auth/login, /auth/register, /auth/me
        │   ├── userService.js         # Live: /users/profile
        │   ├── categoryService.js     # Prepared stub: /categories
        │   └── ticketService.js       # Prepared stub: /tickets/*
        ├── utils/
        │   ├── authStorage.js         # localStorage key 'ssd_auth_token'
        │   ├── constants.js           # Roles, nav items, UI status/priority/categories
        │   └── formatters.js          # Date/relative-time/initials helpers
        └── data/
            ├── mockData.js            # Mock users, notifications, tickets
            └── mockTicketHelpers.js   # Mock ticket helpers
```

---

## 3. Backend Architecture (`server/`)

The backend follows a layered **Routes → Middleware → Controllers → Models → MySQL** pattern using CommonJS modules:

1. **Entry Point (`app.js`):**
   - Loads `.env` with `dotenv`.
   - Configures CORS (if `CORS_ORIGIN` is set, splits comma-separated origins and enables `credentials: true`; otherwise uses default permissive `cors()`).
   - Parses JSON request bodies via `express.json()`.
   - Mounts route modules:
     - `/api/health` → `healthRoutes.js`
     - `/api/auth` → `authRoutes.js`
     - `/api/users` → `userRoutes.js`
     - `/api/categories` → `categoryRoutes.js`
     - `/api/tickets` → `ticketRoutes.js`
   - Registers `notFoundHandler` (404) and centralized `errorHandler` last.
   - Calls `app.listen(PORT)` only when invoked directly (`require.main === module`), exporting `app` for programmatic/test imports.
2. **Error Handling (`middleware/errorHandler.js`):**
   - Returns `{ success: false, message }` JSON responses.
   - Detects MySQL/database errors (`err.sqlState`, `ER_*`, `ECONNREFUSED`, `PROTOCOL_CONNECTION_LOST`), maps them to HTTP `500`, and masks internal SQL details behind `"A database error occurred"`.
   - Includes `stack` only when `NODE_ENV === 'development'`, the error is not a database error, and `err.expose !== false`.
3. **Database Layer (`config/db.js`, `models/*.js`):**
   - Uses a single `mysql2/promise` connection pool with `waitForConnections: true` and `queueLimit: 0`.
   - All queries use parameterized placeholders (`?`) to prevent SQL injection.
   - Dynamic update columns in `ticketModel.updateTicket` are whitelisted against `ALLOWED_UPDATE_COLUMNS`.
   - `LIKE` search patterns escape `\`, `%`, and `_` via `escapeLike()`.

---

## 4. Frontend Architecture (`client/`)

The frontend uses **React 19**, **Vite 6**, **Tailwind CSS v4**, **React Router v7**, and **Axios**:

1. **Provider Hierarchy (`App.jsx`):**
   - `AuthProvider` wraps `TicketProvider`, which wraps `BrowserRouter`.
2. **Routing Structure:**
   - **Public-only routes (`PublicOnlyRoute`):** `/login`, `/register`. Authenticated users are redirected to their prior destination or `/dashboard`.
   - **Protected routes (`ProtectedRoute` → `DashboardLayout`):** `/` (redirects to `/dashboard`), `/dashboard`, `/tickets`, `/tickets/new`, `/profile`, `*` (`NotFoundPage`). Unauthenticated users are redirected to `/login` with `state={{ from: location }}`.
3. **HTTP Layer (`services/api.js`):**
   - Configures Axios with `baseURL: import.meta.env.VITE_API_URL`, `timeout: 10000`, and JSON headers.
   - **Request interceptor:** Reads JWT from `localStorage` (`ssd_auth_token`) and attaches `Authorization: Bearer <token>`.
   - **Response interceptor:** Normalizes failures into `ApiError` (handling timeouts, network failures, and HTTP responses). On `401` responses from non-credential endpoints (anything other than `/auth/login` and `/auth/register`), invokes the handler registered by `AuthContext` to clear the session and redirect to `/login`.
4. **Live vs. Mock Data Boundary (Current State):**
   - **Live API wired:** `LoginPage`, `RegisterPage`, `ProfilePage`, and `AuthContext` session hydration (`authService.js`, `userService.js`).
   - **Mock-backed (not yet wired to backend):** `DashboardPage` (ticket stats/table), `TicketsPage`, `CreateTicketPage`, `TicketDetailModal`, `useTickets.jsx`, and `Topbar.jsx` notifications.

---

## 5. Known Architecture & Integration Gaps (Backend vs. Frontend)

| Area | Backend (`origin/backend`) | Frontend (`origin/frontend`) | Status |
| --- | --- | --- | --- |
| Branch integration | On `origin/backend` | On `origin/frontend` | Not merged to `main` yet |
| Ticket update method | `PUT /api/tickets/:id` | `ticketService.js` uses `PATCH /tickets/:id` | **Discrepancy** |
| Ticket stats endpoint | Not implemented | `ticketService.js` defines `GET /tickets/stats` | **Missing on backend** |
| Ticket statuses | `open`, `in_progress`, `resolved` | `Open`, `In Progress`, `Pending`, `Resolved`, `Closed` | **Discrepancy** |
| Ticket priorities | `low`, `medium`, `high` | `Urgent`, `High`, `Medium`, `Low` | **Discrepancy** |
| Category names/IDs | 5 seeded DB rows referenced by integer `category_id` | 6 hardcoded strings in `constants.js` | **Discrepancy** |
| Phase 4 service wrappers | Implemented (`assign`, `delete`, `comments`, `staff`) | Not yet added to `client/src/services/` | **Pending frontend work** |
| `GET /api/categories` auth | Currently public (no `authenticate` middleware) | Prepared stub `categoryService.js` | Review if auth is desired |

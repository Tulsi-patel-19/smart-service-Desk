# Smart Service Desk — Authentication & Session Management

> **Source of Truth:** Inspected from `origin/backend` (`ad1ad48`) and `origin/frontend` (`373d14e`).  
> **Testing Status Note:** Per the supplied report, frontend build/static checks passed, but **live end-to-end authentication testing was not yet confirmed**.

---

## 1. Authentication Flow Overview

```mermaid
sequenceDiagram
    actor User
    participant UI as React Client (AuthContext)
    participant API as Express API (/api/auth)
    participant MW as authMiddleware
    participant DB as MySQL (users)

    User->>UI: Submit login form (email, password)
    UI->>API: POST /api/auth/login
    API->>DB: findByEmail(normalizedEmail)
    DB-->>API: user row (incl. password_hash)
    API->>API: bcrypt.compare(password, password_hash)
    API->>API: generateToken({ id, email, role })
    API-->>UI: 200 { success, message, data: { token, user } }
    UI->>UI: Save JWT in localStorage ('ssd_auth_token')
    UI->>API: GET /api/auth/me (Authorization: Bearer <token>)
    API->>MW: authenticate()
    MW->>MW: verifyToken(token)
    MW->>DB: findById(decoded.id)
    DB-->>MW: safe user row
    MW-->>API: req.user = user
    API-->>UI: 200 { success: true, data: { user } }
```

---

## 2. Employee Registration (`POST /api/auth/register`)

- **Public access:** No Bearer token required.
- **Role enforcement:** Public registration **always** creates an account with `role = 'employee'` in `server/controllers/authController.js`. Any `role` field supplied in the request body is ignored on the server and never sent by `client/src/services/authService.js` (`const { name, email, password } = payload`).
- **Validation (`server/utils/validation.js`):**
  - `name`: required non-empty string, trimmed, max `100` characters.
  - `email`: required string, trimmed and lowercased (`normalizeEmail`), max `150` characters, matched against `/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/`.
  - `password`: required string, min `8` characters, max `72` UTF-8 bytes (bcrypt input limit).
- **Duplicate email handling:** Checked via `userModel.findByEmail(email)` and also handles MySQL `ER_DUP_ENTRY` race conditions with `409 Conflict`.
- **Frontend UX (`RegisterPage.jsx`):**
  - Validates email with `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`, password length >= 8, at least one letter, at least one number, and matching `confirmPassword`. *(Note: backend does not enforce the letter/number requirement; frontend does not check the 72-byte max.)*
  - Calls `register(..., { deferSession: true })` so the page displays a confirmation screen before navigating to `/dashboard` (via `completeSession`) or `/login`.

---

## 3. Login Process (`POST /api/auth/login`)

- **Validation:** Requires `email` and `password` strings; normalizes `email` (trim + lowercase) and checks email format.
- **Credential verification:** Looks up user by email; verifies password with `bcrypt.compare(password, user.password_hash)`. Both unknown email and wrong password return the same generic `401 Unauthorized` message (`"Invalid email or password"`) to avoid account enumeration.
- **Safe user payload:** `password_hash` is stripped before returning `{ id, name, email, role }` and signing the JWT.
- **Frontend UX (`LoginPage.jsx`):** Redirects back to `location.state?.from?.pathname || '/dashboard'` after sign-in, and displays any session-expiry `authNotice` set by `AuthContext`.

---

## 4. Password Hashing (`bcryptjs`)

- Library: `bcryptjs` (`^3.0.3`).
- Cost factor: `SALT_ROUNDS = 12` in `server/controllers/authController.js`.
- Passwords are never logged, stored in plaintext, or returned in any API response.
- On the client, passwords are never persisted anywhere in browser storage.

---

## 5. JWT Generation & Validation (`server/utils/token.js`)

- Library: `jsonwebtoken` (`^9.0.3`).
- Secret: Read exclusively from `process.env.JWT_SECRET`. If missing or empty, throws a `500` error (`expose: false`) so no weak fallback secret is ever used.
- Expiration: `process.env.JWT_EXPIRES_IN || '1d'`.
- Claims payload:
  ```json
  {
    "id": 1,
    "email": "user@example.com",
    "role": "employee"
  }
  ```
- Verification: `jwt.verify(token, secret)` validates signature and expiration.

---

## 6. Authentication Middleware (`server/middleware/authMiddleware.js`)

### `authenticate(req, res, next)`
1. Reads `req.headers.authorization` and requires the `Bearer <token>` prefix (`401` otherwise).
2. Calls `verifyToken(token)` — handles `TokenExpiredError` (`"Token has expired. Please log in again."`) and `JsonWebTokenError` / `NotBeforeError` (`"Invalid authentication token."`) with `401`.
3. Fetches the fresh user record from MySQL via `userModel.findById(decoded.id)` (which excludes `password_hash`). Returns `401` if the user no longer exists.
4. Attaches `req.user = user` and calls `next()`.

### `authorizeRoles(...roles)`
- Validates configured roles against `ALLOWED_ROLES = Set(['admin', 'staff', 'employee'])`.
- Requires `req.user` (`401` if missing).
- Rejects requests where `!roles.includes(req.user.role)` with `403 Forbidden`.

---

## 7. Frontend Auth State, Route Guards & Storage

### Token Storage (`client/src/utils/authStorage.js`)
- Stores the JWT Bearer token in `window.localStorage` under key `ssd_auth_token`.
- **MVP security trade-off (documented in source):** `localStorage` is readable by JavaScript and therefore exposed to XSS risks. For production deployments, migrate to `HttpOnly`, `Secure`, `SameSite` cookies.

### `AuthContext` & Session Restoration (`client/src/context/AuthContext.jsx`)
- Exposes `currentUser`, `loading`, `isAuthenticated`, `authNotice`, `login`, `register`, `logout`, `completeSession`, `refreshCurrentUser`, and `clearAuthNotice` via `useAuth()`.
- **Initial mount hydration:** If a token exists in `localStorage`, calls `GET /api/auth/me`.
  - If `response.success && response.data.user` is returned, restores `currentUser`.
  - On failure (`401`, `403`, or error), clears the stored token and stores a user-facing `authNotice` shown on `/login`.
- **Global `401` interceptor:** Registers a callback with `services/api.js` via `setUnauthorizedHandler`. Any `401` from a protected endpoint (excluding `/auth/login` and `/auth/register`) clears the session and triggers redirect to `/login`.

### Route Guards
- **`ProtectedRoute` (`client/src/components/ProtectedRoute.jsx`):** Shows `AuthLoadingScreen` while `loading` is true; redirects unauthenticated visitors to `/login` with `state={{ from: location }}`; renders `<Outlet />` when authenticated.
- **`PublicOnlyRoute` (`client/src/components/PublicOnlyRoute.jsx`):** Wraps `/login` and `/register`; shows `AuthLoadingScreen` while hydrating; redirects authenticated users to `location.state?.from?.pathname || '/dashboard'`.

### Role-Aware UI Navigation (`Sidebar.jsx`, `constants.js`)
- `Sidebar.jsx` filters navigation items using `hasRoleAccess(userRole, item.allowedRoles)` and adapts labels per role (e.g., `All Tickets` for `admin`, `Support Queue` for `staff`, `My Tickets` for `employee`).
- Navigation filtering is strictly UX; the Express backend enforces all authorization.

---

## 8. Logout Process

- Logout is **client-side** (stateless JWTs have no server-side revocation endpoint/blocklist yet).
- Clicking Logout in `Sidebar.jsx` or `Topbar.jsx` calls `logout()` in `AuthContext`, which removes `ssd_auth_token` from `localStorage`, resets `currentUser` to `null`, clears `authNotice`, and navigates to `/login` with `{ replace: true }`.
- Note: A previously issued JWT remains cryptographically valid until its `JWT_EXPIRES_IN` expiration time.

---

## 9. Authentication Endpoints Summary

Detailed request/response contracts are documented in [API Documentation](./api-documentation.md#3-authentication-endpoints).

| Method | Path | Auth Required | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Register a new `employee` account (returns JWT + user) |
| `POST` | `/api/auth/login` | No | Authenticate with email & password (returns JWT + user) |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user (incl. `created_at`) |
| `GET` | `/api/users/profile` | Bearer JWT | Return current authenticated user's profile (used by `ProfilePage`) |

> **Frontend Integration Note:** `LoginPage`, `RegisterPage`, `AuthContext` (`/auth/me`), and `ProfilePage` (`/users/profile`) are wired to the live Axios services on `origin/frontend`. Live end-to-end tests against the running backend and MySQL database remain unconfirmed.

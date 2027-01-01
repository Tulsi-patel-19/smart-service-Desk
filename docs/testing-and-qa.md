# Smart Service Desk — Testing & QA Documentation

> **QA Honesty Policy:** This document records only verified facts from the repository inspection and supplied team reports. **No tests were executed during this documentation pass**, because `main` does not yet have the backend and frontend branches merged and no live MySQL instance was run here.

---

## 1. Current Testing Status Summary

| Scope | Status | Evidence / Source |
| --- | --- | --- |
| Backend Phase 4 API test suite | **Passed with evidence (supplied report)** | Supplied backend Phase 4 report records **56 passed assertions**. (Does not cover frontend integration; individual test case logs were not included in the repository.) |
| Frontend Phase 3 build / static checks | **Passed with evidence (supplied report)** | Supplied frontend report states build/static checks passed. |
| Frontend live end-to-end authentication testing | **Not run** | Explicitly noted as not yet confirmed in the supplied report. |
| Frontend Phase 4 ticket management integration | **Not run** | Frontend ticket screens still read/write `mockData.js` rather than the Express API. |
| Full-stack merged branch testing (`main`) | **Blocked by environment** | `origin/backend` (`ad1ad48`) and `origin/frontend` (`373d14e`) are not yet merged into `main` (`b5b4701`). |

### Status Classification Legend
- **Passed with evidence** — Verified by supplied test report or direct check with cited evidence.
- **Failed** — Executed and produced an incorrect or broken result.
- **Not run** — Test case exists or is planned, not yet executed/confirmed.
- **Blocked by environment** — Cannot be executed until missing setup, branch merge, or live service is available.

---

## 2. Authentication Test Checklist

| ID | Test Scenario | Expected Result | Status | Notes / Evidence |
| --- | --- | --- | --- | --- |
| AUTH-01 | Register valid employee via `POST /api/auth/register` | `201 Created`, `role: "employee"`, JWT returned, `password_hash` omitted | **Not run** | Code inspected in `authController.js`; not re-executed in this session. |
| AUTH-02 | Register with `role: "admin"` or `"staff"` in payload | `201 Created` with `role: "employee"` (client role ignored) | **Not run** | Verified by code review (`role: 'employee'` hardcoded); live run not confirmed here. |
| AUTH-03 | Register duplicate email (case-insensitive) | `409 Conflict` (`"An account with this email already exists"`) | **Not run** | Handled by `findByEmail` + `ER_DUP_ENTRY` catch. |
| AUTH-04 | Register invalid email / short password (< 8) / > 72-byte password | `400 Bad Request` with validation message | **Not run** | Verified in `server/utils/validation.js`. |
| AUTH-05 | Login with valid credentials via `POST /api/auth/login` | `200 OK`, returns `{ token, user }` without `password_hash` | **Not run** | Live frontend E2E login not yet confirmed per supplied report. |
| AUTH-06 | Login with invalid password or unknown email | `401 Unauthorized` (`"Invalid email or password"`) | **Not run** | Live E2E not yet confirmed. |
| AUTH-07 | Access `GET /api/auth/me` & `GET /api/users/profile` with valid JWT | `200 OK`, returns `data.user` including `created_at` | **Not run** | Frontend `AuthContext` & `ProfilePage` expect `data.user`; live E2E not confirmed. |
| AUTH-08 | Access protected endpoint without token / invalid JWT / expired JWT | `401 Unauthorized` with specific auth error message | **Not run** | Frontend 401 interceptor redirects to `/login`; live E2E not confirmed. |
| AUTH-09 | Frontend protected routes (`/dashboard`, `/tickets`, `/tickets/new`, `/profile`) while logged out | Redirects to `/login` preserving `state.from` | **Not run** | `ProtectedRoute.jsx` implemented; live browser verification not confirmed. |
| AUTH-10 | Frontend public-only routes (`/login`, `/register`) while logged in | Redirects to `/dashboard` | **Not run** | `PublicOnlyRoute.jsx` implemented; live browser verification not confirmed. |
| AUTH-11 | Frontend logout via Sidebar or Topbar | Clears `ssd_auth_token` from `localStorage`, resets `currentUser`, redirects to `/login` | **Not run** | Stateless JWT remains valid server-side until expiration. |
| AUTH-12 | Frontend production build / static checks | Build completes without syntax/bundle errors | **Passed with evidence** | Passed per supplied frontend report (not re-run in this session). |

---

## 3. Database Test Checklist

| ID | Test Scenario | Expected Result | Status | Notes / Evidence |
| --- | --- | --- | --- | --- |
| DB-01 | MySQL pool connection (`GET /api/health/db`) | `200 OK`, `database: "connected"` | **Blocked by environment** | No live MySQL instance available in this documentation session. |
| DB-02 | Schema import (`server/database/schema.sql`) | Creates `smart_service_desk` database and all 4 tables (`users`, `categories`, `tickets`, `comments`) | **Blocked by environment** | File inspected on `origin/backend`; execution not performed here. |
| DB-03 | Foreign keys & referential integrity | All 5 FK constraints created (`RESTRICT`/`SET NULL`/`CASCADE` rules) | **Blocked by environment** | Defined in `schema.sql`; live `information_schema` check not run here. |
| DB-04 | Category seed data (`INSERT IGNORE`) | 5 seeded categories exist; re-running `schema.sql` produces no duplicates | **Blocked by environment** | Seed statements inspected in `schema.sql`. |
| DB-05 | Unique constraints (`uq_users_email`, `uq_categories_name`) | Duplicate emails/category names rejected by MySQL | **Blocked by environment** | Defined in `schema.sql`. |

---

## 4. Ticket Management Test Checklist (Backend Phase 4 & Frontend)

> **Important:** The supplied backend Phase 4 report records **56 passed assertions** for the backend API implementation. Because individual assertion transcripts were not committed to the repository, backend API scenarios below are tied to that aggregate report where noted rather than claiming unverified per-case execution here.

| ID | Test Scenario | Expected Result | Status | Notes / Evidence |
| --- | --- | --- | --- | --- |
| TKT-01 | Backend Phase 4 API test suite (aggregate report) | 56 assertions covering ticket management backend pass | **Passed with evidence** | Supplied backend Phase 4 report records **56 passed assertions**. Not re-run in this session. |
| TKT-02 | Create ticket with valid payload (`POST /api/tickets`) | `201 Created`, `status: "open"`, `assigned_to: null`, `created_by: req.user.id` | **Not run (individually)** | Included in backend Phase 4 scope; frontend UI still uses mock data. |
| TKT-03 | Create ticket with missing fields, invalid priority, or non-existent `category_id` | `400 Bad Request` | **Not run (individually)** | Validation verified in `ticketValidation.js` & `ticketController.js`. |
| TKT-04 | Employee ticket visibility (`GET /api/tickets`, `GET /api/tickets/:id`) | Sees only own created tickets; `403` on others | **Not run (individually)** | Enforced in `ticketModel.findAll` & `canAccessTicket`. |
| TKT-05 | Staff ticket visibility (`GET /api/tickets`, `GET /api/tickets/:id`) | Sees only assigned tickets; `403` on unassigned/others | **Not run (individually)** | Enforced in `ticketModel.findAll` & `canAccessTicket`. |
| TKT-06 | Admin ticket visibility & staff list (`GET /api/tickets`, `GET /api/users/staff`) | Sees all tickets and all `staff` users | **Not run (individually)** | `authorizeRoles('admin')` on `/api/users/staff`. |
| TKT-07 | Search by title (including SQL wildcard escaping for `%`, `_`, `\`) | Case-insensitive substring match without wildcard injection | **Not run (individually)** | `escapeLike()` inspected in `ticketModel.js`. |
| TKT-08 | Filter by `status`, `priority`, and `category_id` / `category` | Returns matching subset; invalid filter returns `400` | **Not run (individually)** | Frontend lacks category filter & uses mismatched labels. |
| TKT-09 | Pagination (`page`, `limit`, max `100`) | Accurate `tickets` slice and `{ total, page, limit, totalPages }` | **Not run (individually)** | Frontend pagination UI not implemented yet. |
| TKT-10 | Admin assign (`assigned_to: <staffId>`) & unassign (`assigned_to: null`) | `200 OK`; rejects non-`staff` target (`400`) & missing user (`404`) | **Not run (individually)** | Non-admin returns `403`. |
| TKT-11 | Status & priority updates (`PUT /api/tickets/:id`) | Staff/admin can update `status`; employee gets `403` on `status` | **Not run (individually)** | Frontend `ticketService.js` currently uses `PATCH` (mismatch). |
| TKT-12 | Ticket comments (`GET`/`POST /api/tickets/:id/comments`) | Chronological list; `201` creation; `403` for unauthorized user | **Not run (individually)** | Max 5,000 chars enforced in `validateCommentInput`. |
| TKT-13 | Unauthorized role access (employee/staff on `/assign`, `DELETE`, `/users/staff`) | `403 Forbidden` | **Not run (individually)** | Guarded via `authorizeRoles('admin')`. |
| TKT-14 | Ticket deletion & comment cascade deletion (`DELETE /api/tickets/:id`) | `200 OK`; ticket & child `comments` rows removed via FK `ON DELETE CASCADE` | **Not run (individually)** | `DELETE` not yet wired on frontend. |
| TKT-15 | Frontend live ticket & comment integration | UI reads/writes MySQL-backed API instead of `mockData.js` | **Failed / Not implemented** | `useTickets.jsx`, `TicketsPage`, `CreateTicketPage`, and `TicketDetailModal` still use mock data. |

---

## 5. Known QA Issues & Discrepancies Found During Inspection

1. **HTTP method mismatch:** `client/src/services/ticketService.js` calls `PATCH /tickets/:id`, while backend implements `PUT /api/tickets/:id`.
2. **Missing backend endpoint:** `ticketService.js` calls `GET /tickets/stats`, which does not exist on `origin/backend`.
3. **Enum/value mismatch:** Frontend mock UI uses `Urgent`, `Pending`, `Closed`, and 6 custom category names; backend MySQL schema uses `low`/`medium`/`high`, `open`/`in_progress`/`resolved`, and 5 seeded category rows.
4. **Password/email validation drift:** Frontend `RegisterPage.jsx` enforces letter+number password rule (not enforced by backend); backend enforces 72-byte max and `.{2,}` TLD (not checked by frontend).
5. **Public categories route:** `GET /api/categories` does not currently include `authenticate` middleware (verify whether intentional for the hackathon).
6. **Staff self-created ticket visibility:** A `staff` user can create a ticket via `POST /api/tickets`, but `canAccessTicket` prevents them from reading it unless an `admin` assigns it back to them.
7. **Unmerged branches:** `origin/backend` and `origin/frontend` are not merged into `main`, blocking unified full-stack testing from `main`.
8. **Missing admin/staff seed:** No script seeds initial `admin`/`staff` accounts; manual MySQL insertion is required before testing role workflows.

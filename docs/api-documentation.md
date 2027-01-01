# Smart Service Desk — API Documentation

> **Source of Truth:** Inspected directly from `origin/backend` (`ad1ad48`): `server/app.js`, `server/routes/*.js`, `server/controllers/*.js`, `server/models/*.js`, `server/middleware/authMiddleware.js`, and `server/utils/*.js`.

---

## 1. General Conventions

- **Base URL (local dev):** `http://localhost:5000` (configured via `PORT` in `server/.env`)
- **Content Type:** `application/json`
- **Authentication:** JWT Bearer token passed in header:
  ```http
  Authorization: Bearer <jwt_token>
  ```
- **Standard Response Envelope:**
  - Success: `{ "success": true, "message"?: "...", "data"?: { ... } }`
  - Error: `{ "success": false, "message": "..." }` (includes `"stack"` only in `NODE_ENV=development` for non-DB errors when `expose !== false`)
- **Database Error Masking:** MySQL/connection errors return HTTP `500` with `"message": "A database error occurred"`.
- **Unknown Routes:** Return HTTP `404` with `"message": "Route not found: <METHOD> <URL>"`.

---

## 2. Health Endpoints

### `GET /api/health`
- **Purpose:** Confirm Express backend is running.
- **Auth:** None (public).
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "status": "ok",
    "message": "Smart Service Desk backend is running",
    "timestamp": "2026-12-31T10:00:00.000Z"
  }
  ```

### `GET /api/health/db`
- **Purpose:** Verify MySQL pool connectivity (`SELECT 1 AS result`).
- **Auth:** None (public).
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "status": "ok",
    "database": "connected",
    "message": "MySQL database connection is healthy",
    "timestamp": "2026-12-31T10:00:00.000Z"
  }
  ```
- **Error `503 Service Unavailable`:** `{ "success": false, "status": "error", "database": "disconnected", "message": "Database connection failed", "timestamp": "..." }`

---

## 3. Authentication Endpoints

### `POST /api/auth/register`
- **Purpose:** Register a new public user account (always assigned role `employee`).
- **Auth:** None (public).
- **Request Body:**
  ```json
  {
    "name": "Priya Patel",
    "email": "priya@example.com",
    "password": "Password123"
  }
  ```
  - `name`: required string, trimmed, max `100` chars.
  - `email`: required valid email, normalized lowercase/trimmed, max `150` chars.
  - `password`: required string, min `8` chars, max `72` UTF-8 bytes.
  - Any supplied `role` field is ignored.
- **Success `201 Created`:**
  ```json
  {
    "success": true,
    "message": "Registration successful",
    "data": {
      "token": "<jwt_token>",
      "user": {
        "id": 1,
        "name": "Priya Patel",
        "email": "priya@example.com",
        "role": "employee"
      }
    }
  }
  ```
- **Error Codes:** `400` (validation failure), `409` (email already exists), `500` (missing `JWT_SECRET` or DB error).

---

### `POST /api/auth/login`
- **Purpose:** Authenticate an existing user and issue a JWT.
- **Auth:** None (public).
- **Request Body:**
  ```json
  {
    "email": "priya@example.com",
    "password": "Password123"
  }
  ```
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "<jwt_token>",
      "user": {
        "id": 1,
        "name": "Priya Patel",
        "email": "priya@example.com",
        "role": "employee"
      }
    }
  }
  ```
- **Error Codes:** `400` (missing/invalid input), `401` (invalid email or password), `500` (missing `JWT_SECRET` or DB error).

---

### `GET /api/auth/me`
- **Purpose:** Return the currently authenticated user's account record (used for session restoration).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin`, `staff`, `employee`.
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "name": "Priya Patel",
        "email": "priya@example.com",
        "role": "employee",
        "created_at": "2026-12-31T10:00:00.000Z"
      }
    }
  }
  ```
- **Error Codes:** `401` (missing, invalid, expired token, or deleted user), `500` (server/DB error).

---

## 4. User Endpoints

### `GET /api/users/profile`
- **Purpose:** Return the authenticated user's profile (consumed by `ProfilePage.jsx`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin`, `staff`, `employee`.
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": 1,
        "name": "Priya Patel",
        "email": "priya@example.com",
        "role": "employee",
        "created_at": "2026-12-31T10:00:00.000Z"
      }
    }
  }
  ```
- **Error Codes:** `401`, `500`.

---

### `GET /api/users/staff`
- **Purpose:** List all users with `role = 'staff'`, ordered by `name ASC, id ASC`, for ticket assignment.
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin` only (`authorizeRoles('admin')`).
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "staff": [
        {
          "id": 2,
          "name": "Jordan Lee",
          "email": "jordan@example.com",
          "role": "staff",
          "created_at": "2026-12-31T09:00:00.000Z"
        }
      ]
    }
  }
  ```
- **Error Codes:** `401`, `403` (non-admin role), `500`.

---

## 5. Category Endpoints

### `GET /api/categories`
- **Purpose:** List all ticket categories ordered by `id ASC`.
- **Auth:** **None currently enforced** on `server/routes/categoryRoutes.js` (public route).
- **Role Permissions:** Public.
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "categories": [
        {
          "id": 1,
          "name": "Technical Support",
          "description": "General technical troubleshooting and support requests"
        }
      ]
    }
  }
  ```
- **Error Codes:** `500` (DB error).

---

## 6. Ticket Endpoints

All `/api/tickets` routes sit behind `router.use(authenticate)` and require a valid Bearer JWT.

### Reusable Ticket Object Shape (`formatTicketRow`)
```json
{
  "id": 10,
  "title": "Unable to connect to VPN",
  "description": "Connection times out after entering credentials.",
  "priority": "high",
  "status": "open",
  "created_by": 1,
  "assigned_to": 2,
  "category_id": 4,
  "created_at": "2026-12-31T10:15:00.000Z",
  "updated_at": "2026-12-31T10:20:00.000Z",
  "category": {
    "id": 4,
    "name": "Network",
    "description": "Connectivity, VPN, Wi-Fi, and network access issues"
  },
  "creator": {
    "id": 1,
    "name": "Priya Patel",
    "email": "priya@example.com",
    "role": "employee"
  },
  "assigned_staff": {
    "id": 2,
    "name": "Jordan Lee",
    "email": "jordan@example.com",
    "role": "staff"
  }
}
```
When unassigned, `assigned_to` and `assigned_staff` are `null`.

---

### `GET /api/tickets`
- **Purpose:** List tickets with role scoping, search, filtering, and pagination.
- **Auth:** Required (Bearer JWT).
- **Role Permissions:**
  - `employee`: own tickets only (`created_by = req.user.id`).
  - `staff`: assigned tickets only (`assigned_to = req.user.id`).
  - `admin`: all tickets.
- **Query Parameters (all optional):**
  - `search` — substring match on `title` (max 200 chars; SQL LIKE wildcards escaped).
  - `status` — `open` | `in_progress` | `resolved`.
  - `priority` — `low` | `medium` | `high`.
  - `category_id` (or alias `category`) — positive integer category ID.
  - `page` — positive integer (default `1`).
  - `limit` — positive integer, max `100` (default `10`).
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "tickets": [ "<ticket object>" ],
      "pagination": {
        "total": 1,
        "page": 1,
        "limit": 10,
        "totalPages": 1
      }
    }
  }
  ```
- **Error Codes:** `400` (invalid query param), `401`, `500`.

---

### `POST /api/tickets`
- **Purpose:** Create a new support ticket (always initialized with `status: 'open'`, `assigned_to: null`, `created_by: req.user.id`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin`, `staff`, `employee`.
- **Request Body:**
  ```json
  {
    "title": "Unable to connect to VPN",
    "description": "Connection times out after entering credentials.",
    "priority": "high",
    "category_id": 4
  }
  ```
  - All 4 fields are required (`title` max 200 chars; `priority` in `low | medium | high`; `category_id` must exist in `categories`).
- **Success `201 Created`:**
  ```json
  {
    "success": true,
    "message": "Ticket created successfully",
    "data": {
      "ticket": "<ticket object>"
    }
  }
  ```
- **Error Codes:** `400` (validation failure or non-existent `category_id`), `401`, `500`.

---

### `GET /api/tickets/:id`
- **Purpose:** Retrieve full details of a single ticket.
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin` (any), `employee` (own only), `staff` (assigned only).
- **Path Parameters:** `id` — positive integer ticket ID.
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "ticket": "<ticket object>"
    }
  }
  ```
- **Error Codes:** `400` (invalid ticket ID), `401`, `403` (no access to ticket), `404` (ticket not found), `500`.

---

### `PUT /api/tickets/:id`
- **Purpose:** Update permitted fields on a ticket (`title`, `description`, `priority`, `status`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:**
  - `admin`: any ticket; `title`, `description`, `priority`, `status`.
  - `staff`: assigned tickets only; `title`, `description`, `priority`, `status`.
  - `employee`: own tickets only; `title`, `description`, `priority` (cannot set `status`).
  - Non-admins sending `assigned_to` receive `403` (`"Only admins can assign staff to tickets"`). Note: use `POST /api/tickets/:id/assign` to actually assign/unassign staff.
- **Path Parameters:** `id` — positive integer ticket ID.
- **Request Body (at least one allowed field required):**
  ```json
  {
    "title": "Updated VPN issue title",
    "description": "Updated troubleshooting details.",
    "priority": "medium",
    "status": "in_progress"
  }
  ```
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Ticket updated successfully",
    "data": {
      "ticket": "<ticket object>"
    }
  }
  ```
- **Error Codes:** `400` (invalid ID, invalid field value, or no valid fields supplied), `401`, `403` (no access to ticket, employee changing `status`, or non-admin sending `assigned_to`), `404` (ticket not found), `500`.

---

### `POST /api/tickets/:id/assign`
- **Purpose:** Assign a ticket to a `staff` user or unassign it (`assigned_to: null`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin` only (`authorizeRoles('admin')`).
- **Path Parameters:** `id` — positive integer ticket ID.
- **Request Body (assign):** `{ "assigned_to": 2 }`
- **Request Body (unassign):** `{ "assigned_to": null }`
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Ticket assigned successfully",
    "data": {
      "ticket": "<ticket object>"
    }
  }
  ```
  *(When `assigned_to` is `null`, `message` is `"Ticket unassigned successfully"`.)*
- **Error Codes:** `400` (invalid ticket ID, missing/invalid `assigned_to`, or target user role is not `staff`), `401`, `403` (non-admin), `404` (ticket or target staff user not found), `500`.

---

### `DELETE /api/tickets/:id`
- **Purpose:** Permanently delete a ticket (cascades to delete its comments via FK `ON DELETE CASCADE`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin` only (`authorizeRoles('admin')`).
- **Path Parameters:** `id` — positive integer ticket ID.
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "message": "Ticket deleted successfully"
  }
  ```
- **Error Codes:** `400` (invalid ticket ID), `401`, `403` (non-admin), `404` (ticket not found), `500`.

---

## 7. Comment Endpoints

### Reusable Comment Object Shape (`formatCommentRow`)
```json
{
  "id": 5,
  "ticket_id": 10,
  "user_id": 2,
  "message": "Checking VPN gateway logs now.",
  "created_at": "2026-12-31T10:30:00.000Z",
  "author": {
    "id": 2,
    "name": "Jordan Lee",
    "email": "jordan@example.com",
    "role": "staff"
  }
}
```

### `GET /api/tickets/:id/comments`
- **Purpose:** List all comments for a ticket ordered chronologically (`created_at ASC, id ASC`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin` (any), `employee` (own ticket only), `staff` (assigned ticket only).
- **Path Parameters:** `id` — positive integer ticket ID.
- **Success `200 OK`:**
  ```json
  {
    "success": true,
    "data": {
      "comments": [ "<comment object>" ]
    }
  }
  ```
- **Error Codes:** `400` (invalid ticket ID), `401`, `403` (no access to ticket), `404` (ticket not found), `500`.

---

### `POST /api/tickets/:id/comments`
- **Purpose:** Add a comment to a ticket (`user_id` is always set from `req.user.id`).
- **Auth:** Required (Bearer JWT).
- **Role Permissions:** `admin` (any), `employee` (own ticket only), `staff` (assigned ticket only).
- **Path Parameters:** `id` — positive integer ticket ID.
- **Request Body:**
  ```json
  {
    "message": "Checking VPN gateway logs now."
  }
  ```
  - `message`: required non-empty string, trimmed, max `5,000` chars.
- **Success `201 Created`:**
  ```json
  {
    "success": true,
    "message": "Comment added successfully",
    "data": {
      "comment": "<comment object>"
    }
  }
  ```
- **Error Codes:** `400` (invalid ticket ID or invalid `message`), `401`, `403` (no access to ticket), `404` (ticket not found), `500`.

---

## 8. Discrepancy Note (Frontend Stubs)

`client/src/services/ticketService.js` on `origin/frontend` currently contains prepared stubs that differ from the backend above:
- Calls `PATCH /tickets/:id` instead of `PUT /api/tickets/:id`.
- Declares `GET /tickets/stats`, which **does not exist** on `origin/backend`.
- Missing service wrappers for `POST /api/tickets/:id/assign`, `DELETE /api/tickets/:id`, `GET /api/tickets/:id/comments`, `POST /api/tickets/:id/comments`, and `GET /api/users/staff`.

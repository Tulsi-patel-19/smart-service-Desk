# Smart Service Desk — Ticket Management & Lifecycle

> **Source of Truth:** Backend Phase 4 implementation inspected directly from `origin/backend` (`ad1ad48`). Frontend ticket progress inspected from `origin/frontend` (`373d14e`).  
> **Implementation Status:**
> - **Backend (`origin/backend`):** Fully implemented across `ticketRoutes.js`, `ticketController.js`, `commentController.js`, `categoryRoutes.js`, `userRoutes.js`, models, and `ticketValidation.js`. Supplied Phase 4 backend report records **56 passed assertions**.
> - **Frontend (`origin/frontend`):** UI screens exist (`DashboardPage`, `TicketsPage`, `CreateTicketPage`, `TicketDetailModal`), and stub services exist (`ticketService.js`, `categoryService.js`), **but live API integration is not yet connected** — the UI currently operates on in-memory mock data (`mockData.js`).

---

## 1. Ticket Lifecycle Workflow

```mermaid
flowchart TD
    A["1. Employee creates ticket\n(POST /api/tickets)"] --> B["2. Ticket saved with\nstatus = 'open', assigned_to = NULL"]
    B --> C["3. Admin reviews ticket\n(GET /api/tickets, GET /api/users/staff)"]
    C --> D["4. Admin assigns staff member\n(POST /api/tickets/:id/assign)"]
    D --> E["5. Staff investigates & updates status\nto 'in_progress' (PUT /api/tickets/:id)"]
    E --> F["6. Staff & employee communicate\nvia comments (POST /api/tickets/:id/comments)"]
    F --> G["7. Staff resolves issue & updates\nstatus to 'resolved' (PUT /api/tickets/:id)"]
    G --> H["8. Employee views resolution\n(GET /api/tickets/:id & comments)"]

    D -. "Optional: Admin unassigns\n(assigned_to: null)" .-> C
    G -. "Optional: Admin/Staff updates\nstatus back if needed" .-> E
```

### Status & Priority Values (Backend Source of Truth)
- **Allowed `status` values:** `open`, `in_progress`, `resolved` (default on creation: `open`).
- **Allowed `priority` values:** `low`, `medium`, `high` (required on creation).
- **Note on transitions:** The backend validates that `status` is one of the three allowed enum values, and blocks `employee` from supplying `status` in `PUT /api/tickets/:id`. It does not currently enforce a restricted transition matrix between `open`, `in_progress`, and `resolved` for `staff`/`admin`.

---

## 2. Backend Phase 4 Features (`origin/backend`)

### 2.1 Ticket Creation (`POST /api/tickets`)
- Accessible to any authenticated user (`admin`, `staff`, `employee`).
- Requires `title` (non-empty, max `200` chars), `description` (non-empty), `priority` (`low | medium | high`), and `category_id` (positive integer referencing an existing row in `categories`).
- Server ignores any client-supplied `created_by`, `status`, or `assigned_to`: always sets `created_by = req.user.id`, `status = 'open'`, and `assigned_to = NULL`.

### 2.2 Ticket Listing (`GET /api/tickets`)
- Role-scoped automatically in `ticketModel.findAll()`:
  - `employee`: filters `t.created_by = req.user.id`
  - `staff`: filters `t.assigned_to = req.user.id`
  - `admin`: returns all tickets
- Sorted newest first: `ORDER BY t.created_at DESC, t.id DESC`.
- Joins `categories`, creator `users`, and optional `assigned_staff` `users`.

### 2.3 Ticket Details (`GET /api/tickets/:id`)
- Validates `:id` as a positive integer (`400` otherwise).
- Returns `404` if ticket does not exist.
- Checks `canAccessTicket(req.user, ticket)` (`403` otherwise):
  - `admin` → always allowed
  - `employee` → `ticket.created_by === user.id`
  - `staff` → `ticket.assigned_to === user.id`

### 2.4 Search, Filtering & Pagination
Supported query parameters on `GET /api/tickets` (validated in `server/utils/ticketValidation.js`):

| Parameter | Type | Default | Rules |
| --- | --- | --- | --- |
| `search` | string | `null` | Trimmed, max `200` chars; matches `t.title LIKE '%<escaped>%'` (`\`, `%`, `_` escaped) |
| `status` | string | `null` | Case-insensitive; must be `open`, `in_progress`, or `resolved` |
| `priority` | string | `null` | Case-insensitive; must be `low`, `medium`, or `high` |
| `category_id` (alias: `category`) | positive integer | `null` | Filters `t.category_id = ?` |
| `page` | positive integer | `1` | Used to compute SQL `OFFSET (page - 1) * limit` |
| `limit` | positive integer | `10` | Max `100` |

Pagination response object returned inside `data.pagination`:
```json
{
  "total": 25,
  "page": 1,
  "limit": 10,
  "totalPages": 3
}
```
When `total` is `0`, `totalPages` is `0`.

### 2.5 Ticket Assignment & Unassignment (`POST /api/tickets/:id/assign`)
- Restricted via `authorizeRoles('admin')`.
- Request body requires `assigned_to` key:
  - Positive integer: verifies target user exists (`404` if missing) and has `role === 'staff'` (`400` if target is `employee` or `admin`).
  - `null`: unassigns the ticket (`assigned_to = NULL`).
- Updates `updated_at = CURRENT_TIMESTAMP` and returns the updated enriched ticket object.

### 2.6 Ticket Updates (`PUT /api/tickets/:id`)
- Requires ticket access via `canAccessTicket(req.user, ticket)` (`403` otherwise).
- At least one valid field must be provided: `title`, `description`, `priority`, `status`.
- Role guards inside `validateUpdateTicketInput`:
  - `employee` sending `status` → `403` (`"Employees cannot change ticket status"`).
  - Non-`admin` sending `assigned_to` → `403` (`"Only admins can assign staff to tickets"`).
  - Even for `admin`, `assigned_to` is **not** updated via `PUT /api/tickets/:id` (it is omitted from `ALLOWED_UPDATE_COLUMNS`); use `POST /api/tickets/:id/assign`.
- `category_id` is not currently updatable via `PUT /api/tickets/:id`.

### 2.7 Comments (`GET` & `POST /api/tickets/:id/comments`)
- Protected by `authenticate` and `canAccessTicket(req.user, ticket)`.
- `GET`: returns comments ordered chronologically (`ORDER BY cm.created_at ASC, cm.id ASC`) with nested `author` object (`id`, `name`, `email`, `role`).
- `POST`: requires non-empty `message` string (trimmed, max `5,000` chars). Always derives `user_id` from `req.user.id`.

### 2.8 Ticket Deletion (`DELETE /api/tickets/:id`)
- Restricted via `authorizeRoles('admin')`.
- Deletes the ticket row from `tickets` (`404` if not found).
- Associated rows in `comments` are automatically removed by MySQL foreign key `fk_comments_ticket_id` (`ON DELETE CASCADE`).

---

## 3. Frontend Phase 4 Progress & Discrepancies (`origin/frontend`)

The frontend currently provides UI layouts and prepared service files, **not** live ticket integration:

| Component / Service | Current State | Discrepancy / Pending Work |
| --- | --- | --- |
| `useTickets.jsx` | Reads/writes `mockData.js` | Must be wired to `ticketService.js` + `AuthContext` |
| `CreateTicketPage.jsx` | Submits to in-memory mock array; uses `CURRENT_USER` & `TEAM_MEMBERS` | Needs live `GET /api/categories` + `POST /api/tickets` |
| `TicketsPage.jsx` | Client-side filters on mock data; no category filter or pagination UI | Needs server-side search, status, priority, `category_id`, `page`, `limit` |
| `TicketDetailModal.jsx` | Uses mock `onStatusChange` and `onAddComment` | Needs live comments, role-gated status/priority/assign/delete controls |
| `ticketService.js` | Prepared stub (unused by UI) | Calls `PATCH /tickets/:id` instead of `PUT /api/tickets/:id`; defines non-existent `GET /tickets/stats`; missing `delete`, `assign`, `comments` methods |
| `categoryService.js` | Prepared stub (unused by UI) | Not yet called by forms/filters |
| `userService.js` | Only wraps `GET /users/profile` | Missing `GET /api/users/staff` wrapper |
| `constants.js` | Uses `Urgent`, `Pending`, `Closed` and 6 custom category strings | Backend supports `low/medium/high`, `open/in_progress/resolved`, and 5 seeded MySQL categories |

Full endpoint details are documented in [API Documentation](./api-documentation.md).

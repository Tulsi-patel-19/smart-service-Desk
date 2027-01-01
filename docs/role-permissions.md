# Smart Service Desk — Role-Based Permission Matrix

> **Source of Truth:** Verified directly against `server/middleware/authMiddleware.js`, `server/routes/*.js`, `server/controllers/ticketController.js`, `server/controllers/commentController.js`, `server/controllers/userController.js`, and `server/utils/ticketValidation.js` on `origin/backend` (`ad1ad48`).  
> **Frontend Note:** `client/src/components/Sidebar.jsx` adapts labels and visibility for UX only. All security enforcement happens on the Express backend.

---

## 1. Roles Overview

| Role | DB Value (`users.role`) | Provisioning | Description |
| --- | --- | --- | --- |
| Employee | `'employee'` | Public `POST /api/auth/register` (default & enforced) | End user who creates and tracks their own IT support tickets. |
| Staff | `'staff'` | Internal DB provisioning (not via public signup) | Support technician who works on and resolves assigned tickets. |
| Admin | `'admin'` | Internal DB provisioning (not via public signup) | Service desk administrator with full visibility, assignment, and deletion rights. |

---

## 2. Role-Based Permission Matrix

| Capability / Action | Endpoint | Employee | Staff | Admin | Enforcement Reference |
| --- | --- | :---: | :---: | :---: | --- |
| Register account (as `employee`) | `POST /api/auth/register` | Public | Public | Public | `authController.register` forces `role: 'employee'` |
| Log in | `POST /api/auth/login` | Public | Public | Public | `authController.login` |
| View own session user | `GET /api/auth/me` | Yes | Yes | Yes | `authenticate` |
| View own profile | `GET /api/users/profile` | Yes | Yes | Yes | `authenticate` |
| View categories | `GET /api/categories` | Yes (Public) | Yes (Public) | Yes (Public) | No `authenticate` middleware currently |
| View staff list | `GET /api/users/staff` | **No** (`403`) | **No** (`403`) | Yes | `authorizeRoles('admin')` |
| Create ticket | `POST /api/tickets` | Yes | Yes | Yes | `authenticate`; sets `created_by = req.user.id` |
| View own created tickets | `GET /api/tickets`, `GET /api/tickets/:id` | Yes | Only if also assigned | Yes | `ticketModel.findAll` & `canAccessTicket` |
| View assigned tickets | `GET /api/tickets`, `GET /api/tickets/:id` | Own only | Yes | Yes | `ticketModel.findAll` & `canAccessTicket` |
| View all tickets | `GET /api/tickets` | **No** (scoped) | **No** (scoped) | Yes | `ticketModel.findAll` |
| Update permitted fields (`title`, `description`, `priority`) | `PUT /api/tickets/:id` | Own tickets only | Assigned tickets only | Any ticket | `canAccessTicket` + `validateUpdateTicketInput` |
| Change ticket `status` | `PUT /api/tickets/:id` | **No** (`403`) | Assigned tickets only | Any ticket | `validateUpdateTicketInput` (`role === 'employee'`) |
| Assign / unassign staff | `POST /api/tickets/:id/assign` | **No** (`403`) | **No** (`403`) | Yes | `authorizeRoles('admin')` |
| Send `assigned_to` in `PUT /api/tickets/:id` | `PUT /api/tickets/:id` | **No** (`403`) | **No** (`403`) | Ignored (use `/assign`) | `validateUpdateTicketInput` + `ALLOWED_UPDATE_COLUMNS` |
| View comments on ticket | `GET /api/tickets/:id/comments` | Own tickets only | Assigned tickets only | Any ticket | `canAccessTicket` |
| Add comments on ticket | `POST /api/tickets/:id/comments` | Own tickets only | Assigned tickets only | Any ticket | `canAccessTicket`; sets `user_id = req.user.id` |
| Delete ticket (cascades comments) | `DELETE /api/tickets/:id` | **No** (`403`) | **No** (`403`) | Yes | `authorizeRoles('admin')` |

---

## 3. Subtle Implementation Notes

1. **Staff ticket creation:** `POST /api/tickets` only requires `authenticate`, so `staff` (and `admin`) can technically create tickets. However, `canAccessTicket` checks `ticket.assigned_to === user.id` for `staff` — meaning a `staff` user cannot subsequently view a ticket they created unless an `admin` assigns it to them.
2. **Assignment target restriction:** `POST /api/tickets/:id/assign` strictly checks `targetUser.role !== 'staff'`. Tickets cannot be assigned to `employee` or `admin` accounts.
3. **Update restrictions:** `PUT /api/tickets/:id` allows `title`, `description`, `priority`, and (for non-employees) `status`. It does not allow changing `category_id` or `created_by`.
4. **Admin/Staff provisioning:** Because `schema.sql` seeds no users and public registration always sets `role = 'employee'`, `admin` and `staff` accounts must be created directly in MySQL (using a bcrypt hash) until an internal admin user-management endpoint exists.

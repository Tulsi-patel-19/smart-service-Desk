# Smart Service Desk — Initial Pre-Implementation Requirements Draft

> [!NOTE]
> **Superseded Draft:** This file was created during initial planning before inspecting the `origin/backend` (`ad1ad48`) and `origin/frontend` (`373d14e`) branches. Some draft terms here (such as `requester`/`agent`, `ticket_number`, `is_internal`, `pending`/`closed`/`urgent`) differ from the **actual** implementation.  
> For the authoritative Phase 1–4 documentation derived from the codebase, see [Project Overview](./project-overview.md), [Database Design](./database-design.md), [Authentication](./authentication.md), [Ticket Management](./ticket-management.md), [API Documentation](./api-documentation.md), and [Role Permissions](./role-permissions.md).

> **Document Status:** Draft (Pre-Implementation Planning)  
> **Implementation Status:** **No application features are implemented yet.** Only the initial repository (`README.md`, commit `b5b4701`) and these planning documents exist. All features and requirements listed below are **Planned**.

---

## 1. Current Project Status

| Area | Status | Notes |
| --- | --- | --- |
| Repository initialization (`README.md`) | **Completed** | Initial commit present; no application source code yet. |
| Initial documentation (`docs/`) | **Completed** | Requirements, proposed database design, and planned API docs. |
| Technology stack selection | **Planned (TBD)** | Frontend, backend, database engine, and auth mechanism not yet selected. |
| Database schema & migrations | **Planned** | Proposed design documented in [`database-design.md`](./database-design.md). |
| Backend REST API | **Planned** | Initial planned endpoints documented in [`api-documentation.md`](./api-documentation.md). |
| Authentication & authorization | **Planned** | Not implemented. |
| Frontend / UI | **Planned** | Not implemented. |
| Automated testing & CI/CD | **Planned** | Not implemented. |

---

## 2. Project Overview

**Smart Service Desk** is a planned web-based IT and customer support ticketing system designed to help teams capture, categorize, prioritize, assign, track, and resolve service requests from a single centralized workspace.

The initial release scope focuses on core service desk workflows:
- User accounts and role-based access control (RBAC)
- Ticket creation, categorization, prioritization, assignment, and lifecycle tracking
- Threaded ticket conversations supporting both public replies and internal agent notes
- Basic filtering, search, and status visibility

Potential future enhancements (such as SLA tracking, automated routing/triage, email notifications, and reporting dashboards) are separated from the core initial scope so the team can deliver incrementally.

---

## 3. Problem Statement

Organizations and support teams handling requests through ad-hoc channels (email threads, chat messages, spreadsheets, or verbal handoffs) commonly encounter:

1. **Lost or untracked requests:** Without a single system of record, issues fall through the cracks or get duplicated.
2. **Unclear ownership and priority:** Teams lack visibility into who is handling each request and which issues are most urgent.
3. **Fragmented communication:** Context, status updates, and internal troubleshooting notes get scattered across multiple tools.
4. **No structured categorization:** Missing categories make it difficult to route work or understand recurring problem areas.
5. **Limited transparency for requesters:** End users have no self-service way to check ticket progress without repeatedly following up with support staff.

Smart Service Desk aims to address these problems with a structured, auditable, role-aware ticketing workflow.

---

## 4. User Roles

All roles below are **Planned**. None are currently implemented.

| Role Identifier | Display Name | Description | Planned Permissions |
| --- | --- | --- | --- |
| `requester` | End User / Requester | Submits support requests and monitors their own tickets. | - Manage own profile<br>- View active categories<br>- Create tickets<br>- View and filter own tickets<br>- View and post **public** comments on own tickets<br>- Reopen or close own resolved tickets (policy TBD) |
| `agent` | Support Agent | Handles, investigates, and resolves support tickets. | - All requester abilities for own profile<br>- View all tickets (or team queue) with filtering/search<br>- Create tickets (including on behalf of a requester, if enabled later)<br>- Update ticket status, priority, category, and assignee<br>- View and post both **public** comments and **internal** notes |
| `admin` | Administrator | Manages platform configuration, categories, and user accounts. | - All `agent` permissions<br>- Create, view, update, and deactivate user accounts<br>- Assign/change user roles<br>- Create, update, and deactivate/archive ticket categories<br>- Delete or archive tickets (policy TBD) |

---

## 5. Core Features (Planned)

> **Reminder:** Every feature below is **Planned** and has **not** been implemented.

### 5.1 Core Scope (MVP / Phase 1 — Planned)
- **Account Management & Access Control** — User registration/provisioning, sign-in, sign-out, profile retrieval, and role-based authorization (`requester`, `agent`, `admin`).
- **Category Management** — Admin-managed list of active/inactive ticket categories for organizing requests.
- **Ticket Lifecycle Management** — Create, view, list/filter, assign, update priority/category, and transition tickets across statuses (`open`, `in_progress`, `pending`, `resolved`, `closed`).
- **Comments & Internal Notes** — Chronological discussion thread per ticket with a visibility flag separating requester-visible replies from agent/admin-only internal notes.
- **Basic Search & Filtering** — Filter ticket lists by status, priority, category, assignee, requester, and keyword search.

### 5.2 Future Enhancements (Post-MVP — Planned, Out of Initial Scope)
- **Smart Assistance / Automated Triage** — Suggested category/priority classification, duplicate ticket detection, or AI-assisted reply drafts.
- **Notifications** — Email/in-app alerts for ticket creation, assignment, status changes, and new public comments.
- **File Attachments** — Upload and download screenshots/logs attached to tickets or comments.
- **SLA Tracking & Escalations** — Response/resolution target timers and overdue alerts.
- **Dashboards & Reporting** — Ticket volume, resolution time, backlog aging, and category breakdown metrics.
- **Audit History** — Immutable log of ticket field changes (status, assignee, priority, category).

---

## 6. Functional Requirements (Planned)

All requirements below have status **Planned** (not yet implemented).

### 6.1 Authentication & User Management (`FR-AUTH`, `FR-USER`)

| ID | Requirement | Role(s) | Status |
| --- | --- | --- | --- |
| FR-AUTH-01 | The system shall allow users to authenticate with email and password and receive a valid session or token. | All | Planned |
| FR-AUTH-02 | The system shall allow authenticated users to sign out and invalidate their active session/token (exact mechanism TBD). | All | Planned |
| FR-AUTH-03 | The system shall allow authenticated users to view and update basic details of their own profile (e.g., full name), without modifying their own role or active status. | All | Planned |
| FR-USER-01 | The system shall allow administrators to list, view, create, update, and deactivate user accounts. | `admin` | Planned |
| FR-USER-02 | The system shall enforce unique email addresses across all user accounts (case-insensitive). | System | Planned |
| FR-USER-03 | The system shall prevent deactivated (`is_active = false`) users from signing in while preserving their historical tickets and comments. | System | Planned |
| FR-USER-04 | The system shall enforce role-based access control on every protected operation and reject unauthorized requests. | System | Planned |

### 6.2 Category Management (`FR-CAT`)

| ID | Requirement | Role(s) | Status |
| --- | --- | --- | --- |
| FR-CAT-01 | The system shall allow authenticated users to list active categories for ticket classification and filtering. | All | Planned |
| FR-CAT-02 | The system shall allow administrators to view all categories (including inactive ones), create new categories, update name/description, and activate/deactivate categories. | `admin` | Planned |
| FR-CAT-03 | The system shall enforce unique category names (case-insensitive). | System | Planned |
| FR-CAT-04 | Deactivating a category shall prevent new ticket assignment to it (unless reactivated) without breaking existing tickets that reference it. | System | Planned |

### 6.3 Ticket Management (`FR-TKT`)

| ID | Requirement | Role(s) | Status |
| --- | --- | --- | --- |
| FR-TKT-01 | The system shall allow authenticated users to create a ticket with a required title and description, optional category, and priority (defaulting to `medium`). | All | Planned |
| FR-TKT-02 | On creation, the system shall assign a unique human-readable ticket identifier (e.g., `SSD-1001`), set initial status to `open`, and record the creator as `requester_id`. | System | Planned |
| FR-TKT-03 | The system shall allow requesters to view and list only tickets where they are the requester. | `requester` | Planned |
| FR-TKT-04 | The system shall allow agents and administrators to view and list all tickets, with pagination, sorting, and filtering by status, priority, category, assignee, requester, and search query. | `agent`, `admin` | Planned |
| FR-TKT-05 | The system shall allow agents and administrators to update a ticket's `status`, `priority`, `category_id`, `assigned_to`, `title`, and `description`. | `agent`, `admin` | Planned |
| FR-TKT-06 | The system shall only allow assignment (`assigned_to`) to active users with role `agent` or `admin`. | System | Planned |
| FR-TKT-07 | The system shall automatically record `resolved_at` when a ticket enters `resolved` status and `closed_at` when it enters `closed` status (and clear them if reopened, per transition rules). | System | Planned |
| FR-TKT-08 | The system shall validate status transitions according to the workflow defined in Section 7. | System | Planned |
| FR-TKT-09 | The system shall allow administrators to delete tickets only if hard deletion is enabled by policy; otherwise soft-delete/close is preferred (policy TBD). | `admin` | Planned |

### 6.4 Comments & Internal Notes (`FR-CMT`)

| ID | Requirement | Role(s) | Status |
| --- | --- | --- | --- |
| FR-CMT-01 | The system shall allow requesters to view and add public comments (`is_internal = false`) on their own tickets. | `requester` | Planned |
| FR-CMT-02 | The system shall allow agents and administrators to view all comments (public and internal) and post either public replies or internal notes (`is_internal = true`) on any ticket. | `agent`, `admin` | Planned |
| FR-CMT-03 | The system shall strictly hide internal notes (`is_internal = true`) from requesters in all API responses and UI views. | System | Planned |
| FR-CMT-04 | The system shall display ticket comments in chronological order (`created_at` ascending by default) with author details and timestamps. | All | Planned |
| FR-CMT-05 | The system shall prevent requesters from setting `is_internal = true` when posting a comment (reject or ignore per API contract). | System | Planned |

---

## 7. Proposed Ticket Status Workflow (Planned)

Initial proposed status values:

- `open` — Newly submitted ticket awaiting triage or active work.
- `in_progress` — An agent is actively working on the ticket.
- `pending` — Work is paused awaiting additional information from the requester or an external party.
- `resolved` — A solution has been provided; awaiting confirmation or auto-closure.
- `closed` — Ticket is finalized.

```mermaid
stateDiagram-v2
    [*] --> open
    open --> in_progress
    open --> pending
    open --> resolved
    open --> closed
    in_progress --> pending
    in_progress --> resolved
    in_progress --> closed
    pending --> in_progress
    pending --> resolved
    pending --> closed
    resolved --> closed
    resolved --> open: Reopen
    closed --> open: Reopen (policy TBD)
```

---

## 8. Non-Functional Requirements (Planned / Guiding Targets)

These targets are initial baselines to guide future implementation (none are implemented or verified yet):

- **Security:** Passwords must be stored using a strong adaptive hash (e.g., Argon2id or bcrypt); never stored in plaintext. All inputs must be validated and parameterized to prevent injection attacks.
- **Authorization:** Enforce server-side RBAC on every request; never rely solely on client-side checks.
- **Data Integrity:** Use relational foreign keys and uniqueness constraints to protect data consistency (see [`database-design.md`](./database-design.md)).
- **Auditability:** Track creation and modification timestamps (`created_at`, `updated_at`) on all primary records.
- **Maintainability:** Keep API responses, error structures, and validation rules consistent across endpoints (see [`api-documentation.md`](./api-documentation.md)).

---

## 9. Open Decisions (TBD)

The following decisions must be finalized before implementation begins:

1. **Tech Stack:** Backend language/framework, frontend framework, and relational database engine (e.g., PostgreSQL vs. MySQL vs. SQLite).
2. **Primary Key Strategy:** UUID vs. auto-incrementing integer IDs.
3. **Authentication Strategy:** Stateless JWT vs. server-side HTTP-only session cookies, and whether self-registration is enabled for requesters or invite/admin-only.
4. **Reopen & Edit Rules:** Whether requesters can edit their own ticket title/description after creation, edit/delete comments, or reopen `closed` tickets.
5. **Ticket Deletion Policy:** Soft-delete/archive vs. hard delete for `admin`.
6. **Smart / Automation Scope:** Which specific automated features (e.g., auto-categorization, priority suggestions, SLA alerts) are prioritized after MVP.

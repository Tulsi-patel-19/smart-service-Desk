# Smart Service Desk — Project Overview

> **Scope:** Phase 1–4 documentation derived from the actual repository branches as of commit `ad1ad48` (`origin/backend`), `373d14e` (`origin/frontend`), and `b5b4701` (`main`).  
> **Integration Note:** `main` currently holds the initial `README.md` and `docs/`. Backend Phases 2–4 live on `origin/backend`, and frontend Phases 1 & 3 live on `origin/frontend` (PR ref `refs/pull/1/head`). The branches have not yet been merged into `main`.

---

## 1. Project Overview & Objectives

**Smart Service Desk** is a centralized IT support ticket management platform built as a hackathon project. It replaces scattered email threads, chat messages, and spreadsheets with a structured, role-aware web application where employees submit requests, administrators triage and assign work, and support staff resolve tickets with full conversation history.

### Key Objectives
- Provide a single system of record for IT support tickets backed by MySQL.
- Enforce secure authentication (`bcryptjs` password hashing + JWT Bearer tokens) and server-side role-based access control (`admin`, `staff`, `employee`).
- Support the complete core ticket lifecycle: creation, search, filtering, pagination, assignment/unassignment, status and priority updates, threaded comments, and admin deletion.
- Deliver a responsive React workspace styled with Tailwind CSS with protected routing and session restoration.

---

## 2. Problem Statement

Teams managing internal IT support requests without a dedicated ticketing system commonly face:
1. **Lost or untracked requests:** Issues sent via chat or email are easily missed or duplicated.
2. **Unclear ownership and priority:** Managers cannot quickly see who owns an issue or which requests need urgent attention.
3. **Fragmented communication:** Troubleshooting updates and follow-ups live across disconnected channels.
4. **Inconsistent categorization:** Missing categories make filtering and triage difficult.
5. **Poor requester visibility:** Employees must repeatedly ping IT staff to ask whether their request is being handled.

---

## 3. Proposed Solution

Smart Service Desk separates responsibilities across three coordinated layers:
- **MySQL Relational Database (`smart_service_desk`):** Persists `users`, `categories`, `tickets`, and `comments` with foreign keys, uniqueness constraints, and indexes.
- **Express.js REST API (`server/`):** Exposes authenticated, role-enforced JSON endpoints for registration, login, user profiles, staff lookup, categories, tickets, and comments.
- **React + Vite Client (`client/`):** Provides public login/registration screens and a protected workspace with role-aware navigation, session hydration, and prepared API service modules.

---

## 4. Implementation Status Summary (Phases 1–4)

| Phase | Area | Backend (`origin/backend`) | Frontend (`origin/frontend`) | Notes |
| --- | --- | --- | --- | --- |
| Phase 1 | Project setup & architecture | Implemented (`server/`) | Implemented (`client/`) | Separate feature branches; not yet merged to `main`. |
| Phase 2 | MySQL schema & DB connection | Implemented (`schema.sql`, `config/db.js`, `/api/health/db`) | N/A | 4 tables + 5 seeded categories. |
| Phase 3 | Authentication & user profile | Implemented (`/api/auth/*`, `/api/users/profile`) | Implemented (`AuthContext`, route guards, Login/Register/Profile pages) | Frontend build/static checks passed per supplied report; live E2E auth testing not yet confirmed. |
| Phase 4 | Ticket management & comments | Implemented (`/api/categories`, `/api/users/staff`, `/api/tickets/*`) | UI shell exists using **mock data** (`mockData.js`); service stubs prepared | Backend Phase 4 report records 56 passed assertions. Live frontend integration is **not** implemented yet. |

---

## 5. Technology Stack

### Frontend (`client/`)
| Technology | Version (`package.json`) | Role |
| --- | --- | --- |
| React | `^19.1.0` | UI component library |
| React DOM | `^19.1.0` | DOM rendering |
| Vite | `^6.3.5` | Dev server & production bundler |
| JavaScript (JSX) | ES Modules (`"type": "module"`) | Application source language |
| Tailwind CSS / `@tailwindcss/vite` | `^4.1.7` | Utility-first styling |
| Axios | `^1.9.0` | HTTP client with interceptors |
| React Router DOM | `^7.6.0` | Client-side routing & guards |

### Backend (`server/`)
| Technology | Version (`package.json`) | Role |
| --- | --- | --- |
| Node.js | Runtime (CommonJS) | Server runtime |
| Express.js | `^5.3.0` | HTTP framework & routing |
| `mysql2` (`mysql2/promise`) | `^3.27.0` | MySQL connection pool & queries |
| `jsonwebtoken` | `^9.0.3` | JWT signing & verification |
| `bcryptjs` | `^3.0.3` | Adaptive password hashing (12 salt rounds) |
| `cors` | `^2.8.6` | Cross-Origin Resource Sharing middleware |
| `dotenv` | `^18.0.10` | Environment variable loading |

### Database
| Technology | Details |
| --- | --- |
| MySQL | Database `smart_service_desk`, engine `InnoDB`, charset `utf8mb4`, collation `utf8mb4_unicode_ci` |

---

## 6. Related Documentation

- [Architecture & Folder Structure](./architecture.md)
- [Setup Guide](./setup-guide.md)
- [Database Design](./database-design.md)
- [Authentication](./authentication.md)
- [Ticket Management & Lifecycle](./ticket-management.md)
- [API Documentation](./api-documentation.md)
- [Role-Based Permission Matrix](./role-permissions.md)
- [Testing & QA Checklist](./testing-and-qa.md)

# Smart Service Desk — Database Design

> **Source of Truth:** Inspected directly from `server/database/schema.sql`, `server/config/db.js`, and `server/.env.example` on `origin/backend` (`ad1ad48`).  
> **Implementation Status:** Schema file and connection pool are implemented on `origin/backend`.

---

## 1. Database Overview

| Property | Value |
| --- | --- |
| DBMS | MySQL |
| Driver | `mysql2` (`mysql2/promise`) |
| Database Name | `smart_service_desk` |
| Storage Engine | `InnoDB` |
| Character Set | `utf8mb4` |
| Collation | `utf8mb4_unicode_ci` |
| Schema File | `server/database/schema.sql` (on `origin/backend`) |

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    users {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(100) name "NOT NULL"
        VARCHAR(150) email UK "NOT NULL"
        VARCHAR(255) password_hash "NOT NULL"
        ENUM role "admin | staff | employee"
        TIMESTAMP created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    categories {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(100) name UK "NOT NULL"
        TEXT description "NULL"
    }

    tickets {
        INT id PK "AUTO_INCREMENT"
        VARCHAR(200) title "NOT NULL"
        TEXT description "NOT NULL"
        ENUM priority "low | medium | high"
        ENUM status "open | in_progress | resolved"
        INT created_by FK "NOT NULL -> users.id"
        INT assigned_to FK "NULL -> users.id"
        INT category_id FK "NOT NULL -> categories.id"
        TIMESTAMP created_at "DEFAULT CURRENT_TIMESTAMP"
        TIMESTAMP updated_at "ON UPDATE CURRENT_TIMESTAMP"
    }

    comments {
        INT id PK "AUTO_INCREMENT"
        INT ticket_id FK "NOT NULL -> tickets.id"
        INT user_id FK "NOT NULL -> users.id"
        TEXT message "NOT NULL"
        TIMESTAMP created_at "DEFAULT CURRENT_TIMESTAMP"
    }

    users ||--o{ tickets : "creates (created_by)"
    users ||--o{ tickets : "assigned to (assigned_to)"
    categories ||--o{ tickets : "classifies (category_id)"
    tickets ||--o{ comments : "has (ticket_id)"
    users ||--o{ comments : "writes (user_id)"
```

---

## 3. Table Specifications

### 3.1 `users`

Stores all authenticated accounts (`admin`, `staff`, `employee`).

| Column | Data Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `NO` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NO` | — | Full display name |
| `email` | `VARCHAR(150)` | `NO` | — | `UNIQUE KEY uq_users_email` |
| `password_hash` | `VARCHAR(255)` | `NO` | — | `bcryptjs` hash (never returned by API) |
| `role` | `ENUM('admin', 'staff', 'employee')` | `NO` | `'employee'` | Role used for RBAC; indexed via `idx_users_role` |
| `created_at` | `TIMESTAMP` | `NO` | `CURRENT_TIMESTAMP` | Account creation timestamp |

**Indexes:**
- `PRIMARY KEY (id)`
- `UNIQUE KEY uq_users_email (email)`
- `KEY idx_users_role (role)`

---

### 3.2 `categories`

Stores support ticket categories used to classify incoming requests.

| Column | Data Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `NO` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `name` | `VARCHAR(100)` | `NO` | — | `UNIQUE KEY uq_categories_name` |
| `description` | `TEXT` | `YES` | `NULL` | Optional category description |

**Indexes:**
- `PRIMARY KEY (id)`
- `UNIQUE KEY uq_categories_name (name)`

---

### 3.3 `tickets`

Stores IT support tickets, classification, ownership, and workflow state.

| Column | Data Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `NO` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `title` | `VARCHAR(200)` | `NO` | — | Ticket subject/summary |
| `description` | `TEXT` | `NO` | — | Detailed issue description |
| `priority` | `ENUM('low', 'medium', 'high')` | `NO` | `'medium'` | Ticket urgency |
| `status` | `ENUM('open', 'in_progress', 'resolved')` | `NO` | `'open'` | Current lifecycle status |
| `created_by` | `INT` | `NO` | — | `FK -> users(id)` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`) |
| `assigned_to` | `INT` | `YES` | `NULL` | `FK -> users(id)` (`ON DELETE SET NULL`, `ON UPDATE CASCADE`) |
| `category_id` | `INT` | `NO` | — | `FK -> categories(id)` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`) |
| `created_at` | `TIMESTAMP` | `NO` | `CURRENT_TIMESTAMP` | Ticket creation timestamp |
| `updated_at` | `TIMESTAMP` | `NO` | `CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | Last update timestamp |

**Indexes:**
- `PRIMARY KEY (id)`
- `KEY idx_tickets_status (status)`
- `KEY idx_tickets_priority (priority)`
- `KEY idx_tickets_created_by (created_by)`
- `KEY idx_tickets_assigned_to (assigned_to)`
- `KEY idx_tickets_category_id (category_id)`

---

### 3.4 `comments`

Stores conversation messages attached to a ticket.

| Column | Data Type | Nullable | Default | Constraints / Notes |
| --- | --- | --- | --- | --- |
| `id` | `INT` | `NO` | `AUTO_INCREMENT` | `PRIMARY KEY` |
| `ticket_id` | `INT` | `NO` | — | `FK -> tickets(id)` (`ON DELETE CASCADE`, `ON UPDATE CASCADE`) |
| `user_id` | `INT` | `NO` | — | `FK -> users(id)` (`ON DELETE RESTRICT`, `ON UPDATE CASCADE`) |
| `message` | `TEXT` | `NO` | — | Comment body (backend validates max 5,000 chars) |
| `created_at` | `TIMESTAMP` | `NO` | `CURRENT_TIMESTAMP` | Comment creation timestamp |

**Indexes:**
- `PRIMARY KEY (id)`
- `KEY idx_comments_ticket_id (ticket_id)`
- `KEY idx_comments_user_id (user_id)`

---

## 4. Relationships & Referential Integrity

| Constraint Name | Child Table & Column | Parent Table & Column | Cardinality | `ON DELETE` | `ON UPDATE` | Purpose |
| --- | --- | --- | --- | --- | --- | --- |
| `fk_tickets_created_by` | `tickets.created_by` | `users.id` | `N : 1` | `RESTRICT` | `CASCADE` | Prevents deleting a user who owns tickets |
| `fk_tickets_assigned_to` | `tickets.assigned_to` | `users.id` | `N : 1` (nullable) | `SET NULL` | `CASCADE` | Unassigns tickets if an assignee row is deleted |
| `fk_tickets_category_id` | `tickets.category_id` | `categories.id` | `N : 1` | `RESTRICT` | `CASCADE` | Prevents deleting a category still used by tickets |
| `fk_comments_ticket_id` | `comments.ticket_id` | `tickets.id` | `N : 1` | `CASCADE` | `CASCADE` | Automatically removes comments when a ticket is deleted |
| `fk_comments_user_id` | `comments.user_id` | `users.id` | `N : 1` | `RESTRICT` | `CASCADE` | Preserves comment authorship integrity |

---

## 5. Category Seed Data

`server/database/schema.sql` uses `INSERT IGNORE INTO categories`, making it safe to re-run without creating duplicate rows:

| Name | Description |
| --- | --- |
| `Technical Support` | General technical troubleshooting and support requests |
| `Hardware` | Issues related to physical devices, laptops, peripherals, and equipment |
| `Software` | Application installation, bugs, licensing, and software configuration |
| `Network` | Connectivity, VPN, Wi-Fi, and network access issues |
| `Other` | Requests that do not fit into the standard categories |

> **Note:** No default `admin` or `staff` user rows are seeded by `schema.sql`. Because public registration always creates `employee` accounts, `admin` and `staff` users must be provisioned directly in MySQL (with a bcrypt password hash) or via a separate internal seed script (not present in the repo).

---

## 6. Database Connection Configuration (`server/config/db.js`)

The backend creates a shared `mysql2/promise` connection pool:

```js
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
});
```

`testConnection()` executes `SELECT 1 AS result` and is called by `GET /api/health/db`.

### Environment Variables (`server/.env.example`)

| Variable | Example / Default | Required | Purpose |
| --- | --- | --- | --- |
| `DB_HOST` | `localhost` | Yes | MySQL server hostname |
| `DB_PORT` | `3306` | No (defaults to `3306`) | MySQL server port |
| `DB_USER` | `root` | Yes | MySQL user |
| `DB_PASSWORD` | *(empty in `.env.example`)* | Environment-dependent | MySQL user password (never commit real passwords) |
| `DB_NAME` | `smart_service_desk` | Yes | Target MySQL database name |
| `DB_CONNECTION_LIMIT` | `10` | No (defaults to `10`) | Maximum pooled connections |

---

## 7. Setup & Verification Instructions

1. **Ensure MySQL is running** and accessible with the credentials configured in `server/.env`.
2. **Import the schema and seed data:**
   ```bash
   mysql -u <your_mysql_user> -p < server/database/schema.sql
   ```
3. **Verify database, tables, foreign keys, and seed rows:**
   ```sql
   USE smart_service_desk;
   SHOW TABLES;
   SELECT id, name, description FROM categories ORDER BY id;
   SELECT TABLE_NAME, CONSTRAINT_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
   FROM information_schema.KEY_COLUMN_USAGE
   WHERE TABLE_SCHEMA = 'smart_service_desk' AND REFERENCED_TABLE_NAME IS NOT NULL;
   ```
4. **Verify via backend health endpoint** (with the server running):
   ```bash
   curl http://localhost:5000/api/health/db
   ```
   Expected response (`200 OK`):
   ```json
   {
     "success": true,
     "status": "ok",
     "database": "connected",
     "message": "MySQL database connection is healthy",
     "timestamp": "<ISO-8601 UTC timestamp>"
   }
   ```

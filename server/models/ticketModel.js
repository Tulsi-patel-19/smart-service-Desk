const { pool } = require('../config/db');

const TICKET_SELECT_SQL = `
  SELECT
    t.id,
    t.title,
    t.description,
    t.priority,
    t.status,
    t.created_by,
    t.assigned_to,
    t.category_id,
    t.created_at,
    t.updated_at,
    c.name AS category_name,
    c.description AS category_description,
    creator.name AS creator_name,
    creator.email AS creator_email,
    creator.role AS creator_role,
    staff.name AS assigned_to_name,
    staff.email AS assigned_to_email,
    staff.role AS assigned_to_role
  FROM tickets t
  INNER JOIN categories c ON t.category_id = c.id
  INNER JOIN users creator ON t.created_by = creator.id
  LEFT JOIN users staff ON t.assigned_to = staff.id
`;

const ALLOWED_UPDATE_COLUMNS = new Set(['title', 'description', 'priority', 'status']);

function escapeLike(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

function formatTicketRow(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    status: row.status,
    created_by: row.created_by,
    assigned_to: row.assigned_to,
    category_id: row.category_id,
    created_at: row.created_at,
    updated_at: row.updated_at,
    category: {
      id: row.category_id,
      name: row.category_name,
      description: row.category_description,
    },
    creator: {
      id: row.created_by,
      name: row.creator_name,
      email: row.creator_email,
      role: row.creator_role,
    },
    assigned_staff:
      row.assigned_to !== null
        ? {
            id: row.assigned_to,
            name: row.assigned_to_name,
            email: row.assigned_to_email,
            role: row.assigned_to_role,
          }
        : null,
  };
}

async function findById(id) {
  const [rows] = await pool.query(`${TICKET_SELECT_SQL} WHERE t.id = ? LIMIT 1`, [id]);
  return rows[0] ? formatTicketRow(rows[0]) : null;
}

async function createTicket({ title, description, priority, categoryId, createdBy }) {
  const [result] = await pool.query(
    `INSERT INTO tickets (title, description, priority, status, created_by, assigned_to, category_id)
     VALUES (?, ?, ?, 'open', ?, NULL, ?)`,
    [title, description, priority, createdBy, categoryId]
  );

  return findById(result.insertId);
}

async function findAll({ user, search, status, priority, categoryId, page, limit }) {
  const conditions = [];
  const params = [];

  if (user.role === 'employee') {
    conditions.push('t.created_by = ?');
    params.push(user.id);
  } else if (user.role === 'staff') {
    conditions.push('t.assigned_to = ?');
    params.push(user.id);
  }

  if (search) {
    conditions.push("t.title LIKE ? ESCAPE '\\\\'");
    params.push(`%${escapeLike(search)}%`);
  }

  if (status) {
    conditions.push('t.status = ?');
    params.push(status);
  }

  if (priority) {
    conditions.push('t.priority = ?');
    params.push(priority);
  }

  if (categoryId !== null) {
    conditions.push('t.category_id = ?');
    params.push(categoryId);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;

  const [countRows] = await pool.query(
    `SELECT COUNT(*) AS total FROM tickets t ${whereClause}`,
    params
  );
  const total = Number(countRows[0].total) || 0;

  const [rows] = await pool.query(
    `${TICKET_SELECT_SQL} ${whereClause} ORDER BY t.created_at DESC, t.id DESC LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return {
    tickets: rows.map(formatTicketRow),
    pagination: {
      total,
      page,
      limit,
      totalPages: total === 0 ? 0 : Math.ceil(total / limit),
    },
  };
}

async function updateTicket(id, fields) {
  const setClauses = [];
  const params = [];

  for (const [key, value] of Object.entries(fields)) {
    if (!ALLOWED_UPDATE_COLUMNS.has(key)) continue;
    setClauses.push(`${key} = ?`);
    params.push(value);
  }

  if (setClauses.length === 0) {
    return findById(id);
  }

  setClauses.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  await pool.query(`UPDATE tickets SET ${setClauses.join(', ')} WHERE id = ?`, params);
  return findById(id);
}

async function assignTicket(id, assignedTo) {
  await pool.query(
    'UPDATE tickets SET assigned_to = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [assignedTo, id]
  );
  return findById(id);
}

async function deleteTicket(id) {
  const [result] = await pool.query('DELETE FROM tickets WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

module.exports = {
  findById,
  createTicket,
  findAll,
  updateTicket,
  assignTicket,
  deleteTicket,
};

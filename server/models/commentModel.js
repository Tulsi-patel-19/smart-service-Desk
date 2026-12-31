const { pool } = require('../config/db');

function formatCommentRow(row) {
  return {
    id: row.id,
    ticket_id: row.ticket_id,
    user_id: row.user_id,
    message: row.message,
    created_at: row.created_at,
    author: {
      id: row.user_id,
      name: row.author_name,
      email: row.author_email,
      role: row.author_role,
    },
  };
}

async function findByTicketId(ticketId) {
  const [rows] = await pool.query(
    `SELECT
       cm.id,
       cm.ticket_id,
       cm.user_id,
       cm.message,
       cm.created_at,
       u.name AS author_name,
       u.email AS author_email,
       u.role AS author_role
     FROM comments cm
     INNER JOIN users u ON cm.user_id = u.id
     WHERE cm.ticket_id = ?
     ORDER BY cm.created_at ASC, cm.id ASC`,
    [ticketId]
  );
  return rows.map(formatCommentRow);
}

async function createComment({ ticketId, userId, message }) {
  const [result] = await pool.query(
    'INSERT INTO comments (ticket_id, user_id, message) VALUES (?, ?, ?)',
    [ticketId, userId, message]
  );

  const [rows] = await pool.query(
    `SELECT
       cm.id,
       cm.ticket_id,
       cm.user_id,
       cm.message,
       cm.created_at,
       u.name AS author_name,
       u.email AS author_email,
       u.role AS author_role
     FROM comments cm
     INNER JOIN users u ON cm.user_id = u.id
     WHERE cm.id = ?
     LIMIT 1`,
    [result.insertId]
  );
  return rows[0] ? formatCommentRow(rows[0]) : null;
}

module.exports = {
  findByTicketId,
  createComment,
};

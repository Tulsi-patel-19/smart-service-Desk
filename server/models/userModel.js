const { pool } = require('../config/db');

async function findByEmail(email) {
  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash, role, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.query(
    'SELECT id, name, email, role, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function createUser({ name, email, passwordHash, role = 'employee' }) {
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
    [name, email, passwordHash, role]
  );

  return {
    id: result.insertId,
    name,
    email,
    role,
  };
}

async function findAllStaff() {
  const [rows] = await pool.query(
    "SELECT id, name, email, role, created_at FROM users WHERE role = 'staff' ORDER BY name ASC, id ASC"
  );
  return rows;
}

async function findAllUsers() {
  const [rows] = await pool.query(
    'SELECT id, name, email, role, created_at FROM users ORDER BY created_at DESC, id DESC'
  );
  return rows;
}

async function countByRole(role, connection = pool) {
  const [rows] = await connection.query(
    'SELECT COUNT(*) AS cnt FROM users WHERE role = ?',
    [role]
  );
  return Number(rows[0].cnt) || 0;
}

async function updateUserRole(id, role) {
  await pool.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  return findById(id);
}

module.exports = {
  findByEmail,
  findById,
  createUser,
  findAllStaff,
  findAllUsers,
  countByRole,
  updateUserRole,
};

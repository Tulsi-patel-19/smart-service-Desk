const { pool } = require('../config/db');
const crypto = require('crypto');

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

function generateRawInviteToken() {
  return crypto.randomBytes(32).toString('hex');
}

async function createInvitation({ email, tokenHash, createdBy, expiresAt }) {
  const [result] = await pool.query(
    `INSERT INTO staff_invitations (email, token_hash, created_by, expires_at)
     VALUES (?, ?, ?, ?)`,
    [email, tokenHash, createdBy, expiresAt]
  );

  return findById(result.insertId);
}

async function findById(id) {
  const [rows] = await pool.query(
    `SELECT
       si.id,
       si.email,
       si.created_by,
       si.used_by,
       si.expires_at,
       si.used_at,
       si.revoked_at,
       si.created_at,
       creator.name AS created_by_name,
       creator.email AS created_by_email,
       used_user.name AS used_by_name,
       used_user.email AS used_by_email
     FROM staff_invitations si
     INNER JOIN users creator ON si.created_by = creator.id
     LEFT JOIN users used_user ON si.used_by = used_user.id
     WHERE si.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] ? formatInvitation(rows[0]) : null;
}

async function findAll() {
  const [rows] = await pool.query(
    `SELECT
       si.id,
       si.email,
       si.created_by,
       si.used_by,
       si.expires_at,
       si.used_at,
       si.revoked_at,
       si.created_at,
       creator.name AS created_by_name,
       creator.email AS created_by_email,
       used_user.name AS used_by_name,
       used_user.email AS used_by_email
     FROM staff_invitations si
     INNER JOIN users creator ON si.created_by = creator.id
     LEFT JOIN users used_user ON si.used_by = used_user.id
     ORDER BY si.created_at DESC, si.id DESC`
  );
  return rows.map(formatInvitation);
}

async function findByTokenHash(tokenHash, connection = pool) {
  const [rows] = await connection.query(
    `SELECT id, email, created_by, used_by, expires_at, used_at, revoked_at, created_at
     FROM staff_invitations
     WHERE token_hash = ?
     LIMIT 1`,
    [tokenHash]
  );
  return rows[0] || null;
}

async function revokeById(id) {
  const [result] = await pool.query(
    `UPDATE staff_invitations
     SET revoked_at = CURRENT_TIMESTAMP
     WHERE id = ? AND used_at IS NULL AND revoked_at IS NULL`,
    [id]
  );
  return result.affectedRows > 0;
}

function getInvitationStatus(row) {
  if (row.used_at) return 'used';
  if (row.revoked_at) return 'revoked';
  if (new Date(row.expires_at).getTime() <= Date.now()) return 'expired';
  return 'pending';
}

function formatInvitation(row) {
  return {
    id: row.id,
    email: row.email,
    status: getInvitationStatus(row),
    expires_at: row.expires_at,
    used_at: row.used_at,
    revoked_at: row.revoked_at,
    created_at: row.created_at,
    created_by: {
      id: row.created_by,
      name: row.created_by_name,
      email: row.created_by_email,
    },
    used_by: row.used_by
      ? {
          id: row.used_by,
          name: row.used_by_name,
          email: row.used_by_email,
        }
      : null,
  };
}

module.exports = {
  hashToken,
  generateRawInviteToken,
  createInvitation,
  findById,
  findAll,
  findByTokenHash,
  revokeById,
  getInvitationStatus,
};

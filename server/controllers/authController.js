const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const userModel = require('../models/userModel');
const invitationModel = require('../models/invitationModel');
const { generateToken } = require('../utils/token');
const {
  validateRegisterInput,
  validateLoginInput,
} = require('../utils/validation');

const SALT_ROUNDS = 12;

function timingSafeEqualString(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function getInviteProblem(invitation) {
  if (!invitation) {
    return { status: 400, message: 'Invalid staff invitation token.' };
  }
  if (invitation.revoked_at) {
    return { status: 400, message: 'This staff invitation has been revoked.' };
  }
  if (invitation.used_at) {
    return { status: 409, message: 'This staff invitation has already been used.' };
  }
  if (new Date(invitation.expires_at).getTime() <= Date.now()) {
    return { status: 400, message: 'This staff invitation has expired.' };
  }
  return null;
}

async function register(req, res, next) {
  try {
    const validation = validateRegisterInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { name, email, password } = validation.value;

    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    // Public registration always assigns the employee role regardless of request body.
    const user = await userModel.createUser({
      name,
      email,
      passwordHash,
      role: 'employee',
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const validation = validateLoginInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { email, password } = validation.value;

    const user = await userModel.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = generateToken(safeUser);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: safeUser,
      },
    });
  } catch (err) {
    return next(err);
  }
}

function getMe(req, res) {
  return res.status(200).json({
    success: true,
    data: {
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        created_at: req.user.created_at,
      },
    },
  });
}

function refreshToken(req, res) {
  const safeUser = {
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role,
  };
  const token = generateToken(safeUser);

  return res.status(200).json({
    success: true,
    message: 'Token refreshed',
    data: {
      token,
      user: safeUser,
    },
  });
}

async function getSetupStatus(req, res, next) {
  try {
    const adminCount = await userModel.countByRole('admin');
    const setupKeyRequired = Boolean(process.env.ADMIN_SETUP_KEY && process.env.ADMIN_SETUP_KEY.trim());
    return res.status(200).json({
      success: true,
      data: {
        setupRequired: adminCount === 0,
        setupKeyRequired: adminCount === 0 && setupKeyRequired,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function setupInitialAdmin(req, res, next) {
  const connection = await pool.getConnection();
  let lockAcquired = false;
  try {
    const validation = validateRegisterInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const configuredKey = process.env.ADMIN_SETUP_KEY?.trim();
    if (configuredKey) {
      const providedKey = req.body?.setup_key || req.headers['x-setup-key'] || '';
      if (!providedKey || !timingSafeEqualString(providedKey, configuredKey)) {
        return res.status(403).json({
          success: false,
          message: 'Valid setup key is required for initial admin setup.',
        });
      }
    }

    // Serialize initial admin creation to prevent concurrent setup races.
    const [lockRows] = await connection.query("SELECT GET_LOCK('ssd_initial_admin_setup', 5) AS locked");
    lockAcquired = Number(lockRows[0]?.locked) === 1;
    if (!lockAcquired) {
      return res.status(409).json({
        success: false,
        message: 'Initial setup is already in progress. Please try again.',
      });
    }

    await connection.beginTransaction();

    const adminCount = await userModel.countByRole('admin', connection);
    if (adminCount > 0) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: 'Initial admin setup has already been completed. Sign in as an existing administrator.',
      });
    }

    const { name, email, password } = validation.value;
    const [existing] = await connection.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const [insertRes] = await connection.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')",
      [name, email, passwordHash]
    );

    await connection.commit();

    const user = {
      id: insertRes.insertId,
      name,
      email,
      role: 'admin',
    };
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Initial admin account created successfully',
      data: { token, user },
    });
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {}
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }
    return next(err);
  } finally {
    if (lockAcquired) {
      try {
        await connection.query("SELECT RELEASE_LOCK('ssd_initial_admin_setup')");
      } catch (_) {}
    }
    connection.release();
  }
}

async function verifyStaffInvite(req, res, next) {
  try {
    const rawToken = typeof req.query.token === 'string' ? req.query.token.trim() : '';
    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'Invitation token is required.',
      });
    }

    const tokenHash = invitationModel.hashToken(rawToken);
    const invitation = await invitationModel.findByTokenHash(tokenHash);
    const problem = getInviteProblem(invitation);
    if (problem) {
      return res.status(problem.status).json({
        success: false,
        message: problem.message,
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        email: invitation.email,
        expires_at: invitation.expires_at,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function registerStaff(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (!rawToken) {
      return res.status(400).json({
        success: false,
        message: 'A valid staff invitation token is required.',
      });
    }

    const validation = validateRegisterInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { name, email, password } = validation.value;
    const tokenHash = invitationModel.hashToken(rawToken);

    await connection.beginTransaction();

    const [inviteRows] = await connection.query(
      `SELECT id, email, expires_at, used_at, revoked_at
       FROM staff_invitations
       WHERE token_hash = ?
       LIMIT 1
       FOR UPDATE`,
      [tokenHash]
    );
    const invitation = inviteRows[0] || null;
    const problem = getInviteProblem(invitation);
    if (problem) {
      await connection.rollback();
      return res.status(problem.status).json({
        success: false,
        message: problem.message,
      });
    }

    if (invitation.email.toLowerCase() !== email) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: 'Email address must match the email assigned to this invitation.',
      });
    }

    const [existing] = await connection.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    // Staff registration via valid invitation always assigns the staff role.
    const [insertRes] = await connection.query(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'staff')",
      [name, email, passwordHash]
    );

    await connection.query(
      'UPDATE staff_invitations SET used_at = CURRENT_TIMESTAMP, used_by = ? WHERE id = ?',
      [insertRes.insertId, invitation.id]
    );

    await connection.commit();

    const user = {
      id: insertRes.insertId,
      name,
      email,
      role: 'staff',
    };
    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: 'Staff registration successful',
      data: { token, user },
    });
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {}
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }
    return next(err);
  } finally {
    connection.release();
  }
}

module.exports = {
  register,
  login,
  getMe,
  refreshToken,
  getSetupStatus,
  setupInitialAdmin,
  verifyStaffInvite,
  registerStaff,
};

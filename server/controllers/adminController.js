const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');
const invitationModel = require('../models/invitationModel');
const { isValidEmail, normalizeEmail, validateRegisterInput } = require('../utils/validation');
const { parsePositiveInt } = require('../utils/ticketValidation');

const SALT_ROUNDS = 12;
const VALID_ROLES = new Set(['admin', 'staff', 'employee']);
const DEFAULT_INVITE_HOURS = 48;
const MAX_INVITE_HOURS = 168; // 7 days

async function createStaffInvitation(req, res, next) {
  try {
    const rawEmail = req.body?.email;
    if (typeof rawEmail !== 'string' || !rawEmail.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Invited staff email address is required.',
      });
    }

    const email = normalizeEmail(rawEmail);
    if (!isValidEmail(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      });
    }

    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user account with this email already exists.',
      });
    }

    let expiresInHours = DEFAULT_INVITE_HOURS;
    if (req.body?.expires_in_hours !== undefined && req.body?.expires_in_hours !== '') {
      const parsed = parsePositiveInt(req.body.expires_in_hours);
      if (parsed === null || parsed > MAX_INVITE_HOURS) {
        return res.status(400).json({
          success: false,
          message: `expires_in_hours must be an integer between 1 and ${MAX_INVITE_HOURS}.`,
        });
      }
      expiresInHours = parsed;
    }

    const rawToken = invitationModel.generateRawInviteToken();
    const tokenHash = invitationModel.hashToken(rawToken);
    const expiresAt = new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

    const invitation = await invitationModel.createInvitation({
      email,
      tokenHash,
      createdBy: req.user.id,
      expiresAt,
    });

    return res.status(201).json({
      success: true,
      message: 'Staff invitation created. Share the token or link securely — it is only shown once.',
      data: {
        invitation,
        token: rawToken,
        registration_path: `/register/staff?token=${rawToken}`,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function listStaffInvitations(req, res, next) {
  try {
    const invitations = await invitationModel.findAll();
    return res.status(200).json({
      success: true,
      data: { invitations },
    });
  } catch (err) {
    return next(err);
  }
}

async function revokeStaffInvitation(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (id === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid invitation id.',
      });
    }

    const existing = await invitationModel.findById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Invitation not found.',
      });
    }

    if (existing.status === 'used') {
      return res.status(400).json({
        success: false,
        message: 'Used invitations cannot be revoked.',
      });
    }

    if (existing.status === 'revoked') {
      return res.status(400).json({
        success: false,
        message: 'Invitation has already been revoked.',
      });
    }

    await invitationModel.revokeById(id);
    const updated = await invitationModel.findById(id);

    return res.status(200).json({
      success: true,
      message: 'Invitation revoked successfully.',
      data: { invitation: updated },
    });
  } catch (err) {
    return next(err);
  }
}

async function createUserByAdmin(req, res, next) {
  try {
    const validation = validateRegisterInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const role = typeof req.body?.role === 'string' ? req.body.role.trim().toLowerCase() : '';
    if (!VALID_ROLES.has(role)) {
      return res.status(400).json({
        success: false,
        message: 'role must be one of: admin, staff, employee',
      });
    }

    const { name, email, password } = validation.value;
    const existing = await userModel.findByEmail(email);
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await userModel.createUser({
      name,
      email,
      passwordHash,
      role,
    });

    return res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      data: { user },
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }
    return next(err);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const targetId = parsePositiveInt(req.params.id);
    if (targetId === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user id.',
      });
    }

    const role = typeof req.body?.role === 'string' ? req.body.role.trim().toLowerCase() : '';
    if (!VALID_ROLES.has(role)) {
      return res.status(400).json({
        success: false,
        message: 'role must be one of: admin, staff, employee',
      });
    }

    const target = await userModel.findById(targetId);
    if (!target) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (target.role === 'admin' && role !== 'admin') {
      const adminCount = await userModel.countByRole('admin');
      if (adminCount <= 1) {
        return res.status(400).json({
          success: false,
          message: 'Cannot remove the admin role from the last remaining administrator.',
        });
      }
    }

    const updated = await userModel.updateUserRole(targetId, role);

    return res.status(200).json({
      success: true,
      message: 'User role updated. The user will need to sign in again.',
      data: { user: updated },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createStaffInvitation,
  listStaffInvitations,
  revokeStaffInvitation,
  createUserByAdmin,
  updateUserRole,
};

const { verifyToken } = require('../utils/token');
const userModel = require('../models/userModel');

const ALLOWED_ROLES = new Set(['admin', 'staff', 'employee']);

async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a Bearer token.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
          success: false,
          message: 'Token has expired. Please log in again.',
        });
      }
      if (err.name === 'JsonWebTokenError' || err.name === 'NotBeforeError') {
        return res.status(401).json({
          success: false,
          message: 'Invalid authentication token.',
        });
      }
      return next(err);
    }

    const user = await userModel.findById(decoded.id);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User associated with this token no longer exists.',
      });
    }

    // Require fresh login/refresh if the user's role changed after token issuance.
    if (decoded.role !== user.role) {
      return res.status(401).json({
        success: false,
        code: 'ROLE_CHANGED',
        message: 'Your account role has changed. Please sign in again.',
      });
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

function authorizeRoles(...roles) {
  const invalidRoles = roles.filter((role) => !ALLOWED_ROLES.has(role));
  if (invalidRoles.length > 0) {
    throw new Error(`Unsupported role(s): ${invalidRoles.join(', ')}`);
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have permission to access this resource.',
      });
    }

    return next();
  };
}

module.exports = {
  authenticate,
  authorizeRoles,
  ALLOWED_ROLES,
};

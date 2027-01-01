const express = require('express');
const {
  register,
  login,
  getMe,
  refreshToken,
  getSetupStatus,
  setupInitialAdmin,
  verifyStaffInvite,
  registerStaff,
} = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/register/staff', registerStaff);
router.get('/staff-invite/verify', verifyStaffInvite);
router.get('/setup-status', getSetupStatus);
router.post('/setup-admin', setupInitialAdmin);
router.post('/login', login);
router.get('/me', authenticate, getMe);
router.post('/refresh', authenticate, refreshToken);

module.exports = router;

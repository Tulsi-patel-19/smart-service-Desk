const express = require('express');
const { getProfile, getStaffList } = require('../controllers/userController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/profile', authenticate, getProfile);
router.get('/staff', authenticate, authorizeRoles('admin'), getStaffList);

module.exports = router;

const express = require('express');
const { getProfile, getStaffList, getUsersList } = require('../controllers/userController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('admin'), getUsersList);
router.get('/profile', authenticate, getProfile);
router.get('/staff', authenticate, authorizeRoles('admin'), getStaffList);

module.exports = router;

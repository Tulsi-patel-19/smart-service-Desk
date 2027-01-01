const express = require('express');
const {
  createStaffInvitation,
  listStaffInvitations,
  revokeStaffInvitation,
  createUserByAdmin,
  updateUserRole,
} = require('../controllers/adminController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate, authorizeRoles('admin'));

router.post('/staff-invitations', createStaffInvitation);
router.get('/staff-invitations', listStaffInvitations);
router.delete('/staff-invitations/:id', revokeStaffInvitation);

router.post('/users', createUserByAdmin);
router.patch('/users/:id/role', updateUserRole);

module.exports = router;

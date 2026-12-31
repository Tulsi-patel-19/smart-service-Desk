const express = require('express');
const {
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  assignTicket,
  deleteTicket,
} = require('../controllers/ticketController');
const { getComments, createComment } = require('../controllers/commentController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.post('/', createTicket);
router.get('/', getTickets);
router.get('/:id', getTicketById);
router.put('/:id', updateTicket);
router.post('/:id/assign', authorizeRoles('admin'), assignTicket);
router.delete('/:id', authorizeRoles('admin'), deleteTicket);
router.get('/:id/comments', getComments);
router.post('/:id/comments', createComment);

module.exports = router;

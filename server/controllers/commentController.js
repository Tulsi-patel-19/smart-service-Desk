const ticketModel = require('../models/ticketModel');
const commentModel = require('../models/commentModel');
const { canAccessTicket } = require('./ticketController');
const {
  parsePositiveInt,
  validateCommentInput,
} = require('../utils/ticketValidation');

async function getComments(req, res, next) {
  try {
    const ticketId = parsePositiveInt(req.params.id);
    if (ticketId === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket id',
      });
    }

    const ticket = await ticketModel.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    if (!canAccessTicket(req.user, ticket)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have access to this ticket',
      });
    }

    const comments = await commentModel.findByTicketId(ticketId);

    return res.status(200).json({
      success: true,
      data: { comments },
    });
  } catch (err) {
    return next(err);
  }
}

async function createComment(req, res, next) {
  try {
    const ticketId = parsePositiveInt(req.params.id);
    if (ticketId === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket id',
      });
    }

    const validation = validateCommentInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const ticket = await ticketModel.findById(ticketId);
    if (!ticket) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    if (!canAccessTicket(req.user, ticket)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you do not have access to comment on this ticket',
      });
    }

    // Always set user_id from authenticated req.user.id.
    const comment = await commentModel.createComment({
      ticketId,
      userId: req.user.id,
      message: validation.value.message,
    });

    return res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: { comment },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getComments,
  createComment,
};

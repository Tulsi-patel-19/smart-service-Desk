const ticketModel = require('../models/ticketModel');
const categoryModel = require('../models/categoryModel');
const userModel = require('../models/userModel');
const {
  parsePositiveInt,
  validateCreateTicketInput,
  validateUpdateTicketInput,
  validateAssignInput,
  validateListQuery,
} = require('../utils/ticketValidation');

function canAccessTicket(user, ticket) {
  if (user.role === 'admin') return true;
  if (user.role === 'employee') return ticket.created_by === user.id;
  if (user.role === 'staff') return ticket.assigned_to === user.id;
  return false;
}

async function createTicket(req, res, next) {
  try {
    const validation = validateCreateTicketInput(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { title, description, priority, categoryId } = validation.value;

    const category = await categoryModel.findById(categoryId);
    if (!category) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category_id: category does not exist',
      });
    }

    // Never trust created_by, status, or assigned_to from request input.
    const ticket = await ticketModel.createTicket({
      title,
      description,
      priority,
      categoryId,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Ticket created successfully',
      data: { ticket },
    });
  } catch (err) {
    return next(err);
  }
}

async function getTickets(req, res, next) {
  try {
    const validation = validateListQuery(req.query);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const result = await ticketModel.findAll({
      user: req.user,
      ...validation.value,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

async function getTicketById(req, res, next) {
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

    return res.status(200).json({
      success: true,
      data: { ticket },
    });
  } catch (err) {
    return next(err);
  }
}

async function updateTicket(req, res, next) {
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
        message: 'Forbidden: you do not have permission to update this ticket',
      });
    }

    const validation = validateUpdateTicketInput(req.body, req.user.role);
    if (!validation.valid) {
      return res.status(validation.statusCode || 400).json({
        success: false,
        message: validation.message,
      });
    }

    const updatedTicket = await ticketModel.updateTicket(ticketId, validation.value);

    return res.status(200).json({
      success: true,
      message: 'Ticket updated successfully',
      data: { ticket: updatedTicket },
    });
  } catch (err) {
    return next(err);
  }
}

async function assignTicket(req, res, next) {
  try {
    const ticketId = parsePositiveInt(req.params.id);
    if (ticketId === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket id',
      });
    }

    const validation = validateAssignInput(req.body);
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

    const { assignedTo } = validation.value;

    if (assignedTo !== null) {
      const targetUser = await userModel.findById(assignedTo);
      if (!targetUser) {
        return res.status(404).json({
          success: false,
          message: 'Target staff user not found',
        });
      }
      if (targetUser.role !== 'staff') {
        return res.status(400).json({
          success: false,
          message: 'Tickets can only be assigned to users with the staff role',
        });
      }
    }

    const updatedTicket = await ticketModel.assignTicket(ticketId, assignedTo);

    return res.status(200).json({
      success: true,
      message: assignedTo === null ? 'Ticket unassigned successfully' : 'Ticket assigned successfully',
      data: { ticket: updatedTicket },
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteTicket(req, res, next) {
  try {
    const ticketId = parsePositiveInt(req.params.id);
    if (ticketId === null) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ticket id',
      });
    }

    const deleted = await ticketModel.deleteTicket(ticketId);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Ticket not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Ticket deleted successfully',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  canAccessTicket,
  createTicket,
  getTickets,
  getTicketById,
  updateTicket,
  assignTicket,
  deleteTicket,
};

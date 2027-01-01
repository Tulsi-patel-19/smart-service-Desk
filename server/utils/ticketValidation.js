const ALLOWED_PRIORITIES = ['low', 'medium', 'high'];
const ALLOWED_STATUSES = ['open', 'in_progress', 'resolved'];
const MAX_TITLE_LENGTH = 200;
const MAX_COMMENT_LENGTH = 5000;
const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function parsePositiveInt(value) {
  if (typeof value === 'number') {
    if (Number.isInteger(value) && value >= 1 && Number.isSafeInteger(value)) {
      return value;
    }
    return null;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    if (Number.isInteger(parsed) && parsed >= 1 && Number.isSafeInteger(parsed)) {
      return parsed;
    }
  }

  return null;
}

function validateCreateTicketInput(body) {
  const data = body && typeof body === 'object' ? body : {};
  const { title, description, priority, category_id: rawCategoryId } = data;

  if (!title || !description || !priority || rawCategoryId === undefined || rawCategoryId === null || rawCategoryId === '') {
    return {
      valid: false,
      message: 'title, description, priority, and category_id are required',
    };
  }

  if (typeof title !== 'string' || !title.trim()) {
    return { valid: false, message: 'title must be a non-empty string' };
  }

  const trimmedTitle = title.trim();
  if (trimmedTitle.length > MAX_TITLE_LENGTH) {
    return {
      valid: false,
      message: `title must not exceed ${MAX_TITLE_LENGTH} characters`,
    };
  }

  if (typeof description !== 'string' || !description.trim()) {
    return { valid: false, message: 'description must be a non-empty string' };
  }

  const trimmedDescription = description.trim();

  if (typeof priority !== 'string' || !ALLOWED_PRIORITIES.includes(priority.trim().toLowerCase())) {
    return {
      valid: false,
      message: `priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}`,
    };
  }

  const categoryId = parsePositiveInt(rawCategoryId);
  if (categoryId === null) {
    return { valid: false, message: 'category_id must be a positive integer' };
  }

  return {
    valid: true,
    value: {
      title: trimmedTitle,
      description: trimmedDescription,
      priority: priority.trim().toLowerCase(),
      categoryId,
    },
  };
}

function validateUpdateTicketInput(body, role) {
  const data = body && typeof body === 'object' ? body : {};
  const hasOwn = (key) => Object.prototype.hasOwnProperty.call(data, key);

  if (role === 'employee' && hasOwn('status')) {
    return {
      valid: false,
      statusCode: 403,
      message: 'Employees cannot change ticket status',
    };
  }

  if (role !== 'admin' && hasOwn('assigned_to')) {
    return {
      valid: false,
      statusCode: 403,
      message: 'Only admins can assign staff to tickets',
    };
  }

  const updates = {};

  if (hasOwn('title')) {
    if (typeof data.title !== 'string' || !data.title.trim()) {
      return { valid: false, statusCode: 400, message: 'title must be a non-empty string' };
    }
    const trimmedTitle = data.title.trim();
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      return {
        valid: false,
        statusCode: 400,
        message: `title must not exceed ${MAX_TITLE_LENGTH} characters`,
      };
    }
    updates.title = trimmedTitle;
  }

  if (hasOwn('description')) {
    if (typeof data.description !== 'string' || !data.description.trim()) {
      return { valid: false, statusCode: 400, message: 'description must be a non-empty string' };
    }
    updates.description = data.description.trim();
  }

  if (hasOwn('priority')) {
    if (
      typeof data.priority !== 'string' ||
      !ALLOWED_PRIORITIES.includes(data.priority.trim().toLowerCase())
    ) {
      return {
        valid: false,
        statusCode: 400,
        message: `priority must be one of: ${ALLOWED_PRIORITIES.join(', ')}`,
      };
    }
    updates.priority = data.priority.trim().toLowerCase();
  }

  if (hasOwn('status')) {
    if (
      typeof data.status !== 'string' ||
      !ALLOWED_STATUSES.includes(data.status.trim().toLowerCase())
    ) {
      return {
        valid: false,
        statusCode: 400,
        message: `status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
      };
    }
    updates.status = data.status.trim().toLowerCase();
  }

  if (Object.keys(updates).length === 0) {
    return {
      valid: false,
      statusCode: 400,
      message: 'Provide at least one valid field to update (title, description, priority, status)',
    };
  }

  return { valid: true, value: updates };
}

function validateAssignInput(body) {
  const data = body && typeof body === 'object' ? body : {};
  if (!Object.prototype.hasOwnProperty.call(data, 'assigned_to')) {
    return {
      valid: false,
      message: 'assigned_to is required (staff user id or null to unassign)',
    };
  }

  if (data.assigned_to === null) {
    return { valid: true, value: { assignedTo: null } };
  }

  const assignedTo = parsePositiveInt(data.assigned_to);
  if (assignedTo === null) {
    return {
      valid: false,
      message: 'assigned_to must be a positive integer or null',
    };
  }

  return { valid: true, value: { assignedTo } };
}

function validateListQuery(query) {
  const q = query && typeof query === 'object' ? query : {};
  const result = {
    search: null,
    status: null,
    priority: null,
    categoryId: null,
    page: DEFAULT_PAGE,
    limit: DEFAULT_LIMIT,
  };

  if (q.search !== undefined && q.search !== '') {
    if (typeof q.search !== 'string') {
      return { valid: false, message: 'search must be a string' };
    }
    const trimmed = q.search.trim();
    if (trimmed.length > MAX_TITLE_LENGTH) {
      return { valid: false, message: `search must not exceed ${MAX_TITLE_LENGTH} characters` };
    }
    if (trimmed) result.search = trimmed;
  }

  if (q.status !== undefined && q.status !== '') {
    const status = String(q.status).trim().toLowerCase();
    if (!ALLOWED_STATUSES.includes(status)) {
      return { valid: false, message: `status filter must be one of: ${ALLOWED_STATUSES.join(', ')}` };
    }
    result.status = status;
  }

  if (q.priority !== undefined && q.priority !== '') {
    const priority = String(q.priority).trim().toLowerCase();
    if (!ALLOWED_PRIORITIES.includes(priority)) {
      return {
        valid: false,
        message: `priority filter must be one of: ${ALLOWED_PRIORITIES.join(', ')}`,
      };
    }
    result.priority = priority;
  }

  const rawCategory = q.category_id !== undefined && q.category_id !== '' ? q.category_id : q.category;
  if (rawCategory !== undefined && rawCategory !== '') {
    const categoryId = parsePositiveInt(rawCategory);
    if (categoryId === null) {
      return { valid: false, message: 'category filter must be a positive integer' };
    }
    result.categoryId = categoryId;
  }

  if (q.page !== undefined && q.page !== '') {
    const page = parsePositiveInt(q.page);
    if (page === null) {
      return { valid: false, message: 'page must be a positive integer' };
    }
    result.page = page;
  }

  if (q.limit !== undefined && q.limit !== '') {
    const limit = parsePositiveInt(q.limit);
    if (limit === null || limit > MAX_LIMIT) {
      return { valid: false, message: `limit must be a positive integer up to ${MAX_LIMIT}` };
    }
    result.limit = limit;
  }

  return { valid: true, value: result };
}

function validateCommentInput(body) {
  const data = body && typeof body === 'object' ? body : {};
  if (typeof data.message !== 'string' || !data.message.trim()) {
    return { valid: false, message: 'message must be a non-empty string' };
  }

  const trimmed = data.message.trim();
  if (trimmed.length > MAX_COMMENT_LENGTH) {
    return {
      valid: false,
      message: `message must not exceed ${MAX_COMMENT_LENGTH} characters`,
    };
  }

  return { valid: true, value: { message: trimmed } };
}

module.exports = {
  ALLOWED_PRIORITIES,
  ALLOWED_STATUSES,
  parsePositiveInt,
  validateCreateTicketInput,
  validateUpdateTicketInput,
  validateAssignInput,
  validateListQuery,
  validateCommentInput,
};

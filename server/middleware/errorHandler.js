function notFoundHandler(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const rawStatus = err.statusCode || err.status;
  const isDatabaseError =
    Boolean(err.sqlState) ||
    (typeof err.code === 'string' &&
      (err.code.startsWith('ER_') || err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST'));

  const statusCode = isDatabaseError ? 500 : rawStatus || 500;
  const isClientError = statusCode >= 400 && statusCode < 500;

  let message = 'Internal Server Error';
  if (isDatabaseError) {
    message = 'A database error occurred';
  } else if (isClientError && err.message) {
    message = err.message;
  } else if (err.expose && err.message) {
    message = err.message;
  }

  const response = {
    success: false,
    message,
  };

  if (process.env.NODE_ENV === 'development' && !isDatabaseError && err.stack && err.expose !== false) {
    response.stack = err.stack;
  }

  console.error(
    `[Error] ${req.method} ${req.originalUrl} -> ${statusCode}:`,
    err.code || err.name || 'Error'
  );
  return res.status(statusCode).json(response);
}

module.exports = {
  notFoundHandler,
  errorHandler,
};

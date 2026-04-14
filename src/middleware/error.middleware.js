function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const dev = process.env.NODE_ENV === 'development';

  if (err && err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}`,
      data: null,
      errors: [{ field: duplicateField, message: 'Unique constraint violated' }],
      ...(dev ? { stack: err.stack } : {}),
    });
  }

  const statusCode = err.statusCode || 500;
  const errors = err.details
    ? err.details.map((e) => ({ field: e.field || '', message: e.message }))
    : [];

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    data: null,
    errors,
    ...(dev ? { stack: err.stack } : {}),
  });
}

module.exports = errorMiddleware;

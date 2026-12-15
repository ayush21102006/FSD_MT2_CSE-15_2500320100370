function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Request body contains invalid JSON' });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Validation failed', details: Object.values(error.errors).map((item) => item.message) });
  }
  if (error.name === 'CastError') return res.status(400).json({ message: 'Invalid identifier' });
  if (error.code === 11000) return res.status(409).json({ message: 'This item already exists' });
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  return res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message });
}

module.exports = { notFound, errorHandler };

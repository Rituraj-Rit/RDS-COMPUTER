export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.status || 500;
  if (error.name === 'MulterError') {
    return res.status(400).json({ message: error.message });
  }
  if (status >= 500) {
    console.error(`[${req.method} ${req.path}] ${error.code || error.name || 'Error'}: ${error.publicMessage || error.message || 'Request failed.'}`);
  }
  res.status(status).json({
    message: error.publicMessage || (status >= 500 ? 'An unexpected server error occurred.' : error.message)
  });
}

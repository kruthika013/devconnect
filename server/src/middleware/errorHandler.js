export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

/** Single place that turns any thrown error into a JSON response. */
// Express recognises an error handler by its four parameters.
export function errorHandler(error, req, res, next) {
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((e) => e.message).join('. ');
    return res.status(400).json({ message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: `Invalid value for ${error.path}` });
  }
  if (error.code === 11000) {
    const message = error.keyPattern?.email
      ? 'An account with this email already exists'
      : error.keyPattern?.name
        ? 'A file with this name already exists'
        : 'A pending request already exists between you two';
    return res.status(409).json({ message });
  }
  // ApiError, and client errors raised by Express itself (e.g. malformed JSON).
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: 'Something went wrong on the server' });
}

function errorHandler(err, req, res, next) {
  const isDevelopment = process.env.NODE_ENV === 'development';

  console.error('[Unhandled Error]', {
    message: err.message,
    path: req.originalUrl,
    method: req.method,
    stack: isDevelopment ? err.stack : undefined
  });

  // Handle specific MySQL errors gracefully
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with this unique identifier already exists.'
    });
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({
      success: false,
      message: 'Referenced entity does not exist.'
    });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  const statusCode = err.statusCode || 500;
  const message = (statusCode === 500 && !isDevelopment)
    ? 'An unexpected internal server error occurred. Please contact system support.'
    : err.message;

  res.status(statusCode).json({
    success: false,
    message,
    ...(isDevelopment && { stack: err.stack })
  });
}

module.exports = errorHandler;

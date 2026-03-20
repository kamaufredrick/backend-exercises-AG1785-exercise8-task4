// middleware/errorHandler.js

export const errorHandler = (err, req, res, next) => {
  // If it's one of our custom errors, use its status; otherwise, default to 500
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  console.error(`[Error] ${statusCode} - ${message}`);

  res.status(statusCode).json({
    success: false,
    error: message
  });
};
// Centralized error handler
const errorHandler = (err, req, res, next) => {
  // Display the error in the terminal
  console.error(err);

  // Use the error status if it exists, otherwise use 500
  const status = err.status || 500;

  // In production, hide the real 500 error message
  const message =
    status === 500 && process.env.NODE_ENV === 'production'
      ? 'Server error'
      : err.message || 'Server error';

  res.status(status).json({
    message,
  });
};

module.exports = errorHandler;

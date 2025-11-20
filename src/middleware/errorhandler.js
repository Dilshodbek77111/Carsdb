const logger = require('../config/logger');

const errorHandler = (err, req, res, next) => {
  logger.error(err.message || 'Server Error', { stack: err.stack, path: req.path, method: req.method });
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    message: err.message || 'Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

module.exports = errorHandler;

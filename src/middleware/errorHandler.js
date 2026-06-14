// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.status === 404) {
    return res.status(404).json({
      success: false,
      error: 'Not found',
    });
  }

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal server error',
  });
};

// 404 handler
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
};

// Validation middleware
const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });
    
    if (error) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.details,
      });
    }

    req.validated = value;
    next();
  };
};

module.exports = {
  errorHandler,
  notFound,
  validateRequest,
};

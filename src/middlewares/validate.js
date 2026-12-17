const { validationResult } = require('express-validator');

// Return 400 if validation rules failed
const validate = (req, res, next) => {
  const errors = validationResult(req);

  // If there are validation errors, return them
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation error',
      errors: errors.array(),
    });
  }

  // Continue to the controller
  next();
};

module.exports = validate;

const mongoose = require('mongoose');

// Reject an invalid MongoDB ObjectId with HTTP 400
const validateObjectId = (req, res, next) => {
  const { id } = req.params;

  // Check if the ID is a valid MongoDB ObjectId
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      message: 'Invalid ID',
    });
  }

  // Continue to the next middleware or controller
  next();
};

module.exports = validateObjectId;

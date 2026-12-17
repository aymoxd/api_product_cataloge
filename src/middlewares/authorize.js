// Check if the connected user has an allowed role
const authorize = (...roles) => {
  return (req, res, next) => {
    // Check if the user role is allowed
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Access denied',
      });
    }

    // Continue to the next middleware or controller
    next();
  };
};

module.exports = authorize;

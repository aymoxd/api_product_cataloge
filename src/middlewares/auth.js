const jwt = require('jsonwebtoken');

// Check if the request has a valid JWT token
const auth = (req, res, next) => {
  // Read the Authorization header
  const authHeader = req.headers.authorization;

  // Check if the header exists and starts with "Bearer "
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      message: 'Authentication required',
    });
  }

  // Extract the token from the header
  const token = authHeader.split(' ')[1];

  try {
    // Verify the token and get the payload
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // Store the payload in req.user (id and role)
    req.user = payload;

    // Continue to the next middleware or controller
    next();
  } catch (error) {
    // Return 401 if the token is invalid or expired
    return res.status(401).json({
      message: 'Invalid or expired token',
    });
  }
};

module.exports = auth;

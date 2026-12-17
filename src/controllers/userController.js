const User = require('../models/User');

// Get the list of users (admin only)
const getUsers = async (req, res) => {
  // Find all users without passwords
  const users = await User.find().select('-password');

  // Return the users
  res.status(200).json({
    data: users,
  });
};

module.exports = {
  getUsers,
};

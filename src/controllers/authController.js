const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Create a JWT token with id and role
const createToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '1h' }
  );
};

// Register a new user
const register = async (req, res) => {
  // Read user information from the request body
  const { nom, email, password } = req.body;

  // Check if the email is already used
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(409).json({
      message: 'Email already used',
    });
  }

  // Hash the password with bcrypt (10 rounds)
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create the user with role "user" by default
  const user = await User.create({
    nom,
    email,
    password: hashedPassword,
  });

  // Return the created user (without password)
  res.status(201).json({
    message: 'User created successfully',
    data: {
      id: user._id,
      nom: user.nom,
      email: user.email,
      role: user.role,
    },
  });
};

// Login a user
const login = async (req, res) => {
  // Read login information from the request body
  const { email, password } = req.body;

  // Find the user by email and include the password
  const user = await User.findOne({ email }).select('+password');

  // Use the same error message for unknown email or wrong password
  if (!user) {
    return res.status(401).json({
      message: 'Invalid credentials',
    });
  }

  // Compare the given password with the stored hash
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      message: 'Invalid credentials',
    });
  }

  // Generate the JWT token
  const token = createToken(user);

  // Return the token and user information
  res.status(200).json({
    message: 'Login successful',
    token,
    data: {
      id: user._id,
      nom: user.nom,
      email: user.email,
      role: user.role,
    },
  });
};

// Get the current connected user
const getMe = async (req, res) => {
  // Find the user from the ID stored in the token
  const user = await User.findById(req.user.id);

  // Return 404 if the user does not exist anymore
  if (!user) {
    return res.status(404).json({
      message: 'User not found',
    });
  }

  // Return the user profile
  res.status(200).json({
    data: user,
  });
};

module.exports = {
  register,
  login,
  getMe,
};

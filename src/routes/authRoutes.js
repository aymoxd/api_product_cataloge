const express = require('express');

// Import the auth controller
const { register, login, getMe } = require('../controllers/authController');

// Import middlewares
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const wrap = require('../middlewares/wrap');
const { registerRules, loginRules } = require('../middlewares/authRules');

// Create an Express router
const router = express.Router();

// POST /api/v1/auth/register
// Create a new user account
router.post('/register', registerRules, validate, wrap(register));

// POST /api/v1/auth/login
// Login and return a JWT token
router.post('/login', loginRules, validate, wrap(login));

// GET /api/v1/auth/me
// Return the connected user profile
router.get('/me', auth, wrap(getMe));

// Export the router
module.exports = router;

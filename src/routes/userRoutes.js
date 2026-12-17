const express = require('express');

// Import the users controller
const { getUsers } = require('../controllers/userController');

// Import middlewares
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const wrap = require('../middlewares/wrap');

// Create an Express router
const router = express.Router();

// GET /api/v1/users
// Return all users (admin only)
router.get('/', auth, authorize('admin'), wrap(getUsers));

// Export the router
module.exports = router;

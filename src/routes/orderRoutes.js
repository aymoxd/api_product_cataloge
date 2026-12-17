const express = require('express');

// Import the orders controller
const { createOrder, getOrders, getOrderById } = require('../controllers/orderController');

// Import middlewares
const auth = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const wrap = require('../middlewares/wrap');
const validateObjectId = require('../middlewares/validateObjectId');
const { createOrderRules } = require('../middlewares/orderRules');

// Create an Express router
const router = express.Router();

// POST /api/v1/orders
// Create a new order (connected user)
router.post('/', auth, createOrderRules, validate, wrap(createOrder));

// GET /api/v1/orders
// Get orders (own orders for user, all orders for admin)
router.get('/', auth, wrap(getOrders));

// GET /api/v1/orders/:id
// Get one order by ID (owner or admin)
router.get('/:id', auth, validateObjectId, wrap(getOrderById));

// Export the router
module.exports = router;

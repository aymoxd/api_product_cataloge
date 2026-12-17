const express = require('express');

// Import the products controller
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} = require('../controllers/productController');

// Import middlewares
const validateObjectId = require('../middlewares/validateObjectId');
const auth = require('../middlewares/auth');
const authorize = require('../middlewares/authorize');
const validate = require('../middlewares/validate');
const wrap = require('../middlewares/wrap');
const { createProductRules, updateProductRules } = require('../middlewares/productRules');

// Create an Express router
const router = express.Router();

// GET /api/v1/products
// Call getProducts when the client requests the product list
router.get('/', wrap(getProducts));

// GET /api/v1/products/categories
// Return the list of categories
router.get('/categories', wrap(getCategories));

// GET /api/v1/products/:id
// Get one product by ID
router.get('/:id', validateObjectId, wrap(getProductById));

// POST /api/v1/products
// Create a new product (admin only)
router.post('/', auth, authorize('admin'), createProductRules, validate, wrap(createProduct));

// PUT /api/v1/products/:id
// Update an existing product (admin only)
router.put('/:id', auth, authorize('admin'), validateObjectId, updateProductRules, validate, wrap(updateProduct));

// DELETE /api/v1/products/:id
// Delete a product (admin only)
router.delete('/:id', auth, authorize('admin'), validateObjectId, wrap(deleteProduct));

// Export the router
module.exports = router;

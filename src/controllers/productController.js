const Product = require('../models/Product');

// Get products with pagination, category filtering, search and sort
const getProducts = async (req, res) => {
  // Read pagination values from the URL
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 10, 50);

  // Read category, search text and sort from the URL
  const category = req.query.category;
  const q = req.query.q;
  const sort = req.query.sort;

  // Calculate how many products to skip
  const skip = (page - 1) * limit;

  // Create an empty MongoDB filter
  const filter = {};

  // Filter products by category
  if (category) {
    filter.category = category;
  }

  // Search in the title
  if (q) {
    filter.title = { $regex: q, $options: 'i' };
  }

  // Default sorting: newest products first
  let sortOption = { createdAt: -1 };

  // Apply the requested sorting
  if (sort === 'price') {
    sortOption = { price: 1 };
  } else if (sort === '-price') {
    sortOption = { price: -1 };
  } else if (sort === 'rating') {
    sortOption = { rating: -1 };
  }

  // Get products and total count at the same time
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sortOption).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  // Calculate total pages
  const pages = Math.ceil(total / limit);

  // Return products and pagination information
  res.status(200).json({
    data: products,
    page,
    total,
    pages,
  });
};

// Get one product by its MongoDB ID
const getProductById = async (req, res) => {
  // Read the product ID from the URL
  const { id } = req.params;

  // Find the product in MongoDB
  const product = await Product.findById(id);

  // Return 404 if the product does not exist
  if (!product) {
    return res.status(404).json({
      message: 'Product not found',
    });
  }

  // Return the product
  res.status(200).json({
    data: product,
  });
};

// Create a new product
const createProduct = async (req, res) => {
  // Read product information from the request body
  const { title, description, category, price, stock, rating, thumbnail } = req.body;

  // Create and save the product in MongoDB
  const product = await Product.create({
    title,
    description,
    category,
    price,
    stock,
    rating,
    thumbnail,
  });

  // Return the created product with HTTP 201
  res.status(201).json({
    message: 'Product created successfully',
    data: product,
  });
};

// Update an existing product
const updateProduct = async (req, res) => {
  // Read the product ID from the URL
  const { id } = req.params;

  // Update the product and return the new version
  const product = await Product.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  // Return 404 if the product does not exist
  if (!product) {
    return res.status(404).json({
      message: 'Product not found',
    });
  }

  // Return the updated product
  res.status(200).json({
    message: 'Product updated successfully',
    data: product,
  });
};

// Delete a product
const deleteProduct = async (req, res) => {
  // Read the product ID from the URL
  const { id } = req.params;

  // Delete the product from MongoDB
  const product = await Product.findByIdAndDelete(id);

  // Return 404 if the product does not exist
  if (!product) {
    return res.status(404).json({
      message: 'Product not found',
    });
  }

  // Return a success message
  res.status(200).json({
    message: 'Product deleted successfully',
  });
};

// Get the list of product categories
const getCategories = async (req, res) => {
  // Get distinct category values from products
  const categories = await Product.distinct('category');

  // Return the categories
  res.status(200).json({
    data: categories,
  });
};

// Export the controller
module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
};

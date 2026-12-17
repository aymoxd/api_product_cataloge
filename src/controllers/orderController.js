const Product = require('../models/Product');
const Order = require('../models/Order');

// Create a new order
const createOrder = async (req, res) => {
  // Read items from the request body
  const { items } = req.body;

  // Prepare order items and total
  const orderItems = [];
  let total = 0;

  // Check each product and calculate the total on the server
  for (const item of items) {
    const product = await Product.findById(item.productId);

    // Return 404 if the product does not exist
    if (!product) {
      return res.status(404).json({
        message: `Product not found: ${item.productId}`,
      });
    }

    // Check if there is enough stock
    if (product.stock < item.quantity) {
      return res.status(400).json({
        message: `Insufficient stock for product: ${product.title}`,
      });
    }

    // Add the item with the price from the database
    orderItems.push({
      product: product._id,
      title: product.title,
      price: product.price,
      quantity: item.quantity,
    });

    // Add to the total
    total += product.price * item.quantity;
  }

  // Decrement stock for each product
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity },
    });
  }

  // Create the order in MongoDB
  const order = await Order.create({
    user: req.user.id,
    items: orderItems,
    total,
  });

  // Return the created order
  res.status(201).json({
    message: 'Order created successfully',
    data: order,
  });
};

// Get orders
const getOrders = async (req, res) => {
  let orders;

  // Admin can see all orders, user can see only own orders
  if (req.user.role === 'admin') {
    orders = await Order.find().populate('user', 'nom email').sort({ createdAt: -1 });
  } else {
    orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
  }

  // Return the orders
  res.status(200).json({
    data: orders,
  });
};

// Get one order by ID
const getOrderById = async (req, res) => {
  // Read the order ID from the URL
  const { id } = req.params;

  // Find the order in MongoDB
  const order = await Order.findById(id).populate('user', 'nom email');

  // Return 404 if the order does not exist
  if (!order) {
    return res.status(404).json({
      message: 'Order not found',
    });
  }

  // Check if the connected user is the owner or an admin
  const ownerId = order.user._id ? order.user._id.toString() : order.user.toString();
  if (req.user.role !== 'admin' && ownerId !== req.user.id) {
    return res.status(403).json({
      message: 'Access denied',
    });
  }

  // Return the order
  res.status(200).json({
    data: order,
  });
};

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
};

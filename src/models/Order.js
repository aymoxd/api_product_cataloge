
const mongoose = require('mongoose');

// Schema for one product inside an order
const orderItemSchema = new mongoose.Schema(
  {
    // Reference to the product in the products collection
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },

    // Product title saved at the time of the order
    title: {
      type: String,
      required: true,
    },

    // Price of one product at the time of the order
    price: {
      type: Number,
      required: true,
      min: 0,
    },

    // Number of units ordered
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
  },
  { _id: false }
);

// Main schema for an order
const orderSchema = new mongoose.Schema(
  {
    // User who created this order
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // List of products included in the order
    items: {
      type: [orderItemSchema],
      required: true,
      validate: {
        validator: (items) => items.length > 0,
        message: 'An order must contain at least one item',
      },
    },

    // Total price of the order
    total: {
      type: Number,
      required: true,
      min: 0,
    },

    // Order status: only these three values are allowed
    status: {
      type: String,
      enum: ['pending', 'paid', 'shipped'],
      default: 'pending',
    },
  },
  // Automatically creates createdAt and updatedAt
  { timestamps: true }
);

// Create the Order model
module.exports = mongoose.model('Order', orderSchema);

const mongoose = require('mongoose');

// Schema = the shape and the rules of a product document
const productSchema = new mongoose.Schema(
  {
    // Product name: required, spaces at the start/end are removed
    title: { type: String, required: true, trim: true },

    // Longer text about the product (empty text if not given)
    description: { type: String, default: '' },

    // Category used for the filter, example: "smartphones"
    category: { type: String, required: true, trim: true },

    // Price: required, cannot be negative
    price: { type: Number, required: true, min: 0 },

    // Number of items in stock: cannot be negative, 0 by default
    stock: { type: Number, required: true, min: 0, default: 0 },

    // Rating from 0 to 5 (the max: 5 rule is an extra, not in the TP)
    rating: { type: Number, min: 0, max: 5, default: 0 },

    // URL of the product image
    thumbnail: { type: String, default: '' },
  },
  // Adds createdAt and updatedAt automatically
  { timestamps: true }
);

// Model = the tool we use to read/write the "products" collection
module.exports = mongoose.model('Product', productSchema);
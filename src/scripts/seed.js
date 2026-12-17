
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
require('dotenv').config();

// Import our database connection function
const connectDB = require('../config/db');

// Import our Mongoose models
const Product = require('../models/Product');
const User = require('../models/User');

// Main function to insert initial data
const seedDatabase = async () => {
  try {
    // Connect to MongoDB first
    await connectDB();

    // Get 30 products from DummyJSON
    const response = await fetch('https://dummyjson.com/products?limit=30');

    // Stop if the API returns an error
    if (!response.ok) {
      throw new Error('Failed to fetch products from DummyJSON');
    }

    // Convert the API response from JSON into a JavaScript object
    const result = await response.json();

    // Keep only the fields that exist in our Product schema
    const products = result.products.map((product) => ({
      title: product.title,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      rating: product.rating,
      thumbnail: product.thumbnail,
    }));

    // Remove old products before inserting the initial dataset
    await Product.deleteMany({});

    // Insert all 30 products into MongoDB
    await Product.insertMany(products);

    console.log(`${products.length} products inserted`);

    // Check if the admin account already exists
    const existingAdmin = await User.findOne({
      email: process.env.ADMIN_EMAIL,
    });

    // Create an admin only if one does not already exist
    if (!existingAdmin) {
      // Hash the admin password using bcrypt (10 rounds)
      const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD,
        10
      );

      // Save the admin account in MongoDB
      await User.create({
        nom: process.env.ADMIN_NAME,
        email: process.env.ADMIN_EMAIL,
        password: hashedPassword,
        role: 'admin',
      });

      console.log('Admin account created');
    } else {
      console.log('Admin account already exists');
    }

    console.log('Database seeding completed');

  } catch (error) {
    // Display an error if the seeding process fails
    console.error('Seeding error:', error.message);

    process.exitCode = 1;

  } finally {
    // Close the MongoDB connection when the script finishes
    await mongoose.disconnect();
  }
};

// Start the seeding process
seedDatabase();

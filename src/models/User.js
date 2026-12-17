const mongoose = require('mongoose');

// Schema = the shape and the rules of a user document
const userSchema = new mongoose.Schema(
  {
    // Name of the user: required, spaces at the start/end are removed
    nom: { type: String, required: true, trim: true },

    // Email: required, no duplicates (unique index), saved in lowercase
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },

    // Password hash: required, NOT returned by queries (select: false)
    password: { type: String, required: true, select: false },

    // Role: only 'user' or 'admin' allowed, 'user' by default
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  // Adds createdAt and updatedAt automatically
  { timestamps: true }
);

// Model = the tool we use to read/write the "users" collection
module.exports = mongoose.model('User', userSchema);
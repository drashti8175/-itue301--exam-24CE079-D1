const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true, minlength: [2, 'Name must be at least 2 characters'] },
  email:    {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
  },
  password: { type: String, required: true, select: false },
  // Indian mobile format: 10 digits and the first digit must be 6–9.
  phone:    {
    type: String,
    required: [true, 'Phone number is required'],
    trim: true,
    match: [/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'],
  },
  role:     { type: String, enum: ['customer', 'agent', 'admin'], default: 'customer' },
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);

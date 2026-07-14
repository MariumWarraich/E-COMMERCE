const mongoose = require('mongoose');
const { applyIdTransform } = require('./plugins');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
    avatar: { type: String, default: null },
    phone: { type: String, default: null },
    address: { type: String, default: null },
    resetToken: { type: String, default: null, select: false },
    resetTokenExpiry: { type: Number, default: null, select: false },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

applyIdTransform(userSchema);

module.exports = mongoose.model('User', userSchema);

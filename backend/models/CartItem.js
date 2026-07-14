const mongoose = require('mongoose');
const { applyIdTransform } = require('./plugins');

const cartItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true, default: 1 },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

cartItemSchema.index({ user: 1, product: 1 }, { unique: true });
applyIdTransform(cartItemSchema);

module.exports = mongoose.model('CartItem', cartItemSchema);

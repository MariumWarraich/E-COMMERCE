const mongoose = require('mongoose');
const { applyIdTransform } = require('./plugins');

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

wishlistSchema.index({ user: 1, product: 1 }, { unique: true });
applyIdTransform(wishlistSchema);

module.exports = mongoose.model('Wishlist', wishlistSchema);

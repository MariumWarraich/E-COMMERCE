const mongoose = require('mongoose');
const { applyIdTransform } = require('./plugins');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    image: { type: String, default: null },
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: false } }
);

applyIdTransform(categorySchema);

module.exports = mongoose.model('Category', categorySchema);

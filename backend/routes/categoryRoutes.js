const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { ok, created, fail } = require('../utils/apiResponse');
const { makeUploader } = require('../utils/upload');

const router = express.Router();
const catUpload = makeUploader('products');

function slugify(str) {
  return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

router.get('/', async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  const withCounts = await Promise.all(
    categories.map(async (c) => {
      const productCount = await Product.countDocuments({ category: c._id, isActive: true });
      return { ...c.toJSON(), productCount };
    })
  );
  return ok(res, withCounts);
});

router.post('/', protect, adminOnly, catUpload.single('image'), async (req, res) => {
  const { name, description } = req.body;
  if (!name) return fail(res, 400, 'Category name is required');
  const slug = slugify(name);
  const existing = await Category.findOne({ slug });
  if (existing) return fail(res, 409, 'Category already exists');
  const image = req.file ? `/uploads/products/${req.file.filename}` : null;

  const category = await Category.create({ name, slug, description: description || '', image });
  return created(res, category, 'Category created');
});

router.put('/:id', protect, adminOnly, catUpload.single('image'), async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return fail(res, 404, 'Category not found');
  const { name, description } = req.body;

  if (name) { category.name = name; category.slug = slugify(name); }
  if (description !== undefined) category.description = description;
  if (req.file) category.image = `/uploads/products/${req.file.filename}`;

  await category.save();
  return ok(res, category, 'Category updated');
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return fail(res, 404, 'Category not found');
  await category.deleteOne();
  await Product.updateMany({ category: category._id }, { $set: { category: null } });
  return ok(res, {}, 'Category deleted');
});

module.exports = router;

const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Review = require('../models/Review');
const Wishlist = require('../models/Wishlist');
const CartItem = require('../models/CartItem');
const { protect, adminOnly } = require('../middleware/auth');
const { ok, created, fail } = require('../utils/apiResponse');
const { makeUploader } = require('../utils/upload');

const router = express.Router();
const productUpload = makeUploader('products');

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Flattens a populated product doc into the shape the frontend expects
// (categoryName/categorySlug instead of a nested category object).
function shapeProduct(doc) {
  const obj = doc.toJSON ? doc.toJSON() : doc;
  const cat = obj.category;
  obj.categoryId = cat && typeof cat === 'object' ? cat.id : cat || null;
  obj.categoryName = cat && typeof cat === 'object' ? cat.name : undefined;
  obj.categorySlug = cat && typeof cat === 'object' ? cat.slug : undefined;
  delete obj.category;
  return obj;
}

// @route GET /api/products
// Supports: page, limit, search, category, minPrice, maxPrice, inStock, sort
router.get('/', async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search = '',
    category,
    minPrice,
    maxPrice,
    inStock,
    sort = 'newest',
  } = req.query;

  const filter = { isActive: true };

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }
  if (category) {
    const cat = await Category.findOne({ slug: category });
    filter.category = cat ? cat._id : null; // no match => empty result set
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { rating: -1 },
    popularity: { popularity: -1 },
  };
  const sortBy = sortMap[sort] || sortMap.newest;

  const skip = (Number(page) - 1) * Number(limit);
  const [total, docs] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter).populate('category', 'name slug').sort(sortBy).skip(skip).limit(Number(limit)),
  ]);

  return ok(res, docs.map(shapeProduct), 'Products fetched', {
    total,
    page: Number(page),
    limit: Number(limit),
    totalPages: Math.ceil(total / Number(limit)),
  });
});

// @route GET /api/products/:slug
router.get('/:slug', async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name slug');
  if (!product) return fail(res, 404, 'Product not found');

  const reviews = await Review.find({ product: product._id })
    .populate('user', 'name')
    .sort({ createdAt: -1 });

  const shaped = shapeProduct(product);
  shaped.reviews = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt,
    userName: r.user?.name || 'Anonymous',
  }));

  return ok(res, shaped);
});

// @route POST /api/products (admin)
router.post('/', protect, adminOnly, productUpload.array('images', 6), async (req, res) => {
  const { name, description, price, discountPrice, stock, categoryId } = req.body;
  if (!name || !price) return fail(res, 400, 'Name and price are required');

  const slug = slugify(name);
  const images = (req.files || []).map((f) => `/uploads/products/${f.filename}`);

  const product = await Product.create({
    name,
    slug,
    description: description || '',
    price: Number(price),
    discountPrice: discountPrice ? Number(discountPrice) : null,
    stock: Number(stock) || 0,
    category: categoryId && mongoose.isValidObjectId(categoryId) ? categoryId : null,
    images,
  });

  await product.populate('category', 'name slug');
  return created(res, shapeProduct(product), 'Product created');
});

// @route PUT /api/products/:id (admin)
router.put('/:id', protect, adminOnly, productUpload.array('images', 6), async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return fail(res, 404, 'Product not found');

  const { name, description, price, discountPrice, stock, categoryId, isActive } = req.body;
  const newImages = (req.files || []).map((f) => `/uploads/products/${f.filename}`);

  if (name) { product.name = name; product.slug = slugify(name); }
  if (description !== undefined) product.description = description;
  if (price !== undefined) product.price = Number(price);
  if (discountPrice !== undefined) product.discountPrice = discountPrice ? Number(discountPrice) : null;
  if (stock !== undefined) product.stock = Number(stock);
  if (categoryId !== undefined) product.category = mongoose.isValidObjectId(categoryId) ? categoryId : null;
  if (isActive !== undefined) product.isActive = isActive === 'true' || isActive === true;
  if (newImages.length) product.images = newImages;

  await product.save();
  await product.populate('category', 'name slug');
  return ok(res, shapeProduct(product), 'Product updated');
});

// @route DELETE /api/products/:id (admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return fail(res, 404, 'Product not found');

  await Promise.all([
    product.deleteOne(),
    Review.deleteMany({ product: product._id }),
    Wishlist.deleteMany({ product: product._id }),
    CartItem.deleteMany({ product: product._id }),
  ]);

  return ok(res, {}, 'Product deleted');
});

// @route POST /api/products/:id/reviews
router.post('/:id/reviews', protect, async (req, res) => {
  const { rating, comment } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) return fail(res, 404, 'Product not found');
  if (!rating || rating < 1 || rating > 5) return fail(res, 400, 'Rating must be between 1 and 5');

  await Review.create({ product: product._id, user: req.user.id, rating: Number(rating), comment: comment || '' });

  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  product.rating = stats[0]?.avg || 0;
  product.numReviews = stats[0]?.count || 0;
  product.popularity += 1;
  await product.save();

  return created(res, {}, 'Review submitted');
});

module.exports = router;

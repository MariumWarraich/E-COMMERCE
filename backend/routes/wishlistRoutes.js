const express = require('express');
const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { ok, fail } = require('../utils/apiResponse');

const router = express.Router();
router.use(protect);

async function getWishlist(userId) {
  const items = await Wishlist.find({ user: userId }).populate('product').sort({ createdAt: -1 });
  return items
    .filter((w) => w.product)
    .map((w) => ({ wishlistId: w.id, ...w.product.toJSON() }));
}

router.get('/', async (req, res) => ok(res, await getWishlist(req.user.id)));

router.post('/', async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) return fail(res, 404, 'Product not found');
  try {
    await Wishlist.create({ user: req.user.id, product: productId });
  } catch (e) {
    // already in wishlist (duplicate key) — ignore
  }
  return ok(res, await getWishlist(req.user.id), 'Added to wishlist');
});

router.delete('/:productId', async (req, res) => {
  await Wishlist.deleteOne({ user: req.user.id, product: req.params.productId });
  return ok(res, await getWishlist(req.user.id), 'Removed from wishlist');
});

module.exports = router;

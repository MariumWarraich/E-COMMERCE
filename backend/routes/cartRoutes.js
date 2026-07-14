const express = require('express');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { ok, fail } = require('../utils/apiResponse');

const router = express.Router();
router.use(protect);

// Flattens cart items into { cartItemId, quantity, ...productFields } to
// match the shape the frontend already expects.
async function getCart(userId) {
  const items = await CartItem.find({ user: userId }).populate('product').sort({ createdAt: -1 });
  return items
    .filter((i) => i.product) // drop rows whose product was deleted
    .map((i) => ({ cartItemId: i.id, quantity: i.quantity, ...i.product.toJSON() }));
}

router.get('/', async (req, res) => {
  return ok(res, await getCart(req.user.id));
});

router.post('/', async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return fail(res, 404, 'Product not found');

  const existing = await CartItem.findOne({ user: req.user.id, product: productId });
  if (existing) {
    existing.quantity += Number(quantity);
    await existing.save();
  } else {
    await CartItem.create({ user: req.user.id, product: productId, quantity });
  }
  return ok(res, await getCart(req.user.id), 'Added to cart');
});

router.put('/:productId', async (req, res) => {
  const { quantity } = req.body;
  if (quantity < 1) return fail(res, 400, 'Quantity must be at least 1');
  await CartItem.updateOne({ user: req.user.id, product: req.params.productId }, { $set: { quantity } });
  return ok(res, await getCart(req.user.id), 'Cart updated');
});

router.delete('/:productId', async (req, res) => {
  await CartItem.deleteOne({ user: req.user.id, product: req.params.productId });
  return ok(res, await getCart(req.user.id), 'Removed from cart');
});

router.delete('/', async (req, res) => {
  await CartItem.deleteMany({ user: req.user.id });
  return ok(res, [], 'Cart cleared');
});

module.exports = router;

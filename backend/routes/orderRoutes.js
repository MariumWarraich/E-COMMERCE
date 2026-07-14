const express = require('express');
const Order = require('../models/Order');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const { protect, adminOnly } = require('../middleware/auth');
const { ok, created, fail } = require('../utils/apiResponse');

const router = express.Router();

// @route POST /api/orders (checkout)
router.post('/', protect, async (req, res) => {
  const { shippingAddress, paymentMethod = 'cod' } = req.body;
  const cartItems = await CartItem.find({ user: req.user.id }).populate('product');

  if (!cartItems.length) return fail(res, 400, 'Your cart is empty');

  for (const item of cartItems) {
    if (!item.product || item.product.stock < item.quantity) {
      return fail(res, 400, `${item.product?.name || 'An item'} does not have enough stock`);
    }
  }

  const items = cartItems.map((i) => ({
    productId: i.product.id,
    name: i.product.name,
    price: i.product.discountPrice || i.product.price,
    quantity: i.quantity,
    image: i.product.images?.[0] || null,
  }));

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal > 100 ? 0 : 9.99;
  const total = subtotal + shipping;

  const order = await Order.create({
    user: req.user.id,
    items,
    subtotal,
    shipping,
    total,
    shippingAddress: shippingAddress || '',
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    status: 'processing',
  });

  // NOTE: a standalone (non-replica-set) local MongoDB doesn't support
  // multi-document transactions, so these run sequentially rather than in
  // an atomic session. Good enough for a demo; for production, deploy
  // MongoDB as a replica set (Atlas does this by default) and wrap this in
  // a session/transaction.
  await Promise.all(
    items.map((item) =>
      Product.updateOne({ _id: item.productId }, { $inc: { stock: -item.quantity, popularity: 1 } })
    )
  );
  await CartItem.deleteMany({ user: req.user.id });

  return created(res, order, 'Order placed successfully');
});

// @route GET /api/orders/my (order history, paginated)
router.get('/my', protect, async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const [total, orders] = await Promise.all([
    Order.countDocuments({ user: req.user.id }),
    Order.find({ user: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
  ]);
  return ok(res, orders, 'Orders fetched', {
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
  });
});

// @route GET /api/orders/:id
router.get('/:id', protect, async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return fail(res, 404, 'Order not found');
  if (order.user.toString() !== req.user.id && !['admin', 'superadmin'].includes(req.user.role)) {
    return fail(res, 403, 'Not authorized to view this order');
  }
  return ok(res, order);
});

// @route GET /api/orders (admin: all orders, paginated + filter by status)
router.get('/', protect, adminOnly, async (req, res) => {
  const { page = 1, limit = 15, status } = req.query;
  const filter = status ? { status } : {};
  const skip = (Number(page) - 1) * Number(limit);

  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter).populate('user', 'name email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
  ]);

  const shaped = orders.map((o) => {
    const obj = o.toJSON();
    obj.userName = o.user?.name;
    obj.userEmail = o.user?.email;
    return obj;
  });

  return ok(res, shaped, 'Orders fetched', {
    total,
    page: Number(page),
    totalPages: Math.ceil(total / Number(limit)),
  });
});

// @route PUT /api/orders/:id/status (admin)
router.put('/:id/status', protect, adminOnly, async (req, res) => {
  const { status, paymentStatus } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return fail(res, 404, 'Order not found');

  if (status) order.status = status;
  if (paymentStatus) order.paymentStatus = paymentStatus;
  await order.save();

  return ok(res, order, 'Order status updated');
});

module.exports = router;

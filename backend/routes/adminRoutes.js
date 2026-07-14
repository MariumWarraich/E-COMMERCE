const express = require('express');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, adminOnly } = require('../middleware/auth');
const { ok, fail } = require('../utils/apiResponse');

const router = express.Router();
router.use(protect, adminOnly);

// @route GET /api/admin/stats — platform-wide dashboard statistics
router.get('/stats', async (req, res) => {
  const [totalUsers, totalProducts, totalOrders, pendingOrders, lowStock] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.countDocuments({ status: 'processing' }),
    Product.countDocuments({ stock: { $lte: 5 } }),
  ]);

  const revenueAgg = await Order.aggregate([{ $group: { _id: null, total: { $sum: '$total' } } }]);
  const totalRevenue = revenueAgg[0]?.total || 0;

  const revenueByDayAgg = await Order.aggregate([
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        revenue: { $sum: '$total' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 14 },
  ]);
  const revenueByDay = revenueByDayAgg.map((d) => ({ day: d._id, revenue: d.revenue, orders: d.orders })).reverse();

  const topProducts = await Product.find()
    .sort({ popularity: -1 })
    .limit(5)
    .select('name popularity rating stock');

  const ordersByStatusAgg = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);
  const ordersByStatus = ordersByStatusAgg.map((s) => ({ status: s._id, count: s.count }));

  return ok(res, {
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue,
    pendingOrders,
    lowStock,
    revenueByDay,
    topProducts: topProducts.map((p) => p.toJSON()),
    ordersByStatus,
  });
});

// @route GET /api/admin/users — list users (paginated)
router.get('/users', async (req, res) => {
  const { page = 1, limit = 15, search = '' } = req.query;
  const skip = (Number(page) - 1) * Number(limit);
  const filter = search
    ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] }
    : {};

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
  ]);

  return ok(res, users, 'Users fetched', { total, page: Number(page), totalPages: Math.ceil(total / Number(limit)) });
});

// @route PUT /api/admin/users/:id/role — promote/demote a user
router.put('/users/:id/role', async (req, res) => {
  const { role } = req.body;
  if (!['user', 'admin', 'superadmin'].includes(role)) return fail(res, 400, 'Invalid role');
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 404, 'User not found');
  user.role = role;
  await user.save();
  return ok(res, {}, 'User role updated');
});

// @route DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return fail(res, 404, 'User not found');
  await user.deleteOne();
  return ok(res, {}, 'User deleted');
});

module.exports = router;

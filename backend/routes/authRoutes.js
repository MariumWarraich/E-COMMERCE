const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { ok, created, fail } = require('../utils/apiResponse');
const { makeUploader } = require('../utils/upload');

const router = express.Router();
const avatarUpload = makeUploader('avatars');

function signToken(user) {
  return jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// @route POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return fail(res, 400, 'Validation failed', errors.array());

    const { name, email, password } = req.body;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) return fail(res, 409, 'An account with this email already exists');

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email: email.toLowerCase(), password: hashed, role: 'user' });

    const token = signToken(user);
    return created(res, { token, user }, 'Account created successfully');
  }
);

// @route POST /api/auth/login
router.post('/login', [body('email').isEmail(), body('password').notEmpty()], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return fail(res, 400, 'Validation failed', errors.array());

  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return fail(res, 401, 'Invalid email or password');
  }
  const token = signToken(user);
  return ok(res, { token, user }, 'Login successful');
});

// @route POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user) {
    // Do not reveal whether the email exists
    return ok(res, {}, 'If that email exists, a reset link has been generated');
  }
  const token = nanoid(32);
  user.resetToken = token;
  user.resetTokenExpiry = Date.now() + 1000 * 60 * 30; // 30 minutes
  await user.save();

  // NOTE: In production this token would be emailed to the user (see bonus
  // feature: email notifications). For local/demo use we return it directly
  // so the reset flow is fully testable without an email provider.
  return ok(res, { resetToken: token }, 'Password reset token generated');
});

// @route POST /api/auth/reset-password/:token
router.post('/reset-password/:token', async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  if (!password || password.length < 6) {
    return fail(res, 400, 'Password must be at least 6 characters');
  }
  const user = await User.findOne({ resetToken: token }).select('+resetToken +resetTokenExpiry +password');
  if (!user || !user.resetTokenExpiry || user.resetTokenExpiry < Date.now()) {
    return fail(res, 400, 'Reset token is invalid or has expired');
  }
  user.password = await bcrypt.hash(password, 10);
  user.resetToken = null;
  user.resetTokenExpiry = null;
  await user.save();
  return ok(res, {}, 'Password has been reset successfully');
});

// @route GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user.id);
  return ok(res, user);
});

// @route PUT /api/auth/me
router.put('/me', protect, avatarUpload.single('avatar'), async (req, res) => {
  const { name, phone, address } = req.body;
  const user = await User.findById(req.user.id);
  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (address !== undefined) user.address = address;
  if (req.file) user.avatar = `/uploads/avatars/${req.file.filename}`;
  await user.save();
  return ok(res, user, 'Profile updated');
});

// @route PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user.id).select('+password');
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    return fail(res, 400, 'Current password is incorrect');
  }
  if (!newPassword || newPassword.length < 6) {
    return fail(res, 400, 'New password must be at least 6 characters');
  }
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  return ok(res, {}, 'Password changed successfully');
});

module.exports = router;

const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, roll, email, password, hostel, branch } = req.body;
    if (!name || !roll || !password) {
      return res.status(400).json({ success: false, message: 'Name, roll number and password are required' });
    }
    const existing = await User.findOne({ roll: roll.toUpperCase() });
    if (existing) return res.status(400).json({ success: false, message: 'Roll number already registered' });

    const user = await User.create({ name, roll: roll.toUpperCase(), email, password, hostel, branch });
    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: { id: user._id, name: user.name, roll: user.roll, role: user.role, hostel: user.hostel, branch: user.branch }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { roll, password } = req.body;
    if (!roll || !password) return res.status(400).json({ success: false, message: 'Roll number and password required' });

    const user = await User.findOne({ roll: roll.toUpperCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid roll number or password' });
    }
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = signToken(user._id);
    res.json({
      success: true,
      token,
      user: { id: user._id, name: user.name, roll: user.roll, role: user.role, hostel: user.hostel, branch: user.branch }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/admin-login
router.post('/admin-login', async (req, res) => {
  try {
    const { password } = req.body;
    if (password !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ success: false, message: 'Invalid admin password' });
    }
    // Find or create admin user
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      admin = await User.create({ name: 'Admin', roll: 'ADMIN001', password: process.env.ADMIN_PASSWORD, role: 'admin' });
    }
    const token = signToken(admin._id);
    res.json({ success: true, token, user: { id: admin._id, name: 'Admin', roll: 'ADMIN001', role: 'admin' } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/auth/me
router.get('/me', protect, (req, res) => {
  res.json({ success: true, user: { id: req.user._id, name: req.user.name, roll: req.user.roll, role: req.user.role, hostel: req.user.hostel, branch: req.user.branch } });
});

module.exports = router;

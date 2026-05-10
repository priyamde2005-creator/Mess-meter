const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// GET /api/admin/stats — dashboard stats
router.get('/stats', async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const totalFeedback = await Feedback.countDocuments();
    const todayFeedback = await Feedback.countDocuments({ date: today });
    const totalStudents = await User.countDocuments({ role: 'student' });

    // Average ratings overall
    const avgResult = await Feedback.aggregate([
      { $group: {
        _id: null,
        avgTaste: { $avg: '$ratings.taste' },
        avgHygiene: { $avg: '$ratings.hygiene' },
        avgQuantity: { $avg: '$ratings.quantity' }
      }}
    ]);
    const avgs = avgResult[0] || { avgTaste: 0, avgHygiene: 0, avgQuantity: 0 };

    // Breakdown by meal
    const mealBreakdown = await Feedback.aggregate([
      { $group: {
        _id: '$meal',
        count: { $sum: 1 },
        avgTaste: { $avg: '$ratings.taste' },
        avgHygiene: { $avg: '$ratings.hygiene' },
        avgQuantity: { $avg: '$ratings.quantity' }
      }}
    ]);

    // Last 7 days trend
    const trend = await Feedback.aggregate([
      { $match: { date: { $gte: new Date(Date.now() - 7*24*60*60*1000).toISOString().split('T')[0] } } },
      { $group: { _id: '$date', count: { $sum: 1 }, avgOverall: { $avg: { $avg: ['$ratings.taste','$ratings.hygiene','$ratings.quantity'] } } } },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      success: true,
      stats: {
        totalFeedback, todayFeedback, totalStudents,
        avgTaste: avgs.avgTaste?.toFixed(1) || '0.0',
        avgHygiene: avgs.avgHygiene?.toFixed(1) || '0.0',
        avgQuantity: avgs.avgQuantity?.toFixed(1) || '0.0',
        mealBreakdown, trend
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/feedbacks — all feedbacks with filters
router.get('/feedbacks', async (req, res) => {
  try {
    const { meal, date, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (meal) filter.meal = meal;
    if (date) filter.date = date;

    const total = await Feedback.countDocuments(filter);
    const feedbacks = await Feedback.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/students — all students
router.get('/students', async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).sort({ createdAt: -1 });
    res.json({ success: true, students });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/admin/feedbacks/:id/resolve — mark as resolved
router.patch('/feedbacks/:id/resolve', async (req, res) => {
  try {
    const fb = await Feedback.findByIdAndUpdate(req.params.id, { isResolved: true, adminNote: req.body.note }, { new: true });
    res.json({ success: true, feedback: fb });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/feedbacks — clear all
router.delete('/feedbacks', async (req, res) => {
  try {
    await Feedback.deleteMany({});
    res.json({ success: true, message: 'All feedback cleared' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/export — export as JSON
router.get('/export', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().lean();
    res.setHeader('Content-Disposition', 'attachment; filename="mess_feedback.json"');
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify(feedbacks, null, 2));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

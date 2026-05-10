const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/auth');

// POST /api/feedback — submit feedback
router.post('/', protect, async (req, res) => {
  try {
    const { meal, taste, hygiene, quantity, comment } = req.body;
    if (!meal || !taste || !hygiene || !quantity) {
      return res.status(400).json({ success: false, message: 'Meal and all ratings are required' });
    }
    const today = new Date().toISOString().split('T')[0];

    // One feedback per meal per day per student
    const existing = await Feedback.findOne({ student: req.user._id, meal, date: today });
    if (existing) {
      return res.status(400).json({ success: false, message: `You already submitted feedback for ${meal} today` });
    }

    const feedback = await Feedback.create({
      student: req.user._id,
      studentName: req.user.name,
      studentRoll: req.user.roll,
      meal,
      ratings: { taste: Number(taste), hygiene: Number(hygiene), quantity: Number(quantity) },
      comment,
      date: today
    });

    res.status(201).json({ success: true, message: 'Feedback submitted successfully!', feedback });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/feedback/my — get my feedback
router.get('/my', protect, async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ student: req.user._id }).sort({ createdAt: -1 }).limit(30);
    res.json({ success: true, feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/feedback/recent — public recent feedback
router.get('/recent', async (req, res) => {
  try {
    const feedbacks = await Feedback.find().sort({ createdAt: -1 }).limit(20).select('-student');
    res.json({ success: true, feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

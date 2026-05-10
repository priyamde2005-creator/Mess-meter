const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  studentName: { type: String, required: true },
  studentRoll: { type: String, required: true },
  meal: {
    type: String,
    enum: ['Breakfast', 'Lunch', 'Snacks', 'Dinner'],
    required: true
  },
  ratings: {
    taste: { type: Number, min: 1, max: 5, required: true },
    hygiene: { type: Number, min: 1, max: 5, required: true },
    quantity: { type: Number, min: 1, max: 5, required: true }
  },
  comment: {
    type: String,
    trim: true,
    maxlength: [500, 'Comment cannot exceed 500 characters']
  },
  date: {
    type: String,  // "YYYY-MM-DD" for daily grouping
    required: true
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  adminNote: {
    type: String,
    trim: true
  }
}, { timestamps: true });

// Index for efficient queries
feedbackSchema.index({ date: -1 });
feedbackSchema.index({ meal: 1 });
feedbackSchema.index({ student: 1 });

module.exports = mongoose.model('Feedback', feedbackSchema);

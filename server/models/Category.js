const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Category name is required'], trim: true, maxlength: 50 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  color: { type: String, trim: true, default: '#4E6EF2' },
  createdAt: { type: Date, default: Date.now }
});

categorySchema.index({ createdBy: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Category', categorySchema);

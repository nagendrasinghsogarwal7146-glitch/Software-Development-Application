const mongoose = require('mongoose');

const validStatuses = ['pending', 'completed', 'overdue'];
const validPriorities = ['low', 'medium', 'high'];

const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Task title is required'], trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1200 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  dueDate: { type: Date, required: [true, 'Due date is required'] },
  priority: { type: String, enum: validPriorities, default: 'medium' },
  status: { type: String, enum: validStatuses, default: 'pending' },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  completedAt: { type: Date },
  reminderSent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

taskSchema.index({ assignedTo: 1, status: 1, dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);

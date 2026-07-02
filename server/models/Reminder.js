const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  remindAt: { type: Date, required: [true, 'Reminder time is required'] },
  message: { type: String, required: true, trim: true, maxlength: 350 },
  sent: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

reminderSchema.index({ user: 1, remindAt: 1, sent: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);

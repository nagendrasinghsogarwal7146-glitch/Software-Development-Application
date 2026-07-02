const mongoose = require('mongoose');

const passwordResetSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});

passwordResetSchema.index({ token: 1, expiresAt: 1 });

module.exports = mongoose.model('PasswordResetToken', passwordResetSchema);

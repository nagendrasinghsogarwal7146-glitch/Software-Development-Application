const crypto = require('crypto');
const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');
const apiResponse = require('../helpers/apiResponse');
const { sendEmailMock } = require('../services/emailService');

const requestPasswordReset = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return apiResponse.error(res, 404, 'No user found with that email');
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await PasswordResetToken.create({ user: user._id, token, expiresAt });
    await sendEmailMock({ to: user.email, subject: 'Password Reset Request', text: `Use this token to reset your password: ${token}` });
    return apiResponse.success(res, 200, { message: 'Password reset email sent (mock)' });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const resetToken = await PasswordResetToken.findOne({ token, expiresAt: { $gt: new Date() } });
    if (!resetToken) return apiResponse.error(res, 400, 'Reset token invalid or expired');
    const user = await User.findById(resetToken.user).select('+password');
    user.password = password;
    await user.save();
    await PasswordResetToken.deleteMany({ user: user._id });
    return apiResponse.success(res, 200, { message: 'Password has been reset successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { requestPasswordReset, resetPassword };

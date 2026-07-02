const User = require('../models/User');
const apiResponse = require('../helpers/apiResponse');
const { createAccessToken, createRefreshToken, verifyRefreshToken } = require('../services/tokenService');

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return apiResponse.error(res, 400, 'Email already registered.');
    const user = await User.create({ name, email, password, role });
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return apiResponse.success(res, 201, { message: 'Registration successful', data: { token: accessToken, user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password +refreshToken');
    if (!user) return apiResponse.error(res, 400, 'Invalid credentials');
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return apiResponse.error(res, 400, 'Invalid credentials');
    const accessToken = createAccessToken(user);
    const refreshToken = createRefreshToken(user);
    user.refreshToken = refreshToken;
    await user.save();
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    return apiResponse.success(res, 200, { message: 'Login successful', data: { token: accessToken, user: { id: user._id, name: user.name, email: user.email, role: user.role } } });
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) res.clearCookie('refreshToken');
    if (req.user) {
      await User.findByIdAndUpdate(req.user._id, { refreshToken: null });
    }
    return apiResponse.success(res, 200, { message: 'Successfully logged out' });
  } catch (error) {
    next(error);
  }
};

const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return apiResponse.error(res, 401, 'Refresh token missing');
    const payload = verifyRefreshToken(token);
    const user = await User.findById(payload.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) return apiResponse.error(res, 401, 'Invalid refresh token');
    const accessToken = createAccessToken(user);
    return apiResponse.success(res, 200, { message: 'Token refreshed', data: { token: accessToken } });
  } catch (error) {
    next(error);
  }
};

const profile = async (req, res, next) => {
  try {
    return apiResponse.success(res, 200, { data: req.user });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!await user.comparePassword(currentPassword)) {
      return apiResponse.error(res, 400, 'Current password is incorrect');
    }
    user.password = newPassword;
    await user.save();
    return apiResponse.success(res, 200, { message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, logout, refresh, profile, changePassword };

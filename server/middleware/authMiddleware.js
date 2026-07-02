const jwt = require('jsonwebtoken');
const User = require('../models/User');
const apiResponse = require('../helpers/apiResponse');

const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1] || req.cookies?.token;
  if (!token) return apiResponse.error(res, 401, 'Authentication token missing');
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id).select('-password');
    if (!user) return apiResponse.error(res, 401, 'Invalid authentication token');
    req.user = user;
    next();
  } catch (error) {
    return apiResponse.error(res, 401, 'Invalid or expired token');
  }
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return apiResponse.error(res, 403, 'User does not have permission to access this resource');
  }
  next();
};

module.exports = { authMiddleware, authorizeRoles };

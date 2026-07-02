const User = require('../models/User');
const apiResponse = require('../helpers/apiResponse');

const getPreferences = async (req, res, next) => {
  try {
    return apiResponse.success(res, 200, { data: req.user.preferences });
  } catch (error) {
    next(error);
  }
};

const updatePreferences = async (req, res, next) => {
  try {
    const preferences = { ...req.user.preferences, ...req.body };
    const user = await User.findByIdAndUpdate(req.user._id, { preferences }, { new: true, runValidators: true });
    return apiResponse.success(res, 200, { message: 'Preferences updated', data: user.preferences });
  } catch (error) {
    next(error);
  }
};

module.exports = { getPreferences, updatePreferences };

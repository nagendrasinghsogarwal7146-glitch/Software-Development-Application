const apiResponse = require('../helpers/apiResponse');
const { taskAnalytics } = require('../services/analyticsService');

const summary = async (req, res, next) => {
  try {
    const analytics = await taskAnalytics(req.user._id);
    return apiResponse.success(res, 200, { data: analytics });
  } catch (error) {
    next(error);
  }
};

module.exports = { summary };

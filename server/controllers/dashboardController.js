const apiResponse = require('../helpers/apiResponse');
const { getDashboardSummary } = require('../services/dashboardService');

const dashboard = async (req, res, next) => {
  try {
    const summary = await getDashboardSummary(req.user._id);
    return apiResponse.success(res, 200, { data: summary });
  } catch (error) {
    next(error);
  }
};

module.exports = { dashboard };

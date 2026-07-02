const AuditLog = require('../models/AuditLog');
const apiResponse = require('../helpers/apiResponse');

const listAudits = async (req, res, next) => {
  try {
    const logs = await AuditLog.find().sort('-createdAt').limit(200);
    return apiResponse.success(res, 200, { data: logs });
  } catch (error) {
    next(error);
  }
};

module.exports = { listAudits };
